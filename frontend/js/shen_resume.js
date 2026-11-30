/**
 * 姓名：【沈明伟】 | 学号：【24001010108】 |
 * 时间：2026-11-26 | 大模型：DeepSeek-V4.1-Flash
 *
 * 个人简历页面脚本（resume.html）
 * 1. Canvas 粒子网络背景动画（原生 Canvas 2D，无任何第三方库）
 * 2. 卡片滚动进入动画（IntersectionObserver，降级为直接显示）
 * 3. 打印 / 导出 PDF 按钮
 */
(function () {
  var SHEN_PARTICLE_COLOR = '125, 211, 252';
  var SHEN_LINE_COLOR = '96, 165, 250';
  var SHEN_LINK_DISTANCE = 132;
  var SHEN_MOUSE_DISTANCE = 170;

  var shen_canvas = document.getElementById('shen_resume_canvas');
  var shen_ctx = shen_canvas ? shen_canvas.getContext('2d') : null;
  var shen_particles = [];
  var shen_width = 0;
  var shen_height = 0;
  var shen_dpr = 1;
  var shen_mouse = { x: null, y: null };
  var shen_animationId = null;
  var shen_reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /**
   * 初始化画布尺寸与粒子
   */
  function shen_resizeCanvas() {
    shen_dpr = Math.min(window.devicePixelRatio || 1, 2);
    shen_width = window.innerWidth;
    shen_height = window.innerHeight;
    shen_canvas.width = Math.floor(shen_width * shen_dpr);
    shen_canvas.height = Math.floor(shen_height * shen_dpr);
    shen_canvas.style.width = shen_width + 'px';
    shen_canvas.style.height = shen_height + 'px';
    shen_ctx.setTransform(shen_dpr, 0, 0, shen_dpr, 0, 0);
    shen_createParticles();
  }

  /**
   * 按屏幕面积生成粒子，控制总数避免性能问题
   */
  function shen_createParticles() {
    var shen_count = Math.min(96, Math.max(28, Math.floor((shen_width * shen_height) / 17000)));
    shen_particles = [];
    for (var shen_i = 0; shen_i < shen_count; shen_i += 1) {
      shen_particles.push({
        x: Math.random() * shen_width,
        y: Math.random() * shen_height,
        vx: (Math.random() - 0.5) * 0.42,
        vy: (Math.random() - 0.5) * 0.42,
        r: Math.random() * 1.8 + 0.8
      });
    }
  }

  /**
   * 绘制一帧：粒子 + 粒子连线 + 鼠标连线
   */
  function shen_drawFrame() {
    shen_ctx.clearRect(0, 0, shen_width, shen_height);

    var shen_i;
    var shen_j;

    for (shen_i = 0; shen_i < shen_particles.length; shen_i += 1) {
      var shen_p = shen_particles[shen_i];

      if (!shen_reducedMotion) {
        shen_p.x += shen_p.vx;
        shen_p.y += shen_p.vy;

        // 边界回弹，保持粒子始终在视口内
        if (shen_p.x < 0 || shen_p.x > shen_width) {
          shen_p.vx = -shen_p.vx;
          shen_p.x = Math.max(0, Math.min(shen_width, shen_p.x));
        }
        if (shen_p.y < 0 || shen_p.y > shen_height) {
          shen_p.vy = -shen_p.vy;
          shen_p.y = Math.max(0, Math.min(shen_height, shen_p.y));
        }
      }

      shen_ctx.beginPath();
      shen_ctx.arc(shen_p.x, shen_p.y, shen_p.r, 0, Math.PI * 2);
      shen_ctx.fillStyle = 'rgba(' + SHEN_PARTICLE_COLOR + ', 0.65)';
      shen_ctx.fill();
    }

    // 粒子之间的连线
    for (shen_i = 0; shen_i < shen_particles.length; shen_i += 1) {
      for (shen_j = shen_i + 1; shen_j < shen_particles.length; shen_j += 1) {
        var shen_a = shen_particles[shen_i];
        var shen_b = shen_particles[shen_j];
        var shen_dx = shen_a.x - shen_b.x;
        var shen_dy = shen_a.y - shen_b.y;
        var shen_distance = Math.sqrt(shen_dx * shen_dx + shen_dy * shen_dy);

        if (shen_distance < SHEN_LINK_DISTANCE) {
          var shen_alpha = (1 - shen_distance / SHEN_LINK_DISTANCE) * 0.32;
          shen_ctx.beginPath();
          shen_ctx.moveTo(shen_a.x, shen_a.y);
          shen_ctx.lineTo(shen_b.x, shen_b.y);
          shen_ctx.strokeStyle = 'rgba(' + SHEN_LINE_COLOR + ', ' + shen_alpha.toFixed(3) + ')';
          shen_ctx.lineWidth = 0.8;
          shen_ctx.stroke();
        }
      }
    }

    // 鼠标附近的粒子高亮连线
    if (shen_mouse.x !== null) {
      for (shen_i = 0; shen_i < shen_particles.length; shen_i += 1) {
        var shen_item = shen_particles[shen_i];
        var shen_mdx = shen_item.x - shen_mouse.x;
        var shen_mdy = shen_item.y - shen_mouse.y;
        var shen_mDistance = Math.sqrt(shen_mdx * shen_mdx + shen_mdy * shen_mdy);

        if (shen_mDistance < SHEN_MOUSE_DISTANCE) {
          var shen_mAlpha = (1 - shen_mDistance / SHEN_MOUSE_DISTANCE) * 0.42;
          shen_ctx.beginPath();
          shen_ctx.moveTo(shen_item.x, shen_item.y);
          shen_ctx.lineTo(shen_mouse.x, shen_mouse.y);
          shen_ctx.strokeStyle = 'rgba(' + SHEN_PARTICLE_COLOR + ', ' + shen_mAlpha.toFixed(3) + ')';
          shen_ctx.lineWidth = 0.9;
          shen_ctx.stroke();
        }
      }
    }

    if (!shen_reducedMotion) {
      shen_animationId = window.requestAnimationFrame(shen_drawFrame);
    }
  }

  function shen_startCanvas() {
    if (!shen_canvas || !shen_ctx) {
      return;
    }
    shen_resizeCanvas();
    shen_drawFrame();

    window.addEventListener('resize', function () {
      window.cancelAnimationFrame(shen_animationId);
      shen_resizeCanvas();
      shen_drawFrame();
    });

    window.addEventListener('mousemove', function (shen_event) {
      shen_mouse.x = shen_event.clientX;
      shen_mouse.y = shen_event.clientY;
    });

    document.documentElement.addEventListener('mouseleave', function () {
      shen_mouse.x = null;
      shen_mouse.y = null;
    });

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        window.cancelAnimationFrame(shen_animationId);
      } else {
        shen_drawFrame();
      }
    });
  }

  /**
   * 卡片滚动进入动画
   */
  function shen_initReveal() {
    var shen_items = document.querySelectorAll('.shen_rs-reveal');
    var shen_index = 0;

    if (!('IntersectionObserver' in window)) {
      shen_items.forEach(function (shen_item) {
        shen_item.classList.add('is-visible');
      });
      return;
    }

    var shen_observer = new IntersectionObserver(function (shen_entries) {
      shen_entries.forEach(function (shen_entry) {
        if (shen_entry.isIntersecting) {
          shen_entry.target.classList.add('is-visible');
          shen_observer.unobserve(shen_entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    shen_items.forEach(function (shen_item) {
      shen_item.style.transitionDelay = (shen_index % 4) * 70 + 'ms';
      shen_index += 1;
      shen_observer.observe(shen_item);
    });
  }

  /**
   * 打印 / 导出 PDF
   */
  function shen_initPrint() {
    var shen_printBtn = document.getElementById('shen_rs_print');
    if (!shen_printBtn) {
      return;
    }
    shen_printBtn.addEventListener('click', function () {
      console.log('【个人简历】调用浏览器打印，可在弹窗中选择“另存为 PDF”');
      window.print();
    });
  }

  shen_startCanvas();
  shen_initReveal();
  shen_initPrint();
})();
