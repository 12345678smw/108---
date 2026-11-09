/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
 *
 * 图文列表路由（Route 层）
 * 挂载前缀：/api/shen_gallery
 */
const express = require('express');
const { shen_getGalleryList } = require('../controllers/shen_gallery_controller');

const shen_gallery_router = express.Router();

// GET /api/shen_gallery/list —— 获取图文列表
shen_gallery_router.get('/list', shen_getGalleryList);

module.exports = shen_gallery_router;
