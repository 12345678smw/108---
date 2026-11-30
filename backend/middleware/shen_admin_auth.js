/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 *
 * 后台管理鉴权中间件
 * 职责：校验 Authorization: Bearer <token>，未登录或令牌失效统一返回 401
 */
const { shen_verifyToken } = require('../services/shen_auth_service');

/**
 * 管理接口鉴权
 * @param {Object} shen_req 请求
 * @param {Object} shen_res 响应
 * @param {Function} shen_next 下一个中间件
 */
function shen_admin_auth(shen_req, shen_res, shen_next) {
  const shen_header = shen_req.headers.authorization || '';
  const shen_token = shen_header.indexOf('Bearer ') === 0 ? shen_header.slice(7).trim() : '';
  const shen_payload = shen_verifyToken(shen_token);

  if (!shen_payload) {
    console.warn('[shen_admin_auth] 未授权访问：', shen_req.method, shen_req.originalUrl);
    shen_res.status(401).json({ code: 401, msg: '未登录或登录状态已失效，请重新登录', data: null });
    return;
  }

  shen_req.shen_admin = shen_payload;
  shen_next();
}

module.exports = shen_admin_auth;
