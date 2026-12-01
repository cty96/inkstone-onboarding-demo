/* Plan B onboarding: welcome, task, plugins, review, first question. */
(function (g) {
  'use strict';
  var KEY = 'pm-onboard', S = g.SHELL, icon = S.icon;
  function $(id) { return document.getElementById(id); }
  function seen() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return true; } }
  function setSeen() { try { localStorage.setItem(KEY, '1'); } catch (e) {} }
  function setting(k) { return demo ? demo.settings[k] : !g.SETTINGS || g.SETTINGS.get(k) !== false; }
  function sw(k, label) { var on = setting(k); return '<button type="button" class="ob-sw' + (on ? ' on' : '') + '" role="switch" aria-checked="' + on + '" data-ob-sw="' + k + '"><i></i><span>' + label + (on ? '已开启' : '已关闭') + '</span></button>'; }

  var EXAMPLES = ['分析我上传的实验数据，找出处理组和对照组的显著差异，并画图', '检索近五年钙钛矿太阳能电池稳定性的研究，整理成综述', '预测这条蛋白序列的三维结构，并标出可能的结合位点'];
  var STEPS = [
    { pose: '04-flow', center: true, motion: 'welcome', title: '你好，我是书生·端砚',
      body: '<p>查文献、跑数据、作图写报告，都可以交给我。</p>',
      next: '带我看看' },
    { pose: '02-reading', target: '#cmp-box', place: 'top', motion: 'task', title: '描述你的研究任务',
      body: '<p>告诉我目标、数据和要求，我会拆解步骤，交付报告、图表和数据。</p><ul class="ob-l"><li>' + icon('tPlus') + '可附上数据或论文 PDF</li><li>' + icon('tShield') + '关键操作会先征求你的同意</li></ul>' },
    { pose: '03-observing', target: '.side a[data-nav="plugin"]', place: 'right', motion: 'plugins', title: '用科研插件拓展能力',
      body: '<p>按需添加技能、连接器和智能体，拓展各学科研究能力。</p><ul class="ob-l"><li>' + icon('plug') + '添加后自动选用，也可输入 / 指定</li></ul>' },
    { pose: '03-observing', target: '#me-btn', place: 'right', motion: 'review', title: '让评审专家先帮你把关',
      body: '<p>独立检查方法、证据与结论，是否采纳修订由你决定。</p><p class="ob-tip">开关位置：头像 › 设置 › 系统 › 任务</p>', ctl: function () { return sw('review', '评审专家'); } },
    { pose: '04-flow', center: true, motion: 'try', title: '从一个问题开始',
      body: '<p>选择示例填入输入框，改成自己的问题即可。</p><div class="ob-try">'
        + EXAMPLES.map(function (q) { return '<button type="button" data-ob-try>' + q + '</button>'; }).join('') + '</div>',
      next: '开始使用' }
  ];

  function illustrationApi() { return welcomeVariant === 'moon' ? g.ONBOARD_MOON_ILLUSTRATIONS : g.ONBOARD_ILLUSTRATIONS; }
  function sketchArt(name) { return illustrationApi().markup(name); }
  var stopIllustration = null;
  function playIllustration() {
    if (stopIllustration) stopIllustration();
    stopIllustration = illustrationApi().mount(root);
  }
  var root = null, idx = 0, back = null, demo = null, welcomeVariant = 'pixel';
  var WELCOME_VARIANTS = {
    pixel: { label: '像素版', file: 'welcome-sage-animated-v4.gif', width: 1280, height: 640 },
    moon: { label: '月面版', file: 'banner-motion.gif', width: 1138, height: 640 }
  };
  function build() {
    root = document.createElement('div'); root.className = 'ob'; root.hidden = true;
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'ob-t');
    root.innerHTML = '<div class="ob-mask" data-ob-mask></div><div class="ob-hole" aria-hidden="true"></div><div class="ob-card" tabindex="-1"></div><div class="ob-plan ob-plan-dock ob-welcome-variants" role="group" aria-label="欢迎页方案切换" hidden></div>';
    document.body.appendChild(root);
    root.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', function () { if (!root.hidden) place(); });
  }
  function syncPreview() {
    root.classList.toggle('is-preview', !!demo);
    var dock = root.querySelector('.ob-welcome-variants');
    dock.hidden = !demo || idx !== 0;
    dock.innerHTML = Object.keys(WELCOME_VARIANTS).map(function (key) {
      return '<button type="button" data-ob-welcome-variant="' + key + '" aria-pressed="' + (welcomeVariant === key) + '">' + WELCOME_VARIANTS[key].label + '</button>';
    }).join('');
  }
  function card() {
    var s = STEPS[idx], last = idx === STEPS.length - 1;
    var anchoredSketch = true;
    var progress = idx > 0 && !last ? '<span class="ob-dots" aria-label="第 ' + (idx + 1) + ' 步，共 ' + STEPS.length + ' 步">' + STEPS.map(function (x, i) { return '<i' + (i === idx ? ' class="on"' : '') + '></i>'; }).join('') + '</span>' : '<span></span>';
    var copy = s;
    var step = '<h2 id="ob-t">' + copy.title + '</h2>' + copy.body + (s.ctl ? '<div class="ob-ctl">' + s.ctl() + '</div>' : '');
    if (anchoredSketch && idx === 0) {
      var banner = WELCOME_VARIANTS[welcomeVariant];
      step = '<div class="ob-welcome-banner-layout"><div class="ob-welcome-banner-frame"><img class="ob-welcome-banner" src="assets/onboarding-welcome/' + banner.file + '?v=20261201" width="' + banner.width + '" height="' + banner.height + '" alt="Sage Inkstone — For better research"><button type="button" class="ob-welcome-close" data-ob-end aria-label="关闭新手引导" title="关闭">' + icon('close') + '</button></div><div class="ob-welcome-banner-copy">' + step + '</div></div>';
    } else if (anchoredSketch) {
      var art = sketchArt(s.motion);
      step = '<div class="ob-anchored-sketch">' + art + '<div class="ob-guide-copy">' + step + '</div></div>';
    }
    return '<div class="ob-b">' + step
      + '<div class="ob-f">' + progress
      + '<span class="ob-acts">' + (idx > 0 && !last ? '<button type="button" class="ob-q" data-ob-end>跳过</button>' : '')
      + (idx > 0 && !last ? '<button type="button" class="ob-q" data-ob-prev>上一步</button>' : '')
      + '<button type="button" class="ob-p" data-ob-next>' + (s.next || '下一步') + '</button></span></div></div>';
  }
  function place() {
    var s = STEPS[idx], c = root.querySelector('.ob-card'), hole = root.querySelector('.ob-hole');
    var el = s.target && document.querySelector(s.target);
    root.classList.add('is-plan-c');
    c.classList.toggle('is-d-examples', idx === STEPS.length - 1);
    c.classList.toggle('is-center', !el); root.classList.toggle('has-hole', !!el);
    if (!el) { c.style.left = c.style.top = ''; return; }
    var r = el.getBoundingClientRect(), pad = 6;
    hole.style.left = (r.left - pad) + 'px'; hole.style.top = (r.top - pad) + 'px'; hole.style.width = (r.width + pad * 2) + 'px'; hole.style.height = (r.height + pad * 2) + 'px';
    var w = c.offsetWidth, h = c.offsetHeight, x, y;
    if (s.place === 'right') { x = r.right + 22; y = r.top + r.height / 2 - h / 2; }
    else { x = r.left + Math.min(r.width / 2, 120) - 60; y = r.top - h - 22; if (y < 12) y = r.bottom + 22; }
    c.style.left = Math.max(12, Math.min(innerWidth - w - 12, x)) + 'px'; c.style.top = Math.max(12, Math.min(innerHeight - h - (demo ? 76 : 12), y)) + 'px';
  }
  function show(i) {
    if (stopIllustration) { stopIllustration(); stopIllustration = null; }
    idx = i; var c = root.querySelector('.ob-card');
    c.classList.remove('in');
    c.innerHTML = card(); syncPreview();
    // Calculate final geometry before the overlay/card becomes visible.
    place(); void c.offsetWidth;
    c.classList.add('in');
    root.classList.remove('is-opening');
    playIllustration();
    c.focus({preventScroll: true});
  }
  function start(preview) {
    if (g.NPS_DEMO && g.NPS_DEMO.isOpen()) g.NPS_DEMO.close();
    if (root && !root.hidden) return;
    if (!root) build();
    if (preview === true) demo = { plan: 'c', settings: { review: setting('review') } };
    var navigateHome = location.hash !== '#new' && g.onShellNav;
    back = document.activeElement;
    root.classList.add('is-opening'); root.hidden = false;
    document.documentElement.classList.add('ob-on');
    if (g.DOTFIELD && g.DOTFIELD.pause) g.DOTFIELD.pause();
    if (navigateHome) {
      location.hash = '#new';
      setTimeout(function () { if (!root.hidden) show(0); }, 60);
    } else show(0);
  }
  function end() {
    if (stopIllustration) { stopIllustration(); stopIllustration = null; }
    var wasDemo = !!demo;
    if (!wasDemo) setSeen();
    demo = null; root.hidden = true; root.classList.remove('is-opening');
    document.documentElement.classList.remove('ob-on');
    if (g.DOTFIELD && g.DOTFIELD.resume) g.DOTFIELD.resume();
    if (wasDemo && back && back.focus) { back.focus({preventScroll: true}); return; }
    var ta = $('ta'); if (ta) ta.focus({preventScroll: true}); else if (back && back.focus) back.focus({preventScroll: true});
  }
  function onClick(e) {
    var t;
    if (idx === 0 && (t = e.target.closest('[data-ob-welcome-variant]'))) {
      var variant = t.dataset.obWelcomeVariant;
      if (WELCOME_VARIANTS[variant] && welcomeVariant !== variant) {
        welcomeVariant = variant;
        var image = root.querySelector('.ob-welcome-banner'), banner = WELCOME_VARIANTS[variant];
        image.width = banner.width; image.height = banner.height;
        image.src = 'assets/onboarding-welcome/' + banner.file + '?v=20261201';
        syncPreview(); place();
        root.querySelector('[data-ob-welcome-variant="' + variant + '"]').focus({preventScroll:true});
      }
      return;
    }
    if (e.target.closest('[data-ob-end]')) { end(); return; }
    if (e.target.closest('[data-ob-prev]')) { show(Math.max(0, idx - 1)); return; }
    if (e.target.closest('[data-ob-next]')) { if (idx < STEPS.length - 1) show(idx + 1); else end(); return; }
    if ((t = e.target.closest('[data-ob-try]'))) { var ta = $('ta'); end(); if (ta) { ta.value = t.textContent; ta.dispatchEvent(new Event('input', { bubbles: true })); ta.focus(); } return; }
    if ((t = e.target.closest('[data-ob-sw]'))) {
      var k = t.dataset.obSw, on = !setting(k);
      if (demo) demo.settings[k] = on;
      else {
        if (g.SETTINGS) g.SETTINGS.set(k, on);
      }
      t.setAttribute('aria-checked', on);
      t.classList.toggle('on', on);
      t.querySelector('span').textContent = '评审专家' + (on ? '已开启' : '已关闭');
      return;
    }
  }
  function onKey(e) {
    if (!root || root.hidden) return;
    if (e.key === 'Escape') { e.stopPropagation(); end(); }
    else if (e.key === 'ArrowRight' && idx < STEPS.length - 1 && e.target.tagName !== 'BUTTON') show(idx + 1);
    else if (e.key === 'ArrowLeft' && idx > 0 && e.target.tagName !== 'BUTTON') show(idx - 1);
    else if (e.key === 'Tab') { var c = root.querySelector('.ob-card'), f = root.querySelectorAll('.ob-card button,.ob-welcome-variants:not([hidden]) button'); if (!f.length) return; if (e.shiftKey && (document.activeElement === f[0] || document.activeElement === c)) { e.preventDefault(); f[f.length - 1].focus({preventScroll: true}); } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus({preventScroll: true}); } }
  }

  g.ONBOARD = { start: start, close: function () { if (root && !root.hidden) end(); }, reset: function () { try { localStorage.removeItem(KEY); } catch (e) {} } };
  $('ob-demo').addEventListener('click', function () { start(true); });
  /* 公开演示站：每次打开都展示当前方案的五步引导。 */
  if (!new URLSearchParams(location.search).has('nps')) setTimeout(function () { if (!g.NPS_DEMO || !g.NPS_DEMO.isOpen()) start(true); }, 900);
})(window);
