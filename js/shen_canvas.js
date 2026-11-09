/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-09 | 大模型：DeepSeek-V4.1-Flash
 *
 * 首页 Canvas 背景动画：粒子缓慢漂移，并在近距离粒子之间绘制连线
 * 说明：粒子数量随屏幕面积自适应，移动端自动降量，保证性能
 */
(function () {
  var shen_canvas = document.getElementById('shen_canvas');
  if (!shen_canvas) {
    return;
  }

  var shen_ctx = shen_canvas.getContext('2d');
  var shen_particles = [];
  var shen_width = 0;
  var shen_height = 0;
  var shen_ratio = 1;
  // 连线判定距离与鼠标感应距离
  var shen_linkDistance = 130;
  var shen_mouseDistance = 170;
  var shen_mouse = { shen_x: null, shen_y: null };

  /**
   * 初始化粒子集合：数量按屏幕面积计算，最多 90 个
   */
  function shen_initParticles() {
    var shen_count = Math.min(90, Math.floor((shen_width * shen_height) / 16000));
    shen_particles = [];

    for (var shen_i = 0; shen_i < shen_count; shen_i++) {
      shen_particles.push({
        shen_x: Math.random() * shen_width,
        shen_y: Math.random() * shen_height,
        shen_vx: (Math.random() - 0.5) * 0.35,
        shen_vy: (Math.random() - 0.5) * 0.35,
        shen_radius: Math.random() * 1.6 + 0.8
      });
    }
  }

  /**
   * 画布尺寸自适应（含高清屏 devicePixelRatio 处理）
   */
  function shen_resize() {
    shen_ratio = window.devicePixelRatio || 1;
    shen_width = window.innerWidth;
    shen_height = window.innerHeight;

    shen_canvas.width = Math.floor(shen_width * shen_ratio);
    shen_canvas.height = Math.floor(shen_height * shen_ratio);
    shen_ctx.setTransform(shen_ratio, 0, 0, shen_ratio, 0, 0);

    shen_initParticles();
  }

  /**
   * 单帧绘制：清屏 -> 更新粒子 -> 绘制连线 -> 绘制粒子
   */
  function shen_drawFrame() {
    shen_ctx.clearRect(0, 0, shen_width, shen_height);

    // 1. 更新粒子位置，越界后从对侧回绕
    for (var shen_i = 0; shen_i < shen_particles.length; shen_i++) {
      var shen_particle = shen_particles[shen_i];
      shen_particle.shen_x += shen_particle.shen_vx;
      shen_particle.shen_y += shen_particle.shen_vy;

      if (shen_particle.shen_x < -20) {
        shen_particle.shen_x = shen_width + 20;
      }
      if (shen_particle.shen_x > shen_width + 20) {
        shen_particle.shen_x = -20;
      }
      if (shen_particle.shen_y < -20) {
        shen_particle.shen_y = shen_height + 20;
      }
      if (shen_particle.shen_y > shen_height + 20) {
        shen_particle.shen_y = -20;
      }
    }

    // 2. 绘制粒子之间的连线，距离越近越明显
    for (var shen_m = 0; shen_m < shen_particles.length; shen_m++) {
      for (var shen_n = shen_m + 1; shen_n < shen_particles.length; shen_n++) {
        var shen_a = shen_particles[shen_m];
        var shen_b = shen_particles[shen_n];
        var shen_dx = shen_a.shen_x - shen_b.shen_x;
        var shen_dy = shen_a.shen_y - shen_b.shen_y;
        var shen_distance = Math.sqrt(shen_dx * shen_dx + shen_dy * shen_dy);

        if (shen_distance < shen_linkDistance) {
          var shen_alpha = (1 - shen_distance / shen_linkDistance) * 0.32;
          shen_ctx.strokeStyle = 'rgba(127, 176, 224, ' + shen_alpha.toFixed(3) + ')';
          shen_ctx.lineWidth = 1;
          shen_ctx.beginPath();
          shen_ctx.moveTo(shen_a.shen_x, shen_a.shen_y);
          shen_ctx.lineTo(shen_b.shen_x, shen_b.shen_y);
          shen_ctx.stroke();
        }
      }
    }

    // 3. 鼠标附近绘制高亮连线，形成轻微跟随效果
    if (shen_mouse.shen_x !== null) {
      for (var shen_k = 0; shen_k < shen_particles.length; shen_k++) {
        var shen_item = shen_particles[shen_k];
        var shen_mx = shen_item.shen_x - shen_mouse.shen_x;
        var shen_my = shen_item.shen_y - shen_mouse.shen_y;
        var shen_mouseGap = Math.sqrt(shen_mx * shen_mx + shen_my * shen_my);

        if (shen_mouseGap < shen_mouseDistance) {
          var shen_mouseAlpha = (1 - shen_mouseGap / shen_mouseDistance) * 0.45;
          shen_ctx.strokeStyle = 'rgba(160, 205, 250, ' + shen_mouseAlpha.toFixed(3) + ')';
          shen_ctx.lineWidth = 1;
          shen_ctx.beginPath();
          shen_ctx.moveTo(shen_item.shen_x, shen_item.shen_y);
          shen_ctx.lineTo(shen_mouse.shen_x, shen_mouse.shen_y);
          shen_ctx.stroke();
        }
      }
    }

    // 4. 绘制粒子本体
    for (var shen_p = 0; shen_p < shen_particles.length; shen_p++) {
      var shen_dot = shen_particles[shen_p];
      shen_ctx.beginPath();
      shen_ctx.arc(shen_dot.shen_x, shen_dot.shen_y, shen_dot.shen_radius, 0, Math.PI * 2);
      shen_ctx.fillStyle = 'rgba(160, 205, 250, 0.85)';
      shen_ctx.fill();
    }

    window.requestAnimationFrame(shen_drawFrame);
  }

  // 事件绑定：窗口尺寸变化时重建粒子，鼠标移出时清除感应点
  window.addEventListener('resize', shen_resize);

  window.addEventListener('mousemove', function (shen_event) {
    shen_mouse.shen_x = shen_event.clientX;
    shen_mouse.shen_y = shen_event.clientY;
  });

  window.addEventListener('mouseleave', function () {
    shen_mouse.shen_x = null;
    shen_mouse.shen_y = null;
  });

  // 启动动画
  shen_resize();
  window.requestAnimationFrame(shen_drawFrame);
})();
