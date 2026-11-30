/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-12 | 大模型：DeepSeek-V4.1-Flash
 *
 * AI 聊天页逻辑：维护对话历史，调用后端接口获取回复并渲染消息气泡
 * 接口：POST /api/shen_chat/completions
 */
(function () {
  var shen_apiPath = '/api/shen_chat/completions';
  var shen_apiUrl = window.location.origin + shen_apiPath;

  var shen_apiUrlLink = document.getElementById('shen_api_url');
  var shen_modelBox = document.getElementById('shen_model_name');
  var shen_listBox = document.getElementById('shen_chat_list');
  var shen_inputBox = document.getElementById('shen_chat_input');
  var shen_sendBtn = document.getElementById('shen_chat_send');
  var shen_clearBtn = document.getElementById('shen_chat_clear');
  var shen_tipBox = document.getElementById('shen_chat_tip');

  // 对话历史（仅包含真实收发消息，不含欢迎语）
  var shen_history = [];
  var shen_pending = false;

  // 页面展示实际请求的接口地址
  shen_apiUrlLink.textContent = shen_apiUrl;
  shen_apiUrlLink.href = shen_apiUrl;

  /**
   * 将消息追加到对话列表
   * @param {string} shen_role 角色：user / assistant
   * @param {string} shen_content 文本内容
   * @param {boolean} shen_isError 是否为错误提示气泡
   * @returns {HTMLElement} 生成的气泡元素
   */
  function shen_appendMessage(shen_role, shen_content, shen_isError) {
    var shen_row = document.createElement('div');
    shen_row.className = 'shen_chat-row ' + (shen_role === 'user' ? 'shen_chat-row--user' : 'shen_chat-row--ai');

    var shen_avatar = document.createElement('div');
    shen_avatar.className = 'shen_chat-avatar';
    shen_avatar.textContent = shen_role === 'user' ? '我' : 'AI';

    var shen_bubble = document.createElement('div');
    shen_bubble.className = 'shen_chat-bubble ' +
      (shen_role === 'user' ? 'shen_chat-bubble--user' : 'shen_chat-bubble--ai') +
      (shen_isError ? ' shen_chat-bubble--error' : '');
    // 使用 textContent 渲染，避免模型回复中的标签被解析
    shen_bubble.textContent = shen_content;

    shen_row.appendChild(shen_avatar);
    shen_row.appendChild(shen_bubble);
    shen_listBox.appendChild(shen_row);
    shen_scrollToBottom();

    return shen_bubble;
  }

  /**
   * 在列表中显示“正在思考”的占位气泡
   * @returns {HTMLElement} 占位气泡元素
   */
  function shen_showLoading() {
    var shen_row = document.createElement('div');
    shen_row.className = 'shen_chat-row shen_chat-row--ai';
    shen_row.innerHTML =
      '<div class="shen_chat-avatar">AI</div>' +
      '<div class="shen_chat-bubble shen_chat-bubble--ai">' +
        '<span class="shen_chat-loading">' +
          '<span class="shen_chat-loading__dot"></span>' +
          '<span class="shen_chat-loading__dot"></span>' +
          '<span class="shen_chat-loading__dot"></span>' +
        '</span>' +
      '</div>';
    shen_listBox.appendChild(shen_row);
    shen_scrollToBottom();
    return shen_row;
  }

  /**
   * 滚动到对话列表底部
   */
  function shen_scrollToBottom() {
    shen_listBox.scrollTop = shen_listBox.scrollHeight;
  }

  /**
   * 输入框高度自适应（最高 130px）
   */
  function shen_resizeInput() {
    shen_inputBox.style.height = 'auto';
    shen_inputBox.style.height = Math.min(shen_inputBox.scrollHeight, 130) + 'px';
  }

  /**
   * 更新底部提示文案
   * @param {string} shen_text 提示内容
   * @param {boolean} shen_isError 是否为错误提示
   */
  function shen_setTip(shen_text, shen_isError) {
    shen_tipBox.textContent = shen_text;
    shen_tipBox.style.color = shen_isError ? 'var(--shen_color_error)' : '#8290a3';
  }

  /**
   * 发送一条消息
   */
  function shen_sendMessage() {
    if (shen_pending) {
      return;
    }

    var shen_content = shen_inputBox.value.trim();
    if (!shen_content) {
      shen_setTip('请输入对话内容后再发送。', true);
      shen_inputBox.focus();
      return;
    }

    // 1. 渲染用户消息并写入历史
    shen_appendMessage('user', shen_content, false);
    shen_history.push({ role: 'user', content: shen_content });

    // 2. 清空输入框并进入等待状态
    shen_inputBox.value = '';
    shen_resizeInput();
    shen_pending = true;
    shen_sendBtn.disabled = true;
    shen_sendBtn.textContent = '发送中';
    shen_setTip('AI 正在思考，请稍候...', false);

    var shen_loadingRow = shen_showLoading();
    var shen_requestUrl = shen_apiUrl;
    var shen_requestBody = { shen_messages: shen_history };

    // 浏览器控制台输出发送给大模型的完整数据
    console.log('【AI 对话】请求地址：', shen_requestUrl);
    console.log('【AI 对话】发送给大模型的数据：', shen_requestBody);

    fetch(shen_requestUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(shen_requestBody)
    })
      .then(function (shen_response) {
        return shen_response.json();
      })
      .then(function (shen_result) {
        // 服务器返回的数据输出到浏览器控制台
        console.log('【AI 对话】大模型返回的数据：', shen_result);

        // 移除等待占位
        if (shen_loadingRow.parentNode) {
          shen_loadingRow.parentNode.removeChild(shen_loadingRow);
        }

        if (shen_result.code !== 0) {
          shen_appendMessage('assistant', '回复失败：' + shen_result.msg, true);
          shen_setTip('本次请求失败，可修改提问后重试。', true);
          return;
        }

        var shen_data = shen_result.data || {};
        shen_appendMessage('assistant', shen_data.shen_reply, false);
        shen_history.push({ role: 'assistant', content: shen_data.shen_reply });

        if (shen_data.shen_model) {
          shen_modelBox.textContent = '模型：' + shen_data.shen_model;
        }
        shen_setTip('内容由 AI 生成，请注意甄别。', false);
      })
      .catch(function (shen_error) {
        console.error('【AI 对话】请求异常：', shen_error);

        if (shen_loadingRow.parentNode) {
          shen_loadingRow.parentNode.removeChild(shen_loadingRow);
        }
        shen_appendMessage('assistant', '请求异常：无法访问后端接口，请确认后端服务已在 8108 端口启动', true);
        shen_setTip('网络请求异常，请稍后重试。', true);
      })
      .finally(function () {
        shen_pending = false;
        shen_sendBtn.disabled = false;
        shen_sendBtn.textContent = '发送';
        shen_inputBox.focus();
      });
  }

  // 发送按钮
  shen_sendBtn.addEventListener('click', shen_sendMessage);

  // 输入框回车发送（Shift + Enter 换行）
  shen_inputBox.addEventListener('keydown', function (shen_event) {
    if (shen_event.key === 'Enter' && !shen_event.shiftKey) {
      shen_event.preventDefault();
      shen_sendMessage();
    }
  });

  // 输入框高度自适应
  shen_inputBox.addEventListener('input', shen_resizeInput);

  // 清空对话：重置历史并恢复初始欢迎语
  shen_clearBtn.addEventListener('click', function () {
    if (shen_pending) {
      return;
    }
    shen_history = [];
    shen_listBox.innerHTML =
      '<div class="shen_chat-row shen_chat-row--ai">' +
        '<div class="shen_chat-avatar">AI</div>' +
        '<div class="shen_chat-bubble shen_chat-bubble--ai">' +
          '对话已清空，你可以继续向我提问。' +
        '</div>' +
      '</div>';
    shen_setTip('内容由 AI 生成，请注意甄别。', false);
    shen_inputBox.focus();
    console.log('【AI 对话】对话历史已清空');
  });
})();
