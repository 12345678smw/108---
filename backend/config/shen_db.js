/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
 *
 * 数据库连接配置模块
 * 作用：统一从 backend/.env 读取 MySQL 凭据，并导出连接池供 model 层复用
 * 说明：凭据不写死在代码中，代码内不出现任何密码
 */
const path = require('path');
const mysql = require('mysql2/promise');

// 加载 backend/.env，保证在任何启动目录下都能正确读取凭据文件
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

// 数据库连接参数（密码只能来自 .env，代码中不提供默认密码）
const shen_db_config = {
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'shen_tech_db',
  charset: 'utf8mb4',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

// 全局复用的连接池，避免每次请求都重新建立连接
const shen_pool = mysql.createPool(shen_db_config);

module.exports = {
  shen_db_config,
  shen_pool
};
