/* onboard.js — 首次进入时的新手引导
   由书生（assets/pet 下的全身形象）带着走五步：任务怎么用、科研插件做什么、产物溯源、评审专家，最后给一个可以直接试的问题。
   文案站在科学家的角度：先说“对你有什么好处”，再说“怎么做”。只在第一次出现（pm-onboard），之后可在账户菜单里重新查看。 */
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
      body: '<p>你专心想科学问题，查文献、跑数据、作图、写报告这些费时的活交给我。</p><p>花一分钟，带你看看怎么让我帮上忙。</p>',
      next: '带我看看', skip: '先跳过' },
    { pose: '02-reading', target: '#cmp-box', place: 'top', motion: 'task', title: '像交代给同事一样描述任务',
      body: '<p>写清楚研究目标、手头的数据和你的要求就行。我会拆成步骤、找合适的工具去做，最后交给你报告、图表和数据文件。</p><ul class="ob-l"><li>' + icon('tPlus') + '可以附上数据、论文 PDF</li><li>' + icon('tShield') + '占用机时、改动数据这类关键决定，会先问你</li></ul>' },
    { pose: '03-observing', target: '.side a[data-nav="plugin"]', place: 'right', motion: 'plugins', title: '需要专业工具时，来科研插件',
      body: '<p>这里有覆盖文献、生物、化学材料、地球科学等领域的技能、连接器和智能体。</p><ul class="ob-l"><li>' + icon('plug') + '添加后，任务会按需自动选用</li><li>' + icon('tSlash') + '在输入框里输入 / 可以指定用哪个</li></ul>' },
    { pose: '02-reading', target: '#b-trace', place: 'top', motion: 'trace', title: '每个结果，都查得到来历',
      body: '<p>开着产物溯源，每张图、每份数据都会记下生成它的步骤、代码和数据来源。被问到“这个数怎么来的”，你能马上给出答案，也能一键重跑。</p><p class="ob-tip">在产物空间打开文件，切到「溯源」查看</p>', ctl: function () { return sw('trace', '产物溯源'); } },
    { pose: '03-observing', target: '#me-btn', place: 'right', motion: 'review', title: '让评审专家先帮你把关',
      body: '<p>任务完成后，独立的评审专家会像同行一样检查方法、证据和结论，指出问题并给出修订。你逐条决定接受还是拒绝，最终结论由你说了算。</p><p class="ob-tip">随时可以在 头像 › 设置 › 系统 › 任务 里开关</p>', ctl: function () { return sw('review', '评审专家'); } },
    { pose: '04-flow', center: true, motion: 'try', title: '准备好了，试一个问题吧',
      body: '<p>点一下下面的例子，它会填进输入框，你可以改成自己的问题。</p><div class="ob-try">'
        + EXAMPLES.map(function (q) { return '<button type="button" data-ob-try>' + q + '</button>'; }).join('') + '</div>',
      next: '开始使用' }
  ];

  // D's compact guide: one main point per step, plus essential controls/tips.
  var D_COPY = {
    welcome: { title: '你好，我是书生·端砚', body: '<p>查文献、分析数据、作图和写报告，都可以交给我。</p>' },
    task: { title: '说清楚你的研究任务', body: '<p>告诉我目标、数据和要求，我会拆解任务并交付结果。</p><ul class="ob-l"><li>' + icon('tPlus') + '可附上数据和论文 PDF</li><li>' + icon('tShield') + '关键操作会先征求你的同意</li></ul>' },
    plugins: { title: '用科研插件拓展能力', body: '<p>按需添加技能、连接器和智能体。</p><ul class="ob-l"><li>' + icon('plug') + '添加后按需自动选用</li><li>' + icon('tSlash') + '输入 / 指定插件</li></ul>' },
    trace: { title: '每个结果，都查得到来历', body: '<p>记录产物的生成步骤、代码和数据来源，支持一键重跑。</p><p class="ob-tip">产物空间 › 文件 › 溯源</p>' },
    review: { title: '让评审专家先帮你把关', body: '<p>独立评审方法、证据与结论，由你决定是否采纳修订。</p><p class="ob-tip">头像 › 设置 › 系统 › 任务</p>' },
    try: { title: '试一个问题吧', body: '<p>点击示例填入输入框，也可自行修改。</p><div class="ob-try">' + EXAMPLES.map(function (q) { return '<button type="button" data-ob-try>' + q + '</button>'; }).join('') + '</div>' }
  };

  function closeupComposer(prompt, focus) {
    var attachment = focus === 'attachment';
    return '<div class="cmp-box ob-ui-composer' + (focus === 'input' ? ' ob-ui-focus' : '') + '">'
      + (attachment ? '<span class="ob-ui-attachment">' + icon('tTable') + '实验数据.csv</span>' : '')
      + '<div class="ob-ui-input' + (prompt ? '' : ' is-placeholder') + '">' + (prompt || '输入问题（@ 引用项目文件，/ 使用技能或连接器）') + '</div>'
      + '<div class="cmp-bar ob-ui-toolbar"><span class="ob-ui-icon' + (attachment ? ' ob-ui-focus' : '') + '">' + icon('tPlus') + '</span>'
      + '<span class="ob-ui-icon' + (focus === 'plugins' ? ' ob-ui-focus' : '') + '">' + icon('tSlash') + '</span>'
      + '<span class="ob-ui-icon' + (focus !== 'trace' || setting('trace') ? ' is-active' : '') + (focus === 'trace' ? ' ob-ui-focus' : '') + '">' + icon('tBranch') + '</span>'
      + '<span class="ob-ui-option">' + icon('tShield') + '替我审批' + icon('tCaret') + '</span>'
      + '<span class="sp"></span><span class="ob-ui-option">' + icon('tModel') + '默认' + icon('tCaret') + '</span>'
      + '<span class="ob-ui-icon ob-ui-send' + (prompt ? '' : ' is-idle') + '">' + icon('tUp') + '</span></div></div>';
  }
  function closeupHome(focus) {
    return '<div class="ob-ui-window ob-ui-home"><div class="ob-ui-sidebar">' + g.LOGO_HEAD_SVG
      + '<span class="is-active">' + icon('plus') + '新建任务</span><span' + (focus === 'plugins' ? ' class="ob-ui-focus"' : '') + '>' + icon('plug') + '科研插件</span></div>'
      + '<div class="ob-ui-home-main"><b><img src="assets/sage-ui-avatar.svg?v=20261125b" alt="">研究员，今天从哪个问题开始？</b>'
      + closeupComposer('', focus) + '</div></div>';
  }
  var CLOSEUPS = {
    welcome: closeupHome('input'),
    task: closeupComposer('比较处理组和对照组的差异，并画图。', 'attachment'),
    plugins: closeupHome('plugins'),
    trace: function () {
      return '<div class="ob-ui-window ob-ui-trace-tip"><b>' + icon('tBranch') + '产物溯源</b>'
        + '<span class="ob-ui-status">' + (setting('trace') ? '已开启' : '已关闭') + '</span></div>' + closeupComposer('', 'trace');
    },
    review: function () {
      return '<div class="ob-ui-review"><div class="ob-ui-window ob-ui-account">'
        + '<span class="ob-ui-account-name"><i>研</i><b>研究员</b></span>'
        + '<span class="ob-ui-account-item ob-ui-focus">' + icon('gear') + '设置</span>'
        + '<span class="ob-ui-account-item">' + icon('compass') + '新手引导</span></div>'
        + '<div class="ob-ui-window ob-ui-task-settings"><b>系统</b><div class="ob-ui-task-group"><b>任务</b><div class="ob-ui-setting-row">'
        + '<span>评审专家</span><span class="ob-ui-switch ob-ui-focus' + (setting('review') ? ' is-on' : '') + '"><i></i></span></div></div></div></div>';
    },
    try: '<div class="ob-ui-example"><span class="ob-ui-sample ob-ui-focus">' + EXAMPLES[1] + '</span>'
      + '<div class="ob-ui-filled">' + closeupComposer(EXAMPLES[1]) + '</div></div>'
  };
  // Plan C reference lock: fine monochrome wireframes, exact projected geometry,
  // a black focal node and a white annotation chip. The mesh is schematic, not measured data.
  function wireProject(x, y, z) {
    var yaw = .55, tilt = .48;
    var u = x * Math.cos(yaw) + z * Math.sin(yaw);
    var depth = -x * Math.sin(yaw) + z * Math.cos(yaw);
    return [86 + u * 43, 82 + (y * Math.cos(tilt) - depth * Math.sin(tilt)) * 43];
  }
  function wirePath(points, cls) {
    return '<path class="' + (cls || 'ob-wire-grid') + '" d="' + points.map(function (p, i) {
      return (i ? 'L' : 'M') + p[0].toFixed(2) + ' ' + p[1].toFixed(2);
    }).join('') + '"' + (cls === 'ob-wire-active' ? ' pathLength="1"' : '') + '/>';
  }
  function wireNode(p, label) {
    return wirePath([p, [132, 28], [140, 28]], 'ob-wire-leader')
      + '<circle class="ob-wire-pulse" cx="' + p[0] + '" cy="' + p[1] + '" r="6"/>'
      + '<circle class="ob-wire-node" cx="' + p[0] + '" cy="' + p[1] + '" r="3.4"/>'
      + '<g class="ob-wire-label"><rect x="124" y="16" width="48" height="24" rx="7"/>'
      + '<text x="148" y="32" text-anchor="middle">' + label + '</text></g>';
  }
  function wireSurface(kind) {
    var result = '', steps = 9;
    function point(u, v) {
      var h = kind === 'task' ? -.55 * Math.exp(-2 * (u * u + v * v)) : -.34 * Math.cos(u * 2.3) + .23 * Math.sin(v * 2);
      return wireProject(u, h, v);
    }
    for (var axis = 0; axis < 2; axis++) {
      for (var k = 0; k <= steps; k++) {
        var fixed = -1 + 2 * k / steps, points = [];
        for (var j = 0; j <= 32; j++) {
          var t = -1 + j / 16;
          points.push(axis ? point(t, fixed) : point(fixed, t));
        }
        result += wirePath(points);
      }
    }
    var active = [];
    for (var n = 0; n <= 32; n++) active.push(point(-1 + n / 16, .32));
    return result + wirePath(active, 'ob-wire-active') + wireNode(point(.48, .32), kind === 'task' ? '数据' : '运行');
  }
  function wireSphere(review) {
    var result = '';
    function point(lat, lon) {
      return wireProject(Math.cos(lat) * Math.cos(lon), Math.sin(lat), Math.cos(lat) * Math.sin(lon));
    }
    for (var lat = -3; lat <= 3; lat++) {
      var ring = [];
      for (var j = 0; j <= 80; j++) ring.push(point(lat * Math.PI / 8, j * Math.PI / 40));
      result += wirePath(ring);
    }
    for (var lon = 0; lon < 9; lon++) {
      var meridian = [];
      for (var k = 0; k <= 80; k++) {
        var t = k * Math.PI / 40;
        meridian.push(wireProject(Math.cos(t) * Math.cos(lon * Math.PI / 9), Math.sin(t), Math.cos(t) * Math.sin(lon * Math.PI / 9)));
      }
      result += wirePath(meridian);
    }
    var active = [];
    for (var n = 0; n <= 48; n++) active.push(point(review ? -.25 : .22, n * Math.PI / 24));
    if (review) result += '<ellipse class="ob-wire-section" cx="86" cy="82" rx="52" ry="15" transform="rotate(-24 86 82)"/>';
    return result + wirePath(active, 'ob-wire-active') + wireNode(point(review ? -.25 : .22, .7), review ? '评审' : '工具');
  }
  function wireLayers() {
    var result = '';
    for (var layer = 2; layer >= 0; layer--) {
      var y = (layer - 1) * .62;
      for (var axis = 0; axis < 2; axis++) {
        for (var k = 0; k <= 6; k++) {
          var t = -.9 + .3 * k;
          result += wirePath(axis ? [wireProject(-.9, y, t), wireProject(.9, y, t)] : [wireProject(t, y, -.9), wireProject(t, y, .9)]);
        }
      }
    }
    var points = [wireProject(-.55, .62, .3), wireProject(.15, 0, .3), wireProject(.55, -.62, .3)];
    result += wirePath(points, 'ob-wire-active');
    points.forEach(function (p) { result += '<circle class="ob-wire-node" cx="' + p[0] + '" cy="' + p[1] + '" r="2.8"/>'; });
    return result + wireNode(points[2], '溯源');
  }
  function sketchArt(name) {
    if (name === 'welcome') return welcomeArt();
    var art = name === 'trace' ? wireLayers() : name === 'plugins' || name === 'review' ? wireSphere(name === 'review') : wireSurface(name);
    return '<svg class="ob-science ob-wireframe ob-science-' + name + '" viewBox="0 0 180 156" aria-hidden="true">' + art + '</svg>';
  }
  function motionPanel(name, sketch) {
    var closeup = CLOSEUPS[name];
    var art = sketch ? sketchArt(name) : '<div class="ob-ui-crop">' + (typeof closeup === 'function' ? closeup() : closeup) + '</div>';
    var replay = sketch ? '' : '<button type="button" class="ob-motion-replay" data-ob-replay aria-label="重播功能动画" title="重播功能动画">' + icon('tReplay') + '</button>';
    return '<div class="ob-motion' + (sketch ? ' is-sketch' : ' is-closeup') + '"><div class="ob-motion-scene" aria-hidden="true">' + art + '</div>'
      + replay + '</div>';
  }

  var root = null, idx = 0, back = null, demo = null;
  function build() {
    root = document.createElement('div'); root.className = 'ob'; root.hidden = true;
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'ob-t');
    root.innerHTML = '<div class="ob-mask" data-ob-mask></div><div class="ob-hole" aria-hidden="true"></div><div class="ob-card" tabindex="-1"></div><div class="ob-plan ob-plan-dock" role="group" aria-label="新手引导演示方案" hidden></div>';
    document.body.appendChild(root);
    root.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', function () { if (!root.hidden) place(); });
  }
  // Final selected welcome illustration: simple monochrome line art.
  function welcomeArt() {
    return '<span class="ob-welcome-gif" aria-hidden="true"><img src="assets/onboarding-welcome/welcome-03.gif?v=20261126w" width="640" height="854" alt=""></span>';
  }
  function syncPlanDock() {
    var dock = root.querySelector('.ob-plan-dock');
    root.classList.toggle('is-preview', !!demo);
    dock.hidden = !demo;
    dock.innerHTML = demo ? ['a', 'b', 'c'].map(function (plan) {
      return '<button type="button" data-ob-plan="' + plan + '" aria-pressed="' + (demo.plan === plan) + '">方案 ' + plan.toUpperCase() + '</button>';
    }).join('') : '';
  }
  function bannerSwitch() {
    return '<div class="ob-plan ob-banner-switch" role="group" aria-label="Banner 对比">' + ['motion', 'research'].map(function (kind) {
      return '<button type="button" data-ob-banner="' + kind + '" aria-pressed="' + (demo.banners[demo.plan] === kind) + '">' + (kind === 'motion' ? '动态' : '静态') + '</button>';
    }).join('') + '</div>';
  }
  function card() {
    var s = STEPS[idx], last = idx === STEPS.length - 1;
    var anchoredSketch = demo && (demo.plan === 'c' || demo.plan === 'b');
    var ipVideo = demo && demo.plan === 'b';
    var progress = idx > 0 && !last ? '<span class="ob-dots" aria-label="第 ' + (idx + 1) + ' 步，共 ' + STEPS.length + ' 步">' + STEPS.map(function (x, i) { return '<i' + (i === idx ? ' class="on"' : '') + '></i>'; }).join('') + '</span>' : '<span></span>';
    // Reserve the pet's intrinsic aspect ratio before its SVG loads.
    var petSize = s.pose === '04-flow' ? ' width="190" height="200"' : ' width="144" height="158"';
    var pet = anchoredSketch ? '' : '<div class="ob-pet ob-' + s.pose + '"><img src="assets/pet/' + s.pose + '.svg?v=3"' + petSize + ' alt=""></div>';
    var copy = s;
    var step = '<h2 id="ob-t">' + copy.title + '</h2>' + copy.body + (s.ctl ? '<div class="ob-ctl">' + s.ctl() + '</div>' : '');
    if (anchoredSketch && idx === 0) {
      var banner = demo.banners[demo.plan] === 'motion' ? 'banner-motion.gif' : 'banner-research.png';
      step = '<div class="ob-welcome-banner-layout"><div class="ob-welcome-banner-frame"><img class="ob-welcome-banner" src="assets/onboarding-welcome/' + banner + '?v=20261126ab" width="2048" height="1024" alt="Sage Inkstone">' + bannerSwitch() + '</div><div class="ob-welcome-banner-copy">' + step + '</div></div>';
    } else if (anchoredSketch) {
      var art = ipVideo
        ? '<div class="ob-ip-media" aria-hidden="true"><img src="assets/onboarding-ip/' + s.motion + '.gif?v=20261126h" alt="" onerror="this.hidden=true;this.nextElementSibling.hidden=false"><span class="ob-ip-pending" hidden>IP 动画待载入</span></div>'
        : sketchArt(s.motion);
      step = '<div class="ob-anchored-sketch">' + art + '<div>' + step + '</div></div>';
    }
    return pet + '<div class="ob-b">' + step
      + '<div class="ob-f">' + progress
      + '<span class="ob-acts">' + (s.skip ? '<button type="button" class="ob-q" data-ob-end>' + s.skip + '</button>' : !last ? '<button type="button" class="ob-q" data-ob-end>跳过</button>' : '')
      + (idx > 0 && !last ? '<button type="button" class="ob-q" data-ob-prev>上一步</button>' : '')
      + '<button type="button" class="ob-p" data-ob-next>' + (s.next || '下一步') + '</button></span></div></div>';
  }
  function place() {
    var s = STEPS[idx], c = root.querySelector('.ob-card'), hole = root.querySelector('.ob-hole');
    var el = s.target && document.querySelector(s.target);
    root.classList.toggle('is-plan-c', !!demo && demo.plan === 'c');
    root.classList.toggle('is-plan-b', !!demo && demo.plan === 'b');
    c.classList.toggle('is-d-examples', !!demo && (demo.plan === 'c' || demo.plan === 'b') && idx === STEPS.length - 1);
    c.classList.toggle('is-center', !el); root.classList.toggle('has-hole', !!el);
    if (!el) { c.style.left = c.style.top = ''; return; }
    var r = el.getBoundingClientRect(), pad = 6;
    hole.style.left = (r.left - pad) + 'px'; hole.style.top = (r.top - pad) + 'px'; hole.style.width = (r.width + pad * 2) + 'px'; hole.style.height = (r.height + pad * 2) + 'px';
    var w = c.offsetWidth, h = c.offsetHeight, x, y;
    if (s.place === 'right') { x = r.right + 22; y = r.top + r.height / 2 - h / 2; }
    else { x = r.left + Math.min(r.width / 2, 120) - 60; y = r.top - h - 22; if (y < 12) y = r.bottom + 22; }
    c.style.left = Math.max(12, Math.min(innerWidth - w - 12, x)) + 'px'; c.style.top = Math.max(12, Math.min(innerHeight - h - (demo ? 76 : 12), y)) + 'px';
  }
  function show(i, plan) {
    idx = i; var c = root.querySelector('.ob-card');
    if (plan && ['a','b','c'].indexOf(plan) !== -1) demo.plan = plan;
    c.classList.remove('in');
    c.innerHTML = card(); syncPlanDock();
    // Calculate final geometry before the overlay/card becomes visible.
    place(); void c.offsetWidth;
    c.classList.add('in');
    root.classList.remove('is-opening');
    (plan ? root.querySelector('.ob-plan-dock [data-ob-plan][aria-pressed="true"]') : c).focus({preventScroll: true});
  }
  function start(preview) {
    if (root && !root.hidden) return;
    if (!root) build();
    if (preview === true) demo = { plan: 'a', banners: { b: 'motion', c: 'research' }, settings: { trace: setting('trace'), review: setting('review') } };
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
    if (demo && (t = e.target.closest('[data-ob-plan]'))) {
      if (t.dataset.obPlan !== demo.plan) show(idx, t.dataset.obPlan);
      return;
    }
    if (demo && idx === 0 && demo.plan !== 'a' && (t = e.target.closest('[data-ob-banner]'))) {
      var kind = t.dataset.obBanner;
      if (kind !== 'motion' && kind !== 'research') return;
      demo.banners[demo.plan] = kind;
      var image = root.querySelector('.ob-welcome-banner');
      if (image) image.src = 'assets/onboarding-welcome/' + (kind === 'motion' ? 'banner-motion.gif' : 'banner-research.png') + '?v=20261126ab';
      [].forEach.call(root.querySelectorAll('[data-ob-banner]'), function (b) { b.setAttribute('aria-pressed', b.dataset.obBanner === kind); });
      return;
    }
    if ((t = e.target.closest('[data-ob-replay]'))) {
      var scene = t.previousElementSibling;
      scene.replaceWith(scene.cloneNode(true));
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
        if (k === 'trace' && g.TASK_TRACE) g.TASK_TRACE(on);
      }
      t.setAttribute('aria-checked', on);
      t.classList.toggle('on', on);
      t.querySelector('span').textContent = (k === 'trace' ? '产物溯源' : '评审专家') + (on ? '已开启' : '已关闭');
      var closeup = root.querySelector('.ob-ui-crop');
      if (closeup) closeup.innerHTML = CLOSEUPS[k]();
      return;
    }
  }
  function onKey(e) {
    if (!root || root.hidden) return;
    if (e.key === 'Escape') { e.stopPropagation(); end(); }
    else if (e.key === 'ArrowRight' && idx < STEPS.length - 1 && e.target.tagName !== 'BUTTON') show(idx + 1);
    else if (e.key === 'ArrowLeft' && idx > 0 && e.target.tagName !== 'BUTTON') show(idx - 1);
    else if (e.key === 'Tab') { var c = root.querySelector('.ob-card'), f = root.querySelectorAll('.ob-card button,.ob-plan-dock:not([hidden]) button'); if (!f.length) return; if (e.shiftKey && (document.activeElement === f[0] || document.activeElement === c)) { e.preventDefault(); f[f.length - 1].focus({preventScroll: true}); } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus({preventScroll: true}); } }
  }

  g.ONBOARD = { start: start, reset: function () { try { localStorage.removeItem(KEY); } catch (e) {} } };
  $('ob-demo').addEventListener('click', function () { start(true); });
  /* 公开演示站：每次打开都展示可切换 A/B/C 的方案对比引导。 */
  setTimeout(function () { start(true); }, 900);
})(window);
