/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 *
 * 用户表初始化脚本
 * 作用：创建 shen_user 表并写入 8 个测试账号（密码 scrypt 加密），
 *      同时输出可直接记录到 shen_database.md 的建表与插入 SQL
 * 用法：node backend/scripts/shen_user_seed.js
 */
const path = require('path');
const { shen_pool } = require('../config/shen_db');
const { shen_hashPassword } = require('../services/shen_auth_service');

// 建表语句
const SHEN_CREATE_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS shen_user (
  shen_user_id INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '用户主键',
  shen_username VARCHAR(32) NOT NULL COMMENT '用户名（4—20 位字母数字下划线）',
  shen_password VARCHAR(255) NOT NULL COMMENT '密码哈希（scrypt$盐$哈希）',
  shen_nickname VARCHAR(32) NOT NULL COMMENT '昵称',
  shen_created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  PRIMARY KEY (shen_user_id),
  UNIQUE KEY uk_shen_username (shen_username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户账号表';
`;

// 测试账号（密码统一为 Keji@2026，实际入库为加密哈希）
const SHEN_TEST_USERS = [
  { username: 'shen_keji01', nickname: '科技观察员01', password: 'Keji@2026' },
  { username: 'shen_keji02', nickname: '科技观察员02', password: 'Keji@2026' },
  { username: 'shen_keji03', nickname: '科技观察员03', password: 'Keji@2026' },
  { username: 'shen_keji04', nickname: '科技观察员04', password: 'Keji@2026' },
  { username: 'shen_keji05', nickname: '科技观察员05', password: 'Keji@2026' },
  { username: 'shen_keji06', nickname: '科技观察员06', password: 'Keji@2026' },
  { username: 'shen_admin', nickname: '平台管理员', password: 'Admin@2026' },
  { username: 'shen_guest', nickname: '访客体验账号', password: 'Guest@2026' }
];

async function shen_main() {
  console.log('--- 建表 ---');
  console.log(SHEN_CREATE_TABLE_SQL.trim());
  await shen_pool.query(SHEN_CREATE_TABLE_SQL);

  const [shen_existing] = await shen_pool.query('SELECT COUNT(*) AS shen_total FROM shen_user');
  console.log('当前用户数：', shen_existing[0].shen_total);

  console.log('--- 插入测试账号 ---');
  for (const shen_user of SHEN_TEST_USERS) {
    const shen_hash = shen_hashPassword(shen_user.password);
    await shen_pool.query(
      'INSERT IGNORE INTO shen_user (shen_username, shen_password, shen_nickname) VALUES (?, ?, ?)',
      [shen_user.username, shen_hash, shen_user.nickname]
    );
    console.log(`INSERT IGNORE INTO shen_user (shen_username, shen_password, shen_nickname) VALUES ('${shen_user.username}', '${shen_hash}', '${shen_user.nickname}');`);
  }

  const [shen_rows] = await shen_pool.query(
    'SELECT shen_user_id, shen_username, shen_nickname, shen_created_at FROM shen_user ORDER BY shen_user_id'
  );
  console.log('--- 用户列表 ---');
  console.table(shen_rows);

  await shen_pool.end();
}

shen_main().catch((shen_error) => {
  console.error('初始化失败：', shen_error.message);
  process.exit(1);
});
