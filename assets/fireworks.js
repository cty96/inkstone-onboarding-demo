/* fireworks.js — 彩蛋：点击首页书生头像，全屏放一场烟花，欢迎来到端砚
   画在一层不拦截点击的全屏 canvas 上，约 4 秒后自动收起；放的过程中再点会再追加几朵。
   颜色取界面已有的品牌色（暖金、墨蓝、腮红、天青），白底黑底都看得清。系统开了「减少动态效果」时只显示欢迎语。 */
(function (g) {
  'use strict';
  var cv, ctx, W, H, dpr, raf = 0, parts = [], rockets = [], until = 0, msgEl, msgT;
  function css(n, d) { var v = getComputedStyle(document.documentElement).getPropertyValue(n).trim(); return v || d; }
  function palette() { return [css('--glow', '#E2A12E'), css('--brand-ink', '#0C3C80'), css('--blush', '#F4A79D'), css('--accent', '#1554A8'), '#5FB3A3', '#E8705F']; }
  function size() { dpr = Math.min(2, g.devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function ensure() {
    if (cv) return;
    cv = document.createElement('canvas'); cv.className = 'fw-cv'; cv.setAttribute('aria-hidden', 'true');
    msgEl = document.createElement('div'); msgEl.className = 'fw-msg'; msgEl.setAttribute('role', 'status');
    document.body.appendChild(cv); document.body.appendChild(msgEl);
    ctx = cv.getContext('2d'); size(); addEventListener('resize', function () { if (raf) size(); });
  }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function launch(x, ty) {
    var cols = palette(), c = cols[(Math.random() * cols.length) | 0];
    x = x == null ? rand(W * .15, W * .85) : x; ty = ty == null ? rand(H * .14, H * .45) : ty;
    rockets.push({ x: x, y: H + 10, ty: ty, vy: -Math.sqrt(2 * .16 * (H - ty)) * 1.02, c: c, t: [] });
  }
  function explode(r) {
    var cols = palette(), n = 90 + ((Math.random() * 50) | 0), sp = rand(4.2, 6.6), two = Math.random() < .45, c2 = cols[(Math.random() * cols.length) | 0];
    for (var i = 0; i < n; i++) {
      var a = (i / n) * Math.PI * 2 + rand(-.05, .05), s = sp * (Math.random() < .2 ? rand(.45, .7) : rand(.85, 1));
      parts.push({ x: r.x, y: r.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, dec: rand(.011, .018), c: two && i % 2 ? c2 : r.c, sz: rand(2, 3.2), tw: Math.random() < .3 });
    }
    /* 中心一圈小金星，像书生眼里的星光 */
    for (var j = 0; j < 8; j++) { var b = j / 8 * Math.PI * 2; parts.push({ x: r.x, y: r.y, vx: Math.cos(b) * 1.4, vy: Math.sin(b) * 1.4, life: 1, dec: .02, c: css('--glow', '#E2A12E'), sz: 3.2, star: true }); }
  }
  function star(x, y, s) { ctx.beginPath(); ctx.moveTo(x, y - s); ctx.quadraticCurveTo(x, y, x + s, y); ctx.quadraticCurveTo(x, y, x, y + s); ctx.quadraticCurveTo(x, y, x - s, y); ctx.quadraticCurveTo(x, y, x, y - s); ctx.fill(); }
  function tick(now) {
    ctx.clearRect(0, 0, W, H);
    if (now < until && Math.random() < .07) launch();
    for (var i = rockets.length - 1; i >= 0; i--) {
      var r = rockets[i]; r.t.push([r.x, r.y]); if (r.t.length > 8) r.t.shift();
      r.y += r.vy; r.vy += .16; r.x += Math.sin(r.y / 30) * .3;
      ctx.strokeStyle = r.c; ctx.lineWidth = 2; ctx.lineCap = 'round'; ctx.globalAlpha = .7; ctx.beginPath();
      r.t.forEach(function (p, k) { k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.lineTo(r.x, r.y); ctx.stroke();
      if (r.vy >= -.5 || r.y <= r.ty) { explode(r); rockets.splice(i, 1); }
    }
    for (var k = parts.length - 1; k >= 0; k--) {
      var p = parts[k]; p.x += p.vx; p.y += p.vy; p.vx *= .975; p.vy = p.vy * .975 + .045; p.life -= p.dec;
      if (p.life <= 0) { parts.splice(k, 1); continue; }
      ctx.globalAlpha = Math.max(0, p.life) * (p.tw ? (Math.random() < .5 ? .35 : 1) : 1); ctx.fillStyle = p.c;
      if (p.star) star(p.x, p.y, p.sz * p.life + 1); else { ctx.beginPath(); ctx.arc(p.x, p.y, p.sz * (.5 + p.life * .5), 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.globalAlpha = 1;
    if (now < until || rockets.length || parts.length) raf = requestAnimationFrame(tick);
    else { raf = 0; ctx.clearRect(0, 0, W, H); cv.classList.remove('on'); }
  }
  function say(text, cx) {
    msgEl.style.left = cx != null ? cx + 'px' : '';
    msgEl.textContent = text; msgEl.classList.remove('on'); void msgEl.offsetWidth; msgEl.classList.add('on');
    clearTimeout(msgT); msgT = setTimeout(function () { msgEl.classList.remove('on'); }, 3200);
  }
  function play(opt) {
    ensure(); opt = opt || {};
    say(opt.text || '欢迎来到书生·端砚', opt.cx);   /* cx：对齐内容区的中线（不算侧栏） */
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    cv.classList.add('on');
    var first = !raf; until = performance.now() + (opt.ms || 3800);
    /* 第一下：从头像位置先升起一朵，随后两侧各一朵，再交给随机发射 */
    var o = opt.from; launch(o ? o.x : W / 2, H * .3); setTimeout(function () { launch(W * .25, H * .22); }, 260); setTimeout(function () { launch(W * .75, H * .26); }, 480);
    if (first) raf = requestAnimationFrame(tick);
  }
  g.FIREWORKS = { play: play };
})(window);
