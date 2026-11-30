/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 *
 * 后台实体管理通用脚本
 * 支持三类实体（新闻 / 图文 / 用户）的列表、搜索、分页、详情、新增、修改、删除
 * 技术：DOM 操作 + JSON + AJAX(fetch)，无任何第三方框架
 */
(function () {
  var shen_entity = document.body.getAttribute('data-entity') || 'news';

  // 实体界面配置
  var SHEN_CONFIG = {
    news: {
      label: '科技新闻',
      idField: 'shen_news_id',
      titleKey: 'shen_news_title',
      searchPlaceholder: '搜索标题 / 摘要 / 分类 / 来源',
      columns: [
        { key: 'shen_news_title', label: '标题', wide: true },
        { key: 'shen_news_category', label: '分类' },
        { key: 'shen_news_source', label: '来源' },
        { key: 'shen_news_publish_time', label: '发布时间', type: 'datetime' },
        { key: 'shen_news_views', label: '阅读量' }
      ],
      fields: [
        { key: 'shen_news_title', label: '标题', type: 'text', required: true },
        { key: 'shen_news_summary', label: '摘要', type: 'textarea' },
        { key: 'shen_news_category', label: '分类', type: 'text', required: true, placeholder: '如：人工智能' },
        { key: 'shen_news_source', label: '来源', type: 'text', placeholder: '如：科技日报' },
        { key: 'shen_news_author', label: '作者', type: 'text' },
        { key: 'shen_news_url', label: '原文链接', type: 'text', placeholder: 'https://' },
        { key: 'shen_news_publish_time', label: '发布时间', type: 'datetime-local' },
        { key: 'shen_news_views', label: '阅读量', type: 'number' }
      ]
    },
    gallery: {
      label: '图文专题',
      idField: 'shen_gallery_id',
      titleKey: 'shen_gallery_title',
      searchPlaceholder: '搜索标题 / 简介 / 标签 / 作者',
      columns: [
        { key: 'shen_gallery_title', label: '标题', wide: true },
        { key: 'shen_gallery_tag', label: '标签' },
        { key: 'shen_gallery_author', label: '作者' },
        { key: 'shen_gallery_publish_date', label: '发布日期', type: 'date' },
        { key: 'shen_gallery_likes', label: '点赞数' }
      ],
      fields: [
        { key: 'shen_gallery_title', label: '标题', type: 'text', required: true },
        { key: 'shen_gallery_desc', label: '简介', type: 'textarea' },
        { key: 'shen_gallery_image', label: '图片地址', type: 'text', required: true, placeholder: 'https://' },
        { key: 'shen_gallery_tag', label: '标签', type: 'text', placeholder: '如：智能硬件' },
        { key: 'shen_gallery_author', label: '作者', type: 'text' },
        { key: 'shen_gallery_publish_date', label: '发布日期', type: 'date' },
        { key: 'shen_gallery_likes', label: '点赞数', type: 'number' }
      ]
    },
    users: {
      label: '用户账号',
      idField: 'shen_user_id',
      titleKey: 'shen_nickname',
      searchPlaceholder: '搜索用户名 / 昵称',
      columns: [
        { key: 'shen_user_id', label: 'ID' },
        { key: 'shen_username', label: '用户名' },
        { key: 'shen_nickname', label: '昵称' },
        { key: 'shen_created_at', label: '注册时间', type: 'datetime' }
      ],
      fields: [
        { key: 'shen_username', label: '用户名', type: 'text', required: true, createOnly: true, placeholder: '4—20 位字母、数字或下划线' },
        { key: 'shen_nickname', label: '昵称', type: 'text', required: true },
        { key: 'shen_password', label: '密码', type: 'password', createRequired: true, hint: '创建时必填；编辑时留空表示不修改密码' }
      ]
    }
  };

  var shen_config = SHEN_CONFIG[shen_entity];
  var shen_state = { keyword: '', page: 1, pageSize: 5, total: 0, pages: 1 };
  var shen_editingId = null;

  var shen_tableHead = document.getElementById('shen_table_head');
  var shen_tableBody = document.getElementById('shen_table_body');
  var shen_pagerInfo = document.getElementById('shen_pager_info');
  var shen_pagerPages = document.getElementById('shen_pager_pages');
  var shen_formModal = document.getElementById('shen_form_modal');
  var shen_formFields = document.getElementById('shen_form_fields');
  var shen_formTitle = document.getElementById('shen_form_title');
  var shen_detailModal = document.getElementById('shen_detail_modal');
  var shen_detailBody = document.getElementById('shen_detail_body');

  /**
   * 格式化单元格
   */
  function shen_cellText(shen_column, shen_row) {
    var shen_value = shen_row[shen_column.key];
    if (shen_column.type === 'datetime') {
      return ShenAdmin.formatDate(shen_value);
    }
    if (shen_column.type === 'date') {
      return shen_value ? String(shen_value).slice(0, 10) : '—';
    }
    return shen_value === null || shen_value === undefined || shen_value === '' ? '—' : shen_value;
  }

  /**
   * 渲染骨架屏（加载中占位）
   */
  function shen_renderSkeleton() {
    var shen_cols = shen_config.columns.length + 1;
    var shen_html = '';
    for (var shen_row = 0; shen_row < 5; shen_row += 1) {
      shen_html += '<tr>';
      for (var shen_col = 0; shen_col < shen_cols; shen_col += 1) {
        var shen_width = shen_col === 0 ? 60 : (shen_col === shen_cols - 1 ? 110 : 88);
        shen_html += '<td><span class="shen_admin-skeleton" style="width:' + shen_width + '%;"></span></td>';
      }
      shen_html += '</tr>';
    }
    shen_tableBody.innerHTML = shen_html;
    shen_pagerInfo.textContent = '数据加载中...';
    shen_pagerPages.innerHTML = '';
  }

  /**
   * 关闭弹窗（带退场动画）
   * @param {HTMLElement} shen_modal 弹窗元素
   */
  function shen_closeModal(shen_modal) {
    if (!shen_modal || !shen_modal.classList.contains('is-show')) {
      return;
    }
    shen_modal.classList.add('is-closing');
    setTimeout(function () {
      shen_modal.classList.remove('is-show');
      shen_modal.classList.remove('is-closing');
    }, 170);
  }

  /**
   * 渲染表头
   */
  function shen_renderHead() {
    shen_tableHead.innerHTML = shen_config.columns.map(function (shen_column) {
      return '<th>' + ShenAdmin.escape(shen_column.label) + '</th>';
    }).join('') + '<th style="width:160px;">操作</th>';
  }

  /**
   * 渲染表格与分页
   */
  function shen_renderTable(shen_data) {
    if (!shen_data.length) {
      shen_tableBody.innerHTML = '<tr><td colspan="' + (shen_config.columns.length + 1) + '">' +
        '<div class="shen_admin-empty"><span class="shen_admin-empty__icon"></span>暂无数据，可尝试调整搜索条件或新增记录</div>' +
        '</td></tr>';
      return;
    }

    shen_tableBody.innerHTML = shen_data.map(function (shen_row, shen_rowIndex) {
      var shen_id = shen_row[shen_config.idField];
      var shen_cells = shen_config.columns.map(function (shen_column) {
        var shen_text = ShenAdmin.escape(shen_cellText(shen_column, shen_row));
        var shen_class = shen_column.wide ? ' class="shen_admin-table__title"' : '';
        return '<td' + shen_class + ' title="' + shen_text + '">' + shen_text + '</td>';
      }).join('');

      return '<tr data-id="' + shen_id + '" style="animation-delay:' + (shen_rowIndex * 38) + 'ms;">' + shen_cells +
        '<td><div class="shen_admin-table__actions">' +
        '<button class="shen_admin-link" data-action="detail" data-id="' + shen_id + '">详情</button>' +
        '<button class="shen_admin-link" data-action="edit" data-id="' + shen_id + '">编辑</button>' +
        '<button class="shen_admin-link shen_admin-link--danger" data-action="delete" data-id="' + shen_id + '">删除</button>' +
        '</div></td></tr>';
    }).join('');
  }

  /**
   * 渲染分页按钮
   */
  function shen_renderPager() {
    shen_pagerInfo.textContent = '共 ' + shen_state.total + ' 条，第 ' + shen_state.page + ' / ' + shen_state.pages + ' 页';
    var shen_buttons = [];
    shen_buttons.push('<button class="shen_admin-pager__btn" data-page="' + (shen_state.page - 1) + '"' + (shen_state.page <= 1 ? ' disabled' : '') + '>上一页</button>');

    var shen_start = Math.max(1, shen_state.page - 2);
    var shen_end = Math.min(shen_state.pages, shen_start + 4);
    shen_start = Math.max(1, shen_end - 4);
    for (var shen_index = shen_start; shen_index <= shen_end; shen_index += 1) {
      shen_buttons.push('<button class="shen_admin-pager__btn' + (shen_index === shen_state.page ? ' is-active' : '') + '" data-page="' + shen_index + '">' + shen_index + '</button>');
    }

    shen_buttons.push('<button class="shen_admin-pager__btn" data-page="' + (shen_state.page + 1) + '"' + (shen_state.page >= shen_state.pages ? ' disabled' : '') + '>下一页</button>');
    shen_pagerPages.innerHTML = shen_buttons.join('');
  }

  /**
   * 加载列表
   */
  async function shen_loadList() {
    shen_renderSkeleton();
    try {
      var shen_query = '?keyword=' + encodeURIComponent(shen_state.keyword) +
        '&page=' + shen_state.page + '&pageSize=' + shen_state.pageSize;
      var shen_result = await ShenAdmin.request('/' + shen_entity + shen_query);
      if (shen_result.code !== 0) {
        throw new Error(shen_result.msg);
      }
      var shen_data = shen_result.data;
      shen_state.total = shen_data.shen_total;
      shen_state.page = shen_data.shen_page;
      shen_state.pages = shen_data.shen_pages;
      console.log('【' + shen_config.label + '管理】列表数据：', shen_data.shen_list);
      shen_renderTable(shen_data.shen_list);
      shen_renderPager();
    } catch (shen_error) {
      console.error('【' + shen_config.label + '管理】列表加载失败：', shen_error);
      ShenAdmin.toast(shen_error.message, true);
    }
  }

  /**
   * 生成表单字段 HTML
   */
  function shen_buildForm(shen_row) {
    var shen_isEdit = !!shen_row;
    shen_formFields.innerHTML = shen_config.fields.map(function (shen_field) {
      if (shen_field.createOnly && shen_isEdit) {
        return '';
      }
      var shen_required = shen_field.required || (shen_field.createRequired && !shen_isEdit);
      var shen_value = shen_isEdit && shen_row[shen_field.key] !== null && shen_row[shen_field.key] !== undefined
        ? String(shen_row[shen_field.key]) : '';

      if (shen_field.type === 'datetime-local') {
        shen_value = shen_value ? shen_value.replace(' ', 'T').slice(0, 16) : '';
      }
      if (shen_field.type === 'date') {
        shen_value = shen_value ? shen_value.slice(0, 10) : '';
      }
      if (shen_entity === 'users' && shen_field.key === 'shen_password') {
        shen_value = '';
      }

      var shen_input = shen_field.type === 'textarea'
        ? '<textarea class="shen_admin-field__textarea" id="shen_field_' + shen_field.key + '">' + ShenAdmin.escape(shen_value) + '</textarea>'
        : '<input class="shen_admin-field__input" id="shen_field_' + shen_field.key + '" type="' + (shen_field.type === 'datetime-local' || shen_field.type === 'date' || shen_field.type === 'number' || shen_field.type === 'password' ? shen_field.type : 'text') + '" value="' + ShenAdmin.escape(shen_value) + '" placeholder="' + ShenAdmin.escape(shen_field.placeholder || '') + '" />';

      return '<div class="shen_admin-field">' +
        '<label class="shen_admin-field__label" for="shen_field_' + shen_field.key + '">' + ShenAdmin.escape(shen_field.label) +
        (shen_required ? '<span class="shen_admin-field__required">*</span>' : '') + '</label>' +
        shen_input +
        (shen_field.hint ? '<p class="shen_admin-field__hint">' + ShenAdmin.escape(shen_field.hint) + '</p>' : '') +
        '</div>';
    }).join('');

    // 字段依次入场
    Array.prototype.forEach.call(shen_formFields.children, function (shen_child, shen_index) {
      shen_child.style.animationDelay = (shen_index * 34) + 'ms';
    });
  }

  /**
   * 打开新增 / 编辑弹窗
   */
  async function shen_openForm(shen_id) {
    shen_editingId = shen_id || null;
    shen_formTitle.textContent = shen_id ? '编辑' + shen_config.label : '新增' + shen_config.label;

    var shen_row = null;
    if (shen_id) {
      var shen_result = await ShenAdmin.request('/' + shen_entity + '/' + shen_id);
      if (shen_result.code !== 0) {
        ShenAdmin.toast(shen_result.msg, true);
        return;
      }
      shen_row = shen_result.data.shen_item;
    }
    shen_buildForm(shen_row);

    // 默认时间
    if (!shen_id) {
      var shen_now = new Date();
      var shen_local = new Date(shen_now.getTime() - shen_now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
      var shen_timeField = document.getElementById('shen_field_shen_news_publish_time');
      if (shen_timeField) {
        shen_timeField.value = shen_local;
      }
      var shen_dateField = document.getElementById('shen_field_shen_gallery_publish_date');
      if (shen_dateField) {
        shen_dateField.value = shen_local.slice(0, 10);
      }
    }

    shen_formModal.classList.add('is-show');
  }

  /**
   * 保存（新增或修改）
   */
  async function shen_saveForm() {
    var shen_payload = {};
    for (var shen_index = 0; shen_index < shen_config.fields.length; shen_index += 1) {
      var shen_field = shen_config.fields[shen_index];
      var shen_input = document.getElementById('shen_field_' + shen_field.key);
      if (!shen_input) {
        continue;
      }
      var shen_value = shen_input.value.trim();

      if ((shen_field.required || (shen_field.createRequired && !shen_editingId)) && !shen_value) {
        ShenAdmin.toast('请填写：' + shen_field.label, true);
        shen_input.focus();
        return;
      }
      if (shen_entity === 'users' && shen_field.key === 'shen_password' && !shen_value) {
        continue;
      }
      if (shen_field.type === 'number') {
        shen_value = Number(shen_value || 0);
      }
      shen_payload[shen_field.key] = shen_value;
    }

    // 日期格式补充秒，便于数据库写入
    if (shen_payload.shen_news_publish_time && shen_payload.shen_news_publish_time.length === 16) {
      shen_payload.shen_news_publish_time = shen_payload.shen_news_publish_time.replace('T', ' ') + ':00';
    }

    try {
      var shen_saveBtn = document.getElementById('shen_form_save');
      shen_saveBtn.classList.add('is-loading');
      shen_saveBtn.disabled = true;

      var shen_result = shen_editingId
        ? await ShenAdmin.request('/' + shen_entity + '/' + shen_editingId, { method: 'PUT', body: shen_payload })
        : await ShenAdmin.request('/' + shen_entity, { method: 'POST', body: shen_payload });

      if (shen_result.code !== 0) {
        throw new Error(shen_result.msg);
      }
      console.log('【' + shen_config.label + '管理】保存成功：', shen_payload);
      shen_closeModal(shen_formModal);
      ShenAdmin.toast(shen_result.msg);
      await shen_loadList();

      // 新增时高亮第一条记录，形成“落到表格”的视觉反馈
      if (!shen_editingId) {
        var shen_firstRow = shen_tableBody.querySelector('tr');
        if (shen_firstRow) {
          shen_firstRow.classList.add('is-new');
          shen_firstRow.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      }
    } catch (shen_error) {
      console.error('【' + shen_config.label + '管理】保存失败：', shen_error);
      ShenAdmin.toast(shen_error.message, true);
    } finally {
      var shen_saveButton = document.getElementById('shen_form_save');
      shen_saveButton.classList.remove('is-loading');
      shen_saveButton.disabled = false;
    }
  }

  /**
   * 打开详情
   */
  async function shen_openDetail(shen_id) {
    try {
      var shen_result = await ShenAdmin.request('/' + shen_entity + '/' + shen_id);
      if (shen_result.code !== 0) {
        throw new Error(shen_result.msg);
      }
      var shen_item = shen_result.data.shen_item;
      console.log('【' + shen_config.label + '管理】详情：', shen_item);

      var shen_rows = Object.keys(shen_item).filter(function (shen_key) {
        return shen_key !== 'shen_password';
      }).map(function (shen_key, shen_rowIndex) {
        var shen_value = shen_item[shen_key];
        if (shen_key === 'shen_created_at' || shen_key === 'shen_news_publish_time') {
          shen_value = ShenAdmin.formatDate(shen_value);
        }
        return '<div class="shen_admin-detail-row" style="animation-delay:' + (shen_rowIndex * 26) + 'ms;">' +
          '<span class="shen_admin-detail-row__label">' + ShenAdmin.escape(shen_key) + '</span>' +
          '<span class="shen_admin-detail-row__value">' + ShenAdmin.escape(shen_value) + '</span>' +
          '</div>';
      }).join('');

      shen_detailBody.innerHTML = shen_rows;
      shen_detailModal.classList.add('is-show');
    } catch (shen_error) {
      console.error('【' + shen_config.label + '管理】详情加载失败：', shen_error);
      ShenAdmin.toast(shen_error.message, true);
    }
  }

  /**
   * 删除
   */
  async function shen_deleteRow(shen_id, shen_row) {
    var shen_titleText = '这条记录';
    if (shen_row && shen_row[shen_config.titleKey]) {
      shen_titleText = String(shen_row[shen_config.titleKey]);
    }
    var shen_isConfirmed = await ShenAdmin.confirm({
      title: '确认删除这条' + shen_config.label + '？',
      message: '即将删除：<strong>' + ShenAdmin.escape(shen_titleText) + '</strong><br />删除后数据不可恢复，请谨慎操作。',
      confirmText: '删除',
      danger: true
    });
    if (!shen_isConfirmed) {
      return;
    }

    // 行移除动画
    var shen_tr = shen_tableBody.querySelector('tr[data-id="' + shen_id + '"]');
    if (shen_tr) {
      shen_tr.classList.add('is-removing');
    }

    try {
      var shen_result = await ShenAdmin.request('/' + shen_entity + '/' + shen_id, { method: 'DELETE' });
      if (shen_result.code !== 0) {
        throw new Error(shen_result.msg);
      }
      ShenAdmin.toast('已删除：' + shen_titleText);
      await new Promise(function (shen_resolve) {
        setTimeout(shen_resolve, 300);
      });
      if (shen_state.page > 1 && shen_state.total - 1 <= (shen_state.page - 1) * shen_state.pageSize) {
        shen_state.page -= 1;
      }
      await shen_loadList();
    } catch (shen_error) {
      console.error('【' + shen_config.label + '管理】删除失败：', shen_error);
      ShenAdmin.toast(shen_error.message, true);
      await shen_loadList();
    }
  }

  // ============ 事件绑定 ============

  shen_tableBody.addEventListener('click', function (shen_event) {
    var shen_button = shen_event.target.closest('button[data-action]');
    if (!shen_button) {
      return;
    }
    var shen_id = shen_button.getAttribute('data-id');
    var shen_action = shen_button.getAttribute('data-action');
    if (shen_action === 'detail') {
      shen_openDetail(shen_id);
    } else if (shen_action === 'edit') {
      shen_openForm(shen_id);
    } else if (shen_action === 'delete') {
      var shen_tr = shen_button.closest('tr');
      var shen_rowData = null;
      if (shen_tr) {
        shen_rowData = {};
        var shen_cells = shen_tr.querySelectorAll('td');
        shen_config.columns.forEach(function (shen_column, shen_index) {
          shen_rowData[shen_column.key] = shen_cells[shen_index] ? shen_cells[shen_index].textContent : '';
        });
      }
      shen_deleteRow(shen_id, shen_rowData);
    }
  });

  shen_pagerPages.addEventListener('click', function (shen_event) {
    var shen_button = shen_event.target.closest('button[data-page]');
    if (!shen_button || shen_button.disabled) {
      return;
    }
    var shen_page = parseInt(shen_button.getAttribute('data-page'), 10);
    if (shen_page < 1 || shen_page > shen_state.pages) {
      return;
    }
    shen_state.page = shen_page;
    shen_loadList();
  });

  var shen_searchInput = document.getElementById('shen_search_input');
  document.getElementById('shen_search_btn').addEventListener('click', function () {
    shen_state.keyword = shen_searchInput.value.trim();
    shen_state.page = 1;
    shen_loadList();
  });
  shen_searchInput.addEventListener('keydown', function (shen_event) {
    if (shen_event.key === 'Enter') {
      shen_state.keyword = shen_searchInput.value.trim();
      shen_state.page = 1;
      shen_loadList();
    }
  });
  document.getElementById('shen_reset_btn').addEventListener('click', function () {
    shen_searchInput.value = '';
    shen_state.keyword = '';
    shen_state.page = 1;
    shen_loadList();
  });

  document.getElementById('shen_add_btn').addEventListener('click', function () {
    shen_openForm(null);
  });
  document.getElementById('shen_form_save').addEventListener('click', shen_saveForm);
  document.getElementById('shen_form_close').addEventListener('click', function () {
    shen_closeModal(shen_formModal);
  });
  document.getElementById('shen_form_cancel').addEventListener('click', function () {
    shen_closeModal(shen_formModal);
  });
  document.getElementById('shen_detail_close').addEventListener('click', function () {
    shen_closeModal(shen_detailModal);
  });
  document.getElementById('shen_detail_cancel').addEventListener('click', function () {
    shen_closeModal(shen_detailModal);
  });
  [shen_formModal, shen_detailModal].forEach(function (shen_modal) {
    shen_modal.addEventListener('click', function (shen_event) {
      if (shen_event.target === shen_modal) {
        shen_closeModal(shen_modal);
      }
    });
  });
  document.addEventListener('keydown', function (shen_event) {
    if (shen_event.key === 'Escape') {
      shen_closeModal(shen_formModal);
      shen_closeModal(shen_detailModal);
    }
  });
  document.getElementById('shen_admin_logout').addEventListener('click', ShenAdmin.logout);

  // ============ 初始化 ============
  (async function shen_init() {
    var shen_user = await ShenAdmin.ensureLogin();
    if (!shen_user) {
      return;
    }
    document.getElementById('shen_admin_user').textContent = shen_user.shen_nickname || shen_user.shen_username;
    document.getElementById('shen_admin_loading').style.display = 'none';
    shen_renderHead();
    await shen_loadList();
  })();
})();
