/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-16 | 大模型：DeepSeek-V4.1-Flash
 *
 * 智能识别页面逻辑
 * 语音：选择音频 -> 上传后端 -> 语音转文字 -> 展示文本与参数
 * 图像：选择图片 -> 预览 -> 上传后端 -> 目标检测 -> 画布标注框与目标列表
 * 全链路关键节点同步输出到浏览器控制台
 */
(function () {
  var shen_voiceUrl = window.location.origin + '/api/shen_recognition/voice';
  var shen_imageUrl = window.location.origin + '/api/shen_recognition/image';

  // 检测框颜色（按目标序号循环使用）
  var shen_boxColors = ['#e74c3c', '#f39c12', '#27ae60', '#2980b9', '#8e44ad', '#16a085'];

  /**
   * 转义 HTML
   * @param {*} shen_value 原始值
   * @returns {string} 转义结果
   */
  function shen_escapeHtml(shen_value) {
    return String(shen_value === null || shen_value === undefined ? '' : shen_value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * 格式化文件大小
   * @param {number} shen_bytes 字节数
   * @returns {string} 展示文本
   */
  function shen_formatSize(shen_bytes) {
    var shen_size = Number(shen_bytes) || 0;
    if (shen_size >= 1024 * 1024) {
      return (shen_size / (1024 * 1024)).toFixed(2) + ' MB';
    }
    if (shen_size >= 1024) {
      return (shen_size / 1024).toFixed(1) + ' KB';
    }
    return shen_size + ' B';
  }

  /**
   * 更新状态提示
   * @param {HTMLElement} shen_box 状态容器
   * @param {boolean} shen_isSuccess 是否成功
   * @param {string} shen_message 提示文案
   */
  function shen_setStatus(shen_box, shen_isSuccess, shen_message) {
    if (!shen_message) {
      shen_box.className = 'shen_status';
      shen_box.textContent = '';
      return;
    }
    shen_box.className = 'shen_status is-show ' + (shen_isSuccess ? 'is-success' : 'is-error');
    shen_box.textContent = shen_message;
  }

  /**
   * 渲染键值对元信息
   * @param {HTMLElement} shen_box dl 容器
   * @param {Array<Array>} shen_items [[键, 值], ...]
   */
  function shen_renderMeta(shen_box, shen_items) {
    var shen_html = '';
    shen_items.forEach(function (shen_item) {
      shen_html += '<dt>' + shen_escapeHtml(shen_item[0]) + '</dt><dd>' + shen_escapeHtml(shen_item[1]) + '</dd>';
    });
    shen_box.innerHTML = shen_html;
  }

  /**
   * 绑定拖拽与选择事件
   * @param {HTMLElement} shen_drop 拖拽区域
   * @param {HTMLInputElement} shen_input 文件输入
   * @param {Function} shen_onSelect 选择回调
   */
  function shen_bindDrop(shen_drop, shen_input, shen_onSelect) {
    shen_input.addEventListener('change', function () {
      shen_onSelect(shen_input.files && shen_input.files[0]);
    });

    shen_drop.addEventListener('dragover', function (shen_event) {
      shen_event.preventDefault();
      shen_drop.classList.add('is-dragover');
    });

    shen_drop.addEventListener('dragleave', function () {
      shen_drop.classList.remove('is-dragover');
    });

    shen_drop.addEventListener('drop', function (shen_event) {
      shen_event.preventDefault();
      shen_drop.classList.remove('is-dragover');
      shen_onSelect(shen_event.dataTransfer && shen_event.dataTransfer.files && shen_event.dataTransfer.files[0]);
    });
  }

  // ============ 语音识别 ============
  var shen_voiceDrop = document.getElementById('shen_voice_drop');
  var shen_voiceInput = document.getElementById('shen_voice_file');
  var shen_voiceName = document.getElementById('shen_voice_name');
  var shen_voiceBtn = document.getElementById('shen_voice_btn');
  var shen_voiceStatus = document.getElementById('shen_voice_status');
  var shen_voiceResult = document.getElementById('shen_voice_result');
  var shen_voiceText = document.getElementById('shen_voice_text');
  var shen_voiceMeta = document.getElementById('shen_voice_meta');

  var shen_voiceFile = null;
  var shen_voiceBusy = false;

  // 录音相关状态
  var shen_recordBtn = document.getElementById('shen_voice_record');
  var shen_recordTip = document.getElementById('shen_voice_record_tip');
  var shen_recording = false;
  var shen_recordStream = null;
  var shen_recordCtx = null;
  var shen_recordProcessor = null;
  var shen_recordChunks = [];
  var shen_recordTimer = null;
  var shen_recordSeconds = 0;
  var SHEN_RECORD_MAX_SECONDS = 90;

  document.getElementById('shen_voice_api').textContent = shen_voiceUrl;
  document.getElementById('shen_voice_api').href = shen_voiceUrl;
  document.getElementById('shen_image_api').textContent = shen_imageUrl;
  document.getElementById('shen_image_api').href = shen_imageUrl;

  shen_bindDrop(shen_voiceDrop, shen_voiceInput, function (shen_file) {
    if (!shen_file) {
      return;
    }
    if (shen_recording) {
      shen_stopRecord();
    }
    var shen_ext = (shen_file.name.split('.').pop() || '').toLowerCase();
    var shen_allowed = ['wav', 'mp3', 'm4a', 'flac', 'ogg', 'aac', 'webm'];
    if (shen_allowed.indexOf(shen_ext) === -1) {
      shen_setStatus(shen_voiceStatus, false, '不支持的音频格式，请上传 wav / mp3 / m4a 等文件');
      return;
    }
    if (shen_file.size > 10 * 1024 * 1024) {
      shen_setStatus(shen_voiceStatus, false, '音频超过 10MB 限制，请压缩后上传');
      return;
    }
    shen_voiceFile = shen_file;
    shen_voiceName.textContent = shen_file.name + '（' + shen_formatSize(shen_file.size) + '）';
    shen_voiceBtn.disabled = false;
    shen_setStatus(shen_voiceStatus, true, '');
  });

  function shen_submitVoice() {
    if (!shen_voiceFile || shen_voiceBusy) {
      return;
    }

    shen_voiceBusy = true;
    shen_voiceBtn.disabled = true;
    shen_voiceBtn.textContent = '识别中...';
    shen_setStatus(shen_voiceStatus, true, '正在上传音频并调用语音识别模型，请稍候...');

    console.log('【语音识别】接收输入：', {
      shen_file_name: shen_voiceFile.name,
      shen_size: shen_voiceFile.size,
      shen_type: shen_voiceFile.type
    });
    console.log('【语音识别】发送识别请求：', shen_voiceUrl);

    var shen_form = new FormData();
    shen_form.append('shen_file', shen_voiceFile);

    fetch(shen_voiceUrl, { method: 'POST', body: shen_form })
      .then(function (shen_response) {
        return shen_response.json();
      })
      .then(function (shen_result) {
        console.log('【语音识别】收到识别结果：', shen_result);
        if (shen_result.code !== 0) {
          shen_setStatus(shen_voiceStatus, false, shen_result.msg);
          return;
        }

        var shen_data = shen_result.data;
        console.log('【语音识别】发送结果数据至页面：', {
          shen_text: shen_data.shen_text,
          shen_language: shen_data.shen_language,
          shen_elapsed_ms: shen_data.shen_elapsed_ms
        });

        shen_voiceText.textContent = shen_data.shen_text || '（未识别到有效语音内容）';
        shen_renderMeta(shen_voiceMeta, [
          ['识别语言', shen_data.shen_language],
          ['音频时长', shen_data.shen_duration_seconds ? shen_data.shen_duration_seconds + ' 秒' : '未知'],
          ['音频格式', shen_data.shen_format],
          ['文件大小', shen_formatSize(shen_data.shen_size)],
          ['识别耗时', shen_data.shen_elapsed_ms + ' ms'],
          ['使用模型', shen_data.shen_model],
          ['识别置信度', '接口未返回（端到端模型不提供）']
        ]);
        shen_voiceResult.hidden = false;
        shen_setStatus(shen_voiceStatus, true, shen_result.msg);
      })
      .catch(function (shen_error) {
        console.error('【语音识别】请求异常：', shen_error);
        shen_setStatus(shen_voiceStatus, false, '识别失败：无法访问后端接口，请确认服务已在 8108 端口启动');
      })
      .finally(function () {
        shen_voiceBusy = false;
        shen_voiceBtn.disabled = !shen_voiceFile;
        shen_voiceBtn.textContent = '开始识别';
      });
  }

  shen_voiceBtn.addEventListener('click', shen_submitVoice);

  // ============ 麦克风录音（前端编码为 WAV 后复用语音识别接口） ============

  /**
   * 向 DataView 写入 ASCII 字符串（用于 WAV 头）
   * @param {DataView} shen_view 视图
   * @param {number} shen_offset 偏移
   * @param {string} shen_text 文本
   */
  function shen_writeAscii(shen_view, shen_offset, shen_text) {
    for (var shen_index = 0; shen_index < shen_text.length; shen_index += 1) {
      shen_view.setUint8(shen_offset + shen_index, shen_text.charCodeAt(shen_index));
    }
  }

  /**
   * 将 Float32 PCM 分片编码为 16 位单声道 WAV
   * @param {Array<Float32Array>} shen_chunks 音频分片
   * @param {number} shen_sampleRate 采样率
   * @returns {Blob} WAV 文件
   */
  function shen_encodeWav(shen_chunks, shen_sampleRate) {
    var shen_total = 0;
    shen_chunks.forEach(function (shen_chunk) {
      shen_total += shen_chunk.length;
    });

    var shen_buffer = new ArrayBuffer(44 + shen_total * 2);
    var shen_view = new DataView(shen_buffer);

    shen_writeAscii(shen_view, 0, 'RIFF');
    shen_view.setUint32(4, 36 + shen_total * 2, true);
    shen_writeAscii(shen_view, 8, 'WAVE');
    shen_writeAscii(shen_view, 12, 'fmt ');
    shen_view.setUint32(16, 16, true);
    shen_view.setUint16(20, 1, true);
    shen_view.setUint16(22, 1, true);
    shen_view.setUint32(24, shen_sampleRate, true);
    shen_view.setUint32(28, shen_sampleRate * 2, true);
    shen_view.setUint16(32, 2, true);
    shen_view.setUint16(34, 16, true);
    shen_writeAscii(shen_view, 36, 'data');
    shen_view.setUint32(40, shen_total * 2, true);

    var shen_offset = 44;
    shen_chunks.forEach(function (shen_chunk) {
      for (var shen_index = 0; shen_index < shen_chunk.length; shen_index += 1) {
        var shen_sample = Math.max(-1, Math.min(1, shen_chunk[shen_index]));
        shen_view.setInt16(shen_offset, shen_sample < 0 ? shen_sample * 0x8000 : shen_sample * 0x7fff, true);
        shen_offset += 2;
      }
    });

    return new Blob([shen_buffer], { type: 'audio/wav' });
  }

  /**
   * 同步录音按钮与识别按钮状态
   * @param {boolean} shen_isRecording 是否正在录音
   */
  function shen_setRecordUi(shen_isRecording) {
    if (shen_isRecording) {
      shen_recordBtn.textContent = '停止录音（' + shen_recordSeconds + 's）';
      shen_recordBtn.classList.add('is-recording');
      shen_voiceBtn.disabled = true;
    } else {
      shen_recordBtn.textContent = '开始录音';
      shen_recordBtn.classList.remove('is-recording');
      shen_voiceBtn.disabled = !shen_voiceFile;
    }
  }

  /**
   * 开始录音
   */
  function shen_startRecord() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      shen_setStatus(shen_voiceStatus, false, '当前浏览器不支持录音，请使用 Chrome / Edge 并上传音频文件');
      return;
    }

    console.log('【语音识别】开始录音：请求麦克风权限');

    navigator.mediaDevices.getUserMedia({ audio: true })
      .then(function (shen_stream) {
        shen_recordStream = shen_stream;
        var shen_AudioCtx = window.AudioContext || window.webkitAudioContext;
        shen_recordCtx = new shen_AudioCtx();
        shen_recordChunks = [];

        var shen_source = shen_recordCtx.createMediaStreamSource(shen_stream);
        shen_recordProcessor = shen_recordCtx.createScriptProcessor(4096, 1, 1);
        shen_recordProcessor.onaudioprocess = function (shen_event) {
          shen_recordChunks.push(new Float32Array(shen_event.inputBuffer.getChannelData(0)));
        };
        shen_source.connect(shen_recordProcessor);
        shen_recordProcessor.connect(shen_recordCtx.destination);

        shen_recording = true;
        shen_recordSeconds = 0;
        shen_setRecordUi(true);
        shen_setStatus(shen_voiceStatus, true, '录音中，点击“停止录音”结束');
        shen_recordTip.textContent = '正在使用麦克风录音，最长 90 秒，超时后自动停止';

        console.log('【语音识别】麦克风已连接：', {
          shen_sample_rate: shen_recordCtx.sampleRate,
          shen_channels: 1,
          shen_buffer_size: 4096,
          shen_max_seconds: SHEN_RECORD_MAX_SECONDS
        });

        shen_recordTimer = setInterval(function () {
          shen_recordSeconds += 1;
          shen_setRecordUi(true);
          if (shen_recordSeconds >= SHEN_RECORD_MAX_SECONDS) {
            console.log('【语音识别】录音达到 90 秒上限，自动停止');
            shen_stopRecord();
          }
        }, 1000);
      })
      .catch(function (shen_error) {
        console.error('【语音识别】录音启动失败：', shen_error);
        var shen_message = shen_error && shen_error.name === 'NotAllowedError'
          ? '麦克风权限被拒绝，请在浏览器地址栏允许麦克风后重试'
          : '无法启动录音，请检查麦克风设备是否可用';
        shen_setStatus(shen_voiceStatus, false, shen_message);
      });
  }

  /**
   * 停止录音并生成 WAV 文件填入待识别文件
   */
  function shen_stopRecord() {
    if (!shen_recording) {
      return;
    }

    shen_recording = false;
    clearInterval(shen_recordTimer);
    shen_recordTimer = null;

    var shen_sampleRate = shen_recordCtx ? shen_recordCtx.sampleRate : 48000;

    try {
      shen_recordProcessor.disconnect();
    } catch (shen_error) {
      // 忽略断开异常
    }
    try {
      shen_recordCtx.close();
    } catch (shen_error) {
      // 忽略关闭异常
    }
    if (shen_recordStream) {
      shen_recordStream.getTracks().forEach(function (shen_track) {
        shen_track.stop();
      });
      shen_recordStream = null;
    }

    var shen_totalSamples = 0;
    shen_recordChunks.forEach(function (shen_chunk) {
      shen_totalSamples += shen_chunk.length;
    });

    if (shen_totalSamples === 0) {
      console.warn('【语音识别】录音结束但未采集到音频数据');
      shen_setRecordUi(false);
      shen_setStatus(shen_voiceStatus, false, '未采集到音频数据，请检查麦克风后重试');
      return;
    }

    var shen_blob = shen_encodeWav(shen_recordChunks, shen_sampleRate);
    var shen_seconds = (shen_totalSamples / shen_sampleRate).toFixed(1);
    var shen_timeText = new Date().toTimeString().slice(0, 8).replace(/:/g, '');
    var shen_fileName = '录音-' + shen_timeText + '.wav';
    var shen_file = new File([shen_blob], shen_fileName, { type: 'audio/wav' });

    // 同步写入文件输入框，保持与手动选择文件一致的状态
    try {
      var shen_dt = new DataTransfer();
      shen_dt.items.add(shen_file);
      shen_voiceInput.files = shen_dt.files;
    } catch (shen_error) {
      console.warn('【语音识别】无法写入文件输入框，仅使用内存文件：', shen_error);
    }

    shen_voiceFile = shen_file;
    shen_voiceName.textContent = shen_fileName + '（' + shen_formatSize(shen_file.size) + '，' + shen_seconds + ' 秒）';
    shen_recordChunks = [];
    shen_setRecordUi(false);
    shen_setStatus(shen_voiceStatus, true, '录音完成，点击“开始识别”进行语音转文字');
    shen_recordTip.textContent = '录音已生成 WAV 待识别音频，也可以重新录音或改为上传文件';

    console.log('【语音识别】录音结束：', {
      shen_seconds: Number(shen_seconds),
      shen_sample_rate: shen_sampleRate,
      shen_samples: shen_totalSamples,
      shen_wav_size: shen_blob.size,
      shen_file_name: shen_fileName
    });
  }

  /**
   * 录音按钮：根据状态开始或停止
   */
  shen_recordBtn.addEventListener('click', function () {
    if (shen_recording) {
      shen_stopRecord();
    } else {
      shen_startRecord();
    }
  });

  // ============ 图像识别 ============
  var shen_imageDrop = document.getElementById('shen_image_drop');
  var shen_imageInput = document.getElementById('shen_image_file');
  var shen_imageName = document.getElementById('shen_image_name');
  var shen_imageBtn = document.getElementById('shen_image_btn');
  var shen_imageStatus = document.getElementById('shen_image_status');
  var shen_imageResult = document.getElementById('shen_image_result');
  var shen_imageCanvas = document.getElementById('shen_image_canvas');
  var shen_imageTbody = document.getElementById('shen_image_tbody');
  var shen_imageDesc = document.getElementById('shen_image_desc');
  var shen_imageMeta = document.getElementById('shen_image_meta');

  var shen_imageFile = null;
  var shen_imageElement = null;
  var shen_imageBusy = false;

  /**
   * 在画布上绘制原图与检测框
   * @param {Array} shen_objects 检测目标
   */
  function shen_drawImage(shen_objects) {
    if (!shen_imageElement) {
      return;
    }
    var shen_ctx = shen_imageCanvas.getContext('2d');
    shen_imageCanvas.width = shen_imageElement.naturalWidth;
    shen_imageCanvas.height = shen_imageElement.naturalHeight;
    shen_ctx.drawImage(shen_imageElement, 0, 0);

    var shen_lineWidth = Math.max(3, Math.round(shen_imageCanvas.width / 260));
    var shen_fontSize = Math.max(14, Math.round(shen_imageCanvas.width / 42));

    (shen_objects || []).forEach(function (shen_object, shen_index) {
      var shen_bbox = shen_object.shen_bbox;
      var shen_color = shen_boxColors[shen_index % shen_boxColors.length];
      var shen_label = shen_object.shen_label + ' ' + Math.round((shen_object.shen_confidence || 0) * 100) + '%';

      shen_ctx.strokeStyle = shen_color;
      shen_ctx.lineWidth = shen_lineWidth;
      shen_ctx.strokeRect(shen_bbox[0], shen_bbox[1], shen_bbox[2] - shen_bbox[0], shen_bbox[3] - shen_bbox[1]);

      shen_ctx.font = 'bold ' + shen_fontSize + 'px "Microsoft YaHei", sans-serif';
      var shen_textWidth = shen_ctx.measureText(shen_label).width;
      var shen_textHeight = shen_fontSize + 10;
      var shen_bgY = shen_bbox[1] - shen_textHeight < 0 ? shen_bbox[1] : shen_bbox[1] - shen_textHeight;

      shen_ctx.fillStyle = shen_color;
      shen_ctx.fillRect(shen_bbox[0], shen_bgY, shen_textWidth + 12, shen_textHeight);
      shen_ctx.fillStyle = '#ffffff';
      shen_ctx.textBaseline = 'middle';
      shen_ctx.fillText(shen_label, shen_bbox[0] + 6, shen_bgY + shen_textHeight / 2);
    });

    console.log('【图像识别】绘制检测框：', {
      shen_object_count: (shen_objects || []).length,
      shen_canvas_width: shen_imageCanvas.width,
      shen_canvas_height: shen_imageCanvas.height
    });
  }

  shen_bindDrop(shen_imageDrop, shen_imageInput, function (shen_file) {
    if (!shen_file) {
      return;
    }
    var shen_ext = (shen_file.name.split('.').pop() || '').toLowerCase();
    var shen_allowed = ['jpg', 'jpeg', 'png', 'webp', 'bmp'];
    if (shen_allowed.indexOf(shen_ext) === -1) {
      shen_setStatus(shen_imageStatus, false, '不支持的图片格式，请上传 jpg / png / webp 等文件');
      return;
    }
    if (shen_file.size > 5 * 1024 * 1024) {
      shen_setStatus(shen_imageStatus, false, '图片超过 5MB 限制，请压缩后上传');
      return;
    }

    shen_imageFile = shen_file;
    shen_imageName.textContent = shen_file.name + '（' + shen_formatSize(shen_file.size) + '）';
    shen_imageBtn.disabled = false;
    shen_setStatus(shen_imageStatus, true, '');
    shen_imageResult.hidden = false;
    shen_imageTbody.innerHTML = '';
    shen_imageDesc.textContent = '';
    shen_imageMeta.innerHTML = '';

    shen_imageElement = new Image();
    shen_imageElement.onload = function () {
      shen_drawImage([]);
      console.log('【图像识别】本地预览完成：', {
        shen_width: shen_imageElement.naturalWidth,
        shen_height: shen_imageElement.naturalHeight
      });
    };
    shen_imageElement.src = URL.createObjectURL(shen_file);
  });

  function shen_submitImage() {
    if (!shen_imageFile || shen_imageBusy) {
      return;
    }

    shen_imageBusy = true;
    shen_imageBtn.disabled = true;
    shen_imageBtn.textContent = '识别中...';
    shen_setStatus(shen_imageStatus, true, '正在上传图片并调用视觉模型，通常需要数秒至一分钟...');

    console.log('【图像识别】接收输入：', {
      shen_file_name: shen_imageFile.name,
      shen_size: shen_imageFile.size,
      shen_type: shen_imageFile.type,
      shen_width: shen_imageElement ? shen_imageElement.naturalWidth : null,
      shen_height: shen_imageElement ? shen_imageElement.naturalHeight : null
    });
    console.log('【图像识别】发送识别请求：', shen_imageUrl);

    var shen_form = new FormData();
    shen_form.append('shen_file', shen_imageFile);

    fetch(shen_imageUrl, { method: 'POST', body: shen_form })
      .then(function (shen_response) {
        return shen_response.json();
      })
      .then(function (shen_result) {
        console.log('【图像识别】收到识别结果：', shen_result);
        if (shen_result.code !== 0) {
          shen_setStatus(shen_imageStatus, false, shen_result.msg);
          return;
        }

        var shen_data = shen_result.data;
        console.log('【图像识别】发送结果数据至页面：', {
          shen_object_count: shen_data.shen_objects.length,
          shen_labels: shen_data.shen_objects.map(function (shen_item) { return shen_item.shen_label; }),
          shen_elapsed_ms: shen_data.shen_elapsed_ms
        });

        shen_drawImage(shen_data.shen_objects);

        var shen_html = '';
        if (shen_data.shen_objects.length === 0) {
          shen_html = '<tr><td colspan="3">未检测到目标</td></tr>';
        }
        shen_data.shen_objects.forEach(function (shen_item) {
          shen_html += '<tr>' +
            '<td>' + shen_escapeHtml(shen_item.shen_label) + '</td>' +
            '<td>' + (shen_item.shen_confidence ? Math.round(shen_item.shen_confidence * 100) + '%' : '--') + '</td>' +
            '<td>(' + shen_item.shen_bbox.join(', ') + ')</td>' +
          '</tr>';
        });
        shen_imageTbody.innerHTML = shen_html;
        shen_imageDesc.textContent = shen_data.shen_description || '';

        shen_renderMeta(shen_imageMeta, [
          ['图像尺寸', shen_data.shen_width + ' × ' + shen_data.shen_height],
          ['图像格式', shen_data.shen_format],
          ['文件大小', shen_formatSize(shen_data.shen_size)],
          ['目标数量', shen_data.shen_objects.length + ' 个'],
          ['识别耗时', shen_data.shen_elapsed_ms + ' ms'],
          ['使用模型', shen_data.shen_model]
        ]);

        shen_setStatus(shen_imageStatus, true, shen_result.msg);
      })
      .catch(function (shen_error) {
        console.error('【图像识别】请求异常：', shen_error);
        shen_setStatus(shen_imageStatus, false, '识别失败：无法访问后端接口，请确认服务已在 8108 端口启动');
      })
      .finally(function () {
        shen_imageBusy = false;
        shen_imageBtn.disabled = !shen_imageFile;
        shen_imageBtn.textContent = '开始识别';
      });
  }

  shen_imageBtn.addEventListener('click', shen_submitImage);
})();
