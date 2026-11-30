/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-12 | 大模型：DeepSeek-V4.1-Flash
 *
 * AI 聊天路由（Route 层）
 * 挂载前缀：/api/shen_chat
 */
const express = require('express');
const { shen_chat } = require('../controllers/shen_chat_controller');

const shen_chat_router = express.Router();

// POST /api/shen_chat/completions —— 发送对话消息，返回 AI 回复
shen_chat_router.post('/completions', shen_chat);

module.exports = shen_chat_router;
