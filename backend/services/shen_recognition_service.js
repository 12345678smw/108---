/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-16 | 大模型：DeepSeek-V4.1-Flash
 *
 * 智能识别服务（语音识别 + 图像识别）
 * 职责：
 *   1. 语音：接收音频 -> 格式与大小预检 -> 解析音频参数 -> 调用 SenseVoiceSmall 转写 -> 输出文本
 *   2. 图像：接收图片 -> 格式与大小预检 -> 解析图像尺寸 -> 调用 Qwen3-VL 识别目标 -> 输出类别与坐标
 * 全链路关键节点均打印到服务端控制台，便于调试与状态监控
 */
const path = require('path');
const {
  shen_ai_config,
  shen_requestTranscription,
  shen_requestVisionCompletion
} = require('../config/shen_ai');

// 音频与图片的格式白名单
const SHEN_AUDIO_EXT = ['wav', 'mp3', 'm4a', 'flac', 'ogg', 'aac', 'webm'];
const SHEN_IMAGE_EXT = ['jpg', 'jpeg', 'png', 'webp', 'bmp'];

/**
 * 解析 WAV 音频头信息
 * @param {Buffer} shen_buffer 音频数据
 * @returns {{sampleRate:number, channels:number, bitDepth:number, duration:number}|null} 音频参数
 */
function shen_parseWavInfo(shen_buffer) {
  if (shen_buffer.length < 44) {
    return null;
  }
  if (shen_buffer.toString('ascii', 0, 4) !== 'RIFF' || shen_buffer.toString('ascii', 8, 12) !== 'WAVE') {
    return null;
  }
  try {
    const shen_channels = shen_buffer.readUInt16LE(22);
    const shen_sampleRate = shen_buffer.readUInt32LE(24);
    const shen_byteRate = shen_buffer.readUInt32LE(28);
    const shen_bitDepth = shen_buffer.readUInt16LE(34);
    const shen_duration = shen_byteRate ? Number(((shen_buffer.length - 44) / shen_byteRate).toFixed(2)) : 0;
    return {
      sampleRate: shen_sampleRate,
      channels: shen_channels,
      bitDepth: shen_bitDepth,
      duration: shen_duration
    };
  } catch (shen_error) {
    return null;
  }
}

/**
 * 解析 JPEG 图像尺寸（扫描 SOF 段）
 * @param {Buffer} shen_buffer 图片数据
 * @returns {{width:number, height:number}|null} 尺寸
 */
function shen_parseJpegSize(shen_buffer) {
  let shen_index = 2;
  while (shen_index < shen_buffer.length - 9) {
    if (shen_buffer[shen_index] !== 0xff) {
      shen_index += 1;
      continue;
    }
    const shen_marker = shen_buffer[shen_index + 1];
    // SOF0—SOF15（排除 C4/C8/CC）段中包含图像宽高
    if (shen_marker >= 0xc0 && shen_marker <= 0xcf && [0xc4, 0xc8, 0xcc].indexOf(shen_marker) === -1) {
      return {
        height: shen_buffer.readUInt16BE(shen_index + 5),
        width: shen_buffer.readUInt16BE(shen_index + 7)
      };
    }
    if (shen_marker === 0xd8 || shen_marker === 0xd9 || (shen_marker >= 0xd0 && shen_marker <= 0xd7)) {
      shen_index += 2;
      continue;
    }
    const shen_length = shen_buffer.readUInt16BE(shen_index + 2);
    if (shen_length <= 0) {
      return null;
    }
    shen_index += 2 + shen_length;
  }
  return null;
}

/**
 * 解析图像尺寸（PNG / JPEG / WebP）
 * @param {Buffer} shen_buffer 图片数据
 * @param {string} shen_ext 扩展名
 * @returns {{width:number, height:number, format:string}|null} 尺寸与格式
 */
function shen_parseImageInfo(shen_buffer, shen_ext) {
  try {
    // PNG：IHDR 中固定偏移 16—23
    if (shen_buffer.length > 24 && shen_buffer.toString('ascii', 1, 4) === 'PNG') {
      return {
        width: shen_buffer.readUInt32BE(16),
        height: shen_buffer.readUInt32BE(20),
        format: 'png'
      };
    }
    // JPEG：扫描 SOF 段
    if (shen_buffer.length > 4 && shen_buffer[0] === 0xff && shen_buffer[1] === 0xd8) {
      const shen_size = shen_parseJpegSize(shen_buffer);
      return shen_size ? { width: shen_size.width, height: shen_size.height, format: 'jpeg' } : null;
    }
    // WebP：VP8X 扩展格式
    if (shen_buffer.length > 30 && shen_buffer.toString('ascii', 0, 4) === 'RIFF' && shen_buffer.toString('ascii', 8, 12) === 'WEBP') {
      if (shen_buffer.toString('ascii', 12, 16) === 'VP8X') {
        return {
          width: 1 + shen_buffer.readUIntLE(24, 3),
          height: 1 + shen_buffer.readUIntLE(27, 3),
          format: 'webp'
        };
      }
      return { width: 0, height: 0, format: 'webp' };
    }
    // BMP：偏移 18—25
    if (shen_buffer.length > 26 && shen_buffer.toString('ascii', 0, 2) === 'BM') {
      return {
        width: shen_buffer.readInt32LE(18),
        height: Math.abs(shen_buffer.readInt32LE(22)),
        format: 'bmp'
      };
    }
    return null;
  } catch (shen_error) {
    return null;
  }
}

/**
 * 从模型输出中提取 JSON 对象
 * @param {string} shen_text 模型输出
 * @returns {Object|null} 解析结果
 */
function shen_parseJsonObject(shen_text) {
  const shen_start = shen_text.indexOf('{');
  const shen_end = shen_text.lastIndexOf('}');
  if (shen_start === -1 || shen_end === -1 || shen_end <= shen_start) {
    return null;
  }
  try {
    return JSON.parse(shen_text.slice(shen_start, shen_end + 1));
  } catch (shen_error) {
    return null;
  }
}

/**
 * 校验坐标并裁剪到图像范围内
 * @param {Array} shen_bbox 模型返回的坐标
 * @param {number} shen_width 图像宽
 * @param {number} shen_height 图像高
 * @returns {Array<number>|null} 合法坐标
 */
function shen_normalizeBbox(shen_bbox, shen_width, shen_height) {
  if (!Array.isArray(shen_bbox) || shen_bbox.length !== 4) {
    return null;
  }
  let shen_values = shen_bbox.map((shen_value) => Number(shen_value));
  if (shen_values.some((shen_value) => Number.isNaN(shen_value))) {
    return null;
  }

  // 兼容模型返回归一化坐标（0—1）的情况，按图像宽高换算为像素坐标
  const shen_maxValue = Math.max.apply(null, shen_values.map((shen_value) => Math.abs(shen_value)));
  if (shen_maxValue > 0 && shen_maxValue <= 1) {
    shen_values = [
      shen_values[0] * shen_width,
      shen_values[1] * shen_height,
      shen_values[2] * shen_width,
      shen_values[3] * shen_height
    ];
  }

  const shen_x1 = Math.max(0, Math.min(shen_values[0], shen_values[2]));
  const shen_y1 = Math.max(0, Math.min(shen_values[1], shen_values[3]));
  const shen_x2 = Math.min(shen_width || Number.MAX_SAFE_INTEGER, Math.max(shen_values[0], shen_values[2]));
  const shen_y2 = Math.min(shen_height || Number.MAX_SAFE_INTEGER, Math.max(shen_values[1], shen_values[3]));
  if (shen_x2 - shen_x1 <= 0 || shen_y2 - shen_y1 <= 0) {
    return null;
  }
  return [Math.round(shen_x1), Math.round(shen_y1), Math.round(shen_x2), Math.round(shen_y2)];
}

/**
 * 语音识别主流程
 * @param {Object} shen_input { buffer, fileName, mimeType, size }
 * @returns {Promise<Object>} 识别结果
 */
async function shen_recognizeVoice(shen_input) {
  const shen_ext = path.extname(shen_input.fileName).toLowerCase().replace('.', '');

  console.log('[shen_recognition_service] 语音识别-接收输入：', JSON.stringify({
    shen_file_name: shen_input.fileName,
    shen_mime_type: shen_input.mimeType,
    shen_size: shen_input.size
  }));

  // 1. 格式与大小预检
  if (SHEN_AUDIO_EXT.indexOf(shen_ext) === -1) {
    throw new Error(`不支持的音频格式 .${shen_ext}，请上传 ${SHEN_AUDIO_EXT.join(' / ')}`);
  }
  console.log('[shen_recognition_service] 语音识别-格式校验通过：', shen_ext, '（允许：' + SHEN_AUDIO_EXT.join(', ') + '）');

  // 2. 音频参数解析（WAV 可精确解析，其余格式由模型侧处理）
  const shen_wavInfo = shen_parseWavInfo(shen_input.buffer);
  if (shen_wavInfo) {
    console.log('[shen_recognition_service] 语音识别-音频参数：', JSON.stringify({
      shen_format: 'wav',
      shen_sample_rate: shen_wavInfo.sampleRate,
      shen_channels: shen_wavInfo.channels,
      shen_bit_depth: shen_wavInfo.bitDepth,
      shen_duration_seconds: shen_wavInfo.duration
    }));
  } else {
    console.log('[shen_recognition_service] 语音识别-音频参数：非 WAV 格式，交由模型解析（文件大小 ' + shen_input.size + ' 字节）');
  }

  // 3. 调用语音识别模型
  console.log('[shen_recognition_service] 语音识别-发送给大模型的数据：', JSON.stringify({
    shen_api: shen_ai_config.asrUrl,
    shen_model: shen_ai_config.asrModel,
    shen_file_name: shen_input.fileName,
    shen_mime_type: shen_input.mimeType,
    shen_size: shen_input.size
  }, null, 2));

  const shen_start = Date.now();
  const shen_result = await shen_requestTranscription(shen_input.buffer, shen_input.fileName, shen_input.mimeType);
  const shen_elapsed = Date.now() - shen_start;

  console.log('[shen_recognition_service] 语音识别-大模型返回的数据：', JSON.stringify(shen_result, null, 2));

  // 4. 整理结果并输出
  const shen_text = String(shen_result.text || '').trim();
  const shen_duration = (shen_result.usage && shen_result.usage.seconds) || (shen_wavInfo && shen_wavInfo.duration) || null;

  console.log('[shen_recognition_service] 语音识别-最终识别结果：', JSON.stringify({
    shen_text: shen_text || '（未识别到有效语音内容）',
    shen_language: shen_result.language || '未知',
    shen_duration_seconds: shen_duration,
    shen_confidence: null,
    shen_confidence_note: 'SenseVoiceSmall 为端到端识别模型，接口不返回置信度字段',
    shen_elapsed_ms: shen_elapsed
  }, null, 2));

  return {
    shen_file_name: shen_input.fileName,
    shen_mime_type: shen_input.mimeType,
    shen_size: shen_input.size,
    shen_format: shen_wavInfo ? 'wav' : shen_ext,
    shen_duration_seconds: shen_duration,
    shen_language: shen_result.language || '未知',
    shen_text: shen_text,
    shen_confidence: null,
    shen_model: shen_ai_config.asrModel,
    shen_elapsed_ms: shen_elapsed
  };
}

/**
 * 图像识别主流程
 * @param {Object} shen_input { buffer, fileName, mimeType, size }
 * @returns {Promise<Object>} 识别结果
 */
async function shen_recognizeImage(shen_input) {
  const shen_ext = path.extname(shen_input.fileName).toLowerCase().replace('.', '');

  console.log('[shen_recognition_service] 图像识别-接收输入：', JSON.stringify({
    shen_file_name: shen_input.fileName,
    shen_mime_type: shen_input.mimeType,
    shen_size: shen_input.size
  }));

  // 1. 格式校验
  if (SHEN_IMAGE_EXT.indexOf(shen_ext) === -1) {
    throw new Error(`不支持的图片格式 .${shen_ext}，请上传 ${SHEN_IMAGE_EXT.join(' / ')}`);
  }
  console.log('[shen_recognition_service] 图像识别-格式校验通过：', shen_ext, '（允许：' + SHEN_IMAGE_EXT.join(', ') + '）');

  // 2. 图像参数解析（尺寸、格式、Base64 体积）
  const shen_imageInfo = shen_parseImageInfo(shen_input.buffer, shen_ext);
  const shen_width = shen_imageInfo ? shen_imageInfo.width : 0;
  const shen_height = shen_imageInfo ? shen_imageInfo.height : 0;
  const shen_base64 = shen_input.buffer.toString('base64');
  const shen_mime = shen_imageInfo && shen_imageInfo.format === 'jpeg' ? 'image/jpeg' : `image/${shen_ext}`;

  console.log('[shen_recognition_service] 图像识别-图像参数：', JSON.stringify({
    shen_width: shen_width,
    shen_height: shen_height,
    shen_format: shen_imageInfo ? shen_imageInfo.format : shen_ext,
    shen_size: shen_input.size,
    shen_base64_length: shen_base64.length
  }));

  // 3. 组装视觉模型消息（图片以 Base64 内联，日志中只打印摘要避免刷屏）
  const shen_messages = [
    {
      role: 'system',
      content: '你是图像识别助手。请识别图像中的主要目标（一般 3—8 个），按显著程度排序，只输出 JSON，不要输出解释或 Markdown 代码块。格式：{"objects":[{"label":"目标名称","bbox":[x1,y1,x2,y2],"confidence":0.9}],"description":"一句话描述"}。bbox 为图像像素坐标，基于给定图像宽高；confidence 为 0—1 之间的估计值。'
    },
    {
      role: 'user',
      content: [
        {
          type: 'text',
          text: `请识别这张图片（宽 ${shen_width} 像素，高 ${shen_height} 像素）中的主要目标（一般 3—8 个），按显著程度排序，按要求的 JSON 格式返回。`
        },
        {
          type: 'image_url',
          image_url: { url: `data:${shen_mime};base64,${shen_base64}` }
        }
      ]
    }
  ];

  const shen_logMessages = shen_messages.map((shen_message) => {
    if (Array.isArray(shen_message.content)) {
      return {
        role: shen_message.role,
        content: shen_message.content.map((shen_part) => {
          if (shen_part.type === 'image_url') {
            return {
              type: 'image_url',
              image_url: { url: `data:${shen_mime};base64,...（Base64 共 ${shen_base64.length} 字符，已省略）` }
            };
          }
          return shen_part;
        })
      };
    }
    return shen_message;
  });

  console.log('[shen_recognition_service] 图像识别-发送给大模型的数据：', JSON.stringify({
    shen_model: shen_ai_config.visionModel,
    shen_messages: shen_logMessages,
    shen_stream: false
  }, null, 2));

  // 4. 调用视觉模型
  const shen_start = Date.now();
  const shen_result = await shen_requestVisionCompletion(shen_messages);
  const shen_elapsed = Date.now() - shen_start;

  console.log('[shen_recognition_service] 图像识别-大模型返回的数据：', JSON.stringify(shen_result, null, 2));

  // 5. 解析并校验结构化结果
  const shen_content = (shen_result.choices && shen_result.choices[0] && shen_result.choices[0].message && shen_result.choices[0].message.content) || '';
  const shen_parsed = shen_parseJsonObject(shen_content) || { objects: [], description: '' };
  const shen_rawObjects = Array.isArray(shen_parsed.objects) ? shen_parsed.objects : [];
  const shen_objects = [];

  console.log('[shen_recognition_service] 图像识别-结构化解析：', JSON.stringify({
    shen_raw_object_count: shen_rawObjects.length,
    shen_raw_objects: shen_rawObjects
  }, null, 2));

  shen_rawObjects.forEach((shen_object) => {
    const shen_bbox = shen_normalizeBbox(shen_object.bbox, shen_width, shen_height);
    if (!shen_bbox) {
      console.warn('[shen_recognition_service] 图像识别-跳过无效坐标：', JSON.stringify({
        shen_label: shen_object.label,
        shen_bbox: shen_object.bbox
      }));
      return;
    }
    shen_objects.push({
      shen_label: String(shen_object.label || '未命名目标'),
      shen_bbox: shen_bbox,
      shen_confidence: Number(shen_object.confidence) || null
    });
  });

  console.log('[shen_recognition_service] 图像识别-检测目标统计：', JSON.stringify({
    shen_object_count: shen_objects.length,
    shen_objects: shen_objects.map((shen_object) => ({
      shen_label: shen_object.shen_label,
      shen_bbox: shen_object.shen_bbox,
      shen_confidence: shen_object.shen_confidence
    }))
  }, null, 2));

  console.log('[shen_recognition_service] 图像识别-最终识别结果：', JSON.stringify({
    shen_description: shen_parsed.description || '',
    shen_elapsed_ms: shen_elapsed,
    shen_usage: shen_result.usage || null
  }, null, 2));

  return {
    shen_file_name: shen_input.fileName,
    shen_mime_type: shen_input.mimeType,
    shen_size: shen_input.size,
    shen_width: shen_width,
    shen_height: shen_height,
    shen_format: shen_imageInfo ? shen_imageInfo.format : shen_ext,
    shen_objects: shen_objects,
    shen_description: shen_parsed.description || '',
    shen_model: shen_ai_config.visionModel,
    shen_elapsed_ms: shen_elapsed,
    shen_usage: shen_result.usage || null
  };
}

module.exports = {
  shen_recognizeVoice,
  shen_recognizeImage
};
