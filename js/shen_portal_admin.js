/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash
 *
 * 页面导航管理脚本（portal_admin.html）
 * 读取走 Supabase PostgREST，新增/修改/删除走 Edge Function shen-portal-pages
 */
(function () {
  'use strict';

  var SHEN_SUPABASE_URL = 'https://ahynnlhikingjluqiasl.supabase.co';
  var SHEN_SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFoeW5ubGhpa2luZ2psdXFpYXNsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU0MTQ4MDEsImV4cCI6MjExMDk5MDgwMX0.iHgNEV2JEJUiUv760iJNtz7DqmK7q1TyNeKH3xBPE48';
  var SHEN_REST_URL = SHEN_SUPABASE_URL + '/rest/v1/shen_portal_page';
  var SHEN_FUNCTION_URL = SHEN_SUPABASE_URL + '/functions/v1/shen-portal-pages';
  var SHEN_HEADERS = {
    apikey: SHEN_SUPABASE_KEY,
    Authorization: 'Bearer ' + SHEN_SUPABASE_KEY
  };
  var SHEN_CATEGORY_NAMES = {
    frontend: '纯前端',
    supabase: 'Supabase',
    api: '后台接口'
  };

  var shen_pages = [];
  var shen_filter = 'all';
  var shen_editingId = null;
  var shen_toastTimer = null;

  var shen_form = document.getElementById('shen_pta_form');
  var shen_formTitle = document.getElementById('shen_pta_form_title');
  var shen_mode = document.getElementById('shen_pta_mode');
  var shen_submit = document.getElementById('shen_pta_submit');
  var shen_cancel = document.getElementById('shen_pta_cancel');
  var shen_tbody = document.getElementById('shen_pta_tbody');
  var shen_table = document.getElementById('shen_pta_table');
  var shen_toast = document.getElementById('shen_pta_toast');

  function shen_field(shen_name) {
    return document.getElementById(shen_name);
  }

  /**
   * 顶部提示条
   */
  function shen_showToast(shen_message, shen_isError) {
    if (!shen_toast) {
      return;
    }
    window.clearTimeout(shen_toastTimer);
    shen_toast.textContent = shen_message;
    shen_toast.className = 'shen_pta-toast is-show' + (shen_isError ? ' shen_pta-toast--error' : '');
    shen_toastTimer = window.setTimeout(function () {
      shen_toast.className = 'shen_pta-toast' + (shen_isError ? ' shen_pta-toast--error' : '');
    }, 2800);
  }

  /**
   * 统一解析接口返回
   */
  function shen_readResponse(shen_response) {
    return shen_response.json().catch(function () {
      return { code: 1, msg: '接口返回格式异常（HTTP ' + shen_response.status + '）' };
    }).then(function (shen_result) {
      if (!shen_response.ok || shen_result.code !== 0) {
        throw new Error(shen_result.msg || ('请求失败，HTTP ' + shen_response.status));
      }
      return shen_result;
    });
  }

  /**
   * 读取全部页面（含隐藏）
   */
  function shen_loadPages() {
    var shen_url = SHEN_REST_URL + '?select=*&order=shen_page_category.asc,shen_page_sort.asc,shen_page_id.asc';
    return fetch(shen_url, { headers: SHEN_HEADERS })
      .then(function (shen_response) {
        if (!shen_response.ok) {
          throw new Error('读取失败，HTTP ' + shen_response.status);
        }
        return shen_response.json();
      })
      .then(function (shen_rows) {
        console.log('【页面管理】Supabase 返回数据：', shen_rows);
        shen_pages = shen_rows;
        shen_renderStats();
        shen_renderTable();
      })
      .catch(function (shen_error) {
        console.error('【页面管理】读取数据失败：', shen_error);
        if (shen_table) {
          shen_table.style.display = 'none';
        }
        if (shen_tbody) {
          shen_tbody.textContent = '';
        }
        shen_showToast('读取页面数据失败：' + shen_error.message, true);
      });
  }

  /**
   * 顶部统计
   */
  function shen_renderStats() {
    var shen_total = shen_pages.length;
    var shen_counts = { frontend: 0, supabase: 0, api: 0 };
    shen_pages.forEach(function (shen_page) {
      if (shen_counts[shen_page.shen_page_category] !== undefined) {
        shen_counts[shen_page.shen_page_category] += 1;
      }
    });
    document.getElementById('shen_pta_stat_total').textContent = shen_total;
    document.getElementById('shen_pta_stat_frontend').textContent = shen_counts.frontend;
    document.getElementById('shen_pta_stat_supabase').textContent = shen_counts.supabase;
    document.getElementById('shen_pta_stat_api').textContent = shen_counts.api;
  }

  /**
   * 单个表格行
   */
  function shen_createRow(shen_page) {
    var shen_tr = document.createElement('tr');

    var shen_tdTitle = document.createElement('td');
    shen_tdTitle.setAttribute('data-label', '页面');
    var shen_title = document.createElement('span');
    shen_title.className = 'shen_pta-table__title';
    shen_title.textContent = shen_page.shen_page_title;
    var shen_url = document.createElement('span');
    shen_url.className = 'shen_pta-table__url';
    shen_url.textContent = shen_page.shen_page_url;
    shen_tdTitle.appendChild(shen_title);
    shen_tdTitle.appendChild(shen_url);

    var shen_tdCategory = document.createElement('td');
    shen_tdCategory.setAttribute('data-label', '分类');
    var shen_category = document.createElement('span');
    shen_category.className = 'shen_pta-tag shen_pta-tag--' + shen_page.shen_page_category;
    shen_category.textContent = SHEN_CATEGORY_NAMES[shen_page.shen_page_category] || shen_page.shen_page_category;
    shen_tdCategory.appendChild(shen_category);

    var shen_tdSort = document.createElement('td');
    shen_tdSort.setAttribute('data-label', '排序');
    shen_tdSort.textContent = shen_page.shen_page_sort;

    var shen_tdStatus = document.createElement('td');
    shen_tdStatus.setAttribute('data-label', '状态');
    var shen_status = document.createElement('span');
    shen_status.className = 'shen_pta-tag shen_pta-tag--' + (shen_page.shen_page_status === 'active' ? 'active' : 'hidden');
    shen_status.textContent = shen_page.shen_page_status === 'active' ? '已上架' : '已隐藏';
    shen_tdStatus.appendChild(shen_status);
    if (shen_page.shen_page_featured) {
      var shen_featured = document.createElement('span');
      shen_featured.className = 'shen_pta-tag shen_pta-tag--featured';
      shen_featured.textContent = '精选';
      shen_featured.style.marginLeft = '4px';
      shen_tdStatus.appendChild(shen_featured);
    }

    var shen_tdActions = document.createElement('td');
    shen_tdActions.setAttribute('data-label', '操作');
    var shen_actions = document.createElement('div');
    shen_actions.className = 'shen_pta-table__actions';

    var shen_editBtn = document.createElement('button');
    shen_editBtn.type = 'button';
    shen_editBtn.className = 'shen_pta-btn shen_pta-btn--ghost shen_pta-btn--small';
    shen_editBtn.textContent = '编辑';
    shen_editBtn.setAttribute('data-shen-action', 'edit');
    shen_editBtn.setAttribute('data-shen-id', shen_page.shen_page_id);

    var shen_toggleBtn = document.createElement('button');
    shen_toggleBtn.type = 'button';
    shen_toggleBtn.className = 'shen_pta-btn shen_pta-btn--ghost shen_pta-btn--small';
    shen_toggleBtn.textContent = shen_page.shen_page_status === 'active' ? '下架' : '上架';
    shen_toggleBtn.setAttribute('data-shen-action', 'toggle');
    shen_toggleBtn.setAttribute('data-shen-id', shen_page.shen_page_id);

    var shen_deleteBtn = document.createElement('button');
    shen_deleteBtn.type = 'button';
    shen_deleteBtn.className = 'shen_pta-btn shen_pta-btn--danger shen_pta-btn--small';
    shen_deleteBtn.textContent = '删除';
    shen_deleteBtn.setAttribute('data-shen-action', 'delete');
    shen_deleteBtn.setAttribute('data-shen-id', shen_page.shen_page_id);

    shen_actions.appendChild(shen_editBtn);
    shen_actions.appendChild(shen_toggleBtn);
    shen_actions.appendChild(shen_deleteBtn);
    shen_tdActions.appendChild(shen_actions);

    shen_tr.appendChild(shen_tdTitle);
    shen_tr.appendChild(shen_tdCategory);
    shen_tr.appendChild(shen_tdSort);
    shen_tr.appendChild(shen_tdStatus);
    shen_tr.appendChild(shen_tdActions);
    return shen_tr;
  }

  function shen_renderTable() {
    if (!shen_tbody || !shen_table) {
      return;
    }
    var shen_rows = shen_pages.filter(function (shen_page) {
      return shen_filter === 'all' || shen_page.shen_page_category === shen_filter;
    });

    shen_tbody.textContent = '';
    shen_table.style.display = shen_rows.length ? 'table' : 'none';

    if (shen_rows.length === 0) {
      if (shen_table) {
        shen_table.style.display = 'none';
      }
      shen_showToast('当前筛选条件下没有页面', false);
      return;
    }

    shen_rows.forEach(function (shen_page) {
      shen_tbody.appendChild(shen_createRow(shen_page));
    });
  }

  /**
   * 重置表单到新增模式
   */
  function shen_resetForm() {
    shen_editingId = null;
    if (shen_form) {
      shen_form.reset();
    }
    shen_field('shen_pta_sort').value = 100;
    shen_field('shen_pta_status').value = 'active';
    shen_formTitle.textContent = '新增页面';
    shen_mode.textContent = '当前模式：新增';
    shen_submit.textContent = '新增页面';
    shen_cancel.style.display = 'none';
  }

  /**
   * 进入编辑模式
   */
  function shen_startEdit(shen_id) {
    var shen_page = shen_pages.filter(function (shen_item) {
      return shen_item.shen_page_id === shen_id;
    })[0];
    if (!shen_page) {
      return;
    }
    shen_editingId = shen_id;
    shen_field('shen_pta_title').value = shen_page.shen_page_title;
    shen_field('shen_pta_desc').value = shen_page.shen_page_desc;
    shen_field('shen_pta_url').value = shen_page.shen_page_url;
    shen_field('shen_pta_category').value = shen_page.shen_page_category;
    shen_field('shen_pta_sort').value = shen_page.shen_page_sort;
    shen_field('shen_pta_featured').checked = Boolean(shen_page.shen_page_featured);
    shen_field('shen_pta_status').value = shen_page.shen_page_status;
    shen_formTitle.textContent = '编辑页面';
    shen_mode.textContent = '当前模式：修改 #' + shen_id;
    shen_submit.textContent = '保存修改';
    shen_cancel.style.display = 'inline-block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  /**
   * 调用 Edge Function
   */
  function shen_callFunction(shen_body) {
    console.log('【页面管理】发送到 Edge Function：', shen_body);
    return fetch(SHEN_FUNCTION_URL, {
      method: 'POST',
      headers: {
        apikey: SHEN_SUPABASE_KEY,
        Authorization: 'Bearer ' + SHEN_SUPABASE_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(shen_body)
    }).then(function (shen_response) {
      return shen_readResponse(shen_response);
    }).then(function (shen_result) {
      console.log('【页面管理】Edge Function 返回：', shen_result);
      return shen_result;
    });
  }

  /**
   * 表单提交：新增或修改
   */
  function shen_handleSubmit(shen_event) {
    shen_event.preventDefault();

    var shen_page = {
      shen_page_title: shen_field('shen_pta_title').value.trim(),
      shen_page_desc: shen_field('shen_pta_desc').value.trim(),
      shen_page_url: shen_field('shen_pta_url').value.trim(),
      shen_page_category: shen_field('shen_pta_category').value,
      shen_page_sort: Number(shen_field('shen_pta_sort').value),
      shen_page_featured: shen_field('shen_pta_featured').checked,
      shen_page_status: shen_field('shen_pta_status').value
    };

    if (!shen_page.shen_page_title || !shen_page.shen_page_url) {
      shen_showToast('请填写页面标题与页面链接', true);
      return;
    }

    var shen_body;
    if (shen_editingId) {
      shen_body = { shen_action: 'update', shen_page_id: shen_editingId, shen_page: shen_page };
    } else {
      shen_body = { shen_action: 'create', shen_page: shen_page };
    }

    shen_submit.disabled = true;
    shen_submit.textContent = '提交中…';

    shen_callFunction(shen_body)
      .then(function (shen_result) {
        shen_showToast(shen_result.msg, false);
        shen_resetForm();
        return shen_loadPages();
      })
      .catch(function (shen_error) {
        console.error('【页面管理】提交失败：', shen_error);
        shen_showToast('操作失败：' + shen_error.message, true);
      })
      .then(function () {
        shen_submit.disabled = false;
        shen_submit.textContent = shen_editingId ? '保存修改' : '新增页面';
      });
  }

  /**
   * 行内操作：编辑 / 上架下架 / 删除
   */
  function shen_handleRowAction(shen_event) {
    var shen_button = shen_event.target.closest('button[data-shen-action]');
    if (!shen_button) {
      return;
    }
    var shen_action = shen_button.getAttribute('data-shen-action');
    var shen_id = Number(shen_button.getAttribute('data-shen-id'));
    var shen_page = shen_pages.filter(function (shen_item) {
      return shen_item.shen_page_id === shen_id;
    })[0];
    if (!shen_page) {
      return;
    }

    if (shen_action === 'edit') {
      shen_startEdit(shen_id);
      return;
    }

    if (shen_action === 'toggle') {
      var shen_next = shen_page.shen_page_status === 'active' ? 'hidden' : 'active';
      shen_callFunction({
        shen_action: 'update',
        shen_page_id: shen_id,
        shen_page: { shen_page_status: shen_next }
      }).then(function (shen_result) {
        shen_showToast(shen_result.msg, false);
        return shen_loadPages();
      }).catch(function (shen_error) {
        console.error('【页面管理】切换状态失败：', shen_error);
        shen_showToast('操作失败：' + shen_error.message, true);
      });
      return;
    }

    if (shen_action === 'delete') {
      if (!window.confirm('确定删除页面「' + shen_page.shen_page_title + '」吗？该操作不可撤销。')) {
        return;
      }
      shen_callFunction({ shen_action: 'delete', shen_page_id: shen_id })
        .then(function (shen_result) {
          shen_showToast(shen_result.msg, false);
          if (shen_editingId === shen_id) {
            shen_resetForm();
          }
          return shen_loadPages();
        })
        .catch(function (shen_error) {
          console.error('【页面管理】删除失败：', shen_error);
          shen_showToast('删除失败：' + shen_error.message, true);
        });
    }
  }

  /**
   * 分类筛选按钮
   */
  function shen_initFilter() {
    var shen_buttons = document.querySelectorAll('[data-shen-filter]');
    shen_buttons.forEach(function (shen_button) {
      shen_button.addEventListener('click', function () {
        shen_filter = shen_button.getAttribute('data-shen-filter');
        shen_buttons.forEach(function (shen_item) {
          shen_item.classList.remove('is-active');
        });
        shen_button.classList.add('is-active');
        shen_renderTable();
      });
    });
  }

  if (shen_form) {
    shen_form.addEventListener('submit', shen_handleSubmit);
  }
  if (shen_cancel) {
    shen_cancel.addEventListener('click', shen_resetForm);
  }
  if (shen_tbody) {
    shen_tbody.addEventListener('click', shen_handleRowAction);
  }

  shen_initFilter();
  shen_loadPages();
})();
