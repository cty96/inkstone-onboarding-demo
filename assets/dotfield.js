/* dotfield.js — 新建任务首页的点阵底纹
   1. 底纹：18px 网格的细点，对比约 1.15:1；标题到输入框一带按椭圆渐隐留白，不干扰文字。底纹有很轻的呼吸：
      不透明度随一道缓慢斜向推进的波起伏（±18%，周期约 7 秒），看起来像纸面微微起伏，而不是整屏闪
   2. 品牌：右下角用 favicon 的书生头像（左右镜像，脸朝向左边、朝向输入框），按底纹网格采样，落在头像里的点略深略大
      头像上常驻一道很淡的「绸缎」光：起伏的斜向光带缓慢扫过头像，循环不断；另有零星的点随机化作小星星（四角星，强调色）亮起再熄灭
   3. 进入：起伏的前沿自上而下扫过，点阵随之出现，前沿处有一条柔光；约 1.5 秒后转入常驻的细微动态
   常驻动态约 30 帧/秒；首页不可见或标签页切到后台时停止；系统设置减少动态效果时只画静止状态 */
(function () {
  var GRID = 18, HALF = 9, DUR = 1500, FPS_MS = 33;
  var host, cv, ctx, logo = null, logoReady = false, raf = 0, w = 0, h = 0, dpr = 1, field = null, logoPts = [], L = null;
  var t0 = 0, last = 0, sparks = [], nextSpark = 0, ink = '#7A8394', accent = '#1554A8', logoMask = null;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function init() {
    host = document.getElementById('taskview'); if (!host) return;
    cv = document.createElement('canvas'); cv.className = 'dotfield'; cv.setAttribute('aria-hidden', 'true');
    host.insertBefore(cv, host.firstChild); ctx = cv.getContext('2d');
    var img = new Image();
    img.onload = function () { logo = img; logoReady = true; field = null; if (!raf) still(); };
    img.onerror = function () { logoReady = false; field = null; if (!raf) still(); };
    img.src = 'assets/favicon.svg';
    if (window.ResizeObserver) new ResizeObserver(function () { field = null; if (!raf) still(); }).observe(host);
    var recolor = function () { readColors(); field = null; if (!raf) still(); };
    new MutationObserver(recolor).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    if (window.matchMedia) matchMedia('(prefers-color-scheme: dark)').addEventListener('change', recolor);
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else if (host && !host.hidden) loop(true); });
    readColors();
  }

  function readColors() {
    var cs = getComputedStyle(document.documentElement);
    ink = cs.getPropertyValue('--faint').trim() || ink; accent = cs.getPropertyValue('--accent').trim() || accent;
  }
  function smooth(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }

  /* file:// 下 SVG 可能无法读取像素。用合成遮罩画同一张头像，无需读取画布。 */
  function maskedLogo(size, left, top) {
    var canvas = document.createElement('canvas'), c = canvas.getContext('2d');
    canvas.width = Math.ceil(size * dpr); canvas.height = Math.ceil(size * dpr);
    c.scale(dpr, dpr); c.fillStyle = ink;
    for (var y = 0; y < size; y += HALF) for (var x = 0; x < size; x += HALF) {
      c.beginPath(); c.arc(x, y, 1.2, 0, Math.PI * 2); c.fill();
    }
    c.globalCompositeOperation = 'destination-in';
    c.translate(size, 0); c.scale(-1, 1); c.drawImage(logo, 0, 0, size, size);
    return { canvas: canvas, x: left, y: top, size: size };
  }

  /* 计算所有点：位置、静止时的不透明度与半径、是否属于头像 */
  function build() {
    w = host.clientWidth; h = host.clientHeight; if (!w || !h) return false;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px';
    // 留白椭圆：覆盖标题到输入框
    var wrap = host.querySelector('.task-wrap'), hr = host.getBoundingClientRect(), cx = w / 2, cy = h * 0.4, rx = 380, ry = 220;
    if (wrap) {
      var t = wrap.querySelector('.task-title'), c = wrap.querySelector('.composer');
      if (t && c) { var a = t.getBoundingClientRect(), b = c.getBoundingClientRect();
        cx = (b.left + b.right) / 2 - hr.left; cy = (a.top + b.bottom) / 2 - hr.top + host.scrollTop;
        rx = (b.right - b.left) / 2 + 40; ry = (b.bottom - a.top) / 2 + 30; }
    }
    // 头像点阵：右下角，与底纹同一网格；favicon 的 viewBox 为正方形，左右镜像后脸朝左
    L = null; logoMask = null;
    if (logoReady) {
      // 尺寸：默认约视口高 38%；右侧或下方空间不够时缩小，小于 200px 就不画，避免被留白切成碎片
      var mr = Math.max(48, w * 0.05), mb = Math.max(40, h * 0.05);
      var room = Math.max(w - mr - (cx + rx - 40), h - mb - (cy + ry + 10));
      var ls = Math.min(420, h * 0.38, room), ox0 = w - ls - mr, oy0 = h - ls - mb;
      // 笔记本等较小窗口：输入框旁放不下完整头像时，改为贴在右下角、一部分伸出窗口边缘（像水印被裁切），
      // 头像顶部始终在输入框下沿之下，不会压到输入框和标题
      if (ls < 200) {
        var below = h - (cy + ry - 30) - 28;                 // 输入框下沿到窗口底部的距离
        ls = Math.min(340, h * 0.38, below / 0.78);           // 允许底部伸出约 22%
        ox0 = w - ls * 0.86; oy0 = h - ls * 0.78;              // 右侧伸出约 14%
      }
      var gx0 = Math.round((ox0 - HALF) / GRID), gy0 = Math.round((oy0 - HALF) / GRID);
      var n = Math.ceil(ls / HALF) + 1, S = 4;      // 头像按 9px 半格采样：细线条也能连成轮廓
      if (ls >= 200) {
        var oc = document.createElement('canvas'); oc.width = oc.height = n * S;
        var ox = oc.getContext('2d'); ox.translate(oc.width - S / 2, S / 2); ox.scale(-1, 1); ox.drawImage(logo, 0, 0, ls / HALF * S, ls / HALF * S);
        try {
          var px = ox.getImageData(0, 0, oc.width, oc.height).data;
          L = { gx: gx0, gy: gy0, n: n, cov: new Float32Array(n * n), x0: gx0 * GRID + HALF, y0: gy0 * GRID + HALF, size: ls };
          for (var j = 0; j < n; j++) for (var i = 0; i < n; i++) {
            var sum = 0;
            for (var v = 0; v < S; v++) for (var u = 0; u < S; u++) sum += px[(((j * S + v) * oc.width) + i * S + u) * 4 + 3];
            L.cov[j * n + i] = sum / (S * S * 255);
          }
        } catch (error) {
          L = null; logoMask = maskedLogo(ls, ox0, oy0);
        }
      }
    }
    // hi, hj 为半格下标（相对头像左上角）
    function cov(hi, hj) { return !L || hi < 0 || hj < 0 || hi >= L.n || hj >= L.n ? 0 : L.cov[hj * L.n + hi]; }
    function mask(x, y) { var dx = (x - cx) / rx, dy = (y - cy) / ry; return smooth(0.95, 1.7, Math.sqrt(dx * dx + dy * dy)); }
    function dot(x, y, cc, m) { return { x: x, y: y, a: (0.15 + 0.15 * cc) * m, r: 0.9 + 0.3 * cc, m: m, c: cc }; }
    var pts = []; logoPts = [];
    // 底纹网格（格心在 9px）；落在头像里的点略深略大
    for (var gy = 0, y = HALF; y < h; y += GRID, gy++) for (var gx = 0, x = HALF; x < w; x += GRID, gx++) {
      var m = mask(x, y); if (m < 0.02) continue;
      var d = dot(x, y, L ? cov(2 * (gx - L.gx), 2 * (gy - L.gy)) : 0, m);
      pts.push(d); if (d.c > 0.45 && m > 0.6) logoPts.push(d);
    }
    // 头像内补上半格点（只在线条上），轮廓因此连贯；不在线条上的半格保持空白，底纹密度不变
    if (L) for (var hj = 0; hj < L.n; hj++) for (var hi = 0; hi < L.n; hi++) {
      if (hi % 2 === 0 && hj % 2 === 0) continue;
      var c2 = cov(hi, hj); if (c2 < 0.3) continue;
      var x2 = L.x0 + hi * HALF, y2 = L.y0 + hj * HALF, m2 = mask(x2, y2); if (m2 < 0.02) continue;
      var d2 = dot(x2, y2, c2, m2); pts.push(d2); if (c2 > 0.45 && m2 > 0.6) logoPts.push(d2);
    }
    field = pts; sparks = []; return true;
  }

  /* 进入时的前沿：两组正弦叠加的起伏曲线；p 为进度 0–1 */
  function front(x, p) { return p * (h + 360) - 180 + 46 * Math.sin(x / 210 + p * 3.2) + 22 * Math.sin(x / 97 - p * 5.1); }

  /* 头像上的绸缎光：沿对角方向缓慢推进、带起伏的光带，约 9 秒一轮，两轮之间有停顿 */
  function satin(d, s) {
    if (!L || d.c <= 0) return 0;
    var u = ((d.x - L.x0) + (d.y - L.y0)) / (2 * L.size);           // 0–1：沿对角线位置
    var ph = (s / 9) % 1, pos = ph * 1.8 - 0.4;                        // 光带位置，超出 0–1 的部分即停顿
    var wob = 0.035 * Math.sin((d.x - d.y) / 70 + s * 0.9);           // 绸面的起伏
    var k = (u - pos - wob) / 0.09;
    return Math.exp(-k * k) * d.c;
  }

  function paint(p, s) {
    if (!field && !build()) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h); ctx.fillStyle = ink;
    var entering = p < 1, ambient = s != null;
    for (var k = 0; k < field.length; k++) {
      var d = field[k], a = d.a, r = d.r;
      if (entering) {
        var behind = front(d.x, p) - d.y;                       // >0 表示前沿已经扫过
        if (behind < -40) continue;
        var reveal = smooth(-40, 120, behind), sheen = Math.exp(-(behind - 10) * (behind - 10) / (2 * 34 * 34));
        a = a * reveal + 0.32 * sheen * d.m; r += 0.7 * sheen;
      }
      if (ambient) {
        a *= 1 + 0.18 * Math.sin(s * 0.9 - (d.x * 0.6 + d.y) / 260);   // 呼吸：缓慢斜向推进的明暗
        var sa = satin(d, s); if (sa) { a += 0.16 * sa * d.m; r += 0.5 * sa; }
      }
      if (a < 0.008) continue;
      ctx.globalAlpha = Math.min(1, a);
      ctx.beginPath(); ctx.arc(d.x, d.y, r, 0, 6.2832); ctx.fill();
    }
    if (logoMask) {
      var revealLogo = entering ? smooth(-40, 120, front(logoMask.x + logoMask.size / 2, p) - logoMask.y - logoMask.size / 2) : 1;
      ctx.globalAlpha = 0.24 * revealLogo;
      ctx.drawImage(logoMask.canvas, logoMask.x, logoMask.y, logoMask.size, logoMask.size);
    }
    // 随机点亮：头像里的零星点用强调色亮起再熄灭
    if (ambient && sparks.length) {
      ctx.fillStyle = accent;
      for (var q = 0; q < sparks.length; q++) {
        var sp = sparks[q], f = (s - sp.t) / sp.dur; if (f < 0 || f > 1) continue;
        var e = Math.sin(Math.PI * f); e *= e;
        ctx.globalAlpha = 0.6 * e * sp.d.m;
        star(sp.d.x, sp.d.y, (2.2 + 2.6 * e) * sp.k, sp.rot + f * 0.5);
      }
    }
    ctx.globalAlpha = 1;
  }

  /* 小星星：四角星，四条边向内收成弧线，像闪光 */
  function star(x, y, R, rot) {
    var r = R * 0.22; ctx.beginPath();
    for (var i = 0; i < 4; i++) {
      var a = rot + i * Math.PI / 2, b = a + Math.PI / 4, c = a + Math.PI / 2;
      if (!i) ctx.moveTo(x + R * Math.cos(a), y + R * Math.sin(a));
      ctx.quadraticCurveTo(x + r * Math.cos(b), y + r * Math.sin(b), x + R * Math.cos(c), y + R * Math.sin(c));
    }
    ctx.closePath(); ctx.fill();
  }
  function tickSparks(s) {
    sparks = sparks.filter(function (sp) { return s - sp.t < sp.dur; });
    if (s >= nextSpark && logoPts.length && sparks.length < 5) {
      var d = logoPts[Math.floor(Math.random() * logoPts.length)];
      if (!sparks.some(function (sp) { return sp.d === d; })) sparks.push({ d: d, t: s, dur: 1.4 + Math.random() * 1.2, k: 0.8 + Math.random() * 0.45, rot: -Math.PI / 2 + (Math.random() - 0.5) * 0.4 });
      nextSpark = s + 0.35 + Math.random() * 0.9;
    }
  }

  function stop() { cancelAnimationFrame(raf); raf = 0; }
  /* 主循环：先播进入动画，再转入常驻动态 */
  function loop(skipIntro) {
    stop(); if (!host || host.hidden) return;
    if (reduce) { paint(1); return; }
    var start = performance.now(); if (skipIntro) start -= DUR; if (!t0) t0 = start;
    (function step(now) {
      if (!host || host.hidden || document.hidden) { raf = 0; return; }
      raf = requestAnimationFrame(step);
      var p = Math.min(1, (now - start) / DUR);
      if (p >= 1 && now - last < FPS_MS) return;   // 常驻阶段约 30 帧/秒
      last = now;
      var s = (now - t0) / 1000;
      if (p >= 1) tickSparks(s);
      paint(1 - Math.pow(1 - p, 2.2), p >= 1 ? s : null);
    })(start);
  }

  function still() { if (host && !host.hidden) { if (reduce) paint(1); else if (!raf) loop(true); } }
  function play() { if (!host || host.hidden) return; field = null; loop(false); }

  window.DOTFIELD = { play: play, still: still, stop: stop,
    frame: function (p, s) { stop(); if (s != null) tickSparks(s); paint(p, s); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
