/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
 *
 * 数据库连接测试控制器（Controller 层）
 * 职责：接收前端传入的用户名、密码等参数，尝试建立 MySQL 连接并回传连接结果
 */
const mysql = require('mysql2/promise');
const { shen_db_config } = require('../config/shen_db');

/**
 * 测试 MySQL 数据库连接
 * 请求体（均可缺省，缺省时使用 backend/.env 中的配置）：
 * { shen_user, shen_password, shen_host, shen_port, shen_database }
 */
async function shen_testConnection(req, res) {
  const shen_body = req.body || {};

  // 组装本次测试使用的连接参数
  const shen_connect_options = {
    host: shen_body.shen_host || shen_db_config.host,
    port: Number(shen_body.shen_port) || shen_db_config.port,
    user: shen_body.shen_user || shen_db_config.user,
    password: typeof shen_body.shen_password === 'string'
      ? shen_body.shen_password
      : shen_db_config.password,
    connectTimeout: 5000,
    charset: 'utf8mb4'
  };

  // 目标数据库：优先使用前端传入，其次使用 .env 中的 DB_NAME
  const shen_target_database = shen_body.shen_database || shen_db_config.database;

  let shen_connection = null;

  try {
    // 1. 建立一次性连接
    shen_connection = await mysql.createConnection(shen_connect_options);

    // 2. 读取服务器版本与当前登录账号
    const [shen_version_rows] = await shen_connection.query(
      'SELECT VERSION() AS shen_mysql_version, USER() AS shen_current_user, NOW() AS shen_server_time'
    );

    // 3. 读取当前账号可见的数据库列表
    const [shen_database_rows] = await shen_connection.query('SHOW DATABASES');

    // 4. 读取目标数据库中的业务表（含记录数，便于前端直观确认）
    const [shen_table_rows] = await shen_connection.query(
      `SELECT TABLE_NAME AS shen_table_name, TABLE_ROWS AS shen_table_rows
         FROM information_schema.TABLES
        WHERE TABLE_SCHEMA = ?
        ORDER BY TABLE_NAME`,
      [shen_target_database]
    );

    // 连接成功：返回完整信息，code = 0
    res.json({
      code: 0,
      msg: 'MySQL 数据库连接成功',
      data: {
        shen_connected: true,
        shen_target: {
          shen_host: shen_connect_options.host,
          shen_port: shen_connect_options.port,
          shen_user: shen_connect_options.user,
          shen_database: shen_target_database
        },
        shen_mysql_version: shen_version_rows[0].shen_mysql_version,
        shen_current_user: shen_version_rows[0].shen_current_user,
        shen_server_time: shen_version_rows[0].shen_server_time,
        shen_databases: shen_database_rows.map((shen_item) => Object.values(shen_item)[0]),
        shen_tables: shen_table_rows
      }
    });
  } catch (shen_error) {
    // 连接失败：仍以统一 JSON 格式返回，code = 1，并带上失败原因
    console.error('[shen_db_controller] 数据库连接失败：', shen_error.message);
    res.json({
      code: 1,
      msg: `MySQL 数据库连接失败：${shen_error.message}`,
      data: {
        shen_connected: false,
        shen_target: {
          shen_host: shen_connect_options.host,
          shen_port: shen_connect_options.port,
          shen_user: shen_connect_options.user,
          shen_database: shen_target_database
        },
        shen_error_code: shen_error.code || 'UNKNOWN',
        shen_error_message: shen_error.message
      }
    });
  } finally {
    // 无论成功失败都关闭本次临时连接，避免连接泄漏
    if (shen_connection) {
      await shen_connection.end().catch(() => {});
    }
  }
}

module.exports = {
  shen_testConnection
};
