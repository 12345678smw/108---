/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 *
 * 后台管理系统公共脚本
 * 职责：登录鉴权拦截、带令牌的 AJAX 请求、提示条、日期与文本处理
 */
(function () {
  var SHEN_TOKEN_KEY = 'shen_token';
  var SHEN_USER_KEY = 'shen_user';

  /**
   * 读取本地令牌
   * @returns {string} 令牌
   */
  function shen_token() {
    try {
      return localStorage.getItem(SHEN_TOKEN_KEY) || '';
    } catch (shen_error) {
      return '';
    }
  }

  /**
   * 清除登录状态并跳转登录页
   * @param {string} shen_reason 提示原因
   */
  function shen_toLogin(shen_reason) {
    try {
      localStorage.removeItem(SHEN_TOKEN_KEY);
      localStorage.removeItem(SHEN_USER_KEY);
    } catch (shen_error) {
      // 忽略存储异常
    }
    var shen_next = encodeURIComponent(window.location.pathname.split('/').pop() + window.location.search);
    window.location.replace('./admin_login.html?next=' + shen_next + (shen_reason ? '&reason=' + encodeURIComponent(shen_reason) : ''));
  }

  /**
   * 带令牌的 AJAX 请求
   * @param {string} shen_path 以 /api/shen_admin 开头之后的路径
   * @param {Object} shen_options { method, body }
   * @returns {Promise<Object>} JSON 结果
   */
  async function shen_request(shen_path, shen_options) {
    var shen_headers = { 'Content-Type': 'application/json' };
    var shen_localToken = shen_token();
    if (shen_localToken) {
      shen_headers.Authorization = 'Bearer ' + shen_localToken;
    }

    var shen_response;
    try {
      shen_response = await fetch('/api/shen_admin' + shen_path, {
        method: (shen_options && shen_options.method) || 'GET',
        headers: shen_headers,
        body: shen_options && shen_options.body ? JSON.stringify(shen_options.body) : undefined
      });
    } catch (shen_error) {
      console.error('【后台管理】接口请求异常：', shen_error);
      throw new Error('无法连接后端接口，请确认服务已启动');
    }

    if (shen_response.status === 401) {
      console.warn('【后台管理】未授权访问，跳转登录页');
      shen_toLogin('expired');
      throw new Error('登录状态已失效');
    }

    var shen_result = await shen_response.json();
    console.log('【后台管理】接口返回：', shen_path, shen_result.code, shen_result.msg);
    return shen_result;
  }

  /**
   * 校验登录状态（页面守卫）
   * @returns {Promise<Object|null>} 用户信息
   */
  async function shen_ensureLogin() {
    var shen_localToken = shen_token();
    if (!shen_localToken) {
      shen_toLogin('required');
      return null;
    }

    try {
      var shen_response = await fetch('/api/shen_auth/me', {
        headers: { Authorization: 'Bearer ' + shen_localToken }
      });
      var shen_result = await shen_response.json();
      if (shen_result.code !== 0) {
        shen_toLogin('expired');
        return null;
      }
      console.log('【后台管理】登录校验通过：', shen_result.data.shen_user.shen_username);
      return shen_result.data.shen_user;
    } catch (shen_error) {
      console.error('【后台管理】登录校验失败：', shen_error);
      shen_toLogin('error');
      return null;
    }
  }

  /**
   * 顶部提示条
   * @param {string} shen_message 文案
   * @param {boolean} shen_isError 是否错误
   */
  function shen_toast(shen_message, shen_isError) {
    var shen_box = document.getElementById('shen_admin_toast');
    if (!shen_box) {
      return;
    }
    var shen_icon = shen_isError ? '!' : '✓';
    shen_box.innerHTML = '<span class="shen_admin-toast__icon">' + shen_icon + '</span><span>' + shen_escape(shen_message) + '</span>';
    shen_box.className = 'shen_admin-toast is-show' + (shen_isError ? ' is-error' : '');
    clearTimeout(shen_box.shen_timer);
    shen_box.shen_timer = setTimeout(function () {
      shen_box.className = 'shen_admin-toast';
    }, 2400);
  }

  /**
   * 自定义确认弹窗（替代 window.confirm，带出入场动画）
   * @param {Object} shen_options { title, message, confirmText, danger }
   * @returns {Promise<boolean>} 是否确认
   */
  function shen_confirm(shen_options) {
    return new Promise(function (shen_resolve) {
      var shen_old = document.getElementById('shen_admin_confirm');
      if (shen_old) {
        shen_old.remove();
      }

      var shen_mask = document.createElement('div');
      shen_mask.className = 'shen_admin-confirm';
      shen_mask.id = 'shen_admin_confirm';
      shen_mask.innerHTML =
        '<div class="shen_admin-confirm__box" role="dialog" aria-modal="true">' +
        '<div class="shen_admin-confirm__icon' + (shen_options.danger ? '' : ' is-primary') + '">' +
        (shen_options.danger ? '!' : '?') + '</div>' +
        '<h3 class="shen_admin-confirm__title">' + shen_escape(shen_options.title || '请确认操作') + '</h3>' +
        '<p class="shen_admin-confirm__desc">' + (shen_options.message || '') + '</p>' +
        '<div class="shen_admin-confirm__actions">' +
        '<button class="shen_admin-btn shen_admin-btn--ghost" data-confirm="cancel" type="button">取消</button>' +
        '<button class="shen_admin-btn ' + (shen_options.danger ? 'shen_admin-btn--danger' : 'shen_admin-btn--primary') + '" data-confirm="ok" type="button">' +
        shen_escape(shen_options.confirmText || '确定') + '</button>' +
        '</div></div>';

      /**
       * 关闭并返回结果
       */
      function shen_close(shen_result) {
        shen_mask.style.opacity = '0';
        shen_mask.style.transition = 'opacity 0.16s ease';
        setTimeout(function () {
          shen_mask.remove();
        }, 160);
        shen_resolve(shen_result);
      }

      shen_mask.addEventListener('click', function (shen_event) {
        if (shen_event.target === shen_mask) {
          shen_close(false);
        }
        var shen_button = shen_event.target.closest('button[data-confirm]');
        if (shen_button) {
          shen_close(shen_button.getAttribute('data-confirm') === 'ok');
        }
      });
      document.addEventListener('keydown', function shen_onKey(shen_event) {
        if (shen_event.key === 'Escape') {
          document.removeEventListener('keydown', shen_onKey);
          shen_close(false);
        }
      });

      document.body.appendChild(shen_mask);
      var shen_ok = shen_mask.querySelector('button[data-confirm="ok"]');
      if (shen_ok) {
        shen_ok.focus();
      }
    });
  }

  // 按钮波纹
  document.addEventListener('click', function (shen_event) {
    var shen_button = shen_event.target.closest('.shen_admin-btn');
    if (!shen_button) {
      return;
    }
    var shen_rect = shen_button.getBoundingClientRect();
    var shen_ripple = document.createElement('span');
    shen_ripple.className = 'shen_admin-ripple';
    shen_ripple.style.left = (shen_event.clientX - shen_rect.left) + 'px';
    shen_ripple.style.top = (shen_event.clientY - shen_rect.top) + 'px';
    shen_button.appendChild(shen_ripple);
    setTimeout(function () {
      shen_ripple.remove();
    }, 520);
  });

  /**
   * HTML 转义，避免渲染注入
   * @param {*} shen_value 原值
   * @returns {string} 转义文本
   */
  function shen_escape(shen_value) {
    return String(shen_value === null || shen_value === undefined ? '' : shen_value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * 格式化日期时间
   * @param {*} shen_value 原始值
   * @returns {string} yyyy-mm-dd hh:mm
   */
  function shen_formatDate(shen_value) {
    if (!shen_value) {
      return '—';
    }
    var shen_text = String(shen_value).replace('T', ' ').replace('Z', '');
    return shen_text.slice(0, 16);
  }

  /**
   * 退出登录
   */
  async function shen_logout() {
    console.log('【后台管理】退出登录');
    try {
      await fetch('/api/shen_auth/logout', { method: 'POST' });
    } catch (shen_error) {
      // 忽略网络异常
    }
    try {
      localStorage.removeItem(SHEN_TOKEN_KEY);
      localStorage.removeItem(SHEN_USER_KEY);
    } catch (shen_error) {
      // 忽略存储异常
    }
    window.location.replace('./admin_login.html');
  }

  window.ShenAdmin = {
    token: shen_token,
    request: shen_request,
    ensureLogin: shen_ensureLogin,
    toast: shen_toast,
    confirm: shen_confirm,
    escape: shen_escape,
    formatDate: shen_formatDate,
    logout: shen_logout,
    toLogin: shen_toLogin
  };
})();
