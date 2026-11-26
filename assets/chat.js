/* chat.js — 对话页：回放事件流，并把事件流投影成 ReAct 的呈现（思考窗口 / 工具折叠 / 回答与产物）
   事件流是唯一数据源：页面状态都由事件推导，同一份事件可以从任意进度恢复。
   评审分两段：过程中的检查（计划后、关键计算后）由 Agent 带证据自行修正；交付前检查把发现落成行内修订，由研究者逐条决定。
   界面只呈现研究者需要的内容：服务状态、重试、错误类型属于系统决策（tool.sys），不展示；它们对结果的影响写成 step.note。
   修订交互沿用 agentloop/demos/revision-flow.html：原始 / 带标记 / 修订后、批注卡 ✓ ✗、连线、拒绝后转待复核。 */
(function () {
  'use strict';
  var M = window.MARKET, S = window.SHELL, DEMO = window.CHAT_DEMO, esc = M.esc, ic = S.icon;
  var $ = function (id) { return document.getElementById(id); };
  /* 评审专家图标：书生头像 + 右下角盾牌角标。头像在角标处挖空（全局只放一个遮罩），任何底色上都干净 */
  var RV = '<svg class="rv-i" viewBox="1.2 1.15 21 21" aria-hidden="true"><path mask="url(#rv-knock)" d="M11.2791 4.05704C11.4929 4.05039 12.0281 4.09952 12.2615 4.1254C13.8667 4.30347 15.5617 5.02586 16.6033 6.29337C17.4755 7.35496 17.7633 8.62463 17.7097 9.97599C17.6953 10.3366 17.6122 10.7171 17.5759 11.0678C17.615 11.0978 17.8561 11.114 17.9246 11.1352C18.4635 11.3037 18.7632 11.7511 18.9099 12.2807C19.0837 12.885 19.0078 13.5342 18.7 14.0824C18.4032 14.6039 18.0398 14.7687 17.4861 14.9203C17.3316 15.5877 16.8603 16.2842 16.365 16.7455C14.9093 18.1009 12.8119 18.6074 10.8738 18.5619C10.4598 18.5505 10.0465 18.5019 9.64136 18.4164C8.67131 18.2163 7.37848 17.6405 6.82397 16.7973C6.35172 16.8978 5.83502 16.9551 5.35718 16.8608C4.14913 16.6218 3.14157 15.4009 3.3728 14.1479C3.46681 13.6398 3.78475 13.3066 4.2019 13.0326C3.54853 11.4465 3.45573 9.8917 4.04761 8.45548L1.44604 9.82657L1.41089 7.40958L4.56323 7.46427L2.85327 6.98868L3.65991 4.9545L5.55249 6.35489C6.1468 5.84931 6.92134 5.35329 7.34155 5.11173C8.56695 4.42557 9.8778 4.1007 11.2791 4.05704ZM14.6882 7.04044C13.9444 7.09888 13.4702 7.41696 12.9216 7.84317C12.1066 8.4761 11.382 8.16914 10.5037 7.92521C10.0762 7.80658 9.43456 7.80552 8.99097 7.86661C8.16277 8.03161 7.41398 8.46214 6.83862 9.09806C5.56886 10.5025 6.54026 12.46 7.0437 13.975C7.12606 14.2228 7.2597 14.5751 7.36597 14.8051C6.41637 14.6635 5.91995 14.4155 5.45581 13.5053C5.02134 13.5286 4.64678 13.5718 4.33472 13.9145C3.63644 14.6822 4.486 15.8852 5.29761 16.143C5.54775 16.2223 5.79436 16.2528 6.05542 16.2348C6.44506 16.2259 6.78877 16.0711 7.16187 16.0102C7.22326 16.1076 7.35163 16.3244 7.41675 16.4067C7.65032 16.7543 8.30908 17.2127 8.68042 17.3861C10.7127 18.3351 13.3313 17.9584 15.2 16.7983C16.0419 16.2753 16.6979 15.4575 16.9421 14.4926C16.9576 14.4328 16.9864 14.3488 17.0085 14.2904C17.3694 14.2592 17.6949 14.2395 17.9431 13.932C18.1777 13.641 18.2966 13.1798 18.2566 12.8119C18.2001 12.2933 18.0335 11.93 17.4919 11.8022C17.4856 12.282 17.3809 12.7689 17.0388 13.1254C17.0553 12.5345 16.9955 11.9363 16.9656 11.3422C16.9013 10.0639 16.9066 8.5572 15.9978 7.54532C15.7006 7.21448 15.1286 6.997 14.6882 7.04044ZM10.1179 11.0277C10.5521 10.9268 10.9938 11.2292 11.1042 11.7035L11.3669 12.8344C11.4773 13.3089 11.2142 13.7754 10.78 13.8764C10.346 13.9771 9.90516 13.6747 9.79468 13.2006L9.53101 12.0697C9.42067 11.5953 9.6837 11.1288 10.1179 11.0277ZM14.9294 10.1781C15.338 10.0976 15.7434 10.4076 15.8347 10.8705L16.0525 11.974C16.1436 12.4369 15.8858 12.8779 15.4773 12.9584C15.0689 13.0386 14.6642 12.7278 14.573 12.265L14.3552 11.1625C14.264 10.6996 14.521 10.2588 14.9294 10.1781ZM8.44116 1.73966C8.9992 1.69108 9.60745 1.82351 10.1033 2.0795C10.8497 2.465 11.2465 2.99908 11.4998 3.78067C11.2701 3.73875 10.9117 3.73399 10.6726 3.73771C9.3776 3.75793 8.34084 4.07409 7.20386 4.65763C6.69625 4.93185 6.31432 5.22986 5.86792 5.59122C5.78955 5.65499 5.60638 5.89562 5.55151 5.90372C5.43369 5.79698 5.3462 5.20307 5.32983 5.0297C5.15248 3.14945 6.68674 1.88973 8.44116 1.73966Z"/><path d="M17.6 13.6l3.2 1.2v2.5c0 2-1.3 3.6-3.2 4.4-1.9-.8-3.2-2.4-3.2-4.4v-2.5z"/><path class="rv-ck" d="M16.2 17.7l1 1 1.8-1.9"/></svg>';
  (function () { if (document.getElementById('rv-knock')) return; var d = document.createElement('div'); d.innerHTML = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs><mask id="rv-knock" maskUnits="userSpaceOnUse" x="0" y="0" width="24" height="24"><rect width="24" height="24" fill="#fff"/><circle cx="17.6" cy="17.6" r="4.6" fill="#000"/></mask></defs></svg>'; document.body.appendChild(d.firstChild); })();
  var EMBED = document.documentElement.dataset.embed === '1';
  /* 嵌入时演示状态单独保存，不影响独立打开的原型 */
  var KEY = EMBED ? 'pm-chat-v5-embed' : 'pm-chat-v5', sessions = {}, order = [], cur = null, follow = true, onChange = null, uid = 0;

  /* 嵌入时只滚动内部容器，不带动外层报告 */
  function reveal(el, opt) {
    if (!EMBED) { el.scrollIntoView(opt); return; }
    var p = el.parentElement;
    while (p && !/(auto|scroll)/.test(getComputedStyle(p).overflowY)) p = p.parentElement;
    if (!p) return;
    var box = p.getBoundingClientRect(), r = el.getBoundingClientRect();
    if (opt.block === 'start') p.scrollTo({ top: p.scrollTop + r.top - box.top, behavior: opt.behavior || 'auto' });
    else if (r.top < box.top) p.scrollTop += r.top - box.top;
    else if (r.bottom > box.bottom) p.scrollTop += r.bottom - box.bottom;
  }

  /* ---------- 编译：高层脚本 → 原子事件（每个事件带 wait：应用后等待多久） ---------- */
  function cond(src, e) { if (src.ifAns) e.ifAns = src.ifAns; return e; }
  function chunks(text, n) { var a = []; for (var i = 0; i < text.length; i += n) a.push(text.slice(i, i + n)); return a; }
  function compile(list, ctx) {
    var ev = [];
    function think(h) {
      var id = 'th' + (++ctx.n), parts = chunks(h.text, 3);
      ev.push({ type: 'think_start', id: id, wait: 90 });
      parts.forEach(function (p) { ev.push({ type: 'think_delta', id: id, s: p, wait: 26, sim: h.secs / parts.length }); });
      ev.push({ type: 'think_end', id: id, secs: h.secs, wait: 120 });
    }
    function tools(arr) {
      var line = [];
      arr.forEach(function (t, i) {
        var at = i * 90, phaseAt = at;
        line.push({ at: at, e: cond(t, { type: 'tool_start', tool: t }) });
        (t.phases || []).forEach(function (p) { phaseAt += p[0]; line.push({ at: phaseAt, e: cond(t, { type: 'tool_phase', id: t.id, label: p[1] }) }); });
        var kids = t.kids || [], slot = t.ms / (kids.length + 1);
        kids.forEach(function (k, ki) {
          line.push({ at: at + 40 + ki * slot, e: cond(t, { type: 'tool_start', tool: k, parent: t.id }) });
          line.push({ at: at + 40 + ki * slot + slot * .8, e: cond(t, { type: 'tool_end', id: k.id, secs: k.sim, kid: true }) });
        });
        line.push({ at: at + t.ms, end: true, e: cond(t, { type: 'tool_end', id: t.id, secs: t.sim }) });
      });
      line.sort(function (a, b) { return a.at - b.at; });
      var maxSim = 0;
      line.forEach(function (x, i) {
        if (x.end) { var d = Math.max(0, x.e.secs - maxSim); x.e.sim = d; maxSim = Math.max(maxSim, x.e.secs); }
        x.e.wait = i < line.length - 1 ? line[i + 1].at - x.at : 160;
        ev.push(x.e);
      });
    }
    list.forEach(function (h) {
      if (h.k === 'think') think(h);
      else if (h.k === 'say') {
        var sid = 'say' + (++ctx.n);
        ev.push({ type: 'say_start', id: sid, wait: 60 });
        chunks(h.text, 3).forEach(function (p) { ev.push({ type: 'say_delta', id: sid, s: p, wait: 22 }); });
        ev.push({ type: 'say_end', wait: 160 });
      }
      else if (h.k === 'step') ev.push({ type: 'step_start', id: h.id, title: h.title, wait: 80 });
      else if (h.k === 'endstep') ev.push({ type: 'step_end', id: h.id, sum: h.sum, note: h.note, wait: 120 });
      else if (h.k === 'tool') tools([h]);
      else if (h.k === 'par') tools(h.tools);
      else if (h.k === 'reroute') ev.push({ type: 'reroute', text: h.text, wait: 260 });
      else if (h.k === 'confirm') {
        ev.push({ type: 'confirm', c: h, wait: 200, needs: h.level === 'step' ? '每步确认' : null });
        if (h.level === 'step') ev.push({ type: 'halt', ifAns: [h.id, 'no'], wait: 0 });
      } else if (h.k === 'answer') {
        ev.push({ type: 'answer_start', wait: 90 });
        (h.html.match(/<[^>]+>|[^<]+/g) || []).forEach(function (tok) {
          if (tok.charAt(0) === '<') { ev.push({ type: 'answer_delta', s: tok, wait: 0 }); return; }
          chunks(tok, 3).forEach(function (p) { ev.push({ type: 'answer_delta', s: p, wait: 22 }); });
        });
        ev.push({ type: 'answer_end', wait: 180 });
      } else if (h.k === 'artifacts') ev.push({ type: 'artifacts', main: h.main, wait: 200 });
      else if (h.k === 'recommend') ev.push({ type: 'recommend', items: h.items, wait: 200 });
      else if (h.k === 'review') {
        ev.push({ type: 'gate_start', r: h, wait: 260 });
        h.checks.forEach(function (c, i) { ev.push({ type: 'gate_check', id: h.id, i: i, wait: h.final ? 620 : 420, sim: h.secs / h.checks.length }); });
        ev.push({ type: 'gate_end', id: h.id, wait: h.final ? 160 : 600 });
      } else if (h.k === 'review_fix') ev.push({ type: 'gate_fix', id: h.id, f: h.finding, tool: h.tool, text: h.text, wait: 260 });
      else if (h.k === 'done') ev.push({ type: 'done', wait: 0 });
    });
    return ev;
  }
  function turnStart(text, att, model) { return { type: 'turn_start', text: text, att: att || [], model: model || '默认', wait: 260 }; }
  function rebuild(s) {
    var ctx = { n: 0 };
    s.events = [turnStart(s.text, s.att, s.model)].concat(compile(DEMO.scenarios[s.scenario], ctx));
    s.ops.forEach(function (op) {
      if (op.t === 'cut') { s.events.length = op.at; s.events.push({ type: 'stopped', wait: 0 }); }
      else if (op.t === 'append') { s.events.push(turnStart(op.text, op.att, op.model)); s.events = s.events.concat(compile(DEMO.scenarios.followup, ctx)); }
    });
    s.simTotal = s.events.reduce(function (a, e) { return a + (e.sim || 0); }, 0) || 1;
    s.m = { turns: [], sim: 0, now: '', cnt: 0 };
    s.replaying = true;
    for (var i = 0; i < s.cursor && i < s.events.length; i++) if (!skip(s, s.events[i])) apply(s, s.events[i]);
    s.replaying = false;
  }
  function skip(s, e) {
    if (e.ifAns) { var a = s.decisions[e.ifAns[0]]; if (e.ifAns[1] === 'no' ? a !== 'no' : a === 'no') return true; }
    return !!(e.needs && e.needs !== s.appr);
  }

  /* ---------- 事件 → 模型 ---------- */
  function turnOf(s) { return s.m.turns[s.m.turns.length - 1]; }
  function add(t, item) { (t.step ? t.step.items : t.items).push(item); }
  function findThink(t, id) { var f = null; walk(t, function (x) { if (x.type === 'think' && x.id === id) f = x; }); return f; }
  function findTool(t, id) { return t.toolMap[id]; }
  function walk(t, fn) { t.items.forEach(function (x) { fn(x); if (x.items) x.items.forEach(fn); }); }
  /* 顶层保持只有「说明、步骤、评审」：步骤开始时，把紧邻的已结束思考收进这个步骤 */
  function absorbThinks(t, step, atEnd) {
    var moved = [];
    for (var i = t.items.length - 1; i >= 0; i--) {
      var it = t.items[i];
      if (it.type === 'say') continue;
      if (it.type !== 'think' || it.live) break;
      moved.unshift(it); t.items.splice(i, 1);
    }
    if (atEnd) step.items.push.apply(step.items, moved); else step.items.unshift.apply(step.items, moved);
  }
  function lastTag(step) { var r = ''; step.items.forEach(function (i) { if (i.type === 'tool' && i.state === 'ok' && i.t.tag) r = i.t.tag.t; }); return r; }
  function stepNow(x) {
    var run = x.items.filter(function (i) { return i.type === 'tool' && i.state === 'running'; });
    if (x.items.some(function (i) { return i.type === 'confirm' && !i.ans; })) return '等你确认';
    if (run.length > 1) return run.length + ' 项同时进行';
    if (run.length) return run[0].t.live ? run[0].t.live + ' ' + run[0].t.param : run[0].kids.length ? run[0].t.name + ' · ' + run[0].phase : (run[0].t.kind === 'code' ? '正在' : '正在使用 ') + run[0].t.name;
    if (x.items.some(function (i) { return i.type === 'think' && i.live; })) return '思考下一步';
    return '';
  }
  function apply(s, e) {
    var m = s.m, t = turnOf(s), x;
    if (e.sim) m.sim += e.sim;
    switch (e.type) {
      case 'turn_start':
        m.turns.push({ id: 'turn' + m.turns.length, user: e.text, att: e.att, model: e.model, items: [], step: null, toolMap: {}, running: [], status: 'running', procDone: false, answer: '', arts: null, outs: [], gates: {}, gateList: [], finalGate: null, review: null, rounds: 0, calls: 0, fails: 0, warns: 0, reroutes: 0, simStart: m.sim, simEnd: null });
        m.now = '思考下一步'; break;
      case 'think_start': x = { type: 'think', id: e.id, text: '', live: true, secs: 0 }; add(t, x); t.rounds++; m.now = '思考下一步'; break;
      case 'think_delta': findThink(t, e.id).text += e.s; break;
      case 'think_end': x = findThink(t, e.id); x.live = false; x.secs = e.secs; break;
      case 'step_start': x = { type: 'step', id: e.id, title: e.title, items: [], live: true, calls: 0, fails: 0, warns: 0, reroutes: 0, simStart: m.sim, secs: 0 }; absorbThinks(t, x); t.items.push(x); t.step = x; break;
      case 'step_end': if (t.step) { t.step.live = false; t.step.sum = e.sum || lastTag(t.step); t.step.note = e.note || ''; if (e.note) t.notes = (t.notes || 0) + 1; t.step.secs = m.sim - t.step.simStart; t.step = null; } break;
      case 'say_start': t.items.push({ type: 'say', id: e.id, text: '' }); break;
      case 'say_delta': t.items.filter(function (i) { return i.id === e.id; })[0].text += e.s; break;
      case 'say_end': break;
      case 'tool_start':
        x = { type: 'tool', t: e.tool, state: 'running', phase: e.tool.live || '运行中', step: t.step, simStart: m.sim, kids: [] };
        t.toolMap[e.tool.id] = x; t.calls++;
        if (e.parent) { x.parent = t.toolMap[e.parent]; x.parent.kids.push(x); x.parent.phase = e.tool.name; m.now = x.parent.t.name + ' · ' + e.tool.name; break; }
        add(t, x); t.running.push(x); if (t.step) t.step.calls++;
        m.now = (e.tool.live ? e.tool.live + ' ' + e.tool.param : e.tool.name + (e.tool.task ? ' · ' + e.tool.param : '')); break;
      case 'tool_phase': x = findTool(t, e.id); x.phase = e.label; break;
      case 'tool_end':
        x = findTool(t, e.id); x.state = x.t.exec === 'fail' ? 'fail' : 'ok'; x.secs = e.secs; x.simEnd = m.sim;
        t.running = t.running.filter(function (r) { return r !== x; });
        [].concat(x.t.out || []).forEach(function (o) { if (t.outs.indexOf(o) < 0) t.outs.push(o); });
        if (x.parent) x.parent.phase = '整理结论';
        if (x.t.exec === 'fail') { t.fails++; if (x.step) x.step.fails++; }
        else if (x.t.tag && x.t.tag.tone === 'warn') { t.warns++; if (x.step) x.step.warns++; }
        break;
      case 'reroute': add(t, { type: 'reroute', text: e.text }); t.reroutes++; if (t.step) t.step.reroutes++; break;
      case 'confirm': x = { type: 'confirm', c: e.c, ans: s.decisions[e.c.id] || null }; add(t, x); if (!x.ans) m.now = '等你确认：' + e.c.title; break;
      case 'answer_start':
        var lastStep = t.items.filter(function (i) { return i.type === 'step'; }).pop();
        if (lastStep) absorbThinks(t, lastStep, true);
        t.answering = true; t.procDone = true; t.simEnd = m.sim; m.now = '生成回答'; break;
      case 'answer_delta': t.answer += e.s; break;
      case 'answer_end':
        t.answering = false;
        break;
      case 'artifacts': t.arts = { main: e.main }; m.now = ''; break;
      case 'recommend': t.recs = e.items; break;
      case 'gate_start':
        x = { type: 'gate', id: e.r.id, r: e.r, live: true, done: 0, findings: [], fixed: {} };
        t.gates[e.r.id] = x; t.gateList.push(x); if (e.r.final) t.finalGate = x; else t.items.push(x);
        m.reviewing = true; m.now = '评审专家 · ' + e.r.gate; break;
      case 'gate_check': x = t.gates[e.id]; x.done = e.i + 1; m.now = '评审专家 · ' + (x.r.checks[e.i + 1] || x.r.gate); break;
      case 'gate_end':
        x = t.gates[e.id]; x.live = false; x.done = x.r.checks.length; x.findings = x.r.findings || []; m.reviewing = false; m.now = '';
        if (x.r.final) { t.review = x; Object.keys(x.r.verdicts || {}).forEach(function (k) { if (t.toolMap[k]) t.toolMap[k].verdict = x.r.verdicts[k]; }); }
        break;
      case 'gate_fix': t.gates[e.id].fixed[e.f] = { tool: e.tool, text: e.text }; break;
      case 'done': t.status = 'done'; t.procDone = true; if (t.simEnd === null) t.simEnd = m.sim; m.now = ''; break;
      case 'stopped':
        t.status = 'stopped'; t.procDone = true; t.answering = false; t.simEnd = m.sim; m.now = ''; m.reviewing = false;
        Object.keys(t.gates).forEach(function (k) { t.gates[k].live = false; }); if (t.finalGate && !t.review) t.finalGate = null;
        t.running.forEach(function (r) { r.state = 'cancel'; }); t.running = [];
        walk(t, function (i) { if (i.type === 'think') i.live = false; if (i.type === 'step') i.live = false; if (i.type === 'confirm' && !i.ans) i.dead = true; });
        t.step = null; break;
      case 'halt': if (s.replaying) break; s.ops.push({ t: 'cut', at: s.cursor + 1 }); s.events.length = s.cursor + 1; s.events.push({ type: 'stopped', wait: 0 }); break;
    }
  }

  /* ---------- 回放 ---------- */
  function tick(s) {
    clearTimeout(s.timer);
    if (s.state !== 'running') return;
    while (s.cursor < s.events.length && skip(s, s.events[s.cursor])) s.cursor++;
    if (s.cursor >= s.events.length) { s.state = finalState(s); changed(s); draw(s); landed(s); return; }
    var e = s.events[s.cursor];
    apply(s, e); s.cursor++; s.lastAt = Date.now(); s.lastWait = e.wait;
    if (e.type === 'confirm' && !s.decisions[e.c.id]) { s.state = 'confirm'; changed(s); draw(s); return; }
    if (e.type === 'think_delta') liveThink(s, e); else draw(s);
    save();
    if (e.wait) s.timer = setTimeout(function () { tick(s); }, e.wait / s.speed); else tick(s);
  }
  function lastReview(s) { var r = null; s.m.turns.forEach(function (t) { if (t.review) r = t; }); return r; }
  function finalState(s) {
    var t = turnOf(s);
    if (t && t.status === 'stopped') return 'stopped';
    if (lastReview(s)) return s.signed ? 'accepted' : 'accept';
    return 'done';
  }
  /* 交付前检查落位：把视线带回答案开头，修订由用户自己决定何时查看 */
  function landed(s) {
    if (s.id !== cur || s.state !== 'accept' || !follow || s.ui.landed) return;
    s.ui.landed = true;
    follow = false; draw(s);
    var as = document.querySelectorAll('#chat-list .cb-a'), a = as[as.length - 1]; if (a) $('chat-stream').scrollTop = Math.max(0, a.offsetTop - 60);
    drawLinks(); updateBottom();
  }
  function play(s) { s.state = 'running'; changed(s); tick(s); }
  function changed(s) { save(); S.refreshRecent(); if (s.id === cur) { drawTop(s); if (onChange) onChange(); } }

  /* ---------- 持久化 ---------- */
  var saveT;
  function save() {
    clearTimeout(saveT);
    saveT = setTimeout(function () {
      try { localStorage.setItem(KEY, JSON.stringify(order.map(function (id) { var s = sessions[id]; return { id: s.id, unread: s.unread, title: s.title, text: s.text, mode: s.mode, proj: s.proj, att: s.att, appr: s.appr, model: s.model, scenario: s.scenario, seed: s.seed, cursor: s.cursor, state: s.state, ops: s.ops, decisions: s.decisions, revs: s.revs, signed: s.signed, fb: s.fb, times: s.times, quota: s.quota, quotaAt: s.quotaAt }; }))); } catch (e) {}
    }, 250);
  }
  function mk(o) {
    var s = { id: o.id, unread: !!o.unread, title: o.title, text: o.text, mode: o.mode, proj: o.proj || '', att: o.att || [], appr: o.appr || '替我审批', model: o.model || '默认', scenario: o.scenario, seed: !!o.seed, cursor: o.cursor || 0, state: o.state || 'running', ops: o.ops || [], decisions: o.decisions || {}, revs: o.revs || {}, signed: !!o.signed, fb: o.fb || {}, times: o.times || {}, quota: o.quota || '', quotaAt: o.quotaAt || 0, speed: 1, timer: 0, lastAt: Date.now(), lastWait: 0, ui: freshUi() };
    /* 已结束的对话直接显示完整内容，脚本内容调整后也不会被旧进度截断 */
    var ended = ['done', 'accept', 'accepted', 'stopped'].indexOf(s.state) >= 0;
    if (ended) s.cursor = 1e9;
    rebuild(s);
    if (ended) s.cursor = s.events.length;
    /* 旧对话没有记录时间：用对话 id 里的创建时间补上 */
    if (ended && !s.seed) { var made = parseInt(String(s.id).slice(1, 9), 36); if (made > 0) s.m.turns.forEach(function (t) { if (!s.times[t.id]) s.times[t.id] = made; }); }
    return s;
  }
  function freshUi() { return { proc: {}, step: {}, tool: {}, think: {}, raw: {}, gate: {}, panel: null, landed: false, view: 'markup' }; }
  function init() {
    var saved = []; try { saved = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}
    var byId = {}; saved.forEach(function (o) { byId[o.id] = o; });
    saved.filter(function (o) { return !o.seed && DEMO.scenarios[o.scenario]; }).forEach(function (o) { sessions[o.id] = mk(o); order.push(o.id); });
    DEMO.seeds.forEach(function (d) {
      var o = byId[d.id]; if (o && d.att && !(o.att || []).length) o.att = d.att;
      var s = o ? mk(o) : mk({ id: d.id, title: d.title, text: d.text, mode: d.mode, proj: d.proj, att: d.att, scenario: d.scenario, seed: true, state: 'done', decisions: { cplan: 'yes', cgpu: 'yes' }, cursor: 1e9 });
      if (!o) { s.cursor = s.events.length; rebuild(s); s.state = finalState(s); s.ui.landed = true; }
      if (!s.proj) s.proj = d.proj || '';
      if (!o || o.quota === undefined) s.quota = d.quota || '';
      quotaWatch(s);
      sessions[d.id] = s; order.push(d.id);
    });
    order.forEach(function (id) { if (sessions[id].state === 'running') tick(sessions[id]); });
    S.refreshRecent();
  }

  /* ---------- 呈现 ---------- */
  function fmt(sec) { sec = Math.round(sec); if (sec < 60) return sec + ' 秒'; if (sec >= 3600) { var hh = Math.floor(sec / 3600), mm = Math.round((sec % 3600) / 60); return hh + ' 小时' + (mm ? ' ' + mm + ' 分' : ''); } var m = Math.floor(sec / 60), r = sec % 60; return m + ' 分' + (r ? ' ' + r + ' 秒' : ''); }
  function clock(sec) { sec = Math.floor(sec); if (sec >= 3600) return Math.floor(sec / 3600) + ':' + String(Math.floor(sec % 3600 / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0'); return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0'); }
  function tg(text, tone) { return '<span class="tg' + (tone ? ' ' + tone : '') + '">' + esc(text) + '</span>'; }
  function chev(open) { return '<span class="cv' + (open ? ' open' : '') + '">' + ic('tChev') + '</span>'; }
  var SPIN = '<span class="spin" aria-hidden="true"></span>';

  /* 书生 loading：小书生左右轻摆（摇头晃脑，像在默读思考）；文字「努力研究中」上有柔和高光滑过 */
  function quickLoader() {
    var d = (LOGO.match(/ d="([^"]+)"/) || [])[1] || '';
    return '<div class="ql" role="status" aria-label="努力研究中"><span class="ql-mark" aria-hidden="true"><svg viewBox="1.2 1.15 18 18"><path class="ql-head" d="' + d + '"/></svg></span>'
      + '<span class="ql-t">努力研究中</span></div>';
  }
  function thinkHtml(s, x) {
    if (x.live) return '<div class="th live"><div class="th-h"><span>思考中</span></div><div class="th-b" data-live-th="' + x.id + '">' + esc(x.text) + '</div></div>';
    var open = s.ui.think[x.id];
    return '<div class="th"><button type="button" class="ln ln-th" data-a="think" data-id="' + x.id + '" aria-expanded="' + !!open + '">' + chev(open) + '<span>思考 ' + fmt(x.secs) + '</span></button>'
      + (open ? '<div class="th-b full">' + esc(x.text) + '</div>' : '') + '</div>';
  }
  function toolIcon(x) {
    if (x.state === 'running') return SPIN;
    if (x.state === 'cancel') return '<span class="si mute">' + ic('tBan') + '</span>';
    if (x.state === 'fail') return '<span class="si mute">' + ic('tBan') + '</span>';
    if (x.t.tag && x.t.tag.tone === 'warn') return '<span class="si warn">' + ic('tWarn') + '</span>';
    return '<span class="si pos">' + ic('tCheck') + '</span>';
  }
  var KIND = { skill: '技能', mcp: '连接器', agent: '智能体', code: '代码' };
  function kv(k, v) { return '<div class="kv"><b>' + k + '</b><div>' + v + '</div></div>'; }
  function toolHtml(s, x) {
    var t = x.t, ended = x.state === 'ok' || x.state === 'fail';
    var open = !!s.ui.tool[t.id];
    var tag = x.state === 'running' ? tg(x.phase) : x.state === 'cancel' ? tg('已取消') : tg(t.tag.t, t.tag.tone);
    var h = '<div class="tl" data-tool="' + t.id + '"><button type="button" class="ln ln-tl" data-a="tool" data-id="' + t.id + '" aria-expanded="' + !!open + '">' + toolIcon(x)
      + (t.kind ? '<span class="kd">' + KIND[t.kind] + '</span>' : '') + '<span class="tl-n">' + esc(t.name) + '</span><span class="tl-p">' + esc(t.param || '') + '</span><span class="tl-tags">' + tag
      + '</span>' + chev(open) + '</button>';
    if (open) {
      h += '<div class="tl-d">' + (t.task ? kv('任务', esc(t.task)) : kv('目的', esc(t.purpose))) + (t.param && !t.task ? kv('条件', esc(t.param)) : '');
      if (x.kids.length) h += '<div class="tl-kids">' + x.kids.map(function (k) { return toolHtml(s, k); }).join('') + '</div>';
      if (ended) {
        h += '<div class="tl-res"><b>' + (t.kind === 'agent' ? '结论' : '结果') + '</b>' + (/^<(svg|div)/.test(t.result) ? '' : '<p>') + t.result + (/^<(svg|div)/.test(t.result) ? '' : '</p>') + '</div>';
        if (t.judge) h += kv('解读', '<span class="tg">AI</span> ' + esc(t.judge));
        if (t.out) h += kv('产物', [].concat(t.out).map(function (o) { return '<button type="button" class="lk" data-a="panel" data-id="' + o + '">' + esc(DEMO.arts[o].name) + '</button>'; }).join('　'));
        if (x.verdict) h += kv('判定', esc(x.verdict));
      }
      if (ended) {
        var raw = s.ui.raw[t.id];
        h += '<button type="button" class="lk tl-x" data-a="raw" data-id="' + t.id + '" aria-expanded="' + !!raw + '">' + (raw ? '收起技术详情' : '技术详情') + '</button>';
        if (raw) h += '<div class="meta"><div>运行编号 ' + esc(t.run) + ' · 输出校验 ' + esc(t.hash) + ' · ' + esc(t.at) + (t.env ? ' · ' + esc(t.env) : '') + '</div><pre class="raw">' + esc(t.input) + '</pre><pre class="raw">' + esc(t.raw) + '</pre></div>';
      }
      h += '</div>';
    }
    return h + '</div>';
  }
  function confirmHtml(s, x) {
    var c = x.c;
    if (x.dead) return '<div class="ln ln-static"><span class="si mute">' + ic('tBan') + '</span><span>任务已停止，未确认：' + esc(c.title) + '</span></div>';
    if (x.ans) return '<div class="ln ln-static"><span class="si">' + ic('tUser') + '</span><span>' + esc(x.ans === 'yes' ? c.yesText : c.noText) + '</span></div>';
    return '<div class="cf"><div class="cf-h"><span class="si warn">' + ic('tShield') + '</span><b>' + esc(c.title) + '</b>' + tg(c.risk, 'warn') + '</div>' + (c.plan ? '<ol class="cf-plan">' + c.plan.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ol>' : '<p>' + esc(c.why) + '</p>')
      + '<div class="cf-f"><span>' + esc(c.cost) + '</span><span class="sp"></span><button type="button" class="b2" data-a="decide" data-id="' + c.id + '" data-v="no">' + esc(c.no) + '</button><button type="button" class="b1" data-a="decide" data-id="' + c.id + '" data-v="yes">' + esc(c.yes) + '</button></div></div>';
  }
  /* ---------- 评审专家检查行：名称 + 检查项 + 结果 ---------- */
  var SEV = { hi: ['严重', 'bad'], mid: ['中', 'warn'], fmt: ['格式', ''] };
  function gateChips(x) {
    return x.r.checks.map(function (c, i) {
      var st = i < x.done ? 'ok' : (x.live && i === x.done ? 'run' : '');
      return '<span class="gc ' + st + '">' + (st === 'ok' ? '<span class="si">' + ic('tCheck') + '</span>' : st === 'run' ? SPIN : '') + esc(c) + '</span>';
    }).join('');
  }
  function scopeHtml(r) { return '<dl class="scope"><dt>查了</dt><dd>' + esc(r.checked) + '</dd><dt>没查</dt><dd>' + esc(r.unchecked) + '</dd></dl>'; }
  function gateResult(s, x) {
    var n = x.findings.length, fx = Object.keys(x.fixed).length;
    if (x.live) return '';
    if (!n) return '范围内未发现问题';
    if (x.r.final) return x.findings.some(function (f) { return revState(s, f.id) === 'pending'; }) ? n + ' 项发现 → 以修订形式提出' : n + ' 项发现 · 已处理';
    return fx >= n ? n + ' 项发现 · 已修正' : n + ' 项发现 · 修正中';
  }
  /* 交付前检查有修订时，评审行右侧：查看方式（原始 / 带标记 / 修订后）+ 打开修订。样式与抽屉工具条的胶囊一致，保持安静 */
  function revTools(s, x) {
    if (!x.r.final || x.live || !x.findings.length) return '';
    var pend = x.findings.filter(function (f) { return revState(s, f.id) === 'pending'; }).length, on = !!(s.ui.panel && s.ui.panel.kind === 'review');
    return '<span class="gt-tools"><span class="gt-seg" role="group" aria-label="修订的查看方式">' + [['orig', '原始', 'tDocOrig'], ['markup', '带标记', 'tDocMark'], ['final', '修订后', 'tDocFinal']].map(function (v) {
      var a = s.ui.view === v[0]; return '<button type="button" data-a="view" data-id="' + v[0] + '" aria-pressed="' + a + '" aria-label="' + v[1] + '" data-tip="' + v[1] + '"' + (a ? ' class="on"' : '') + '>' + ic(v[2]) + '</button>';
    }).join('') + '</span><button type="button" class="gt-open' + (on ? ' on' : '') + '" data-a="open-kind" data-id="review" aria-pressed="' + on + '">' + ic('tSide') + '<span>' + (on ? '收起修订' : '打开修订') + '</span>' + (pend ? '<em>' + pend + '</em>' : '') + '</button></span>';
  }
  function gateHtml(s, x) {
    var n = x.findings.length, unfixed = !x.r.final && x.findings.some(function (f) { return !x.fixed[f.id]; });
    var open = s.ui.gate[x.id] !== undefined ? s.ui.gate[x.id] : unfixed;
    var pendRev = x.r.final && !x.live && x.findings.some(function (f) { return revState(s, f.id) === 'pending'; });
    /* 有修订工具时，结果文字由「打开修订」上的数字表达，这里不再重复 */
    var tools = revTools(s, x);
    var h = '<div class="gt' + (pendRev ? ' has-rev' : '') + (open ? ' is-open' : '') + '"><div class="gt-r"><button type="button" class="gt-t" data-a="gate" data-id="' + x.id + '" aria-expanded="' + !!open + '"><span class="gt-w"><span class="si">' + RV + '</span>评审专家' + (tools ? '' : ' · ' + esc(x.r.gate)) + '</span>' + (x.live ? gateChips(x) : '') + (tools ? '' : '<span class="gt-res">' + gateResult(s, x) + '</span>') + (x.live ? '' : chev(open)) + '</button>' + tools + '</div>';
    if (open) {
      h += '<div class="gt-b"><div class="gt-c">' + x.r.checks.map(esc).join(' · ') + '</div>';
      x.findings.forEach(function (f) {
        var fx = x.fixed[f.id];
        h += '<div class="gf"><div class="gf-h">' + tg(SEV[f.sev][0], SEV[f.sev][1]) + '<b>' + esc(f.title || '') + '</b></div><p>' + esc(f.why) + '</p>'
          + (x.r.final ? '' : fx ? '<p class="gf-fix"><span class="si pos">' + ic('tCheck') + '</span><span>' + esc(fx.text) + ' <button type="button" class="lk" data-a="jump" data-id="' + fx.tool + '">查看修正证据</button></span></p>' : '<p class="gf-fix muted">修正后这里会附上新的证据。</p>') + '</div>';
      });
      h += scopeHtml(x.r) + '</div>';
    }
    return h + '</div>';
  }
  /* ---------- 修订 ---------- */
  function revState(s, id) { var r = s.revs[id]; return r ? r.state : 'pending'; }
  function revStats(s, t) {
    var st = { pending: [], accepted: [], rejected: [] };
    t.review.findings.forEach(function (f) { st[revState(s, f.id)].push(f); });
    st.version = st.accepted.length ? 2 : 1;
    return st;
  }
  /* ---------- 参考来源：序号以报告的引用顺序为准，回答沿用同一套编号；同一来源始终同一个号 ---------- */
  function refMap(s) {
    var map = {}, n = 0, scan = function (html) { (String(html).match(/data-ev="R\d+"/g) || []).forEach(function (m) { var ev = m.slice(9, -1); if (!map[ev]) map[ev] = ++n; }); };
    s.m.turns.forEach(function (t) { if (t.outs.indexOf('report') >= 0) scan(DEMO.arts.report.body); });
    s.m.turns.forEach(function (t) { scan(t.answer); });
    return map;
  }
  function citeHtml(html, s) {
    var map = refMap(s);
    return String(html).replace(/(?:<a class="cite" data-ev="R\d+">[^<]*(?:<\/a>|$))+/g, function (m) {
      var evs = (m.match(/data-ev="(R\d+)"/g) || []).map(function (x) { return x.slice(9, -1); }).sort(function (a, b) { return map[a] - map[b]; });
      return '<sup class="cites">[' + evs.map(function (ev) { return '<a class="cite" role="button" tabindex="0" data-ev="' + ev + '" aria-label="参考文献 ' + map[ev] + '">' + map[ev] + '</a>'; }).join(',') + ']</sup>';
    });
  }
  /* 著录格式参考 GB/T 7714：作者. 题名[类型]. 刊名, 年, 卷(期): 页码. DOI */
  function gbt(r) {
    var tail = r.tp === 'J' ? '<i>' + esc(r.j) + '</i>, ' + r.y + (r.v ? ', ' + esc(r.v) : '') + (r.p ? ': ' + esc(r.p) : '') : '<i>' + esc(r.j) + '</i>, ' + r.y;
    return esc(r.au) + '. ' + esc(r.title) + '[' + esc(r.tp) + ']. ' + tail + '.' + (r.doi ? ' DOI: ' + esc(r.doi) + '.' : '');
  }
  function refCard(s, ev) {
    var r = DEMO.refs[ev], n = refMap(s)[ev];
    return '<div class="rc-h"><span class="rc-n">[' + n + ']</span>' + tg(r.type, r.type === '预印本' ? 'warn' : '') + '</div><b class="rc-t">' + esc(r.title) + '</b><span class="rc-m">' + esc(r.au) + '. <i>' + esc(r.j) + '</i>, ' + r.y + (r.v ? ', ' + esc(r.v) : '') + (r.p ? ': ' + esc(r.p) : '') + '</span>'
      + (r.quote ? '<q>' + esc(r.quote) + '</q>' : '') + '<span class="rc-f">' + (r.doi ? '<span class="rc-doi">DOI ' + esc(r.doi) + '</span>' : '') + (r.tool ? '<button type="button" class="lk" data-a="jump" data-id="' + r.tool + '">查看对应步骤</button>' : '') + '</span>';
  }
  function artBody(a) { return a.type === 'fig' ? '<figure class="fg">' + a.body + '<figcaption>' + a.cap + '</figcaption></figure>' : a.type === 'table' ? '<figure class="tbf"><figcaption>' + a.cap + '</figcaption>' + a.body + '</figure>' : a.body; }
  function embedHtml(html) { return html.replace(/<div data-embed="(\w+)"><\/div>/g, function (m, id) { return '<div class="embed xref-box" data-art-open="' + id + '">' + artBody(DEMO.arts[id]) + '</div>'; }); }
  /* 提问里点名的技能 / 连接器 / 智能体：悬停出简介卡——图标、名称、一句介绍、详情入口，信息取自插件目录 */
  function capCard(s, key) {
    var p = key.split(':'), t = s.m.turns[+p[0]], a = t && t.att[+p[1]]; if (!a) return '';
    var h, body, kindZh;
    if (a.kind === 'skill') {
      var k = M.SK.filter(function (x) { return x.id === +a.id; })[0]; if (!k) return '';
      kindZh = '技能';
      h = '<span class="ico ' + M.CLR[M.suiteOf(k)] + '">' + ic(M.ICO[M.sub(k)] || 'spark') + '</span><div><b>' + esc(k.zh) + '</b><small>技能 · ' + esc(M.sub(k)) + '</small></div>';
      body = M.intro(k);
    } else if (a.kind === 'scp') {
      var q = M.scpById[String(a.id)]; if (!q) return '';
      kindZh = '连接器';
      h = '<span class="mono sm ' + (M.DOM_CLR[q.domain] || 'c2') + '">' + esc(M.mono(q.title)) + '</span><div><b>' + esc(q.title) + '</b><small>连接器 · ' + esc(q.domain) + '</small></div>';
      body = M.SI[q.id] || q.domain;
    } else {
      var g = M.AG.filter(function (x) { return x.id === a.id; })[0]; if (!g) return '';
      kindZh = '智能体';
      h = '<span class="avatar2 ' + M.CLR[g.suite] + '">' + ic(g.ic) + '</span><div><b>' + esc(g.name) + '</b><small>智能体 · ' + esc(M.SUITE_N[g.suite]) + '</small></div>';
      body = g.desc;
    }
    return '<div class="cc-h">' + h + '</div><p class="cc-p">' + esc(body) + '</p>'
      + '<div class="cc-f"><button type="button" class="lk" data-a="cap-more" data-id="' + esc(key) + '">查看' + kindZh + '详情' + ic('arrow') + '</button></div>';
  }
  /* 引用产物的悬停卡：图表直接显示图，三维类（结构 / 分子 / 曲面）显示一张预先截好的视图，其余显示文件名 */
  /* 引用产物的悬停卡：
     图表 / 数据表直接显示内容；三维类（结构 / 分子 / 曲面）显示预览截图；
     报告、代码等沿用对话里产物卡的样式——纸张缩略图、文件名与版本、格式与规模，底部是生成时间和「打开」 */
  var CODE_THUMB = '<span class="art-th is-code" aria-hidden="true"><svg viewBox="0 0 30 40"><rect class="pg" x=".5" y=".5" width="29" height="39" rx="2.5"/><rect class="kw" x="5" y="7" width="6" height="1.8" rx=".9"/><rect class="ln" x="12.5" y="7" width="10" height="1.8" rx=".9"/><rect class="ln" x="8" y="11.5" width="14" height="1.8" rx=".9"/><rect class="kw" x="8" y="16" width="5" height="1.8" rx=".9"/><rect class="ln" x="14.5" y="16" width="9" height="1.8" rx=".9"/><rect class="ln" x="8" y="20.5" width="11" height="1.8" rx=".9"/><rect class="kw" x="5" y="25" width="7" height="1.8" rx=".9"/><rect class="ln" x="8" y="29.5" width="15" height="1.8" rx=".9"/></svg></span>';
  var WEB_THUMB = '<span class="art-th is-web" aria-hidden="true"><svg viewBox="0 0 30 40"><rect class="pg" x=".5" y=".5" width="29" height="39" rx="2.5"/><rect class="bar" x=".9" y=".9" width="28.2" height="5.6" rx="2"/><circle class="dot" cx="4.3" cy="3.7" r=".9"/><circle class="dot" cx="7.1" cy="3.7" r=".9"/><circle class="dot" cx="9.9" cy="3.7" r=".9"/><rect class="hd" x="5" y="10" width="13" height="2.4" rx="1"/><rect class="ln" x="5" y="15" width="20" height="1.6" rx=".8"/><rect class="ln" x="5" y="18.5" width="16" height="1.6" rx=".8"/><rect class="blk" x="5" y="23" width="9" height="11" rx="1.2"/><rect class="ln" x="16" y="24" width="9" height="1.6" rx=".8"/><rect class="ln" x="16" y="27.5" width="9" height="1.6" rx=".8"/><rect class="ln" x="16" y="31" width="6" height="1.6" rx=".8"/></svg></span>';
  function artCard(id) {
    var a = DEMO.arts[id], s = sessions[cur], open = '<button type="button" class="lk" data-a="panel" data-id="' + id + '">打开' + ic('arrow') + '</button>';
    var at = s && artAt(s, id), when = at ? '<span class="rc-at" title="生成于 ' + fmtFull(at) + '">' + fmtShort(at) + ' 生成</span>' : '<span class="rc-doi"></span>';
    if (a.type === 'fig' || a.type === 'table') return '<div class="rc-prev">' + artBody(a) + '</div><span class="rc-f">' + when + open + '</span>';
    if (a.thumb) return '<div class="rc-prev"><span class="rc-shot"><img src="' + a.thumb + '" alt="' + esc(a.short) + '预览" loading="lazy"></span></div><span class="rc-f rc-f-name"><span class="rc-name"><b>' + esc(fileName(a)) + '</b><em>' + esc(a.meta || '') + '</em></span></span><span class="rc-f">' + when + open + '</span>';
    var t = s && s.m.turns.filter(function (x) { return x.arts && x.arts.main === id; })[0], ver = t ? artVer(s, t) : 0;
    var ext = (fileName(a).match(/\.(\w+)$/) || [, ''])[1].toUpperCase();
    return '<div class="rc-file">' + (a.type === 'code' ? CODE_THUMB : a.type === 'web' ? WEB_THUMB : ART_THUMB) + '<span class="art-m"><b>' + esc(fileName(a)) + (ver ? '<em>v' + ver + '</em>' : '') + '</b><small>' + (ext ? ext + ' · ' : '') + esc(a.meta || '') + '</small></span></div>'
      + '<span class="rc-f">' + when + open + '</span>';
  }
  function revHtml(html, s) { return html.replace(/class="rev" data-rev="(\w+)"/g, function (m, id) { return 'class="rev is-' + revState(s, id) + '" data-rev="' + id + '"'; }); }
  function followHtml(s, t) {
    var r = t.review.r;
    return '<div class="follow"><p>' + esc(r.followText) + '</p><div class="fw-c">' + r.followChips.map(function (c) { return '<button type="button" class="fw-b" data-a="follow" data-id="' + esc(c) + '">' + esc(c) + '</button>'; }).join('')
      + '<button type="button" class="fw-b" data-a="view-orig">查看 v1 原文</button></div></div>';
  }
  function childHtml(s, x) {
    if (x.type === 'say') return '<p class="say">' + esc(x.text) + '</p>';
    if (x.type === 'gate') return gateHtml(s, x);
    if (x.type === 'think') return thinkHtml(s, x);
    if (x.type === 'tool') return toolHtml(s, x);
    if (x.type === 'reroute') return '<div class="ln ln-static rr"><span class="si warn">' + ic('tBranch') + '</span><span>' + esc(x.text) + '</span></div>';
    if (x.type === 'confirm') return confirmHtml(s, x);
    return '';
  }
  function noteHtml(t) { return '<span class="iss"><i></i>' + esc(t) + '</span>'; }
  /* 步骤产出的图和表直接列在步骤卡下面，不展开也能打开；代码留在工具详情里 */
  function stepOuts(x) {
    var ids = [];
    x.items.forEach(function (i) { if (i.type !== 'tool') return; [i].concat(i.kids).forEach(function (k) { if (k.state === 'ok') [].concat(k.t.out || []).forEach(function (o) { if (ids.indexOf(o) < 0 && DEMO.arts[o].type !== 'code' && DEMO.arts[o].type !== 'doc') ids.push(o); }); }); });
    return ids.length ? '<div class="st-outs">' + ids.map(function (o) { var a = DEMO.arts[o]; return '<button type="button" class="art-mini xref" data-art="' + o + '">' + ic(a.ic) + '<span>' + esc(a.name) + '</span></button>'; }).join('') + '</div>' : '';
  }
  function stepHtml(s, x) {
    var pending = x.items.some(function (i) { return i.type === 'confirm' && !i.ans; });
    var open = s.ui.step[x.id] !== undefined ? s.ui.step[x.id] : (x.live || pending);
    var line = x.live ? stepNow(x) : (x.sum || '');
    return '<div class="st' + (x.live ? ' live' : '') + '"><button type="button" class="ln ln-st" data-a="step" data-id="' + x.id + '" aria-expanded="' + !!open + '">' + (x.live ? SPIN : chev(open))
      + '<span class="st-n">' + esc(x.title) + '</span><span class="st-now">' + esc(line) + '</span>' + (x.note ? noteHtml(x.note) : '') + '</button>'
      + (open ? '<div class="st-b">' + x.items.map(function (i) { return childHtml(s, i); }).join('') + '</div>' : '') + stepOuts(x) + '</div>';
  }
  function artIcon(a) { return ic(a.ic); }
  function artVer(s, t) { return t.review ? revStats(s, t).version : 1; }
  function artLabel(s, t) { return s.signed && t.review ? '已验收' : t.review ? '待验收' : (t.finalGate && t.finalGate.live) ? '评审中' : '未评审'; }
  /* 主产物缩略图：一页纸，标题条 + 三行正文 + 一组小柱状图 */
  var ART_THUMB = '<span class="art-th" aria-hidden="true"><svg viewBox="0 0 30 40"><rect class="pg" x=".5" y=".5" width="29" height="39" rx="2.5"/><rect class="hd" x="5" y="5" width="14" height="2.4" rx="1"/><rect class="ln" x="5" y="10" width="20" height="1.6" rx=".8"/><rect class="ln" x="5" y="13.5" width="20" height="1.6" rx=".8"/><rect class="ln" x="5" y="17" width="14" height="1.6" rx=".8"/><rect class="br" x="6" y="28" width="3.4" height="6" rx=".6"/><rect class="br" x="11.4" y="25" width="3.4" height="9" rx=".6"/><rect class="br" x="16.8" y="22" width="3.4" height="12" rx=".6"/><rect class="ln" x="5" y="34.6" width="20" height="1" rx=".5"/></svg></span>';
  /* 结构文件缩略图：一条螺旋飘带 + 两个标记位点 */
  var MOL_THUMB = '<span class="art-th is-mol" aria-hidden="true"><svg viewBox="0 0 30 40"><rect class="pg" x=".5" y=".5" width="29" height="39" rx="2.5"/><path class="rb" d="M6 30c3-6 6 2 9-4s6 2 9-4M6 21c3-6 6 2 9-4s6 2 9-4"/><circle class="hl" cx="12" cy="27" r="1.8"/><circle class="hl" cx="20" cy="15" r="1.8"/></svg></span>';
  /* 产物卡：主产物加一行汇总，其余产物统一从「查看全部」进入 */
  /* 没有主产物时的缩略图：三张错开的小文件（文档、图、结构），表示“一组文件” */
  var ALL_THUMB = '<span class="art-th is-all" aria-hidden="true"><svg viewBox="0 0 40 40">'
    + '<g transform="rotate(-12 13 30)"><rect class="pg" x="3" y="8" width="20" height="26" rx="2"/><rect class="ln" x="6.5" y="13" width="13" height="1.4" rx=".7"/><rect class="ln" x="6.5" y="16.5" width="13" height="1.4" rx=".7"/><rect class="ln" x="6.5" y="20" width="9" height="1.4" rx=".7"/></g>'
    + '<g transform="rotate(10 27 30)"><rect class="pg" x="17" y="8" width="20" height="26" rx="2"/><circle class="br" cx="23.5" cy="17" r="2"/><circle class="br" cx="30.5" cy="15" r="1.6"/><circle class="br" cx="28" cy="23" r="2.2"/><path class="lk" d="M23.5 17L30.5 15M30.5 15L28 23M23.5 17L28 23"/></g>'
    + '<g><rect class="pg" x="10" y="5" width="20" height="28" rx="2"/><rect class="hd" x="13.5" y="9" width="9" height="1.8" rx=".8"/><rect class="br" x="14" y="22" width="2.6" height="6" rx=".5"/><rect class="br" x="18.6" y="19" width="2.6" height="9" rx=".5"/><rect class="br" x="23.2" y="16" width="2.6" height="12" rx=".5"/></g>'
    + '</svg></span>';
  function artsHtml(s, t) {
    var main = DEMO.arts[t.arts.main], n = { struct: 0, mol: 0, surf: 0, fig: 0, table: 0, web: 0, code: 0 }, U = { struct: '个结构', mol: '个分子', surf: '个曲面', fig: '张图', table: '张表', web: '个网页', code: '份代码' };
    t.outs.forEach(function (o) { var k = DEMO.arts[o].type; if (n[k] !== undefined) n[k]++; });
    var parts = ['struct', 'mol', 'surf', 'fig', 'table', 'web', 'code'].filter(function (k) { return n[k]; }).map(function (k) { return n[k] + ' ' + U[k]; });
    /* 这一轮没有确定的主产物（例如只产出了几种同等重要的文件）：整张卡片就是「查看全部产物」的入口，不再分上下两部分 */
    if (!main) {
      var total = t.outs.length;
      return '<div class="art-box is-all"><button type="button" class="art" data-a="open-kind" data-id="art" data-tabbar="1" data-list="1" aria-label="查看本次产出的全部 ' + total + ' 个文件">' + ALL_THUMB
        + '<span class="art-m"><b>本次产出 ' + total + ' 个文件</b><small>' + (parts.length ? parts.join(' · ') : '报告、图表、数据与代码') + '</small></span>'
        + '<span class="art-all-t">查看全部</span><span class="art-go is-on" aria-hidden="true">' + ic('tChev') + '</span></button></div>';
    }
    return '<div class="art-box"><button type="button" class="art" data-a="panel" data-id="' + t.arts.main + '">' + (main.type === 'struct' ? MOL_THUMB : ART_THUMB) + '<span class="art-m"><b>' + esc(main.name) + '<em>v' + artVer(s, t) + '</em></b><small>' + (/\.(\w+)$/.test(main.name) ? main.name.match(/\.(\w+)$/)[1].toUpperCase() + ' · ' : '') + esc(main.meta) + '</small></span>' + '<span class="art-go" aria-hidden="true">' + ic('tChev') + '</span></button>'
      + (parts.length ? '<button type="button" class="art-more" data-a="open-kind" data-id="art" data-tabbar="1" data-list="1"><span>' + parts.join(' · ') + '</span><span class="art-all">查看全部' + chev(false) + '</span></button>' : '') + '</div>';
  }
  /* 回答身份：Logo + 这一轮实际使用的模型。按轮次记录，切换模型不影响历史回答 */
  /* 「默认」按任务自动选择，演示里落到书生-S2；其他模型直接显示名称（旧对话里的「深度推理 / 快速」也保留映射） */
  var MODEL_NAME = { '默认': '书生-S2', '深度推理': '书生-S2 · 深度推理', '快速': '书生-S2 · 快速' };
  function asHead(s, t) {
    var sum = '', hist = s.ui.hist || {};
    /* 运行中点开过历史的，完成后过程继续展开 */
    if (t.procDone && hist[t.id] && s.ui.proc[t.id] === undefined) s.ui.proc[t.id] = true;
    /* 运行中：与完成后的「已完成 · 用时」同一个位置、同一种写法。用「轮」而不用「步」：
       一轮 = 一句说明 + 一个步骤块，步骤块右侧的「N 步」指的是工具调用次数，两者不能混用 */
    var f = !t.procDone ? histFold(t) : null;
    /* 从第 1 轮开始就显示当前是第几轮；还没有可展开的历史时只是一行文字，没有箭头 */
    if (!t.procDone && t.status === 'running') {
      var n = t.items.filter(function (x) { return x.type === 'step' && !x.live; }).length, live = t.items.some(function (x) { return x.type === 'step' && x.live; });
      var round = f ? f.steps + 1 : n + (live || !n ? 1 : 0) || 1;
      sum = f ? '<button type="button" class="ln ln-sum" data-a="hist" data-id="' + t.id + '" aria-expanded="' + !!hist[t.id] + '" aria-label="运行中，第 ' + round + ' 轮，' + (hist[t.id] ? '收起' : '展开') + '之前的 ' + f.steps + ' 轮"><span class="sum-t is-run">运行中 · 第 ' + round + ' 轮</span>' + chev(hist[t.id]) + '</button>'
        : '<span class="ln ln-sum is-static"><span class="sum-t is-run">运行中 · 第 ' + round + ' 轮</span></span>';
    }
    if (t.procDone && t.items.length) {
      var dur = (t.simEnd === null ? s.m.sim : t.simEnd) - t.simStart, verb = t.status === 'stopped' ? '已停止' : '已完成', pieces = [fmt(dur)];
      sum = '<button type="button" class="ln ln-sum" data-a="proc" data-id="' + t.id + '" aria-expanded="' + !!s.ui.proc[t.id] + '" aria-label="' + verb + ' ' + pieces.join('，') + '，展开过程"><span class="sum-t">' + verb + ' · ' + pieces.join(' · ') + '</span>'
        + chev(s.ui.proc[t.id]) + '</button>';
    }
    return '<div class="as-h"><span class="as-logo">' + (window.LOGO_TILT || '书生·端砚') + '</span><span class="as-model" title="这一轮使用的模型">' + esc(MODEL_NAME[t.model] || t.model) + '</span>' + sum + '</div>';
  }
  /* 回复末尾的操作：复制、重新生成 | 赞、踩 | 收藏 */
  function actBtn(a, id, icon, label, on) { return '<button type="button" class="act-b' + (on ? ' on' : '') + '" data-a="' + a + '" data-id="' + id + '" title="' + label + '" aria-label="' + label + '"' + (on === undefined ? '' : ' aria-pressed="' + !!on + '"') + '>' + ic(icon) + '</button>'; }
  /* 回答的生成时间：实时对话在首次完成时记录，演示对话用固定时间 */
  var SEED_AT = new Date(2026, 10, 8, 16, 42).getTime();
  function turnAt(s, t) {
    if (s.seed) return SEED_AT;
    if (!s.times[t.id]) { s.times[t.id] = Date.now(); save(); }
    return s.times[t.id];
  }
  /* 产物的生成时间：取产出它的那一步结束的时刻（按本轮完成时间回推）；报告等没有对应步骤的，用本轮完成时间 */
  function artAt(s, id) {
    var hit = null;
    s.m.turns.forEach(function (t) { if (t.outs.indexOf(id) < 0 && !(t.arts && t.arts.main === id)) return;
      var x = null; Object.keys(t.toolMap).forEach(function (k) { var y = t.toolMap[k]; if (y.simEnd != null && [].concat(y.t.out || []).indexOf(id) >= 0) x = y; });
      hit = { t: t, x: x }; });
    if (!hit) return null;
    var t = hit.t, done = t.simEnd !== null && t.status !== 'running';
    var end = done ? turnAt(s, t) : Date.now(), endSim = done ? t.simEnd : s.m.sim;
    return hit.x ? end - Math.max(0, endSim - hit.x.simEnd) * 1000 : end;
  }
  function fmtFull(ms) { var d = new Date(ms), p = function (x) { return (x < 10 ? '0' : '') + x; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds()); }
  /* 气泡下的发送时间：今天只显示时刻，今年显示「11月9日 22:23」，更早加年份 */
  function fmtShort(ms) {
    var d = new Date(ms), n = new Date(), p = function (x) { return (x < 10 ? '0' : '') + x; }, hm = p(d.getHours()) + ':' + p(d.getMinutes());
    if (d.toDateString() === n.toDateString()) return hm;
    return (d.getFullYear() === n.getFullYear() ? '' : d.getFullYear() + '年') + (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + hm;
  }
  /* 标记哪些提问超过 6 行：只有这些才显示渐隐和展开按钮 */
  function markClamp() {
    [].forEach.call($('chat-list').querySelectorAll('.ub'), function (u) {
      var x = u.querySelector('.ub-x'); if (!x) return;
      var lim = parseFloat(getComputedStyle(x).lineHeight) * 6;
      u.classList.toggle('has-more', x.scrollHeight > lim + 2);
    });
  }
  function fmtAt(ms) {
    var d = new Date(ms), p = function (n) { return (n < 10 ? '0' : '') + n; };
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }
  /* ---------- 推荐工具：本轮因缺少工具只给了简短回答时，在操作栏下面推荐 1–3 个能完成任务的工具 ----------
     一行卡片：图标、名称、类型 · 领域、一句话介绍、安装按钮；点卡片本身看详情（插件抽屉）。装过任何一个后，下面出现「重新生成」的提示 */
  function recKey(r) { return r.kind === 'scp' ? 'c:' + r.id : r.kind === 'agent' ? 'a:' + r.id : String(r.id); }
  function recInfo(r) {
    if (r.kind === 'skill') { var k = M.SK.filter(function (x) { return x.id === +r.id; })[0]; return k && { ico: '<span class="ico ' + M.CLR[M.suiteOf(k)] + '">' + ic(M.ICO[M.sub(k)] || 'spark') + '</span>', name: k.zh, kind: '技能 · ' + M.sub(k), intro: M.intro(k) }; }
    if (r.kind === 'scp') { var q = M.scpById[String(r.id)]; return q && { ico: '<span class="mono sm ' + (M.DOM_CLR[q.domain] || 'c2') + '">' + esc(M.mono(q.title)) + '</span>', name: q.title, kind: '连接器 · ' + q.domain, intro: M.SI[q.id] || q.domain }; }
    var g = M.AG.filter(function (x) { return x.id === r.id; })[0]; return g && { ico: '<span class="avatar2 ' + M.CLR[g.suite] + '">' + ic(g.ic) + '</span>', name: g.name, kind: '智能体 · ' + M.SUITE_N[g.suite], intro: g.desc };
  }
  function recHtml(s, t) {
    var added = M.added(), list = t.recs.slice(0, 3).map(function (r) { return { r: r, x: recInfo(r), on: !!added[recKey(r)] }; }).filter(function (o) { return o.x; });
    if (!list.length) return '';
    var n = list.filter(function (o) { return o.on; }).length;
    return '<div class="rec" role="group" aria-label="推荐安装的工具"><div class="rec-h"><span>' + ic('spark') + '推荐安装并使用以下工具完成这个任务</span></div>'
      + '<div class="rec-row">' + list.map(function (o) {
        return '<div class="rec-c' + (o.on ? ' is-on' : '') + '"><button type="button" class="rec-main" data-a="rec-open" data-id="' + esc(o.r.kind + ':' + o.r.id) + '" title="查看详情">' + o.x.ico
          + '<span class="rec-t"><b>' + esc(o.x.name) + '</b><small>' + esc(o.x.kind) + '</small></span></button>'
          + '<p>' + esc(o.x.intro) + '</p>'
          + '<button type="button" class="rec-add" data-a="rec-add" data-id="' + esc(recKey(o.r)) + '" aria-pressed="' + o.on + '">' + ic(o.on ? 'check' : 'plusS') + (o.on ? '已安装' : '安装') + '</button></div>';
      }).join('') + '</div>'
      + (n ? '<div class="rec-f">' + ic('check') + '已安装 ' + n + ' 个工具，<button type="button" class="lk" data-a="act-regen" data-id="' + t.id + '">重新生成</button>后会用它们重新回答。</div>' : '')
      + '</div>';
  }
  /* 提问附带的上传文件：显示在气泡上方，右对齐，与输入框里的文件卡同一样式（去掉移除按钮） */
  function upHtml(att) {
    var ups = (att || []).filter(function (a) { return a.kind === 'upload'; }); if (!ups.length) return '';
    return '<div class="ub-files">' + ups.map(function (a) { return '<span class="fcard is-sent" title="' + esc(a.name) + ' · ' + S.fileSize(a.size || 0) + '">' + S.fileIcon(a.ext) + '<span class="f-n"><b>' + esc(a.name) + '</b></span></span>'; }).join('') + '</div>';
  }
  /* 墨点余额提示的三种状态：low 余额不足 → wait 提额审批中 → ok 已通过（下一次提问后消失） */
  var QUOTA_MS = 15000;   /* 原型：提交后约 15 秒模拟审批通过；真实为人工审批，约 1 个工作日 */
  function quotaHtml(s) {
    var q = s.quota;
    if (q === 'ok') return '<div class="quota is-ok" role="status">' + ic('check') + '<span class="q-t">提额申请已通过，可以继续对话</span><span class="q-m">当前余额 2,000.0 墨点</span></div>';
    return '<div class="quota' + (q === 'wait' ? ' is-wait' : '') + '" role="status">' + ic('inkDrop') + '<span class="q-t">墨点余额不足，请申请后继续对话</span>'
      + (q === 'wait' ? '<span class="q-m">额度审批中，预计需 1 个工作日</span><button type="button" class="q-link" data-a="quota-view" data-id="' + s.id + '">查看</button>'
        : '<button type="button" class="q-btn" data-a="quota-apply" data-id="' + s.id + '">申请提额</button>') + '</div>';
  }
  function quotaWatch(s) {
    if (s.quota !== 'wait') return;
    setTimeout(function () { if (s.quota !== 'wait') return; s.quota = 'ok'; save(); draw(s); M.toast('提额申请已通过，可以继续对话'); }, Math.max(0, (s.quotaAt || 0) + QUOTA_MS - Date.now()));
  }
  function actHtml(s, t, past) {
    var f = s.fb[t.id] || {}, at = fmtAt(turnAt(s, t));
    /* past：较早的回答，操作栏平时隐藏、悬停在这一轮回答上时出现，且没有「重新生成」 */
    return '<div class="act-bar' + (past ? ' is-past' : '') + '" role="group" aria-label="回复操作">' + actBtn('act-copy', t.id, 'copy', '复制回答') + (past ? '' : actBtn('act-regen', t.id, 'tReplay', '重新生成')) + '<i></i>'
      + actBtn('act-up', t.id, 'tThumbUp', '有帮助', f.rate === 'up') + actBtn('act-down', t.id, 'tThumbDown', '没有帮助', f.rate === 'down') + '<time class="act-at" datetime="' + at.replace(' ', 'T') + '">' + at + '</time></div>';
  }
  /* 复制的是当前结论：按修订状态取值，不带引用角标和内嵌图表 */
  function answerText(s, t) {
    var box = document.createElement('div'); box.innerHTML = t.answer;
    [].forEach.call(box.querySelectorAll('.rev'), function (r) { var rej = revState(s, r.dataset.rev) === 'rejected', drop = r.querySelector(rej ? 'ins' : 'del'); if (drop) drop.remove(); });
    [].forEach.call(box.querySelectorAll('.cite,[data-embed]'), function (n) { n.remove(); });
    return [].map.call(box.querySelectorAll('h3,p,li,tr,pre'), function (n) {
      if (n.tagName === 'LI') return '- ' + n.textContent;
      if (n.tagName === 'TR') return [].map.call(n.children, function (c) { return c.textContent; }).join('\t');
      return n.textContent;
    }).join('\n\n') || box.textContent;
  }
  /* ---------- 运行中的过程折叠 ----------
     一轮 = 一句说明 + 一个步骤块。当前这一轮从最后一句说明开始；如果这一轮的步骤块已经结束、后面也没有进行中的内容，
     说明它也做完了，当前从它之后开始（通常是「思考下一步」）。之前的内容收起，只要完成了一轮就开始折叠。
     待处理的确认卡始终留在外面。 */
  function histFold(t) {
    var it = t.items, start = -1, i;
    for (i = it.length - 1; i >= 0; i--) if (it[i].type === 'say') { start = i; break; }
    if (start < 0) return null;
    var st = -1; for (i = start + 1; i < it.length; i++) if (it[i].type === 'step') { st = i; break; }
    if (st >= 0 && !it[st].live) {
      var busy = it.slice(st + 1).some(function (x) { return x.live || (x.type === 'confirm' && !x.ans) || x.type === 'say'; });
      if (!busy) start = st + 1;
    }
    var hist = it.slice(0, start), steps = hist.filter(function (x) { return x.type === 'step'; });
    if (!steps.length) return null;
    var outs = {}, notes = 0;
    steps.forEach(function (x) {
      if (x.note) notes++;
      x.items.forEach(function (c) { if (c.type === 'tool') [].concat(c.t.out || []).forEach(function (o) { outs[o] = 1; }); });
    });
    hist.forEach(function (x) { if (x.type === 'gate' && (x.findings || []).length) notes += x.findings.length; });
    return { start: start, steps: steps.length, outs: Object.keys(outs).length, notes: notes };
  }
  function blocks(s) {
    var out = [];
    s.m.turns.forEach(function (t, ti) {
      /* 提问气泡：超过 6 行默认折起（底部模糊渐隐），悬停时右下角出现展开按钮，气泡下方出现发送时间和复制 */
      var uo = !!(s.ui.uexp && s.ui.uexp[t.id]);
      out.push({ id: t.id + '-u', cls: 'cb-u', html: '<div class="ub-col">' + upHtml(t.att) + '<div class="ub' + (uo ? ' is-open' : '') + '">' + (t.att.some(function (a) { return a.kind !== 'upload'; }) ? '<div class="ub-att">' + t.att.map(function (a, ai) { if (a.kind === 'upload') return ''; var hc = a.kind === 'skill' || a.kind === 'scp' || a.kind === 'agent', fa = a.kind === 'file' && artByFile(a.id || a.name); return '<span class="tag' + (a.kind === 'scp' ? ' scp' : a.kind === 'agent' ? ' agent' : a.kind === 'file' ? ' file' : '') + (fa ? ' is-art' : '') + '"' + (hc ? ' data-cap="' + ti + ':' + ai + '" tabindex="0"' : fa ? ' data-art="' + fa + '" data-art-open="' + fa + '" role="button" tabindex="0" title="查看文件"' : '') + '>' + esc(a.name) + '</span>'; }).join('') + '</div>' : '') + '<div class="ub-x">' + esc(t.user) + '</div>'
        + '<button type="button" class="ub-more" data-a="u-exp" data-id="' + t.id + '" aria-expanded="' + uo + '" aria-label="' + (uo ? '收起问题' : '展开完整问题') + '" data-tip="' + (uo ? '收起' : '展开完整问题') + '">' + ic('caret') + '</button></div>'
        + '<div class="ub-meta"><time>' + fmtShort(turnAt(s, t)) + '</time><button type="button" class="ub-copy" data-a="u-copy" data-id="' + t.id + '" aria-label="复制问题" data-tip="复制">' + ic('copy') + '</button></div></div>' });
      var from = out.length;
      out.push({ id: t.id + '-h', html: asHead(s, t) });
      /* 快速问答没有工具过程：回答出现前，用书生 loading 代替实时思考窗口 */
      var quick = s.mode === 'quick', waiting = quick && t.status === 'running' && !t.answer;
      if (waiting) out.push({ id: t.id + '-ql', html: quickLoader() });
      var showItems = !t.procDone || s.ui.proc[t.id];
      /* 运行中只展开当前这一轮，之前已完成的轮次收起，由回答标题右侧的「已完成 N 步」展开（见 histFold）；整轮结束后同一位置变成「已完成 用时」 */
      var fold = showItems && !t.procDone ? histFold(t) : null, histOpen = !!(s.ui.hist && s.ui.hist[t.id]);
      if (showItems) t.items.forEach(function (x, i) {
        var id = t.id + '-' + i;
        if (quick && x.type === 'think' && x.live) return;
        if (fold && !histOpen && i < fold.start && !(x.type === 'confirm' && !x.ans)) return;
        out.push({ id: id, html: x.type === 'step' ? stepHtml(s, x) : childHtml(s, x) });
      });
      if (t.answer) out.push({ id: t.id + '-a', cls: 'cb-a', html: '<div class="ans ' + (t.review ? 'view-' + s.ui.view : 'is-draft') + '">' + embedHtml(citeHtml(t.review ? revHtml(t.answer, s) : t.answer, s)) + (t.answering ? '<span class="ans-c"></span>' : '') + '</div>' });
      if (t.arts) out.push({ id: t.id + '-arts', html: artsHtml(s, t) });
      if (t.finalGate) out.push({ id: t.id + '-fg', html: gateHtml(s, t.finalGate) });
      if (t.review && !s.signed && t.review.r.followText) { var fs = revStats(s, t); if (fs.rejected.length && !fs.pending.length) out.push({ id: t.id + '-fw', html: followHtml(s, t) }); }
      /* 调用过工具、但没有经过评审的回答，提醒对照来源核查；纯文字回答不加说明 */
      if (t.status === 'done' && t.answer && !t.review && t.calls) out.push({ id: t.id + '-n', html: '<p class="ans-n">回答和产物未经独立评审，数值请对照来源核查</p>' });
      if (t.status === 'stopped') out.push({ id: t.id + '-st', html: '<p class="ans-n">任务已停止，已完成的步骤仍保留在过程记录中。可以继续输入新的要求。</p>' });
      /* 回复操作栏：最后一轮成功完成的回答后面常显；更早的成功回答只在悬停这一轮回答时出现，且不带「重新生成」 */
      if (t.answer && !t.answering && t.status === 'done') out.push({ id: t.id + '-act', html: actHtml(s, t, ti !== s.m.turns.length - 1) });
      /* 墨点余额不足：不打断正在跑的任务，等最后一轮完整跑完、操作栏出来之后再提示 */
      if (s.quota && t.status === 'done' && ti === s.m.turns.length - 1) out.push({ id: t.id + '-q', html: quotaHtml(s) });
      /* 推荐工具只跟在最新一轮回答后面；用户继续追问后就不再显示 */
      if (t.recs && t.status === 'done' && ti === s.m.turns.length - 1) out.push({ id: t.id + '-rec', cls: 'cb-rec', html: recHtml(s, t) });
      for (var k = from; k < out.length; k++) out[k].turn = t.id;   /* 标出属于这一轮回答的各块，悬停时据此显示操作栏 */
    });
    return out;
  }
  function patch(box, list) {
    var prev = box._m || {}, next = {}, ref = box.firstChild;
    list.forEach(function (b) {
      var rec = prev[b.id];
      if (!rec) { var el = document.createElement('div'); el.className = 'cb' + (b.cls ? ' ' + b.cls : ''); el.innerHTML = b.html; rec = { el: el, html: b.html }; }
      else if (rec.html !== b.html) { rec.el.innerHTML = b.html; rec.html = b.html; }
      if (b.turn) rec.el.setAttribute('data-turn', b.turn); else rec.el.removeAttribute('data-turn');
      next[b.id] = rec;
      if (rec.el === ref) ref = ref.nextSibling; else box.insertBefore(rec.el, ref);
    });
    Object.keys(prev).forEach(function (k) { if (!next[k]) prev[k].el.remove(); });
    box._m = next;
  }
  /* 悬停在较早一轮的回答区域（回答头、过程、正文、产物、操作栏）时，显示这一轮的操作栏 */
  var hovTurn = null;
  function hoverTurn(e) {
    var list = $('chat-list'), c = e.target.closest && e.target.closest('#chat-list > .cb[data-turn]'), id = c ? c.getAttribute('data-turn') : null;
    if (id === hovTurn) return;
    [].forEach.call(list.querySelectorAll('.cb.turn-hov'), function (x) { x.classList.remove('turn-hov'); });
    hovTurn = id;
    if (id) [].forEach.call(list.querySelectorAll('.cb[data-turn="' + id + '"]'), function (x) { if (x.querySelector('.act-bar.is-past')) x.classList.add('turn-hov'); });
  }
  document.addEventListener('mouseover', hoverTurn);
  function scrollThink() { [].forEach.call($('chat-list').querySelectorAll('.th-b[data-live-th]'), function (b) { b.scrollTop = b.scrollHeight; }); }
  function toEnd() { if (follow) { var st = $('chat-stream'); st.scrollTop = st.scrollHeight; } }
  function liveThink(s, e) {
    if (s.id !== cur) return;
    var b = document.querySelector('[data-live-th="' + e.id + '"]');
    if (!b) { draw(s); return; }
    b.textContent += e.s; b.scrollTop = b.scrollHeight; toEnd(); drawTray(s);
  }
  function draw(s) {
    if (s.id !== cur) return;
    patch($('chat-list'), blocks(s)); markClamp(); scrollThink(); drawTray(s); drawPanel(s); drawTop(s); toEnd(); drawLinks();
  }
  /* 连线：修订 → 批注卡。只在「带标记」视图、右栏显示修订时绘制待处理项 */
  function drawLinks() {
    var svg = $('chat-links'), s = cur && sessions[cur], html = '';
    if (s && s.ui.panel && s.ui.panel.kind === 'review' && s.ui.view === 'markup' && window.innerWidth >= 1100) {
      var box = $('chatview').getBoundingClientRect(), sb = $('chat-stream').getBoundingClientRect(), pb = document.querySelector('#chat-panel .cp-b'), pr = pb && pb.getBoundingClientRect();
      [].forEach.call($('chat-list').querySelectorAll('.ans .rev.is-pending'), function (sp) {
        var card = pb && pb.querySelector('.fd[data-rev="' + sp.dataset.rev + '"]'); if (!card) return;
        var rs = sp.getClientRects(), r = rs[rs.length - 1], c = card.getBoundingClientRect();
        if (!r || r.bottom < sb.top || r.top > sb.bottom || c.top + 16 < pr.top || c.top + 16 > pr.bottom) return;
        var y = r.bottom - box.top + 1;
        html += '<polyline points="' + (r.right - box.left) + ',' + y + ' ' + (sb.right - box.left - 6) + ',' + y + ' ' + (c.left - box.left) + ',' + (c.top - box.top + 16) + '" fill="none" stroke="var(--bad)" stroke-width="1" stroke-dasharray="3 2"/>';
      });
    }
    svg.innerHTML = html;
  }
  /* 标题栏「更多」：悬停或聚焦展开，菜单行与账户菜单同款（图标 + 文字）；删除放在分隔线下方，需要再点一次确认 */
  function taskMenu(s) {
    function it(a, icn, label, cls) { return '<button type="button" class="me-i' + (cls ? ' ' + cls : '') + '" role="menuitem" data-a="' + a + '" data-id="' + s.id + '">' + ic(icn) + '<span>' + label + '</span></button>'; }
    return '<span class="ct-more"><button type="button" class="ct-i" aria-label="更多操作" aria-haspopup="menu" title="更多">' + ic('tMore') + '</button>'
      + '<span class="ct-menu" role="menu" aria-label="任务操作"><span class="ct-menu-in">'
      + it('task-unread', 'mail', '标记为未读') + it('task-rename', 'pen', '重命名') + it('task-feedback', 'flag', '意见反馈') + it('task-copyid', 'copy', '复制任务 ID')
      + '<i class="me-div"></i>' + it('task-del', 'trash', '删除任务', 'is-out')
      + '</span></span></span>';
  }
  function renameTask(s) {
    var h = document.querySelector('#chat-top .ct-t'); if (!h) return;
    var inp = document.createElement('input'); inp.className = 'ct-rename'; inp.value = s.title; inp.setAttribute('aria-label', '任务名称');
    h.replaceWith(inp); inp.focus(); inp.select();
    var done = false;
    function finish(ok) { if (done) return; done = true; var v = inp.value.trim(); if (ok && v && v !== s.title) { s.title = v; save(); S.refreshRecent(); M.toast('已重命名'); } $('chat-top')._h = ''; drawTop(s); }
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') finish(true); if (e.key === 'Escape') { e.stopPropagation(); finish(false); } });
    inp.addEventListener('blur', function () { finish(true); });
  }
  function deleteTask(id) {
    delete sessions[id]; order = order.filter(function (x) { return x !== id; }); save(); S.refreshRecent();
    location.hash = '#new';
  }
  function drawTop(s) {
    var STATE = s.state === 'running' && s.m.reviewing ? ['评审中', ''] : { running: ['运行中', ''], confirm: ['等你确认', 'warn'], done: ['已完成', ''], stopped: ['已停止', ''], accept: ['已完成', ''], accepted: ['已验收', ''] }[s.state];
    var wsOn = !!s.ui.panel;
    /* 修订的入口和「原始 / 带标记 / 修订后」放在每轮回答下方的评审行里，标题栏只留全局操作 */
    /* 标题前的文件夹图标：悬停或聚焦时显示这条对话所属的项目 */
    var proj = s.proj ? '项目：' + s.proj : '未归入项目 · 产物保存在默认位置';
    var html = '<span class="ct-proj' + (s.proj ? '' : ' is-none') + '" tabindex="0" role="img" aria-label="' + esc(proj) + '" data-tip="' + esc(proj) + '">' + ic('folder') + '</span>'
      + '<h1 class="ct-t" style="min-width:' + Math.min(String(s.title).length, 7) + 'em" title="' + esc(s.title) + '">' + esc(s.title) + '</h1>' + tg(STATE[0], STATE[1]) + '<span class="ct-mode">' + (s.mode === 'quick' ? '快速问答' : '研究任务') + '</span>'
      + '<span class="sp"></span>'
      + taskMenu(s)
      + (wsOn ? '' : '<button type="button" class="ct-i ct-ws" data-a="ws-toggle" title="打开工作空间" aria-label="打开工作空间">' + ic('tSide') + '</button>');
    var top = $('chat-top'); if (top._h !== html) { top.innerHTML = html; top._h = html; }
  }
  function simNow(s) {
    var next = s.events[s.cursor], x = s.m.sim;
    if (s.state === 'running' && next && next.sim && s.lastWait) x += Math.min(1, (Date.now() - s.lastAt) * s.speed / s.lastWait) * next.sim;
    return x;
  }
  function drawTray(s) {
    if (s.id !== cur) return;
    var tray = $('chat-tray'), t = turnOf(s), active = s.state === 'running' || s.state === 'confirm', queued = 0;
    for (var i = s.cursor; i < s.events.length; i++) if (s.events[i].type === 'turn_start') queued++;
    if (!active || !t || s.mode === 'quick' || (!s.m.now && !t.running.length)) { tray.hidden = true; tray.innerHTML = ''; tray._h = ''; return; }
    var run = t.running, label = run.length > 1 ? run.length + ' 项同时进行' : (s.m.now || '处理中');
    var doneGates = t.gateList.filter(function (g) { return !g.live; }).map(function (g) { return esc(g.r.short); });
    var rv = s.m.reviewing ? '<span class="tr-r on">' + SPIN + '评审中</span>' : doneGates.length ? '<span class="tr-r"><span class="si">' + RV + '</span>已评审 · ' + doneGates.join('、') + '</span>' : '';
    var head = (s.state === 'confirm' ? '<span class="si warn">' + ic('tShield') + '</span>' : s.m.reviewing ? '<span class="si tr-sh">' + RV + '</span>' : SPIN) + '<span class="tr-x">' + esc(label) + '</span>'
      + (queued ? '<span class="tr-q">已排队 ' + queued + ' 条</span>' : '')
      + '<span class="sp"></span>' + rv + '<span class="tr-m"><span data-clock>' + clock(simNow(s)) + '</span></span>';
    var pop = run.length > 1 ? '<div class="tr-pop">' + run.map(function (r) { return '<div><span>' + esc(r.t.name) + '</span><em>' + esc(r.t.param || '') + '</em></div>'; }).join('') + '</div>' : '';
    var html = head + pop;
    if (tray._h !== html) { tray.innerHTML = html; tray._h = html; }
    tray.hidden = false;
  }
  /* 产物排序：报告、图、表、代码；同类按编号 */
  function artRank(id) { var a = DEMO.arts[id], n = parseInt((a.short.match(/\d+/) || [0])[0], 10); return { doc: 0, struct: 50, mol: 60, surf: 70, web: 290, fig: 100, table: 200, code: 300 }[a.type] + n; }
  function sortArts(ids) { return ids.slice().sort(function (x, y) { return artRank(x) - artRank(y); }); }
  function outsOf(s) { var o = []; s.m.turns.forEach(function (t) { t.outs.forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); }); }); return sortArts(o); }
  function turnOfOut(s, id) { var f = null; s.m.turns.forEach(function (t) { if (t.outs.indexOf(id) >= 0) f = t; }); return f; }
  function balloon(s, f, t) {
    var v = revState(s, f.id), who = '<span class="who"><span class="si">' + RV + '</span>评审专家</span>';
    return '<article class="fd is-' + v + '" data-rev="' + f.id + '"><header>' + who + tg(SEV[f.sev][0], SEV[f.sev][1]) + '<time>' + esc(t.review.r.time || '') + '</time>'
      + (v === 'pending' ? '<span class="acts"><button type="button" class="ok" data-a="rev-accept" data-id="' + f.id + '" title="接受修订" aria-label="接受修订">' + ic('tCheck') + '</button><button type="button" class="no" data-a="rev-reject" data-id="' + f.id + '" title="拒绝修订" aria-label="拒绝修订">' + ic('close') + '</button></span>' : '') + '</header>'
      + '<div class="fd-b"><div class="op">' + f.op + '</div>'
      + (v === 'accepted' ? '' : '<p>' + esc(f.why) + '</p>')
      + (v === 'accepted' ? '' : '<button type="button" class="fd-ev xref" data-art="' + f.art + '">' + ic('link') + '依据 ' + esc(DEMO.arts[f.art].name) + '</button>') + '</div>'
      + (v === 'pending' ? '' : '<div class="fd-done">' + esc(f.done) + ' <button type="button" class="lk" data-a="rev-undo" data-id="' + f.id + '">撤销</button></div>') + '</article>';
  }
  function reviewPanel(s, t) {
    var g = t.review, st = revStats(s, t), fmts = st.pending.filter(function (f) { return f.sev === 'fmt'; });
    var h = g.findings.length ? g.findings.map(function (f) { return balloon(s, f, t); }).join('') : '<p class="rp-empty">交付前检查在范围内未发现问题。这不代表结论一定正确，请结合下面的范围判断。</p>';
    if (g.findings.length) h += '<div class="rail-rule"><span class="si">' + ic('info') + '</span><span>结论级修订需逐条确认；「批量接受」仅对格式类修订开放。</span></div><button type="button" class="b2 rail-batch" data-a="rev-batch">批量接受（' + fmts.length + ' 条格式类）</button>';
    var gates = t.gateList.map(function (x) { return esc(x.r.short) + (x.live ? ' …' : ' ✓'); }).join(' ');
    var rows = '<dt>证据</dt><dd>' + g.r.claims + ' / ' + g.r.claims + ' 条论断已绑定</dd><dt>检查</dt><dd>' + gates + '</dd>'
      + (g.r.gaps || []).map(function (x) { return '<dt>缺口</dt><dd><button type="button" class="lk" data-a="jump" data-id="' + x.tool + '">' + esc(x.text) + '</button></dd>'; }).join('')
      + '<dt>版本</dt><dd>证据链 v' + st.version + '</dd>';
    /* 验收是可选的：不拦截未处理的修订，也可以撤销 */
    var left = st.pending.length ? st.pending.length + ' 条修订未处理' : '';
    var sign = '<div class="rp-sign">' + (s.signed
      ? '<span>已验收' + (left ? '，' + left : '') + '</span><button type="button" class="lk" data-a="unsign">撤销</button>'
      : '<button type="button" class="lk" data-a="sign">标记为已验收</button>' + (left ? '<span>' + left + '</span>' : '')) + '</div>';
    return h + '<div class="rp-rec">' + scopeHtml(g.r) + '<dl class="scope">' + rows + '</dl>' + sign + '</div>';
  }
  function evPanel(s) {
    var map = refMap(s), ids = Object.keys(map).sort(function (a, b) { return map[a] - map[b]; }), res = outsOf(s).filter(function (o) { return DEMO.arts[o].type === 'fig' || DEMO.arts[o].type === 'table'; });
    return (ids.length ? '<h3 class="ev-sec first">参考文献</h3><ol class="ref-list">' + ids.map(function (ev) { var r = DEMO.refs[ev]; return '<li class="ev-r" data-evr="' + ev + '"><span class="rc-n">[' + map[ev] + ']</span><div>' + gbt(r) + '<span class="ev-f">' + tg(r.type, r.type === '预印本' ? 'warn' : '') + (r.tool ? '<button type="button" class="lk" data-a="jump" data-id="' + r.tool + '">查看对应步骤</button>' : '') + '</span></div></li>'; }).join('') + '</ol>' : '<p class="rp-empty">还没有引用文献。</p>')
      + (res.length ? '<h3 class="ev-sec">本研究结果</h3>' + res.map(function (o) { var a = DEMO.arts[o]; return '<button type="button" class="src-r xref" data-art="' + o + '">' + ic(a.ic) + '<span class="tl-n">' + esc(a.name) + '</span><span class="tl-p">' + esc(a.meta) + '</span></button>'; }).join('') : '');
  }
  function docRefs(s, a) {
    var map = {}, list = [], full = refMap(s);
    (a.body.match(/data-ev="R\d+"/g) || []).forEach(function (m) { var ev = m.slice(9, -1); if (!map[ev]) { map[ev] = 1; list.push(ev); } });
    if (!list.length) return '';
    list.sort(function (x, y) { return full[x] - full[y]; });
    return '<article class="paper"><h2>参考文献</h2><ol class="doc-refs">' + list.map(function (ev) { return '<li data-n="[' + full[ev] + ']"><a class="doc-ref" data-ev="' + ev + '" role="button" tabindex="0">' + gbt(DEMO.refs[ev]) + '</a></li>'; }).join('') + '</ol></article>';
  }
  /* ---------- 工作空间：右栏的「文件」页 ----------
     没有文件时是开始页；有文件时是按类型归档的目录树；点开的文件各占一个标签，可以来回切换和关闭。
     正文里的图表角标、产物卡、修订依据都从这里打开预览。预览按文件类型区分：报告 / 图 / 表 / 代码 / 其他。 */
  var WS_DIR = [['doc', '报告'], ['struct', '结构'], ['mol', '分子'], ['surf', '曲面'], ['fig', '图表'], ['table', '数据表'], ['code', '代码']], WS_EXT = { fig: '.svg', table: '.csv' };
  function wsOf(s) { return s.ui.ws || (s.ui.ws = { tabs: [], closed: {}, zoom: {}, cur: null }); }
  /* 提问里引用的文件若是本项目的产物，按文件名找回产物，供点击打开和悬停预览 */
  function artByFile(name) { var hit = null; Object.keys(DEMO.arts).forEach(function (k) { if (!hit && fileName(DEMO.arts[k]) === name) hit = k; }); return hit; }
  function fileName(a) { return /\.\w+$/.test(a.name) ? a.name : a.name + (WS_EXT[a.type] || ''); }
  function dirName(a) { var ty = a.type === 'web' ? 'code' : a.type, d = WS_DIR.filter(function (g) { return g[0] === ty; })[0]; return d ? d[1] : '其他'; }
  /* 抽屉只有一排标签，所有标签都能关；「+」新开一个「开始」标签，在开始页选择后原地换成对应内容。
     标签 key：'start' 开始 / 'files' 项目空间 / 'term' 终端 / 'review' 修订 / 'ev' 来源 / 其余为产物 id。关掉最后一个标签时收起抽屉 */
  var LOGO = '<svg class="logo-i" viewBox="1.2 1.15 18 18" aria-hidden="true"><path d="M11.2791 4.05704C11.4929 4.05039 12.0281 4.09952 12.2615 4.1254C13.8667 4.30347 15.5617 5.02586 16.6033 6.29337C17.4755 7.35496 17.7633 8.62463 17.7097 9.97599C17.6953 10.3366 17.6122 10.7171 17.5759 11.0678C17.615 11.0978 17.8561 11.114 17.9246 11.1352C18.4635 11.3037 18.7632 11.7511 18.9099 12.2807C19.0837 12.885 19.0078 13.5342 18.7 14.0824C18.4032 14.6039 18.0398 14.7687 17.4861 14.9203C17.3316 15.5877 16.8603 16.2842 16.365 16.7455C14.9093 18.1009 12.8119 18.6074 10.8738 18.5619C10.4598 18.5505 10.0465 18.5019 9.64136 18.4164C8.67131 18.2163 7.37848 17.6405 6.82397 16.7973C6.35172 16.8978 5.83502 16.9551 5.35718 16.8608C4.14913 16.6218 3.14157 15.4009 3.3728 14.1479C3.46681 13.6398 3.78475 13.3066 4.2019 13.0326C3.54853 11.4465 3.45573 9.8917 4.04761 8.45548L1.44604 9.82657L1.41089 7.40958L4.56323 7.46427L2.85327 6.98868L3.65991 4.9545L5.55249 6.35489C6.1468 5.84931 6.92134 5.35329 7.34155 5.11173C8.56695 4.42557 9.8778 4.1007 11.2791 4.05704ZM14.6882 7.04044C13.9444 7.09888 13.4702 7.41696 12.9216 7.84317C12.1066 8.4761 11.382 8.16914 10.5037 7.92521C10.0762 7.80658 9.43456 7.80552 8.99097 7.86661C8.16277 8.03161 7.41398 8.46214 6.83862 9.09806C5.56886 10.5025 6.54026 12.46 7.0437 13.975C7.12606 14.2228 7.2597 14.5751 7.36597 14.8051C6.41637 14.6635 5.91995 14.4155 5.45581 13.5053C5.02134 13.5286 4.64678 13.5718 4.33472 13.9145C3.63644 14.6822 4.486 15.8852 5.29761 16.143C5.54775 16.2223 5.79436 16.2528 6.05542 16.2348C6.44506 16.2259 6.78877 16.0711 7.16187 16.0102C7.22326 16.1076 7.35163 16.3244 7.41675 16.4067C7.65032 16.7543 8.30908 17.2127 8.68042 17.3861C10.7127 18.3351 13.3313 17.9584 15.2 16.7983C16.0419 16.2753 16.6979 15.4575 16.9421 14.4926C16.9576 14.4328 16.9864 14.3488 17.0085 14.2904C17.3694 14.2592 17.6949 14.2395 17.9431 13.932C18.1777 13.641 18.2966 13.1798 18.2566 12.8119C18.2001 12.2933 18.0335 11.93 17.4919 11.8022C17.4856 12.282 17.3809 12.7689 17.0388 13.1254C17.0553 12.5345 16.9955 11.9363 16.9656 11.3422C16.9013 10.0639 16.9066 8.5572 15.9978 7.54532C15.7006 7.21448 15.1286 6.997 14.6882 7.04044ZM10.1179 11.0277C10.5521 10.9268 10.9938 11.2292 11.1042 11.7035L11.3669 12.8344C11.4773 13.3089 11.2142 13.7754 10.78 13.8764C10.346 13.9771 9.90516 13.6747 9.79468 13.2006L9.53101 12.0697C9.42067 11.5953 9.6837 11.1288 10.1179 11.0277ZM14.9294 10.1781C15.338 10.0976 15.7434 10.4076 15.8347 10.8705L16.0525 11.974C16.1436 12.4369 15.8858 12.8779 15.4773 12.9584C15.0689 13.0386 14.6642 12.7278 14.573 12.265L14.3552 11.1625C14.264 10.6996 14.521 10.2588 14.9294 10.1781ZM8.44116 1.73966C8.9992 1.69108 9.60745 1.82351 10.1033 2.0795C10.8497 2.465 11.2465 2.99908 11.4998 3.78067C11.2701 3.73875 10.9117 3.73399 10.6726 3.73771C9.3776 3.75793 8.34084 4.07409 7.20386 4.65763C6.69625 4.93185 6.31432 5.22986 5.86792 5.59122C5.78955 5.65499 5.60638 5.89562 5.55151 5.90372C5.43369 5.79698 5.3462 5.20307 5.32983 5.0297C5.15248 3.14945 6.68674 1.88973 8.44116 1.73966Z"/></svg>';
  var KINDS = { start: 1, files: 1, term: 1, review: 1, ev: 1 };
  function keyOf(p) { return !p ? undefined : p.kind === 'art' ? (p.id || 'files') : p.kind; }
  function panelOf(key) { return key === 'files' ? { kind: 'art', id: null, tab: 'view' } : KINDS[key] ? { kind: key } : { kind: 'art', id: key, tab: 'view' }; }
  function openTab(s, key) {
    var w = wsOf(s), now = keyOf(s.ui.panel);
    if (w.tabs.indexOf(key) < 0) { var at = w.tabs.indexOf(now); w.tabs.splice(at < 0 ? w.tabs.length : at + 1, 0, key); }
    s.ui.panel = panelOf(key);
  }
  function openFile(s, id) { openTab(s, id); }
  /* 在开始页里选择：替换当前的「开始」标签；要打开的内容已经在别的标签里时，直接切过去 */
  function launch(s, key) {
    var w = wsOf(s), i = w.tabs.indexOf('start');
    if (i >= 0) { if (w.tabs.indexOf(key) >= 0) w.tabs.splice(i, 1); else w.tabs[i] = key; }
    openTab(s, key);
  }
  function closeTab(s, key) {
    var w = wsOf(s), i = w.tabs.indexOf(key); if (i < 0) return;
    w.tabs.splice(i, 1);
    if (!w.tabs.length) { s.ui.panel = null; w.cur = undefined; return; }
    if (keyOf(s.ui.panel) === key) s.ui.panel = panelOf(w.tabs[i] || w.tabs[i - 1]);
  }
  function tabInfo(s, k, rvT) {
    if (k === 'start') return { ic: LOGO, t: '开始' };
    if (k === 'files') return { ic: ic('folder'), t: '项目空间' };
    if (k === 'term') return { ic: ic('tTerm'), t: '终端' };
    if (k === 'review') { var n = rvT ? revStats(s, rvT).pending.length : 0; return { ic: ic('tShield'), t: '修订', n: n }; }
    if (k === 'ev') return { ic: ic('book'), t: '来源', n: Object.keys(refMap(s)).length };
    var a = DEMO.arts[k]; return { ic: ic(a.ic), t: fileName(a) };
  }
  /* 工作空间全屏：铺满整个窗口（隐藏侧栏和对话），三维视图随之重算尺寸 */
  function wsFull(on) {
    var r = document.documentElement; if (r.classList.contains('ws-fullscreen') === !!on) return;
    r.classList.toggle('ws-fullscreen', !!on);
    setTimeout(function () { if (molView) { molView.resize(); molView.render(); } if (surfChart) surfChart.resize(); drawLinks(); }, 60);
  }
  function wsStrip(s, st, rvT) {
    var w = wsOf(s), now = keyOf(st);
    var tabs = w.tabs.map(function (k) {
      var x = tabInfo(s, k, rvT), on = now === k, t = esc(x.t);
      return '<span class="ws-tab' + (on ? ' on' : '') + (k === 'start' ? ' is-start' : '') + '"><button type="button" role="tab" aria-selected="' + on + '" data-a="ws-tab" data-id="' + k + '" title="' + t + '">' + x.ic + '<span>' + t + '</span>' + (x.n ? '<em>' + x.n + '</em>' : '') + '</button>'
        + '<button type="button" class="ws-x" data-a="ws-close" data-id="' + k + '" aria-label="关闭 ' + t + '" title="关闭">' + ic('close') + '</button></span>';
    }).join('');
    return '<div class="ws-bar"><div class="ws-tabs" role="tablist" aria-label="工作空间">' + tabs + '</div>'
      + '<button type="button" class="ct-i ws-add" data-a="ws-plus" aria-label="新建标签" title="新建标签">' + ic('tPlus') + '</button>'
      + '<span class="sp"></span>' + (function () { var f = document.documentElement.classList.contains('ws-fullscreen'); return '<button type="button" class="ct-i ws-fs" data-a="ws-full" aria-pressed="' + f + '" aria-label="' + (f ? '退出全屏' : '全屏查看') + '" title="' + (f ? '退出全屏（Esc）' : '全屏查看') + '">' + ic(f ? 'tFullExit' : 'tFull') + '</button>'; })()
      + '<button type="button" class="ct-i ct-ws" data-a="panel-close" aria-label="收起工作空间" title="收起工作空间">' + ic('tSide') + '</button></div>';
  }
  /* 右下角底纹：一个打开的文件夹，里面插着几份科研产物（数据表、论文、柱状图、分子结构卡）。
     面与线结合：文件夹后壁、前盖、插图、柱子、分子环用实心面（和左下角实心的书生呼应），纸张用抽屉底色填充并描边；整体略微倾斜 */
  function fileCluster() {
    return '<svg viewBox="0 0 240 180">'
      + '<path class="f2" d="M20 74a6 6 0 0 1 6-6h44l10 10h134a6 6 0 0 1 6 6v84a6 6 0 0 1-6 6H26a6 6 0 0 1-6-6z"/>'
      + '<g transform="rotate(-14 46 84)"><rect class="pp" x="26" y="58" width="44" height="50" rx="3"/><path d="M26 70h44M26 82h44M42 58v50"/></g>'
      + '<g transform="rotate(-6 78 64)"><rect class="pp" x="48" y="22" width="60" height="82" rx="4"/><path d="M58 34h26M58 46h40M58 54h34"/><rect class="f" x="58" y="64" width="40" height="22" rx="2"/></g>'
      + '<g transform="rotate(6 146 58)"><rect class="pp" x="114" y="16" width="66" height="80" rx="4"/><path d="M124 80V30M124 80h46"/><rect class="f" x="130" y="62" width="7" height="18" rx="1.5"/><rect class="f" x="142" y="52" width="7" height="28" rx="1.5"/><rect class="f" x="154" y="42" width="7" height="38" rx="1.5"/><path d="M128 60l14-10 12-8 12-10"/></g>'
      + '<g transform="rotate(14 196 80)"><rect class="pp" x="174" y="48" width="44" height="56" rx="4"/><path class="f" d="M196 60l9 5.2v10.4l-9 5.2-9-5.2V65.2z"/><path d="M205 65l7-4"/><circle class="f" cx="214" cy="60" r="2.6"/></g>'
      + '<path class="pp" d="M14 104a6 6 0 0 1 6-6h200a6 6 0 0 1 6 6l-6 62a6 6 0 0 1-6 6H26a6 6 0 0 1-6-6z"/>'
      + '<path class="ff" d="M14 104a6 6 0 0 1 6-6h200a6 6 0 0 1 6 6l-6 62a6 6 0 0 1-6 6H26a6 6 0 0 1-6-6z"/>'
      + '<rect class="pp" x="100" y="120" width="40" height="13" rx="3"/>'
      + '</svg>';
  }
  /* 开始页：工作空间里能打开的东西。修订只在有评审结果时出现 */
  function wsStart(s, rvT) {
    var arts = outsOf(s).length, evs = Object.keys(refMap(s)).length;
    var cards = [
      ['files', ic('folder'), '打开项目空间', arts ? '浏览这次任务的 ' + arts + ' 个文件，按类型归档' : '浏览任务产出的报告、图表、数据和代码'],
      ['term', ic('tTerm'), '打开终端', '在任务工作区里运行命令'],
      ['ev', ic('book'), '参考来源', evs ? '这次任务引用的 ' + evs + ' 条文献' : '查看这次任务引用的文献']
    ].concat(rvT ? [['review', ic('tShield'), '修订', '评审专家对报告提出的修改']] : []);
    /* 左下角的书生底纹：大尺寸、极淡，约 2/3 露出在区域内 */
    return '<span class="ws-wm" aria-hidden="true">' + LOGO + '</span><span class="ws-wm2" aria-hidden="true">' + fileCluster() + '</span><div class="cp-doc ws-start"><span class="ws-mark">' + LOGO + '</span><h3>在工作空间里继续</h3>'
      + '<p>打开项目空间查看产物，或在终端里处理数据。</p>'
      + '<div class="ws-cards">' + cards.map(function (c) {
        return '<button type="button" class="ws-card" data-a="ws-launch" data-id="' + c[0] + '"><span class="ws-ci">' + c[1] + '</span><span class="ws-ct"><b>' + c[2] + '</b><small>' + c[3] + '</small></span><span class="ws-go">' + ic('tChev') + '</span></button>';
      }).join('') + '</div></div>';
  }
  /* 终端：原型只回显输入，不执行命令 */
  function wsTerm(s) {
    var w = wsOf(s), arts = outsOf(s), dirs = WS_DIR.filter(function (g) { return arts.some(function (i) { return DEMO.arts[i].type === g[0]; }); }).map(function (g) { return g[1] + '/'; });
    var lines = ['<i>已连接到任务工作区（原型演示，命令不会真正执行）</i>', '<b>$</b> ls', dirs.length ? esc(dirs.join('  ')) : '<i>（空）</i>'].concat((w.term || []).map(function (l) { return l.cmd ? '<b>$</b> ' + esc(l.t) : '<i>' + esc(l.t) + '</i>'; }));
    return '<div class="cp-sub ws-path"><small class="ws-crumb">终端<i>/</i><b>~/' + esc(s.title) + '</b></small><span class="sp"></span><small>zsh</small></div>'
      + '<div class="cp-doc ws-term"><pre>' + lines.join('\n') + '</pre><label class="term-in"><b>$</b><input type="text" spellcheck="false" autocomplete="off" aria-label="输入命令" data-term="1"></label></div>';
  }
  /* 目录树：按类型分文件夹，文件夹可折叠；已打开的文件有标记 */
  function wsTree(s, arts) {
    var w = wsOf(s);
    if (!arts.length) return '<div class="cp-sub ws-path"><small class="ws-crumb">项目空间<i>/</i><b title="' + esc(s.title) + '">' + esc(s.title) + '</b></small></div><div class="cp-doc ws-start"><span class="ws-mark">' + ic('folder') + '</span><h3>' + (s.state === 'running' || s.state === 'confirm' ? '文件生成后会出现在这里' : '这次任务还没有产生文件') + '</h3><p>' + (s.mode === 'quick' ? '快速问答通常只给出回答。需要报告、图表或数据文件时，可以改用研究任务。' : '报告、图表、数据表和代码会按类型归档，随时可以打开预览。') + '</p></div>';
    return '<div class="cp-sub ws-path"><small class="ws-crumb">项目空间<i>/</i><b title="' + esc(s.title) + '">' + esc(s.title) + '</b></small><span class="sp"></span><button type="button" class="ct-i" data-a="dl" aria-label="下载全部" title="下载全部">' + ic('tDownload') + '</button>' + sortMenu(w) + '</div>'
      + '<div class="cp-doc ws-tree" role="tree">' + (w.sort === 'time' ? byTime(s, w, arts) : WS_DIR.map(function (g) {
        var ids = arts.filter(function (i) { var ty = DEMO.arts[i].type; return ty === g[0] || (g[0] === 'code' && ty === 'web'); }); if (!ids.length) return '';
        var open = !w.closed[g[0]];
        return '<button type="button" class="ws-row ws-dir" role="treeitem" data-a="ws-dir" data-id="' + g[0] + '" aria-expanded="' + open + '">' + chev(open) + ic('folder') + '<span class="ws-n">' + g[1] + '</span><span class="ws-m">' + ids.length + '</span></button>'
          + (open ? ids.map(function (i) { return fileRow(s, w, i); }).join('') : '');
      }).join('')) + '</div>';
  }
  /* 排序：图标按钮，悬停展开两项——按类型（默认，分文件夹）/ 按生成时间（平铺，最新在上） */
  function sortMenu(w) {
    var cur = w.sort === 'time' ? 'time' : 'type';
    function it(v, label, sub) { var on = cur === v; return '<button type="button" role="menuitemradio" aria-checked="' + on + '" data-a="ws-sort" data-v="' + v + '"' + (on ? ' class="on"' : '') + '><span><b>' + label + '</b><small>' + sub + '</small></span>' + (on ? ic('check') : '') + '</button>'; }
    return '<span class="pv-more ws-sort"><button type="button" class="ct-i' + (cur === 'time' ? ' on' : '') + '" aria-label="排序方式：' + (cur === 'time' ? '按生成时间' : '按类型') + '" aria-haspopup="menu" title="排序方式">' + ic('tSort') + '</button>'
      + '<span class="pv-menu" role="menu"><span class="pv-menu-in">' + it('type', '按类型', '分文件夹归档') + it('time', '按生成时间', '最新生成的在上') + '</span></span></span>';
  }
  function fileRow(s, w, i) {
    var a = DEMO.arts[i], at = artAt(s, i);
    return '<button type="button" class="ws-row ws-file' + (w.tabs.indexOf(i) >= 0 ? ' is-open' : '') + '" role="treeitem" data-a="panel" data-id="' + i + '">' + ic(a.ic) + '<span class="ws-n">' + esc(fileName(a)) + '</span>' + (at ? '<time class="ws-m" datetime="' + new Date(at).toISOString() + '" title="生成于 ' + fmtFull(at) + '">' + fmtShort(at) + '</time>' : '') + '</button>';
  }
  function byTime(s, w, arts) {
    return arts.map(function (i, k) { return { i: i, at: artAt(s, i) || 0, k: k }; })
      .sort(function (x, y) { return y.at - x.at || x.k - y.k; })
      .map(function (x) { return fileRow(s, w, x.i).replace('class="ws-row ws-file', 'class="ws-row ws-file is-flat'); }).join('');
  }
  /* 代码预览：给每一行加行号。换行留在行内，复制出来的文本不变 */
  function codeLines(html) {
    html = html.replace(/<pre>([\s\S]*?)<\/pre>/, function (m, b) { return '<pre>' + b.split('\n').map(function (l) { return '<span class="l">' + l + '\n</span>'; }).join('') + '</pre>'; });
    /* 头部左侧是语言，右侧只留复制 */
    return html.replace(/<em>([^<]+)<\/em>/, '<em class="cb-meta">' + ic('tCode') + '<b class="cb-lang">$1</b></em>');
  }
  /* 按文件类型给出预览：报告用论文版式；图放在可缩放的画布上；表用带行号的表格视图；代码带行号；其他类型只给文件信息 */
  /* ---------- 结构预览（3Dmol.js）：PDB / mmCIF / SDF / XYZ。按需加载库，同一文件只取一次 ----------
     默认卡通 + pLDDT 配色（AlphaFold 约定的四档颜色），关键残基用橙色侧链标出；悬停残基显示名称和置信度 */
  var MOL_LIB = ['assets/vendor/3Dmol-min.js', 'https://cdnjs.cloudflare.com/ajax/libs/3Dmol/2.4.2/3Dmol-min.js'], molLib = null, molText = {}, molView = null;
  /* 元素配色沿用 Jmol 约定（3Dmol 的 Jmol 配色方案），图例与视图一致 */
  var ELEM = { C: '#909090', H: '#FFFFFF', N: '#3050F8', O: '#FF0D0D', S: '#FFFF30', P: '#FF8000', Fe: '#E06633', Cl: '#1FF01F', F: '#90E050' };
  var MOL_GRAY = '#C4C4C4', MOL_HL = '#E07030';
  var PLDDT = [[90, '#0053D6', '很高 > 90'], [70, '#65CBF3', '较高 70–90'], [50, '#FFDB13', '较低 50–70'], [0, '#FF7D45', '很低 < 50']];
  function molState(s, id) { var w = wsOf(s); w.mol = w.mol || {}; return w.mol[id] || (w.mol[id] = DEMO.arts[id].type === 'mol' ? { style: 'ball', spin: false } : { style: 'cartoon', color: 'mono', spin: false }); }
  function molPreview(s, a, id) {
    var m = molState(s, id);
    function seg(k, v, label) { var on = m[k] === v; return '<button type="button" data-a="mol" data-k="' + k + '" data-v="' + v + '" aria-pressed="' + on + '"' + (on ? ' class="on"' : '') + '>' + label + '</button>'; }
    return '<div class="cp-doc pv-mol"><div class="mol-stage" data-mol="' + id + '"><div class="mol-load">' + SPIN + '正在加载结构…</div>'
      + '<div class="mol-tools" role="group" aria-label="视图"><button type="button" class="ct-i" data-a="mol" data-k="reset" aria-label="重置视角" data-tip="重置视角">' + ic('tReplay') + '</button>'
      + '<button type="button" class="ct-i' + (m.spin ? ' on' : '') + '" data-a="mol" data-k="spin" aria-pressed="' + m.spin + '" aria-label="自动旋转" data-tip="自动旋转">' + ic('tSpin') + '</button>'
      + '<button type="button" class="ct-i" data-a="mol" data-k="shot" aria-label="保存图片" data-tip="保存图片">' + ic('image') + '</button></div>'
      + '<div class="mol-card" role="status" aria-live="polite" hidden></div></div>'
      + (a.type === 'mol'
        ? '<div class="mol-bar"><span class="mol-seg" role="group" aria-label="样式">' + seg('style', 'ball', '球棍') + seg('style', 'stick', '棍状') + seg('style', 'sphere', '空间填充') + '</span></div>'
          + '<div class="mol-legend">' + (a.elems || []).map(function (e) { return '<span><i class="el" style="background:' + (ELEM[e] || '#bbb') + '"></i>' + e + '</span>'; }).join('') + '</div>'
        : '<div class="mol-bar"><span class="mol-seg" role="group" aria-label="样式">' + seg('style', 'cartoon', '卡通') + seg('style', 'stick', '棍状') + seg('style', 'surface', '表面') + '</span>'
          + '<span class="mol-seg" role="group" aria-label="配色">' + seg('color', 'mono', '素色') + seg('color', 'plddt', 'pLDDT') + seg('color', 'spectrum', '光谱') + seg('color', 'chain', '链') + '</span></div>'
          + '<div class="mol-legend"' + (m.color === 'plddt' || a.hl ? '' : ' hidden') + '>' + PLDDT.map(function (p) { return '<span class="lg-pl"' + (m.color === 'plddt' ? '' : ' hidden') + '><i style="background:' + p[1] + '"></i>' + p[2] + '</span>'; }).join('') + (a.hl ? '<span class="hl"><i></i>' + esc(a.hlName || '关键残基') + '</span>' : '') + '</div>')
      + '<p class="pv-cap">' + a.cap + '</p></div>';
  }
  var RES_ZH = { ALA: '丙氨酸', ARG: '精氨酸', ASN: '天冬酰胺', ASP: '天冬氨酸', CYS: '半胱氨酸', GLN: '谷氨酰胺', GLU: '谷氨酸', GLY: '甘氨酸', HIS: '组氨酸', ILE: '异亮氨酸', LEU: '亮氨酸', LYS: '赖氨酸', MET: '甲硫氨酸', PHE: '苯丙氨酸', PRO: '脯氨酸', SER: '丝氨酸', THR: '苏氨酸', TRP: '色氨酸', TYR: '酪氨酸', VAL: '缬氨酸' };
  var EL_ZH = { C: '碳', H: '氢', N: '氮', O: '氧', S: '硫', P: '磷', FE: '铁', CL: '氯', F: '氟' };
  function cap1(x) { x = String(x || ''); return x.charAt(0) + x.slice(1).toLowerCase(); }
  function plddtLevel(b) { for (var i = 0; i < PLDDT.length; i++) if (b > PLDDT[i][0] || i === PLDDT.length - 1) return PLDDT[i]; }
  /* SDF 的 M  CHG 行：原子序号 → 形式电荷 */
  function molCharges(text) {
    var m = {}; String(text).split('\n').forEach(function (l) { if (l.indexOf('M  CHG') !== 0) return; var p = l.trim().split(/\s+/).slice(3); for (var i = 0; i + 1 < p.length; i += 2) m[+p[i]] = +p[i + 1]; });
    return m;
  }
  function cardRow(k, v) { return '<dt>' + k + '</dt><dd>' + v + '</dd>'; }
  /* pLDDT 按残基显示：取该残基 CA 原子的值（与 AlphaFold 的约定一致），没有 CA 时退回当前原子 */
  function residueCard(a, at, atoms) {
    var ca = (atoms || []).filter(function (x) { return x.resi === at.resi && x.chain === at.chain && x.atom === 'CA'; })[0] || at, b = plddtOf(ca), lv = plddtLevel(b), key = a.hl && a.hl.indexOf(at.resi) >= 0, ss = at.ss === 'h' ? 'α 螺旋' : at.ss === 's' ? 'β 折叠' : '无规卷曲';
    return '<div class="mc-h"><b>' + esc(cap1(at.resn)) + ' ' + at.resi + '</b><span>' + esc(RES_ZH[at.resn] || at.resn) + '</span>' + (key ? '<em>关键位点</em>' : '') + '</div>'
      + '<dl>' + cardRow('链', esc(at.chain || 'A')) + cardRow('二级结构', ss) + cardRow('置信度', '<i style="background:' + lv[1] + '"></i>pLDDT ' + b.toFixed(0) + ' · ' + lv[2].split(' ')[0]) + cardRow('原子', esc(at.atom)) + '</dl>'
      + (key && a.hlInfo && a.hlInfo[at.resi] ? '<p class="mc-note">' + esc(a.hlInfo[at.resi]) + '</p>' : '');
  }
  function atomCard(a, at, atoms, chg) {
    var el = String(at.elem).toUpperCase(), nb = (at.bonds || []).map(function (j) { return cap1(atoms[j] ? atoms[j].elem : '?'); }), c = chg[at.serial + 1] || 0;
    var note = el === 'FE' ? '中心铁原子，与 4 个吡咯氮配位' : el === 'N' && nb.indexOf('Fe') >= 0 ? '吡咯氮，与中心铁原子配位' : el === 'O' && c < 0 ? '丙酸基上的羧基氧，已去质子化' : el === 'O' ? '丙酸基上的羧基氧' : '';
    return '<div class="mc-h"><b>' + esc(cap1(el)) + '</b><span>' + esc(EL_ZH[el] || el) + '</span><span class="mc-n">原子 ' + (at.serial + 1) + '</span></div>'
      + '<dl>' + cardRow('成键', nb.length ? nb.length + ' 个（' + nb.join('、') + '）' : '无') + cardRow('形式电荷', c ? (c > 0 ? '+' : '−') + Math.abs(c) : '0') + cardRow('坐标', '<span class="mc-xyz">' + [at.x, at.y, at.z].map(function (x) { return x.toFixed(2); }).join(', ') + ' Å</span>') + '</dl>'
      + (note ? '<p class="mc-note">' + note + '</p>' : '');
  }
  /* 按顺序尝试多个地址加载脚本：本地副本优先，失败再换下一个 */
  function loadScript(srcs) {
    srcs = [].concat(srcs);
    return srcs.reduce(function (p, src) { return p.catch(function () { return new Promise(function (ok, no) { var sc = document.createElement('script'); sc.src = src; sc.onload = ok; sc.onerror = function () { sc.remove(); no(new Error('lib')); }; document.head.appendChild(sc); }); }); }, Promise.reject());
  }
  function loadMolLib() {
    if (window.$3Dmol) return Promise.resolve(window.$3Dmol);
    if (molLib) return molLib;
    molLib = loadScript(MOL_LIB).then(function () { return window.$3Dmol; }, function (e) { molLib = null; throw e; });
    return molLib;
  }
  function plddtOf(atom) { var b = atom.b <= 1 ? atom.b * 100 : atom.b; return b; }
  function plddtColor(atom) { var b = plddtOf(atom); for (var i = 0; i < PLDDT.length; i++) if (b > PLDDT[i][0] || i === PLDDT.length - 1) return PLDDT[i][1]; }
  function molApply(v, a, m) {
    if (a.type === 'mol') {
      var J = { colorscheme: 'Jmol' };
      v.setStyle({}, m.style === 'sphere' ? { sphere: Object.assign({ scale: 1 }, J) } : m.style === 'stick' ? { stick: Object.assign({ radius: 0.2 }, J) } : { stick: Object.assign({ radius: 0.14 }, J), sphere: Object.assign({ scale: 0.25 }, J) });
      v.render(); return;
    }
    /* 素色（默认）沿用 DiscoveryOS：浅灰卡通，关键残基的卡通段和侧链都用 #E07030 */
    var col = m.color === 'mono' ? { color: MOL_GRAY } : m.color === 'plddt' ? { colorfunc: plddtColor } : m.color === 'chain' ? { colorscheme: 'chain' } : { color: 'spectrum' };
    v.removeAllSurfaces(); v.removeAllLabels();
    if (m.style === 'stick') v.setStyle({}, { stick: Object.assign({ radius: 0.16 }, m.color === 'spectrum' ? { colorscheme: 'Jmol' } : col) });
    else v.setStyle({}, { cartoon: Object.assign({}, col) });
    if (a.hl) { if (m.style !== 'stick') v.setStyle({ resi: a.hl }, { cartoon: { color: MOL_HL } }); v.addStyle({ resi: a.hl }, { stick: { color: MOL_HL, radius: 0.28 } }); }
    if (m.style === 'surface') v.addSurface(window.$3Dmol.SurfaceType.VDW, { opacity: 0.72, color: '#ffffff' });
    v.render();
  }
  function mountMol(s) {
    var st = document.querySelector('#chat-panel .mol-stage[data-mol]'); if (!st || st._v) return;
    var id = st.dataset.mol, a = DEMO.arts[id], m = molState(s, id);
    st._v = 1;
    var text = molText[a.src] ? Promise.resolve(molText[a.src]) : fetch(a.src).then(function (r) { if (!r.ok) throw new Error('file'); return r.text(); }).then(function (t) { molText[a.src] = t; return t; });
    Promise.all([loadMolLib(), text]).then(function (r) {
      if (!st.isConnected) return;
      var $3D = r[0], ld = st.querySelector('.mol-load'); if (ld) ld.remove();
      var v = $3D.createViewer(st, { backgroundColor: 'white', backgroundAlpha: 0, antialias: true });
      v.addModel(r[1], /\.cif$/.test(a.src) ? 'cif' : /\.sdf$/.test(a.src) ? 'sdf' : /\.xyz$/.test(a.src) ? 'xyz' : 'pdb');
      molApply(v, a, m); v.zoomTo(); v.zoom(a.type === 'mol' ? 0.78 : 1.15); v.render();
      if (m.spin) v.spin('y', 0.5);
      /* 悬停残基：右下角显示「残基 · 编号 · pLDDT」 */
      /* 悬停：在光标旁显示位点 / 原子的详细信息卡，并在该位置放一个半透明标记球 */
      var card = st.querySelector('.mol-card'), px = 0, py = 0, mark = null, atoms = v.getModel().selectedAtoms({}), chg = molCharges(r[1]);
      st.addEventListener('mousemove', function (e) { var b = st.getBoundingClientRect(); px = e.clientX - b.left; py = e.clientY - b.top; });
      v.setHoverable({}, true, function (at) {
        card.innerHTML = a.type === 'mol' ? atomCard(a, at, atoms, chg) : residueCard(a, at, atoms);
        card.hidden = false;
        var w = card.offsetWidth, h = card.offsetHeight, W = st.clientWidth, H = st.clientHeight;
        card.style.left = Math.max(8, Math.min(W - w - 8, px + 16)) + 'px';
        card.style.top = Math.max(8, Math.min(H - h - 8, py + 16)) + 'px';
        if (mark) v.removeShape(mark);
        mark = v.addSphere({ center: { x: at.x, y: at.y, z: at.z }, radius: a.type === 'mol' ? 0.62 : 1.5, color: MOL_HL, alpha: 0.35 });
        v.render();
      }, function () { card.hidden = true; if (mark) { v.removeShape(mark); mark = null; v.render(); } });
      v.setHoverDuration(60); v.render();
      st._view = v; molView = v;
      /* 抽屉拖宽、窗口变化时画布跟着变：观察器挂在节点上，避免被回收 */
      if (window.ResizeObserver) { st._ro = new ResizeObserver(function () { if (st.isConnected) { v.resize(); v.render(); } else st._ro.disconnect(); }); st._ro.observe(st); }
    }).catch(function (e) {
      st._v = 0; var ld = st.querySelector('.mol-load'); if (ld) ld.innerHTML = e && e.message === 'lib' ? '3D 组件加载失败，请检查网络后重试' : '结构文件读取失败';
    });
  }
  /* 结构视图里的操作直接作用在已有视图上，不重绘面板，避免重新加载 */
  function molAction(s, b) {
    var st = document.querySelector('#chat-panel .mol-stage[data-mol]'), v = st && st._view; if (!st) return;
    var id = st.dataset.mol, a = DEMO.arts[id], m = molState(s, id), k = b.dataset.k;
    if (k === 'style' || k === 'color') {
      m[k] = b.dataset.v;
      [].forEach.call(b.parentNode.children, function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
      var lg = st.parentNode.querySelector('.mol-legend'); if (lg) { [].forEach.call(lg.querySelectorAll('.lg-pl'), function (x) { x.hidden = m.color !== 'plddt'; }); lg.hidden = m.color !== 'plddt' && !a.hl; }
      if (v) molApply(v, a, m);
    } else if (k === 'spin') { m.spin = !m.spin; b.classList.toggle('on', m.spin); b.setAttribute('aria-pressed', m.spin); if (v) v.spin(m.spin ? 'y' : false, 0.5); }
    else if (k === 'reset' && v) { v.zoomTo(); v.zoom(a.type === 'mol' ? 0.78 : 1.15); v.render(); }
    else if (k === 'shot' && v) { var l = document.createElement('a'); l.href = v.pngURI(); l.download = fileName(a).replace(/\.\w+$/, '') + '.png'; l.click(); M.toast('已保存当前视角的图片'); }
  }
  /* ---------- 曲面类产物：ECharts GL 三维曲面（移植自 DiscoveryOS 光刻胶场景的「优化后连续代理目标函数投影」）
     舞台背景、工具条和图注沿用蛋白 / 分子预览；曲面配色、等高网格和低谷标记保留原图 ---------- */
  /* 第三方库：先用项目里的本地副本（assets/vendor，离线可用），加载失败再走 CDN */
  var SURF_LIB = [['assets/vendor/echarts.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/echarts/5.5.0/echarts.min.js'], ['assets/vendor/echarts-gl.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/echarts-gl/2.0.8/echarts-gl.min.js']], surfLib = null, surfChart = null;
  var SURF_COLORS = ['#342a82', '#2e69ad', '#318fa9', '#5ab476', '#b8d85f', '#f0cc4c', '#ef8c3d', '#d34a3f', '#8f2140'];
  function surfState(s, id) { var w = wsOf(s); w.surf = w.surf || {}; return w.surf[id] || (w.surf[id] = { spin: true }); }
  function surfPreview(s, a, id) {
    var m = surfState(s, id);
    return '<div class="cp-doc pv-mol pv-surf"><div class="mol-stage surf-stage" data-surf="' + id + '">'
      + '<div class="surf-host"></div><div class="mol-load">' + SPIN + '正在加载曲面…</div>'
      + '<div class="mol-tools" role="group" aria-label="视图"><button type="button" class="ct-i" data-a="surf" data-k="reset" aria-label="重置视角" data-tip="重置视角">' + ic('tReplay') + '</button>'
      + '<button type="button" class="ct-i' + (m.spin ? ' on' : '') + '" data-a="surf" data-k="spin" aria-pressed="' + m.spin + '" aria-label="自动旋转" data-tip="自动旋转">' + ic('tSpin') + '</button>'
      + '<button type="button" class="ct-i" data-a="surf" data-k="shot" aria-label="保存图片" data-tip="保存图片">' + ic('image') + '</button></div></div>'
      + '<div class="mol-bar surf-keys">' + (a.keys || []).map(function (k) { return '<span>' + esc(k) + '</span>'; }).join('') + '</div>'
      + '<p class="pv-cap">' + a.cap + '</p></div>';
  }
  function loadSurfLib() {
    if (window.echarts && window.echarts.graphicGL) return Promise.resolve(window.echarts);
    if (surfLib) return surfLib;
    surfLib = (window.echarts ? Promise.resolve() : loadScript(SURF_LIB[0])).then(function () { return loadScript(SURF_LIB[1]); }).then(function () { return window.echarts; }, function (e) { surfLib = null; throw e; });
    return surfLib;
  }
  /* 原图的代理损失函数：基面 + 主峰 / 次峰 / 中央峰 + 局部低谷 / 全局低谷 + 交互项 */
  function surfLoss(x, y) {
    var base = 7.55 + 0.075 * x * x + 0.065 * y * y + 0.035 * x * y;
    var g = function (A, cx, sx, cy, sy) { return A * Math.exp(-((x - cx) * (x - cx) / sx + (y - cy) * (y - cy) / sy)); };
    var v = base + g(8.35, -1.20, 0.34, 0.90, 0.42) + g(5.65, 1.28, 0.46, 0.92, 0.54) + g(3.25, 0.02, 0.22, -0.02, 0.34)
      + g(-3.75, -1.34, 0.34, -1.22, 0.38) + g(-6.85, 1.08, 0.30, -1.24, 0.36) + 0.36 * Math.sin(1.32 * x - 0.28) * Math.cos(1.18 * y + 0.24);
    return Math.max(0.45, v);
  }
  function surfOption(m) {
    var cs = getComputedStyle(document.documentElement), tok = function (k, d) { return cs.getPropertyValue(k).trim() || d; };
    var faint = tok('--faint', '#7a8394'), line = tok('--line', '#e2ddd1'), ink = tok('--ink', '#263241'), paper = tok('--ws-paper', '#ffffff');
    var data = [];
    for (var x = -2.8; x <= 2.801; x += 0.16) for (var y = -2.8; y <= 2.801; y += 0.16) data.push([+x.toFixed(2), +y.toFixed(2), +surfLoss(x, y).toFixed(3)]);
    var zMax = data.reduce(function (mx, p) { return Math.max(mx, p[2]); }, 0);
    var pt = function (name, x, y) { return { name: name, value: [x, y, +(surfLoss(x, y) + 0.08).toFixed(3)] }; };
    var axis = function (name, min, max) { return { type: 'value', name: name, min: min, max: max, nameTextStyle: { color: faint, fontSize: 10 }, axisLabel: { color: faint, fontSize: 9 }, axisLine: { lineStyle: { color: line } }, splitLine: { lineStyle: { color: line } }, axisPointer: { lineStyle: { color: faint } } }; };
    return {
      backgroundColor: 'transparent', animationDuration: 520,
      tooltip: { backgroundColor: paper, borderColor: line, borderWidth: 1, padding: [6, 9], textStyle: { color: ink, fontSize: 12 }, extraCssText: 'border-radius:8px;box-shadow:0 6px 20px rgba(0,0,0,.12)',
        formatter: function (p) { var v = p.value || []; return '<b>' + esc(p.seriesType === 'surface' ? '连续代理目标面' : p.name) + '</b><br>X1 ' + (+v[0]).toFixed(2) + ' · X2 ' + (+v[1]).toFixed(2) + '<br>约束损失 ' + (+v[2]).toFixed(2); } },
      visualMap: { show: true, min: 0, max: zMax, calculable: false, right: 10, top: 40, itemWidth: 8, itemHeight: 90, text: ['高损失', '低损失'], textGap: 4, textStyle: { color: faint, fontSize: 10 }, inRange: { color: SURF_COLORS }, seriesIndex: 0 },
      grid3D: { boxWidth: 88, boxHeight: 78, boxDepth: 88, environment: 'none',
        viewControl: { autoRotate: m.spin, autoRotateSpeed: 3, distance: 182, alpha: 28, beta: 34 },
        light: { main: { intensity: 1.15, shadow: true }, ambient: { intensity: 0.52 } },
        axisPointer: { lineStyle: { color: faint } } },
      xAxis3D: axis('Latent X1', -2.8, 2.8), yAxis3D: axis('Latent X2', -2.8, 2.8), zAxis3D: axis('Constraint loss ↓', 0, Math.ceil(zMax)),
      series: [
        { type: 'surface', data: data, shading: 'color', wireframe: { show: true, lineStyle: { color: 'rgba(38,70,60,.27)', width: 0.55 } }, itemStyle: { opacity: 0.95 } },
        { type: 'scatter3D', name: '低损失盆地', data: [pt('局部低谷', -1.34, -1.22), pt('全局低谷候选', 1.08, -1.24)], symbolSize: 10, itemStyle: { color: '#20255e', borderColor: '#ffffff', borderWidth: 1 },
          label: { show: true, formatter: '{b}', position: 'top', textStyle: { color: ink, fontSize: 11, backgroundColor: paper, borderColor: line, borderWidth: 1, borderRadius: 4, padding: [2, 5] } } },
        { type: 'scatter3D', name: '约束后候选', data: [pt('KRF-B', 0.42, -0.58), pt('KRF-C', -0.42, -0.76), pt('KRF-D', 0.76, -1.48)], symbolSize: 7, itemStyle: { color: '#153f7a', opacity: 0.94 } }
      ]
    };
  }
  function mountSurf(s) {
    if (surfChart && !surfChart.getDom().isConnected) { surfChart.dispose(); surfChart = null; }
    var st = document.querySelector('#chat-panel .surf-stage'); if (!st || st._v) return;
    st._v = 1;
    var m = surfState(s, st.dataset.surf);
    loadSurfLib().then(function (ec) {
      if (!st.isConnected) return;
      var host = st.querySelector('.surf-host'), ld = st.querySelector('.mol-load');
      if (surfChart) { surfChart.dispose(); surfChart = null; }
      surfChart = ec.init(host, null, { renderer: 'canvas', devicePixelRatio: Math.min(window.devicePixelRatio || 1, 2) });
      surfChart.setOption(surfOption(m)); if (ld) ld.remove();
      if (window.ResizeObserver) { st._ro = new ResizeObserver(function () { if (surfChart && surfChart.getDom() === host) surfChart.resize(); }); st._ro.observe(host); }
    }).catch(function () { var ld = st.querySelector('.mol-load'); if (ld) ld.textContent = '曲面组件没有加载成功，请检查网络后重试。'; });
  }
  /* 切换深浅主题时，坐标轴、标签底色跟着换 */
  new MutationObserver(function () { if (surfChart && surfChart.getDom().isConnected) { var st = surfChart.getDom().closest('.surf-stage'), s = sessions[cur]; if (st && s) surfChart.setOption(surfOption(surfState(s, st.dataset.surf))); } })
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  function surfAction(s, b) {
    var st = document.querySelector('#chat-panel .surf-stage'); if (!st) return;
    var a = DEMO.arts[st.dataset.surf], m = surfState(s, st.dataset.surf), k = b.dataset.k, c = surfChart;
    if (k === 'spin') { m.spin = !m.spin; b.classList.toggle('on', m.spin); b.setAttribute('aria-pressed', m.spin); if (c) c.setOption({ grid3D: { viewControl: { autoRotate: m.spin } } }); }
    else if (k === 'reset' && c) { c.setOption({ grid3D: { viewControl: { alpha: 28, beta: 34, distance: 182, center: [0, 0, 0] } } }); }
    else if (k === 'shot' && c) { var l = document.createElement('a'); l.href = c.getDataURL({ pixelRatio: 2, backgroundColor: getComputedStyle(document.documentElement).getPropertyValue('--ws-paper').trim() || '#fff' }); l.download = fileName(a).replace(/\.\w+$/, '') + '.png'; l.click(); M.toast('已保存当前视角的图片'); }
  }
  /* ---------- 网页类产物：代码的一种特殊形态。顶部一条细栏切换「预览 / 源码」，右侧可在新标签页打开
     预览：同源 iframe，主题跟随应用；源码：带行号的代码视图（标签、属性、注释着色），可复制 ---------- */
  var webSrc = {};
  function webState(s, id) { var w = wsOf(s); w.web = w.web || {}; return w.web[id] || (w.web[id] = 'view'); }
  function webHl(t) {
    return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<i>$1</i>')
      .replace(/(&lt;\/?)([a-zA-Z][\w-]*)/g, '$1<b>$2</b>')
      .replace(/(\s)([a-zA-Z-:]+)(=)(&quot;|")/g, '$1<u>$2</u>$3$4');
  }
  function webPreview(s, a, id) {
    var m = webState(s, id), url = encodeURI(a.src);
    var bar = '<div class="web-bar"><span class="mol-seg" role="group" aria-label="查看方式">'
      + '<button type="button" data-a="web" data-id="' + id + '" data-v="view" aria-pressed="' + (m === 'view') + '"' + (m === 'view' ? ' class="on"' : '') + '>预览</button>'
      + '<button type="button" data-a="web" data-id="' + id + '" data-v="src" aria-pressed="' + (m === 'src') + '"' + (m === 'src' ? ' class="on"' : '') + '>源码</button></span>'
      + '<span class="web-url" title="' + esc(a.src) + '">' + ic('globe') + '<span>' + esc(fileName(a)) + '</span></span>'
      + '<a class="ct-i" href="' + url + '" target="_blank" rel="noopener" aria-label="在新标签页打开" data-tip="在新标签页打开">' + ic('ext') + '</a></div>';
    if (m === 'view') return '<div class="cp-doc pv-web">' + bar + '<div class="web-stage"><iframe class="web-frame" src="' + url + '" title="' + esc(a.name) + '" loading="lazy"></iframe></div></div>';
    var txt = webSrc[a.src];
    if (txt == null) {
      fetch(a.src).then(function (r) { return r.text(); }).then(function (t) { webSrc[a.src] = t; var ss = sessions[cur]; if (ss) draw(ss); }, function () { webSrc[a.src] = ''; });
      return '<div class="cp-doc pv-web">' + bar + '<div class="mol-load">' + SPIN + '正在读取源码…</div></div>';
    }
    var lines = txt.split('\n').length;
    return '<div class="cp-doc pv-web is-src">' + bar + '<div class="pv-code">' + codeLines('<div class="cb-code"><div class="cb-h"><span></span><span class="cb-r"><em class="cb-meta">HTML · ' + lines + ' 行</em>'
      + '<button type="button" class="cb-copy" data-a="code-copy" title="复制源码" aria-label="复制源码">' + ic('copy') + '</button></span></div><pre>' + webHl(txt) + '</pre></div>') + '</div></div>';
  }
  /* 预览页的主题跟随应用：同源页面，加载后直接写入 data-theme */
  function syncWebTheme() {
    var f = document.querySelector('#chat-panel .web-frame'); if (!f) return;
    var dark = document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    try { var d = f.contentDocument; if (d && d.documentElement) d.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light'); } catch (e) {}
  }
  document.addEventListener('load', function (e) { if (e.target && e.target.classList && e.target.classList.contains('web-frame')) syncWebTheme(); }, true);
  new MutationObserver(syncWebTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  function wsPreview(s, a, t, id) {
    var mark = function (h) { return embedHtml(citeHtml(t && t.review ? revHtml(h, s) : h, s)); };
    var wrap = t && t.review ? 'view-' + s.ui.view : 'is-draft';
    if (a.type === 'doc') return '<div class="cp-doc"><div class="' + wrap + '">' + mark(artBody(a)) + docRefs(s, a) + '</div></div>';
    if (a.type === 'fig') {
      var z = wsOf(s).zoom[id] || 100;
      return '<div class="cp-doc pv-fig"><div class="pv-stage"><div class="pv-canvas" style="width:' + z + '%">' + a.body + '</div></div><p class="pv-cap">' + a.cap + '</p></div>';
    }
    if (a.type === 'table') {
      var rows = Math.max(0, (a.body.match(/<tr>/g) || []).length - 1), cols = (a.body.match(/<th[ >]/g) || []).length;
      /* 表注和「N 行 × M 列」并成一行：表注在左，尺寸在右 */
      var foot = '<span class="pv-foot">' + rows + ' 行 × ' + cols + ' 列</span>', body = mark(a.body);
      body = /<p class="tnote">[\s\S]*?<\/p>/.test(body) ? body.replace(/(<p class="tnote">[\s\S]*?<\/p>)/, '<div class="pv-note">$1' + foot + '</div>') : body + '<div class="pv-note">' + foot + '</div>';
      return '<div class="cp-doc pv-sheet"><p class="pv-cap">' + a.cap + '</p><div class="' + wrap + '">' + body + '</div></div>';
    }
    if (a.type === 'code') return '<div class="cp-doc pv-code">' + codeLines(a.body) + '</div>';
    if (a.type === 'struct' || a.type === 'mol') return molPreview(s, a, id);
    if (a.type === 'surf') return surfPreview(s, a, id);
    if (a.type === 'web') return webPreview(s, a, id);
    return '<div class="cp-doc pv-none"><span class="ws-mark">' + ic(a.ic || 'tFiles') + '</span><h3>' + esc(fileName(a)) + '</h3><p>' + esc(a.meta || '') + '</p><p>这种文件暂时不能在这里预览，可以下载后查看。</p><button type="button" class="b2" data-a="dl">下载文件</button></div>';
  }
  /* 文件工具条：预览 / 溯源是一组图标切换（只有能溯源的文件才出现），然后是下载和「更多」。
     「更多」悬停或聚焦时展开：打开所在文件夹（本机）、就此文件提问（把文件引用到输入框）。图标按钮都有文字提示 */
  function pvTools(sub, canTrace, id) {
    var wideOn = $('chatview').classList.contains('ws-wide');
    function seg(v, icon, label) { var on = sub === v; return '<button type="button" class="pv-sb' + (on ? ' on' : '') + '" data-a="tab" data-id="' + v + '" aria-pressed="' + on + '" aria-label="' + label + '" data-tip="' + label + '">' + ic(icon) + '</button>'; }
    return (canTrace ? '<span class="pv-seg" role="group" aria-label="查看方式">' + seg('view', 'eye', '预览') + seg('src', 'tBranch', '溯源：由哪些步骤生成') + '</span><i class="pv-div" aria-hidden="true"></i>' : '')
      + '<button type="button" class="ct-i pv-i' + (wideOn ? ' on' : '') + '" data-a="ws-wide" aria-pressed="' + wideOn + '" aria-label="' + (wideOn ? '恢复宽度' : '放大查看') + '" data-tip="' + (wideOn ? '恢复宽度' : '放大查看') + '">' + ic(wideOn ? 'tShrink' : 'tExpand') + '</button>'
      + '<button type="button" class="ct-i pv-i" data-a="dl" aria-label="下载" data-tip="下载">' + ic('tDownload') + '</button>'
      + '<span class="pv-more"><button type="button" class="ct-i pv-i" aria-label="更多操作" aria-haspopup="menu">' + ic('tMore') + '</button>'
      + '<span class="pv-menu" role="menu"><span class="pv-menu-in">'
      + '<button type="button" role="menuitem" data-a="ws-folder" data-id="' + id + '">' + ic('folder') + '<span><b>打开所在文件夹</b><small>在本机的访达中显示这个文件</small></span></button>'
      + '<button type="button" role="menuitem" data-a="ws-ask" data-id="' + id + '">' + ic('chatz') + '<span><b>就此文件提问</b><small>把文件引用到输入框，继续追问</small></span></button>'
      + '</span></span></span>';
  }
  /* ---------- 溯源：在抽屉里查看「这个文件是怎么来的」 ----------
     五个页签：代码 / 执行日志 / 环境 / 消息 / 评审结果。内容都取自生成它的步骤记录；右上角可定位到对话流里的步骤 */
  var PROV_TABS = [['code', '代码'], ['log', '执行日志'], ['env', '环境'], ['msg', '消息'], ['rev', '评审结果']];
  var KIND_ZH = { skill: '技能', mcp: '连接器', agent: '智能体', code: '代码执行' };
  var KIND_ENV = { skill: 'Python 3.11 · 隔离沙箱', code: 'Python 3.11 · 隔离沙箱', mcp: 'SCP 远程服务（调用结果回传）', agent: '书生-S2 子智能体 · 独立上下文' };
  function provTools(a, t) { return (a.from || []).map(function (id) { return t.toolMap[id]; }).filter(Boolean).map(function (x) { return x.t; }); }
  /* 生成这个文件的脚本：自身是代码文件就用自身；否则找由同一步骤产出的代码文件 */
  function provCode(a, tools) {
    if (a.type === 'code') return { file: fileName(a), body: a.body };
    for (var i = 0; i < tools.length; i++) for (var k in DEMO.arts) { var c = DEMO.arts[k]; if (c.type === 'code' && (c.from || []).indexOf(tools[i].id) >= 0) return { file: fileName(c), body: c.body }; }
    return null;
  }
  function jsonHtml(o) {
    return esc(JSON.stringify(o, null, 2)).replace(/(&quot;[^&]*?&quot;)(\s*:)/g, '<b>$1</b>$2').replace(/:\s(true|false|null)/g, ': <i>$1</i>');
  }
  function provPanel(s, a, t, id) {
    var w = wsOf(s); w.prov = w.prov || {};
    var tab = w.prov[id] || 'code', tools = provTools(a, t), first = tools[0];
    var head = '<div class="pr-h"><div class="pr-meta"><span class="pr-run">' + esc(first ? first.run : '—') + '</span><i>·</i><span>' + tools.length + ' 个生成步骤</span></div>'
      + '<div class="pr-tabs" role="tablist" aria-label="溯源内容">' + PROV_TABS.map(function (p) { var on = p[0] === tab; return '<button type="button" role="tab" aria-selected="' + on + '"' + (on ? ' class="on"' : '') + ' data-a="prov-tab" data-id="' + id + '" data-v="' + p[0] + '">' + p[1] + '</button>'; }).join('')
      + (first ? '<button type="button" class="pr-loc" data-a="jump" data-id="' + first.id + '" title="在对话里定位到生成这个文件的步骤">' + ic('frame') + '定位到过程</button>' : '') + '</div></div>';
    var body = '';
    if (tab === 'code') {
      var c = provCode(a, tools);
      if (c) body = '<p class="pr-note">' + (a.type === 'code' ? '这个文件本身就是生成步骤执行的脚本。' : '生成这个文件时执行的脚本：' + esc(c.file) + '。') + '</p><div class="pv-code pr-code">' + codeLines(c.body) + '</div>';
      else {
        var man = { run_id: first ? first.run : null, steps: tools.map(function (x) { return { tool: x.name, kind: KIND_ZH[x.kind] || x.kind, input: x.input, result: x.tag ? x.tag.t : '' }; }), outputs: [fileName(a)], output_hash: first ? first.hash : null, reproducible: true };
        body = '<p class="pr-note warn">这个文件由工具或智能体调用生成，没有独立的源码。下面是本次调用的配置与输入 / 输出清单，可用于复现。</p>'
          + '<div class="pv-code pr-code">' + codeLines('<div class="cb-code"><div class="cb-h"><span>manifest.json</span><span class="cb-r"><em>JSON</em><button type="button" class="cb-copy" data-a="code-copy" title="复制" aria-label="复制">' + ic('copy') + '</button></span></div><pre>' + jsonHtml(man) + '</pre></div>') + '</div>';
      }
    } else if (tab === 'log') {
      var tt = 0, lines = [];
      tools.forEach(function (x) {
        lines.push('<span class="lg-t">[' + clock(tt) + ']</span> <span class="lg-s">开始</span> ' + esc(x.name) + (x.param ? ' · ' + esc(x.param) : ''));
        tt += x.sim || 0;
        lines.push('<span class="lg-t">[' + clock(tt) + ']</span> <span class="lg-ok">完成</span> ' + esc(x.tag ? x.tag.t : '') + ' <span class="lg-d">（用时 ' + fmt(x.sim || 0) + '）</span>');
      });
      lines.push('<span class="lg-t">[' + clock(tt) + ']</span> <span class="lg-s">写出</span> ' + esc(fileName(a)) + ' <span class="lg-d">sha ' + esc(first ? first.hash : '—') + '</span>');
      body = '<p class="pr-note">按运行时间整理，时间为相对本次运行开始的时刻。</p><pre class="pr-log">' + lines.join('\n') + '</pre>';
    } else if (tab === 'env') {
      var code = provCode(a, tools), deps = [];
      if (code) ((code.body.match(/<pre>([\s\S]*?)<\/pre>/) || [, ''])[1].replace(/<[^>]+>/g, '').match(/(?:^|\n)\s*(?:import|from)\s+([\w.]+)/g) || []).forEach(function (m) { var d = m.replace(/^\s*(import|from)\s+/, '').trim().split('.')[0]; if (deps.indexOf(d) < 0) deps.push(d); });
      body = tools.map(function (x) {
        return '<div class="pr-card"><div class="pr-card-h">' + toolIcon({ t: x, state: 'ok' }) + '<b>' + esc(x.name) + '</b><span>' + esc(KIND_ZH[x.kind] || x.kind) + '</span></div><dl class="pr-kv">'
          + '<dt>运行环境</dt><dd>' + esc(KIND_ENV[x.kind] || '—') + '</dd>'
          + (deps.length && (x.kind === 'code' || x.kind === 'skill' || code && (code.body.indexOf(x.id) >= 0 || tools.length === 1)) ? '<dt>依赖</dt><dd class="pr-mono">' + deps.map(esc).join(' · ') + '</dd>' : '')
          + '<dt>输入</dt><dd class="pr-mono">' + esc(x.input || '—') + '</dd><dt>运行编号</dt><dd class="pr-mono">' + esc(x.run) + '</dd><dt>输出校验</dt><dd class="pr-mono">' + esc(x.hash) + '</dd></dl></div>';
      }).join('');
    } else if (tab === 'msg') {
      body = '<p class="pr-note">生成这个文件的步骤，点击定位到对话中的过程记录。</p>' + tools.map(function (x) {
        return '<button type="button" class="pr-step" data-a="jump" data-id="' + x.id + '">' + toolIcon({ t: x, state: 'ok' }) + '<span class="pr-step-m"><b>' + esc(x.name) + '<em>' + esc(x.param || '') + '</em></b><small>' + esc(x.purpose || '') + '</small></span><span class="pr-step-r">' + esc(x.tag ? x.tag.t : '') + ic('tChev') + '</span></button>';
      }).join('');
    } else {
      var rv = t.review;
      if (!rv) body = '<div class="pr-empty">' + RV + '<p>这个文件还没有经过评审专家的检查。</p></div>';
      else {
        var fs = rv.findings.filter(function (f) { return f.art === id; });
        body = '<div class="pr-card"><div class="pr-card-h"><span class="si">' + RV + '</span><b>评审专家 · ' + esc(rv.r.gate) + '</b><span>' + esc(rv.r.time || '') + '</span></div>'
          + '<div class="pr-checks">' + rv.r.checks.map(function (c) { return '<span>' + ic('tCheck') + esc(c) + '</span>'; }).join('') + '</div>'
          + (fs.length ? fs.map(function (f) { return '<div class="pr-find">' + tg(SEV[f.sev][0], SEV[f.sev][1]) + '<b>' + esc(f.title || '') + '</b><p>' + esc(f.why) + '</p><small>' + ({ pending: '待处理', accepted: '已接受', rejected: '已拒绝' })[revState(s, f.id)] + '</small></div>'; }).join('')
            : '<p class="pr-note">这次检查没有针对这个文件提出修订。</p>')
          + '<dl class="pr-kv"><dt>查了</dt><dd>' + esc(rv.r.checked) + '</dd><dt>没查</dt><dd>' + esc(rv.r.unchecked) + '</dd></dl></div>';
      }
    }
    return '<div class="cp-doc pv-prov">' + head + '<div class="pr-b">' + body + '</div></div>';
  }
  function artPanel(s, st, arts) {
    if (!st.id) return '<div class="cp-art">' + wsTree(s, arts) + '</div>';
    var a = DEMO.arts[st.id], t = turnOfOut(s, st.id), sub = st.tab === 'src' && t ? 'src' : 'view', z = wsOf(s).zoom[st.id] || 100;
    var body = sub === 'src' ? provPanel(s, a, t, st.id) : wsPreview(s, a, t, st.id);
    var zoom = a.type === 'fig' && sub === 'view' ? '<span class="pv-zoom" role="group" aria-label="缩放"><button type="button" class="ct-i" data-a="ws-zoom" data-v="-" aria-label="缩小" title="缩小"' + (z <= 60 ? ' disabled' : '') + '>' + ic('tMinus') + '</button><button type="button" class="pv-z" data-a="ws-zoom" data-v="0" title="恢复到适应宽度">' + z + '%</button><button type="button" class="ct-i" data-a="ws-zoom" data-v="+" aria-label="放大" title="放大"' + (z >= 240 ? ' disabled' : '') + '>' + ic('tPlus') + '</button></span>' : '';
    return '<div class="cp-art"><div class="cp-sub"><small class="ws-crumb">' + dirName(a) + '<i>/</i><b title="' + esc(fileName(a)) + '">' + esc(fileName(a)) + '</b></small>' + (t ? tg(artLabel(s, t)) : '') + '<span class="sp"></span>' + zoom
      + pvTools(sub, !!t, st.id) + '</div>' + body + '</div>';
  }
  function drawPanel(s) {
    var p = $('chat-panel'), v = $('chatview'), arts = outsOf(s), st = s.ui.panel, rvT = lastReview(s), w = wsOf(s);
    /* 重播或停止后，已经不存在的文件和修订从标签里移除 */
    w.tabs = w.tabs.filter(function (k) { return k === 'review' ? !!rvT : KINDS[k] || arts.indexOf(k) >= 0; });
    if (st && keyOf(st) && w.tabs.indexOf(keyOf(st)) < 0) st = s.ui.panel = w.tabs.length ? panelOf(w.tabs[0]) : null;
    if (!st) { if (!p.hidden) { p.hidden = true; p.innerHTML = ''; p._h = ''; v.classList.remove('has-panel', 'art-panel', 'ws-wide'); wsFull(false); } return; }
    w.cur = keyOf(st);
    var body = st.kind === 'review' ? reviewPanel(s, rvT) : st.kind === 'ev' ? evPanel(s) : st.kind === 'start' ? wsStart(s, rvT) : st.kind === 'term' ? wsTerm(s) : artPanel(s, st, arts);
    var html = '<div class="ws-grip" data-ws-grip role="separator" aria-orientation="vertical" aria-label="调整工作空间宽度" title="拖动调整宽度，双击恢复默认" tabindex="0"></div>' + wsStrip(s, st, rvT) + '<div class="cp-b' + (st.kind === 'review' || st.kind === 'ev' ? '' : ' is-art') + '">' + body + '</div>';
    if (p._h !== html) { var cb = p.querySelector('.cp-doc,.cp-b'), keep = cb ? cb.scrollTop : 0, same = p._k === (st.kind + (st.id || '')); p.innerHTML = html; p._h = html; p._k = st.kind + (st.id || ''); var nb = p.querySelector('.cp-doc,.cp-b'); if (nb && same) nb.scrollTop = keep;
      /* 当前标签滚到可见位置 */
      var strip = p.querySelector('.ws-tabs'), onTab = strip && strip.querySelector('.ws-tab.on'); if (onTab) { var l = onTab.offsetLeft - strip.offsetLeft; if (l < strip.scrollLeft) strip.scrollLeft = l - 8; else if (l + onTab.offsetWidth > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = l + onTab.offsetWidth - strip.clientWidth + 8; } }
    /* 从收起到打开：整个抽屉从右侧推出 */
    if (p.hidden) { p.classList.remove('enter'); void p.offsetWidth; p.classList.add('enter'); }
    p.hidden = false; v.classList.add('has-panel');
    mountMol(s); mountSurf(s);
  }
  setInterval(function () { var s = cur && sessions[cur]; if (s && s.state === 'running') { var c = document.querySelector('#chat-tray [data-clock]'); if (c) c.textContent = clock(simNow(s)); } }, 250);

  /* ---------- 定位到证据 ---------- */
  function jumpTool(s, id) {
    var hit = null, turn = null;
    s.m.turns.forEach(function (t) { if (t.toolMap[id]) { hit = t.toolMap[id]; turn = t; } });
    if (!hit) return;
    s.ui.proc[turn.id] = true; if (hit.step) s.ui.step[hit.step.id] = true; s.ui.tool[id] = true; if (hit.parent) s.ui.tool[hit.parent.t.id] = true;
    follow = false; draw(s);
    var el = document.querySelector('.tl[data-tool="' + id + '"]');
    if (el) { reveal(el, { block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }
    if (window.innerWidth < 1100) { s.ui.panel = null; draw(s); }
    updateBottom();
  }
  var popT;
  function hidePop() { clearTimeout(popT); $('cite-pop').hidden = true; }
  function openSource(s, ev) {
    hidePop(); openTab(s, 'ev');
    var keep = $('chat-stream').scrollTop, f = follow; follow = false; draw(s); $('chat-stream').scrollTop = keep; follow = f;
    var card = document.querySelector('.ev-r[data-evr="' + ev + '"]');
    if (card) { reveal(card, { block: 'nearest' }); card.classList.remove('flash'); void card.offsetWidth; card.classList.add('flash'); }
    drawLinks();
  }
  function updateBottom() { $('chat-bottom').hidden = follow; }

  /* ---------- 交互 ---------- */
  /* ---------- 抽屉宽度：拖动左边缘调整，双击恢复默认；宽度只记在本机 ---------- */
  var WS_MIN = 360, CHAT_MIN = 420;
  function setWsWidth(px) {
    var v = $('chatview');
    if (!px) { v.style.removeProperty('--ws-col'); v.style.removeProperty('--ws-px'); try { localStorage.removeItem('pm-ws-w'); } catch (e) {} return; }
    px = Math.round(px);
    /* 宽屏时同时限制在「对话至少留 420px」以内，窗口变窄后也不会挤压对话 */
    v.style.setProperty('--ws-col', 'clamp(' + WS_MIN + 'px, ' + px + 'px, calc(100% - ' + CHAT_MIN + 'px))');
    v.style.setProperty('--ws-px', px + 'px');
    try { localStorage.setItem('pm-ws-w', px); } catch (e) {}
  }
  function wsMax() { var w = $('chatview').getBoundingClientRect().width; return window.innerWidth < 1100 ? w : Math.max(WS_MIN, w - CHAT_MIN); }
  function bindGrip() {
    var saved = 0; try { saved = +localStorage.getItem('pm-ws-w') || 0; } catch (e) {}
    if (saved) setWsWidth(saved);
    var drag = null;
    function move(e) {
      if (!drag) return;
      var right = $('chatview').getBoundingClientRect().right;
      setWsWidth(Math.max(WS_MIN, Math.min(wsMax(), right - e.clientX)));
      drawLinks(); if (molView) { molView.resize(); molView.render(); }
    }
    function end() { if (!drag) return; drag = null; document.documentElement.classList.remove('ws-resizing'); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', end); window.removeEventListener('pointercancel', end); drawLinks(); }
    $('chat-panel').addEventListener('pointerdown', function (e) {
      if (!e.target.closest('[data-ws-grip]') || e.button !== 0) return;
      e.preventDefault(); drag = true; document.documentElement.classList.add('ws-resizing');
      window.addEventListener('pointermove', move); window.addEventListener('pointerup', end); window.addEventListener('pointercancel', end);
    });
    $('chat-panel').addEventListener('dblclick', function (e) { if (e.target.closest('[data-ws-grip]')) { setWsWidth(0); drawLinks(); } });
    /* 键盘：左右方向键每次 24px，Home 恢复默认 */
    $('chat-panel').addEventListener('keydown', function (e) {
      if (!e.target.closest('[data-ws-grip]')) return;
      var cur = $('chat-panel').getBoundingClientRect().width;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); setWsWidth(Math.max(WS_MIN, Math.min(wsMax(), cur + (e.key === 'ArrowLeft' ? 24 : -24)))); drawLinks(); }
      else if (e.key === 'Home') { e.preventDefault(); setWsWidth(0); drawLinks(); }
    });
  }
  function bind() {
    bindGrip();
    var view = $('chatview'), st = $('chat-stream');
    $('chat-bottom').innerHTML = ic('tDown');
    st.addEventListener('scroll', function () { follow = st.scrollHeight - st.scrollTop - st.clientHeight < 48; updateBottom(); });
    $('chat-bottom').addEventListener('click', function () { follow = true; st.scrollTo({ top: st.scrollHeight, behavior: 'smooth' }); updateBottom(); });
    view.addEventListener('click', function (e) {
      var s = sessions[cur]; if (!s) return;
      var c = e.target.closest('.cite,.doc-ref'); if (c) { openSource(s, c.dataset.ev); return; }
      var xr = e.target.closest('.xref,[data-art-open]'); if (xr && !e.target.closest('[data-a]')) { hidePop(); openFile(s, xr.dataset.art || xr.dataset.artOpen); var k0 = st.scrollTop, f0 = follow; follow = false; draw(s); st.scrollTop = k0; follow = f0; return; }
      var b = e.target.closest('[data-a]');
      var refRow = !b && e.target.closest('li.ev-r[data-evr]');
      if (refRow) { var sel = window.getSelection && String(window.getSelection()); var rr = DEMO.refs[refRow.dataset.evr]; if (!sel && rr && rr.tool) { hidePop(); jumpTool(s, rr.tool); } return; }
      if (!b) { var rv = e.target.closest('.rev'); if (rv && lastReview(s)) openFinding(s, rv.dataset.rev); return; }
      var a = b.dataset.a, id = b.dataset.id, ui = s.ui;
      if (a && a.indexOf('task-') === 0) {
        if (document.activeElement) document.activeElement.blur();
        if (a === 'task-unread') { s.unread = true; save(); S.refreshRecent(); M.toast('已标记为未读，下次打开时恢复'); }
        else if (a === 'task-rename') renameTask(s);
        else if (a === 'task-feedback') { if (window.FEEDBACK) window.FEEDBACK.open({ task: { id: s.id, title: s.title } }); else M.toast('原型演示：对这个任务提交意见反馈'); }
        else if (a === 'task-copyid') { try { navigator.clipboard.writeText(s.id).then(function () { M.toast('已复制任务 ID：' + s.id); }, function () { M.toast('任务 ID：' + s.id); }); } catch (er) { M.toast('任务 ID：' + s.id); } }
        else if (a === 'task-del') {
          S.deleteTask(s.id, s.title); return;
        }
        return;
      }
      if (a === 'think') ui.think[id] = !ui.think[id];
      else if (a === 'tool') { var tx = findToolAny(s, id), wasOpen = b.getAttribute('aria-expanded') === 'true'; ui.tool[id] = !wasOpen; if (!tx) return; }
      else if (a === 'step') ui.step[id] = b.getAttribute('aria-expanded') !== 'true';
      else if (a === 'proc') ui.proc[id] = !ui.proc[id];
      else if (a === 'hist') { ui.hist = ui.hist || {}; ui.hist[id] = !ui.hist[id]; }
      else if (a === 'raw') ui.raw[id] = !ui.raw[id];
      else if (a === 'gate') ui.gate[id] = b.getAttribute('aria-expanded') !== 'true';
      else if (a === 'panel') openFile(s, id);
      else if (a === 'ws-close') closeTab(s, id);
      else if (a === 'ws-folder') { if (document.activeElement) document.activeElement.blur(); M.toast('原型演示：在访达中打开「' + fileName(DEMO.arts[id]) + '」所在的文件夹'); return; }
      else if (a === 'ws-ask') {
        if (document.activeElement) document.activeElement.blur();
        if (window.TASK && window.TASK.attachFile) window.TASK.attachFile(fileName(DEMO.arts[id]));
        /* 窄屏时抽屉盖住了输入框，先收起 */
        if (window.innerWidth < 1100) ui.panel = null; else return;
      }
      else if (a === 'mol') { molAction(s, b); return; }
      else if (a === 'surf') { surfAction(s, b); return; }
      else if (a === 'web') { var wk = wsOf(s); wk.web = wk.web || {}; wk.web[id] = b.dataset.v; }
      else if (a === 'prov-tab') { var wp = wsOf(s); wp.prov = wp.prov || {}; wp.prov[id] = b.dataset.v; }
      else if (a === 'ws-wide') { $('chatview').classList.toggle('ws-wide'); setTimeout(function () { if (molView) { molView.resize(); molView.render(); } drawLinks(); }, 260); }
      else if (a === 'u-exp') { ui.uexp = ui.uexp || {}; ui.uexp[id] = !ui.uexp[id]; }
      else if (a === 'u-copy') {
        var ut = s.m.turns.filter(function (x) { return x.id === id; })[0], txt0 = ut ? ut.user : '';
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt0).then(function () { M.toast('已复制问题'); }, function () { M.toast('复制失败，请手动选择文字'); });
        else M.toast('复制失败，请手动选择文字');
        return;
      }
      else if (a === 'ws-plus') openTab(s, 'start');
      else if (a === 'ws-tab') openTab(s, id);
      else if (a === 'ws-launch') launch(s, id);
      else if (a === 'ws-toggle') { var wt = wsOf(s); openTab(s, wt.tabs.indexOf(wt.cur) >= 0 ? wt.cur : wt.tabs[0] || 'start'); }
      else if (a === 'ws-sort') { wsOf(s).sort = b.dataset.v; if (document.activeElement) document.activeElement.blur(); }
      else if (a === 'ws-dir') { var wd = wsOf(s); wd.closed[id] = !wd.closed[id]; }
      else if (a === 'ws-zoom') { var wz = wsOf(s), pid = ui.panel && ui.panel.id, zv = wz.zoom[pid] || 100; wz.zoom[pid] = b.dataset.v === '0' ? 100 : Math.max(60, Math.min(240, zv + (b.dataset.v === '+' ? 20 : -20))); }
      else if (a === 'panel-close') { ui.panel = null; wsFull(false); }
      else if (a === 'ws-full') { wsFull(!document.documentElement.classList.contains('ws-fullscreen')); }
      else if (a === 'open-kind') {
        /* 标题栏上的「修订」再点一次收起；「产物」和「文件」标签回到目录；修订、来源作为标签打开 */
        if (!b.dataset.tabbar && ui.panel && ui.panel.kind === id) ui.panel = null;
        else openTab(s, id === 'art' ? 'files' : id);
      }
      else if (a === 'tab') ui.panel.tab = id;
      else if (a === 'view') ui.view = id;
      else if (a === 'view-orig') ui.view = 'orig';
      else if (a === 'ev-jump') { openSource(s, b.dataset.ev); return; }
      else if (a === 'follow') { window.CHAT.followup(id, [], s.ui.model || s.model); return; }
      else if (a === 'quota-apply') { s.quota = 'wait'; s.quotaAt = Date.now(); quotaWatch(s); save(); M.toast('已提交提额申请，审批通过后会通知你'); }
      else if (a === 'quota-view') { M.toast('原型演示：打开提额申请详情'); return; }
      else if (a === 'rev-accept') s.revs[id] = { state: 'accepted' };
      else if (a === 'rev-reject') s.revs[id] = { state: 'rejected' };
      else if (a === 'rev-undo') delete s.revs[id];
      else if (a === 'rev-batch') {
        var fm = revStats(s, lastReview(s)).pending.filter(function (f) { return f.sev === 'fmt'; });
        if (!fm.length) { M.toast('当前没有格式类修订，结论级修订需要逐条确认'); return; }
        fm.forEach(function (f) { s.revs[f.id] = { state: 'accepted' }; });
      }
      else if (a === 'sign' || a === 'unsign') {
        s.signed = a === 'sign';
        if (s.state === 'accept' || s.state === 'accepted') s.state = finalState(s);
        changed(s);
      }
      else if (a === 'jump') { hidePop(); jumpTool(s, id); return; }
      else if (a === 'cap-more') { hidePop(); var cp = id.split(':'), ca = s.m.turns[+cp[0]].att[+cp[1]]; if (ca.kind === 'skill') M.openSkill(ca.id); else if (ca.kind === 'scp') M.openScp(ca.id); else M.openAgent(ca.id); return; }
      else if (a === 'act-copy') {
        var ct = s.m.turns.filter(function (x) { return x.id === id; })[0], txt = ct ? answerText(s, ct) : '';
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { M.toast('已复制回答'); }, function () { M.toast('复制失败，请手动选择文字'); });
        else M.toast('复制失败，请手动选择文字');
        return;
      }
      else if (a === 'code-copy') {
        var pre = b.closest('.cb-code').querySelector('pre'), old = b.innerHTML, done = function (ok) { M.toast(ok ? '已复制代码' : '复制失败，请手动选择代码'); if (ok) { b.innerHTML = ic('tCheck'); b.classList.add('done'); setTimeout(function () { b.innerHTML = old; b.classList.remove('done'); }, 1500); } };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(pre.textContent).then(function () { done(true); }, function () { done(false); });
        else done(false);
        return;
      }
      else if (a === 'rec-add') { M.toggleAdd(id); }
      else if (a === 'rec-open') { var rp = id.split(':'), rk = rp[0], ri = rp.slice(1).join(':'); if (rk === 'skill') M.openSkill(ri); else if (rk === 'scp') M.openScp(ri); else M.openAgent(ri); return; }
      else if (a === 'act-regen') { M.toast('原型尚未接入模型，暂时无法重新生成'); return; }
      else if (a === 'act-up' || a === 'act-down' || a === 'act-save') {
        var fb = s.fb[id] || (s.fb[id] = {});
        if (a === 'act-save') { fb.save = !fb.save; M.toast(fb.save ? '已收藏' : '已取消收藏'); }
        else { var want = a === 'act-up' ? 'up' : 'down'; fb.rate = fb.rate === want ? null : want; if (fb.rate) M.toast('感谢反馈'); }
        save();
      }
      else if (a === 'dl') { M.toast('原型演示：下载产物'); return; }
      else if (a === 'decide') { decide(s, id, b.dataset.v); return; }
      var keep = st.scrollTop, wasFollow = follow; follow = false; draw(s); st.scrollTop = keep; follow = wasFollow; drawLinks();
      if (a.indexOf('rev-') === 0) { save(); S.refreshRecent(); }
    });
    /* 终端输入：回车后把命令记下，原型不执行 */
    view.addEventListener('keydown', function (e) {
      var inp = e.target.closest && e.target.closest('input[data-term]'); if (!inp || e.key !== 'Enter' || e.isComposing) return;
      var s = sessions[cur], v = inp.value.trim(); if (!s) return; e.preventDefault();
      var w = wsOf(s); w.term = w.term || [];
      if (v === 'clear') w.term = []; else if (v) w.term.push({ cmd: 1, t: v }, { t: '原型暂未接入终端，命令没有执行' });
      draw(s); var ni = document.querySelector('input[data-term]'); if (ni) ni.focus();
      var tb = document.querySelector('.ws-term'); if (tb) tb.scrollTop = tb.scrollHeight;
    });
    view.addEventListener('mouseover', function (e) { if (e.target.closest('.cite-pop')) return; var n = e.target.closest('[data-rev]'); hotRev(n ? n.dataset.rev : null); });
    view.addEventListener('scroll', drawLinks, true);
    window.addEventListener('resize', drawLinks);
    var pop = $('cite-pop');
    function showPop(c) {
      var s = sessions[cur]; if (!s) return; clearTimeout(popT);
      if (c.dataset.ev) pop.innerHTML = refCard(s, c.dataset.ev); else if (c.dataset.art) pop.innerHTML = artCard(c.dataset.art); else if (c.dataset.cap) { var ch = capCard(s, c.dataset.cap); if (!ch) return; pop.innerHTML = ch; } else return;
      pop.classList.toggle('is-art', !!c.dataset.art); var pa = c.dataset.art && DEMO.arts[c.dataset.art]; pop.classList.toggle('is-file', !!pa && !pa.thumb && pa.type !== 'fig' && pa.type !== 'table'); pop.classList.toggle('is-cap', !!c.dataset.cap); pop.hidden = false;
      var r = c.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
      pop.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
      pop.style.top = (r.top - h - 8 < 8 ? r.bottom + 8 : r.top - h - 8) + 'px';
    }
    var SEL = '.cite,.doc-ref,.xref,[data-cap],.tag.is-art';
    view.addEventListener('mouseover', function (e) { var c = e.target.closest(SEL); if (c) { clearTimeout(popT); popT = setTimeout(function () { showPop(c); }, 120); } });
    view.addEventListener('mouseout', function (e) { if (e.target.closest(SEL) || e.target.closest('#cite-pop')) { clearTimeout(popT); popT = setTimeout(hidePop, 180); } });
    pop.addEventListener('mouseover', function () { clearTimeout(popT); });
    view.addEventListener('focusin', function (e) { var c = e.target.closest('.cite,.doc-ref,[data-cap]'); if (c) showPop(c); });
    view.addEventListener('focusout', function (e) { if (e.target.closest('.cite,.doc-ref,[data-cap]')) { clearTimeout(popT); popT = setTimeout(hidePop, 180); } });
    view.addEventListener('keydown', function (e) { var c = e.target.closest('.cite,.doc-ref,.tag.is-art'); if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); c.click(); } if (e.key === 'Escape' && !pop.hidden) { hidePop(); e.stopPropagation(); } });
    st.addEventListener('scroll', function () { pop.hidden = true; });
    /* Esc：全屏时先退出全屏，再按一次才收起工作空间 */
    document.addEventListener('keydown', function (e) { var s = sessions[cur]; if (e.key !== 'Escape' || !s || !s.ui.panel || $('chatview').hidden) return; if (document.documentElement.classList.contains('ws-fullscreen')) { wsFull(false); draw(s); return; } s.ui.panel = null; draw(s); });
    window.addEventListener('hashchange', function () { if (!/^#chat\//.test(location.hash)) wsFull(false); });
  }
  var hotId = null;
  function hotRev(id) {
    if (id === hotId) return; hotId = id;
    [].forEach.call($('chatview').querySelectorAll('[data-rev]'), function (n) { n.classList.toggle('hot', !!id && n.dataset.rev === id); });
  }
  function openFinding(s, id) {
    openTab(s, 'review'); var keep = $('chat-stream').scrollTop, f = follow; follow = false; draw(s); $('chat-stream').scrollTop = keep; follow = f;
    var card = document.querySelector('.fd[data-rev="' + id + '"]');
    if (card) { reveal(card, { block: 'nearest' }); card.classList.remove('flash'); void card.offsetWidth; card.classList.add('flash'); }
    drawLinks();
  }
  function findToolAny(s, id) { var f = null; s.m.turns.forEach(function (t) { if (t.toolMap[id]) f = t.toolMap[id]; }); return f; }
  function decide(s, id, v) {
    s.decisions[id] = v;
    s.m.turns.forEach(function (t) { walk(t, function (x) { if (x.type === 'confirm' && x.c.id === id) x.ans = v; }); });
    follow = true; play(s); draw(s);
  }

  /* ---------- 对外接口（供 task.js 调用） ---------- */
  window.CHAT = {
    list: function () { return order.map(function (id) { return sessions[id]; }); },
    /* 侧栏会话菜单用：重命名、移动项目、标记未读、删除。当前打开的任务同步刷新标题栏 */
    rename: function (id, t) { var x = sessions[id]; if (!x || !t) return; x.title = t; save(); S.refreshRecent(); if (id === cur) { $('chat-top')._h = ''; drawTop(x); } },
    setProj: function (id, p) { var x = sessions[id]; if (!x) return; x.proj = p || ''; save(); S.refreshRecent(); if (id === cur) { $('chat-top')._h = ''; drawTop(x); } },
    setUnread: function (id, v) { var x = sessions[id]; if (!x) return; x.unread = !!v; save(); S.refreshRecent(); },
    remove: function (id) { if (!sessions[id]) return; if (id === cur) { deleteTask(id); return; } delete sessions[id]; order = order.filter(function (k) { return k !== id; }); save(); S.refreshRecent(); },
    currentId: function () { return cur; },
    /* 输入框 @ 引用：当前任务里产出的产物（按产物空间的顺序）和用户上传过的文件 */
    mentions: function () {
      var s = sessions[cur]; if (!s) return { arts: [], ups: [] };
      var arts = outsOf(s).map(function (id) { var a = DEMO.arts[id], n = fileName(a); return { name: n, icon: ic(a.ic), sub: [a.short, a.meta].filter(Boolean).join(' · '), main: s.m.turns.some(function (t) { return t.arts && t.arts.main === id; }) }; });
      var ups = [], seen = {};
      s.m.turns.forEach(function (t) { (t.att || []).forEach(function (a) { if (a.kind === 'upload' && !seen[a.name]) { seen[a.name] = 1; ups.push({ name: a.name, icon: ic('file'), sub: '上传 · ' + S.fileSize(a.size || 0) }); } }); });
      return { arts: arts, ups: ups };
    },
    has: function (id) { return !!sessions[id]; },
    setOnChange: function (fn) { onChange = fn; },
    running: function (id) { var s = sessions[id]; return !!s && (s.state === 'running' || s.state === 'confirm'); },
    create: function (o) {
      var text = o.text || '新任务', id = 'c' + Date.now().toString(36) + (++uid);
      var s = mk({ id: id, title: text.length > 18 ? text.slice(0, 18) + '…' : text, text: text, mode: o.mode, proj: o.proj, att: o.att, appr: o.appr, model: o.model, scenario: o.mode === 'quick' ? 'quick' : 'research' });
      sessions[id] = s; order.unshift(id); S.refreshRecent();
      setTimeout(function () { tick(s); }, 340);
      return id;
    },
    open: function (id) {
      var s = sessions[id]; if (!s) return;
      if (s.unread) { s.unread = false; save(); }
      cur = id; var list = $('chat-list'); list.innerHTML = ''; list._m = {};
      var p = $('chat-panel'); p._h = ''; $('chat-top')._h = ''; $('chat-tray')._h = '';
      follow = s.state === 'running' || s.state === 'confirm';
      var rvO = lastReview(s);
      patch(list, blocks(s)); markClamp(); scrollThink(); drawTop(s); drawTray(s); drawPanel(s);
      var st = $('chat-stream');
      if (follow) st.scrollTop = st.scrollHeight;
      else { var us = list.querySelectorAll('.cb-u'), last = us[us.length - 1]; st.scrollTop = last ? last.offsetTop - 14 : 0; follow = st.scrollHeight - st.scrollTop - st.clientHeight < 48; }
      updateBottom(); S.refreshRecent(); drawLinks();
    },
    close: function () { cur = null; $('cite-pop').hidden = true; $('chat-links').innerHTML = ''; S.refreshRecent(); },
    title: function (id) { return sessions[id] ? sessions[id].title : ''; },
    stop: function () {
      var s = sessions[cur]; if (!s) return;
      clearTimeout(s.timer);
      var queued = [];
      for (var i = s.cursor; i < s.events.length; i++) if (s.events[i].type === 'turn_start') queued.push({ t: 'append', text: s.events[i].text, att: s.events[i].att, model: s.events[i].model });
      s.ops.push({ t: 'cut', at: s.cursor }); s.events.length = s.cursor; s.events.push({ type: 'stopped', wait: 0 });
      s.state = 'running'; tick(s);
      queued.forEach(function (op) { window.CHAT.followup(op.text, op.att, op.model); });
    },
    /* 余额不足或审批中时，输入框里的新问题先不发出 */
    blocked: function () { var s = sessions[cur]; return !!(s && (s.quota === 'low' || s.quota === 'wait')); },
    followup: function (text, att, model) {
      var s = sessions[cur]; if (!s) return;
      if (s.quota === 'ok') s.quota = '';
      var busy = s.state === 'running' || s.state === 'confirm';
      s.ops.push({ t: 'append', text: text || '继续', att: att || [], model: model || s.model });
      var ctx = { n: 1000 + s.ops.length * 100 };
      s.events.push(turnStart(text || '继续', att, model || s.model)); s.events = s.events.concat(compile(DEMO.scenarios.followup, ctx));
      if (busy) { drawTray(s); save(); return; }
      follow = true; play(s);
    },
    setSpeed: function (id, v) { if (sessions[id]) sessions[id].speed = v; }
  };

  bind(); init();
})();
