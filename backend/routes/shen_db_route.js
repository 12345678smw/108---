/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
 *
 * 数据库路由（Route 层）
 * 挂载前缀：/api/shen_db
 */
const express = require('express');
const { shen_testConnection } = require('../controllers/shen_db_controller');

const shen_db_router = express.Router();

// POST /api/shen_db/connect —— 使用前端输入的用户名、密码测试 MySQL 连接
shen_db_router.post('/connect', shen_testConnection);

module.exports = shen_db_router;
