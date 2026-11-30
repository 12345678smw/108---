/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-23 | 大模型：DeepSeek-V4.1-Flash
 *
 * AI 新闻列表脚本
 * 数据来源：Supabase PostgREST（public.shen_ai_news）
 * 技术：原生 DOM 操作 + JSON + AJAX(fetch)，未引入任何第三方库或 CDN
 */
(function () {
  var SHEN_SUPABASE_URL = 'https://ahynnlhikingjluqiasl.supabase.co';
  var SHEN_SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFoeW5ubGhpa2luZ2psdXFpYXNsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU0MTQ4MDEsImV4cCI6MjExMDk5MDgwMX0.iHgNEV2JEJUiUv760iJNtz7DqmK7q1TyNeKH3xBPE48';
  var SHEN_TABLE_URL = SHEN_SUPABASE_URL + '/rest/v1/shen_ai_news';

  var shen_grid = document.getElementById('shen_ai_grid');
  var shen_state = document.getElementById('shen_ai_state');
  var shen_chips = document.getElementById('shen_ai_chips');
  var shen_keywordInput = document.getElementById('shen_ai_keyword');

  var shen_allNews = [];
  var shen_stateFilter = { category: '全部', keyword: '' };

  document.getElementById('shen_ai_api_url').textContent = SHEN_TABLE_URL;

  /**
   * HTML 转义
   */
  function shen_escape(shen_value) {
    return String(shen_value === null || shen_value === undefined ? '' : shen_value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /**
   * 格式化日期为 yyyy-mm-dd
   */
  function shen_formatDate(shen_value) {
    if (!shen_value) {
      return '—';
    }
    return String(shen_value).slice(0, 10);
  }

  /**
   * 阅读量格式化
   */
  function shen_formatViews(shen_value) {
    var shen_number = Number(shen_value) || 0;
    if (shen_number >= 10000) {
      return (shen_number / 10000).toFixed(1) + ' 万';
    }
    return String(shen_number);
  }

  /**
   * 设置页面状态（加载 / 错误 / 空 / 隐藏）
   */
  function shen_setState(shen_type, shen_message) {
    if (shen_type === 'hide') {
      shen_state.className = 'shen_ai_state is-hide';
      return;
    }
    shen_state.className = 'shen_ai_state';
    if (shen_type === 'loading') {
      shen_state.innerHTML = '<div class="shen_ai_state__spinner"></div><p>' + shen_escape(shen_message) + '</p>';
    } else if (shen_type === 'error') {
      shen_state.innerHTML = '<p>' + shen_escape(shen_message) + '</p><button class="shen_ai_state__retry" type="button">重新加载</button>';
      var shen_retry = shen_state.querySelector('.shen_ai_state__retry');
      if (shen_retry) {
        shen_retry.addEventListener('click', shen_loadNews);
      }
    } else {
      shen_state.innerHTML = '<p>' + shen_escape(shen_message) + '</p>';
    }
  }

  /**
   * 渲染分类标签
   */
  function shen_renderChips() {
    var shen_categories = ['全部'];
    shen_allNews.forEach(function (shen_item) {
      if (shen_categories.indexOf(shen_item.shen_ai_news_category) === -1) {
        shen_categories.push(shen_item.shen_ai_news_category);
      }
    });

    shen_chips.innerHTML = shen_categories.map(function (shen_category) {
      return '<button class="shen_ai_chip' + (shen_category === shen_stateFilter.category ? ' is-active' : '') +
        '" type="button" data-category="' + shen_escape(shen_category) + '">' + shen_escape(shen_category) + '</button>';
    }).join('');
  }

  /**
   * 按分类与关键字过滤并渲染
   */
  function shen_renderList() {
    var shen_keyword = shen_stateFilter.keyword.trim().toLowerCase();
    var shen_filtered = shen_allNews.filter(function (shen_item) {
      var shen_matchCategory = shen_stateFilter.category === '全部' ||
        shen_item.shen_ai_news_category === shen_stateFilter.category;
      var shen_haystack = [
        shen_item.shen_ai_news_title,
        shen_item.shen_ai_news_summary,
        shen_item.shen_ai_news_source,
        shen_item.shen_ai_news_category
      ].join(' ').toLowerCase();
      var shen_matchKeyword = !shen_keyword || shen_haystack.indexOf(shen_keyword) !== -1;
      return shen_matchCategory && shen_matchKeyword;
    });

    console.log('【AI 新闻】筛选结果：', {
      shen_category: shen_stateFilter.category,
      shen_keyword: shen_stateFilter.keyword,
      shen_count: shen_filtered.length
    });

    if (shen_filtered.length === 0) {
      shen_grid.innerHTML = '';
      shen_setState('empty', '没有匹配的新闻，换个关键词或分类试试');
      return;
    }

    shen_setState('hide');
    shen_grid.innerHTML = shen_filtered.map(function (shen_item, shen_index) {
      return '<article class="shen_ai_card" style="animation-delay:' + Math.min(shen_index * 40, 400) + 'ms;">' +
        '<div class="shen_ai_card__cover">' +
        '<img src="' + shen_escape(shen_item.shen_ai_news_cover) + '" alt="' + shen_escape(shen_item.shen_ai_news_title) + '" loading="lazy" onerror="this.style.display=\'none\'" />' +
        '<span class="shen_ai_card__category">' + shen_escape(shen_item.shen_ai_news_category) + '</span>' +
        '</div>' +
        '<div class="shen_ai_card__body">' +
        '<h2 class="shen_ai_card__title">' + shen_escape(shen_item.shen_ai_news_title) + '</h2>' +
        '<p class="shen_ai_card__summary">' + shen_escape(shen_item.shen_ai_news_summary) + '</p>' +
        '<div class="shen_ai_card__meta">' +
        '<span><span class="shen_ai_card__source">' + shen_escape(shen_item.shen_ai_news_source) + '</span> · ' +
        shen_escape(shen_formatDate(shen_item.shen_ai_news_published_at)) + '</span>' +
        '<span>' + shen_escape(shen_formatViews(shen_item.shen_ai_news_views)) + ' 阅读</span>' +
        '</div></div></article>';
    }).join('');
  }

  /**
   * 拉取 Supabase 数据
   */
  async function shen_loadNews() {
    shen_setState('loading', '正在从 Supabase 加载 AI 新闻...');
    console.log('【AI 新闻】请求地址：', SHEN_TABLE_URL);

    var shen_url = SHEN_TABLE_URL +
      '?select=shen_ai_news_id,shen_ai_news_title,shen_ai_news_summary,shen_ai_news_category,' +
      'shen_ai_news_source,shen_ai_news_author,shen_ai_news_cover,shen_ai_news_published_at,shen_ai_news_views' +
      '&order=shen_ai_news_published_at.desc';

    try {
      var shen_response = await fetch(shen_url, {
        headers: {
          apikey: SHEN_SUPABASE_KEY,
          Authorization: 'Bearer ' + SHEN_SUPABASE_KEY
        }
      });
      if (!shen_response.ok) {
        throw new Error('接口返回 HTTP ' + shen_response.status);
      }
      var shen_data = await shen_response.json();
      console.log('【AI 新闻】接口返回数据：', shen_data);

      shen_allNews = Array.isArray(shen_data) ? shen_data : [];
      document.getElementById('shen_ai_total').textContent = shen_allNews.length;
      document.getElementById('shen_ai_footer_total').textContent = shen_allNews.length;

      var shen_categorySet = {};
      shen_allNews.forEach(function (shen_item) {
        shen_categorySet[shen_item.shen_ai_news_category] = true;
      });
      document.getElementById('shen_ai_category_count').textContent = Object.keys(shen_categorySet).length;

      shen_renderChips();
      shen_renderList();
    } catch (shen_error) {
      console.error('【AI 新闻】数据加载失败：', shen_error);
      shen_grid.innerHTML = '';
      shen_setState('error', '加载失败：' + shen_error.message + '，请检查网络后重试');
    }
  }

  // 分类切换
  shen_chips.addEventListener('click', function (shen_event) {
    var shen_button = shen_event.target.closest('button[data-category]');
    if (!shen_button) {
      return;
    }
    shen_stateFilter.category = shen_button.getAttribute('data-category');
    shen_renderChips();
    shen_renderList();
  });

  // 搜索
  function shen_search() {
    shen_stateFilter.keyword = shen_keywordInput.value;
    shen_renderList();
  }
  document.getElementById('shen_ai_search_btn').addEventListener('click', shen_search);
  shen_keywordInput.addEventListener('keydown', function (shen_event) {
    if (shen_event.key === 'Enter') {
      shen_search();
    }
  });
  shen_keywordInput.addEventListener('input', function () {
    if (!shen_keywordInput.value) {
      shen_stateFilter.keyword = '';
      shen_renderList();
    }
  });

  // ==================== Supabase Realtime 实时订阅 ====================
  var shen_liveEl = document.getElementById('shen_ai_live');
  var shen_socket = null;
  var shen_refSeq = 0;
  var shen_heartbeatTimer = null;
  var shen_reloadTimer = null;
  var shen_reconnectTimer = null;

  /**
   * 更新实时状态徽标
   * @param {string} shen_text 文案
   * @param {string} shen_state on / off / ''
   */
  function shen_setLiveState(shen_text, shen_state) {
    if (!shen_liveEl) {
      return;
    }
    shen_liveEl.textContent = shen_text;
    shen_liveEl.className = 'shen_ai_api__live' + (shen_state ? ' is-' + shen_state : '');
  }

  /**
   * 发送 Realtime 协议消息
   */
  function shen_realtimePush(shen_message) {
    if (shen_socket && shen_socket.readyState === WebSocket.OPEN) {
      shen_socket.send(JSON.stringify(shen_message));
    }
  }

  /**
   * 数据变更后延迟刷新（避免连续变更重复请求）
   */
  function shen_scheduleReload() {
    clearTimeout(shen_reloadTimer);
    shen_reloadTimer = setTimeout(function () {
      shen_loadNews();
      var shen_time = new Date().toTimeString().slice(0, 8);
      shen_setLiveState('实时已更新 · ' + shen_time, 'on');
      console.log('【AI 新闻】检测到数据库变更，已自动刷新列表：', shen_time);
    }, 700);
  }

  /**
   * 建立 Realtime WebSocket 连接（不依赖 SDK）
   */
  function shen_connectRealtime() {
    var shen_wsUrl = SHEN_SUPABASE_URL.replace('https://', 'wss://') +
      '/realtime/v1/websocket?apikey=' + encodeURIComponent(SHEN_SUPABASE_KEY) + '&vsn=1.0.0';

    shen_setLiveState('实时监听：连接中…', '');
    console.log('【AI 新闻】建立 Realtime 连接：', shen_wsUrl.replace(SHEN_SUPABASE_KEY, '***'));

    try {
      shen_socket = new WebSocket(shen_wsUrl);
    } catch (shen_error) {
      console.error('【AI 新闻】Realtime 连接创建失败：', shen_error);
      shen_setLiveState('实时监听：不支持', 'off');
      return;
    }

    shen_socket.onopen = function () {
      console.log('【AI 新闻】Realtime 已连接，加入频道');
      shen_refSeq += 1;
      shen_realtimePush({
        topic: 'realtime:public:shen_ai_news',
        event: 'phx_join',
        payload: {
          config: {
            postgres_changes: [
              { event: '*', schema: 'public', table: 'shen_ai_news' }
            ]
          }
        },
        ref: String(shen_refSeq)
      });

      clearInterval(shen_heartbeatTimer);
      shen_heartbeatTimer = setInterval(function () {
        shen_realtimePush({ topic: 'phoenix', event: 'heartbeat', payload: {}, ref: String(Date.now()) });
      }, 25000);
    };

    shen_socket.onmessage = function (shen_event) {
      var shen_message;
      try {
        shen_message = JSON.parse(shen_event.data);
      } catch (shen_error) {
        return;
      }

      if (shen_message.event === 'phx_reply' && shen_message.payload && shen_message.payload.status === 'ok') {
        shen_setLiveState('实时监听中', 'on');
        console.log('【AI 新闻】Realtime 频道订阅成功');
        return;
      }
      if (shen_message.event === 'postgres_changes') {
        console.log('【AI 新闻】收到数据库变更推送：', shen_message.payload);
        shen_scheduleReload();
        return;
      }
      if (shen_message.event === 'system' && shen_message.payload && shen_message.payload.status === 'error') {
        console.warn('【AI 新闻】Realtime 系统错误：', shen_message.payload);
        shen_setLiveState('实时监听：订阅失败', 'off');
      }
    };

    shen_socket.onerror = function () {
      console.warn('【AI 新闻】Realtime 连接异常');
    };

    shen_socket.onclose = function () {
      clearInterval(shen_heartbeatTimer);
      shen_setLiveState('实时监听：已断开，重连中…', 'off');
      clearTimeout(shen_reconnectTimer);
      shen_reconnectTimer = setTimeout(shen_connectRealtime, 5000);
    };
  }

  window.addEventListener('pagehide', function () {
    if (shen_socket) {
      shen_socket.close();
    }
  });

  shen_loadNews();
  shen_connectRealtime();
})();
