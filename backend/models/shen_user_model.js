/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 *
 * 用户数据模型（Model 层）
 * 职责：只负责与 shen_user 表交互，不含 HTTP 与加密逻辑
 */
const { shen_pool } = require('../config/shen_db');

/**
 * 按用户名查询用户
 * @param {string} shen_username 用户名
 * @returns {Promise<Object|null>} 用户记录
 */
async function shen_findUserByUsername(shen_username) {
  const shen_sql = `
    SELECT
      shen_user_id,
      shen_username,
      shen_password,
      shen_nickname,
      shen_created_at
    FROM shen_user
    WHERE shen_username = ?
    LIMIT 1
  `;
  const [shen_rows] = await shen_pool.query(shen_sql, [shen_username]);
  return shen_rows.length > 0 ? shen_rows[0] : null;
}

/**
 * 按主键查询用户
 * @param {number} shen_userId 用户 ID
 * @returns {Promise<Object|null>} 用户记录
 */
async function shen_findUserById(shen_userId) {
  const shen_sql = `
    SELECT
      shen_user_id,
      shen_username,
      shen_nickname,
      shen_created_at
    FROM shen_user
    WHERE shen_user_id = ?
    LIMIT 1
  `;
  const [shen_rows] = await shen_pool.query(shen_sql, [shen_userId]);
  return shen_rows.length > 0 ? shen_rows[0] : null;
}

/**
 * 新增用户
 * @param {Object} shen_user { username, password, nickname }
 * @returns {Promise<number>} 新用户 ID
 */
async function shen_createUser(shen_user) {
  const shen_sql = `
    INSERT INTO shen_user (shen_username, shen_password, shen_nickname)
    VALUES (?, ?, ?)
  `;
  const [shen_result] = await shen_pool.query(shen_sql, [
    shen_user.username,
    shen_user.password,
    shen_user.nickname
  ]);
  return shen_result.insertId;
}

module.exports = {
  shen_findUserByUsername,
  shen_findUserById,
  shen_createUser
};
