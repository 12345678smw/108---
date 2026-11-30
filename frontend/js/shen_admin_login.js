/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 *
 * 后台登录页脚本：验证码、表单校验、登录与跳转
 */
(function () {
  var SHEN_TOKEN_KEY = 'shen_token';
  var SHEN_USER_KEY = 'shen_user';
  var shen_username = document.getElementById('shen_admin_username');
  var shen_password = document.getElementById('shen_admin_password');
  var shen_captcha = document.getElementById('shen_admin_captcha');
  var shen_captchaImage = document.getElementById('shen_admin_captcha_image');
  var shen_submit = document.getElementById('shen_admin_submit');
  var shen_status = document.getElementById('shen_admin_status');
  var shen_busy = false;
  var shen_next = new URLSearchParams(window.location.search).get('next') || 'admin.html';

  /**
   * 状态提示
   */
  function shen_showStatus(shen_isSuccess, shen_message) {
    shen_status.className = 'shen_auth-status is-show ' + (shen_isSuccess ? 'is-success' : 'is-error');
    shen_status.textContent = shen_message;
  }

  /**
   * 字段提示
   */
  function shen_fieldError(shen_input, shen_message) {
    var shen_box = document.getElementById(shen_input.id + '_error');
    shen_box.textContent = shen_message;
    shen_input.classList.toggle('is-invalid', !!shen_message);
    shen_input.classList.toggle('is-valid', !shen_message && !!shen_input.value.trim());
    return !shen_message;
  }

  /**
   * 表单校验
   */
  function shen_validate() {
    var shen_okUser = shen_fieldError(shen_username, shen_username.value.trim() ? '' : '请输入用户名');
    var shen_okPassword = shen_fieldError(shen_password, shen_password.value ? '' : '请输入密码');
    var shen_okCaptcha = shen_fieldError(shen_captcha, shen_captcha.value.trim().length === 4 ? '' : '请输入 4 位图形验证码');
    shen_submit.disabled = shen_busy || !(shen_okUser && shen_okPassword && shen_okCaptcha);
    return shen_okUser && shen_okPassword && shen_okCaptcha;
  }

  /**
   * 加载验证码
   */
  function shen_loadCaptcha() {
    shen_captcha.value = '';
    shen_captchaImage.innerHTML = '<span style="font-size:12px;color:#7b8a9c;line-height:40px;text-align:center;display:block;">加载中...</span>';
    fetch('/api/shen_auth/captcha')
      .then(function (shen_response) {
        return shen_response.json();
      })
      .then(function (shen_result) {
        if (shen_result.code !== 0) {
          throw new Error(shen_result.msg);
        }
        shen_captchaImage.innerHTML = shen_result.data.shen_captcha_svg;
        shen_captchaImage.setAttribute('data-captcha-id', shen_result.data.shen_captcha_id);
        console.log('【后台登录】验证码已加载：', shen_result.data.shen_captcha_id);
      })
      .catch(function (shen_error) {
        console.error('【后台登录】验证码加载失败：', shen_error);
        document.getElementById('shen_admin_captcha_error').textContent = '验证码加载失败，请点击换一张';
      })
      .finally(shen_validate);
  }

  [shen_username, shen_password, shen_captcha].forEach(function (shen_input) {
    shen_input.addEventListener('input', shen_validate);
  });
  shen_captchaImage.addEventListener('click', shen_loadCaptcha);
  document.getElementById('shen_admin_captcha_refresh').addEventListener('click', shen_loadCaptcha);
  document.getElementById('shen_admin_toggle').addEventListener('click', function () {
    var shen_isPassword = shen_password.type === 'password';
    shen_password.type = shen_isPassword ? 'text' : 'password';
    this.textContent = shen_isPassword ? '隐藏' : '显示';
  });

  // 已登录则直接进入后台
  var shen_existingToken = '';
  try {
    shen_existingToken = localStorage.getItem(SHEN_TOKEN_KEY) || '';
  } catch (shen_error) {
    shen_existingToken = '';
  }
  if (shen_existingToken) {
    fetch('/api/shen_auth/me', { headers: { Authorization: 'Bearer ' + shen_existingToken } })
      .then(function (shen_response) {
        return shen_response.json();
      })
      .then(function (shen_result) {
        if (shen_result.code === 0) {
          window.location.replace('./' + shen_next);
        }
      })
      .catch(function () {});
  }

  document.getElementById('shen_admin_login_form').addEventListener('submit', function (shen_event) {
    shen_event.preventDefault();
    if (shen_busy || !shen_validate()) {
      return;
    }

    shen_busy = true;
    shen_submit.disabled = true;
    shen_submit.textContent = '登录中...';

    var shen_payload = {
      shen_username: shen_username.value.trim(),
      shen_password: shen_password.value,
      shen_captcha_id: shen_captchaImage.getAttribute('data-captcha-id') || '',
      shen_captcha_code: shen_captcha.value.trim()
    };
    console.log('【后台登录】发送登录请求：', shen_payload.shen_username);

    fetch('/api/shen_auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(shen_payload)
    })
      .then(function (shen_response) {
        return shen_response.json();
      })
      .then(function (shen_result) {
        console.log('【后台登录】登录接口返回：', shen_result.code, shen_result.msg);
        if (shen_result.code !== 0) {
          shen_showStatus(false, shen_result.msg);
          if (String(shen_result.msg).indexOf('验证码') !== -1) {
            shen_loadCaptcha();
          }
          return;
        }
        try {
          localStorage.setItem(SHEN_TOKEN_KEY, shen_result.data.shen_token);
          localStorage.setItem(SHEN_USER_KEY, JSON.stringify(shen_result.data.shen_user));
        } catch (shen_error) {
          console.warn('【后台登录】本地存储失败：', shen_error);
        }
        shen_showStatus(true, '登录成功，正在进入后台...');
        window.location.replace('./' + shen_next);
      })
      .catch(function (shen_error) {
        console.error('【后台登录】登录异常：', shen_error);
        shen_showStatus(false, '登录失败：无法访问后端接口，请确认服务已启动');
      })
      .finally(function () {
        shen_busy = false;
        shen_submit.disabled = false;
        if (shen_submit.textContent === '登录中...') {
          shen_submit.textContent = '登 录 后 台';
        }
      });
  });

  shen_loadCaptcha();

  var shen_reason = new URLSearchParams(window.location.search).get('reason');
  if (shen_reason === 'required') {
    shen_showStatus(false, '请先登录后再访问后台管理页面');
  } else if (shen_reason === 'expired') {
    shen_showStatus(false, '登录状态已失效，请重新登录');
  }
})();
