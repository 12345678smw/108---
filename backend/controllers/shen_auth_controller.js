/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 *
 * 用户认证控制器（Controller 层）
 * 职责：解析请求、调用认证服务、返回统一 JSON，并打印关键日志
 */
const {
  shen_createCaptcha,
  shen_register,
  shen_login,
  shen_getCurrentUser
} = require('../services/shen_auth_service');

/**
 * 从请求头中提取 Bearer Token
 * @param {Object} shen_req Express 请求对象
 * @returns {string} token
 */
function shen_readToken(shen_req) {
  const shen_header = shen_req.headers.authorization || '';
  if (shen_header.indexOf('Bearer ') === 0) {
    return shen_header.slice(7).trim();
  }
  return '';
}

/**
 * 获取图形验证码
 * 接口：GET /api/shen_auth/captcha
 */
function shen_captcha(shen_req, shen_res) {
  const shen_captchaData = shen_createCaptcha();
  console.log('[shen_auth_controller] 已生成图形验证码：', shen_captchaData.id);
  shen_res.json({
    code: 0,
    msg: '验证码获取成功',
    data: {
      shen_captcha_id: shen_captchaData.id,
      shen_captcha_svg: shen_captchaData.svg
    }
  });
}

/**
 * 用户注册
 * 接口：POST /api/shen_auth/register
 */
async function shen_registerUser(shen_req, shen_res) {
  try {
    const shen_result = await shen_register(shen_req.body || {});
    console.log('[shen_auth_controller] 注册请求处理完成：', JSON.stringify({
      shen_username: (shen_req.body && shen_req.body.shen_username) || '',
      code: shen_result.code,
      msg: shen_result.msg
    }));
    shen_res.json(shen_result);
  } catch (shen_error) {
    console.error('[shen_auth_controller] 注册失败：', shen_error.message);
    shen_res.json({ code: 1, msg: '注册失败：' + shen_error.message, data: null });
  }
}

/**
 * 用户登录
 * 接口：POST /api/shen_auth/login
 */
async function shen_loginUser(shen_req, shen_res) {
  try {
    const shen_result = await shen_login(shen_req.body || {});
    console.log('[shen_auth_controller] 登录请求处理完成：', JSON.stringify({
      shen_username: (shen_req.body && shen_req.body.shen_username) || '',
      code: shen_result.code,
      msg: shen_result.msg
    }));
    shen_res.json(shen_result);
  } catch (shen_error) {
    console.error('[shen_auth_controller] 登录失败：', shen_error.message);
    shen_res.json({ code: 1, msg: '登录失败：' + shen_error.message, data: null });
  }
}

/**
 * 获取当前登录用户（用于登录状态持久化校验）
 * 接口：GET /api/shen_auth/me
 */
async function shen_currentUser(shen_req, shen_res) {
  try {
    const shen_user = await shen_getCurrentUser(shen_readToken(shen_req));
    if (!shen_user) {
      shen_res.json({ code: 401, msg: '登录状态已失效，请重新登录', data: null });
      return;
    }
    shen_res.json({ code: 0, msg: '登录状态有效', data: { shen_user: shen_user } });
  } catch (shen_error) {
    console.error('[shen_auth_controller] 获取当前用户失败：', shen_error.message);
    shen_res.json({ code: 1, msg: '获取登录状态失败：' + shen_error.message, data: null });
  }
}

/**
 * 退出登录
 * 接口：POST /api/shen_auth/logout
 * 说明：令牌为无状态签名令牌，服务端无需记录，客户端清除即可
 */
function shen_logout(shen_req, shen_res) {
  console.log('[shen_auth_controller] 用户退出登录');
  shen_res.json({ code: 0, msg: '已退出登录', data: null });
}

module.exports = {
  shen_captcha,
  shen_registerUser,
  shen_loginUser,
  shen_currentUser,
  shen_logout
};
