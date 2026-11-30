/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
 *
 * 后端服务入口
 * 技术栈：Node.js + Express（RESTful + MVC）
 * 端口：8108（学号后 3 位）
 * 说明：开放所有跨域访问，并以 express.static 托管 frontend/ 目录
 */
const path = require('path');
const express = require('express');
const cors = require('cors');

const { shen_db_config } = require('./config/shen_db');
const shen_db_router = require('./routes/shen_db_route');
const shen_news_router = require('./routes/shen_news_route');
const shen_gallery_router = require('./routes/shen_gallery_route');
const shen_chat_router = require('./routes/shen_chat_route');
const shen_kb_router = require('./routes/shen_kb_route');
const shen_review_router = require('./routes/shen_review_route');
const shen_recognition_router = require('./routes/shen_recognition_route');
const shen_auth_router = require('./routes/shen_auth_route');
const shen_admin_router = require('./routes/shen_admin_route');

const shen_app = express();
const shen_port = Number(process.env.PORT) || 8108;

// 中间件：允许所有跨域请求（含 JSON 请求体解析）
shen_app.use(cors());
shen_app.use(express.json());
shen_app.use(express.urlencoded({ extended: true }));

// 静态资源：托管 frontend 目录，直接通过 http://localhost:8108/index.html 访问页面
shen_app.use(express.static(path.join(__dirname, '..', 'frontend')));

// 业务接口统一以 /api/ 为前缀
shen_app.use('/api/shen_db', shen_db_router);
shen_app.use('/api/shen_news', shen_news_router);
shen_app.use('/api/shen_gallery', shen_gallery_router);
shen_app.use('/api/shen_chat', shen_chat_router);
shen_app.use('/api/shen_kb', shen_kb_router);
shen_app.use('/api/shen_review', shen_review_router);
shen_app.use('/api/shen_recognition', shen_recognition_router);
shen_app.use('/api/shen_auth', shen_auth_router);
shen_app.use('/api/shen_admin', shen_admin_router);

// 接口 404 处理：保持统一 JSON 响应格式
shen_app.use('/api', (req, res) => {
  res.status(404).json({
    code: 404,
    msg: `接口不存在：${req.method} ${req.originalUrl}`,
    data: null
  });
});

// 全局异常处理：防止未捕获错误导致服务中断
shen_app.use((shen_error, req, res, next) => {
  console.error('[shen_app] 服务异常：', shen_error);
  res.status(500).json({
    code: 500,
    msg: `服务器内部错误：${shen_error.message}`,
    data: null
  });
});

// 启动服务
shen_app.listen(shen_port, () => {
  console.log('==========================================');
  console.log('科技新闻全栈项目后端已启动');
  console.log(`姓名：沈明伟  学号：24001010108`);
  console.log(`页面地址：http://localhost:${shen_port}/index.html`);
  console.log(`接口前缀：http://localhost:${shen_port}/api/`);
  console.log(`数据库：${shen_db_config.database}@${shen_db_config.host}:${shen_db_config.port}`);
  console.log('==========================================');
});
