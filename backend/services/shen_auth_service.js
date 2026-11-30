/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 *
 * 用户认证服务（Service 层）
 * 职责：
 *   1. 图形验证码生成与校验（内存存储、5 分钟过期、一次性使用）
 *   2. 密码 scrypt 加盐哈希与校验（数据库中不保存明文）
 *   3. 登录令牌（HMAC-SHA256 签名）签发与校验，用于登录状态持久化
 *   4. 注册与登录业务规则校验
 */
const crypto = require('crypto');
const {
  shen_findUserByUsername,
  shen_findUserById,
  shen_createUser
} = require('../models/shen_user_model');

// 令牌签名密钥（优先读取 .env，未配置时使用进程内随机值）
const SHEN_TOKEN_SECRET = process.env.SHEN_TOKEN_SECRET || crypto.randomBytes(32).toString('hex');
const SHEN_TOKEN_EXPIRE_SECONDS = 7 * 24 * 60 * 60;

// 图形验证码缓存：captchaId -> { code, expireAt }
const shen_captchaStore = new Map();
const SHEN_CAPTCHA_CHARS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

/**
 * 生成图形验证码（SVG）
 * @returns {{ id:string, svg:string }} 验证码标识与图片
 */
function shen_createCaptcha() {
  const shen_id = crypto.randomBytes(12).toString('hex');
  let shen_code = '';
  for (let shen_index = 0; shen_index < 4; shen_index += 1) {
    shen_code += SHEN_CAPTCHA_CHARS[crypto.randomInt(0, SHEN_CAPTCHA_CHARS.length)];
  }

  shen_captchaStore.set(shen_id, {
    code: shen_code,
    expireAt: Date.now() + 5 * 60 * 1000
  });

  // 绘制字符、干扰线与噪点
  let shen_textNodes = '';
  shen_code.split('').forEach((shen_char, shen_index) => {
    const shen_x = 18 + shen_index * 26;
    const shen_y = 29 + crypto.randomInt(-3, 4);
    const shen_rotate = crypto.randomInt(-18, 19);
    const shen_color = ['#1b3a5c', '#2f6fb0', '#0f766e', '#7c3aed'][crypto.randomInt(0, 4)];
    shen_textNodes += `<text x="${shen_x}" y="${shen_y}" font-size="26" font-family="Arial, sans-serif" font-weight="700" fill="${shen_color}" transform="rotate(${shen_rotate} ${shen_x} ${shen_y})">${shen_char}</text>`;
  });

  let shen_lines = '';
  for (let shen_index = 0; shen_index < 4; shen_index += 1) {
    shen_lines += `<line x1="${crypto.randomInt(0, 40)}" y1="${crypto.randomInt(0, 40)}" x2="${crypto.randomInt(80, 120)}" y2="${crypto.randomInt(0, 40)}" stroke="${['#9db4cc', '#c9b8a8', '#a8c9b8'][crypto.randomInt(0, 3)]}" stroke-width="1" opacity="0.7"/>`;
  }

  const shen_svg = `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="40" viewBox="0 0 120 40" role="img" aria-label="图形验证码">
    <rect width="120" height="40" fill="#f5f8fc"/>
    ${shen_lines}
    ${shen_textNodes}
  </svg>`;

  // 清理过期验证码，避免内存无限增长
  const shen_now = Date.now();
  shen_captchaStore.forEach((shen_item, shen_key) => {
    if (shen_item.expireAt <= shen_now) {
      shen_captchaStore.delete(shen_key);
    }
  });

  return { id: shen_id, svg: shen_svg };
}

/**
 * 校验图形验证码（一次性使用）
 * @param {string} shen_id 验证码标识
 * @param {string} shen_code 用户输入
 * @returns {boolean} 是否通过
 */
function shen_verifyCaptcha(shen_id, shen_code) {
  if (!shen_id || !shen_code) {
    return false;
  }
  const shen_item = shen_captchaStore.get(shen_id);
  if (!shen_item) {
    return false;
  }
  shen_captchaStore.delete(shen_id);
  if (shen_item.expireAt <= Date.now()) {
    return false;
  }
  return shen_item.code === String(shen_code).trim().toUpperCase();
}

/**
 * 生成密码哈希（scrypt + 随机盐）
 * @param {string} shen_password 明文密码
 * @returns {string} 形如 scrypt$salt$hash
 */
function shen_hashPassword(shen_password) {
  const shen_salt = crypto.randomBytes(16).toString('hex');
  const shen_hash = crypto.scryptSync(shen_password, shen_salt, 64).toString('hex');
  return `scrypt$${shen_salt}$${shen_hash}`;
}

/**
 * 校验密码
 * @param {string} shen_password 明文密码
 * @param {string} shen_stored 数据库中的哈希
 * @returns {boolean} 是否匹配
 */
function shen_verifyPassword(shen_password, shen_stored) {
  const shen_parts = String(shen_stored || '').split('$');
  if (shen_parts.length !== 3 || shen_parts[0] !== 'scrypt') {
    return false;
  }
  const shen_hash = crypto.scryptSync(shen_password, shen_parts[1], 64).toString('hex');
  const shen_bufferA = Buffer.from(shen_hash, 'hex');
  const shen_bufferB = Buffer.from(shen_parts[2], 'hex');
  return shen_bufferA.length === shen_bufferB.length && crypto.timingSafeEqual(shen_bufferA, shen_bufferB);
}

/**
 * 生成登录令牌
 * @param {Object} shen_user 用户信息
 * @returns {string} token
 */
function shen_signToken(shen_user) {
  const shen_payload = {
    shen_user_id: shen_user.shen_user_id,
    shen_username: shen_user.shen_username,
    shen_expire_at: Date.now() + SHEN_TOKEN_EXPIRE_SECONDS * 1000
  };
  const shen_body = Buffer.from(JSON.stringify(shen_payload)).toString('base64url');
  const shen_signature = crypto.createHmac('sha256', SHEN_TOKEN_SECRET).update(shen_body).digest('base64url');
  return `${shen_body}.${shen_signature}`;
}

/**
 * 校验登录令牌
 * @param {string} shen_token token
 * @returns {Object|null} 令牌载荷
 */
function shen_verifyToken(shen_token) {
  if (!shen_token || typeof shen_token !== 'string') {
    return null;
  }
  const shen_parts = shen_token.split('.');
  if (shen_parts.length !== 2) {
    return null;
  }
  const shen_expected = crypto.createHmac('sha256', SHEN_TOKEN_SECRET).update(shen_parts[0]).digest('base64url');
  const shen_actual = shen_parts[1];
  if (shen_expected.length !== shen_actual.length || !crypto.timingSafeEqual(Buffer.from(shen_expected), Buffer.from(shen_actual))) {
    return null;
  }
  try {
    const shen_payload = JSON.parse(Buffer.from(shen_parts[0], 'base64url').toString('utf8'));
    if (!shen_payload.shen_expire_at || shen_payload.shen_expire_at <= Date.now()) {
      return null;
    }
    return shen_payload;
  } catch (shen_error) {
    return null;
  }
}

/**
 * 校验注册参数格式
 * @param {Object} shen_input 请求参数
 * @returns {string} 错误信息，空字符串表示通过
 */
function shen_validateRegister(shen_input) {
  const shen_username = String(shen_input.shen_username || '').trim();
  const shen_password = String(shen_input.shen_password || '');
  const shen_confirm = String(shen_input.shen_confirm || '');

  if (!/^[A-Za-z0-9_]{4,20}$/.test(shen_username)) {
    return '用户名需为 4—20 位字母、数字或下划线';
  }
  if (shen_password.length < 6 || shen_password.length > 20) {
    return '密码长度需为 6—20 位';
  }
  if (!/[A-Za-z]/.test(shen_password) || !/[0-9]/.test(shen_password)) {
    return '密码需同时包含字母和数字';
  }
  if (shen_password !== shen_confirm) {
    return '两次输入的密码不一致';
  }
  return '';
}

/**
 * 注册用户
 * @param {Object} shen_input 请求参数
 * @returns {Promise<Object>} { code, msg, data }
 */
async function shen_register(shen_input) {
  const shen_errorMessage = shen_validateRegister(shen_input);
  if (shen_errorMessage) {
    return { code: 2, msg: shen_errorMessage, data: null };
  }
  if (!shen_verifyCaptcha(shen_input.shen_captcha_id, shen_input.shen_captcha_code)) {
    return { code: 2, msg: '图形验证码错误或已过期，请刷新后重试', data: null };
  }

  const shen_username = String(shen_input.shen_username).trim();
  const shen_existing = await shen_findUserByUsername(shen_username);
  if (shen_existing) {
    return { code: 2, msg: '该用户名已被注册，请更换后重试', data: null };
  }

  const shen_nickname = String(shen_input.shen_nickname || '').trim() || shen_username;
  const shen_userId = await shen_createUser({
    username: shen_username,
    password: shen_hashPassword(String(shen_input.shen_password)),
    nickname: shen_nickname.slice(0, 20)
  });

  console.log('[shen_auth_service] 用户注册成功：', JSON.stringify({
    shen_user_id: shen_userId,
    shen_username: shen_username,
    shen_nickname: shen_nickname
  }));

  return {
    code: 0,
    msg: '注册成功，请使用新账号登录',
    data: { shen_user_id: shen_userId, shen_username: shen_username, shen_nickname: shen_nickname }
  };
}

/**
 * 登录
 * @param {Object} shen_input 请求参数
 * @returns {Promise<Object>} { code, msg, data }
 */
async function shen_login(shen_input) {
  const shen_username = String(shen_input.shen_username || '').trim();
  const shen_password = String(shen_input.shen_password || '');

  if (!shen_username || !shen_password) {
    return { code: 2, msg: '请输入用户名和密码', data: null };
  }
  if (!shen_verifyCaptcha(shen_input.shen_captcha_id, shen_input.shen_captcha_code)) {
    return { code: 2, msg: '图形验证码错误或已过期，请刷新后重试', data: null };
  }

  const shen_user = await shen_findUserByUsername(shen_username);
  if (!shen_user || !shen_verifyPassword(shen_password, shen_user.shen_password)) {
    return { code: 3, msg: '用户名或密码错误', data: null };
  }

  const shen_token = shen_signToken(shen_user);
  console.log('[shen_auth_service] 用户登录成功：', JSON.stringify({
    shen_user_id: shen_user.shen_user_id,
    shen_username: shen_user.shen_username
  }));

  return {
    code: 0,
    msg: '登录成功',
    data: {
      shen_token: shen_token,
      shen_expires_in: SHEN_TOKEN_EXPIRE_SECONDS,
      shen_user: {
        shen_user_id: shen_user.shen_user_id,
        shen_username: shen_user.shen_username,
        shen_nickname: shen_user.shen_nickname,
        shen_created_at: shen_user.shen_created_at
      }
    }
  };
}

/**
 * 根据令牌获取当前用户
 * @param {string} shen_token 登录令牌
 * @returns {Promise<Object|null>} 用户信息
 */
async function shen_getCurrentUser(shen_token) {
  const shen_payload = shen_verifyToken(shen_token);
  if (!shen_payload) {
    return null;
  }
  const shen_user = await shen_findUserById(shen_payload.shen_user_id);
  if (!shen_user) {
    return null;
  }
  return {
    shen_user_id: shen_user.shen_user_id,
    shen_username: shen_user.shen_username,
    shen_nickname: shen_user.shen_nickname,
    shen_created_at: shen_user.shen_created_at
  };
}

module.exports = {
  shen_createCaptcha,
  shen_register,
  shen_login,
  shen_getCurrentUser,
  shen_hashPassword,
  shen_verifyPassword,
  shen_signToken,
  shen_verifyToken
};
