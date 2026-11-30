/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-16 | 大模型：DeepSeek-V4.1-Flash
 *
 * 科技资讯评论情感分析页面逻辑
 * 流程：选择 Excel -> 上传后端 -> 大模型逐条分类 -> 渲染饼状图 / 精选评论 / 明细表
 */
(function () {
  var shen_apiUrl = window.location.origin + '/api/shen_review/analyze';

  // 情感对应的展示颜色（好评绿 / 中评金 / 差评红）
  var shen_colors = {
    '好评': '#2f7d5d',
    '中评': '#c9a227',
    '差评': '#c0392b'
  };

  // 情感对应的样式类名
  var shen_badgeClass = {
    '好评': 'shen_review-badge--good',
    '中评': 'shen_review-badge--mid',
    '差评': 'shen_review-badge--bad'
  };

  var shen_dropzone = document.getElementById('shen_review_dropzone');
  var shen_fileInput = document.getElementById('shen_review_file');
  var shen_fileNameBox = document.getElementById('shen_review_file_name');
  var shen_analyzeBtn = document.getElementById('shen_review_btn');
  var shen_statusBox = document.getElementById('shen_review_status');
  var shen_resultBox = document.getElementById('shen_review_result');
  var shen_canvas = document.getElementById('shen_review_canvas');
  var shen_legendBox = document.getElementById('shen_review_legend');
  var shen_featuredBox = document.getElementById('shen_review_featured');
  var shen_tbody = document.getElementById('shen_review_tbody');

  var shen_selectedFile = null;
  var shen_analyzing = false;

  // 页面展示真实接口地址
  var shen_apiLink = document.getElementById('shen_review_api');
  shen_apiLink.textContent = shen_apiUrl;
  shen_apiLink.href = shen_apiUrl;

  /**
   * 转义 HTML 特殊字符
   * @param {*} shen_value 原始值
   * @returns {string} 转义结果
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
   * 生成评分星级文本
   * @param {number} shen_rating 评分
   * @returns {string} 星级文本
   */
  function shen_formatRating(shen_rating) {
    var shen_value = Number(shen_rating);
    if (!shen_value || shen_value < 1 || shen_value > 5) {
      return '--';
    }
    return '★'.repeat(shen_value) + '☆'.repeat(5 - shen_value);
  }

  /**
   * 显示状态提示
   * @param {boolean} shen_isSuccess 是否成功
   * @param {string} shen_message 提示文案
   */
  function shen_showStatus(shen_isSuccess, shen_message) {
    if (!shen_message) {
      shen_statusBox.className = 'shen_status';
      shen_statusBox.textContent = '';
      return;
    }
    shen_statusBox.className = 'shen_status is-show ' + (shen_isSuccess ? 'is-success' : 'is-error');
    shen_statusBox.textContent = shen_message;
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

    if (['xlsx', 'xls'].indexOf(shen_ext) === -1) {
      shen_showStatus(false, '仅支持 xlsx / xls 格式的 Excel 文件');
      return;
    }
    if (shen_file.size > 5 * 1024 * 1024) {
      shen_showStatus(false, '文件超过 5MB 限制，请拆分后上传');
      return;
    }

    shen_selectedFile = shen_file;
    shen_fileNameBox.textContent = shen_file.name + '（' + shen_formatSize(shen_file.size) + '）';
    shen_analyzeBtn.disabled = false;
    shen_showStatus(true, '');
  }

  /**
   * 绘制环形饼图
   * @param {Array} shen_distribution 情感分布
   * @param {number} shen_total 评论总数
   */
  function shen_drawPie(shen_distribution, shen_total) {
    var shen_ctx = shen_canvas.getContext('2d');
    var shen_size = 320;
    var shen_dpr = window.devicePixelRatio || 1;

    // 按设备像素比缩放，保证高分屏清晰
    shen_canvas.width = shen_size * shen_dpr;
    shen_canvas.height = shen_size * shen_dpr;
    shen_canvas.style.width = shen_size + 'px';
    shen_canvas.style.height = shen_size + 'px';
    shen_ctx.setTransform(shen_dpr, 0, 0, shen_dpr, 0, 0);
    shen_ctx.clearRect(0, 0, shen_size, shen_size);

    var shen_cx = shen_size / 2;
    var shen_cy = shen_size / 2;
    var shen_radius = 132;
    var shen_inner = 78;
    var shen_start = -Math.PI / 2;

    shen_distribution.forEach(function (shen_item) {
      if (!shen_item.shen_count) {
        return;
      }
      var shen_angle = (shen_item.shen_count / shen_total) * Math.PI * 2;

      // 绘制扇形
      shen_ctx.beginPath();
      shen_ctx.moveTo(shen_cx, shen_cy);
      shen_ctx.arc(shen_cx, shen_cy, shen_radius, shen_start, shen_start + shen_angle);
      shen_ctx.closePath();
      shen_ctx.fillStyle = shen_colors[shen_item.shen_sentiment] || '#9aa5b1';
      shen_ctx.fill();
      shen_ctx.strokeStyle = '#ffffff';
      shen_ctx.lineWidth = 3;
      shen_ctx.stroke();

      // 扇形内百分比标签（占比过小则不绘制，避免重叠）
      if (shen_item.shen_percent >= 6) {
        var shen_mid = shen_start + shen_angle / 2;
        var shen_labelX = shen_cx + Math.cos(shen_mid) * shen_radius * 0.7;
        var shen_labelY = shen_cy + Math.sin(shen_mid) * shen_radius * 0.7;
        shen_ctx.fillStyle = '#ffffff';
        shen_ctx.font = 'bold 13px "Microsoft YaHei", "PingFang SC", sans-serif';
        shen_ctx.textAlign = 'center';
        shen_ctx.textBaseline = 'middle';
        shen_ctx.fillText(shen_item.shen_percent + '%', shen_labelX, shen_labelY);
      }

      shen_start += shen_angle;
    });

    // 中心留白圆与总数
    shen_ctx.beginPath();
    shen_ctx.arc(shen_cx, shen_cy, shen_inner, 0, Math.PI * 2);
    shen_ctx.fillStyle = '#ffffff';
    shen_ctx.fill();

    shen_ctx.textAlign = 'center';
    shen_ctx.textBaseline = 'middle';
    shen_ctx.fillStyle = '#0b2545';
    shen_ctx.font = 'bold 30px "Microsoft YaHei", "PingFang SC", sans-serif';
    shen_ctx.fillText(String(shen_total), shen_cx, shen_cy - 12);
    shen_ctx.fillStyle = '#7b8794';
    shen_ctx.font = '13px "Microsoft YaHei", "PingFang SC", sans-serif';
    shen_ctx.fillText('评论总数', shen_cx, shen_cy + 20);
  }

  /**
   * 渲染图例
   * @param {Array} shen_distribution 情感分布
   */
  function shen_renderLegend(shen_distribution) {
    var shen_html = '';
    shen_distribution.forEach(function (shen_item) {
      shen_html +=
        '<div class="shen_review-legend__item">' +
          '<span class="shen_review-legend__dot" style="background:' + (shen_colors[shen_item.shen_sentiment] || '#9aa5b1') + '"></span>' +
          '<span class="shen_review-legend__label">' + shen_escapeHtml(shen_item.shen_sentiment) + '</span>' +
          '<span class="shen_review-legend__value">' + shen_item.shen_count + ' 条</span>' +
          '<span class="shen_review-legend__percent">' + shen_item.shen_percent.toFixed(1) + '%</span>' +
        '</div>';
    });
    shen_legendBox.innerHTML = shen_html;
  }

  /**
   * 渲染精选评论
   * @param {Array} shen_featured 精选评论
   */
  function shen_renderFeatured(shen_featured) {
    if (!shen_featured || shen_featured.length === 0) {
      shen_featuredBox.innerHTML = '<p class="shen_review-hint">暂无精选评论</p>';
      return;
    }

    var shen_html = '';
    shen_featured.forEach(function (shen_item) {
      shen_html +=
        '<div class="shen_review-featured__card">' +
          '<div class="shen_review-featured__head">' +
            '<span class="shen_review-featured__user">' +
              shen_escapeHtml(shen_item.shen_nickname || '匿名用户') +
              '　<span style="color:#c9a227">' + shen_formatRating(shen_item.shen_rating) + '</span>' +
            '</span>' +
            '<span class="shen_review-badge ' + (shen_badgeClass[shen_item.shen_sentiment] || '') + '">' +
              shen_escapeHtml(shen_item.shen_sentiment) +
            '</span>' +
          '</div>' +
          '<p class="shen_review-featured__content">' + shen_escapeHtml(shen_item.shen_content) + '</p>' +
          '<p class="shen_review-featured__reason">判断依据：' + shen_escapeHtml(shen_item.shen_reason) + '</p>' +
        '</div>';
    });
    shen_featuredBox.innerHTML = shen_html;
  }

  /**
   * 渲染全部评论明细表
   * @param {Array} shen_reviews 评论数组
   */
  function shen_renderTable(shen_reviews) {
    var shen_html = '';
    shen_reviews.forEach(function (shen_item) {
      shen_html +=
        '<tr>' +
          '<td>' + shen_escapeHtml(shen_item.shen_index) + '</td>' +
          '<td>' + shen_escapeHtml(shen_item.shen_nickname || '匿名用户') + '</td>' +
          '<td style="white-space:nowrap;color:#c9a227">' + shen_formatRating(shen_item.shen_rating) + '</td>' +
          '<td class="shen_review-table__content">' + shen_escapeHtml(shen_item.shen_content) + '</td>' +
          '<td><span class="shen_review-badge ' + (shen_badgeClass[shen_item.shen_sentiment] || '') + '">' +
            shen_escapeHtml(shen_item.shen_sentiment) + '</span></td>' +
          '<td class="shen_review-table__reason">' + shen_escapeHtml(shen_item.shen_reason) + '</td>' +
        '</tr>';
    });
    shen_tbody.innerHTML = shen_html;
  }

  /**
   * 提交分析请求
   */
  function shen_submit() {
    if (shen_analyzing || !shen_selectedFile) {
      return;
    }

    var shen_formData = new FormData();
    shen_formData.append('shen_file', shen_selectedFile);

    shen_analyzing = true;
    shen_analyzeBtn.disabled = true;
    shen_analyzeBtn.textContent = 'AI 分析中...';
    shen_showStatus(true, '正在上传并调用大模型逐条分析，请稍候...');

    console.log('【科技评论分析】请求地址：', shen_apiUrl);
    console.log('【科技评论分析】发送给大模型的数据：', {
      shen_file_name: shen_selectedFile.name,
      shen_file_size: shen_selectedFile.size,
      shen_note: '后端会解析 Excel 并分批把科技评论发送给大模型'
    });

    fetch(shen_apiUrl, {
      method: 'POST',
      body: shen_formData
    })
      .then(function (shen_response) {
        return shen_response.json();
      })
      .then(function (shen_result) {
        // 大模型返回的数据（经后端整理）输出到浏览器控制台
        console.log('【科技评论分析】大模型返回的数据：', shen_result);

        if (shen_result.code !== 0) {
          shen_showStatus(false, shen_result.msg);
          return;
        }

        var shen_data = shen_result.data || {};
        shen_showStatus(true, shen_result.msg);
        shen_drawPie(shen_data.shen_distribution || [], shen_data.shen_total || 0);
        shen_renderLegend(shen_data.shen_distribution || []);
        shen_renderFeatured(shen_data.shen_featured || []);
        shen_renderTable(shen_data.shen_reviews || []);

        shen_resultBox.hidden = false;
        shen_resultBox.scrollIntoView({ behavior: 'smooth', block: 'start' });
      })
      .catch(function (shen_error) {
        console.error('【科技评论分析】请求异常：', shen_error);
        shen_showStatus(false, '分析失败：无法访问后端接口，请确认服务已在 8108 端口启动');
      })
      .finally(function () {
        shen_analyzing = false;
        shen_analyzeBtn.disabled = !shen_selectedFile;
        shen_analyzeBtn.textContent = '开始分析';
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

  // 开始分析
  shen_analyzeBtn.addEventListener('click', shen_submit);
})();
