/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 *
 * 登录 / 注册页面脚本
 * 技术点：DOM 操作、实时表单校验、JSON 数据格式、fetch（AJAX）异步请求
 * 登录状态：localStorage 保存签名令牌，刷新后通过 /api/shen_auth/me 校验并恢复
 */
(function () {
  var shen_apiBase = window.location.origin + '/api/shen_auth';
  var SHEN_TOKEN_KEY = 'shen_token';
  var SHEN_USER_KEY = 'shen_user';
  var shen_page = document.body.getAttribute('data-page') || 'login';

  /**
   * 获取元素
   * @param {string} shen_id 元素 id
   * @returns {HTMLElement|null}
   */
  function shen_el(shen_id) {
    return document.getElementById(shen_id);
  }

  /**
   * 显示状态提示
   * @param {HTMLElement} shen_box 状态容器
   * @param {boolean} shen_isSuccess 是否成功
   * @param {string} shen_message 文案
   */
  function shen_status(shen_box, shen_isSuccess, shen_message) {
    shen_box.className = 'shen_auth-status is-show ' + (shen_isSuccess ? 'is-success' : 'is-error');
    shen_box.textContent = shen_message;
  }

  /**
   * 设置字段校验提示与输入框状态
   * @param {HTMLInputElement} shen_input 输入框
   * @param {HTMLElement} shen_errorBox 错误提示
   * @param {string} shen_message 错误信息（空字符串表示通过）
   * @param {boolean} shen_allowEmpty 是否允许为空且不显示成功态
   * @returns {boolean} 是否通过
   */
  function shen_setFieldState(shen_input, shen_errorBox, shen_message, shen_allowEmpty) {
    shen_errorBox.textContent = shen_message || '';
    shen_input.classList.remove('is-invalid', 'is-valid');
    if (shen_message) {
      shen_input.classList.add('is-invalid');
      return false;
    }
    if (!shen_allowEmpty || shen_input.value.trim()) {
      shen_input.classList.add('is-valid');
    }
    return true;
  }

  /**
   * 校验用户名
   * @param {string} shen_value 输入值
   * @returns {string} 错误信息
   */
  function shen_checkUsername(shen_value) {
    var shen_text = String(shen_value || '').trim();
    if (!shen_text) {
      return '请输入用户名';
    }
    if (!/^[A-Za-z0-9_]{4,20}$/.test(shen_text)) {
      return '用户名需为 4—20 位字母、数字或下划线';
    }
    return '';
  }

  /**
   * 校验密码规则
   * @param {string} shen_value 密码
   * @returns {string} 错误信息
   */
  function shen_checkPassword(shen_value) {
    var shen_text = String(shen_value || '');
    if (!shen_text) {
      return '请输入密码';
    }
    if (shen_text.length < 6 || shen_text.length > 20) {
      return '密码长度需为 6—20 位';
    }
    if (!/[A-Za-z]/.test(shen_text) || !/[0-9]/.test(shen_text)) {
      return '密码需同时包含字母和数字';
    }
    return '';
  }

  /**
   * 计算密码强度
   * @param {string} shen_value 密码
   * @returns {{score:number, text:string, color:string, width:string}} 强度信息
   */
  function shen_passwordStrength(shen_value) {
    var shen_text = String(shen_value || '');
    if (!shen_text) {
      return { score: 0, text: '未输入', color: '#d64545', width: '0%' };
    }
    var shen_score = 0;
    if (shen_text.length >= 8) {
      shen_score += 1;
    }
    if (/[a-z]/.test(shen_text) && /[A-Z]/.test(shen_text)) {
      shen_score += 1;
    }
    if (/[0-9]/.test(shen_text)) {
      shen_score += 1;
    }
    if (/[^A-Za-z0-9]/.test(shen_text)) {
      shen_score += 1;
    }
    if (shen_score <= 1) {
      return { score: 1, text: '弱', color: '#d64545', width: '33%' };
    }
    if (shen_score <= 3) {
      return { score: 2, text: '中', color: '#e2a33c', width: '66%' };
    }
    return { score: 3, text: '强', color: '#2f9e63', width: '100%' };
  }

  /**
   * 绑定密码显示 / 隐藏切换
   * @param {HTMLInputElement} shen_input 密码框
   * @param {HTMLElement} shen_button 切换按钮
   */
  function shen_bindPasswordToggle(shen_input, shen_button) {
    shen_button.addEventListener('click', function () {
      var shen_isPassword = shen_input.type === 'password';
      shen_input.type = shen_isPassword ? 'text' : 'password';
      shen_button.textContent = shen_isPassword ? '隐藏' : '显示';
    });
  }

  /**
   * 从后端获取图形验证码并渲染
   * @param {HTMLElement} shen_imageBox SVG 容器
   * @param {HTMLElement} shen_errorBox 错误提示
   * @returns {Promise<string>} 验证码标识
   */
  function shen_loadCaptcha(shen_imageBox, shen_errorBox) {
    shen_imageBox.innerHTML = '<span style="font-size:12px;color:#7b8a9c;line-height:40px;text-align:center;display:block;">加载中...</span>';
    shen_errorBox.textContent = '';

    return fetch(shen_apiBase + '/captcha')
      .then(function (shen_response) {
        return shen_response.json();
      })
      .then(function (shen_result) {
        console.log('【用户认证】获取图形验证码：', {
          code: shen_result.code,
          shen_captcha_id: shen_result.data ? shen_result.data.shen_captcha_id : null
        });
        if (shen_result.code !== 0) {
          throw new Error(shen_result.msg);
        }
        shen_imageBox.innerHTML = shen_result.data.shen_captcha_svg;
        shen_imageBox.setAttribute('data-captcha-id', shen_result.data.shen_captcha_id);
        return shen_result.data.shen_captcha_id;
      })
      .catch(function (shen_error) {
        console.error('【用户认证】验证码加载失败：', shen_error);
        shen_imageBox.innerHTML = '';
        shen_errorBox.textContent = '验证码加载失败，请点击“换一张”重试';
        return '';
      });
  }

  /**
   * 保存登录状态到 localStorage
   * @param {string} shen_token 令牌
   * @param {Object} shen_user 用户信息
   */
  function shen_saveSession(shen_token, shen_user) {
    try {
      localStorage.setItem(SHEN_TOKEN_KEY, shen_token);
      localStorage.setItem(SHEN_USER_KEY, JSON.stringify(shen_user));
    } catch (shen_error) {
      console.warn('【用户认证】本地存储不可用：', shen_error);
    }
  }

  /**
   * 清除本地登录状态
   */
  function shen_clearSession() {
    try {
      localStorage.removeItem(SHEN_TOKEN_KEY);
      localStorage.removeItem(SHEN_USER_KEY);
    } catch (shen_error) {
      console.warn('【用户认证】本地存储不可用：', shen_error);
    }
  }

  /**
   * 读取本地令牌
   * @returns {string} 令牌
   */
  function shen_readToken() {
    try {
      return localStorage.getItem(SHEN_TOKEN_KEY) || '';
    } catch (shen_error) {
      return '';
    }
  }

  // ============ 登录页 ============
  if (shen_page === 'login') {
    var shen_loginFormWrap = shen_el('shen_login_form_wrap');
    var shen_loginUserBox = shen_el('shen_login_user');
    var shen_loginForm = shen_el('shen_login_form');
    var shen_loginUsername = shen_el('shen_login_username');
    var shen_loginPassword = shen_el('shen_login_password');
    var shen_loginCaptcha = shen_el('shen_login_captcha');
    var shen_loginCaptchaImage = shen_el('shen_login_captcha_image');
    var shen_loginStatus = shen_el('shen_login_status');
    var shen_loginSubmit = shen_el('shen_login_submit');
    var shen_loginBusy = false;

    shen_bindPasswordToggle(shen_loginPassword, shen_el('shen_login_toggle'));

    /**
     * 登录表单实时校验
     * @returns {boolean} 是否全部通过
     */
    function shen_validateLogin() {
      var shen_okUsername = shen_setFieldState(
        shen_loginUsername,
        shen_el('shen_login_username_error'),
        shen_checkUsername(shen_loginUsername.value)
      );
      var shen_okPassword = shen_setFieldState(
        shen_loginPassword,
        shen_el('shen_login_password_error'),
        shen_checkPassword(shen_loginPassword.value)
      );
      var shen_okCaptcha = shen_setFieldState(
        shen_loginCaptcha,
        shen_el('shen_login_captcha_error'),
        shen_loginCaptcha.value.trim().length === 4 ? '' : '请输入 4 位图形验证码'
      );
      shen_loginSubmit.disabled = shen_loginBusy || !(shen_okUsername && shen_okPassword && shen_okCaptcha);
      return shen_okUsername && shen_okPassword && shen_okCaptcha;
    }

    [shen_loginUsername, shen_loginPassword, shen_loginCaptcha].forEach(function (shen_input) {
      shen_input.addEventListener('input', shen_validateLogin);
      shen_input.addEventListener('blur', shen_validateLogin);
    });

    /**
     * 刷新登录页验证码
     */
    function shen_refreshLoginCaptcha() {
      shen_loginCaptcha.value = '';
      shen_loadCaptcha(shen_loginCaptchaImage, shen_el('shen_login_captcha_error')).then(function () {
        shen_validateLogin();
      });
    }

    shen_loginCaptchaImage.addEventListener('click', shen_refreshLoginCaptcha);
    shen_el('shen_login_captcha_refresh').addEventListener('click', shen_refreshLoginCaptcha);
    shen_refreshLoginCaptcha();

    // 从注册页跳转后回填用户名
    var shen_query = new URLSearchParams(window.location.search);
    if (shen_query.get('username')) {
      shen_loginUsername.value = shen_query.get('username');
      shen_validateLogin();
      shen_loginPassword.focus();
    }

    shen_loginForm.addEventListener('submit', function (shen_event) {
      shen_event.preventDefault();
      if (shen_loginBusy || !shen_validateLogin()) {
        return;
      }

      shen_loginBusy = true;
      shen_loginSubmit.disabled = true;
      shen_loginSubmit.textContent = '登录中...';

      var shen_payload = {
        shen_username: shen_loginUsername.value.trim(),
        shen_password: shen_loginPassword.value,
        shen_captcha_id: shen_loginCaptchaImage.getAttribute('data-captcha-id') || '',
        shen_captcha_code: shen_loginCaptcha.value.trim()
      };
      console.log('【用户认证】发送登录请求：', shen_apiBase + '/login', {
        shen_username: shen_payload.shen_username,
        shen_captcha_code: shen_payload.shen_captcha_code
      });

      fetch(shen_apiBase + '/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(shen_payload)
      })
        .then(function (shen_response) {
          return shen_response.json();
        })
        .then(function (shen_result) {
          console.log('【用户认证】登录接口返回：', shen_result);
          if (shen_result.code !== 0) {
            shen_status(shen_loginStatus, false, shen_result.msg);
            if (String(shen_result.msg).indexOf('验证码') !== -1) {
              shen_refreshLoginCaptcha();
            }
            return;
          }

          shen_saveSession(shen_result.data.shen_token, shen_result.data.shen_user);
          shen_status(shen_loginStatus, true, '登录成功，正在进入首页...');
          shen_loginSubmit.textContent = '登录成功';
          console.log('【用户认证】登录状态已保存：', {
            shen_user: shen_result.data.shen_user,
            shen_expires_in: shen_result.data.shen_expires_in
          });
          setTimeout(function () {
            window.location.href = './index.html';
          }, 900);
        })
        .catch(function (shen_error) {
          console.error('【用户认证】登录请求异常：', shen_error);
          shen_status(shen_loginStatus, false, '登录失败：无法访问后端接口，请确认服务已启动');
        })
        .finally(function () {
          shen_loginBusy = false;
          shen_loginSubmit.disabled = false;
          if (shen_loginSubmit.textContent === '登录中...') {
            shen_loginSubmit.textContent = '登 录';
          }
        });
    });

    /**
     * 根据本地令牌恢复登录状态（页面刷新后依然有效）
     */
    function shen_restoreSession() {
      var shen_token = shen_readToken();
      if (!shen_token) {
        return;
      }

      fetch(shen_apiBase + '/me', {
        headers: { Authorization: 'Bearer ' + shen_token }
      })
        .then(function (shen_response) {
          return shen_response.json();
        })
        .then(function (shen_result) {
          console.log('【用户认证】登录状态校验：', {
            code: shen_result.code,
            msg: shen_result.msg
          });
          if (shen_result.code !== 0) {
            shen_clearSession();
            return;
          }

          var shen_user = shen_result.data.shen_user;
          shen_loginFormWrap.style.display = 'none';
          shen_loginUserBox.classList.add('is-show');
          shen_el('shen_login_avatar').textContent = (shen_user.shen_nickname || shen_user.shen_username).slice(0, 1);
          shen_el('shen_login_user_name').textContent = shen_user.shen_nickname;
          shen_el('shen_login_user_meta').textContent = '账号：' + shen_user.shen_username + ' · 注册时间：' + String(shen_user.shen_created_at).replace('T', ' ').slice(0, 19);
        })
        .catch(function (shen_error) {
          console.warn('【用户认证】登录状态校验失败：', shen_error);
        });
    }

    shen_el('shen_login_logout').addEventListener('click', function () {
      console.log('【用户认证】退出登录：清除本地令牌');
      fetch(shen_apiBase + '/logout', { method: 'POST' }).catch(function () {});
      shen_clearSession();
      window.location.reload();
    });

    shen_restoreSession();
  }

  // ============ 注册页 ============
  if (shen_page === 'register') {
    var shen_registerForm = shen_el('shen_register_form');
    var shen_registerUsername = shen_el('shen_register_username');
    var shen_registerNickname = shen_el('shen_register_nickname');
    var shen_registerPassword = shen_el('shen_register_password');
    var shen_registerConfirm = shen_el('shen_register_confirm');
    var shen_registerCaptcha = shen_el('shen_register_captcha');
    var shen_registerCaptchaImage = shen_el('shen_register_captcha_image');
    var shen_registerStatus = shen_el('shen_register_status');
    var shen_registerSubmit = shen_el('shen_register_submit');
    var shen_registerBusy = false;

    shen_bindPasswordToggle(shen_registerPassword, shen_el('shen_register_toggle'));
    shen_bindPasswordToggle(shen_registerConfirm, shen_el('shen_register_confirm_toggle'));

    /**
     * 注册表单实时校验
     * @returns {boolean} 是否全部通过
     */
    function shen_validateRegister() {
      var shen_okUsername = shen_setFieldState(
        shen_registerUsername,
        shen_el('shen_register_username_error'),
        shen_checkUsername(shen_registerUsername.value)
      );

      var shen_okNickname = shen_setFieldState(
        shen_registerNickname,
        shen_el('shen_register_nickname_error'),
        shen_registerNickname.value.trim().length > 20 ? '昵称不能超过 20 个字符' : '',
        true
      );

      var shen_okPassword = shen_setFieldState(
        shen_registerPassword,
        shen_el('shen_register_password_error'),
        shen_checkPassword(shen_registerPassword.value)
      );

      var shen_confirmMessage = '';
      if (!shen_registerConfirm.value) {
        shen_confirmMessage = '请再次输入密码';
      } else if (shen_registerConfirm.value !== shen_registerPassword.value) {
        shen_confirmMessage = '两次输入的密码不一致';
      }
      var shen_okConfirm = shen_setFieldState(
        shen_registerConfirm,
        shen_el('shen_register_confirm_error'),
        shen_confirmMessage
      );

      var shen_okCaptcha = shen_setFieldState(
        shen_registerCaptcha,
        shen_el('shen_register_captcha_error'),
        shen_registerCaptcha.value.trim().length === 4 ? '' : '请输入 4 位图形验证码'
      );

      // 密码强度条
      var shen_strength = shen_passwordStrength(shen_registerPassword.value);
      var shen_fill = shen_el('shen_register_strength_fill');
      shen_fill.style.width = shen_strength.width;
      shen_fill.style.backgroundColor = shen_strength.color;
      shen_el('shen_register_strength_text').textContent = shen_strength.text;

      shen_registerSubmit.disabled = shen_registerBusy || !(shen_okUsername && shen_okNickname && shen_okPassword && shen_okConfirm && shen_okCaptcha);
      return shen_okUsername && shen_okNickname && shen_okPassword && shen_okConfirm && shen_okCaptcha;
    }

    [shen_registerUsername, shen_registerNickname, shen_registerPassword, shen_registerConfirm, shen_registerCaptcha].forEach(function (shen_input) {
      shen_input.addEventListener('input', shen_validateRegister);
      shen_input.addEventListener('blur', shen_validateRegister);
    });

    /**
     * 刷新注册页验证码
     */
    function shen_refreshRegisterCaptcha() {
      shen_registerCaptcha.value = '';
      shen_loadCaptcha(shen_registerCaptchaImage, shen_el('shen_register_captcha_error')).then(function () {
        shen_validateRegister();
      });
    }

    shen_registerCaptchaImage.addEventListener('click', shen_refreshRegisterCaptcha);
    shen_el('shen_register_captcha_refresh').addEventListener('click', shen_refreshRegisterCaptcha);
    shen_refreshRegisterCaptcha();

    shen_registerForm.addEventListener('submit', function (shen_event) {
      shen_event.preventDefault();
      if (shen_registerBusy || !shen_validateRegister()) {
        return;
      }

      shen_registerBusy = true;
      shen_registerSubmit.disabled = true;
      shen_registerSubmit.textContent = '注册中...';

      var shen_payload = {
        shen_username: shen_registerUsername.value.trim(),
        shen_nickname: shen_registerNickname.value.trim(),
        shen_password: shen_registerPassword.value,
        shen_confirm: shen_registerConfirm.value,
        shen_captcha_id: shen_registerCaptchaImage.getAttribute('data-captcha-id') || '',
        shen_captcha_code: shen_registerCaptcha.value.trim()
      };
      console.log('【用户认证】发送注册请求：', shen_apiBase + '/register', {
        shen_username: shen_payload.shen_username,
        shen_nickname: shen_payload.shen_nickname
      });

      fetch(shen_apiBase + '/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(shen_payload)
      })
        .then(function (shen_response) {
          return shen_response.json();
        })
        .then(function (shen_result) {
          console.log('【用户认证】注册接口返回：', shen_result);
          if (shen_result.code !== 0) {
            shen_status(shen_registerStatus, false, shen_result.msg);
            if (String(shen_result.msg).indexOf('验证码') !== -1 || String(shen_result.msg).indexOf('已被注册') !== -1) {
              shen_refreshRegisterCaptcha();
            }
            return;
          }

          shen_status(shen_registerStatus, true, shen_result.msg + '，正在跳转到登录页...');
          shen_registerSubmit.textContent = '注册成功';
          setTimeout(function () {
            window.location.href = './login.html?username=' + encodeURIComponent(shen_payload.shen_username);
          }, 1100);
        })
        .catch(function (shen_error) {
          console.error('【用户认证】注册请求异常：', shen_error);
          shen_status(shen_registerStatus, false, '注册失败：无法访问后端接口，请确认服务已启动');
        })
        .finally(function () {
          shen_registerBusy = false;
          shen_registerSubmit.disabled = false;
          if (shen_registerSubmit.textContent === '注册中...') {
            shen_registerSubmit.textContent = '注 册';
          }
        });
    });
  }
})();
