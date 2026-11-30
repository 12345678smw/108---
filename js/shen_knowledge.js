/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-12 | 大模型：DeepSeek-V4-Flash
 *
 * 知识库页面逻辑：文件上传、文档列表管理、基于知识库的问答
 * 接口：POST /api/shen_kb/upload、GET /api/shen_kb/documents、DELETE /api/shen_kb/documents/:id、POST /api/shen_kb/ask
 */
(function () {
  var shen_apiBase = window.location.origin + '/api/shen_kb';
  var shen_uploadUrl = shen_apiBase + '/upload';
  var shen_documentsUrl = shen_apiBase + '/documents';
  var shen_askUrl = shen_apiBase + '/ask';

  // 允许的文件类型与大小上限（与后端保持一致）
  var shen_allowedExt = ['docx', 'doc', 'pptx', 'ppt', 'pdf', 'txt', 'md'];
  var shen_maxSize = 10 * 1024 * 1024;

  var shen_dropzone = document.getElementById('shen_kb_dropzone');
  var shen_fileInput = document.getElementById('shen_kb_file_input');
  var shen_fileNameBox = document.getElementById('shen_kb_file_name');
  var shen_uploadBtn = document.getElementById('shen_kb_upload_btn');
  var shen_uploadStatus = document.getElementById('shen_kb_upload_status');
  var shen_docBody = document.getElementById('shen_kb_doc_body');
  var shen_docTotal = document.getElementById('shen_kb_doc_total');
  var shen_readyTotal = document.getElementById('shen_kb_ready_total');
  var shen_chunkTotal = document.getElementById('shen_kb_chunk_total');
  var shen_chatList = document.getElementById('shen_kb_chat_list');
  var shen_examplesBox = document.getElementById('shen_kb_examples');
  var shen_questionBox = document.getElementById('shen_kb_question');
  var shen_askBtn = document.getElementById('shen_kb_ask_btn');
  var shen_clearBtn = document.getElementById('shen_kb_clear');
  var shen_tipBox = document.getElementById('shen_kb_tip');

  var shen_selectedFile = null;
  var shen_pending = false;

  // 接口地址在页面上同步展示真实地址
  document.getElementById('shen_kb_api_upload').textContent = shen_uploadUrl;
  document.getElementById('shen_kb_api_upload').href = shen_uploadUrl;
  document.getElementById('shen_kb_api_documents').textContent = shen_documentsUrl;
  document.getElementById('shen_kb_api_documents').href = shen_documentsUrl;
  document.getElementById('shen_kb_api_ask').textContent = shen_askUrl;
  document.getElementById('shen_kb_api_ask').href = shen_askUrl;

  /**
   * 转义 HTML 特殊字符
   * @param {*} shen_value 原始值
   * @returns {string} 转义后的字符串
   */
  function shen_escapeHtml(shen_value) {
    return String(shen_value === null || shen_value === undefined ? '' : shen_value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * 格式化文件大小
   * @param {number} shen_bytes 字节数
   * @returns {string} 展示文本
   */
  function shen_formatSize(shen_bytes) {
    var shen_size = Number(shen_bytes) || 0;
    if (shen_size >= 1024 * 1024) {
      return (shen_size / (1024 * 1024)).toFixed(2) + ' MB';
    }
    if (shen_size >= 1024) {
      return (shen_size / 1024).toFixed(1) + ' KB';
    }
    return shen_size + ' B';
  }

  /**
   * 格式化时间为 yyyy-MM-dd HH:mm
   * @param {string} shen_value 时间字符串
   * @returns {string} 展示文本
   */
  function shen_formatTime(shen_value) {
    if (!shen_value) {
      return '--';
    }
    var shen_date = new Date(shen_value);
    if (isNaN(shen_date.getTime())) {
      return String(shen_value);
    }
    var shen_pad = function (shen_num) {
      return shen_num < 10 ? '0' + shen_num : String(shen_num);
    };
    return shen_date.getFullYear() + '-' + shen_pad(shen_date.getMonth() + 1) + '-' + shen_pad(shen_date.getDate()) +
      ' ' + shen_pad(shen_date.getHours()) + ':' + shen_pad(shen_date.getMinutes());
  }

  /**
   * 显示上传结果提示
   * @param {boolean} shen_isSuccess 是否成功
   * @param {string} shen_message 提示文案
   */
  function shen_showUploadStatus(shen_isSuccess, shen_message) {
    shen_uploadStatus.className = 'shen_status is-show ' + (shen_isSuccess ? 'is-success' : 'is-error');
    shen_uploadStatus.textContent = shen_message;
  }

  /**
   * 校验并记录待上传文件
   * @param {File} shen_file 文件对象
   */
  function shen_selectFile(shen_file) {
    if (!shen_file) {
      return;
    }
    var shen_ext = (shen_file.name.split('.').pop() || '').toLowerCase();

    if (shen_allowedExt.indexOf(shen_ext) === -1) {
      shen_showUploadStatus(false, '不支持的文件类型 .' + shen_ext + '，仅支持 ' + shen_allowedExt.join(' / '));
      return;
    }
    if (shen_file.size > shen_maxSize) {
      shen_showUploadStatus(false, '文件超过 10MB 限制，请压缩或拆分后上传');
      return;
    }

    shen_selectedFile = shen_file;
    shen_fileNameBox.textContent = shen_file.name + '（' + shen_formatSize(shen_file.size) + '）';
    shen_uploadBtn.disabled = false;
    shen_uploadStatus.className = 'shen_status';
    shen_uploadStatus.textContent = '';
  }

  /**
   * 上传文件到知识库
   */
  function shen_uploadFile() {
    if (!shen_selectedFile) {
      shen_showUploadStatus(false, '请先选择要上传的文件');
      return;
    }

    var shen_formData = new FormData();
    shen_formData.append('shen_file', shen_selectedFile);

    shen_uploadBtn.disabled = true;
    shen_uploadBtn.textContent = '解析中...';
    shen_showUploadStatus(true, '正在上传并解析文件，请稍候...');

    console.log('【知识库上传】请求地址：', shen_uploadUrl);
    console.log('【知识库上传】上传文件：', shen_selectedFile.name, shen_selectedFile.size + ' 字节');

    fetch(shen_uploadUrl, {
      method: 'POST',
      body: shen_formData
    })
      .then(function (shen_response) {
        return shen_response.json();
      })
      .then(function (shen_result) {
        // 服务器返回的数据输出到浏览器控制台
        console.log('【知识库上传】接口返回：', shen_result);

        if (shen_result.code === 0) {
          shen_showUploadStatus(true, shen_result.msg);
          shen_selectedFile = null;
          shen_fileInput.value = '';
          shen_fileNameBox.textContent = '尚未选择文件';
          shen_loadDocuments();
        } else {
          shen_showUploadStatus(false, shen_result.msg);
        }
      })
      .catch(function (shen_error) {
        console.error('【知识库上传】请求异常：', shen_error);
        shen_showUploadStatus(false, '上传失败：无法访问后端接口，请确认服务已在 8108 端口启动');
      })
      .finally(function () {
        shen_uploadBtn.disabled = !shen_selectedFile;
        shen_uploadBtn.textContent = '上传并解析';
      });
  }

  /**
   * 渲染文档列表
   * @param {Array} shen_list 文档数组
   */
  function shen_renderDocuments(shen_list) {
    if (!shen_list || shen_list.length === 0) {
      shen_docBody.innerHTML = '<tr><td colspan="7" class="shen_kb_table__empty">知识库暂无文档，请先上传文件</td></tr>';
      return;
    }

    var shen_statusText = {
      ready: '可用',
      archived: '已归档',
      failed: '解析失败'
    };

    var shen_html = '';
    shen_list.forEach(function (shen_item) {
      var shen_badgeClass = 'shen_kb_badge--' + (shen_statusText[shen_item.shen_doc_status] ? shen_item.shen_doc_status : 'archived');
      var shen_deleteBtn = shen_item.shen_doc_status === 'archived'
        ? '<button class="shen_kb_delete" type="button" data-id="' + shen_item.shen_doc_id + '" data-name="' + shen_escapeHtml(shen_item.shen_doc_name) + '">删除</button>'
        : '<button class="shen_kb_delete" type="button" data-id="' + shen_item.shen_doc_id + '" data-name="' + shen_escapeHtml(shen_item.shen_doc_name) + '">删除</button>';

      shen_html +=
        '<tr>' +
          '<td class="shen_kb_table__name">' + shen_escapeHtml(shen_item.shen_doc_name) + '</td>' +
          '<td>' + shen_escapeHtml(shen_item.shen_doc_type) + '</td>' +
          '<td>' + shen_formatSize(shen_item.shen_doc_size) + '</td>' +
          '<td>' + shen_escapeHtml(shen_item.shen_doc_chunk_count) + '</td>' +
          '<td><span class="shen_kb_badge ' + shen_badgeClass + '">' +
            shen_escapeHtml(shen_statusText[shen_item.shen_doc_status] || shen_item.shen_doc_status) +
          '</span></td>' +
          '<td>' + shen_formatTime(shen_item.shen_doc_create_time) + '</td>' +
          '<td>' + shen_deleteBtn + '</td>' +
        '</tr>';
    });

    shen_docBody.innerHTML = shen_html;
  }

  /**
   * 加载知识库文档列表
   */
  function shen_loadDocuments() {
    fetch(shen_documentsUrl)
      .then(function (shen_response) {
        return shen_response.json();
      })
      .then(function (shen_result) {
        // 服务器返回的数据输出到浏览器控制台
        console.log('【知识库列表】接口返回：', shen_result);

        if (shen_result.code !== 0) {
          shen_docBody.innerHTML = '<tr><td colspan="7" class="shen_kb_table__empty">加载失败：' +
            shen_escapeHtml(shen_result.msg) + '</td></tr>';
          return;
        }

        var shen_data = shen_result.data || {};
        shen_docTotal.textContent = shen_data.shen_total || 0;
        shen_readyTotal.textContent = shen_data.shen_ready_total || 0;
        shen_chunkTotal.textContent = shen_data.shen_chunk_total || 0;
        shen_renderDocuments(shen_data.shen_list);
      })
      .catch(function (shen_error) {
        console.error('【知识库列表】请求异常：', shen_error);
        shen_docBody.innerHTML = '<tr><td colspan="7" class="shen_kb_table__empty">请求异常：无法访问后端接口</td></tr>';
      });
  }

  /**
   * 删除指定文档
   * @param {number} shen_docId 文档 ID
   * @param {string} shen_docName 文档名称
   */
  function shen_deleteDocument(shen_docId, shen_docName) {
    if (!window.confirm('确定删除文档《' + shen_docName + '》吗？删除后对应知识片段将一并移除。')) {
      return;
    }

    var shen_deleteUrl = shen_documentsUrl + '/' + shen_docId;
    console.log('【知识库删除】请求地址：', shen_deleteUrl);

    fetch(shen_deleteUrl, { method: 'DELETE' })
      .then(function (shen_response) {
        return shen_response.json();
      })
      .then(function (shen_result) {
        console.log('【知识库删除】接口返回：', shen_result);
        if (shen_result.code === 0) {
          shen_showUploadStatus(true, shen_result.msg);
          shen_loadDocuments();
        } else {
          shen_showUploadStatus(false, shen_result.msg);
        }
      })
      .catch(function (shen_error) {
        console.error('【知识库删除】请求异常：', shen_error);
        shen_showUploadStatus(false, '删除失败：无法访问后端接口');
      });
  }

  /**
   * 追加一条普通消息气泡
   * @param {string} shen_role user / assistant
   * @param {string} shen_content 文本
   * @param {boolean} shen_isError 是否错误气泡
   * @returns {HTMLElement} 气泡元素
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
    shen_bubble.textContent = shen_content;

    shen_row.appendChild(shen_avatar);
    shen_row.appendChild(shen_bubble);
    shen_chatList.appendChild(shen_row);
    shen_scrollToBottom();
    return shen_bubble;
  }

  /**
   * 渲染带引用来源的 AI 回答
   * @param {string} shen_answer 回答内容
   * @param {Array} shen_references 引用片段
   */
  function shen_appendAnswer(shen_answer, shen_references) {
    var shen_row = document.createElement('div');
    shen_row.className = 'shen_chat-row shen_chat-row--ai';

    var shen_avatar = document.createElement('div');
    shen_avatar.className = 'shen_chat-avatar';
    shen_avatar.textContent = 'AI';

    var shen_wrap = document.createElement('div');
    shen_wrap.className = 'shen_kb_answer';

    var shen_bubble = document.createElement('div');
    shen_bubble.className = 'shen_chat-bubble shen_chat-bubble--ai';
    shen_bubble.textContent = shen_answer;
    shen_wrap.appendChild(shen_bubble);

    if (shen_references && shen_references.length > 0) {
      var shen_refs = document.createElement('div');
      shen_refs.className = 'shen_kb_refs';

      var shen_refsTitle = document.createElement('p');
      shen_refsTitle.className = 'shen_kb_refs__title';
      shen_refsTitle.textContent = '引用来源（' + shen_references.length + ' 条）';
      shen_refs.appendChild(shen_refsTitle);

      shen_references.forEach(function (shen_item, shen_index) {
        var shen_refItem = document.createElement('div');
        shen_refItem.className = 'shen_kb_refs__item';

        var shen_refHead = document.createElement('div');
        shen_refHead.className = 'shen_kb_refs__head';
        shen_refHead.innerHTML =
          '<span>资料 ' + (shen_index + 1) + '：《' + shen_escapeHtml(shen_item.shen_doc_name) + '》第 ' +
          shen_escapeHtml(shen_item.shen_chunk_index) + ' 段</span>' +
          '<span class="shen_kb_refs__score">相似度 ' + (Number(shen_item.shen_score) * 100).toFixed(1) + '%</span>';

        var shen_refDetail = document.createElement('details');
        var shen_refSummary = document.createElement('summary');
        shen_refSummary.textContent = '展开片段原文';
        var shen_refContent = document.createElement('p');
        shen_refContent.className = 'shen_kb_refs__content';
        shen_refContent.textContent = shen_item.shen_content;

        shen_refDetail.appendChild(shen_refSummary);
        shen_refDetail.appendChild(shen_refContent);
        shen_refItem.appendChild(shen_refHead);
        shen_refItem.appendChild(shen_refDetail);
        shen_refs.appendChild(shen_refItem);
      });

      shen_wrap.appendChild(shen_refs);
    }

    shen_row.appendChild(shen_avatar);
    shen_row.appendChild(shen_wrap);
    shen_chatList.appendChild(shen_row);
    shen_scrollToBottom();
  }

  /**
   * 显示“正在思考”的占位气泡
   * @returns {HTMLElement} 占位行元素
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
    shen_chatList.appendChild(shen_row);
    shen_scrollToBottom();
    return shen_row;
  }

  /**
   * 滚动到问答区底部
   */
  function shen_scrollToBottom() {
    shen_chatList.scrollTop = shen_chatList.scrollHeight;
  }

  /**
   * 设置底部提示
   * @param {string} shen_text 内容
   * @param {boolean} shen_isError 是否错误
   */
  function shen_setTip(shen_text, shen_isError) {
    shen_tipBox.textContent = shen_text;
    shen_tipBox.style.color = shen_isError ? 'var(--shen_color_error)' : '#8290a3';
  }

  /**
   * 提交知识库提问
   */
  function shen_askQuestion() {
    if (shen_pending) {
      return;
    }

    var shen_question = shen_questionBox.value.trim();
    if (!shen_question) {
      shen_setTip('请输入问题内容后再提问。', true);
      shen_questionBox.focus();
      return;
    }

    shen_appendMessage('user', shen_question, false);
    shen_questionBox.value = '';
    shen_questionBox.style.height = 'auto';

    shen_pending = true;
    shen_askBtn.disabled = true;
    shen_askBtn.textContent = '检索中';
    shen_setTip('正在检索知识库并生成回答...', false);

    var shen_loadingRow = shen_showLoading();
    var shen_requestBody = { shen_question: shen_question };

    console.log('【知识库问答】请求地址：', shen_askUrl);
    console.log('【知识库问答】发送给大模型的数据：', shen_requestBody);

    fetch(shen_askUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(shen_requestBody)
    })
      .then(function (shen_response) {
        return shen_response.json();
      })
      .then(function (shen_result) {
        // 服务器返回的数据输出到浏览器控制台
        console.log('【知识库问答】大模型返回的数据：', shen_result);

        if (shen_loadingRow.parentNode) {
          shen_loadingRow.parentNode.removeChild(shen_loadingRow);
        }

        if (shen_result.code !== 0) {
          shen_appendMessage('assistant', '回答失败：' + shen_result.msg, true);
          shen_setTip('本次问答失败，请检查知识库文档或稍后重试。', true);
          return;
        }

        var shen_data = shen_result.data || {};
        shen_appendAnswer(shen_data.shen_answer, shen_data.shen_references);
        shen_setTip('答案仅依据知识库中的科技文档生成，请结合引用来源核对内容。', false);
      })
      .catch(function (shen_error) {
        console.error('【知识库问答】请求异常：', shen_error);
        if (shen_loadingRow.parentNode) {
          shen_loadingRow.parentNode.removeChild(shen_loadingRow);
        }
        shen_appendMessage('assistant', '请求异常：无法访问后端接口，请确认服务已在 8108 端口启动', true);
        shen_setTip('网络请求异常，请稍后重试。', true);
      })
      .finally(function () {
        shen_pending = false;
        shen_askBtn.disabled = false;
        shen_askBtn.textContent = '提问';
        shen_questionBox.focus();
      });
  }

  // 选择文件
  shen_fileInput.addEventListener('change', function () {
    shen_selectFile(shen_fileInput.files && shen_fileInput.files[0]);
  });

  // 拖拽上传
  shen_dropzone.addEventListener('dragover', function (shen_event) {
    shen_event.preventDefault();
    shen_dropzone.classList.add('is-dragover');
  });

  shen_dropzone.addEventListener('dragleave', function () {
    shen_dropzone.classList.remove('is-dragover');
  });

  shen_dropzone.addEventListener('drop', function (shen_event) {
    shen_event.preventDefault();
    shen_dropzone.classList.remove('is-dragover');
    var shen_file = shen_event.dataTransfer && shen_event.dataTransfer.files && shen_event.dataTransfer.files[0];
    shen_selectFile(shen_file);
  });

  // 上传按钮
  shen_uploadBtn.addEventListener('click', shen_uploadFile);

  // 文档删除（事件委托）
  shen_docBody.addEventListener('click', function (shen_event) {
    var shen_target = shen_event.target;
    if (shen_target && shen_target.classList.contains('shen_kb_delete')) {
      shen_deleteDocument(shen_target.getAttribute('data-id'), shen_target.getAttribute('data-name'));
    }
  });

  // 提问按钮
  shen_askBtn.addEventListener('click', shen_askQuestion);

  // 示例问题：点击后自动填入并提问
  shen_examplesBox.addEventListener('click', function (shen_event) {
    var shen_target = shen_event.target;
    if (!shen_target.classList.contains('shen_kb_example') || shen_pending) {
      return;
    }
    shen_questionBox.value = shen_target.textContent.trim();
    shen_askQuestion();
  });

  // 回车提问，Shift + Enter 换行
  shen_questionBox.addEventListener('keydown', function (shen_event) {
    if (shen_event.key === 'Enter' && !shen_event.shiftKey) {
      shen_event.preventDefault();
      shen_askQuestion();
    }
  });

  // 输入框高度自适应
  shen_questionBox.addEventListener('input', function () {
    shen_questionBox.style.height = 'auto';
    shen_questionBox.style.height = Math.min(shen_questionBox.scrollHeight, 130) + 'px';
  });

  // 清空问答
  shen_clearBtn.addEventListener('click', function () {
    if (shen_pending) {
      return;
    }
    shen_chatList.innerHTML =
      '<div class="shen_chat-row shen_chat-row--ai">' +
        '<div class="shen_chat-avatar">AI</div>' +
        '<div class="shen_chat-bubble shen_chat-bubble--ai">问答已清空，你可以继续基于知识库提问。</div>' +
      '</div>';
    shen_setTip('答案仅依据知识库中的科技文档生成，请结合引用来源核对内容。', false);
    shen_questionBox.focus();
  });

  // 初始化：加载文档列表
  shen_loadDocuments();
})();
