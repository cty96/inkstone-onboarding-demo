/* task.js — 新建任务首页：模式切换、输入框、“/”选择技能与连接器、页面切换 */
(function () {
  'use strict';
  var M = window.MARKET, S = SHELL, icon = S.icon, esc = M.esc;
  var $ = function (id) { return document.getElementById(id); };
  var ta = $('ta'), slash = $('slash'), att = $('att');
  var st = { mode: 'research', dismissed: '', att: [], sel: 0, opts: [], slashFrom: -1 };
  var comp = document.querySelector('.composer'), compHome = comp.parentNode, HOME_PH = ta.placeholder, now = { view: null, id: null };
  /* 任务类型：按“结果”命名（A）。文案中的能力与用时为原型示例，需与实际服务能力核对 */
  var MODES = {
    research: { n: '研究任务', desc: '调用技能与数据服务，产出报告、图表与数据文件，并经过独立评审',
      fit: '文献调研、数据分析、仿真计算、写报告或论文', does: '规划步骤，调用技能、连接器与智能体，过程可追溯', out: '报告、图表、数据文件，附可核查的引用', time: '几分钟到几十分钟' },
    quick: { n: '快速问答', desc: '直接回答概念、方法、公式与代码问题，几秒即可',
      fit: '概念解释、方法选择、公式推导、改一段代码', does: '直接作答，不调用外部工具', out: '一段回答', time: '几秒到一分钟' }
  };

  // 图标
  [].forEach.call(document.querySelectorAll('.mi[data-i]'), function (e) { e.innerHTML = icon(e.dataset.i); });
  // 灵感微特效：头像旁三颗四角星轮流闪烁；进入页面、开始输入时一起闪一下
  (function () {
    var star = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5c.5 4.9 2.6 7.9 10.5 10.5-7.9 2.6-10 5.6-10.5 10.5-.5-4.9-2.6-7.9-10.5-10.5C9.4 9.4 11.5 6.4 12 1.5z"/></svg>';
    var sparks = ['s1', 's2 gold', 's3'].map(function (c) { return '<i class="spark ' + c + '">' + star + '</i>'; }).join('');
    $('planet').insertAdjacentHTML('beforeend', sparks);
  })();
  // 迸闪结束后移除 burst，让平时的轻晃动画接管
  var burstT; function burst() { var p = $('planet'); clearTimeout(burstT); p.classList.remove('burst'); void p.offsetWidth; p.classList.add('burst'); burstT = setTimeout(function () { p.classList.remove('burst'); }, 1100); }
  var typedOnce = false;
  /* 彩蛋：点头像放一场烟花，欢迎来到端砚 */
  $('planet').addEventListener('click', function () { burst(); var r = this.getBoundingClientRect(), m = ($('taskview') || document.body).getBoundingClientRect(); if (window.FIREWORKS) window.FIREWORKS.play({ from: { x: r.left + r.width / 2, y: r.top }, cx: m.left + m.width / 2 }); });

  /* ---------- 标题打字机：逐字显现 + 闪烁光标；预留每个字的位置，避免布局跳动 ---------- */
  /* 问候语：每次进入随机一句，不与上一次重复；部分与时段相关。保持 ≤15 字，简短、温暖 */
  var GREET = {
    any: ['研究员，今天从哪个问题开始？', '今天想弄明白什么？', '有什么卡住了？说给我听听', '慢慢来，好问题值得等待', '欢迎回来，上次的灵感还在吗？',
          '每个发现，都从好奇开始', '想到什么，先写下来吧', '今天的实验还顺利吗？', '别急，我们一起把问题想清楚', '你好呀，今天研究点什么？',
          '再小的想法，也值得试一试', '今天也辛苦了，想聊点什么？'],
    morning: ['早上好，新的一天从好问题开始', '早安，研究员，今天想做什么？'],
    noon: ['午饭吃了吗？我们继续吧', '午后好，来点新想法？'],
    evening: ['傍晚好，今天收获了什么？', '晚上好，还在想那个问题吗？'],
    night: ['夜深了，想法记下，明天再说', '这么晚还在思考，辛苦了'],
    weekend: ['周末也在想研究？先说说看', '周末愉快，轻松聊聊也好']
  };
  function pickGreeting() {
    var d = new Date(), h = d.getHours(), slot = h >= 5 && h < 11 ? 'morning' : h >= 11 && h < 14 ? 'noon' : h >= 17 && h < 22 ? 'evening' : (h >= 22 || h < 5) ? 'night' : null;
    var pool = GREET.any.slice();
    if (slot) pool = pool.concat(GREET[slot], GREET[slot]);            // 时段问候权重加倍
    if (d.getDay() === 0 || d.getDay() === 6) pool = pool.concat(GREET.weekend);
    var last; try { last = sessionStorage.getItem('pm-greet'); } catch (e) {}
    var cand = pool.filter(function (x) { return x !== last; });
    var g = cand[Math.floor(Math.random() * cand.length)];
    try { sessionStorage.setItem('pm-greet', g); } catch (e) {}
    return g;
  }
  /* 打字机：全句预先占位，光标绝对定位，字体就绪后再逐字淡入。 */
  function typewrite(el, text, done) {
    clearTimeout(el._tw);
    var run = el._twRun = (el._twRun || 0) + 1;
    el.setAttribute('aria-label', text);
    el.classList.remove('typed', 'typing', 'preparing');
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { el.textContent = text; el.classList.add('typed'); if (done) done(); return; }
    el.innerHTML = text.split('').map(function (c) { return '<span class="ch" aria-hidden="true">' + esc(c) + '</span>'; }).join('') + '<span class="caret" aria-hidden="true"></span>';
    var chs = el.querySelectorAll('.ch'), caret = el.querySelector('.caret'), i = 0;
    function step() {
      if (run !== el._twRun) return;
      if (!caret.isConnected) { el.classList.remove('typing', 'preparing'); el.classList.add('typed'); return; }
      if (i < chs.length) {
        var ch = chs[i], c = ch.textContent;
        ch.classList.add('on');
        // Out-of-flow cursor: moving it never changes text width, line breaks or baseline.
        ch.appendChild(caret);
        i++;
        el._tw = setTimeout(step, /[，。？！,?]/.test(c) ? 260 : 75);
      } else {
        if (done) done();
        el._tw = setTimeout(function () { if (run === el._twRun) { el.classList.remove('typing'); el.classList.add('typed'); } }, 1400);
      }
    }
    function begin() {
      if (run !== el._twRun || !caret.isConnected) return;
      el.classList.remove('preparing');
      el.classList.add('typing');
      step();
    }
    // Noto Serif SC uses multiple local font subsets. Wait for this sentence's
    // actual glyphs so a fallback-to-serif swap cannot move the heading mid-type.
    try {
      if (document.fonts && document.fonts.load) {
        var font = getComputedStyle(el).fontWeight + ' ' + getComputedStyle(el).fontSize + ' "Noto Serif SC"';
        if (!document.fonts.check(font, text)) {
          el.classList.add('preparing');
          document.fonts.load(font, text).then(begin, begin);
          return;
        }
      }
    } catch (e) {}
    begin();
  }
  var H = document.querySelector('.task-h');
  function typeTitle() { typewrite(H, pickGreeting(), burst); }
  // 插件页标题：只在首次出现时打字
  var heroTyped = false;
  function typeHero() {}   // 插件页标题按页签显示（精选推荐 / 全部技能…），不再做打字效果

  /* ---------- 页面切换（侧栏「新建任务」/「插件」） ---------- */
  var BRAND = '书生·端砚｜', EMBED = document.documentElement.dataset.embed === '1';
  function show(view, id) {
    if (now.view === view && now.id === (id || null)) return;
    var prev = now.view, task = view === 'task', chat = view === 'chat';
    now = { view: view, id: id || null };
    $('taskview').hidden = !task; $('main').hidden = view !== 'plugin'; $('chatview').hidden = !chat;
    S.setActive(chat ? '' : task ? 'task' : 'plugin');
    if (task && prev !== 'task' && window.DOTFIELD) requestAnimationFrame(function () { DOTFIELD.play(); });
    closeMenus(); closeSlash();
    if (chat) {
      $('chat-dock-slot').appendChild(comp); ta.rows = 1; ta.placeholder = '继续追问，或说明要如何调整（@ 引用本任务的文件）';
      CHAT.open(id); document.title = BRAND + CHAT.title(id);
      /* 嵌入时不抢焦点，否则外层报告会被滚到演示窗口 */
      if (!EMBED) setTimeout(function () { ta.focus(); }, 30);
    } else {
      if (prev === 'chat') { CHAT.close(); compHome.insertBefore(comp, document.getElementById('home-suggestions')); ta.rows = 3; ta.placeholder = HOME_PH; }
      document.title = BRAND + (task ? '新建任务' : '科研插件');
      if (task) { if (!EMBED) setTimeout(function () { if (!document.documentElement.classList.contains('ob-on')) ta.focus({preventScroll: true}); }, 30); typeTitle(); } else typeHero();
    }
    sync();
    if (window.ONBOARD && ONBOARD.onNavigate) ONBOARD.onNavigate(view,id);
  }
  /* 路由：#new 新建 / #chat/<id> 对话 / 无 hash 插件。go 写入历史，浏览器返回键由 route 处理 */
  function go(view, id) {
    var url = view === 'chat' ? '#chat/' + id : view === 'task' ? '#new' : location.pathname + location.search;
    try { if (EMBED) history.replaceState(null, '', url); else history.pushState(null, '', url); } catch (e) {}
    show(view, id);
  }
  function route() {
    var h = location.hash, m = h.match(/^#chat\/(.+)$/);
    if (m && CHAT.has(m[1])) { show('chat', m[1]); return; }
    if (m) { try { history.replaceState(null, '', '#new'); } catch (e) {} show('task'); return; }
    show(h === '#new' ? 'task' : 'plugin');
  }
  window.onShellNav = go;
  window.addEventListener('hashchange', route);
  window.addEventListener('popstate', route);
  route();
  CHAT.setOnChange(sync);

  /* ---------- 模式 ---------- */
  function setMode(m) {
    st.mode = m;
    checkIntent();
  }
  /* 首页不再展示「研究任务 / 快速问答」切换与说明，新任务默认按研究任务创建 */


  /* 输入后的意图判断与切换建议（C）。原型用关键词规则；上线可替换为后端分类 */
  var R_WORDS = /(分析|统计|数据|综述|调研|检索文献|文献|报告|撰写|写一|写篇|论文|生成|绘制|作图|画图|图表|预测|仿真|模拟|设计|筛选|对比|比较|复现|批量|实验|方案|计算.{0,6}(并|然后|再)|\.csv|\.xlsx|\.pdf|data\/|上传)/g;
  var Q_WORDS = /^(什么是|.{0,8}是什么|为什么|为何|怎么理解|如何理解|解释|.{0,10}的区别|.{0,10}的含义|.{0,10}的定义|.{0,10}公式|.{0,6}怎么读|这个.{0,6}对吗)/;
  function classify(text) {
    var t = text.trim(); if (t.length < 6 && !st.att.length) return null;
    var r = (t.match(R_WORDS) || []).length + (st.att.length ? 2 : 0) + (t.length > 80 ? 1 : 0);
    if (r >= 2) return 'research';
    if (r === 0 && (Q_WORDS.test(t) || (t.length <= 30 && /[？?]$/.test(t)))) return 'quick';
    return null;
  }
  function checkIntent() {
    var box = $('intent'), want = null; /* 模式切换入口已去掉，不再提示「改为…」；恢复时改回 classify(ta.value) */
    if (!want || want === st.mode || st.dismissed === want + '|' + ta.value.slice(0, 12)) { box.hidden = true; return; }
    var m = MODES[want];
    box.innerHTML = '<span class="mi">' + icon(want === 'research' ? 'tScope' : 'tBolt') + '</span>'
      + '<span class="it-t">' + (want === 'research' ? '这看起来是一项研究任务：会调用技能与数据服务，产出报告，并经过独立评审。' : '这像是一个快速问题，直接回答几秒就好。') + '</span>'
      + '<button type="button" class="it-go" data-switch="' + want + '">改为' + m.n + '</button><button type="button" class="it-x" aria-label="不用了">' + icon('close') + '</button>';
    box.dataset.want = want; box.hidden = false;
  }
  $('intent').addEventListener('click', function (e) {
    var b = e.target.closest('[data-switch]'); if (b) { setMode(b.dataset.switch); ta.focus(); return; }
    if (e.target.closest('.it-x')) { st.dismissed = this.dataset.want + '|' + ta.value.slice(0, 12); this.hidden = true; ta.focus(); }
  });
  var intentT; function queueIntent() { clearTimeout(intentT); intentT = setTimeout(checkIntent, 450); }
  /* ---------- 输入框 ---------- */
  function autosize() { ta.style.height = 'auto'; ta.style.height = Math.min(ta.scrollHeight, 320) + 'px'; }
  function sync() {
    var b = $('b-send'), uploading = st.att.some(function (a) { return a.kind === 'upload' && a.pct < 100; }), has = !uploading && (!!ta.value.trim() || st.att.length > 0), stop = now.view === 'chat' && !has && !uploading && CHAT.running(now.id);
    b.disabled = !has && !stop; b.classList.toggle('is-stop', stop); b.setAttribute('aria-label', stop ? '停止' : uploading ? '文件上传中' : '发送'); b.title = uploading ? '文件上传完成后才能发送' : '';
    autosize();
  }
  ta.addEventListener('input', function () { sync(); checkSlash(); queueIntent(); if (!typedOnce && ta.value.trim()) { typedOnce = true; burst(); } if (!ta.value.trim()) typedOnce = false; });

  /* ---------- 已选的技能 / 连接器 ---------- */
  /* 上传的文件在前，做成文件卡（图标 + 文件名 + 大小 + 移除）；技能 / 连接器 / 智能体仍是小标签 */
  function drawAtt() {
    var ups = st.att.map(function (a, i) { return [a, i]; }).filter(function (x) { return x[0].kind === 'upload'; });
    att.innerHTML = (ups.length ? '<div class="fcards">' + ups.map(function (x) {
      var a = x[0], up = a.pct < 100;
      /* 与气泡上方的文件卡同一样式：一行，类型图标 + 文件名；上传中图标位换成进度环，卡片底边有一条细进度线。
         图片也用图片类型图标（缩略图在白底图片上会像空框），悬停时在卡片上方浮出预览 */
      return '<span class="fcard is-sent is-edit' + (up ? ' is-up' : '') + '" data-up="' + esc(a.id) + '" title="' + esc(a.name) + ' · ' + S.fileSize(a.size) + (up ? ' · 上传中' : '') + '">'
        + (up ? '<span class="f-ring" aria-hidden="true"><svg viewBox="0 0 24 24"><circle class="tr" cx="12" cy="12" r="9"/><circle class="pr" cx="12" cy="12" r="9" style="stroke-dashoffset:' + (56.55 * (1 - a.pct / 100)).toFixed(2) + '"/></svg></span>' : S.fileIcon(a.ext))
        + '<span class="f-n"><b>' + esc(a.name) + '</b></span>' + (up ? '<em class="f-pct">' + Math.round(a.pct) + '%</em>' : '')
        + '<button type="button" data-rm="' + x[1] + '" aria-label="' + (up ? '取消上传 ' : '移除 ') + esc(a.name) + '">' + icon('close') + '</button>'
        + (up ? '<i class="f-bar" style="width:' + a.pct + '%"></i>' : '')
        + (!up && a.url ? '<span class="f-peek" aria-hidden="true"><img src="' + a.url + '" alt=""></span>' : '') + '</span>';
    }).join('') + '</div>' : '') + st.att.map(function (a, i) {
      if (a.kind === 'upload') return '';
      return '<span class="tag' + (a.kind === 'scp' ? ' scp' : a.kind === 'agent' ? ' agent' : a.kind === 'file' ? ' file' : '') + '">' + ({ scp: '连接器 · ', agent: '智能体 · ', skill: '技能 · ', file: '文件 · ' })[a.kind] + esc(a.name) + '<button type="button" data-rm="' + i + '" aria-label="移除">×</button></span>';
    }).join('');
    sync();
  }
  att.addEventListener('click', function (e) { var b = e.target.closest('[data-rm]'); if (!b) return; st.att.splice(+b.dataset.rm, 1); drawAtt(); ta.focus(); });
  function attach(kind, id) {
    var key = kind + id; if (st.att.some(function (a) { return a.kind + a.id === key; })) return;
    var name = kind === 'file' ? id : kind === 'scp' ? M.scpById[String(id)].title : kind === 'agent' ? (M.AG.filter(function (a) { return a.id === id; })[0] || {}).name : (M.SK.filter(function (s) { return s.id === +id; })[0] || {}).zh;
    st.att.push({ kind: kind, id: id, name: name }); drawAtt(); if (typeof queueIntent === 'function') queueIntent();
  }

  /* ---------- “/” 选择：我的插件优先，其次精选，再其次其他可用；连接器只列可用的 ---------- */
  function checkSlash() {
    var pos = ta.selectionStart, before = ta.value.slice(0, pos), m = before.match(/(^|\s)\/([^\s/]*)$/);
    /* 任务对话里输入 @：引用这个任务的产物和上传过的文件；与「/」同一个弹层、同一套键盘操作 */
    var am = now.view === 'chat' && window.CHAT && CHAT.mentions ? before.match(/(^|\s)@([^\s@]*)$/) : null;
    if (am) { st.slashFrom = pos - am[2].length - 1; openAt(am[2]); return; }
    if (!m) { closeSlash(); return; }
    st.slashFrom = pos - m[2].length - 1; openSlash(m[2]);
  }
  function openAt(q) {
    q = (q || '').toLowerCase();
    var all = CHAT.mentions(), used = {}; st.att.forEach(function (a) { if (a.kind === 'file') used[a.id] = 1; });
    function hit(f) { return !q || (f.name + ' ' + f.sub).toLowerCase().indexOf(q) >= 0; }
    var arts = all.arts.filter(hit), ups = all.ups.filter(hit), n = 0;
    st.opts = arts.concat(ups).map(function (f) { return { kind: 'file', id: f.name }; }); st.sel = 0;
    function row(f) {
      return '<div class="opt" role="option" data-i="' + (n++) + '"><span class="ico f">' + f.icon + '</span><div><b>' + esc(f.name) + (f.main ? '<em class="main-t">主产物</em>' : '') + (used[f.name] ? '<em class="mine">已引用</em>' : '') + '</b><span>' + esc(f.sub || '') + '</span></div></div>';
    }
    var h = '';
    if (arts.length) h += '<div class="grp">本任务产物</div>' + arts.map(row).join('');
    if (ups.length) h += '<div class="grp">本任务上传</div>' + ups.map(row).join('');
    if (!st.opts.length) h = '<div class="empty-s">' + (q ? '没有匹配的文件' : '这个任务还没有产物或上传的文件') + '</div>';
    h += '<div class="hint-s"><span>↑↓ 选择 · Enter 引用 · Esc 关闭</span><span>继续输入可筛选</span></div>';
    slash.innerHTML = h; slash.hidden = false; hi();
  }
  function rank(s, q, mine) { var z = (s.zh + ' ' + s.slug + ' ' + M.intro(s)).toLowerCase(); if (q && z.indexOf(q) < 0) return -1; return (mine[s.id] ? 0 : 10) + (s.rec ? 0 : 5) + ((s.zh || '').toLowerCase().indexOf(q) >= 0 ? 0 : 2); }
  function openSlash(q) {
    q = (q || '').toLowerCase();
    var mine = M.added();
    var sk = M.SK.filter(function (s) { return M.USABLE[s.decision] && (q || mine[s.id] || s.rec === '主推' || s.rec === '场景推荐'); })
      .map(function (s) { return [s, rank(s, q, mine)]; }).filter(function (x) { return x[1] >= 0; })
      .sort(function (a, b) { return a[1] - b[1] || M.order(a[0]) - M.order(b[0]); }).slice(0, q ? 8 : 6).map(function (x) { return x[0]; });
    var sc = M.SC.filter(function (p) { return !M.svcDown(p) && (!q || (p.title + ' ' + (M.SI[p.id] || '') + ' ' + p.domain).toLowerCase().indexOf(q) >= 0); }).slice(0, q ? 4 : 3);
    st.opts = sk.map(function (s) { return { kind: 'skill', id: s.id }; }).concat(sc.map(function (p) { return { kind: 'scp', id: p.id }; }));
    st.sel = 0;
    var h = '';
    /* 已添加的技能排在前面，用分组标题区分「我的技能」和「推荐技能」，不在每一行上打「已添加」 */
    var skRow = function (s, i) { return '<div class="opt" role="option" data-i="' + i + '"><span class="ico ' + M.CLR[M.suiteOf(s)] + '">' + icon(M.ICO[M.sub(s)] || 'spark') + '</span><div><b>' + esc(s.zh) + '</b><span>' + esc(M.intro(s)) + '</span></div></div>'; };
    var nMine = sk.filter(function (s) { return mine[s.id]; }).length;
    sk.forEach(function (s, i) {
      if (i === 0 && nMine) h += '<div class="grp">我的技能</div>';
      if (i === nMine) h += '<div class="grp">' + (q ? (nMine ? '其他技能' : '技能') : '推荐技能') + '</div>';
      h += skRow(s, i);
    });
    if (sc.length) h += '<div class="grp">连接器</div>' + sc.map(function (p, j) {
      return '<div class="opt" role="option" data-i="' + (sk.length + j) + '"><span class="mono sm ' + (M.DOM_CLR[p.domain] || 'c2') + '">' + esc(M.mono(p.title)) + '</span><div><b>' + esc(p.title) + '</b><span>' + esc(M.SI[p.id] || p.domain) + '</span></div></div>'; }).join('');
    if (!st.opts.length) h = '<div class="empty-s">没有匹配的技能或连接器</div>';
    h += '<div class="hint-s"><span>↑↓ 选择 · Enter 确认 · Esc 关闭</span><span>继续输入可筛选</span></div>';
    slash.innerHTML = h; slash.hidden = false; hi();
  }
  function hi() { [].forEach.call(slash.querySelectorAll('.opt'), function (o) { o.classList.toggle('on', +o.dataset.i === st.sel); if (+o.dataset.i === st.sel) o.scrollIntoView({ block: 'nearest' }); }); }
  function closeSlash() { slash.hidden = true; st.opts = []; }
  function pick(i) {
    var o = st.opts[i]; if (!o) return;
    if (st.slashFrom >= 0) { ta.value = ta.value.slice(0, st.slashFrom) + ta.value.slice(ta.selectionStart); ta.selectionStart = ta.selectionEnd = st.slashFrom; }
    attach(o.kind, o.id); closeSlash(); ta.focus(); sync();
  }
  slash.addEventListener('mousedown', function (e) { var o = e.target.closest('.opt'); if (!o) return; e.preventDefault(); pick(+o.dataset.i); });
  ta.addEventListener('keydown', function (e) {
    if (!slash.hidden && st.opts.length) {
      if (e.key === 'ArrowDown') { e.preventDefault(); st.sel = (st.sel + 1) % st.opts.length; hi(); return; }
      if (e.key === 'ArrowUp') { e.preventDefault(); st.sel = (st.sel - 1 + st.opts.length) % st.opts.length; hi(); return; }
      if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); pick(st.sel); return; }
    }
    if (e.key === 'Escape') { closeSlash(); return; }
    if (e.key === 'Enter' && !e.shiftKey && slash.hidden && !e.isComposing) { e.preventDefault(); if (!$('b-send').classList.contains('is-stop')) send(); }
  });
  ta.addEventListener('blur', function () { setTimeout(closeSlash, 120); });
  $('b-skill').addEventListener('click', function () {
    var p = ta.selectionStart, v = ta.value, pre = p > 0 && !/\s/.test(v[p - 1]) ? ' /' : '/';
    ta.value = v.slice(0, p) + pre + v.slice(p); ta.focus(); ta.selectionStart = ta.selectionEnd = p + pre.length; checkSlash();
  });
  /* 上传：「+」打开系统文件选择（可多选），也支持把文件拖进输入框；图片显示缩略图，其余显示带扩展名的文件图标 */
  var picker = document.createElement('input'); picker.type = 'file'; picker.multiple = true; picker.hidden = true; document.body.appendChild(picker);
  function addFiles(list) {
    [].forEach.call(list || [], function (f) {
      var ext = (f.name.match(/\.([^.]+)$/) || [, ''])[1].toLowerCase(), id = f.name + ':' + f.size;
      if (st.att.some(function (a) { return a.kind === 'upload' && a.id === id; })) return;
      var a = { kind: 'upload', id: id, name: f.name, ext: ext, size: f.size, url: /^image\//.test(f.type) ? URL.createObjectURL(f) : '', pct: 0 };
      st.att.push(a); fakeUpload(a);
    });
    drawAtt(); ta.focus();
  }
  /* 原型里模拟上传进度：按文件大小估算 0.8–2.4 秒，进度先快后慢；只更新进度环和进度线，完成后再整体重画 */
  function fakeUpload(a) {
    var dur = Math.min(2400, 800 + a.size / 4000), t0 = performance.now();
    (function tick(now) {
      if (st.att.indexOf(a) < 0) return;                       // 已取消
      var p = Math.min(1, (now - t0) / dur); a.pct = Math.min(99, 100 * (1 - Math.pow(1 - p, 2)));
      var el = att.querySelector('[data-up="' + a.id.replace(/"/g, '\\"') + '"]');
      if (p >= 1) { a.pct = 100; drawAtt(); return; }
      if (el) { var r = el.querySelector('.pr'), b = el.querySelector('.f-bar'), t = el.querySelector('.f-pct'); if (r) r.style.strokeDashoffset = (56.55 * (1 - a.pct / 100)).toFixed(2); if (b) b.style.width = a.pct + '%'; if (t) t.textContent = Math.round(a.pct) + '%'; }
      requestAnimationFrame(tick);
    })(t0);
  }
  $('b-plus').addEventListener('click', function () { picker.value = ''; picker.click(); });
  picker.addEventListener('change', function () { addFiles(picker.files); });
  var box = $('cmp-box');
  box.addEventListener('dragover', function (e) { if (e.dataTransfer && [].indexOf.call(e.dataTransfer.types, 'Files') >= 0) { e.preventDefault(); box.classList.add('is-drop'); } });
  box.addEventListener('dragleave', function (e) { if (!box.contains(e.relatedTarget)) box.classList.remove('is-drop'); });
  box.addEventListener('drop', function (e) { if (!e.dataTransfer || !e.dataTransfer.files.length) return; e.preventDefault(); box.classList.remove('is-drop'); addFiles(e.dataTransfer.files); });

  /* ---------- 下拉：审批方式 / 模型 / 项目 ---------- */
  var PROJ = ['科学研究', '生命科学-1', '通用模板', '物质科学', '生命科学-22', '生命科学', 'general'];
  /* 项目菜单：与模型菜单同一套样式（图标 + 名称 + 选中对勾）。每个项目用文件夹图标（general 与侧栏一致用地球），
     「不选择项目」用虚线文件夹，一眼能和具体项目区分；项目多时顶部可以搜索，底部是「新建项目」 */
  var NO_PROJ_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path stroke-dasharray="2.6 2.4" d="M3.5 18V6.5c0-.6.4-1 1-1h4l2 2h9c.6 0 1 .4 1 1V18c0 .6-.4 1-1 1h-15c-.6 0-1-.4-1-1z"/></svg>';
  function projMenu() {
    if (window.SHELL && SHELL.projects) PROJ = SHELL.projects();
    var cur = $('proj-t').textContent, none = cur === '选择项目';
    function row(v, ic, name, sub) {
      var on = v ? v === cur : none;
      return '<button type="button" role="option" data-v="' + esc(v) + '" aria-selected="' + on + '"' + (on ? ' class="on"' : '') + '><span class="mm-ic">' + ic + '</span><span class="mm-n">' + esc(name) + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span><span class="mm-ck">' + icon('tCheck') + '</span></button>';
    }
    $('m-proj').innerHTML = (PROJ.length > 6 ? '<label class="pm-s">' + icon('search') + '<input type="text" placeholder="搜索项目" aria-label="搜索项目" data-pm-q></label>' : '')
      + '<div class="pm-l" role="listbox" aria-label="选择项目">' + row('', NO_PROJ_IC, '不选择项目', '任务产物保存在默认位置')
      + PROJ.map(function (p) { return row(p, icon(p === 'general' ? 'globe' : 'tFolder'), p); }).join('')
      + '<p class="pm-e" hidden>没有匹配的项目</p></div>'
      + '<i class="pm-div"></i><button type="button" class="pm-new" data-pm-new><span class="mm-ic">' + icon('plusS') + '</span><span class="mm-n">新建项目</span></button>';
  }
  projMenu();
  $('m-proj').classList.add('mm', 'pm');
  $('m-proj').addEventListener('input', function (e) {
    if (!e.target.matches('[data-pm-q]')) return;
    var q = e.target.value.trim().toLowerCase(), n = 0;
    [].forEach.call(this.querySelectorAll('.pm-l button[data-v]'), function (b) { var show = !q || (b.dataset.v && b.dataset.v.toLowerCase().indexOf(q) >= 0); b.hidden = !show; if (show) n++; });
    this.querySelector('.pm-e').hidden = n > 0;
  });
  $('m-proj').addEventListener('click', function (e) {
    if (e.target.closest('[data-pm-new]')) { this.hidden = true; if (window.SHELL && SHELL.newProject) SHELL.newProject(); }
  });
  /* 侧栏新建项目后，输入框的项目菜单同步出现新项目；在新建任务页时，直接选中它 */
  document.addEventListener('pm-projects', function (e) { projMenu(); if (location.hash === '#new' && e.detail) $('proj-t').textContent = e.detail.name; });
  /* 模型选择：图标 + 名称 + 右侧能力标签 + 选中对勾。书生系列用书生头像，Qwen / Kimi 用提供的图标，其余用中性的首字母徽标 */
  var MODELS = [['默认', '默认配置', 'def'], ['书生-Agents-A1', '深度检索', 'ss'], ['书生-A1.5', '工具调用', 'ss'], ['书生-S2', '科学专精', 'ss'], ['书生-Atria-Dawn-Preview', '长程任务', 'ss'],
    ['Qwen3.7-Plus', '工具调用', 'qwen'], ['Kimi-K2', '长文本', 'kimi']];
  /* 第三方模型图标：来自项目根目录的 qwen-icon.svg / kimi-icon.svg，颜色改为 currentColor 以适配明暗主题 */
  var VENDOR_ICON = { qwen: '<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" > <path d="M18.444 11.8206L16.4777 8.38123L16.2465 7.97582L17.2878 6.1556C17.324 6.09318 17.3416 6.02344 17.3416 5.95289C17.3416 5.88234 17.324 5.81264 17.2878 5.75018L16.1308 3.72644C16.0948 3.66401 16.0441 3.61374 15.9839 3.57807C15.9245 3.54321 15.8547 3.52374 15.7832 3.52374H11.3866L10.3453 1.7027C10.2738 1.57784 10.1414 1.5 9.99848 1.5H7.68456C7.61313 1.5 7.54409 1.51946 7.48466 1.55432C7.42443 1.58919 7.37387 1.64027 7.33773 1.7027L5.37068 5.14291L5.13944 5.5467H3.05678C2.98532 5.5467 2.91628 5.56614 2.85687 5.60099C2.79665 5.63588 2.74526 5.68695 2.70993 5.74937L1.55379 7.77315C1.51766 7.83557 1.5 7.9053 1.5 7.97582C1.5 8.04637 1.51766 8.1161 1.55379 8.17852L3.75207 12.0233L2.71074 13.8443C2.67461 13.9068 2.65695 13.9765 2.65695 14.0471C2.65695 14.1176 2.67461 14.1874 2.71074 14.2498L3.86769 16.2735C3.90382 16.3359 3.9544 16.3863 4.01462 16.4219C4.07483 16.4567 4.14388 16.4762 4.21534 16.4762H8.6111L9.65242 18.2973C9.7239 18.4222 9.85635 18.4991 9.99926 18.5H12.3132C12.3846 18.5 12.4537 18.4805 12.5139 18.4456C12.5733 18.4108 12.6247 18.3597 12.6608 18.2973L14.8592 14.4524H16.9418C17.0132 14.4524 17.0822 14.433 17.1425 14.3982C17.2019 14.3633 17.2533 14.3122 17.2894 14.2498L18.4464 12.226C18.4825 12.1636 18.5001 12.0938 18.5001 12.0233C18.5001 11.9528 18.4825 11.883 18.4464 11.8206H18.444ZM7.68538 1.9054L8.84234 3.92914L7.68538 5.95208H16.941L15.784 7.975H6.75965L5.48628 5.74937L7.68538 1.9054ZM8.61029 16.0717L4.21453 16.07L5.37149 14.0462H7.68538L3.05758 5.95208H5.37149L6.52841 7.97582L9.88285 13.8451L8.61029 16.0717ZM15.7824 12.0233L14.6263 9.99959L9.99848 18.0938L8.84152 16.07L9.99926 14.0471L13.3545 8.17934H15.8997L18.0971 12.0233H15.7824Z" fill="currentColor" /> </svg>', kimi: '<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">  <path fill-rule="evenodd" clip-rule="evenodd" d="M16.4777 5.5913C16.5934 5.44348 16.6946 5.30822 16.8014 5.17739C16.8509 5.11567 16.8469 5.06874 16.7985 5.00443C16.3347 4.39465 16.2907 3.71724 16.5579 3.03022C16.7582 2.51283 17.2017 2.27076 17.7434 2.21902C18.0816 2.18724 18.4131 2.22198 18.7202 2.38643C19.1241 2.60226 19.3595 2.93191 19.4357 3.38648C19.4967 3.74902 19.4852 4.10343 19.3825 4.45452C19.2006 5.0765 18.7535 5.39876 18.1407 5.48043C17.6322 5.54843 17.117 5.55693 16.6037 5.5913C16.5642 5.59426 16.5235 5.5913 16.4777 5.5913Z" fill="currentColor"/> <path fill-rule="evenodd" clip-rule="evenodd" d="M15.223 2.80603H12.159L9.73276 8.33842H6.3032V2.82968H3.5625V17.0831H6.30393V11.0787H11.1375C11.5457 11.0786 11.9455 10.9619 12.2896 10.7423C12.6338 10.5227 12.9081 10.2094 13.0803 9.83923V17.0834H15.8217V11.0787C15.8218 10.3863 15.5597 9.71944 15.0883 9.21225C14.6168 8.70507 13.9709 8.39512 13.2802 8.3447V8.33731H11.775C12.1376 8.21344 12.4709 8.01618 12.754 7.75784C13.037 7.49951 13.2639 7.18563 13.4203 6.83577L15.223 2.80603Z" fill="currentColor"/>   </svg>' };
  (function () {
    $('m-model').innerHTML = MODELS.map(function (m, i) {
      var ico = m[2] === 'def' ? icon('tModel') : m[2] === 'ss' ? window.LOGO_HEAD_SVG : VENDOR_ICON[m[2]] || '<b class="mm-mono">' + m[2] + '</b>';
      return '<button type="button" role="option" data-v="' + esc(m[0]) + '"' + (i === 0 ? ' class="on" aria-selected="true"' : ' aria-selected="false"') + '><span class="mm-ic">' + ico + '</span><span class="mm-n">' + esc(m[0]) + '</span><span class="mm-t">' + esc(m[1]) + '</span><span class="mm-ck">' + icon('tCheck') + '</span></button>';
    }).join('');
    $('m-model').setAttribute('role', 'listbox'); $('m-model').classList.add('mm');
    /* 选中后，输入框上的模型按钮换成该模型的图标（默认 / 书生头像 / 首字母徽标） */
    $('m-model').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-v]'), ic = b && b.querySelector('.mm-ic'), slot = $('b-model').querySelector('.mi');
      if (ic && slot) { slot.innerHTML = ic.innerHTML; slot.classList.toggle('is-ss', !!ic.querySelector('svg:not([viewBox="0 0 24 24"])')); }
    });
  })();
  [['b-appr', 'm-appr', 'appr-t'], ['b-model', 'm-model', 'model-t'], ['b-proj', 'm-proj', 'proj-t']].forEach(function (x) {
    $(x[0]).addEventListener('click', function (e) { e.stopPropagation(); var m = $(x[1]), open = m.hidden; closeMenus(); if (open && x[1] === 'm-proj') projMenu(); m.hidden = !open; var q = !m.hidden && m.querySelector('[data-pm-q]'); if (q) q.focus(); });
    $(x[1]).addEventListener('click', function (e) { var b = e.target.closest('button[data-v]'); if (!b) return; $(x[2]).textContent = b.dataset.v || '选择项目';
      [].forEach.call(this.querySelectorAll('button[data-v]'), function (c) { c.classList.toggle('on', c === b); if (c.hasAttribute('aria-selected')) c.setAttribute('aria-selected', c === b); }); this.hidden = true; });
  });
  function closeMenus() { ['m-appr', 'm-model', 'm-proj', 'm-run'].forEach(function (id) { $(id).hidden = true; }); }
  document.addEventListener('click', function (e) { if (!e.target.closest('.dd')) closeMenus(); });
  /* 运行位置：默认取设置里的「默认运行位置」，在这里切换也会写回设置；「管理计算资源」打开设置的远程计算页 */
  (function () {
    /* 图标按钮：本机显示笔记本、云端显示云朵；菜单顶部是问题，下面两项带图标和说明，当前项打勾 */
    function showRun(v) {
      var btn = $('b-run'); btn.innerHTML = '<span class="mi">' + icon(v === '云端' ? 'cloud' : 'laptop') + '</span>';
      btn.title = btn.ariaLabel = '运行位置：' + v; btn.setAttribute('aria-label', '运行位置：' + v);
      [].forEach.call($('m-run').querySelectorAll('button[data-v]'), function (b) { b.classList.toggle('on', b.dataset.v === v); });
    }
    window.TASK_RUN = showRun;

    /* 产物溯源开关：与「+」「/」同款图标按钮，放在审批方式之前；开启时显示灰色底块，关闭时与其他图标一样。
       与设置里的「产物溯源」是同一个值，两边改动互相同步 */
    function showTrace(on) {
      var b = $('b-trace'); b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
      b.title = on ? '溯源已开启：记录每个产物的生成步骤、代码与运行环境' : '溯源已关闭：点击开启';
    }
    $('b-trace').addEventListener('click', function () {
      var on = !(window.SETTINGS ? SETTINGS.get('trace') !== false : this.classList.contains('on'));
      if (window.SETTINGS) SETTINGS.set('trace', on);
      showTrace(on);
      if (window.MARKET && MARKET.toast) MARKET.toast(on ? '已开启溯源' : '已关闭溯源，新产物不再记录生成过程');
    });
    /* ---------- 首次悬停溯源开关：弹出一张介绍卡，告诉用户溯源能做什么；看过（点「知道了」或停留够久）后只保留普通提示 ---------- */
    var tip = null, tipT = null, tipAt = 0, TIP_KEY = 'pm-trace-tip';
    function tipSeen() { try { return localStorage.getItem(TIP_KEY) === '1'; } catch (e) { return true; } }
    function tipMark() { try { localStorage.setItem(TIP_KEY, '1'); } catch (e) {} }
    function tipHtml() {
      var on = !window.SETTINGS || SETTINGS.get('trace') !== false;
      var art = '<svg class="tr-art" viewBox="0 0 264 66" aria-hidden="true">'
        + '<path class="tr-line" d="M74 33H99M165 33H190"/>'
        + '<g class="tr-n n1"><rect x="8" y="16" width="66" height="34" rx="10"/><circle cx="22" cy="27" r="2.2" class="tr-g"/><circle cx="22" cy="39" r="2.2" class="tr-g"/><path d="M22 29.2v7.6" class="tr-g"/><text x="32" y="37">步骤</text></g>'
        + '<g class="tr-n n2"><rect x="99" y="16" width="66" height="34" rx="10"/><path d="M113 28l-4.5 5 4.5 5M118 28l4.5 5-4.5 5" class="tr-g"/><text x="128" y="37">代码</text></g>'
        + '<g class="tr-n n3"><rect x="190" y="16" width="66" height="34" rx="10"/><path d="M202 25h7l4 4v11h-11z" class="tr-g"/><text x="219" y="37">产物</text></g>'
        + '<circle class="tr-dot" cx="74" cy="33" r="3.5"/></svg>';
      return '<div class="tr-in">' + art + '<div class="tr-h"><b id="tr-tip-t">产物溯源</b><span class="tr-st' + (on ? ' on' : '') + '">' + (on ? '已开启' : '已关闭') + '</span></div>'
        + '<p class="tr-p">每个产物都会记下“它是怎么来的”，结果可以核查，也可以复现。</p>'
        + '<ul class="tr-l"><li>' + icon('tBranch') + '<span>生成它的每一步和调用的工具</span></li><li>' + icon('tCode') + '<span>运行的代码、参数和运行环境</span></li><li>' + icon('tReplay') + '<span>一键回到对话里的那一步，或重新运行</span></li></ul>'
        + '<p class="tr-hint">在产物空间打开文件，切到「溯源」就能看到</p>'
        + '<div class="tr-f">' + (on ? '' : '<button type="button" class="tr-b2" data-tr-on>开启溯源</button>') + '<button type="button" class="tr-b1" data-tr-ok>知道了</button></div></div>';
    }
    function tipPlace() {
      var b = $('b-trace').getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
      var left = Math.max(8, Math.min(innerWidth - w - 8, b.left - 22)), up = b.top - h - 12 > 8;
      tip.style.left = left + 'px'; tip.style.top = (up ? b.top - h - 12 : b.bottom + 12) + 'px';
      tip.classList.toggle('is-down', !up); tip.style.setProperty('--ax', (b.left + b.width / 2 - left) + 'px');
    }
    function tipShow() {
      if (tipSeen() || matchMedia('(hover: none)').matches) return;
      clearTimeout(tipT);
      if (!tip) {
        tip = document.createElement('div'); tip.className = 'tr-tip'; tip.setAttribute('role', 'dialog'); tip.setAttribute('aria-labelledby', 'tr-tip-t'); document.body.appendChild(tip);
        tip.addEventListener('mouseenter', function () { clearTimeout(tipT); });
        tip.addEventListener('mouseleave', tipLater);
        tip.addEventListener('click', function (e) {
          if (e.target.closest('[data-tr-ok]')) { tipHide(true); $('b-trace').focus(); }
          else if (e.target.closest('[data-tr-on]')) { $('b-trace').click(); tip.innerHTML = tipHtml(); }
        });
      }
      if (!tip.classList.contains('on')) { tip.innerHTML = tipHtml(); tip.classList.add('on'); tipAt = Date.now(); $('b-trace').removeAttribute('title'); tipPlace(); }
    }
    function tipHide(mark) {
      if (!tip || !tip.classList.contains('on')) return;
      tip.classList.remove('on'); if (mark || Date.now() - tipAt > 1500) tipMark();
      showTrace(!window.SETTINGS || SETTINGS.get('trace') !== false);
    }
    function tipLater() { clearTimeout(tipT); tipT = setTimeout(function () { tipHide(false); }, 320); }
    $('b-trace').addEventListener('mouseenter', tipShow);
    $('b-trace').addEventListener('mouseleave', tipLater);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && tip && tip.classList.contains('on')) tipHide(true); });
    document.addEventListener('mousedown', function (e) { if (tip && tip.classList.contains('on') && !e.target.closest('.tr-tip,#b-trace')) tipHide(true); });
    window.addEventListener('resize', function () { if (tip && tip.classList.contains('on')) tipPlace(); });
    $('b-trace').addEventListener('click', function () { if (tip && tip.classList.contains('on')) { tip.innerHTML = tipHtml(); tipPlace(); } });
    /* ---------- 首页运营位：输入框下方的一张卡片。目前用来引导更新，之后可换成活动 / 新功能介绍；可以关闭，关闭后同一条不再出现 ----------
       更新状态与侧栏底部的「新版本」胶囊共用，任一处点击，两边同步显示下载进度与「重启更新」 */
    var PROMO_KEY = 'pm-promo-closed';
    function promoClosed(id) { try { return (JSON.parse(localStorage.getItem(PROMO_KEY) || '[]') || []).indexOf(id) >= 0; } catch (e) { return false; } }
    function promoClose(id) { try { var a = JSON.parse(localStorage.getItem(PROMO_KEY) || '[]') || []; a.push(id); localStorage.setItem(PROMO_KEY, JSON.stringify(a)); } catch (e) {} }
    function promoDraw() {
      var box = $('promo'), U = SHELL.update && SHELL.update.get(); if (!box || !U) return;
      var id = 'upd-' + U.ver;
      if (U.st === 'done' || promoClosed(id)) { if (!box.hidden) { box.classList.add('is-out'); setTimeout(function () { box.hidden = true; box.classList.remove('is-out'); }, 220); } return; }
      var act = U.st === 'new' ? '<button type="button" class="pr-link" data-promo-log>查看更新内容</button><button type="button" class="pr-cta" data-promo-go>立即更新</button>'
        : U.st === 'dl' ? '<div class="pr-prog" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + U.pct + '" aria-label="下载进度"><i style="width:' + U.pct + '%"></i></div><span class="pr-pct">下载中 ' + U.pct + '%</span>'
        : U.st === 'ready' ? '<span class="pr-done">' + icon('check') + '已下载完成</span><button type="button" class="pr-cta is-ok" data-promo-go>重启更新</button>'
        : '<span class="pr-pct">正在重启…</span>';
      box.innerHTML = '<div class="pr-m"><b><span class="pr-tag">新版本</span>端砚 ' + U.ver + ' 来了</b><small>运行中的任务只展开当前一轮；新增产物溯源说明和插件管理</small></div>'
        + '<div class="pr-act">' + act + '</div>'
        + '<button type="button" class="pr-x" data-promo-x aria-label="关闭这条提示">' + icon('close') + '</button>';
      box.hidden = false; box.dataset.st = U.st;
    }
    $('promo').addEventListener('click', function (e) {
      var U = SHELL.update.get();
      if (e.target.closest('[data-promo-x]')) { promoClose('upd-' + U.ver); promoDraw(); if (window.MARKET && MARKET.toast) MARKET.toast('已关闭，之后可以在侧栏底部更新'); return; }
      if (e.target.closest('[data-promo-go]')) { SHELL.update.go(); return; }
      if (e.target.closest('[data-promo-log]') && window.MARKET && MARKET.toast) MARKET.toast('原型演示：打开 ' + U.ver + ' 的更新日志');
    });
    if (SHELL.update) { SHELL.update.on(promoDraw); promoDraw(); }
    window.TASK_TRACE = showTrace;
    showTrace(!window.SETTINGS || SETTINGS.get('trace') !== false);
    showRun(window.SETTINGS && SETTINGS.get('runAt') === 'cloud' ? '云端' : '本机');
    $('b-run').addEventListener('click', function (e) { e.stopPropagation(); var m = $('m-run'), open = m.hidden; closeMenus(); m.hidden = !open; });
    $('m-run').addEventListener('click', function (e) {
      if (e.target.closest('[data-run-manage]')) { closeMenus(); if (window.SETTINGS) SETTINGS.open('compute'); return; }
      var b = e.target.closest('button[data-v]'); if (!b) return;
      showRun(b.dataset.v); this.hidden = true; if (window.SETTINGS) SETTINGS.set('runAt', b.dataset.v === '云端' ? 'cloud' : 'local');
    });
  })();

  /* ---------- 听写：模型选择与发送之间的麦克风。点击开始，再点或按 Esc 结束；识别出的文字接在输入框已有内容后面。
     听写时按钮变成跳动的声波、输入框提示「正在听写…」；浏览器不支持语音识别时给出提示 ---------- */
  var mic = $('b-mic'), rec = null, micBase = '', micPh = '';
  function micOff() {
    if (rec) { try { rec.stop(); } catch (e) {} rec = null; }
    mic.classList.remove('on'); mic.setAttribute('aria-pressed', 'false'); mic.title = '听写'; mic.setAttribute('aria-label', '听写');
    if (micPh) { ta.placeholder = micPh; micPh = ''; } $('cmp-box').classList.remove('is-dictating');
  }
  mic.addEventListener('click', function () {
    if (mic.classList.contains('on')) { micOff(); ta.focus(); return; }
    var SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { M.toast('当前浏览器不支持语音听写，可以在 Chrome 或 Edge 中使用'); return; }
    rec = new SR(); rec.lang = 'zh-CN'; rec.continuous = true; rec.interimResults = true;
    micBase = ta.value ? ta.value.replace(/\s*$/, '') + (ta.value.trim() ? ' ' : '') : '';
    rec.onresult = function (e) { var t = ''; for (var i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; ta.value = micBase + t; sync(); };
    rec.onerror = function (e) { micOff(); M.toast(e.error === 'not-allowed' ? '没有麦克风权限，请在浏览器设置中允许后再试' : '听写已停止'); };
    rec.onend = function () { if (mic.classList.contains('on')) micOff(); };
    try { rec.start(); } catch (er) { micOff(); return; }
    mic.classList.add('on'); mic.setAttribute('aria-pressed', 'true'); mic.title = '停止听写'; mic.setAttribute('aria-label', '停止听写');
    micPh = ta.placeholder; ta.placeholder = '正在听写，说完后点击停止…'; $('cmp-box').classList.add('is-dictating');
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mic.classList.contains('on')) micOff(); });

  /* ---------- 发送 ---------- */
  function noUrl(a) { if (a.kind !== 'upload') return a; var c = {}; Object.keys(a).forEach(function (k) { if (k !== 'url' && k !== 'pct') c[k] = a[k]; }); return c; }
  function clearInput() { if (typeof micOff === 'function' && mic.classList.contains('on')) micOff(); ta.value = ''; st.att = []; drawAtt(); }
  function send() {
    var btn = $('b-send'); if (btn.disabled) return;
    if (now.view === 'chat') {
      if (btn.classList.contains('is-stop')) { CHAT.stop(); sync(); return; }
      var text = ta.value.trim(), att = st.att.map(noUrl);
      if (CHAT.blocked && CHAT.blocked()) { M.toast('墨点余额不足，申请提额后可以继续对话'); return; }
      clearInput(); CHAT.followup(text, att, $('model-t').textContent); sync(); ta.focus();
      return;
    }
    // 从新建页发送：输入框从中央滑到底部（FLIP），宽度不变
    var first = comp.getBoundingClientRect();
    var id = CHAT.create({ text: ta.value.trim() || st.att.map(function (a) { return a.name; }).join('、'), mode: st.mode, proj: $('proj-t').textContent === '选择项目' ? '' : $('proj-t').textContent, att: st.att.map(noUrl), appr: $('appr-t').textContent, model: $('model-t').textContent });
    clearInput(); go('chat', id);
    var last = comp.getBoundingClientRect();
    if (comp.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      comp.animate([{ transform: 'translate(' + (first.left - last.left) + 'px,' + (first.top - last.top) + 'px)' }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.7,.2,1)' });
      $('chat-stream').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
    }
  }
  $('b-send').addEventListener('click', send);

  /* ---------- 供插件页调用：带着示例指令和技能新建任务 ---------- */
  window.TASK = {
    /* 工作空间里「就此文件提问」：把文件作为引用放进当前输入框 */
    attachFile: function (name) { attach('file', name); setTimeout(function () { ta.focus(); }, 30); },
    open: function (o) {
      go('task'); st.att = [];
      if (o && o.skill) attach('skill', o.skill);
      if (o && o.agent) attach('agent', o.agent);
      if (o && o.scp) attach('scp', o.scp);
      ta.value = (o && o.prompt) || ''; drawAtt(); sync();
      setTimeout(function () { ta.focus(); ta.selectionStart = ta.selectionEnd = 0; ta.scrollTop = 0; }, 40);
    }
  };
  sync();
})();
