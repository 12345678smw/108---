/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash
 *
 * 新首页数据脚本（index.html）
 * 从 Supabase PostgREST 读取 shen_portal_page，渲染精选简历横幅与三个分类预览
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
  var SHEN_PREVIEW_LIMIT = 4;

  /**
   * 拉取全部页面数据（按分类、排序号升序）
   */
  function shen_fetchPages() {
    var shen_url = SHEN_REST_URL + '?select=*&order=shen_page_category.asc,shen_page_sort.asc,shen_page_id.asc';
    return fetch(shen_url, { headers: SHEN_HEADERS }).then(function (shen_response) {
      if (!shen_response.ok) {
        throw new Error('接口返回 HTTP ' + shen_response.status);
      }
      return shen_response.json();
    });
  }

  /**
   * 渲染精选横幅（只取 featured=true 且 active 的条目）
   */
  function shen_renderFeature(shen_rows) {
    var shen_box = document.getElementById('shen_pt_feature');
    if (!shen_box) {
      return;
    }
    var shen_featured = shen_rows.filter(function (shen_row) {
      return shen_row.shen_page_featured && shen_row.shen_page_status === 'active';
    })[0];

    if (!shen_featured) {
      shen_box.style.display = 'none';
      console.warn('【首页导航】没有设置精选页面，已隐藏精选横幅');
      return;
    }

    document.getElementById('shen_pt_feature_title').textContent = shen_featured.shen_page_title;
    document.getElementById('shen_pt_feature_desc').textContent = shen_featured.shen_page_desc;
    document.getElementById('shen_pt_feature_link').href = shen_featured.shen_page_url;
    document.getElementById('shen_pt_feature_link').textContent = '查看' + shen_featured.shen_page_title;
  }

  /**
   * 创建单个页面链接
   */
  function shen_createItem(shen_page) {
    var shen_li = document.createElement('li');
    var shen_link = document.createElement('a');
    shen_link.className = 'shen_pt-item';
    shen_link.href = shen_page.shen_page_url;

    var shen_title = document.createElement('span');
    shen_title.className = 'shen_pt-item__title';
    shen_title.appendChild(document.createTextNode(shen_page.shen_page_title));
    if (shen_page.shen_page_featured) {
      var shen_flag = document.createElement('span');
      shen_flag.className = 'shen_pt-item__flag';
      shen_flag.textContent = '精选';
      shen_title.appendChild(shen_flag);
    }

    var shen_desc = document.createElement('span');
    shen_desc.className = 'shen_pt-item__desc';
    shen_desc.textContent = shen_page.shen_page_desc;

    shen_link.appendChild(shen_title);
    shen_link.appendChild(shen_desc);
    shen_li.appendChild(shen_link);
    return shen_li;
  }

  /**
   * 渲染三个分类面板的预览列表
   */
  function shen_renderSections(shen_rows) {
    var shen_sections = document.querySelectorAll('[data-shen-category]');
    shen_sections.forEach(function (shen_section) {
      var shen_category = shen_section.getAttribute('data-shen-category');
      var shen_list = shen_section.querySelector('[data-shen-list]');
      var shen_count = shen_section.querySelector('[data-shen-count]');
      var shen_more = shen_section.querySelector('[data-shen-more]');
      if (!shen_list) {
        return;
      }

      var shen_items = shen_rows.filter(function (shen_row) {
        return shen_row.shen_page_category === shen_category && shen_row.shen_page_status === 'active';
      });

      shen_list.textContent = '';
      shen_items.slice(0, SHEN_PREVIEW_LIMIT).forEach(function (shen_page) {
        shen_list.appendChild(shen_createItem(shen_page));
      });

      if (shen_items.length === 0) {
        var shen_empty = document.createElement('li');
        shen_empty.className = 'shen_pt-state';
        shen_empty.textContent = '暂无页面，可在管理页新增';
        shen_list.appendChild(shen_empty);
      }

      if (shen_count) {
        shen_count.textContent = shen_items.length + ' 个页面';
      }
      if (shen_more) {
        shen_more.textContent = '查看全部 ' + shen_items.length + ' 个页面 →';
      }
    });
  }

  /**
   * 加载失败提示
   */
  function shen_renderError(shen_error) {
    console.error('【首页导航】读取 Supabase 数据失败：', shen_error);
    document.querySelectorAll('[data-shen-list]').forEach(function (shen_list) {
      shen_list.textContent = '';
      var shen_state = document.createElement('li');
      shen_state.className = 'shen_pt-state shen_pt-state--error';
      shen_state.textContent = '页面数据加载失败，请确认 Supabase 服务可用后刷新重试';
      shen_list.appendChild(shen_state);
    });
    document.querySelectorAll('[data-shen-count]').forEach(function (shen_count) {
      shen_count.textContent = '读取失败';
    });
  }

  shen_fetchPages()
    .then(function (shen_rows) {
      console.log('【首页导航】Supabase 返回数据：', shen_rows);
      shen_renderFeature(shen_rows);
      shen_renderSections(shen_rows);
    })
    .catch(shen_renderError);
})();
