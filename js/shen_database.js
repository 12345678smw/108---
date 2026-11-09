/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
 *
 * 数据库连接测试页逻辑：收集用户名 / 密码，调用后端连接接口，展示结果
 * 接口：POST /api/shen_db/connect
 */
(function () {
  // 后端接口路径（接口地址在页面上同步展示，便于查看）
  var shen_apiPath = '/api/shen_db/connect';
  var shen_apiUrl = window.location.origin + shen_apiPath;

  // 页面元素
  var shen_form = document.getElementById('shen_db_form');
  var shen_userInput = document.getElementById('shen_user_input');
  var shen_passwordInput = document.getElementById('shen_password_input');
  var shen_submitBtn = document.getElementById('shen_db_submit');
  var shen_resetBtn = document.getElementById('shen_db_reset');
  var shen_statusBox = document.getElementById('shen_db_status');
  var shen_responseBox = document.getElementById('shen_db_response');
  var shen_apiUrlLink = document.getElementById('shen_api_url');

  // 页面显示当前实际使用的接口地址（避免端口或域名不一致）
  shen_apiUrlLink.textContent = shen_apiUrl;
  shen_apiUrlLink.href = shen_apiUrl;

  /**
   * 渲染状态提示：成功为绿色，失败为红色
   * @param {boolean} shen_isSuccess 是否成功
   * @param {string} shen_message 提示文案
   */
  function shen_renderStatus(shen_isSuccess, shen_message) {
    shen_statusBox.className = 'shen_status is-show ' + (shen_isSuccess ? 'is-success' : 'is-error');
    shen_statusBox.textContent = shen_message;
  }

  /**
   * 提交连接测试请求
   */
  function shen_submitConnect() {
    var shen_requestBody = {
      shen_user: shen_userInput.value.trim(),
      shen_password: shen_passwordInput.value
    };

    shen_submitBtn.disabled = true;
    shen_submitBtn.textContent = '连接中...';
    shen_responseBox.textContent = '请求中，请稍候...';

    console.log('【数据库连接】请求地址：', shen_apiUrl);
    console.log('【数据库连接】请求参数：', shen_requestBody);

    fetch(shen_apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(shen_requestBody)
    })
      .then(function (shen_response) {
        // 后端始终返回 JSON，这里直接解析
        return shen_response.json();
      })
      .then(function (shen_result) {
        // 服务器返回的数据输出到浏览器控制台
        console.log('【数据库连接】接口返回：', shen_result);

        // 展示完整返回数据
        shen_responseBox.textContent = JSON.stringify(shen_result, null, 2);

        if (shen_result.code === 0) {
          shen_renderStatus(true, '连接成功：' + shen_result.msg);
        } else {
          shen_renderStatus(false, '连接失败：' + shen_result.msg);
        }
      })
      .catch(function (shen_error) {
        console.error('【数据库连接】请求异常：', shen_error);
        shen_renderStatus(false, '连接失败：无法访问后端接口，请确认 backend 服务已在 8108 端口启动');
        shen_responseBox.textContent = '请求异常：' + shen_error.message;
      })
      .finally(function () {
        shen_submitBtn.disabled = false;
        shen_submitBtn.textContent = '连接测试';
      });
  }

  // 表单提交事件
  shen_form.addEventListener('submit', function (shen_event) {
    shen_event.preventDefault();
    shen_submitConnect();
  });

  // 重置为默认账号 root / root
  shen_resetBtn.addEventListener('click', function () {
    shen_userInput.value = 'root';
    shen_passwordInput.value = 'root';
    shen_statusBox.className = 'shen_status';
    shen_statusBox.textContent = '';
    shen_responseBox.textContent = '暂无数据，请点击“连接测试”按钮。';
  });
})();
