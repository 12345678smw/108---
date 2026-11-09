/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
 *
 * 科技新闻路由（Route 层）
 * 挂载前缀：/api/shen_news
 */
const express = require('express');
const { shen_getNewsList } = require('../controllers/shen_news_controller');

const shen_news_router = express.Router();

// GET /api/shen_news/list —— 获取科技新闻列表
shen_news_router.get('/list', shen_getNewsList);

module.exports = shen_news_router;
