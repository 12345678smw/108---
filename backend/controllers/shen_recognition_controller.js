/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-16 | 大模型：DeepSeek-V4.1-Flash
 *
 * 智能识别控制器（语音 / 图像）
 * 职责：接收上传文件，调用识别服务并返回统一 JSON 结果，同时打印链路日志
 */
const { shen_recognizeVoice, shen_recognizeImage } = require('../services/shen_recognition_service');

/**
 * 兼容 multer 中文文件名 latin1 解码问题
 * @param {string} shen_name 原始文件名
 * @returns {string} 修正后的文件名
 */
function shen_decodeFileName(shen_name) {
  if (/[\u4e00-\u9fa5]/.test(shen_name)) {
    return shen_name;
  }
  const shen_decoded = Buffer.from(shen_name, 'latin1').toString('utf8');
  return /[\u4e00-\u9fa5]/.test(shen_decoded) ? shen_decoded : shen_name;
}

/**
 * 语音识别
 * 接口：POST /api/shen_recognition/voice（multipart/form-data，字段名 shen_file）
 */
async function shen_voice(req, res) {
  if (!req.file) {
    console.warn('[shen_recognition_controller] 语音识别-未接收到文件');
    return res.json({ code: 1, msg: '未接收到音频文件，请选择文件后重试', data: null });
  }

  const shen_fileName = shen_decodeFileName(req.file.originalname);

  try {
    const shen_data = await shen_recognizeVoice({
      buffer: req.file.buffer,
      fileName: shen_fileName,
      mimeType: req.file.mimetype,
      size: req.file.size
    });

    console.log('[shen_recognition_controller] 语音识别-发送识别结果：', JSON.stringify({
      code: 0,
      shen_text: shen_data.shen_text,
      shen_language: shen_data.shen_language,
      shen_elapsed_ms: shen_data.shen_elapsed_ms
    }));

    res.json({
      code: 0,
      msg: shen_data.shen_text ? '语音识别完成' : '识别完成，但未检测到有效语音内容',
      data: shen_data
    });
  } catch (shen_error) {
    console.error('[shen_recognition_controller] 语音识别失败：', shen_error.message);
    res.json({ code: 1, msg: shen_error.message || '语音识别失败，请稍后重试', data: null });
  }
}

/**
 * 图像识别
 * 接口：POST /api/shen_recognition/image（multipart/form-data，字段名 shen_file）
 */
async function shen_image(req, res) {
  if (!req.file) {
    console.warn('[shen_recognition_controller] 图像识别-未接收到文件');
    return res.json({ code: 1, msg: '未接收到图片文件，请选择文件后重试', data: null });
  }

  const shen_fileName = shen_decodeFileName(req.file.originalname);

  try {
    const shen_data = await shen_recognizeImage({
      buffer: req.file.buffer,
      fileName: shen_fileName,
      mimeType: req.file.mimetype,
      size: req.file.size
    });

    console.log('[shen_recognition_controller] 图像识别-发送识别结果：', JSON.stringify({
      code: 0,
      shen_object_count: shen_data.shen_objects.length,
      shen_labels: shen_data.shen_objects.map((shen_item) => shen_item.shen_label),
      shen_elapsed_ms: shen_data.shen_elapsed_ms
    }));

    res.json({
      code: 0,
      msg: `图像识别完成，共检测到 ${shen_data.shen_objects.length} 个目标`,
      data: shen_data
    });
  } catch (shen_error) {
    console.error('[shen_recognition_controller] 图像识别失败：', shen_error.message);
    res.json({ code: 1, msg: shen_error.message || '图像识别失败，请稍后重试', data: null });
  }
}

module.exports = {
  shen_voice,
  shen_image
};
