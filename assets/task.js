/* task.js — 新建任务首页：模式切换、输入框、“/”选择技能与连接器、页面切换 */
(function () {
  'use strict';
  var M = window.MARKET, S = SHELL, icon = S.icon, esc = M.esc;
  var $ = function (id) { return document.getElementById(id); };
  var ta = $('ta'), slash = $('slash'), att = $('att');
  var editor = $('cmp-editor'), linkView = $('cmp-link-view'), linkContent = $('cmp-link-content'), linkMarkup = '';
  var st = { mode: 'research', project: '', dismissed: '', att: [], sel: 0, opts: [], slashFrom: -1 };
  var lastDraft = ta.value, mentionSnapshots = new Map(), composing = false;
  var comp = document.querySelector('.composer'), compHome = comp.parentNode, HOME_PH = ta.placeholder, now = { view: null, id: null };
  var runButton = $('b-run'), runMenu = $('m-run'), runControl = runButton.parentNode, runHome = runControl.parentNode;
  var sshGroup = $('run-ssh-group'), sshOptions = $('run-ssh-options'), chatRunAt = 'local', chatSshHost = '';
  // 输入框会移到对话页；保留首页位置，返回时放回胶囊与运营卡片之前。
  var compHomeAnchor = document.createComment('home composer position');
  compHome.insertBefore(compHomeAnchor, comp.nextSibling);
  /* 任务类型：按“结果”命名（A）。文案中的能力与用时为原型示例，需与实际服务能力核对 */
  var MODES = {
    research: { n: '研究任务', desc: '调用技能与数据服务，产出报告、图表与数据文件，并经过独立评审',
      fit: '文献调研、数据分析、仿真计算、写报告或论文', does: '规划步骤，调用技能、连接器与智能体，过程可追溯', out: '报告、图表、数据文件，附可核查的引用', time: '几分钟到几十分钟' },
    quick: { n: '快速问答', desc: '直接回答概念、方法、公式与代码问题，几秒即可',
      fit: '概念解释、方法选择、公式推导、改一段代码', does: '直接作答，不调用外部工具', out: '一段回答', time: '几秒到一分钟' }
  };

  /* 首页按科研目标提供起步示例，只填写草稿，不发起任务或改变用户的项目与附件。 */
  var starterRoot = $('home-suggestions'), starterGroup = '', starterMore = false, starterAutoSkill = null;
  var STARTERS = [
    { id: 'literature', label: '文献调研', icon: 'search', skills: ['Paper-Research-Assistant', 'Paper-Research-Assistant', 'Paper-Research-Assistant'], examples: [
      ['梳理一个方向的研究进展', '帮我梳理【研究主题】近五年的研究进展，比较主要方法、核心结论和现有争议，并列出可核对的文献来源。'],
      ['比较几种方法的优缺点', '围绕【研究问题】，比较主要研究方法的适用条件、数据要求、优势和局限，用对照表整理，并给出文献依据。'],
      ['寻找值得继续研究的问题', '围绕【研究方向】，梳理已有工作尚未解决的问题，区分有文献支持的研究空白与待验证的设想，并建议可行的切入点。']
    ] },
    { id: 'paper', label: '读论文', icon: 'book', skills: ['paper-deepreading', 'research-literature-synthesis', 'paper-deepreading'], examples: [
      ['精读一篇论文', '阅读我上传的论文，整理研究问题、研究方法、主要创新、核心结果和局限，并标注对应的章节、图表或原文依据。'],
      ['对比多篇论文', '对比我上传的几篇论文，按研究问题、方法、数据、主要结果和局限整理对照表，说明它们的一致之处与分歧。'],
      ['解释论文中的方法与公式', '结合我上传的论文，解释【方法或公式】的作用、变量含义和关键假设，用一个简单例子帮助我理解，并指出适用边界。']
    ] },
    { id: 'data', label: '分析数据', icon: 'tTable', skills: ['exploratory-data-analysis', 'statistical-analysis', 'statistical-analysis'], examples: [
      ['检查数据质量', '检查我上传的数据，整理字段含义、缺失值、重复记录和潜在异常，说明哪些问题需要处理。先给出检查结果和处理建议，不直接覆盖原始文件。'],
      ['比较不同组别', '根据我上传的数据，比较【分组字段】中不同组别的差异。先确认指标、数据类型和研究假设，再建议适合的分析方法；输出效应大小、区间估计、图表和分析代码。'],
      ['探索变量之间的关系', '分析我上传的数据中【变量】之间的关系，先检查数据质量和分析前提，再生成探索图表与统计结果，区分相关关系和因果解释。']
    ] },
    { id: 'figure', label: '科研绘图', icon: 'chart', skills: ['scientific-visualization', 'scientific-visualization', 'scientific-visualization'], examples: [
      ['根据数据选择合适的图', '根据我上传的数据，为【想表达的结论】推荐合适的图表，说明选择理由，并生成示例图与可复现的绘图代码。'],
      ['绘制一张论文图', '使用我上传的数据绘制【图表类型】，明确变量、单位、分组和误差线含义。生成适合论文使用的 SVG 图和完整绘图代码。'],
      ['改进已有图表', '检查我上传的图表或绘图代码，改进标注、配色、信息层级和可读性。保留原始数据及统计含义，说明修改理由；需要源数据时先列出。']
    ] },
    { id: 'writing', label: '学术写作', icon: 'pen', skills: ['scientific-manuscript-editor', 'scientific-manuscript-editor', 'scientific-manuscript-editor'], examples: [
      ['润色一段论文文字', '润色下面这段【论文草稿】，提升表达的清晰度与逻辑连贯性，保留原意和证据强度，不新增实验结果或引用，并说明主要修改。'],
      ['整理一份论文摘要', '根据我提供的【论文材料】，按研究背景、问题、方法、结果和结论整理摘要。缺少的数据或结论请明确标注，不自行补写。'],
      ['起草审稿意见回复', '根据【审稿意见与已有修改】，逐条整理回复草稿，说明回应依据和修改位置；尚未完成的分析请单独列出。']
    ] },
    { id: 'design', label: '研究方案', icon: 'flask', skills: ['scientific-brainstorming', 'scientific-critical-thinking', 'research-tool-router'], examples: [
      ['把研究想法整理成方案', '围绕【研究想法】，明确研究问题与假设，整理技术路线、所需数据、验证方式、预期产物及主要风险，并列出需要我补充的信息。'],
      ['检查实验设计是否完整', '检查下面的【实验设计】，重点关注对照、重复、混杂因素、测量指标和分析方法，指出缺漏与改进建议，不编造实验条件。'],
      ['规划一个可执行的研究任务', '把【研究目标】拆成可执行的步骤，说明各步输入、所需工具、输出及验收方式，标出需要确认的关键决定。']
    ] }
  ];
  function homeStarterGroup() {
    return STARTERS.find(function (x) { return x.id === starterGroup; });
  }
  function previewHomeStarter(button) {
    if (now.view !== 'task' || rec) return;
    var group = button && !ta.value && homeStarterGroup();
    var example = group && group.examples[+button.dataset.hsExample];
    var placeholder = example ? example[1] : HOME_PH;
    if (ta.placeholder !== placeholder) ta.placeholder = placeholder;
  }
  function measureHomeStarterRow() {
    // 只测默认胶囊的实际行高，展开「更多」或示例后保留此基准。
    var chips = starterRoot && starterRoot.querySelector('.hs-chips');
    if (!chips || starterMore || now.view !== 'task' || starterRoot.classList.contains('is-idle')) return;
    compHome.style.setProperty('--home-starter-rest-height', chips.offsetHeight + 'px');
  }
  window.addEventListener('resize', measureHomeStarterRow);
  function renderHomeStarters() {
    if (!starterRoot) return;
    var hasText = !!ta.value.trim(), group = homeStarterGroup(), html = '';
    if (now.view === 'task' && !hasText && (!window.SETTINGS || SETTINGS.get('homeSuggestions') !== false)) {
      var dismissButton = '<button type="button" class="hs-action hs-dismiss" data-hs-dismiss aria-label="关闭首页推荐" title="关闭首页推荐">' + icon('close') + '</button>';
      if (group) {
        html = '<div class="hs-head"><h2>' + esc(group.label) + '</h2><div class="hs-actions"><button type="button" class="hs-action" data-hs-back aria-label="返回推荐任务">' + icon('back') + '<span>返回</span></button>' + dismissButton + '</div></div><div class="hs-examples">'
          + group.examples.map(function (example, i) { return '<button type="button" data-hs-example="' + i + '"><span>' + esc(example[0]) + '</span></button>'; }).join('') + '</div>';
      } else {
        html = '<div class="hs-chips">' + STARTERS.slice(0, starterMore ? STARTERS.length : 4).map(function (x) {
          return '<button type="button" class="hs-chip" data-hs-group="' + x.id + '" aria-expanded="false">' + icon(x.icon) + '<span>' + esc(x.label) + '</span></button>';
        }).join('') + '<button type="button" class="hs-more" data-hs-more aria-expanded="' + starterMore + '">' + (starterMore ? '收起' : '更多') + icon('tChev') + '</button></div>' + dismissButton;
      }
    }
    starterRoot.classList.toggle('is-idle', !html);
    if (starterRoot._h !== html) { previewHomeStarter(); starterRoot.innerHTML = html; starterRoot._h = html; }
    measureHomeStarterRow();
  }
  window.TASK_SUGGESTIONS = function () { starterGroup = ''; renderHomeStarters(); };
  starterRoot.addEventListener('pointerover', function (e) {
    if (e.pointerType !== 'touch') previewHomeStarter(e.target.closest('[data-hs-example]'));
  });
  starterRoot.addEventListener('pointerout', function (e) {
    if (e.pointerType === 'touch') return;
    var button = e.target.closest('[data-hs-example]');
    if (button && !button.contains(e.relatedTarget)) previewHomeStarter();
  });
  starterRoot.addEventListener('focusin', function (e) {
    if (e.target.matches('[data-hs-example]:focus-visible')) previewHomeStarter(e.target);
  });
  starterRoot.addEventListener('focusout', function (e) {
    if (e.target.matches('[data-hs-example]')) previewHomeStarter();
  });
  starterRoot.addEventListener('click', function (e) {
    var groupButton = e.target.closest('[data-hs-group]'), exampleButton = e.target.closest('[data-hs-example]');
    if (e.target.closest('[data-hs-dismiss]')) {
      SETTINGS.set('homeSuggestions', false); starterGroup = ''; renderHomeStarters(); ta.focus({ preventScroll: true });
      M.toast('已隐藏首页推荐，可在设置 → 系统中重新开启');
    }
    else if (groupButton) { starterGroup = groupButton.dataset.hsGroup; renderHomeStarters(); starterRoot.querySelector('[data-hs-example]').focus({ preventScroll: true }); }
    else if (e.target.closest('[data-hs-back]')) { var old = starterGroup; starterGroup = ''; renderHomeStarters(); var button = starterRoot.querySelector('[data-hs-group="' + old + '"]'); if (button) button.focus({ preventScroll: true }); }
    else if (e.target.closest('[data-hs-more]')) { starterMore = !starterMore; renderHomeStarters(); starterRoot.querySelector('[data-hs-more]').focus({ preventScroll: true }); }
    else if (exampleButton && !ta.value.trim()) {
      var group = homeStarterGroup(), example = group && group.examples[+exampleButton.dataset.hsExample];
      if (!example) return;
      var skill = M.SK.find(function (x) { return x.slug === group.skills[+exampleButton.dataset.hsExample] && M.skillAvailable(x); });
      // 切换示例只替换上次由胶囊带入的技能，保留手动选择的插件和所有附件。
      if (starterAutoSkill && (!skill || +starterAutoSkill.id !== skill.id)) {
        st.att = st.att.filter(function (a) { return a !== starterAutoSkill; }); starterAutoSkill = null;
      }
      starterGroup = ''; ta.value = example[1]; closeMenus(); closeSlash();
      if (skill && !st.att.some(function (a) { return a.kind === 'skill' && +a.id === skill.id; })) {
        attach('skill', skill.id); starterAutoSkill = st.att.find(function (a) { return a.kind === 'skill' && +a.id === skill.id; });
      } else drawAtt();
      if (!skill) M.toast('对应技能暂不可用，已保留示例指令');
      sync(); ta.focus();
      var slot = /【[^】]+】/.exec(ta.value); if (slot) ta.setSelectionRange(slot.index, slot.index + slot[0].length);
      else ta.setSelectionRange(ta.value.length, ta.value.length);
      ta.scrollTop = 0;
    }
  });
  starterRoot.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && starterGroup) { e.preventDefault(); starterRoot.querySelector('[data-hs-back]').click(); }
  });

  // 图标
  [].forEach.call(document.querySelectorAll('.mi[data-i]'), function (e) { e.innerHTML = icon(e.dataset.i); });
  // 首页标识：歪头书生（logo/sage-waitou.svg），单色，与标题同一行
  $('planet').innerHTML = '<svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M11.2791 4.05704C11.4929 4.05039 12.0281 4.09952 12.2615 4.1254C13.8667 4.30347 15.5617 5.02586 16.6033 6.29337C17.4755 7.35496 17.7633 8.62463 17.7097 9.97599C17.6953 10.3366 17.6122 10.7171 17.5759 11.0678C17.615 11.0978 17.8561 11.114 17.9246 11.1352C18.4635 11.3037 18.7632 11.7511 18.9099 12.2807C19.0837 12.885 19.0078 13.5342 18.7 14.0824C18.4032 14.6039 18.0398 14.7687 17.4861 14.9203C17.3316 15.5877 16.8603 16.2842 16.365 16.7455C14.9093 18.1009 12.8119 18.6074 10.8738 18.5619C10.4598 18.5505 10.0465 18.5019 9.64136 18.4164C8.67131 18.2163 7.37848 17.6405 6.82397 16.7973C6.35172 16.8978 5.83502 16.9551 5.35718 16.8608C4.14913 16.6218 3.14157 15.4009 3.3728 14.1479C3.46681 13.6398 3.78475 13.3066 4.2019 13.0326C3.54853 11.4465 3.45573 9.8917 4.04761 8.45548L1.44604 9.82657L1.41089 7.40958L4.56323 7.46427L2.85327 6.98868L3.65991 4.9545L5.55249 6.35489C6.1468 5.84931 6.92134 5.35329 7.34155 5.11173C8.56695 4.42557 9.8778 4.1007 11.2791 4.05704ZM14.6882 7.04044C13.9444 7.09888 13.4702 7.41696 12.9216 7.84317C12.1066 8.4761 11.382 8.16914 10.5037 7.92521C10.0762 7.80658 9.43456 7.80552 8.99097 7.86661C8.16277 8.03161 7.41398 8.46214 6.83862 9.09806C5.56886 10.5025 6.54026 12.46 7.0437 13.975C7.12606 14.2228 7.2597 14.5751 7.36597 14.8051C6.41637 14.6635 5.91995 14.4155 5.45581 13.5053C5.02134 13.5286 4.64678 13.5718 4.33472 13.9145C3.63644 14.6822 4.486 15.8852 5.29761 16.143C5.54775 16.2223 5.79436 16.2528 6.05542 16.2348C6.44506 16.2259 6.78877 16.0711 7.16187 16.0102C7.22326 16.1076 7.35163 16.3244 7.41675 16.4067C7.65032 16.7543 8.30908 17.2127 8.68042 17.3861C10.7127 18.3351 13.3313 17.9584 15.2 16.7983C16.0419 16.2753 16.6979 15.4575 16.9421 14.4926C16.9576 14.4328 16.9864 14.3488 17.0085 14.2904C17.3694 14.2592 17.6949 14.2395 17.9431 13.932C18.1777 13.641 18.2966 13.1798 18.2566 12.8119C18.2001 12.2933 18.0335 11.93 17.4919 11.8022C17.4856 12.282 17.3809 12.7689 17.0388 13.1254C17.0553 12.5345 16.9955 11.9363 16.9656 11.3422C16.9013 10.0639 16.9066 8.5572 15.9978 7.54532C15.7006 7.21448 15.1286 6.997 14.6882 7.04044ZM10.1179 11.0277C10.5521 10.9268 10.9938 11.2292 11.1042 11.7035L11.3669 12.8344C11.4773 13.3089 11.2142 13.7754 10.78 13.8764C10.346 13.9771 9.90516 13.6747 9.79468 13.2006L9.53101 12.0697C9.42067 11.5953 9.6837 11.1288 10.1179 11.0277ZM14.9294 10.1781C15.338 10.0976 15.7434 10.4076 15.8347 10.8705L16.0525 11.974C16.1436 12.4369 15.8858 12.8779 15.4773 12.9584C15.0689 13.0386 14.6642 12.7278 14.573 12.265L14.3552 11.1625C14.264 10.6996 14.521 10.2588 14.9294 10.1781ZM8.44116 1.73966C8.9992 1.69108 9.60745 1.82351 10.1033 2.0795C10.8497 2.465 11.2465 2.99908 11.4998 3.78067C11.2701 3.73875 10.9117 3.73399 10.6726 3.73771C9.3776 3.75793 8.34084 4.07409 7.20386 4.65763C6.69625 4.93185 6.31432 5.22986 5.86792 5.59122C5.78955 5.65499 5.60638 5.89562 5.55151 5.90372C5.43369 5.79698 5.3462 5.20307 5.32983 5.0297C5.15248 3.14945 6.68674 1.88973 8.44116 1.73966Z\"/></svg>';
  if (S.blush) $('planet').innerHTML = S.blush($('planet').innerHTML);
  var modelSageLogo = $('planet').innerHTML;
  $('planet').innerHTML = '<img class="sage-ui-avatar" src="assets/sage-ui-avatar.svg?v=restored-20261201" alt="">';
  var heroLogo = document.getElementById('hero-logo'); if (heroLogo) heroLogo.innerHTML = $('planet').innerHTML;
  // 灵感微特效：头像旁三颗四角星轮流闪烁；进入页面、开始输入时一起闪一下
  (function () {
    var star = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5c.5 4.9 2.6 7.9 10.5 10.5-7.9 2.6-10 5.6-10.5 10.5-.5-4.9-2.6-7.9-10.5-10.5C9.4 9.4 11.5 6.4 12 1.5z"/></svg>';
    $('planet').insertAdjacentHTML('beforeend', ['s1', 's2 gold', 's3'].map(function (c) { return '<i class="spark ' + c + '">' + star + '</i>'; }).join(''));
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
  /* 打字机：逐字出现 + 光标，完成后回调；被外部改写文本时自动停止 */
  function typewrite(el, text, done) {
    clearTimeout(el._tw); el.setAttribute('aria-label', text); el.classList.remove('typed');
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { el.textContent = text; el.classList.add('typed'); if (done) done(); return; }
    el.innerHTML = text.split('').map(function (c) { return '<span class="ch" aria-hidden="true">' + esc(c) + '</span>'; }).join('') + '<span class="caret" aria-hidden="true"></span>';
    var chs = el.querySelectorAll('.ch'), caret = el.querySelector('.caret'), i = 0;
    el.classList.add('typing');
    (function step() {
      if (!caret.isConnected) { el.classList.remove('typing'); el.classList.add('typed'); return; }
      if (i < chs.length) {
        chs[i].classList.add('on'); chs[i].parentNode.insertBefore(caret, chs[i].nextSibling);
        var c = chs[i].textContent; i++;
        el._tw = setTimeout(step, /[，。？！,?]/.test(c) ? 260 : 75);
      } else {
        if (done) done();
        el._tw = setTimeout(function () { el.classList.remove('typing'); el.classList.add('typed'); }, 1400);
      }
    })();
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
      $('chat-dock-slot').appendChild(comp); ta.rows = 1; ta.placeholder = '继续追问，或说明要如何调整（@ 引用文件，输入关键词搜索项目产物）';
      chatRunAt = 'local'; chatSshHost = '';
      if (CHAT.remoteDemo(id)) ta.placeholder = '输入任务要求';
      $('b-model').parentNode.before(runControl);
      CHAT.open(id); document.title = BRAND + CHAT.title(id);
      /* 嵌入时不抢焦点，否则外层报告会被滚到演示窗口 */
      if (!EMBED) setTimeout(function () { ta.focus(); }, 30);
    } else {
      if (prev === 'chat') { CHAT.close(); compHome.insertBefore(comp, compHomeAnchor); ta.rows = 3; ta.placeholder = HOME_PH; }
      if (prev === 'chat') runHome.appendChild(runControl);
      document.title = BRAND + (task ? '新建任务' : '科研插件');
      if (task) { if (!EMBED) setTimeout(function () { ta.focus(); }, 30); typeTitle(); } else typeHero();
    }
    renderRunLocation();
    sync();
    window.ONBOARD?.onNavigate?.(view, id);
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
  /* 链接显示层与原生输入框共享字号、换行和滚动，原始草稿不插入 HTML。 */
  function syncLinkScroll() { linkContent.style.transform = 'translate(' + (-ta.scrollLeft) + 'px,' + (-ta.scrollTop) + 'px)'; }
  function renderInputLinks() {
    var links = window.TEXT_LINKS.parts(ta.value).some(function (part) { return !!part.href; }) || INLINE_MENTIONS.ranges(ta.value, st.att).length > 0;
    editor.classList.toggle('has-rich-text', links); linkView.hidden = !links;
    if (!links) { linkContent.innerHTML = ''; linkMarkup = ''; return; }
    var markup = INLINE_MENTIONS.html(ta.value, st.att, { mirror: true }) + '<span aria-hidden="true">&#8203;</span>';
    if (markup !== linkMarkup) { linkContent.innerHTML = markup; linkMarkup = markup; }
    var css = getComputedStyle(ta);
    ['fontFamily', 'fontSize', 'fontWeight', 'fontStyle', 'lineHeight', 'letterSpacing', 'textAlign', 'direction', 'tabSize', 'paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft'].forEach(function (property) { linkContent.style[property] = css[property]; });
    linkView.style.width = ta.clientWidth + 'px';
    // 用字体缩小后节省的宽度作为内边距，胶囊总宽不变，光标和选区仍与原生输入对齐。
    linkContent.querySelectorAll('.inline-plugin').forEach(function (el) {
      el.style.fontSize = css.fontSize; el.style.fontWeight = css.fontWeight; el.style.paddingInline = '0px';
      if (el.getClientRects().length !== 1) return;
      var width = el.getBoundingClientRect().width;
      el.style.fontSize = Math.max(12, parseFloat(css.fontSize) - 1) + 'px'; el.style.fontWeight = '500';
      var compactWidth = el.getBoundingClientRect().width;
      if (compactWidth > width) { el.style.fontSize = css.fontSize; el.style.fontWeight = css.fontWeight; return; }
      var padding = (width - compactWidth) / 2;
      el.style.paddingInline = padding + 'px';
      if (el.getClientRects().length !== 1) { el.style.fontSize = css.fontSize; el.style.fontWeight = css.fontWeight; el.style.paddingInline = '0px'; }
    });
    syncLinkScroll();
  }
  function rememberMentions() {
    mentionSnapshots.delete(ta.value);
    mentionSnapshots.set(ta.value, st.att.filter(function (a) { return Array.isArray(a.inlineRefs); }).map(function (a) { return Object.assign({}, a, { inlineRefs: a.inlineRefs.map(function (r) { return Object.assign({}, r); }) }); }));
    if (mentionSnapshots.size > 100) mentionSnapshots.delete(mentionSnapshots.keys().next().value);
  }
  function reconcileDraft() {
    if (lastDraft === ta.value) return false;
    var count = st.att.length; st.att = INLINE_MENTIONS.reconcile(lastDraft, ta.value, st.att); lastDraft = ta.value;
    return count !== st.att.length;
  }
  function selectInline(el) {
    var start = +el.dataset.inlineStart, end = +el.dataset.inlineEnd;
    closeSlash(); ta.focus({ preventScroll: true }); ta.setSelectionRange(start, end);
  }
  linkContent.addEventListener('mousedown', function (e) { var el = e.target.closest('[data-inline-start]'); if (el) { e.preventDefault(); selectInline(el); } });
  linkContent.addEventListener('keydown', function (e) {
    var el = e.target.closest('[data-inline-start]');
    if (!el || ['Enter', ' ', 'Backspace', 'Delete'].indexOf(e.key) < 0) return;
    e.preventDefault(); selectInline(el);
    if (e.key === 'Backspace' || e.key === 'Delete') {
      var range = INLINE_MENTIONS.bounds(ta.value, st.att, ta.selectionStart, ta.selectionEnd, 'deleteContentBackward');
      ta.setSelectionRange(range.start, range.end); document.execCommand('delete');
    }
  });
  ta.addEventListener('beforeinput', function (e) {
    if (e.inputType === 'historyUndo' || e.inputType === 'historyRedo') return;
    rememberMentions();
    if (!e.inputType || !/^(insert|delete)/.test(e.inputType)) return;
    var range = INLINE_MENTIONS.bounds(ta.value, st.att, ta.selectionStart, ta.selectionEnd, e.inputType);
    if (range.start !== ta.selectionStart || range.end !== ta.selectionEnd) ta.setSelectionRange(range.start, range.end);
  });
  ta.addEventListener('compositionstart', function () { composing = true; closeSlash(); });
  ta.addEventListener('compositionend', function () { composing = false; checkSlash(); });
  ta.addEventListener('click', checkSlash);
  ta.addEventListener('keyup', function (e) { if (/^(ArrowLeft|ArrowRight|Home|End)$/.test(e.key)) checkSlash(); });
  ta.addEventListener('scroll', syncLinkScroll);
  window.addEventListener('resize', renderInputLinks);
  if (window.ResizeObserver) new ResizeObserver(renderInputLinks).observe(editor);
  /* ---------- 输入框 ---------- */
  function autosize() {
    var scroll = ta.scrollTop;
    ta.style.height = 'auto';
    ta.style.height = ta.scrollHeight + 'px';
    ta.scrollTop = scroll;
  }
  function sync() {
    if (reconcileDraft()) { drawAtt(); return; }
    rememberMentions();
    var b = $('b-send'), uploading = st.att.some(function (a) { return a.kind === 'upload' && a.pct < 100; }), has = !uploading && (!!ta.value.trim() || st.att.length > 0), stop = now.view === 'chat' && !has && !uploading && CHAT.running(now.id);
    b.disabled = !has && !stop; b.classList.toggle('is-stop', stop); b.setAttribute('aria-label', stop ? '停止' : uploading ? '文件上传中' : '发送'); b.title = uploading ? '文件上传完成后才能发送' : '';
    autosize();
    renderInputLinks();
    renderHomeStarters();
    if (now.view === 'task') S.renderRecentProjects();
  }
  ta.addEventListener('input', function (e) {
    if ((e.inputType === 'historyUndo' || e.inputType === 'historyRedo') && mentionSnapshots.has(ta.value)) {
      var restored = mentionSnapshots.get(ta.value);
      st.att = st.att.filter(function (a) { return !Array.isArray(a.inlineRefs) && !restored.some(function (old) { return old.kind === a.kind && old.id === a.id; }); }).concat(restored.map(function (a) { return Object.assign({}, a, { inlineRefs: a.inlineRefs.map(function (r) { return Object.assign({}, r); }) }); }));
      lastDraft = ta.value; drawAtt();
    } else sync();
    if (ta.selectionStart === ta.value.length) { ta.scrollTop = ta.scrollHeight; syncLinkScroll(); }
    if (!e.isComposing && !composing) checkSlash(); queueIntent(); if (!typedOnce && ta.value.trim()) { typedOnce = true; burst(); } if (!ta.value.trim()) typedOnce = false;
  });

  /* ---------- 已选的技能 / 连接器 ---------- */
  /* 上传与引用的文件共用文件卡；技能 / 连接器 / 智能体使用小标签。 */
  function drawAtt() {
    var ups = window.INPUT_FILES.groups(st.att, true);
    var previous = att.querySelector('.fcards.is-batch'), scroll = previous ? previous.scrollTop : 0;
    var batch = ups.length > 3, label = ups.length + ' 个附件';
    att.innerHTML = (ups.length ? (batch ? '<div class="fcards-count">' + icon('tFiles') + label + '</div>' : '')
      + '<div class="fcards' + (batch ? ' is-batch' : '') + '"' + (batch ? ' role="group" aria-label="' + label + '"' : '') + '>' + ups.map(function (x) {
      var a = x.folder ? x : x.files[0], up = x.pct < 100, reference = a.kind === 'file';
      var source = reference ? (a.sourceTaskTitle ? '来自任务：' + a.sourceTaskTitle : '来自当前任务') : '';
      var hint = a.name + (source ? '\n' + source : '');
      /* 与气泡上方的文件卡同一样式：一行，类型图标 + 文件名；上传中图标位换成进度环，卡片底边有一条细进度线。
         图片也用图片类型图标（缩略图在白底图片上会像空框），悬停时在卡片上方浮出预览 */
      return '<span class="fcard is-sent is-edit' + (up ? ' is-up' : '') + '" data-up="' + esc(a.id) + '" data-file-name="' + esc(hint) + '" tabindex="0" aria-label="' + esc(a.name) + ' · ' + esc(source || S.fileSize(a.size)) + (up ? ' · 上传中' : '') + '">'
        + (up ? '<span class="f-ring" aria-hidden="true"><svg viewBox="0 0 24 24"><circle class="tr" cx="12" cy="12" r="9"/><circle class="pr" cx="12" cy="12" r="9" style="stroke-dashoffset:' + (56.55 * (1 - a.pct / 100)).toFixed(2) + '"/></svg></span>' : x.folder ? '<span class="f-folder-icon">' + icon('tFolder') + '</span>' : S.fileIcon(window.INPUT_FILES.extension(a)))
        + '<span class="f-n"><b>' + esc(a.name) + '</b></span>' + (x.folder ? '<small class="f-folder-count">' + x.files.length + ' 个文件</small>' : '') + (up ? '<em class="f-pct">' + Math.round(a.pct) + '%</em>' : '')
        + '<button type="button" data-rm="' + x.index + '"' + (x.folder ? ' data-folder="' + esc(x.id) + '"' : '') + ' aria-label="' + (up ? '取消上传 ' : '移除 ') + esc(a.name) + '">' + icon('close') + '</button>'
        + (up ? '<i class="f-bar" style="width:' + a.pct + '%"></i>' : '')
        + (!batch && !up && a.url ? '<span class="f-peek" aria-hidden="true"><img src="' + a.url + '" alt=""></span>' : '') + '</span>';
    }).join('') + '</div>' : '') + st.att.map(function (a, i) {
      if (a.kind === 'upload' || a.kind === 'file' || INLINE_MENTIONS.hasInline(ta.value, a)) return '';
      var label = ({ scp: '连接器 · ', agent: '智能体 · ', skill: '技能 · ' })[a.kind] + a.name;
      return '<span class="tag" title="' + esc(label) + '">' + INLINE_MENTIONS.icon(a.kind) + esc(a.name) + '<button type="button" data-rm="' + i + '" aria-label="移除 ' + esc(label) + '">×</button></span>';
    }).join('');
    if (batch) att.querySelector('.fcards.is-batch').scrollTop = scroll;
    sync();
  }
  att.addEventListener('click', function (e) {
    var b = e.target.closest('[data-rm]'); if (!b) return;
    var index = +b.dataset.rm, batch = b.closest('.fcards.is-batch');
    var removed = b.dataset.folder ? st.att.filter(function (a) { return a.folderId === b.dataset.folder; }) : [st.att[index]];
    removed.forEach(function (a) { uploadStart.delete(a); if (a.url) URL.revokeObjectURL(a.url); });
    if (b.dataset.folder) st.att = st.att.filter(function (a) { return a.folderId !== b.dataset.folder; }); else st.att.splice(index, 1); drawAtt();
    if (batch) {
      if (e.detail === 0) {
        var buttons = att.querySelectorAll('.fcards [data-rm]');
        var next = Array.from(buttons).find(function (button) { return +button.dataset.rm >= index; }) || buttons[buttons.length - 1];
        (next || ta).focus();
      }
    } else ta.focus();
  });
  function attach(kind, id, file) {
    var key = kind + id; if (st.att.some(function (a) { return a.kind + a.id === key; })) return;
    var skill = kind === 'skill' ? M.SK.find(function (s) { return s.id === +id; }) : null;
    if (kind === 'skill' && !M.skillAvailable(skill)) { M.toast('该技能暂不可用'); return; }
    var name = kind === 'file' ? (file ? file.name : id) : kind === 'scp' ? M.scpById[String(id)].title : kind === 'agent' ? (M.AG.filter(function (a) { return a.id === id; })[0] || {}).name : skill.zh;
    var attachment = { kind: kind, id: id, name: name };
    if (file) ['refKind', 'artifactId', 'uploadId', 'sourceTaskId', 'sourceTaskTitle'].forEach(function (k) { if (file[k] !== undefined) attachment[k] = file[k]; });
    st.att.push(attachment); drawAtt(); if (typeof queueIntent === 'function') queueIntent();
  }

  /* ---------- “/” 选择：我的插件优先，其次精选，再其次其他可用；连接器只列可用的 ---------- */
  function checkSlash() {
    if (composing || ta.selectionStart !== ta.selectionEnd) { closeSlash(); return; }
    var pos = ta.selectionStart, before = ta.value.slice(0, pos), m = INLINE_MENTIONS.trigger(ta.value, pos, st.att);
    /* @ 默认引用本任务文件，输入关键词后搜索本项目产物；复用 / 的弹层和键盘操作。 */
    var am = now.view === 'chat' && window.CHAT && CHAT.mentions ? before.match(/(^|\s)@([^\s@]*)$/) : null;
    if (am) { st.slashFrom = pos - am[2].length - 1; openAt(am[2]); return; }
    if (!m) { closeSlash(); return; }
    st.slashFrom = m.start; openSlash(m.query);
  }
  function openAt(q) {
    q = (q || '').trim();
    var all = CHAT.mentions(q), used = {}, legacyUsed = {};
    st.att.forEach(function (a) { if (a.kind === 'file') { used[a.id] = 1; if (!a.sourceTaskId) legacyUsed[a.name] = 1; } });
    var arts = all.arts, ups = all.ups, projectArts = all.projectArts || [], n = 0;
    st.opts = arts.concat(ups, projectArts).map(function (f) { return { kind: 'file', id: f.id, file: f }; }); st.sel = 0;
    function row(f, crossTask) {
      var sub = (crossTask ? '来自任务：' + f.sourceTaskTitle + (f.sub ? ' · ' : '') : '') + (f.sub || '');
      var selected = used[f.id] || (!crossTask && legacyUsed[f.name]);
      return '<div class="opt" role="option" data-i="' + (n++) + '"><span class="ico f">' + f.icon + '</span><div><b>' + esc(f.name) + (!crossTask && f.main ? '<em class="main-t">主产物</em>' : '') + (selected ? '<em class="mine">已引用</em>' : '') + '</b><span title="' + esc(sub) + '">' + esc(sub) + '</span></div></div>';
    }
    var h = '';
    if (arts.length) h += '<div class="grp">本任务产物</div>' + arts.map(function (f) { return row(f, false); }).join('');
    if (ups.length) h += '<div class="grp">本任务上传</div>' + ups.map(function (f) { return row(f, false); }).join('');
    if (projectArts.length) h += '<div class="grp">项目其他产物</div>' + projectArts.map(function (f) { return row(f, true); }).join('');
    if (!st.opts.length) h = '<div class="empty-s">' + (q ? (all.project ? '本任务和当前项目中没有匹配的文件' : '本任务中没有匹配的文件') : '这个任务还没有产物或上传的文件') + '</div>';
    h += '<div class="hint-s"><span>↑↓ 选择 · Enter 引用 · Esc 关闭</span><span>' + (all.project ? (q ? '已匹配本任务文件及当前项目产物' : '输入关键词可搜索本项目其他产物') : '继续输入可筛选本任务文件') + '</span></div>';
    slash.innerHTML = h; slash.hidden = false; hi();
  }
  function rank(s, q, mine) { var z = (s.zh + ' ' + s.slug + ' ' + M.intro(s)).toLowerCase(); if (q && z.indexOf(q) < 0) return -1; return (mine[s.id] ? 0 : 10) + (s.rec ? 0 : 5) + ((s.zh || '').toLowerCase().indexOf(q) >= 0 ? 0 : 2); }
  function openSlash(q) {
    q = (q || '').toLowerCase();
    var mine = M.added();
    var sk = M.SK.filter(function (s) { return M.skillAvailable(s) && (q || mine[s.id] || s.rec === '主推' || s.rec === '场景推荐'); })
      .map(function (s) { return [s, rank(s, q, mine)]; }).filter(function (x) { return x[1] >= 0; })
      .sort(function (a, b) { return a[1] - b[1] || M.order(a[0]) - M.order(b[0]); }).slice(0, q ? 8 : 6).map(function (x) { return x[0]; });
    var sc = M.SC.filter(function (p) { return M.svcVisible(p) && (!q || (p.title + ' ' + (M.SI[p.id] || '') + ' ' + p.domain).toLowerCase().indexOf(q) >= 0); }).slice(0, q ? 4 : 3);
    st.opts = sk.map(function (s) { return { kind: 'skill', id: s.id }; }).concat(sc.map(function (p) { return { kind: 'scp', id: p.id }; }));
    st.sel = 0;
    var h = '';
    /* 已添加的技能排在前面，用分组标题区分「我的技能」和「推荐技能」，不在每一行上打「已添加」 */
    var skRow = function (s, i) { return '<div class="opt" role="option" data-i="' + i + '"><span class="ico ' + M.skillIconColor(s) + '">' + icon(M.ICO[M.sub(s)] || 'spark') + '</span><div><b>' + esc(s.zh) + ' ' + M.betaBadge(s) + '</b><span>' + esc(M.intro(s)) + '</span></div></div>'; };
    var nMine = sk.filter(function (s) { return mine[s.id]; }).length;
    sk.forEach(function (s, i) {
      if (i === 0 && nMine) h += '<div class="grp">我的技能</div>';
      if (i === nMine) h += '<div class="grp">' + (q ? (nMine ? '其他技能' : '技能') : '推荐技能') + '</div>';
      h += skRow(s, i);
    });
    if (sc.length) h += '<div class="grp">连接器</div>' + sc.map(function (p, j) {
      return '<div class="opt" role="option" data-i="' + (sk.length + j) + '">' + M.scpIcon(p, true) + '<div><b>' + esc(p.title) + '</b><span>' + esc(M.SI[p.id] || p.domain) + '</span></div></div>'; }).join('');
    if (!st.opts.length) h = '<div class="empty-s">没有匹配的技能或连接器</div>';
    h += '<div class="hint-s"><span>↑↓ 选择 · Enter 确认 · Esc 关闭</span><span>继续输入可筛选</span></div>';
    slash.innerHTML = h; slash.hidden = false; hi();
  }
  function hi() { [].forEach.call(slash.querySelectorAll('.opt'), function (o) { o.classList.toggle('on', +o.dataset.i === st.sel); if (+o.dataset.i === st.sel) o.scrollIntoView({ block: 'nearest' }); }); }
  function closeSlash() { slash.hidden = true; st.opts = []; }
  function pick(i) {
    var o = st.opts[i]; if (!o || st.slashFrom < 0) return;
    var from = st.slashFrom, to = ta.selectionStart;
    if (o.kind !== 'skill' && o.kind !== 'scp') {
      var result = INLINE_MENTIONS.edit(ta.value, st.att, from, to, '');
      ta.value = result.text; st.att = result.att; lastDraft = ta.value;
      ta.setSelectionRange(from, from); attach(o.kind, o.id, o.file); closeSlash(); ta.focus(); sync(); return;
    }
    var plugin = o.kind === 'skill' ? M.SK.find(function (a) { return a.id === +o.id; }) : M.scpById[String(o.id)];
    if (!plugin) { closeSlash(); return; }
    var name = o.kind === 'skill' ? plugin.zh : plugin.title, inserted = INLINE_MENTIONS.insertion(ta.value, from, to, name);
    rememberMentions(); closeSlash(); ta.focus(); ta.setSelectionRange(from, to);
    if (!document.execCommand('insertText', false, inserted.value)) {
      var changed = INLINE_MENTIONS.edit(ta.value, st.att, from, to, inserted.value);
      ta.value = changed.text; st.att = changed.att; lastDraft = ta.value;
    }
    reconcileDraft();
    var attachment = st.att.find(function (a) { return a.kind === o.kind && a.id === o.id; });
    if (!attachment) { attachment = { kind: o.kind, id: o.id, name: name }; st.att.push(attachment); }
    attachment.inlineRefs = (attachment.inlineRefs || []).concat([{ start: inserted.start, end: inserted.end, label: inserted.label }]);
    lastDraft = ta.value; ta.setSelectionRange(inserted.caret, inserted.caret); closeSlash(); rememberMentions(); drawAtt();
  }
  slash.addEventListener('mousedown', function (e) { var o = e.target.closest('.opt'); if (!o) return; e.preventDefault(); pick(+o.dataset.i); });
  ta.addEventListener('keydown', function (e) {
    if (e.isComposing || composing) return;
    if (!e.shiftKey && !e.metaKey && !e.ctrlKey && !e.altKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && ta.selectionStart === ta.selectionEnd) {
      var caret = ta.selectionStart, token = INLINE_MENTIONS.ranges(ta.value, st.att).find(function (r) { return e.key === 'ArrowLeft' ? r.start < caret && caret <= r.end : r.start <= caret && caret < r.end; });
      if (token) { e.preventDefault(); var edge = e.key === 'ArrowLeft' ? token.start : token.end; ta.setSelectionRange(edge, edge); closeSlash(); return; }
    }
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
    var range = INLINE_MENTIONS.bounds(ta.value, st.att, ta.selectionStart, ta.selectionEnd, 'insertText');
    var changed = INLINE_MENTIONS.edit(ta.value, st.att, range.start, range.end, '/');
    ta.value = changed.text; st.att = changed.att; lastDraft = ta.value; ta.focus(); ta.setSelectionRange(range.start + 1, range.start + 1); drawAtt(); checkSlash();
  });
  /* 上传：「+」打开系统文件选择（可多选），也支持把文件拖进输入框；图片显示缩略图，其余显示带扩展名的文件图标 */
  var picker = document.createElement('input'); picker.type = 'file'; picker.multiple = true; picker.hidden = true; document.body.appendChild(picker);
  var folderPicker = document.createElement('input'); folderPicker.type = 'file'; folderPicker.multiple = true; folderPicker.hidden = true; folderPicker.setAttribute('webkitdirectory', ''); document.body.appendChild(folderPicker);
  var uploadStart = new WeakMap(), uploadTimer = 0;
  function addFiles(list) {
    var batchId = 'folder-' + (crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
    [].forEach.call(list || [], function (item) {
      var f = item.file || item, path = item.relativePath || f.webkitRelativePath || '', folder = path.indexOf('/') > 0;
      var ext = (f.name.match(/\.([^.]+)$/) || [, ''])[1].toLowerCase(), id = (folder ? batchId + ':' + path : f.name) + ':' + f.size + ':' + f.lastModified;
      if (st.att.some(function (a) { return a.kind === 'upload' && a.id === id; })) return;
      var a = { kind: 'upload', id: id, name: f.name, ext: ext, size: f.size, fileRef: window.INPUT_FILES.put(f), uploadedAt: Date.now(), mime: f.type, url: /^image\//.test(f.type) ? URL.createObjectURL(f) : '', pct: 0 };
      if (folder) { a.folderName = path.split('/')[0]; a.folderId = batchId + ':' + a.folderName; a.relativePath = path; }
      st.att.push(a); uploadStart.set(a, performance.now());
    });
    if (!uploadTimer && st.att.some(function (a) { return uploadStart.has(a); })) uploadTimer = setInterval(updateUploads, 80);
    drawAtt(); ta.focus();
  }
  /* 一次更新整批文件的模拟进度，同一批完成时只刷新一次附件区。 */
  function updateUploads() {
    var now = performance.now(), pending = false, completed = false;
    st.att.forEach(function (a) {
      if (!uploadStart.has(a)) return;
      var dur = Math.min(2400, 800 + a.size / 4000), p = (now - uploadStart.get(a)) / dur;
      if (p >= 1) {
        a.pct = 100;
        uploadStart.delete(a);
        completed = true;
        return;
      }
      pending = true;
      a.pct = Math.min(99, 100 * (1 - Math.pow(1 - p, 2)));
      var el = att.querySelector('[data-up="' + CSS.escape(a.id) + '"]');
      if (el) { var r = el.querySelector('.pr'), b = el.querySelector('.f-bar'), t = el.querySelector('.f-pct'); if (r) r.style.strokeDashoffset = (56.55 * (1 - a.pct / 100)).toFixed(2); if (b) b.style.width = a.pct + '%'; if (t) t.textContent = Math.round(a.pct) + '%'; }
    });
    if (completed || st.att.some(function (a) { return a.folderId && uploadStart.has(a); })) drawAtt();
    if (!pending) { clearInterval(uploadTimer); uploadTimer = 0; }
  }
  var uploadMenu = $('m-upload'), uploadButton = $('b-plus');
  uploadButton.addEventListener('click', function (e) { e.stopPropagation(); var open = uploadMenu.hidden; closeMenus(); uploadMenu.hidden = !open; uploadButton.setAttribute('aria-expanded', String(open)); if (S.hideTooltip) S.hideTooltip(); });
  uploadMenu.addEventListener('click', function (e) { var choice = e.target.closest('[data-upload]'); if (!choice) return; closeMenus(); var input = choice.dataset.upload === 'folder' ? folderPicker : picker; input.value = ''; input.click(); });
  uploadButton.addEventListener('keydown', function (e) { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); closeMenus(); uploadMenu.hidden = false; uploadButton.setAttribute('aria-expanded', 'true'); var options = uploadMenu.querySelectorAll('button'); options[e.key === 'ArrowUp' ? options.length - 1 : 0].focus(); } });
  uploadMenu.addEventListener('keydown', function (e) { var options = Array.from(uploadMenu.querySelectorAll('button')), index = options.indexOf(document.activeElement); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); options[(index + (e.key === 'ArrowDown' ? 1 : options.length - 1)) % options.length].focus(); } if (e.key === 'Tab') closeMenus(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !uploadMenu.hidden) { e.preventDefault(); e.stopPropagation(); closeMenus(); uploadButton.focus(); } }, true);
  [picker, folderPicker].forEach(function (input) { input.addEventListener('cancel', function () { uploadButton.focus(); }); });
  folderPicker.addEventListener('change', function () { addFiles(folderPicker.files); });
  picker.addEventListener('change', function () { addFiles(picker.files); });
  var box = $('cmp-box');
  box.addEventListener('dragover', function (e) { if (e.dataTransfer && [].indexOf.call(e.dataTransfer.types, 'Files') >= 0) { e.preventDefault(); box.classList.add('is-drop'); } });
  box.addEventListener('dragleave', function (e) { if (!box.contains(e.relatedTarget)) box.classList.remove('is-drop'); });
  box.addEventListener('drop', function (e) {
    if (!e.dataTransfer || [].indexOf.call(e.dataTransfer.types, 'Files') < 0) return;
    e.preventDefault(); box.classList.remove('is-drop');
    var entries = Array.from(e.dataTransfer.items || []).filter(function (item) { return item.kind === 'file'; }).map(function (item) { return item.webkitGetAsEntry ? item.webkitGetAsEntry() : null; });
    if (!entries.some(function (entry) { return entry && entry.isDirectory; })) { addFiles(e.dataTransfer.files); return; }
    function read(entry, path) {
      if (entry.isFile) return new Promise(function (resolve, reject) { entry.file(function (file) { resolve([{ file: file, relativePath: path }]); }, reject); });
      var reader = entry.createReader(), children = [];
      return new Promise(function (resolve, reject) { function next() { reader.readEntries(function (batch) { if (batch.length) { children = children.concat(Array.from(batch)); next(); } else resolve(children); }, reject); } next(); }).then(function (items) { return Promise.all(items.map(function (child) { return read(child, path + '/' + child.name); })); }).then(function (lists) { return lists.flat(); });
    }
    Promise.all(entries.filter(Boolean).map(function (entry) { return read(entry, entry.isDirectory ? entry.name : ''); })).then(function (lists) { var files = lists.flat(); if (files.length) addFiles(files); else M.toast('所选文件夹为空，请选择包含文件的文件夹。'); }).catch(function () { M.toast('文件夹读取失败，请通过“选择文件夹”重试。'); });
  });

  /* ---------- 下拉：审批方式 / 模型 / 项目 ---------- */
  /* 项目菜单：与模型菜单同一套样式（图标 + 名称 + 选中对勾）。每个项目用文件夹图标（general 与侧栏一致用地球），
     「不选择项目」用虚线文件夹，一眼能和具体项目区分；项目多时顶部可以搜索，底部是「新建项目」 */
  var NO_PROJ_IC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path stroke-dasharray="2.6 2.4" d="M3.5 18V6.5c0-.6.4-1 1-1h4l2 2h9c.6 0 1 .4 1 1V18c0 .6-.4 1-1 1h-15c-.6 0-1-.4-1-1z"/></svg>';
  function setProjectLabel(name) { st.project = name || ''; var label = $('proj-t'); label.textContent = st.project || '选择项目'; label.title = st.project; }
  function projMenu() {
    var projects = S.projects();
    function row(v, ic, name, sub) {
      var on = v === st.project;
      return '<button type="button" role="option" data-v="' + esc(v) + '" aria-selected="' + on + '"' + (on ? ' class="on"' : '') + '><span class="mm-ic">' + ic + '</span><span class="mm-n">' + esc(name) + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</span><span class="mm-ck">' + icon('tCheck') + '</span></button>';
    }
    $('m-proj').innerHTML = (projects.length > 6 ? '<label class="pm-s">' + icon('search') + '<input type="text" placeholder="搜索项目" aria-label="搜索项目" data-pm-q></label>' : '')
      + '<div class="pm-list-wrap"><div class="pm-l" role="listbox" aria-label="选择项目">' + row('', NO_PROJ_IC, '不选择项目', '任务产物保存在默认位置')
      + projects.map(function (p) { return row(p, icon(p === 'general' ? 'globe' : 'tFolder'), p); }).join('')
      + '<p class="pm-e" hidden>没有匹配的项目</p></div></div>'
      + '<i class="pm-div"></i><button type="button" class="pm-new" data-pm-new><span class="mm-ic">' + icon('plusS') + '</span><span class="mm-n">新建项目</span></button>'
      + (S.recentProjectsHidden() ? '<button type="button" class="pm-new" data-pm-recent><span class="mm-ic">' + icon('tFolder') + '</span><span class="mm-n">显示首页项目列表</span></button>' : '');
    updateProjectMenu();
  }
  function updateProjectMenu() {
    var menu = $('m-proj'); if (menu.hidden) return;
    var list = menu.querySelector('.pm-l'), wrap = menu.querySelector('.pm-list-wrap');
    wrap.classList.toggle('can-scroll-up', list.scrollTop > 1);
    wrap.classList.toggle('can-scroll-down', list.scrollHeight - list.clientHeight - list.scrollTop > 1);
  }
  projMenu();
  $('m-proj').classList.add('mm', 'pm');
  $('m-proj').addEventListener('scroll', function (e) { if (e.target.matches('.pm-l')) updateProjectMenu(); }, true);
  window.addEventListener('resize', updateProjectMenu);
  $('m-proj').addEventListener('input', function (e) {
    if (!e.target.matches('[data-pm-q]')) return;
    var q = e.target.value.trim().toLowerCase(), n = 0;
    [].forEach.call(this.querySelectorAll('.pm-l button[data-v]'), function (b) { var show = !q || (b.dataset.v && b.dataset.v.toLowerCase().indexOf(q) >= 0); b.hidden = !show; if (show) n++; });
    this.querySelector('.pm-e').hidden = n > 0;
    updateProjectMenu();
  });
  $('m-proj').addEventListener('click', function (e) {
    if (e.target.closest('[data-pm-recent]')) { this.hidden = true; S.setRecentProjectsVisible(true); return; }
    if (e.target.closest('[data-pm-new]')) { this.hidden = true; if (window.SHELL && SHELL.newProject) SHELL.newProject(); }
  });
  /* 侧栏新建项目后，输入框的项目菜单同步出现新项目；在新建任务页时，直接选中它 */
  document.addEventListener('pm-projects', function (e) {
    var d = e.detail || {}, selected = st.project;
    if (d.type === 'rename' && selected === d.oldName) setProjectLabel(d.name);
    else if (d.type === 'delete' && selected === d.name) setProjectLabel('');
    else if (!d.type && location.hash === '#new' && d.name) setProjectLabel(d.name);
    projMenu();
  });
  $('recent-project-list').addEventListener('click', function (e) {
    var row = e.target.closest('[data-recent-proj]'); if (!row) return;
    setProjectLabel(row.dataset.recentProj);
    S.hideRecentProjectsAfterSelection(); projMenu(); closeMenus(); ta.focus();
  });
  $('recent-projects-close').addEventListener('click', function () { S.setRecentProjectsVisible(false); });
  /* 模型选择：图标 + 名称 + 右侧能力标签 + 选中对勾。书生系列用书生头像，第三方使用各自图标。 */
  var MODELS = [['默认', '默认配置', 'def'], ['书生-Agents-A1', '深度检索', 'ss'], ['书生-A1.5', '工具调用', 'ss'], ['书生-S2', '科学专精', 'ss'], ['书生-Atria-Dawn-Preview', '长程任务', 'ss'],
    ['Qwen3.7-Plus', '工具调用', 'qwen'], ['Kimi-K2', '长文本', 'kimi'], ['DeepSeek-V4.1-Flash-1017', '快速推理', 'deepseek']];
  /* 第三方模型图标：来自项目根目录的 qwen-icon.svg / kimi-icon.svg，颜色改为 currentColor 以适配明暗主题 */
  var VENDOR_ICON = { qwen: '<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" > <path d="M18.444 11.8206L16.4777 8.38123L16.2465 7.97582L17.2878 6.1556C17.324 6.09318 17.3416 6.02344 17.3416 5.95289C17.3416 5.88234 17.324 5.81264 17.2878 5.75018L16.1308 3.72644C16.0948 3.66401 16.0441 3.61374 15.9839 3.57807C15.9245 3.54321 15.8547 3.52374 15.7832 3.52374H11.3866L10.3453 1.7027C10.2738 1.57784 10.1414 1.5 9.99848 1.5H7.68456C7.61313 1.5 7.54409 1.51946 7.48466 1.55432C7.42443 1.58919 7.37387 1.64027 7.33773 1.7027L5.37068 5.14291L5.13944 5.5467H3.05678C2.98532 5.5467 2.91628 5.56614 2.85687 5.60099C2.79665 5.63588 2.74526 5.68695 2.70993 5.74937L1.55379 7.77315C1.51766 7.83557 1.5 7.9053 1.5 7.97582C1.5 8.04637 1.51766 8.1161 1.55379 8.17852L3.75207 12.0233L2.71074 13.8443C2.67461 13.9068 2.65695 13.9765 2.65695 14.0471C2.65695 14.1176 2.67461 14.1874 2.71074 14.2498L3.86769 16.2735C3.90382 16.3359 3.9544 16.3863 4.01462 16.4219C4.07483 16.4567 4.14388 16.4762 4.21534 16.4762H8.6111L9.65242 18.2973C9.7239 18.4222 9.85635 18.4991 9.99926 18.5H12.3132C12.3846 18.5 12.4537 18.4805 12.5139 18.4456C12.5733 18.4108 12.6247 18.3597 12.6608 18.2973L14.8592 14.4524H16.9418C17.0132 14.4524 17.0822 14.433 17.1425 14.3982C17.2019 14.3633 17.2533 14.3122 17.2894 14.2498L18.4464 12.226C18.4825 12.1636 18.5001 12.0938 18.5001 12.0233C18.5001 11.9528 18.4825 11.883 18.4464 11.8206H18.444ZM7.68538 1.9054L8.84234 3.92914L7.68538 5.95208H16.941L15.784 7.975H6.75965L5.48628 5.74937L7.68538 1.9054ZM8.61029 16.0717L4.21453 16.07L5.37149 14.0462H7.68538L3.05758 5.95208H5.37149L6.52841 7.97582L9.88285 13.8451L8.61029 16.0717ZM15.7824 12.0233L14.6263 9.99959L9.99848 18.0938L8.84152 16.07L9.99926 14.0471L13.3545 8.17934H15.8997L18.0971 12.0233H15.7824Z" fill="currentColor" /> </svg>', kimi: '<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">  <path fill-rule="evenodd" clip-rule="evenodd" d="M16.4777 5.5913C16.5934 5.44348 16.6946 5.30822 16.8014 5.17739C16.8509 5.11567 16.8469 5.06874 16.7985 5.00443C16.3347 4.39465 16.2907 3.71724 16.5579 3.03022C16.7582 2.51283 17.2017 2.27076 17.7434 2.21902C18.0816 2.18724 18.4131 2.22198 18.7202 2.38643C19.1241 2.60226 19.3595 2.93191 19.4357 3.38648C19.4967 3.74902 19.4852 4.10343 19.3825 4.45452C19.2006 5.0765 18.7535 5.39876 18.1407 5.48043C17.6322 5.54843 17.117 5.55693 16.6037 5.5913C16.5642 5.59426 16.5235 5.5913 16.4777 5.5913Z" fill="currentColor"/> <path fill-rule="evenodd" clip-rule="evenodd" d="M15.223 2.80603H12.159L9.73276 8.33842H6.3032V2.82968H3.5625V17.0831H6.30393V11.0787H11.1375C11.5457 11.0786 11.9455 10.9619 12.2896 10.7423C12.6338 10.5227 12.9081 10.2094 13.0803 9.83923V17.0834H15.8217V11.0787C15.8218 10.3863 15.5597 9.71944 15.0883 9.21225C14.6168 8.70507 13.9709 8.39512 13.2802 8.3447V8.33731H11.775C12.1376 8.21344 12.4709 8.01618 12.754 7.75784C13.037 7.49951 13.2639 7.18563 13.4203 6.83577L15.223 2.80603Z" fill="currentColor"/>   </svg>' };
  (function () {
    var head = modelSageLogo;
    VENDOR_ICON.deepseek = '<span class="mm-deepseek" aria-hidden="true"></span>';
    $('m-model').innerHTML = '<div class="mm-list">' + MODELS.map(function (m, i) {
      var ico = m[2] === 'def' ? icon('tModelDefault') : m[2] === 'ss' ? head : VENDOR_ICON[m[2]] || '<b class="mm-mono">' + m[2] + '</b>';
      return '<button type="button" role="option" data-v="' + esc(m[0]) + '"' + (i === 0 ? ' class="on" aria-selected="true"' : ' aria-selected="false"') + '><span class="mm-ic">' + ico + '</span><span class="mm-n">' + esc(m[0]) + '</span><span class="mm-t">' + esc(m[1]) + '</span><span class="mm-ck">' + icon('tCheck') + '</span></button>';
    }).join('') + '</div>';
    $('m-model').setAttribute('role', 'listbox'); $('m-model').classList.add('mm');
    $('m-model').setAttribute('aria-label', '选择模型');
    $('m-model').querySelector('.mm-list').addEventListener('scroll', updateModelMenuOverflow, { passive: true });
    window.addEventListener('resize', updateModelMenu);
    /* 选中后，输入框上的模型按钮换成该模型的图标（默认 / 书生头像 / 首字母徽标） */
    $('m-model').addEventListener('click', function (e) {
      var b = e.target.closest('button[data-v]'), ic = b && b.querySelector('.mm-ic'), slot = $('b-model').querySelector('.mi');
      if (ic && slot) { slot.innerHTML = ic.innerHTML; slot.classList.toggle('is-ss', !!ic.querySelector('svg:not([viewBox="0 0 24 24"])')); }
    });
  })();
  function updateModelMenu() {
    var menu = $('m-model'); if (menu.hidden) return;
    menu.style.removeProperty('--mm-available-height');
    var desiredHeight = menu.offsetHeight, rect = $('b-model').getBoundingClientRect();
    var below = innerHeight - rect.bottom, above = rect.top;
    var up = !!menu.closest('.chat-dock') || (below < desiredHeight + 20 && above > below);
    menu.classList.toggle('mm-above', up);
    menu.style.setProperty('--mm-available-height', Math.max(40, Math.floor(up ? above : below) - 20) + 'px');
    updateModelMenuOverflow();
  }
  function updateModelMenuOverflow() {
    var menu = $('m-model'), list = menu.querySelector('.mm-list');
    menu.classList.toggle('can-scroll-up', list.scrollTop > 1);
    menu.classList.toggle('can-scroll-down', list.scrollHeight - list.clientHeight - list.scrollTop > 1);
  }
  [['b-appr', 'm-appr', 'appr-t'], ['b-model', 'm-model', 'model-t'], ['b-proj', 'm-proj', 'proj-t']].forEach(function (x) {
    $(x[0]).addEventListener('click', function (e) { e.stopPropagation(); var m = $(x[1]), open = m.hidden; closeMenus(); if (open && x[1] === 'm-proj') projMenu(); m.hidden = !open; if (x[0] === 'b-model') { $(x[0]).setAttribute('aria-expanded', !m.hidden); updateModelMenu(); } if (x[0] === 'b-proj') updateProjectMenu(); var q = !m.hidden && m.querySelector('[data-pm-q]'); if (q) q.focus(); });
    $(x[1]).addEventListener('click', function (e) { var b = e.target.closest('button[data-v]'); if (!b) return; if (x[0] === 'b-proj') setProjectLabel(b.dataset.v); else $(x[2]).textContent = b.dataset.v;
      [].forEach.call(this.querySelectorAll('button[data-v]'), function (c) { c.classList.toggle('on', c === b); if (c.hasAttribute('aria-selected')) c.setAttribute('aria-selected', c === b); }); this.hidden = true; if (x[0] === 'b-model') $(x[0]).setAttribute('aria-expanded', 'false'); });
  });
  function closeMenus() { ['m-appr', 'm-model', 'm-proj', 'm-run', 'm-upload'].forEach(function (id) { $(id).hidden = true; }); ['b-model', 'b-plus', 'b-run'].forEach(function (id) { $(id).setAttribute('aria-expanded', 'false'); }); }
  document.addEventListener('click', function (e) { if (!e.target.closest('.dd')) closeMenus(); });
  /* 对话内切换的是下一条消息的运行位置，首页仍与设置中的默认值同步。 */
  function selectedRunAt() {
    if (now.view === 'chat') return chatRunAt;
    return window.SETTINGS && SETTINGS.get('runAt') === 'cloud' ? 'cloud' : 'local';
  }
  function renderRunLocation() {
    var remote = now.view === 'chat' && CHAT.remoteDemo(now.id);
    var value = selectedRunAt(), cloud = value === 'cloud';
    var label = '运行位置：' + (remote && chatSshHost ? '云端 SSH 主机 ' + chatSshHost : cloud ? '云端' : '本机');
    runButton.querySelector('.mi').innerHTML = icon(cloud ? 'cloud' : 'laptop');
    sshGroup.hidden = !remote;
    $('run-menu-title').textContent = now.view === 'chat' ? '此条消息要在哪里运行？' : '此任务要在哪里运行？';
    if (remote) sshOptions.innerHTML = REMOTE_DEMO.hostOptions(chatSshHost);
    runButton.setAttribute('aria-label', label);
    if (now.view === 'chat') {
      runButton.removeAttribute('title');
      runButton.dataset.tip = label;
    } else {
      runButton.title = label;
      delete runButton.dataset.tip;
    }
    runMenu.querySelectorAll(':scope > button[data-v]').forEach(function (b) {
      var selected = b.dataset.v === value;
      b.hidden = remote && b.dataset.v === 'cloud';
      b.classList.toggle('on', selected);
      b.setAttribute('aria-pressed', selected);
    });
  }
  window.TASK_RUN = renderRunLocation;
  runButton.addEventListener('click', function (e) {
    e.stopPropagation();
    var open = runMenu.hidden;
    if (open) renderRunLocation();
    closeMenus(); runMenu.hidden = !open; runButton.setAttribute('aria-expanded', open);
  });
  runMenu.addEventListener('click', function (e) {
    if (e.target.closest('[data-run-manage]')) { closeMenus(); if (window.SETTINGS) SETTINGS.open('compute'); return; }
    var host = e.target.closest('[data-ssh-host]');
    if (host) {
      chatSshHost = host.dataset.sshHost;
      chatRunAt = 'cloud';
      renderRunLocation(); closeMenus(); runButton.focus();
      return;
    }
    var option = e.target.closest('button[data-v]'); if (!option) return;
    var value = option.dataset.v;
    if (now.view === 'chat') { chatRunAt = value; chatSshHost = ''; }
    else if (window.SETTINGS) SETTINGS.set('runAt', value);
    renderRunLocation(); closeMenus(); runButton.focus();
  });
  runControl.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || runMenu.hidden) return;
    e.preventDefault(); e.stopPropagation(); closeMenus(); runButton.focus();
  });

  (function () {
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
      box.innerHTML = '<div class="pr-m"><b><span class="pr-tag">新版本</span>端砚 ' + U.ver + ' 来了</b><small>运行中的任务只展开当前一轮，新增插件管理</small></div>'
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
  })();

  /* ---------- 听写：模型选择与发送之间的麦克风。点击开始，再点或按 Esc 结束；识别出的文字接在输入框已有内容后面。
     听写时按钮变成跳动的声波、输入框提示「正在听写…」；浏览器不支持语音识别时给出提示 ---------- */
  var mic = $('b-mic'), rec = null, micBase = '', micPh = '';
  function micOff() {
    if (rec) { try { rec.stop(); } catch (e) {} rec = null; }
    mic.classList.remove('on'); mic.setAttribute('aria-pressed', 'false'); mic.dataset.tip = '听写'; mic.setAttribute('aria-label', '听写');
    if (S.refreshTooltip) S.refreshTooltip(mic, mic);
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
    mic.classList.add('on'); mic.setAttribute('aria-pressed', 'true'); mic.dataset.tip = '停止听写'; mic.setAttribute('aria-label', '停止听写');
    if (S.refreshTooltip) S.refreshTooltip(mic, mic);
    micPh = now.view === 'task' ? HOME_PH : ta.placeholder; ta.placeholder = '正在听写，说完后点击停止…'; $('cmp-box').classList.add('is-dictating');
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && mic.classList.contains('on')) micOff(); });

  /* ---------- 发送 ---------- */
  function noUrl(a) { if (a.kind !== 'upload') return a; var c = {}; Object.keys(a).forEach(function (k) { if (k !== 'url' && k !== 'pct') c[k] = a[k]; }); return c; }
  function clearInput() { if (typeof micOff === 'function' && mic.classList.contains('on')) micOff(); ta.value = ''; st.att = []; lastDraft = ''; mentionSnapshots.clear(); drawAtt(); }
  function send() {
    var btn = $('b-send'); if (btn.disabled) return;
    if (now.view === 'chat') {
      if (btn.classList.contains('is-stop')) { CHAT.stop(); sync(); return; }
      var prepared = INLINE_MENTIONS.trim(ta.value, st.att), text = prepared.text, att = prepared.att.map(noUrl);
      if (CHAT.blocked && CHAT.blocked()) { M.toast('墨点余额不足，申请提额后可以继续对话'); return; }
      if (chatSshHost && !text) { M.toast('请输入要在 SSH 主机上处理的任务'); ta.focus(); return; }
      clearInput();
      CHAT.followup(text, att, $('model-t').textContent, chatRunAt, chatSshHost);
      chatRunAt = 'local'; chatSshHost = '';
      renderRunLocation(); sync(); ta.focus();
      return;
    }
    // 从新建页发送：输入框从中央滑到底部（FLIP），宽度不变
    var first = comp.getBoundingClientRect();
    var prepared = INLINE_MENTIONS.trim(ta.value, st.att);
    var id = CHAT.create({ text: prepared.text || st.att.map(function (a) { return a.name; }).join('、'), mode: st.mode, proj: st.project, att: prepared.att.map(noUrl), appr: $('appr-t').textContent, model: $('model-t').textContent, runAt: selectedRunAt() });
    clearInput(); go('chat', id);
    var last = comp.getBoundingClientRect();
    if (comp.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      comp.animate([{ transform: 'translate(' + (first.left - last.left) + 'px,' + (first.top - last.top) + 'px)' }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.2,.7,.2,1)' });
      $('chat-stream').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
    }
  }
  $('b-send').addEventListener('click', send);
  $('chat-list').addEventListener('click', function (e) {
    if (!e.target.closest('[data-remote-prompt]')) return;
    ta.value = REMOTE_DEMO.prompt;
    sync(); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
  });

  /* ---------- 供插件页调用：带着示例指令和技能新建任务 ---------- */
  window.TASK = {
    /* 工作空间里「就此文件提问」：把文件作为引用放进当前输入框 */
    attachFile: function (name) { var file = window.CHAT && CHAT.mentions().arts.find(function (f) { return f.name === name; }); attach('file', file ? file.id : name, file); setTimeout(function () { ta.focus(); }, 30); },
    openInProject: function (name) {
      setProjectLabel(name);
      if (now.view !== 'task') { go('task'); return; }
      closeMenus(); closeSlash(); ta.focus();
    },
    open: function (o) {
      var keepDraft = o && o.keepDraft;
      go('task');
      if (!keepDraft) st.att = [];
      if (o && o.skill) attach('skill', o.skill);
      if (o && o.agent) attach('agent', o.agent);
      if (o && o.scp) attach('scp', o.scp);
      if (!keepDraft) ta.value = (o && o.prompt) || '';
      drawAtt(); sync();
      setTimeout(function () {
        ta.focus();
        if (!keepDraft) { ta.selectionStart = ta.selectionEnd = 0; ta.scrollTop = 0; }
      }, 40);
    }
  };
  sync();
  if (window.APP_BOOT) window.APP_BOOT.done();
})();
