/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-19 | 大模型：DeepSeek-V4.1-Flash
 *
 * 仪表盘脚本：调用统计接口并用原生 Canvas 绘制柱状图 / 环形图 / 折线图 / 横向条形图
 */
(function () {
  var shen_chartData = null;
  var SHEN_COLORS = ['#2f6fb0', '#4f97c9', '#6fb3a0', '#e2a33c', '#c96f5b', '#8a7cc0', '#5b8fb0'];

  /**
   * 初始化画布（适配高分屏）
   * @param {HTMLCanvasElement} shen_canvas 画布
   * @returns {Object} { ctx, width, height }
   */
  function shen_initCanvas(shen_canvas) {
    var shen_dpr = window.devicePixelRatio || 1;
    var shen_width = shen_canvas.clientWidth || 480;
    var shen_height = shen_canvas.clientHeight || 260;
    shen_canvas.width = Math.round(shen_width * shen_dpr);
    shen_canvas.height = Math.round(shen_height * shen_dpr);
    var shen_ctx = shen_canvas.getContext('2d');
    shen_ctx.setTransform(shen_dpr, 0, 0, shen_dpr, 0, 0);
    shen_ctx.clearRect(0, 0, shen_width, shen_height);
    shen_ctx.font = '12px "Microsoft YaHei"';
    return { ctx: shen_ctx, width: shen_width, height: shen_height };
  }

  /**
   * 绘制柱状图
   * @param {HTMLCanvasElement} shen_canvas 画布
   * @param {Array} shen_items [{label, value}]
   */
  function shen_drawBar(shen_canvas, shen_items, shen_progress) {
    var shen_ratioProgress = shen_progress === undefined ? 1 : shen_progress;
    var shen_ui = shen_initCanvas(shen_canvas);
    var shen_ctx = shen_ui.ctx;
    var shen_padding = { top: 18, right: 12, bottom: 34, left: 36 };
    var shen_plotW = shen_ui.width - shen_padding.left - shen_padding.right;
    var shen_plotH = shen_ui.height - shen_padding.top - shen_padding.bottom;
    var shen_max = Math.max(1, Math.max.apply(null, shen_items.map(function (shen_item) {
      return shen_item.value;
    })));

    // 网格与刻度
    shen_ctx.strokeStyle = '#e8eef5';
    shen_ctx.fillStyle = '#8a9cae';
    shen_ctx.lineWidth = 1;
    for (var shen_step = 0; shen_step <= 4; shen_step += 1) {
      var shen_y = shen_padding.top + shen_plotH - (shen_plotH * shen_step) / 4;
      shen_ctx.beginPath();
      shen_ctx.moveTo(shen_padding.left, shen_y);
      shen_ctx.lineTo(shen_padding.left + shen_plotW, shen_y);
      shen_ctx.stroke();
      shen_ctx.fillText(String(Math.round((shen_max * shen_step) / 4)), 6, shen_y + 4);
    }

    var shen_count = shen_items.length || 1;
    var shen_slot = shen_plotW / shen_count;
    var shen_barW = Math.min(46, shen_slot * 0.52);

    shen_items.forEach(function (shen_item, shen_index) {
      var shen_barH = (shen_item.value / shen_max) * shen_plotH * shen_ratioProgress;
      var shen_x = shen_padding.left + shen_slot * shen_index + (shen_slot - shen_barW) / 2;
      var shen_y = shen_padding.top + shen_plotH - shen_barH;

      var shen_gradient = shen_ctx.createLinearGradient(0, shen_y, 0, shen_padding.top + shen_plotH);
      shen_gradient.addColorStop(0, '#4f97c9');
      shen_gradient.addColorStop(1, '#2f6fb0');
      shen_ctx.fillStyle = shen_gradient;
      shen_ctx.beginPath();
      shen_ctx.roundRect(shen_x, shen_y, shen_barW, Math.max(shen_barH, 2), 4);
      shen_ctx.fill();

      shen_ctx.fillStyle = '#1b3a5c';
      shen_ctx.textAlign = 'center';
      shen_ctx.fillText(String(shen_item.value), shen_x + shen_barW / 2, shen_y - 6);
      shen_ctx.fillStyle = '#6b7c8f';
      shen_ctx.fillText(shen_item.label, shen_x + shen_barW / 2, shen_padding.top + shen_plotH + 20);
      shen_ctx.textAlign = 'left';
    });
  }

  /**
   * 绘制环形图
   */
  function shen_drawDonut(shen_canvas, shen_items, shen_progress) {
    var shen_ratioProgress = shen_progress === undefined ? 1 : shen_progress;
    var shen_ui = shen_initCanvas(shen_canvas);
    var shen_ctx = shen_ui.ctx;
    var shen_total = shen_items.reduce(function (shen_sum, shen_item) {
      return shen_sum + shen_item.value;
    }, 0) || 1;

    var shen_centerX = Math.min(150, shen_ui.width * 0.32);
    var shen_centerY = shen_ui.height / 2;
    var shen_outer = Math.min(shen_ui.height * 0.36, 96);
    var shen_inner = shen_outer * 0.6;
    var shen_start = -Math.PI / 2;

    shen_items.forEach(function (shen_item, shen_index) {
      var shen_angle = (shen_item.value / shen_total) * Math.PI * 2 * shen_ratioProgress;
      shen_ctx.beginPath();
      shen_ctx.fillStyle = SHEN_COLORS[shen_index % SHEN_COLORS.length];
      shen_ctx.arc(shen_centerX, shen_centerY, shen_outer, shen_start, shen_start + shen_angle);
      shen_ctx.arc(shen_centerX, shen_centerY, shen_inner, shen_start + shen_angle, shen_start, true);
      shen_ctx.closePath();
      shen_ctx.fill();
      shen_start += shen_angle;
    });

    shen_ctx.fillStyle = '#0b2545';
    shen_ctx.textAlign = 'center';
    shen_ctx.font = 'bold 22px "Microsoft YaHei"';
    shen_ctx.fillText(String(shen_total), shen_centerX, shen_centerY + 2);
    shen_ctx.font = '12px "Microsoft YaHei"';
    shen_ctx.fillStyle = '#8a9cae';
    shen_ctx.fillText('文档总数', shen_centerX, shen_centerY + 22);
    shen_ctx.textAlign = 'left';

    // 右侧图例
    var shen_legendX = Math.min(300, shen_centerX + shen_outer + 36);
    var shen_legendY = shen_centerY - shen_items.length * 11 + 6;
    shen_items.forEach(function (shen_item, shen_index) {
      shen_ctx.fillStyle = SHEN_COLORS[shen_index % SHEN_COLORS.length];
      shen_ctx.beginPath();
      shen_ctx.roundRect(shen_legendX, shen_legendY, 10, 10, 3);
      shen_ctx.fill();

      shen_ctx.fillStyle = '#4a6076';
      shen_ctx.fillText(
        shen_item.label + '  ' + shen_item.value + ' 篇（' + Math.round((shen_item.value / shen_total) * 100) + '%）',
        shen_legendX + 16,
        shen_legendY + 10
      );
      shen_legendY += 24;
    });
  }

  /**
   * 绘制折线图
   */
  function shen_drawLine(shen_canvas, shen_items, shen_progress) {
    var shen_ratioProgress = shen_progress === undefined ? 1 : shen_progress;
    var shen_ui = shen_initCanvas(shen_canvas);
    var shen_ctx = shen_ui.ctx;
    var shen_padding = { top: 18, right: 16, bottom: 34, left: 34 };
    var shen_plotW = shen_ui.width - shen_padding.left - shen_padding.right;
    var shen_plotH = shen_ui.height - shen_padding.top - shen_padding.bottom;
    var shen_max = Math.max(1, Math.max.apply(null, shen_items.map(function (shen_item) {
      return shen_item.value;
    })));

    shen_ctx.strokeStyle = '#e8eef5';
    shen_ctx.fillStyle = '#8a9cae';
    for (var shen_step = 0; shen_step <= 4; shen_step += 1) {
      var shen_y = shen_padding.top + shen_plotH - (shen_plotH * shen_step) / 4;
      shen_ctx.beginPath();
      shen_ctx.moveTo(shen_padding.left, shen_y);
      shen_ctx.lineTo(shen_padding.left + shen_plotW, shen_y);
      shen_ctx.stroke();
      shen_ctx.fillText(String(Math.round((shen_max * shen_step) / 4)), 6, shen_y + 4);
    }

    var shen_points = shen_items.map(function (shen_item, shen_index) {
      var shen_ratio = shen_items.length > 1 ? shen_index / (shen_items.length - 1) : 0.5;
      var shen_baseY = shen_padding.top + shen_plotH;
      return {
        x: shen_padding.left + shen_plotW * shen_ratio,
        y: shen_baseY - (shen_item.value / shen_max) * shen_plotH * shen_ratioProgress,
        label: shen_item.label,
        value: shen_item.value
      };
    });

    // 面积
    shen_ctx.beginPath();
    shen_ctx.moveTo(shen_points[0].x, shen_padding.top + shen_plotH);
    shen_points.forEach(function (shen_point) {
      shen_ctx.lineTo(shen_point.x, shen_point.y);
    });
    shen_ctx.lineTo(shen_points[shen_points.length - 1].x, shen_padding.top + shen_plotH);
    shen_ctx.closePath();
    var shen_area = shen_ctx.createLinearGradient(0, shen_padding.top, 0, shen_padding.top + shen_plotH);
    shen_area.addColorStop(0, 'rgba(47, 111, 176, 0.24)');
    shen_area.addColorStop(1, 'rgba(47, 111, 176, 0.02)');
    shen_ctx.fillStyle = shen_area;
    shen_ctx.fill();

    // 折线
    shen_ctx.beginPath();
    shen_points.forEach(function (shen_point, shen_index) {
      if (shen_index === 0) {
        shen_ctx.moveTo(shen_point.x, shen_point.y);
      } else {
        shen_ctx.lineTo(shen_point.x, shen_point.y);
      }
    });
    shen_ctx.strokeStyle = '#2f6fb0';
    shen_ctx.lineWidth = 2;
    shen_ctx.stroke();

    shen_points.forEach(function (shen_point) {
      shen_ctx.beginPath();
      shen_ctx.fillStyle = '#ffffff';
      shen_ctx.arc(shen_point.x, shen_point.y, 4, 0, Math.PI * 2);
      shen_ctx.fill();
      shen_ctx.strokeStyle = '#2f6fb0';
      shen_ctx.lineWidth = 2;
      shen_ctx.stroke();

      shen_ctx.fillStyle = '#1b3a5c';
      shen_ctx.textAlign = 'center';
      shen_ctx.fillText(String(shen_point.value), shen_point.x, shen_point.y - 10);
      shen_ctx.fillStyle = '#6b7c8f';
      shen_ctx.fillText(shen_point.label, shen_point.x, shen_padding.top + shen_plotH + 20);
      shen_ctx.textAlign = 'left';
    });
  }

  /**
   * 绘制横向条形图
   */
  function shen_drawHorizontalBar(shen_canvas, shen_items, shen_progress) {
    var shen_ratioProgress = shen_progress === undefined ? 1 : shen_progress;
    var shen_ui = shen_initCanvas(shen_canvas);
    var shen_ctx = shen_ui.ctx;
    var shen_padding = { top: 12, right: 46, bottom: 12, left: 12 };
    var shen_max = Math.max(1, Math.max.apply(null, shen_items.map(function (shen_item) {
      return shen_item.value;
    })));
    var shen_rowH = (shen_ui.height - shen_padding.top - shen_padding.bottom) / Math.max(1, shen_items.length);

    shen_items.forEach(function (shen_item, shen_index) {
      var shen_y = shen_padding.top + shen_rowH * shen_index + shen_rowH * 0.18;
      var shen_barH = shen_rowH * 0.46;
      var shen_labelW = Math.min(180, shen_ui.width * 0.42);
      var shen_barMaxW = shen_ui.width - shen_padding.left - shen_padding.right - shen_labelW;

      shen_ctx.fillStyle = '#4a6076';
      var shen_label = shen_item.label.length > 16 ? shen_item.label.slice(0, 16) + '…' : shen_item.label;
      shen_ctx.fillText(shen_label, shen_padding.left, shen_y + shen_barH - 2);

      shen_ctx.fillStyle = '#eef3f8';
      shen_ctx.beginPath();
      shen_ctx.roundRect(shen_padding.left + shen_labelW, shen_y, shen_barMaxW, shen_barH, 4);
      shen_ctx.fill();

      shen_ctx.fillStyle = SHEN_COLORS[shen_index % SHEN_COLORS.length];
      shen_ctx.beginPath();
      shen_ctx.roundRect(
        shen_padding.left + shen_labelW,
        shen_y,
        Math.max(6, (shen_item.value / shen_max) * shen_barMaxW * shen_ratioProgress),
        shen_barH,
        4
      );
      shen_ctx.fill();

      shen_ctx.fillStyle = '#1b3a5c';
      shen_ctx.fillText(String(shen_item.value), shen_padding.left + shen_labelW + shen_barMaxW + 8, shen_y + shen_barH - 2);
    });
  }

  /**
   * 渲染全部图表
   */
  function shen_renderCharts(shen_progress) {
    if (!shen_chartData) {
      return;
    }
    var shen_p = shen_progress === undefined ? 1 : shen_progress;
    shen_drawBar(document.getElementById('shen_chart_category'), shen_chartData.shen_news_categories.map(function (shen_item) {
      return { label: shen_item.shen_label, value: Number(shen_item.shen_value) };
    }), shen_p);
    shen_drawDonut(document.getElementById('shen_chart_format'), shen_chartData.shen_kb_formats.map(function (shen_item) {
      return { label: shen_item.shen_label, value: Number(shen_item.shen_value) };
    }), shen_p);
    shen_drawLine(document.getElementById('shen_chart_trend'), shen_chartData.shen_user_trend.map(function (shen_item) {
      return { label: shen_item.shen_label, value: Number(shen_item.shen_value) };
    }), shen_p);
    shen_drawHorizontalBar(document.getElementById('shen_chart_views'), shen_chartData.shen_news_views.map(function (shen_item) {
      return { label: shen_item.shen_label, value: Number(shen_item.shen_value) };
    }), shen_p);
  }

  /**
   * 图表生长动画（缓出）
   */
  function shen_animateCharts() {
    var shen_startTime = null;
    function shen_step(shen_time) {
      if (!shen_startTime) {
        shen_startTime = shen_time;
      }
      var shen_p = Math.min(1, (shen_time - shen_startTime) / 620);
      var shen_eased = 1 - Math.pow(1 - shen_p, 3);
      shen_renderCharts(shen_eased);
      if (shen_p < 1) {
        requestAnimationFrame(shen_step);
      }
    }
    requestAnimationFrame(shen_step);
  }

  /**
   * 数字滚动动画
   * @param {HTMLElement} shen_element 目标元素
   * @param {number} shen_target 目标值
   * @param {string} shen_unit 单位
   */
  function shen_countUp(shen_element, shen_target, shen_unit) {
    var shen_begin = null;
    function shen_tick(shen_time) {
      if (!shen_begin) {
        shen_begin = shen_time;
      }
      var shen_p = Math.min(1, (shen_time - shen_begin) / 700);
      var shen_value = Math.round(shen_target * (1 - Math.pow(1 - shen_p, 3)));
      shen_element.innerHTML = shen_value + '<span class="shen_admin-card__unit">' + shen_unit + '</span>';
      if (shen_p < 1) {
        requestAnimationFrame(shen_tick);
      }
    }
    requestAnimationFrame(shen_tick);
  }

  /**
   * 加载统计数据
   */
  async function shen_loadStats() {
    try {
      var shen_result = await ShenAdmin.request('/stats');
      if (shen_result.code !== 0) {
        throw new Error(shen_result.msg);
      }
      shen_chartData = shen_result.data;
      console.log('【仪表盘】统计数据：', shen_chartData);

      shen_countUp(document.getElementById('shen_card_news'), Number(shen_chartData.shen_cards.shen_news), '条');
      shen_countUp(document.getElementById('shen_card_gallery'), Number(shen_chartData.shen_cards.shen_gallery), '条');
      shen_countUp(document.getElementById('shen_card_users'), Number(shen_chartData.shen_cards.shen_users), '人');
      shen_countUp(document.getElementById('shen_card_docs'), Number(shen_chartData.shen_cards.shen_documents), '篇');

      shen_animateCharts();
    } catch (shen_error) {
      console.error('【仪表盘】统计数据加载失败：', shen_error);
      ShenAdmin.toast(shen_error.message, true);
    }
  }

  var shen_resizeTimer = null;
  window.addEventListener('resize', function () {
    clearTimeout(shen_resizeTimer);
    shen_resizeTimer = setTimeout(shen_renderCharts, 160);
  });

  (async function shen_init() {
    var shen_user = await ShenAdmin.ensureLogin();
    if (!shen_user) {
      return;
    }
    document.getElementById('shen_admin_user').textContent = shen_user.shen_nickname || shen_user.shen_username;
    document.getElementById('shen_admin_loading').style.display = 'none';
    await shen_loadStats();
  })();

  document.getElementById('shen_admin_logout').addEventListener('click', ShenAdmin.logout);
})();
