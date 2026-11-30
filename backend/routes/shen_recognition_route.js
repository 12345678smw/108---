/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-16 | 大模型：DeepSeek-V4.1-Flash
 *
 * 智能识别路由（语音识别 / 图像识别）
 * 挂载前缀：/api/shen_recognition
 */
const path = require('path');
const express = require('express');
const multer = require('multer');
const { shen_voice, shen_image } = require('../controllers/shen_recognition_controller');

const shen_recognition_router = express.Router();

/**
 * 生成上传中间件（内存存储 + 扩展名白名单 + 大小限制）
 * @param {Array<string>} shen_extList 允许的扩展名
 * @param {number} shen_maxSize 大小上限（字节）
 * @param {string} shen_label 日志标签
 */
function shen_createUpload(shen_extList, shen_maxSize, shen_label) {
  const shen_upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: shen_maxSize },
    fileFilter: (req, file, shen_callback) => {
      const shen_ext = path.extname(file.originalname).toLowerCase().replace('.', '');
      if (shen_extList.indexOf(shen_ext) === -1) {
        shen_callback(new Error(`不支持的${shen_label}格式 .${shen_ext}，请上传 ${shen_extList.join(' / ')}`));
        return;
      }
      shen_callback(null, true);
    }
  });

  // 包装一次，把 multer 的错误转成统一 JSON 响应
  return (req, res, next) => {
    shen_upload.single('shen_file')(req, res, (shen_error) => {
      if (shen_error) {
        const shen_message = shen_error.code === 'LIMIT_FILE_SIZE'
          ? `${shen_label}文件超过 ${Math.round(shen_maxSize / 1024 / 1024)}MB 限制`
          : shen_error.message;
        console.error(`[shen_recognition_route] ${shen_label}上传失败：`, shen_message);
        res.json({ code: 1, msg: shen_message, data: null });
        return;
      }
      next();
    });
  };
}

// POST /api/shen_recognition/voice —— 语音识别（音频 ≤10MB）
shen_recognition_router.post(
  '/voice',
  shen_createUpload(['wav', 'mp3', 'm4a', 'flac', 'ogg', 'aac', 'webm'], 10 * 1024 * 1024, '音频'),
  shen_voice
);

// POST /api/shen_recognition/image —— 图像识别（图片 ≤5MB）
shen_recognition_router.post(
  '/image',
  shen_createUpload(['jpg', 'jpeg', 'png', 'webp', 'bmp'], 5 * 1024 * 1024, '图片'),
  shen_image
);

module.exports = shen_recognition_router;
