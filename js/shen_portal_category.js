/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash
 *
 * 分类聚合页脚本（portal_frontend.html / portal_supabase.html / portal_api.html）
 * 通过 body 的 data-shen-category 区分分类，从 Supabase PostgREST 读取对应页面
 */
(function () {
  'use strict';

  var SHEN_SUPABASE_URL = 'https://ahynnlhikingjluqiasl.supabase.co';
  var SHEN_SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFoeW5ubGhpa2luZ2psdXFpYXNsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU0MTQ4MDEsImV4cCI6MjExMDk5MDgwMX0.iHgNEV2JEJUiUv760iJNtz7DqmK7q1TyNeKH3xBPE48';
  var SHEN_REST_URL = SHEN_SUPABASE_URL + '/rest/v1/shen_portal_page';
  var SHEN_HEADERS = {
    apikey: SHEN_SUPABASE_KEY,
    Authorization: 'Bearer ' + SHEN_SUPABASE_KEY
  };
  var SHEN_CATEGORY_NAMES = {
    frontend: '纯前端',
    supabase: 'Supabase',
    api: '后台接口'
  };

  var shen_category = document.body.getAttribute('data-shen-category') || 'frontend';
  var shen_grid = document.getElementById('shen_pt_grid');
  var shen_count = document.getElementById('shen_pt_count');
  var shen_state = document.getElementById('shen_pt_state');

  function shen_setState(shen_text, shen_isError) {
    if (!shen_state) {
      return;
    }
    shen_state.style.display = 'block';
    shen_state.className = 'shen_pt-state' + (shen_isError ? ' shen_pt-state--error' : '');
    shen_state.textContent = shen_text;
  }

  function shen_clearState() {
    if (shen_state) {
      shen_state.style.display = 'none';
      shen_state.textContent = '';
    }
  }

  /**
   * 创建分类页卡片
   */
  function shen_createCard(shen_page, shen_index) {
    var shen_card = document.createElement('a');
    shen_card.className = 'shen_pt-card shen_pt-rise' + (shen_page.shen_page_featured ? ' shen_pt-card--featured' : '');
    shen_card.href = shen_page.shen_page_url;
    shen_card.style.animationDelay = (shen_index * 45) + 'ms';

    var shen_top = document.createElement('div');
    shen_top.className = 'shen_pt-card__top';

    var shen_no = document.createElement('span');
    shen_no.className = 'shen_pt-card__index';
    shen_no.textContent = 'NO.' + (shen_index + 1 < 10 ? '0' : '') + (shen_index + 1);

    var shen_badge = document.createElement('span');
    if (shen_page.shen_page_featured) {
      shen_badge.className = 'shen_pt-card__badge shen_pt-card__badge--featured';
      shen_badge.textContent = '精选';
    } else {
      shen_badge.className = 'shen_pt-card__badge shen_pt-card__badge--' + shen_category;
      shen_badge.textContent = SHEN_CATEGORY_NAMES[shen_category] || shen_category;
    }

    shen_top.appendChild(shen_no);
    shen_top.appendChild(shen_badge);

    var shen_title = document.createElement('h3');
    shen_title.className = 'shen_pt-card__title';
    shen_title.textContent = shen_page.shen_page_title;

    var shen_desc = document.createElement('p');
    shen_desc.className = 'shen_pt-card__desc';
    shen_desc.textContent = shen_page.shen_page_desc;

    var shen_foot = document.createElement('div');
    shen_foot.className = 'shen_pt-card__foot';
    var shen_url = document.createElement('span');
    shen_url.textContent = shen_page.shen_page_url;
    var shen_go = document.createElement('span');
    shen_go.textContent = '打开页面 →';
    shen_foot.appendChild(shen_url);
    shen_foot.appendChild(shen_go);

    shen_card.appendChild(shen_top);
    shen_card.appendChild(shen_title);
    shen_card.appendChild(shen_desc);
    shen_card.appendChild(shen_foot);
    return shen_card;
  }

  function shen_render(shen_rows) {
    if (!shen_grid) {
      return;
    }
    shen_grid.textContent = '';

    if (shen_rows.length === 0) {
      shen_setState('该分类暂无页面，可前往页面管理新增', false);
      if (shen_count) {
        shen_count.textContent = '0 个页面';
      }
      return;
    }

    shen_clearState();
    shen_rows.forEach(function (shen_page, shen_index) {
      shen_grid.appendChild(shen_createCard(shen_page, shen_index));
    });
    if (shen_count) {
      shen_count.textContent = shen_rows.length + ' 个页面';
    }
  }

  function shen_load() {
    var shen_url = SHEN_REST_URL
      + '?select=*&shen_page_category=eq.' + encodeURIComponent(shen_category)
      + '&shen_page_status=eq.active'
      + '&order=shen_page_sort.asc,shen_page_id.asc';
    shen_setState('正在读取页面数据…', false);

    fetch(shen_url, { headers: SHEN_HEADERS })
      .then(function (shen_response) {
        if (!shen_response.ok) {
          throw new Error('接口返回 HTTP ' + shen_response.status);
        }
        return shen_response.json();
      })
      .then(function (shen_rows) {
        console.log('【分类页】' + shen_category + ' 分类数据：', shen_rows);
        shen_render(shen_rows);
      })
      .catch(function (shen_error) {
        console.error('【分类页】读取 Supabase 数据失败：', shen_error);
        if (shen_grid) {
          shen_grid.textContent = '';
        }
        shen_setState('页面数据加载失败，请确认 Supabase 服务可用后刷新重试', true);
        if (shen_count) {
          shen_count.textContent = '读取失败';
        }
      });
  }

  shen_load();
})();
