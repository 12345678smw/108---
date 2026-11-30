/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 *
 * 用户认证路由
 * 挂载前缀：/api/shen_auth
 */
const express = require('express');
const {
  shen_captcha,
  shen_registerUser,
  shen_loginUser,
  shen_currentUser,
  shen_logout
} = require('../controllers/shen_auth_controller');

const shen_auth_router = express.Router();

// 获取图形验证码
shen_auth_router.get('/captcha', shen_captcha);

// 注册
shen_auth_router.post('/register', shen_registerUser);

// 登录
shen_auth_router.post('/login', shen_loginUser);

// 获取当前登录用户
shen_auth_router.get('/me', shen_currentUser);

// 退出登录
shen_auth_router.post('/logout', shen_logout);

module.exports = shen_auth_router;
