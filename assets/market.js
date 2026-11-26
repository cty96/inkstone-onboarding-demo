/* market.js — 新版「插件」页（面向用户）
   原则：用户只关心「能帮我完成什么」「怎么用」「用之前要准备什么」；评测分数、审核结论等内部信息不在界面出现。
   数据：data/data.js（技能与连接器目录，含内部筛选字段）、data/ops.js（示例指令）、data/intro.js（面向用户的文案） */
(function () {
  'use strict';
  var D = window.DATA, O = window.OPS || {}, IN = window.INTRO || {}, SI = window.SCP_INTRO || {}, AG = window.AGENTS || [], S = SHELL, icon = S.icon;
  var SK = D.skills, SC = D.scps, scpById = {}; SC.forEach(function (p) { scpById[String(p.id)] = p; });
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ---------- 分类 ---------- */
  function sub(s) { return s.rec_sub || s.cls_l2; }
  var STAGES = [
    { k: 'lit', n: '文献调研', ic: 'book', subs: ['文献检索与阅读', '论文翻译'] },
    { k: 'plan', n: '选题设计', ic: 'bulb', subs: ['选题规划与方法论', '实验记录', '计算资源与环境'] },
    { k: 'data', n: '数据与计算', ic: 'chart', subs: ['数据处理与统计', '科学计算与 AI 算子', '生命科学与医药', '化学与材料', '物理与工程', '地球环境与天文'] },
    { k: 'fig', n: '作图可视化', ic: 'image', subs: ['科研绘图与可视化'] },
    { k: 'write', n: '写作投稿', ic: 'pen', subs: ['论文写作与申报'] },
    { k: 'share', n: '成果传播', ic: 'spark', subs: ['科研传播与科普'] },
    { k: 'office', n: '办公', ic: 'brief', subs: [], soon: true }   /* 先占位：技能还没上线，选中后显示空态 */
  ];
  function stageOf(s) { var x = sub(s); for (var i = 0; i < STAGES.length; i++) if (STAGES[i].subs.indexOf(x) >= 0) return STAGES[i].k; return 'other'; }
  var SUITES = [
    { k: 'gen', n: '通用研究', d: '文献调研、数据分析、写作与研究规划，各学科都用得上。', scps: ['文献与知识图谱', '数学与通用计算', '科研智能体与工作流', '实验自动化'] },
    { k: 'bio', n: '生命科学', d: '生物信息、药物发现、组学分析与实验设计。', scps: ['蛋白与生物信息', '药物发现'] },
    { k: 'mat', n: '物质科学', d: '材料与化学、物理工程仿真、科学计算与地球环境。', scps: ['化学与材料', '物理与工程计算', '地球科学'] }
  ];
  function suiteOf(s) {
    var x = sub(s);
    if (x === '生命科学与医药') return 'bio';
    if (['化学与材料', '物理与工程', '科学计算与 AI 算子', '地球环境与天文'].indexOf(x) >= 0) return 'mat';
    if ((s.rec_scene || s.cls_l1) === '通用科研' || s.cls_l1 === '通用科研') return 'gen';
    return s.cls_l1 === 'AI4Science' ? 'mat' : 'other';
  }
  var ICO = { '文献检索与阅读': 'book', '论文翻译': 'lang', '论文写作与申报': 'pen', '数据处理与统计': 'chart', '科研绘图与可视化': 'image', '生命科学与医药': 'dna', '化学与材料': 'flask', '物理与工程': 'atom', '地球环境与天文': 'globe2', '科学计算与 AI 算子': 'wave', '选题规划与方法论': 'bulb', '科研传播与科普': 'spark' };
  var CLR = { gen: 'c2', bio: 'c0', mat: 'c1', other: 'c4' };

  /* ---------- 可展示的技能（内部规则：只展示可用的；精选 = 推荐池） ---------- */
  var USABLE = { '优先使用': 1, '可选': 1, '可用·未测效果': 1 };
  var FEAT = SK.filter(function (s) { return s.rec === '主推' || s.rec === '场景推荐'; });
  var SIMILAR = {}; SK.forEach(function (s) { if (s.rec === '同类备选' && s.rec_alt_of) (SIMILAR[s.rec_alt_of] = SIMILAR[s.rec_alt_of] || []).push(s); });
  function keys(s) { return (s.cred || []).filter(function (c) { return c !== 'SCP_HUB_API_KEY'; }); }
  function deps(s) { return (s.pkg || []).concat(s.cli || []); }
  function ready(s) { return !s.gpu && !keys(s).length && !(s.scp || []).length && !(s.host || []).length && !deps(s).length; }
  function svcDown(p) { return p && (p.health === 'unavailable' || p.health === 'pending'); }
  function order(s) { if (s.pin) return -1e6; return (s.rec === '主推' ? 0 : s.rec === '场景推荐' ? 1 : 2) * 1000 - (s.gain || 0) + ((s.scp || []).some(function (i) { return svcDown(scpById[i]); }) ? 500 : 0); }
  function intro(s) { var x = IN[s.id]; if (x) return x.i; var d = s.desc || ''; return /[一-鿿]/.test(d) ? d.slice(0, 90) : ((s.q_titles || '').split(' | ')[0] || d.slice(0, 90)); }
  function examples(s) { return (s.q_titles || '').split(' | ').filter(Boolean); }
  var SVC = { healthy: '', degraded: '部分功能受限', pending: '维护中', unavailable: '暂不可用' };
  // 示例指令：去掉只在自动化测试环境里才有意义的约束语
  function cleanPrompt(p) {
    return String(p || '')
      .replace(/只使用当前工作目录中的文件和本机已安装的命令完成任务；不要查看、搜索或读取当前工作目录以外的目录（PATH 中的命令可以直接调用，但不要浏览它们所在的目录）。/g, '')
      .replace(/(请直接作答，)?不要向用户提问[^。\n]*。?/g, '')
      .replace(/\n{3,}/g, '\n\n').trim();
  }

  /* ---------- 状态 ---------- */
  var st = { tab: 'rec', q: '', stage: null, suite: null, suiteView: null, readyOnly: false, limit: 12, added: {} };
  try { st.added = JSON.parse(localStorage.getItem('pm-added') || '{}'); } catch (e) {}
  /* 演示用的「已安装」技能：第一次打开时预置一批（来自插件页的 6 个 + 本地导入的 2 个），之后以用户的增删为准 */
  var PRESET = ['330', '167', '1009', '166', '636', '968', '90001', '90002'];
  try { if (localStorage.getItem('pm-added-preset') !== '1') { PRESET.forEach(function (k) { if (SK.some(function (x) { return String(x.id) === k; })) st.added[k] = 1; }); localStorage.setItem('pm-added', JSON.stringify(st.added)); localStorage.setItem('pm-added-preset', '1'); } } catch (e) {}

  /* ---------- 搜索 ---------- */
  function terms(q) { return q.toLowerCase().replace(/[，,。；;、]/g, ' ').split(/\s+/).filter(Boolean); }
  function hay(s) { return [s.zh, s.slug, intro(s), s.desc, s.q_titles, sub(s)].join(' ').toLowerCase(); }
  function score(s, ts) {
    var h = hay(s), z = (s.zh || '').toLowerCase(), n = 0;
    for (var i = 0; i < ts.length; i++) {
      var t = ts[i];
      if (h.indexOf(t) < 0) {
        if (t.length >= 4) { var hit = 0; for (var j = 0; j + 2 <= t.length; j++) if (h.indexOf(t.substr(j, 2)) >= 0) hit++; if (hit / (t.length - 1) < 0.6) return 0; n += 1; continue; }
        return 0;
      }
      n += z.indexOf(t) >= 0 ? 6 : (s.slug.toLowerCase().indexOf(t) >= 0 ? 4 : 2);
    }
    return n;
  }
  function hl(text, ts) { var s = esc(text); (ts || []).forEach(function (t) { var re = new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'); s = s.replace(re, '<mark>$1</mark>'); }); return s; }

  /* ---------- 组件 ---------- */
  function reqList(s) {
    var b = (s.tags || []).map(function (t) { return '<span class="bd ok">' + esc(t) + '</span>'; });
    if (ready(s)) b.push('<span class="bd ok">' + icon('check') + '开箱即用</span>');
    keys(s).slice(0, 1).forEach(function (k) { b.push('<span class="bd key" title="使用前需填写 API Key：' + esc(keys(s).join('、')) + '">' + icon('key') + '需 API Key</span>'); });
    (s.scp || []).slice(0, 2).forEach(function (i) { var p = scpById[i]; if (!p) return; var down = svcDown(p);
      b.push('<span class="bd ' + (down ? 'risk' : 'scp') + '" title="依赖 MCP 服务「' + esc(p.title) + '」' + (SVC[p.health] ? '，' + SVC[p.health] : '') + '"><b class="tag">MCP</b>' + esc(p.title.replace(/^Origene-/, '')) + (down ? '<span class="st">· ' + SVC[p.health] + '</span>' : '') + '</span>'); });
    if ((s.host || []).length) b.push('<span class="bd net" title="会访问：' + esc(s.host.join('、')) + '">' + icon('globe') + '需联网</span>');
    if (deps(s).length) b.push('<span class="bd net" title="需要：' + esc(deps(s).join('、')) + '">需安装依赖</span>');
    if (s.gpu) b.push('<span class="bd risk">需 GPU</span>');
    return b;
  }
  function reqBadges(s, max) {
    var b = reqList(s), m = max || b.length;
    return '<div class="badges">' + b.slice(0, m).join('') + '</div>' + (b.length > m ? '<span class="more-b">+' + (b.length - m) + '</span>' : '');
  }
  function addBtn(s) { return '<button class="btn-add' + (st.added[s.id] ? ' added' : '') + '" type="button" data-add="' + s.id + '" aria-label="' + (st.added[s.id] ? '已添加' : '添加') + '">' + icon(st.added[s.id] ? 'check' : 'plusS') + (st.added[s.id] ? '已添加' : '添加') + '</button>'; }
  function card(s, ts) {
    var su = suiteOf(s);
    return '<article class="sk-card" data-id="' + s.id + '" tabindex="0" aria-label="' + esc(s.zh || s.slug) + '，查看详情">'
      + '<span class="go" aria-hidden="true">' + icon('arrow') + '</span>'
      + '<div class="hd"><span class="ico ' + CLR[su] + '" title="' + esc(sub(s)) + '">' + icon(ICO[sub(s)] || 'spark') + '</span><div class="tt"><div class="zh">' + hl(s.zh || s.slug, ts) + '</div><div class="en">' + esc(s.slug) + '</div></div></div>'
      + '<p class="task">' + hl(intro(s), ts) + '</p>'
      + '<div class="ft">' + reqBadges(s, 2) + addBtn(s) + '</div>'
      + '</article>';
  }
  /* 连接器（MCP / SCP 服务）：用字母标识表示“哪个服务”，颜色表示领域 */
  var DOM_CLR = { '蛋白与生物信息': 'c0', '药物发现': 'c0', '化学与材料': 'c1', '物理与工程计算': 'c1', '地球科学': 'c5' };
  function mono(t) {
    var core = t.replace(/^(Origene|SciToolAgent|SciGraph|DianShi)-/, '');
    if (/[一-鿿]/.test(core)) return core.slice(0, 2);
    core = core.replace(/[^A-Za-z0-9]/g, '');
    return core.charAt(0).toUpperCase() + core.charAt(1).toLowerCase();
  }
  function family(t) { var m = t.match(/^(Origene|SciToolAgent|SciGraph|DianShi|DrugSDA|Thoth)/); return m ? m[1] : ''; }
  /* 连接器卡片：名称（异常时右侧标状态）、一句介绍；底部是领域标签 + 工具数，右侧与技能卡同款的「添加」按钮 */
  function scpCard(p) {
    var down = svcDown(p), k = 'c:' + p.id, on = st.added[k];
    return '<article class="svc-card' + (down ? ' off' : '') + '" data-scp="' + p.id + '" tabindex="0" aria-label="连接器 ' + esc(p.title) + '，查看详情">'
      + '<span class="mono ' + (DOM_CLR[p.domain] || 'c2') + '" title="' + esc(p.domain) + '">' + esc(mono(p.title)) + '</span>'
      + '<div class="svc-b"><div class="svc-t"><span class="nm">' + esc(p.title) + '</span>' + (SVC[p.health] ? '<span class="dot ' + p.health + '"><i></i>' + SVC[p.health] + '</span>' : '') + '</div>'
      + '<p class="dm">' + esc(SI[p.id] || p.domain) + '</p>'
      + '<div class="svc-m"><span class="tg">' + esc(p.domain) + '</span>' + (p.tools_total ? '<span class="cnt">' + p.tools_total + ' 个工具</span>' : '')
      + (down ? '' : '<button class="btn-add' + (on ? ' added' : '') + '" type="button" data-add="' + k + '" aria-label="' + (on ? '已添加' : '添加') + '">' + icon(on ? 'check' : 'plusS') + (on ? '已添加' : '添加') + '</button>') + '</div></div>'
      + '</article>';
  }
  function openScp(id) {
    var p = scpById[String(id)]; if (!p) return;
    var users = FEAT.concat(SK.filter(function (s) { return USABLE[s.decision] && !(s.rec === '主推' || s.rec === '场景推荐'); }))
      .filter(function (s) { return (s.scp || []).indexOf(String(p.id)) >= 0; }).slice(0, 8);
    $('dw-h').innerHTML = '<span class="mono ' + (DOM_CLR[p.domain] || 'c2') + '">' + esc(mono(p.title)) + '</span><div><div class="zh">' + esc(p.title) + '</div><div class="en">连接器 · MCP 服务 · ' + esc(p.domain) + '</div></div><button class="dw-x" type="button" aria-label="关闭">' + icon('close') + '</button>';
    var b = '<h5 style="margin-top:4px">提供什么</h5><p>' + esc(SI[p.id] || p.domain) + '</p>'
      + (p.tools_total ? '<p style="color:var(--muted)">包含 ' + p.tools_total + ' 个可调用工具。</p>' : '')
      + (svcDown(p) ? '<div class="risk">该服务' + SVC[p.health] + '，暂时无法调用。</div>' : p.health === 'degraded' ? '<div class="risk">部分工具暂时不可用，其余功能正常。</div>' : '')
      + '<h5>怎么用</h5><ol class="tasks"><li>在任务输入框中输入 <code>/</code>，选择这个连接器，然后描述要查询或计算的内容</li><li>也可以不手动选择：用到它的技能会自动调用</li><li>调用使用平台统一凭证，无需额外配置</li></ol>';
    if (users.length) b += '<h5>会用到它的技能</h5><div class="badges">' + users.map(function (s) { return '<span class="bd ok" style="cursor:pointer" data-open="' + s.id + '">' + esc(s.zh) + '</span>'; }).join('') + '</div>';
    if (!svcDown(p)) b += '<div class="trial" style="margin-top:16px"><div class="acts" style="margin-top:0"><button class="pri" type="button" data-run-scp="' + p.id + '">' + icon('play') + '在新任务中使用</button></div></div>';
    $('dw-b').innerHTML = b; $('dw-b').scrollTop = 0; $('dw').classList.add('open'); $('scrim').classList.add('on');
  }


  /* ---------- 智能体 ---------- */
  var SUITE_N = { gen: '通用研究', bio: '生命科学', mat: '物质科学' };
  /* 智能体（harness 可调度的子智能体）：圆形角色头像 + 擅长领域，强调“谁来负责” */
  function agentCard(a, ts) {
    var k = 'a:' + a.id, on = st.added[k], tags = a.tags.split(/\s+/).slice(0, 4);
    return '<article class="ag2 ' + a.suite + '" data-agent="' + a.id + '" tabindex="0" aria-label="智能体 ' + esc(a.name) + '，查看详情">'
      + '<div class="ag-hd"><span class="avatar2 ' + CLR[a.suite] + '">' + icon(a.ic) + '</span><div class="tt"><div class="zh">' + hl(a.name, ts) + '</div><div class="role">子智能体 · ' + SUITE_N[a.suite] + '</div></div></div>'
      + '<p class="task">' + hl(a.desc, ts) + '</p>'
      + '<div class="ag-ft"><div class="skill-tags">' + tags.map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>'
      + '<button class="btn-add' + (on ? ' added' : '') + '" type="button" data-add="' + k + '">' + icon(on ? 'check' : 'plusS') + (on ? '已添加' : '添加') + '</button></div></article>';
  }
  function viewAgents() {
    var ts = terms(st.q);
    if (ts.length) return viewSearch(ts);
    var h = '';
    ['gen', 'bio', 'mat'].forEach(function (k) {
      var xs = AG.filter(function (a) { return a.suite === k; }); if (!xs.length) return;
      h += '<div class="res-h"><h2 style="font-size:18px">' + SUITE_N[k] + '</h2><span>' + xs.length + ' 个</span></div><div class="cards">' + xs.map(function (a) { return agentCard(a); }).join('') + '</div>';
    });
    return h;
  }
  function openAgent(id) {
    var a = AG.filter(function (x) { return x.id === id; })[0]; if (!a) return;
    var k = 'a:' + a.id;
    $('dw-h').innerHTML = '<span class="avatar2 ' + CLR[a.suite] + '">' + icon(a.ic) + '</span><div><div class="zh">' + esc(a.name) + '</div><div class="en">子智能体 · ' + SUITE_N[a.suite] + '</div></div><button class="dw-x" type="button" aria-label="关闭">' + icon('close') + '</button>';
    var b = '<h5 style="margin-top:4px">负责什么</h5><p>' + esc(a.desc) + '</p>'
      + '<h5>擅长</h5><div class="skill-tags">' + a.tags.split(/\s+/).map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</div>'
      + '<h5>怎么用</h5><ol class="tasks"><li>点击「添加」启用这个智能体</li><li>新建任务时选择它，用自己的话描述研究问题</li><li>主任务会把相关工作交给它处理；它按需调用技能和连接器，完成后把结果交回主任务</li></ol>'
      + '<div class="trial" style="margin-top:14px"><div class="acts" style="margin-top:0"><button class="pri" type="button" data-run-agent="' + a.id + '">' + icon('play') + '用这个智能体新建任务</button></div></div>'
      + '<div class="dw-links"><button class="btn-add' + (st.added[k] ? ' added' : '') + '" type="button" data-add2="' + k + '">' + (st.added[k] ? '已添加到我的插件' : '添加到我的插件') + '</button></div>';
    $('dw-b').innerHTML = b; $('dw-b').scrollTop = 0; $('dw').classList.add('open'); $('scrim').classList.add('on');
  }
  function agentHits(ts) { return AG.filter(function (a) { var t = (a.name + ' ' + a.desc + ' ' + a.tags).toLowerCase(); return ts.every(function (x) { return t.indexOf(x) >= 0; }); }); }

  /* ---------- 筛选条：环节页签 + 学科 + 开箱即用（推荐页与技能页共用） ---------- */
  function fbar(pool) {
    var base = pool.filter(function (s) { return (!st.suite || suiteOf(s) === st.suite) && (!st.readyOnly || ready(s)); });
    var tabs = '<button type="button" data-stg="" class="' + (!st.stage ? 'on' : '') + '">全部<span class="n">' + base.length + '</span></button>'
      + STAGES.map(function (g) { var n = base.filter(function (s) { return stageOf(s) === g.k; }).length;
        return '<button type="button" data-stg="' + g.k + '" class="' + (st.stage === g.k ? 'on' : '') + '"' + (n || g.soon ? '' : ' disabled') + '>' + icon(g.ic) + g.n + (g.soon && !n ? '' : '<span class="n">' + n + '</span>') + '</button>'; }).join('');
    return '<div class="fbar" id="fbar"><div class="stabs" role="tablist" aria-label="按科研环节">' + tabs + '</div><div class="right">'
      + '<select id="suite-sel" aria-label="学科"><option value="">全部学科</option>' + SUITES.map(function (u) { return '<option value="' + u.k + '"' + (st.suite === u.k ? ' selected' : '') + '>' + u.n + '</option>'; }).join('') + '</select>'
      + '<label class="tog"><input type="checkbox" id="ready"' + (st.readyOnly ? ' checked' : '') + '>只看开箱即用</label></div></div>';
  }
  function applyF(pool) { return pool.filter(function (s) { return (!st.stage || stageOf(s) === st.stage) && (!st.suite || suiteOf(s) === st.suite) && (!st.readyOnly || ready(s)); }).sort(function (a, b) { return order(a) - order(b); }); }
  /* 办公技能空态插图：文档、表格和演示文稿。 */
  function soonArt() {
    function tile(x, y, rot, inner) { return '<g transform="rotate(' + rot + ' ' + (x + 21) + ' ' + (y + 26) + ')"><rect x="' + x + '" y="' + y + '" width="42" height="52" rx="5" class="sn-tile"/>' + inner(x, y) + '</g>'; }
    var doc = function (x, y) { return '<path class="sn-ln" d="M' + (x + 9) + ' ' + (y + 13) + 'h24M' + (x + 9) + ' ' + (y + 20) + 'h24M' + (x + 9) + ' ' + (y + 27) + 'h16"/>'; };
    var sheet = function (x, y) { return '<path class="sn-ln" d="M' + (x + 8) + ' ' + (y + 11) + 'h26v22h-26zM' + (x + 8) + ' ' + (y + 18.3) + 'h26M' + (x + 8) + ' ' + (y + 25.6) + 'h26M' + (x + 17) + ' ' + (y + 11) + 'v22"/>'; };
    var slide = function (x, y) { return '<rect class="sn-ln" x="' + (x + 8) + '" y="' + (y + 11) + '" width="26" height="17" rx="2"/><path class="sn-ac" d="M' + (x + 13) + ' ' + (y + 24) + 'v-5M' + (x + 19) + ' ' + (y + 24) + 'v-8M' + (x + 25) + ' ' + (y + 24) + 'v-3"/>'; };
    return '<svg class="sn-art" viewBox="0 0 200 128" aria-hidden="true">'
      + tile(30, 45, -13, doc) + tile(128, 45, 13, slide) + tile(79, 27, 0, sheet) + '</svg>';
  }
  function soonHtml(g) {
    return '<div class="soon" role="status">' + soonArt() + '<b>' + esc(g.n) + '技能正在准备中</b>'
      + '<p>文档、表格、演示文稿和日程类技能上线后会出现在这里。</p>'
      + '<button class="btn-line" type="button" data-stg="write">' + icon('pen') + '先看看写作投稿</button></div>';
  }
  function grid(list, step) {
    var sg = STAGES.filter(function (g) { return g.k === st.stage && g.soon; })[0];
    if (sg && !list.length) return soonHtml(sg);
    var h = list.length ? '<div class="cards">' + list.slice(0, st.limit).map(function (s) { return card(s); }).join('') + '</div>'
      : '<div class="empty">当前筛选下没有技能。<button class="btn-line" type="button" data-reset="1" style="margin-left:8px">清除筛选</button></div>';
    if (list.length > st.limit) h += '<div class="more-row"><button class="btn-line" data-more="' + step + '">再显示 ' + Math.min(step, list.length - st.limit) + ' 个</button></div>';
    return h;
  }

  /* ---------- 页面：推荐 ---------- */
  function viewRec() {
    var ts = terms(st.q);
    if (ts.length) return viewSearch(ts);
    var h = '<div class="sec-row"><h2 class="sec-h">精选套件</h2></div><div class="suites">' + SUITES.map(function (u) {
      var k = kit(u.k), got = kitDone(k);
      return '<div class="suite ' + u.k + '" data-suite="' + u.k + '" role="button" tabindex="0" aria-label="' + u.n + '套件，查看详情"><div class="art">' + S.ART[u.k] + '</div><h3>' + u.n + '<span class="kit-tag">套件</span></h3><p>' + u.d + '</p>'
        + '<div class="meta"><span><b>' + k.sk.length + '</b> 个技能</span><span><b>' + k.sc.length + '</b> 个连接器</span><span><b>' + k.ag.length + '</b> 个智能体</span></div>'
        + '<div class="kit-go">' + (got === k.all.length ? '<span class="kit-ok">' + icon('check') + '已全部安装</span>' : got ? '<span>已安装 ' + got + ' / ' + k.all.length + '</span>' : '<span>查看套件</span>') + icon('arrow') + '</div></div>';
    }).join('') + '</div>';
    var list = applyF(FEAT);
    h += '<section class="skills-sec"><div class="sec-row" id="grid-h"><h2 class="sec-h">精选技能</h2>' + (st.suite || st.stage || st.readyOnly ? '<button class="lnk" type="button" data-reset="1">清除筛选</button>' : '') + '</div>';
    h += fbar(FEAT) + grid(list, 12) + '</section>';
    // 精选只放完全可用的连接器；部分功能受限的仍可在「连接器」页找到（带状态标注）
    var avail = SC.filter(function (p) { return p.health === 'healthy'; });
    h += '<div class="sec-row"><h2 class="sec-h">精选连接器</h2><span class="note">技能会按需自动调用，也可在任务中直接使用</span><button class="lnk" type="button" data-tab-go="conn">全部连接器' + icon('tChev') + '</button></div><div class="conn">' + avail.slice(0, 6).map(scpCard).join('') + '</div>';
    h += '<div class="sec-row"><h2 class="sec-h">精选智能体</h2><span class="note">能自主规划并调用技能完成一类任务</span><button class="lnk" type="button" data-tab-go="agent">全部智能体' + icon('tChev') + '</button></div><div class="cards">' + AG.slice(0, 6).map(function (a) { return agentCard(a); }).join('') + '</div>';
    return h;
  }

  /* ---------- 科研套件（二级页）：一个学科集成好的技能、连接器、智能体 ----------
     技能取该学科的精选（按推荐顺序前 9 个），连接器取该学科领域内可用的服务，智能体取同学科的子智能体 */
  function kit(k) {
    var u = SUITES.filter(function (x) { return x.k === k; })[0];
    var sk = FEAT.filter(function (s) { return suiteOf(s) === k; }).sort(function (a, b) { return order(a) - order(b); }).slice(0, 9);
    var sc = SC.filter(function (p) { return p.health === 'healthy' && u.scps.indexOf(p.domain) >= 0; }).slice(0, 6);
    var ag = AG.filter(function (a) { return a.suite === k; });
    var all = sk.map(function (s) { return String(s.id); }).concat(sc.map(function (p) { return 'c:' + p.id; }), ag.map(function (a) { return 'a:' + a.id; }));
    return { u: u, sk: sk, sc: sc, ag: ag, all: all };
  }
  function kitDone(k) { return k.all.filter(function (x) { return st.added[x]; }).length; }
  /* 套件二级页：简洁版——左侧小插画 + 标题 + 一句说明，右侧一个主按钮；下方按智能体 / 技能 / 连接器分组的列表，
     每行：图标、名称、一句话介绍、安装开关。点行看详情（插件抽屉），点开关单独安装 */
  function kitRow(kind, id, ico, name, sub, intro) {
    var key = kind === 'scp' ? 'c:' + id : kind === 'agent' ? 'a:' + id : String(id), on = !!st.added[key];
    return '<div class="kr" data-kit-open="' + kind + ':' + id + '" role="button" tabindex="0">' + ico
      + '<div class="kr-t"><b>' + esc(name) + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</b><span>' + esc(intro) + '</span></div>'
      + '<button type="button" class="kr-add' + (on ? ' on' : '') + '" data-add="' + key + '" aria-pressed="' + on + '">' + (on ? icon('check') + '已安装' : '安装') + '</button></div>';
  }
  function viewKit(key) {
    var k = kit(key), u = k.u, got = kitDone(k), n = k.all.length, full = got === n;
    var h = '<nav class="kit-crumb"><button type="button" class="lnk" data-kit-back="1">' + icon('arrow') + '精选推荐</button></nav>'
      + '<header class="kit-head"><div class="kit-art ' + key + '">' + S.ART[key] + '</div>'
      + '<div class="kit-hd"><h1>' + u.n + '<span>科研套件</span></h1><p>' + u.d + '</p>'
      + '<div class="kit-meta">' + k.ag.length + ' 个智能体<i></i>' + k.sk.length + ' 个技能<i></i>' + k.sc.length + ' 个连接器</div></div>'
      + '<div class="kit-side">' + (full ? '<span class="kit-done">' + icon('check') + '已全部安装</span>' : '<button type="button" class="kit-pri" data-kit-all="' + key + '">' + (got ? '安装其余 ' + (n - got) + ' 个' : '一键安装') + '</button>')
      + '<small>已安装 ' + got + ' / ' + n + '</small>'
      + (full ? '<button type="button" class="kit-sec" data-kit-run="' + key + '">用这个套件新建任务' + icon('arrow') + '</button>' : '') + '</div></header>';
    function grp(title, note, rows) { return rows.length ? '<section class="kit-grp"><h2>' + title + '<span>' + note + '</span></h2><div class="kit-list">' + rows.join('') + '</div></section>' : ''; }
    h += grp('智能体', '负责一类研究问题，按需调用技能和连接器', k.ag.map(function (a) { return kitRow('agent', a.id, '<span class="avatar2 ' + CLR[a.suite] + '">' + icon(a.ic) + '</span>', a.name, '智能体', a.desc); }));
    h += grp('技能', '覆盖这个学科的常见任务', k.sk.map(function (sk) { return kitRow('skill', sk.id, '<span class="ico ' + CLR[suiteOf(sk)] + '">' + icon(ICO[sub(sk)] || 'spark') + '</span>', sk.zh || sk.slug, sub(sk), intro(sk)); }));
    h += grp('连接器', '平台统一凭证，无需配置', k.sc.map(function (p) { return kitRow('scp', p.id, '<span class="mono sm ' + (DOM_CLR[p.domain] || 'c2') + '">' + esc(mono(p.title)) + '</span>', p.title, p.domain, SI[p.id] || p.domain); }));
    return h;
  }
  function kitInstall(key) {
    var k = kit(key), n = 0;
    k.all.forEach(function (x) { if (!st.added[x]) { st.added[x] = 1; n++; } });
    try { localStorage.setItem('pm-added', JSON.stringify(st.added)); } catch (er) {}
    toast(n ? '已安装 ' + n + ' 个工具' : '套件已全部安装'); render();
  }

  /* ---------- 页面：搜索结果 ---------- */
  function viewSearch(ts) {
    var pool = SK.filter(function (s) { return USABLE[s.decision]; });
    var hits = pool.map(function (s) { return [s, score(s, ts)]; }).filter(function (x) { return x[1] > 0; })
      .sort(function (a, b) { return b[1] - a[1] || order(a[0]) - order(b[0]); }).map(function (x) { return x[0]; });
    var feat = hits.filter(function (s) { return s.rec === '主推' || s.rec === '场景推荐'; }), rest = hits.filter(function (s) { return !(s.rec === '主推' || s.rec === '场景推荐'); });
    var ph = SC.filter(function (p) { if (svcDown(p)) return false; var t = (p.title + ' ' + p.domain + ' ' + (SI[p.id] || '')).toLowerCase(); return ts.every(function (x) { return t.indexOf(x) >= 0; }); });
    var h = '';
    h += '<p class="count" style="margin-top:22px">“' + esc(st.q) + '”：找到 ' + (hits.length + ph.length + agentHits(ts).length) + ' 个结果</p>';
    if (feat.length) h += '<div class="res-h"><h2>精选技能</h2><span>' + feat.length + ' 个</span></div><div class="cards">' + feat.slice(0, 12).map(function (s) { return card(s, ts); }).join('') + '</div>';
    if (rest.length) h += '<div class="res-h"><h2>' + (feat.length ? '更多技能' : '相关技能') + '</h2><span>' + rest.length + ' 个</span></div><div class="cards">' + rest.slice(0, 9).map(function (s) { return card(s, ts); }).join('') + '</div>';
    var ah = agentHits(ts);
    if (ah.length) h += '<div class="res-h"><h2>相关智能体</h2><span>' + ah.length + ' 个</span></div><div class="cards">' + ah.map(function (a) { return agentCard(a, ts); }).join('') + '</div>';
    if (ph.length) h += '<div class="res-h"><h2>相关连接器</h2><span>' + ph.length + ' 个</span></div><div class="conn">' + ph.map(scpCard).join('') + '</div>';
    if (!hits.length && !ph.length && !ah.length) h += '<div class="empty" style="margin-top:16px">没有找到匹配的能力。试试更短的关键词，如「单细胞」「翻译」「统计」。</div>';
    return h;
  }

  /* ---------- 页面：技能 ---------- */
  function viewSkills() {
    var ts = terms(st.q);
    if (ts.length) return viewSearch(ts);
    var pool = SK.filter(function (s) { return USABLE[s.decision]; });
    return '<div class="sec-row is-bare" id="grid-h">' + (st.suite || st.stage || st.readyOnly ? '<button class="lnk" type="button" data-reset="1">清除筛选</button>' : '') + '</div>' + fbar(pool) + grid(applyF(pool), 24);
  }

  /* ---------- 页面：连接器 ---------- */
  function viewConn() {
    var ok = SC.filter(function (p) { return !svcDown(p); }), off = SC.filter(svcDown);
    var groups = {}; ok.forEach(function (p) { (groups[p.domain] = groups[p.domain] || []).push(p); });
    var h = '';
    Object.keys(groups).sort(function (a, b) { return groups[b].length - groups[a].length; }).forEach(function (g) {
      h += '<div class="res-h"><h2 style="font-size:18px">' + esc(g) + '</h2><span>' + groups[g].length + ' 个</span></div><div class="conn by-dom">' + groups[g].map(scpCard).join('') + '</div>';
    });
    if (off.length) h += '<details class="fold"><summary>暂不可用或维护中的连接器（' + off.length + '）</summary><div class="conn">' + off.map(scpCard).join('') + '</div></details>';
    return h;
  }

  function render() {
    if (st.q) { $('hero-title').textContent = '搜索结果'; $('hero-sub').textContent = '与「' + st.q + '」相关的技能、连接器和智能体'; } else hero(st.tab);
    var inKit = st.tab === 'rec' && st.suiteView && !st.q;
    document.querySelector('#main .content').classList.toggle('is-kit', !!inKit);
    $('view').innerHTML = inKit ? viewKit(st.suiteView) : st.tab === 'rec' ? viewRec() : st.tab === 'skills' ? viewSkills() : st.tab === 'conn' ? viewConn()
      : viewAgents();
    $('q-clr').hidden = !st.q; $('q-kbd').hidden = !!st.q; $('tsearch').classList.toggle('has-q', !!$('q').value);
    var fb = $('fbar'), tb = document.querySelector('.topbar'); if (fb && tb) fb.style.top = tb.offsetHeight + 'px';
  }
  $('q-ico').innerHTML = icon('search');
  $('btn-mine').innerHTML = icon('plug') + '我的插件';
  /* 「我的插件」直接打开设置 › 插件，在那里管理已添加的技能、连接器和智能体 */
  $('btn-mine').setAttribute('aria-haspopup', 'dialog');
  $('btn-mine').addEventListener('click', function () { if (window.SETTINGS) window.SETTINGS.open('plug'); });
  var CHIPS = ['文献检索', '论文精读', '论文翻译', '学术润色', '统计分析', '单细胞', '富集分析', '蛋白结构', '分子性质', '流体仿真'];
  $('chips').innerHTML = '<span class="lab">试试</span>' + CHIPS.map(function (c) { return '<button class="chip-t" type="button" data-chip="' + c + '">' + c + '</button>'; }).join('');

  /* ---------- 详情：能做什么 / 使用前准备 / 怎么用 / 示例指令 ---------- */
  function openSkill(id) {
    var s = SK.filter(function (x) { return x.id === +id; })[0]; if (!s) return;
    var c = O[s.id], sim = SIMILAR[s.name] || [], ex = examples(s), need = IN[s.id] && IN[s.id].n;
    $('dw-h').innerHTML = '<span class="ico ' + CLR[suiteOf(s)] + '">' + icon(ICO[sub(s)] || 'spark') + '</span><div><div class="zh">' + esc(s.zh || s.slug) + '</div><div class="en">' + esc(s.slug) + ' · ' + esc(sub(s)) + '</div></div><button class="dw-x" type="button" aria-label="关闭">' + icon('close') + '</button>';
    var b = '<h5 style="margin-top:4px">能做什么</h5><p>' + esc(intro(s)) + '</p>';
    if (ex.length) b += '<h5>可以帮你完成，例如</h5><ul class="tasks">' + ex.map(function (q) { return '<li>' + esc(q) + '</li>'; }).join('') + '</ul>';
    var prep = [];
    need = need || s.need;
    if (need) prep.push('准备材料：' + esc(need));
    keys(s).forEach(function (k) { prep.push('在「设置 › 密钥」中填写 <code>' + esc(k) + '</code>'); });
    (s.scp || []).forEach(function (i) { var p = scpById[i]; if (!p) return; prep.push('会自动调用连接器「' + esc(p.title) + '」' + (svcDown(p) ? '<span style="color:var(--bad)">（' + SVC[p.health] + '，相关功能暂时无法使用）</span>' : p.health === 'degraded' ? '（部分功能受限）' : '，无需额外配置')); });
    if ((s.host || []).length) prep.push('需要联网访问：' + esc(s.host.slice(0, 4).join('、')));
    if (deps(s).length) prep.push('运行环境需安装：' + esc(deps(s).slice(0, 8).join('、')) + (deps(s).length > 8 ? ' 等' : ''));
    if (s.gpu) prep.push('需要 GPU 算力');
    if (ready(s)) prep.push(need ? '无需安装或配置，添加后即可使用' : '无需其他配置，添加后即可使用');
    b += '<h5>使用前准备</h5><ul class="tasks">' + prep.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';
    b += '<h5>怎么用</h5><ol class="tasks">' + (s.steps || ['点击「添加」启用这个技能', '新建任务，用自己的话描述需求并附上材料', '不确定怎么说时，可以直接改写下面的示例指令']).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';
    var prompt = s.prompt || (c && c.q ? cleanPrompt(c.q.prompt) : (ex[0] ? '请帮我完成：' + ex[0] + '。\n【在此补充你的材料与具体要求】' : ''));
    if (prompt) b += '<h5>示例指令</h5><div class="trial"><pre id="trial-p">' + esc(prompt) + '</pre><div class="acts"><button class="pri" type="button" data-run="' + s.id + '">' + icon('play') + '用这条指令新建任务</button><button type="button" data-copy="1">' + icon('copy') + '复制</button></div><div class="hint">把示例中的文件名、参数换成你自己的数据即可。</div></div>';
    if (sim.length) b += '<h5>类似技能</h5><div class="badges">' + sim.map(function (a) { return '<span class="bd ok" style="cursor:pointer" data-open="' + a.id + '">' + esc(a.zh) + '</span>'; }).join('') + '</div>';
    b += '<div class="dw-links"><button class="btn-add' + (st.added[s.id] ? ' added' : '') + '" type="button" data-add2="' + s.id + '">' + (st.added[s.id] ? '已添加到我的插件' : '添加到我的插件') + '</button></div>';
    $('dw-b').innerHTML = b; $('dw-b').scrollTop = 0;
    $('dw').classList.add('open'); $('scrim').classList.add('on');
  }
  function closeDw() { $('dw').classList.remove('open'); $('scrim').classList.remove('on'); }
  function toast(t) { var e = $('toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(function () { e.classList.remove('on'); }, 1800); }
  function toggleAdd(id) { if (st.added[id]) delete st.added[id]; else st.added[id] = 1; try { localStorage.setItem('pm-added', JSON.stringify(st.added)); } catch (er) {} toast(st.added[id] ? '已添加到我的插件' : '已从我的插件移除'); render(); }

  /* ---------- 事件 ---------- */
  var tq;
  $('q').addEventListener('input', function () { $('tsearch').classList.toggle('has-q', !!this.value); clearTimeout(tq); var v = this.value; tq = setTimeout(function () { st.q = v.trim(); render(); }, 120); });
  $('q-clr').addEventListener('click', function () { $('q').value = ''; st.q = ''; render(); $('q').focus(); });
  $('chips').addEventListener('mousedown', function (e) { e.preventDefault(); });
  $('chips').addEventListener('click', function (e) { var c = e.target.closest('[data-chip]'); if (!c) return; $('q').value = c.dataset.chip; st.q = c.dataset.chip; render(); $('q').blur(); });
  $('tabs').addEventListener('click', function (e) { var b = e.target.closest('[data-tab]'); if (!b) return; go(b.dataset.tab); });
  function go(t) { st.tab = t; st.suiteView = null; st.limit = t === 'skills' ? 24 : 12; [].forEach.call($('tabs').children, function (x) { x.classList.toggle('on', x.dataset.tab === t); });
    hero(t); render(); $('main').scrollTop = 0; }
  /* 页头简化：页签就是页面名，不再单独放大标题；顶部只留一个轻量搜索框，提示语随页签变化。
     「试试」快捷词收进搜索框：点进空搜索框时在下拉里出现，开始输入后消失（只在推荐和技能页提供） */
  function hero(t) {
    var nSk = SK.filter(function (s) { return USABLE[s.decision]; }).length, nSc = SC.filter(function (p) { return !svcDown(p); }).length;
    var H = {
      rec: ['精选推荐', '按学科集成的科研套件，以及常用的技能、连接器和智能体', '搜索技能、连接器、智能体'],
      skills: ['全部技能', nSk + ' 个可用技能，按科研阶段和学科浏览', '搜索技能，如：单细胞质控'],
      conn: ['全部连接器', nSc + ' 个数据与计算服务，技能会按需自动调用，你也可以在任务里直接使用', '搜索连接器，如：PubChem'],
      agent: ['全部智能体', AG.length + ' 个专家角色，能自主规划、调用技能和连接器完成一类研究', '搜索智能体，如：药物设计']
    }[t] || ['精选推荐', '', ''];
    $('hero-title').textContent = H[0]; $('hero-sub').textContent = H[1]; $('q').placeholder = H[2];
    $('chips').hidden = !(t === 'rec' || t === 'skills');
  }
  hero(st.tab);
  $('view').addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('[data-suite]'))) { st.suiteView = t.dataset.suite; render(); $('main').scrollTop = 0; return; }
    if (e.target.closest('[data-kit-back]')) { st.suiteView = null; render(); $('main').scrollTop = 0; return; }
    if ((t = e.target.closest('[data-kit-all]'))) { kitInstall(t.dataset.kitAll); return; }
    if ((t = e.target.closest('[data-kit-run]'))) { var kk = kit(t.dataset.kitRun); if (window.TASK) window.TASK.open({ agent: kk.ag[0] && kk.ag[0].id, prompt: '' }); return; }
    if ((t = e.target.closest('[data-reset]'))) { st.suite = null; st.stage = null; st.readyOnly = false; st.limit = st.tab === 'skills' ? 24 : 12; render(); return; }
    if ((t = e.target.closest('[data-clear]'))) { st[t.dataset.clear] = null; render(); return; }
    if ((t = e.target.closest('[data-stg]'))) { st.stage = t.dataset.stg || null; st.limit = st.tab === 'skills' ? 24 : 12; render(); keepBar(); return; }
    if ((t = e.target.closest('[data-more]'))) { var y = $('main').scrollTop; st.limit += +t.dataset.more; render(); $('main').scrollTop = y; return; }
    if ((t = e.target.closest('[data-tab-go]'))) { go(t.dataset.tabGo); return; }
    if ((t = e.target.closest('[data-add]'))) { e.stopPropagation(); toggleAdd(t.dataset.add); return; }
    if ((t = e.target.closest('[data-kit-open]'))) { var ko = t.dataset.kitOpen.split(':'), kid = ko.slice(1).join(':'); if (ko[0] === 'skill') openSkill(kid); else if (ko[0] === 'scp') openScp(kid); else openAgent(kid); return; }
    if ((t = e.target.closest('.ag2'))) { openAgent(t.dataset.agent); return; }
    if ((t = e.target.closest('.svc-card'))) { openScp(t.dataset.scp); return; }
    if ((t = e.target.closest('.sk-card'))) { openSkill(t.dataset.id); }
  });
  $('view').addEventListener('change', function (e) {
    if (e.target.id === 'ready') { st.readyOnly = e.target.checked; render(); keepBar(); }
    if (e.target.id === 'suite-sel') { st.suite = e.target.value || null; render(); keepBar(); }
  });
  // 筛选变化后保持筛选条位置不跳动
  function keepBar() { var b = $('fbar'), m = $('main'); if (b && m.scrollTop > b.offsetTop - 60) m.scrollTop = $('grid-h').offsetTop - 60; }
  $('view').addEventListener('keydown', function (e) { if (e.key === 'Enter') { var c = e.target.closest('.sk-card,.ag2,.svc-card,[data-suite],[data-kit-open]'); if (c) c.click(); } });
  $('dw').addEventListener('click', function (e) {
    var t;
    if (e.target.closest('.dw-x')) { closeDw(); return; }
    if ((t = e.target.closest('[data-open]'))) { openSkill(t.dataset.open); return; }
    if ((t = e.target.closest('[data-add2]'))) { var k2 = t.dataset.add2; toggleAdd(k2); if (k2.indexOf('a:') === 0) openAgent(k2.slice(2)); else openSkill(k2); return; }
    if ((t = e.target.closest('[data-run-scp]'))) { closeDw(); if (window.TASK) window.TASK.open({ scp: t.dataset.runScp }); return; }
    if ((t = e.target.closest('[data-run-agent]'))) { closeDw(); if (window.TASK) window.TASK.open({ agent: t.dataset.runAgent }); return; }
    if (e.target.closest('[data-copy]')) { var txt = $('trial-p').textContent; try { navigator.clipboard.writeText(txt).then(function () { toast('已复制'); }); } catch (er) { toast('请手动复制'); } return; }
    if ((t = e.target.closest('[data-run]'))) { closeDw(); if (window.TASK) window.TASK.open({ prompt: $('trial-p').textContent, skill: +t.dataset.run }); }
  });
  $('scrim').addEventListener('click', closeDw);
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeDw(); var ae = document.activeElement, typing = ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA' || ae.tagName === 'SELECT' || ae.isContentEditable);
    // “/” 快捷聚焦搜索：只在插件页可见、且用户没有在任何输入框里打字时生效
    if (e.key === '/' && !typing && !$('main').hidden && !e.metaKey && !e.ctrlKey) { e.preventDefault(); $('q').focus(); } });
  function scrollGrid() { var h = $('grid-h'); if (h) $('main').scrollTo({ top: h.offsetTop - 60, behavior: 'smooth' }); }

  // 供新建任务页复用的目录与工具
  window.MARKET = { toggleAdd: toggleAdd, openSkill: openSkill, openScp: openScp, openAgent: openAgent, deps: deps, SVC: SVC, SUITE_N: SUITE_N, IN: IN, mono: mono, DOM_CLR: DOM_CLR, AG: AG, SK: SK, SC: SC, scpById: scpById, intro: intro, sub: sub, suiteOf: suiteOf, ICO: ICO, CLR: CLR, USABLE: USABLE, FEAT: FEAT, svcDown: svcDown, order: order, added: function () { return st.added; }, toast: toast, esc: esc, SI: SI };
  render();
})();
