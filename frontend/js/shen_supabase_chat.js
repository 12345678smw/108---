/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash
 *
 * Supabase AI 对话脚本
 * 调用链路：浏览器 fetch → Supabase Edge Function（shen-ai-chat）→ 大模型接口
 * 技术：原生 DOM 操作 + JSON + AJAX(fetch)，未引入任何第三方库或 CDN
 */
(function () {
  var SHEN_FUNCTION_URL = 'https://ahynnlhikingjluqiasl.supabase.co/functions/v1/shen-ai-chat';
  var SHEN_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFoeW5ubGhpa2luZ2psdXFpYXNsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU0MTQ4MDEsImV4cCI6MjExMDk5MDgwMX0.iHgNEV2JEJUiUv760iJNtz7DqmK7q1TyNeKH3xBPE48';
  var SHEN_MAX_HISTORY = 24;   // 单次最多携带的历史消息条数（Edge Function 上限 30）
  var SHEN_WELCOME = '你好，我是运行在 Supabase Edge Function 上的 AI 助手，可以解答科技资讯、编程开发与平台使用相关问题。';

  var shen_list = document.getElementById('shen_sc_list');
  var shen_input = document.getElementById('shen_sc_input');
  var shen_sendBtn = document.getElementById('shen_sc_send');
  var shen_clearBtn = document.getElementById('shen_sc_clear');
  var shen_status = document.getElementById('shen_sc_status');
  var shen_counter = document.getElementById('shen_sc_counter');
  var shen_roundEl = document.getElementById('shen_sc_round');
  var shen_durationEl = document.getElementById('shen_sc_duration');
  var shen_tokensEl = document.getElementById('shen_sc_tokens');
  var shen_modelEl = document.getElementById('shen_sc_model');
  var shen_quick = document.getElementById('shen_sc_quick');

  // 多轮对话上下文，只保存 user / assistant 两种角色
  var shen_history = [];
  var shen_pending = false;
  var shen_round = 0;

  document.getElementById('shen_sc_endpoint').textContent = SHEN_FUNCTION_URL;

  /**
   * 根据角色创建一条消息节点
   */
  function shen_buildRow(shen_role, shen_text) {
    var shen_row = document.createElement('div');
    shen_row.className = 'shen_sc-row shen_sc-row--' + (shen_role === 'user' ? 'user' : 'ai');

    var shen_avatar = document.createElement('div');
    shen_avatar.className = 'shen_sc-avatar shen_sc-avatar--' + (shen_role === 'user' ? 'user' : 'ai');
    shen_avatar.textContent = shen_role === 'user' ? '我' : 'AI';

    var shen_bubble = document.createElement('div');
    shen_bubble.className = 'shen_sc-bubble shen_sc-bubble--' + (shen_role === 'user' ? 'user' : 'ai');
    if (shen_text !== undefined) {
      shen_bubble.textContent = shen_text;
    }

    shen_row.appendChild(shen_avatar);
    shen_row.appendChild(shen_bubble);
    shen_list.appendChild(shen_row);
    shen_scrollBottom();
    return shen_bubble;
  }

  /**
   * 追加普通消息并滚动到底部
   */
  function shen_appendMessage(shen_role, shen_text) {
    shen_buildRow(shen_role, shen_text);
  }

  /**
   * 追加一条等待动画（AI 正在输入）
   */
  function shen_appendTyping() {
    var shen_bubble = shen_buildRow('assistant');
    shen_bubble.innerHTML = '<span class="shen_sc-typing"><span></span><span></span><span></span></span>';
    return shen_bubble;
  }

  /**
   * 等待动画替换为正式回复
   */
  function shen_replaceTyping(shen_bubble, shen_text, shen_isError) {
    shen_bubble.textContent = shen_text;
    if (shen_isError) {
      shen_bubble.className = 'shen_sc-bubble shen_sc-bubble--error';
    }
  }

  function shen_scrollBottom() {
    shen_list.scrollTop = shen_list.scrollHeight;
  }

  function shen_setStatus(shen_text) {
    shen_status.textContent = shen_text;
  }

  function shen_updateCounter() {
    shen_counter.textContent = shen_input.value.length + ' / 4000';
  }

  /**
   * 延时工具
   */
  function shen_sleep(shen_ms) {
    return new Promise(function (shen_resolve) {
      setTimeout(shen_resolve, shen_ms);
    });
  }

  /**
   * 调用 Edge Function
   * Supabase 免费实例在冷启动时偶尔返回 WORKER_RESOURCE_LIMIT（HTTP 546），
   * 这里对服务端 5xx 与网络抖动做最多 3 次自动重试。
   */
  async function shen_requestChat(shen_payload) {
    var shen_maxAttempt = 3;
    var shen_attempt = 0;
    var shen_lastError = null;

    while (shen_attempt < shen_maxAttempt) {
      shen_attempt += 1;
      try {
        var shen_response = await fetch(SHEN_FUNCTION_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'apikey': SHEN_ANON_KEY,
            'Authorization': 'Bearer ' + SHEN_ANON_KEY
          },
          body: JSON.stringify(shen_payload)
        });
        var shen_raw = await shen_response.text();
        var shen_result;
        try {
          shen_result = JSON.parse(shen_raw);
        } catch (shen_parseError) {
          throw new Error('返回内容不是合法 JSON：' + shen_raw.slice(0, 200));
        }
        console.log('【Supabase 对话】Edge Function 返回的数据（第 ' + shen_attempt + ' 次请求）：', shen_result);

        if (shen_response.ok && shen_result.code === 0) {
          return shen_result;
        }

        var shen_message = shen_result.msg || shen_result.message || ('HTTP ' + shen_response.status);
        var shen_retryable = shen_response.status >= 500 || shen_result.code === 'WORKER_RESOURCE_LIMIT';
        if (shen_retryable && shen_attempt < shen_maxAttempt) {
          console.warn('【Supabase 对话】Edge Function 暂时不可用（' + shen_message + '），准备第 ' + (shen_attempt + 1) + ' 次尝试');
          await shen_sleep(2000);
          continue;
        }
        throw new Error(shen_message);
      } catch (shen_error) {
        shen_lastError = shen_error;
        if (shen_attempt < shen_maxAttempt && shen_error instanceof TypeError) {
          console.warn('【Supabase 对话】网络异常（' + shen_error.message + '），准备第 ' + (shen_attempt + 1) + ' 次尝试');
          await shen_sleep(1500);
          continue;
        }
        throw shen_error;
      }
    }
    throw shen_lastError || new Error('请求失败');
  }

  /**
   * 发送一条消息到 Supabase Edge Function
   */
  async function shen_sendMessage() {
    var shen_text = shen_input.value.trim();
    if (shen_text === '' || shen_pending) {
      return;
    }

    shen_pending = true;
    shen_sendBtn.disabled = true;
    shen_quick.querySelectorAll('button').forEach(function (shen_btn) {
      shen_btn.disabled = true;
    });
    shen_setStatus('正在等待大模型回复…');

    shen_appendMessage('user', shen_text);
    shen_history.push({ role: 'user', content: shen_text });

    shen_input.value = '';
    shen_updateCounter();
    shen_input.style.height = '';

    var shen_typingBubble = shen_appendTyping();

    // 只携带最近若干条上下文，避免超过 Edge Function 的 30 条上限
    var shen_payload = {
      shen_messages: shen_history.slice(-SHEN_MAX_HISTORY)
    };

    // 控制台输出：发送给 Edge Function（再由函数转发给大模型）的数据
    console.log('【Supabase 对话】发送给 Edge Function 的数据：', JSON.parse(JSON.stringify(shen_payload)));

    var shen_startAt = Date.now();

    try {
      var shen_result = await shen_requestChat(shen_payload);
      var shen_data = shen_result.data || {};
      var shen_reply = shen_data.shen_reply || '（模型未返回内容）';

      shen_replaceTyping(shen_typingBubble, shen_reply, false);
      shen_history.push({ role: 'assistant', content: shen_reply });

      shen_round += 1;
      shen_roundEl.textContent = String(shen_round);
      shen_durationEl.textContent = (shen_data.shen_duration_ms || (Date.now() - shen_startAt)) + ' ms';
      shen_tokensEl.textContent = shen_data.shen_usage && shen_data.shen_usage.total_tokens
        ? String(shen_data.shen_usage.total_tokens)
        : '--';
      if (shen_data.shen_model) {
        shen_modelEl.textContent = shen_data.shen_model;
      }
      shen_setStatus('回复完成');
      shen_scrollBottom();
    } catch (shen_error) {
      console.error('【Supabase 对话】请求失败：', shen_error);
      // 失败的提问不保留在上下文中，避免污染后续对话
      if (shen_history.length > 0 && shen_history[shen_history.length - 1].role === 'user') {
        shen_history.pop();
      }
      shen_replaceTyping(shen_typingBubble, '请求失败：' + shen_error.message, true);
      shen_setStatus('请求失败');
    } finally {
      shen_pending = false;
      shen_sendBtn.disabled = false;
      shen_quick.querySelectorAll('button').forEach(function (shen_btn) {
        shen_btn.disabled = false;
      });
      shen_input.focus();
    }
  }

  /**
   * 清空对话并重置统计
   */
  function shen_clearChat() {
    if (shen_pending) {
      return;
    }
    shen_history = [];
    shen_round = 0;
    shen_list.innerHTML = '';
    shen_appendMessage('assistant', SHEN_WELCOME);
    shen_roundEl.textContent = '0';
    shen_durationEl.textContent = '--';
    shen_tokensEl.textContent = '--';
    shen_setStatus('就绪');
    console.log('【Supabase 对话】已清空对话上下文');
    shen_input.focus();
  }

  // 发送按钮与快捷键
  shen_sendBtn.addEventListener('click', shen_sendMessage);
  shen_clearBtn.addEventListener('click', shen_clearChat);

  shen_input.addEventListener('keydown', function (shen_event) {
    if (shen_event.key === 'Enter' && !shen_event.shiftKey && !shen_event.isComposing) {
      shen_event.preventDefault();
      shen_sendMessage();
    }
  });

  shen_input.addEventListener('input', function () {
    shen_updateCounter();
    shen_input.style.height = 'auto';
    shen_input.style.height = Math.min(shen_input.scrollHeight, 160) + 'px';
  });

  // 快捷提问：点击后填入输入框并直接发送
  shen_quick.querySelectorAll('button').forEach(function (shen_btn) {
    shen_btn.addEventListener('click', function () {
      shen_input.value = shen_btn.textContent;
      shen_updateCounter();
      shen_sendMessage();
    });
  });

  shen_updateCounter();
  console.log('【Supabase 对话】页面已就绪，Edge Function 地址：' + SHEN_FUNCTION_URL);
})();
