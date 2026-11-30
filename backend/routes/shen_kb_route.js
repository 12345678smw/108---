/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-12 | 大模型：DeepSeek-V4.1-Flash
 *
 * 知识库路由（Route 层）
 * 挂载前缀：/api/shen_kb
 */
const path = require('path');
const fs = require('fs');
const express = require('express');
const multer = require('multer');
const { shen_allowedTypes } = require('../services/shen_kb_parser');
const {
  shen_uploadFile,
  shen_getDocuments,
  shen_removeDocument,
  shen_ask
} = require('../controllers/shen_kb_controller');

const shen_kb_router = express.Router();

// 上传目录：backend/uploads（已在 .gitignore 中排除）
const shen_uploadDir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(shen_uploadDir, { recursive: true });

// 磁盘存储配置：随机文件名 + 原始扩展名，避免重名覆盖
const shen_storage = multer.diskStorage({
  destination: (req, file, shen_callback) => shen_callback(null, shen_uploadDir),
  filename: (req, file, shen_callback) => {
    const shen_ext = path.extname(file.originalname).toLowerCase();
    const shen_unique = `shen_${Date.now()}_${Math.random().toString(36).slice(2, 8)}${shen_ext}`;
    shen_callback(null, shen_unique);
  }
});

// 上传限制：单文件 10MB，仅允许文档类扩展名
const shen_upload = multer({
  storage: shen_storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, shen_callback) => {
    const shen_ext = path.extname(file.originalname).toLowerCase().replace('.', '');
    if (!shen_allowedTypes.includes(shen_ext)) {
      shen_callback(new Error(`不支持的文件类型 .${shen_ext}，仅支持 ${shen_allowedTypes.join(' / ')}`));
      return;
    }
    shen_callback(null, true);
  }
});

// POST /api/shen_kb/upload —— 上传文件并解析入库（字段名 shen_file）
shen_kb_router.post('/upload', (req, res, next) => {
  shen_upload.single('shen_file')(req, res, (shen_error) => {
    if (shen_error) {
      const shen_message = shen_error.code === 'LIMIT_FILE_SIZE'
        ? '文件超过 10MB 限制，请压缩或拆分后上传'
        : shen_error.message;
      console.error('[shen_kb_route] 上传失败：', shen_message);
      res.json({ code: 1, msg: shen_message, data: null });
      return;
    }
    next();
  });
}, shen_uploadFile);

// GET /api/shen_kb/documents —— 知识库文档列表
shen_kb_router.get('/documents', shen_getDocuments);

// DELETE /api/shen_kb/documents/:id —— 删除知识库文档
shen_kb_router.delete('/documents/:id', shen_removeDocument);

// POST /api/shen_kb/ask —— 基于知识库的问答
shen_kb_router.post('/ask', shen_ask);

module.exports = shen_kb_router;
