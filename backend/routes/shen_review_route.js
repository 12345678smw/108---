/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-16 | 大模型：DeepSeek-V4.1-Flash
 *
 * 科技资讯评论情感分类路由
 * 挂载前缀：/api/shen_review
 */
const path = require('path');
const express = require('express');
const multer = require('multer');
const { shen_analyze } = require('../controllers/shen_review_controller');

const shen_review_router = express.Router();

// Excel 文件直接读入内存解析，不落盘
const shen_upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, shen_callback) => {
    const shen_ext = path.extname(file.originalname).toLowerCase().replace('.', '');
    if (['xlsx', 'xls'].indexOf(shen_ext) === -1) {
      shen_callback(new Error(`不支持的文件类型 .${shen_ext}，请上传 xlsx 或 xls 文件`));
      return;
    }
    shen_callback(null, true);
  }
});

// POST /api/shen_review/analyze —— 上传 Excel 并完成情感分类
shen_review_router.post('/analyze', (req, res, next) => {
  shen_upload.single('shen_file')(req, res, (shen_error) => {
    if (shen_error) {
      const shen_message = shen_error.code === 'LIMIT_FILE_SIZE'
        ? '文件超过 5MB 限制，请拆分后上传'
        : shen_error.message;
      console.error('[shen_review_route] 上传失败：', shen_message);
      res.json({ code: 1, msg: shen_message, data: null });
      return;
    }
    next();
  });
}, shen_analyze);

module.exports = shen_review_router;
