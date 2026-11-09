/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
 *
 * 图文列表页逻辑：调用后端接口获取 shen_gallery 数据并渲染图文卡片
 * 接口：GET /api/shen_gallery/list
 */
(function () {
  var shen_apiPath = '/api/shen_gallery/list';
  var shen_apiUrl = window.location.origin + shen_apiPath;

  var shen_apiUrlLink = document.getElementById('shen_api_url');
  var shen_listBox = document.getElementById('shen_gallery_list');
  var shen_totalBox = document.getElementById('shen_gallery_total');
  var shen_stateBox = document.getElementById('shen_gallery_state');

  // 页面展示实际请求的接口地址
  shen_apiUrlLink.textContent = shen_apiUrl;
  shen_apiUrlLink.href = shen_apiUrl;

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
   * 将接口返回的日期格式化为 yyyy-MM-dd
   * @param {string} shen_value 日期字符串
   * @returns {string} 格式化结果
   */
  function shen_formatDate(shen_value) {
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
    return shen_date.getFullYear() + '-' + shen_pad(shen_date.getMonth() + 1) + '-' + shen_pad(shen_date.getDate());
  }

  /**
   * 渲染图文卡片网格
   * @param {Array} shen_list 图文数组
   */
  function shen_renderList(shen_list) {
    if (!shen_list || shen_list.length === 0) {
      shen_listBox.innerHTML = '<div class="shen_tip">暂无图文数据</div>';
      return;
    }

    var shen_html = '';
    shen_list.forEach(function (shen_item) {
      shen_html +=
        '<article class="shen_gallery-card">' +
          '<img class="shen_gallery-card__image" src="' + shen_escapeHtml(shen_item.shen_gallery_image) + '" ' +
               'alt="' + shen_escapeHtml(shen_item.shen_gallery_title) + '" loading="lazy" />' +
          '<div class="shen_gallery-card__body">' +
            '<span class="shen_tag">' + shen_escapeHtml(shen_item.shen_gallery_tag) + '</span>' +
            '<h3 class="shen_gallery-card__title">' + shen_escapeHtml(shen_item.shen_gallery_title) + '</h3>' +
            '<p class="shen_gallery-card__desc">' + shen_escapeHtml(shen_item.shen_gallery_desc) + '</p>' +
            '<div class="shen_gallery-card__meta">' +
              '<span>' + shen_escapeHtml(shen_item.shen_gallery_author) + ' · ' + shen_formatDate(shen_item.shen_gallery_publish_date) + '</span>' +
              '<span>点赞 ' + shen_escapeHtml(shen_item.shen_gallery_likes) + '</span>' +
            '</div>' +
          '</div>' +
        '</article>';
    });

    shen_listBox.innerHTML = shen_html;
  }

  /**
   * 请求图文接口
   */
  function shen_loadGallery() {
    console.log('【图文列表】请求地址：', shen_apiUrl);

    fetch(shen_apiUrl)
      .then(function (shen_response) {
        return shen_response.json();
      })
      .then(function (shen_result) {
        // 服务器返回的数据输出到浏览器控制台
        console.log('【图文列表】接口返回：', shen_result);

        if (shen_result.code !== 0) {
          shen_stateBox.textContent = '加载失败';
          shen_totalBox.textContent = '0';
          shen_listBox.innerHTML = '<div class="shen_tip">数据加载失败：' + shen_escapeHtml(shen_result.msg) + '</div>';
          return;
        }

        var shen_data = shen_result.data || {};
        shen_stateBox.textContent = '加载成功';
        shen_totalBox.textContent = shen_data.shen_total || 0;
        shen_renderList(shen_data.shen_list);
      })
      .catch(function (shen_error) {
        console.error('【图文列表】请求异常：', shen_error);
        shen_stateBox.textContent = '请求异常';
        shen_totalBox.textContent = '0';
        shen_listBox.innerHTML = '<div class="shen_tip">请求异常：无法访问后端接口，请确认后端服务已在 8108 端口启动</div>';
      });
  }

  shen_loadGallery();
})();
