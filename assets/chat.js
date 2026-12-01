/* chat.js — 对话页：回放事件流，并把事件流投影成 ReAct 的呈现（思考窗口 / 工具折叠 / 回答与产物）
   事件流是唯一数据源：页面状态都由事件推导，同一份事件可以从任意进度恢复。
   Agent 根据评审自动修订，交付前记录每条修订的结果和依据。
   界面只呈现研究者需要的内容：服务状态、重试、错误类型属于系统决策（tool.sys），不展示；它们对结果的影响写成 step.note。
   交付前检查的需修正项保留核验依据，未核实项展示现有证据的边界。 */
(function () {
  'use strict';
  var M = window.MARKET, S = window.SHELL, DEMO = window.CHAT_DEMO, esc = M.esc, ic = S.icon;
  var REMOTE = window.REMOTE_DEMO;
  var queuePopover = null, turnNavigation = null, closeFigureMenu;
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
  function cond(src, e) { if (src.ifAns) e.ifAns = src.ifAns; if (src.hitlRequires) e.hitlRequires = src.hitlRequires; return e; }
  function chunks(text, n) { var a = []; for (var i = 0; i < text.length; i += n) a.push(text.slice(i, i + n)); return a; }
  function compile(list, ctx) {
    var ev = [], answerPackets = null;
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
        line.push({ at: at + t.ms, end: true, e: cond(t, {
          type: t.interruption ? 'interrupted' : 'tool_end', id: t.id, secs: t.sim, reason: t.interruption
        }) });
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
      else if (h.k === 'turn') {
        answerPackets = null;
        ev.push(turnStart(h.text, h.att, h.model, h.runAt));
      }
      else if (h.k === 'say') {
        // 已保存的播放进度和停止位置按事件索引记录，保留旧说明的索引但不播放。
        ctx.n++;
        var slots = Math.ceil(h.text.length / 3) + 2;
        for (var i = 0; i < slots; i++) ev.push({ type: 'legacy_narration', wait: 0 });
      }
      else if (h.k === 'step') ev.push({ type: 'step_start', id: h.id, title: h.title, wait: 80 });
      else if (h.k === 'endstep') ev.push({ type: 'step_end', id: h.id, sum: h.sum, note: h.note, wait: 120 });
      else if (h.k === 'tool_request') ev.push({ type: 'tool_request', id: h.id, wait: 320 });
      else if (h.k === 'tool') tools([h]);
      else if (h.k === 'par') tools(h.tools);
      else if (h.k === 'reroute') ev.push({ type: 'reroute', text: h.text, wait: 260 });
      else if (h.k === 'legacy_confirmation') ev.push({ type: 'legacy_confirmation', wait: 0 });
      else if (h.k === 'confirm') {
        ev.push(cond(h, { type: 'confirm', c: h, wait: 200, needs: h.level === 'step' ? '每步确认' : null }));
        if (h.level === 'step') ev.push({ type: 'halt', ifAns: [h.id, 'no'], wait: 0 });
      } else if (h.k === 'answer') {
        // 只有明确模拟增量来源的场景才发送输出包。普通答案等待完整结果。
        answerPackets = h.stream ? demoAnswerPackets(h.html) : null;
        ev.push({ type: 'answer_start', wait: 90 });
        (h.html.match(/<[^>]+>|[^<]+/g) || []).forEach(function (tok) {
          if (tok.charAt(0) === '<') { ev.push({ type: 'answer_delta', s: tok, wait: 0 }); return; }
          chunks(tok, 3).forEach(function (p) { ev.push({ type: 'answer_delta', s: p, wait: 0 }); });
        });
        ev.push({ type: 'answer_end', wait: 180 });
      } else if (h.k === 'artifacts') ev.push({ type: 'artifacts', main: h.main, wait: 200 });
      else if (h.k === 'task_sources') ev.push({ type: 'task_sources', ids: h.ids, wait: 0 });
      else if (h.k === 'recommend') ev.push({ type: 'recommend', items: h.items, wait: 200 });
      else if (h.k === 'review') {
        ev.push({ type: 'gate_start', r: h, wait: 260 });
        h.checks.forEach(function (c, i) { ev.push({ type: 'gate_check', id: h.id, i: i, wait: h.final ? 620 : 420, sim: h.secs / h.checks.length }); });
        ev.push({ type: 'gate_end', id: h.id, wait: h.final ? 160 : 600 });
      } else if (h.k === 'review_fix') ev.push({ type: 'gate_fix', id: h.id, f: h.finding, tool: h.tool, text: h.text, wait: 260 });
      else if (h.k === 'done') ev.push({ type: 'done', packets: answerPackets, wait: 0 });
    });
    return ev;
  }
  function demoAnswerPackets(html) {
    var template = document.createElement('template');
    template.innerHTML = html;
    var packets = [];
    Array.from(template.content.children).forEach(function (block) {
      var first = true, buffer = '';
      function emit(wait) {
        packets.push({ type: 'answer_output_delta', html: buffer, startsBlock: first, wait: wait });
        first = false;
        buffer = '';
      }
      function encode(node) {
        if (node.nodeType === Node.TEXT_NODE) {
          if (!node.data.trim()) { buffer += esc(node.data); return; }
          var chars = Array.from(node.data);
          for (var i = 0; i < chars.length; i += 9) {
            buffer += esc(chars.slice(i, i + 9).join(''));
            emit(48);
          }
          return;
        }
        if (node.nodeType !== Node.ELEMENT_NODE) return;
        var shell = node.cloneNode(false).outerHTML, close = shell.lastIndexOf('</');
        // 交互元素和图表作为完整片段输出。
        if (close < 0 || node.matches('a, button, .rev, sub, sup, figure, table, pre, .embed, .embed-row, .cb-code, .eq, [data-embed]')) {
          buffer += node.outerHTML;
          emit(node === block ? 140 : 48);
          return;
        }
        buffer += shell.slice(0, close);
        Array.from(node.childNodes).forEach(encode);
        buffer += shell.slice(close);
      }
      encode(block);
      if (first) emit(100);
      else packets[packets.length - 1].html += buffer;
    });
    return packets;
  }
  function turnStart(text, att, model, runAt, queueId) { return { type: 'turn_start', text: text, att: att || [], model: model || '默认', runAt: runAt, queueId: queueId, wait: 260 }; }
  function migrateResearchProgress(s) {
    var checkStart = s.events.findIndex(function (e) { return e.type === 'gate_start' && e.r.id === 'g1'; });
    var checkEnd = s.events.findIndex(function (e) { return e.type === 'gate_end' && e.id === 'g1'; });
    if (checkStart < 0 || checkEnd < 0) return;
    // 旧存档在自动评审前包含「范围结束」和「计划确认」事件。
    function moveCursor(at) {
      if (at <= checkStart) return at;
      if (at <= checkEnd + 2) return Math.max(checkStart, at - 2);
      return at - 1;
    }
    if (s.state === 'confirm' && s.cursor === checkStart + 2) s.state = 'running';
    s.cursor = moveCursor(s.cursor);
    s.ops.forEach(function (op) { if (op.t === 'cut') op.at = moveCursor(op.at); });
    delete s.decisions.cplan;
  }
  function rebuild(s, legacyResearch, legacyRemote) {
    window.MESSAGE_QUEUE.ensure(s.ops);
    var ctx = { n: 0 };
    s.events = s.scenario === REMOTE.scenario ? [] : [turnStart(s.text, s.att, s.model, s.firstRunAt)].concat(compile(DEMO.scenarios[s.scenario], ctx));
    if (legacyResearch) migrateResearchProgress(s);
    // 旧远程示例每轮只有开始、提交、结束三个事件。按原位置恢复已停止和进行中的轮次。
    var remoteOffsets = legacyRemote ? [0] : null;
    s.ops.forEach(function (op) {
      if (op.t === 'cut') {
        if (remoteOffsets) {
          var oldAt = op.at;
          op.at = remoteOffsets[oldAt];
          remoteOffsets.length = oldAt + 1;
          remoteOffsets.push(op.at + 1);
        }
        s.events.length = op.at;
        s.events.push({ type: 'stopped', wait: 0 });
      } else if (op.t === 'append') {
        var start = s.events.length, events = queuedEvents(s, op, ctx);
        s.events = s.events.concat(events);
        if (remoteOffsets && op.sshHost) {
          var toolId = REMOTE.taskId(op.id);
          var submitted = events.findIndex(function (e) { return e.type === 'tool_end' && e.id === toolId; });
          remoteOffsets.push(start + 1, start + submitted + 1, s.events.length);
        } else if (remoteOffsets) {
          events.forEach(function (e, i) { remoteOffsets.push(start + i + 1); });
        }
      }
    });
    if (remoteOffsets && s.cursor < remoteOffsets.length) s.cursor = remoteOffsets[s.cursor];
    var previous = s.events[s.cursor - 1];
    if (s.state === 'confirm' && previous && previous.type === 'legacy_confirmation') s.state = 'running';
    s.simTotal = s.events.reduce(function (a, e) { return a + (e.sim || 0); }, 0) || 1;
    s.m = { turns: [], sim: 0, cnt: 0 };
    s.replaying = true;
    for (var i = 0; i < s.cursor && i < s.events.length; i++) if (!skip(s, s.events[i])) apply(s, s.events[i]);
    s.replaying = false;
  }
  function skip(s, e) {
    if (e.type === 'legacy_narration' || e.type === 'legacy_confirmation') return true;
    if (e.hitlRequires && !e.hitlRequires.every(function (id) { return s.decisions[id] === 'yes'; })) return true;
    if (e.ifAns) { var a = s.decisions[e.ifAns[0]]; if (e.ifAns[1] === 'no' ? a !== 'no' : a === 'no') return true; }
    return !!(e.needs && e.needs !== s.appr);
  }

  /* ---------- 事件 → 模型 ---------- */
  function turnOf(s) { return s.m.turns[s.m.turns.length - 1]; }
  function currentStepOf(turn) {
    return turn.items.findLast(function (item) { return item.type === 'step' && item.live; })
      || turn.items.findLast(function (item) { return item.type === 'step'; });
  }
  function openDemoTool(s, turn, tool) {
    s.ui.proc[turn.id] = true;
    s.ui.step[tool.step.id] = true;
    s.ui.tool[tool.t.id] = true;
    if (tool.parent) s.ui.tool[tool.parent.t.id] = true;
  }
  function add(t, item) { (t.step ? t.step.items : t.items).push(item); }
  function findThink(t, id) { var f = null; walk(t, function (x) { if (x.type === 'think' && x.id === id) f = x; }); return f; }
  function findTool(t, id) { return t.toolMap[id]; }
  function walk(t, fn) { t.items.forEach(function (x) { fn(x); if (x.items) x.items.forEach(fn); }); }
  function handoffThinking(t, agentId, sim) {
    walk(t, function (x) {
      if (x.type !== 'think' || x.handedOff || (agentId && x.agentId !== agentId)) return;
      if (x.live) { x.live = false; x.secs = Math.max(0, sim - x.simStart); }
      x.handedOff = true;
    });
  }
  /* 把紧邻的已结束思考收进步骤详情。 */
  function absorbThinks(t, step, atEnd) {
    var moved = [];
    for (var i = t.items.length - 1; i >= 0; i--) {
      var it = t.items[i];
      if (it.type !== 'think' || it.live) break;
      moved.unshift(it); t.items.splice(i, 1);
    }
    if (atEnd) step.items.push.apply(step.items, moved); else step.items.unshift.apply(step.items, moved);
  }
  function lastTag(step) { var r = ''; step.items.forEach(function (i) { if (i.type === 'tool' && i.state === 'ok' && i.t.tag) r = i.t.tag.t; }); return r; }
  function startStep(turn, id, title, sim, implicit) {
    var step = { type: 'step', id: id, title: title, items: [], live: true, calls: 0, fails: 0, warns: 0, reroutes: 0, simStart: sim, secs: 0, implicit: implicit };
    absorbThinks(turn, step);
    turn.items.push(step);
    return step;
  }
  function toolActivity(tool) {
    var child = tool.kids.find(function (item) { return item.state === 'running'; });
    if (child) return toolActivity(child);
    var label = tool.phase && tool.phase !== '运行中' ? tool.t.name + ' · ' + tool.phase : tool.t.purpose || tool.t.name;
    return { label: label, icon: S.toolKindIcons[tool.t.kind] || 'tTerm' };
  }
  function apply(s, e) {
    var m = s.m, t = turnOf(s), x;
    if (e.sim) m.sim += e.sim;
    switch (e.type) {
      case 'turn_start':
        m.turns.push({ id: 'turn' + m.turns.length, queueId: e.queueId, user: e.text, att: e.att, model: e.model, runAt: e.runAt, sshHost: e.sshHost, items: [], stage: null, step: null, toolMap: {}, running: [], status: 'running', procDone: false, answer: '', pendingAnswer: '', arts: null, pendingArts: null, outs: [], gates: {}, finalGate: null, review: null, rounds: 0, calls: 0, fails: 0, warns: 0, reroutes: 0, simStart: m.sim, simEnd: null });
        break;
      case 'think_start': x = { type: 'think', id: e.id, text: '', live: true, secs: 0, simStart: m.sim, agentId: e.agentId || 'main', number: ++t.rounds, handedOff: false }; add(t, x); break;
      case 'think_delta':
        x = findThink(t, e.id);
        if (x) {
          if (!x.text && e.s && x.number === t.rounds && s.ui.thinkingPinned[t.id] !== x.id) delete s.ui.thinkingPinned[t.id];
          x.text += e.s;
        }
        break;
      case 'think_end': x = findThink(t, e.id); if (x) { x.live = false; x.secs = e.secs === undefined ? Math.max(0, m.sim - x.simStart) : e.secs; } break;
      case 'step_start': t.stage = e.title ? e : null; break;
      case 'step_end': if (t.step) { t.step.live = false; t.step.sum = e.sum || lastTag(t.step); t.step.note = e.note || ''; if (e.note) t.notes = (t.notes || 0) + 1; t.step.secs = m.sim - t.step.simStart; t.step = null; } t.stage = null; break;
      case 'tool_request': break; // 只有工具开始执行才更新步骤卡。
      case 'tool_start':
        handoffThinking(t, e.agentId || e.tool.agentId || e.parent || 'main', m.sim);
        var parent = e.parent ? findTool(t, e.parent) : null;
        if (!e.parent && t.stage && !t.step) {
          t.step = startStep(t, t.stage.id, t.stage.title, m.sim, false);
        }
        var step = parent ? parent.step : t.step || startStep(t, 'tool-' + e.tool.id, e.tool.purpose || e.tool.name, m.sim, true);
        x = { type: 'tool', t: e.tool, state: 'running', phase: e.tool.live || '运行中', step: step, simStart: m.sim, kids: [] };
        t.toolMap[e.tool.id] = x; t.calls++;
        if (parent) { x.parent = parent; parent.kids.push(x); parent.phase = e.tool.name; }
        else { step.items.push(x); step.calls++; t.running.push(x); }
        if (!s.replaying && s.previewTool === e.tool.id) openDemoTool(s, t, x);
        break;
      case 'tool_phase': x = findTool(t, e.id); x.phase = e.label; break;
      case 'tool_end':
        x = findTool(t, e.id);
        if (t.running[0] === x) t.lastActivity = toolActivity(x);
        x.state = x.t.exec === 'fail' ? 'fail' : 'ok'; x.secs = e.secs; x.simEnd = m.sim;
        t.running = t.running.filter(function (r) { return r !== x; });
        [].concat(x.t.out || []).forEach(function (o) { if (t.outs.indexOf(o) < 0) t.outs.push(o); });
        if (x.parent) x.parent.phase = '整理结论';
        if (x.t.exec === 'fail') { t.fails++; if (x.step) x.step.fails++; }
        else if (x.t.tag && x.t.tag.tone === 'warn') { t.warns++; if (x.step) x.step.warns++; }
        if (!x.parent && x.step && x.t.tag) x.step.lastResult = x.t.tag.t;
        if (!x.parent && x.step && x.step.implicit) {
          x.step.live = false; x.step.sum = x.t.tag && x.t.tag.t;
          x.step.secs = m.sim - x.step.simStart;
        }
        if (x.t.remoteSubmission && x.state === 'ok') x.remoteTask = t.remoteTask = REMOTE.submit(s, t);
        break;
      case 'reroute': add(t, { type: 'reroute', text: e.text }); t.reroutes++; if (t.step) t.step.reroutes++; break;
      case 'confirm': handoffThinking(t, e.agentId || 'main', m.sim); x = { type: 'confirm', c: e.c, ans: s.decisions[e.c.id] || null }; t.items.push(x); break;
      case 'answer_start':
        handoffThinking(t, e.agentId || 'main', m.sim);
        var lastStep = t.items.filter(function (i) { return i.type === 'step'; }).pop();
        if (lastStep) absorbThinks(t, lastStep, true);
        t.pendingAnswer = ''; break;
      case 'answer_delta': t.pendingAnswer += e.s; break;
      case 'answer_output_delta':
        if (!t.delivery) {
          handoffThinking(t, e.agentId || 'main', m.sim);
          t.delivery = { chunks: [], html: '' };
          if (!t.remoteTask) delete s.ui.proc[t.id];
        }
        t.delivery.chunks.push(e);
        t.delivery.html += e.html;
        t.procDone = true; break;
      case 'artifacts': t.pendingArts = { main: e.main }; break;
      case 'task_sources': m.taskSourceIds = e.ids; break;
      case 'recommend': t.recs = e.items; break;
      case 'gate_start':
        x = { type: 'gate', id: e.r.id, r: e.r, live: true, done: 0, findings: [], fixed: {} };
        t.gates[e.r.id] = x; if (e.r.final) t.finalGate = x; else t.items.push(x);
        m.reviewing = true; break;
      case 'gate_check': x = t.gates[e.id]; x.done = e.i + 1; break;
      case 'gate_end':
        x = t.gates[e.id]; x.live = false; x.done = x.r.checks.length; x.findings = x.r.findings || []; m.reviewing = false;
        Object.assign(x.fixed, x.r.appliedRevisions);
        t.lastActivity = { label: x.r.gate, icon: 'tShield' };
        break;
      case 'gate_fix': t.gates[e.id].fixed[e.f] = { tool: e.tool, text: e.text }; break;
      case 'done':
        handoffThinking(t, null, m.sim);
        if (!t.delivery) delete s.ui.proc[t.id];
        t.status = 'done'; t.procDone = true; t.simEnd = m.sim;
        t.answer = s.scenario === 'hitl' && window.HITL_DEMO ? HITL_DEMO.result(s) : e.html || t.pendingAnswer || (t.delivery ? t.delivery.html : ''); t.arts = t.pendingArts;
        t.streamedAnswer = !!t.delivery;
        t.pendingAnswer = ''; t.pendingArts = null; t.delivery = null;
        if (t.finalGate && !t.finalGate.live) {
          t.review = t.finalGate;
          var verdicts = t.review.r.verdicts || {};
          Object.keys(verdicts).forEach(function (k) { if (t.toolMap[k]) t.toolMap[k].verdict = verdicts[k]; });
        }
        break;
      case 'interrupted':
        x = (e.id && findTool(t, e.id)) || t.running[0];
        t.interruption = { reason: e.reason || '运行服务发生异常。', action: x ? toolActivity(x).label : t.step && t.step.title };
        if (t.delivery) t.answer = t.delivery.html;
        // 和主动停止共用收尾，保留已完成的记录和产物。
      case 'stopped':
        handoffThinking(t, null, m.sim);
        t.status = e.type; t.procDone = true; t.simEnd = m.sim; m.reviewing = false;
        t.pendingAnswer = ''; t.pendingArts = null; t.delivery = null;
        Object.keys(t.gates).forEach(function (k) { t.gates[k].live = false; }); if (t.finalGate && !t.review) t.finalGate = null;
        Object.values(t.toolMap).forEach(function (tool) { if (tool.state === 'running') tool.state = t.interruption ? 'interrupted' : 'cancel'; });
        t.running = [];
        walk(t, function (i) {
          if (i.type === 'think') i.live = false;
          if (i.type === 'step' && i.live) {
            i.live = false;
            i.stopped = true;
            i.interrupted = !!t.interruption;
          }
          if (i.type === 'confirm' && !i.ans) i.dead = true;
        });
        t.step = null; t.stage = null; break;
      case 'halt': if (s.replaying) break; cutCurrent(s, s.cursor + 1); break;
    }
  }

  /* ---------- 回放 ---------- */
  function tick(s) {
    clearTimeout(s.timer);
    if (s.state !== 'running') return;
    if (s.startOnOpen && s.id !== cur) return;
    while (s.cursor < s.events.length) {
      var pending = s.events[s.cursor];
      if (!skip(s, pending)) {
        if (pending.type !== 'answer_delta') break;
        // 批量暂存待核对的草稿，保留旧任务的事件索引。
        apply(s, pending);
      }
      s.cursor++;
    }
    if (s.cursor >= s.events.length) { finishPlayback(s); return; }
    var e = s.events[s.cursor];
    if (e.type === 'turn_start' && e.queueId && s.ui.queueEditing === e.queueId) { s.ui.queueHeld = true; drawTray(s); return; }
    if (e.type === 'done' && e.packets && playAnswerPackets(s, turnOf(s), e.packets)) return;
    apply(s, e); s.cursor++; s.lastAt = Date.now(); s.lastWait = e.wait;
    if (e.type === 'confirm' && !s.decisions[e.c.id]) { s.state = 'confirm'; if (e.c.hitl && window.HITL_DEMO) HITL_DEMO.wait(s, e.c); changed(s); draw(s); return; }
    if (!e.wait && s.cursor === s.events.length) {
      finishPlayback(s);
      if (s.scenario === REMOTE.scenario) save(true);
      return;
    }
    if (e.type === 'think_delta') queueThinkingPaint(s); else draw(s);
    save(e.type === 'tool_end' && turnOf(s).remoteTask?.id === e.id);
    if (e.wait) s.timer = setTimeout(function () { tick(s); }, e.wait / s.speed); else tick(s);
  }
  function playAnswerPackets(s, turn, packets) {
    var index = turn.delivery ? turn.delivery.chunks.length : 0;
    var packet = packets[index];
    if (!packet) return false;
    apply(s, packet);
    if (index === 0) draw(s);
    else if (s.id === cur) { paintDelivery(s, turn); turnNavigation.refreshPreview(); toEnd(); }
    s.timer = setTimeout(function () { tick(s); }, packet.wait / s.speed);
    return true;
  }
  function lastReview(s) { var r = null; s.m.turns.forEach(function (t) { if (t.review) r = t; }); return r; }
  function finalState(s) {
    var t = turnOf(s);
    if (t && (t.status === 'stopped' || t.status === 'interrupted')) return t.status;
    if (lastReview(s)) return s.signed ? 'accepted' : 'accept';
    return 'done';
  }
  function finishPlayback(s) {
    s.state = finalState(s);
    var turn = turnOf(s);
    var showAnswerStart = s.id === cur && follow && turn && turn.status === 'done' && turn.answer && !turn.streamedAnswer && !s.ui.landed;
    if (showAnswerStart) { s.ui.landed = true; follow = false; }
    changed(s);
    draw(s);
    if (showAnswerStart) {
      var answer = document.querySelector('#chat-list .cb-a[data-turn="' + turn.id + '"]');
      var stream = $('chat-stream');
      if (answer) stream.scrollTop = Math.max(0, answer.offsetTop - 60);
      follow = stream.scrollHeight - stream.scrollTop - stream.clientHeight < 48;
      drawLinks(); updateBottom();
    }
  }
  function play(s) { s.state = 'running'; changed(s); tick(s); }
  function changed(s) { save(); S.refreshRecent(); if (s.id === cur) { drawTop(s); if (onChange) onChange(); } }

  /* ---------- 持久化 ---------- */
  var saveT;
  function save(immediate) {
    clearTimeout(saveT);
    function write() {
      try { localStorage.setItem(KEY, JSON.stringify(order.map(function (id) { var s = sessions[id]; return { id: s.id, unread: s.unread, title: s.title, text: s.text, mode: s.mode, proj: s.proj, att: s.att, appr: s.appr, model: s.model, firstRunAt: s.firstRunAt, scenario: s.scenario, researchFlow: 2, seed: s.seed, cursor: s.cursor, state: s.state, ops: s.ops, decisions: s.decisions, signed: s.signed, fb: s.fb, times: s.times, quota: s.quota, quotaAt: s.quotaAt, recentFiles: s.recentFiles || [], remoteRuns: s.remoteRuns, remoteFlow: s.remoteRuns ? 2 : undefined }; }))); } catch (e) {}
    }
    if (immediate) write(); else saveT = setTimeout(write, 250);
  }
  function mk(o) {
    var s = { id: o.id, unread: !!o.unread, title: o.title, text: o.text, mode: o.mode, proj: o.proj || '', att: o.att || [], appr: o.appr || '替我审批', model: o.model || '默认', firstRunAt: o.firstRunAt, scenario: o.scenario, seed: !!o.seed, cursor: o.cursor || 0, state: o.state || 'running', ops: o.ops || [], decisions: o.decisions || {}, signed: !!o.signed, fb: o.fb || {}, times: o.times || {}, quota: o.quota || '', quotaAt: o.quotaAt || 0, recentFiles: Array.isArray(o.recentFiles) ? o.recentFiles.filter(function (f) { return f && ['art', 'input', 'local'].indexOf(f.kind) >= 0 && typeof f.id === 'string' && Number.isFinite(f.at); }).slice(0, 12) : [], speed: 1, timer: 0, lastAt: Date.now(), lastWait: 0, ui: freshUi() };
    if (s.scenario === REMOTE.scenario) s.remoteRuns = o.remoteRuns || {};
    /* 已结束的对话直接显示完整内容，脚本内容调整后也不会被旧进度截断 */
    var ended = ['done', 'accept', 'accepted', 'stopped', 'interrupted'].indexOf(s.state) >= 0;
    if (ended) s.cursor = 1e9;
    rebuild(s, s.scenario === 'research' && o.researchFlow !== 2, s.scenario === REMOTE.scenario && o.remoteFlow !== 2);
    if (ended) s.cursor = s.events.length;
    /* 旧对话没有记录时间：用对话 id 里的创建时间补上 */
    if (ended && !s.seed) { var made = parseInt(String(s.id).slice(1, 9), 36); if (made > 0) s.m.turns.forEach(function (t) { if (!s.times[t.id]) s.times[t.id] = made; }); }
    return s;
  }
  function freshUi() { return { proc: {}, step: {}, tool: {}, think: {}, thinking: {}, thinkingPinned: {}, raw: {}, gate: {}, panel: null, landed: false, view: 'markup' }; }
  function init() {
    var saved = []; try { saved = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) {}
    var byId = {}; saved.forEach(function (o) { byId[o.id] = o; });
    var projectNames = new Set(S.projects());
    saved.filter(function (o) { return !o.seed && DEMO.scenarios[o.scenario] && !S.projectDeleted(o.proj); }).forEach(function (o) {
      var s = mk(o);
      if (!projectNames.has(s.proj)) s.proj = S.projectName(s.proj);
      sessions[o.id] = s; order.push(o.id);
    });
    DEMO.seeds.forEach(function (d) {
      if (S.projectDeleted(d.proj)) return;
      var o = byId[d.id];
      // 首条提问及其行内引用一起从示例脚本恢复，后续对话仍使用存档。
      if (o && d.att?.some(function (a) { return a.inlineRefs?.length; })) { o.text = d.text; o.att = d.att; }
      else if (o && d.att && !(o.att || []).length) o.att = d.att;
      if (o && d.runAt && !o.firstRunAt) o.firstRunAt = d.runAt;
      var s = o ? mk(o) : mk({ id: d.id, title: d.title, text: d.text, mode: d.mode, proj: S.projectName(d.proj), att: d.att, firstRunAt: d.runAt, scenario: d.scenario, seed: true, state: d.live ? 'running' : 'done', cursor: d.live ? 0 : 1e9 });
      if (!o && !d.live) { s.cursor = s.events.length; rebuild(s); s.state = finalState(s); s.ui.landed = true; }
      s.proj = S.projectName(s.proj || d.proj || '');
      if (!o || o.quota === undefined) s.quota = d.quota || '';
      s.startOnOpen = !!d.startOnOpen;
      s.previewTool = d.previewTool;
      var firstTurn = s.m.turns[0], preview = s.previewTool && firstTurn && firstTurn.toolMap[s.previewTool];
      if (preview) openDemoTool(s, firstTurn, preview);
      quotaWatch(s);
      sessions[d.id] = s;
      if (d.recentFirst) order.unshift(d.id); else order.push(d.id);
    });
    S.migrateExampleProjectName();
    order.forEach(function (id) { if (sessions[id].state === 'running') tick(sessions[id]); });
    S.refreshRecent();
  }

  /* ---------- 呈现 ---------- */
  function fmt(sec) { sec = Math.round(sec); if (sec < 60) return sec + ' 秒'; if (sec >= 3600) { var hh = Math.floor(sec / 3600), mm = Math.round((sec % 3600) / 60); return hh + ' 小时' + (mm ? ' ' + mm + ' 分' : ''); } var m = Math.floor(sec / 60), r = sec % 60; return m + ' 分' + (r ? ' ' + r + ' 秒' : ''); }
  function clock(sec) { sec = Math.floor(sec); if (sec >= 3600) return Math.floor(sec / 3600) + ':' + String(Math.floor(sec % 3600 / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0'); return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0'); }
  function tg(text, tone) { return '<span class="tg' + (tone ? ' ' + tone : '') + '">' + esc(text) + '</span>'; }
  function chev(open) { return '<span class="cv' + (open ? ' open' : '') + '">' + ic('tChev') + '</span>'; }
  var SPIN = '<span class="spin" aria-hidden="true"></span>';
  var REPLY_LOADER = '<div class="reply-loading" role="status" aria-label="等待回复"><span class="reply-dots" aria-hidden="true"><i></i><i></i><i></i></span></div>';

  function thinkHtml(s, x) {
    if (x.live) return '';
    var open = s.ui.think[x.id];
    return '<div class="th"><button type="button" class="ln ln-th" data-a="think" data-id="' + x.id + '" aria-expanded="' + !!open + '">' + chev(open) + '<span>思考 ' + fmt(x.secs) + '</span></button>'
      + (open ? '<div class="th-b-wrap"><div class="th-b full" tabindex="0" role="region" aria-label="思考记录">' + esc(x.text) + '</div></div>' : '') + '</div>';
  }
  function updateThinkingRecordFade(text) {
    text.parentElement.classList.toggle('can-scroll-down', text.scrollHeight - text.clientHeight - text.scrollTop > 1);
  }
  function updateThinkingRecordFades(list) {
    list.querySelectorAll('.th-b.full').forEach(updateThinkingRecordFade);
  }
  function toolIcon(x) {
    if (x.state === 'running') return SPIN;
    if (x.state === 'interrupted') return '<span class="si warn">' + ic('tWarn') + '</span>';
    if (x.state === 'cancel') return '<span class="si mute">' + ic('tBan') + '</span>';
    if (x.state === 'fail') return '<span class="si mute">' + ic('tBan') + '</span>';
    if (x.t.tag && x.t.tag.tone === 'warn') return '<span class="si warn">' + ic('tWarn') + '</span>';
    return '<span class="si pos">' + ic('tCheck') + '</span>';
  }
  var KIND = { skill: '技能', mcp: '连接器', agent: '智能体', code: '代码' };
  function kv(k, v) { return '<div class="kv"><b>' + k + '</b><div>' + v + '</div></div>'; }
  function toolCodeHtml(script) {
    var code = window.MD.highlightCode(script.language, script.source);
    var name = esc(script.name || code.language);
    return '<div class="cb-code tl-code"><div class="cb-h"><span title="' + name + '">' + name + '</span><span class="cb-r"><em>' + esc(code.language) + '</em>'
      + '<button type="button" class="cb-copy" data-a="code-copy" title="复制代码" aria-label="复制代码">' + ic('copy') + '</button></span></div>'
      + '<pre tabindex="0" role="region" aria-label="' + name + ' 代码">' + code.html + '</pre></div>';
  }
  function toolHtml(s, x) {
    var t = x.t, ended = x.state === 'ok' || x.state === 'fail';
    var open = !!s.ui.tool[t.id];
    var kindIcon = S.toolKindIcons[t.kind];
    var tag = x.state === 'running' ? tg(x.phase) : x.state === 'interrupted' ? tg('已中断', 'warn') : x.state === 'cancel' ? tg('已取消') : tg(t.tag.t, t.tag.tone);
    var h = '<div class="tl" data-tool="' + t.id + '"><button type="button" class="ln ln-tl" data-a="tool" data-id="' + t.id + '"'
      + (t.remoteSubmission ? ' data-remote-submission' : '') + ' aria-expanded="' + !!open + '">' + toolIcon(x)
      + (t.kind ? '<span class="kd">' + (kindIcon ? ic(kindIcon) : '') + KIND[t.kind] + '</span>' : '') + '<span class="tl-n">' + esc(t.name) + '</span><span class="tl-p">' + esc(t.param || '') + '</span><span class="tl-tags">' + tag
      + '</span>' + chev(open) + '</button>';
    if (open) {
      h += '<div class="tl-d">' + (t.task ? kv('任务', esc(t.task)) : kv('目的', esc(t.purpose))) + (t.param && !t.task ? kv('条件', esc(t.param)) : '');
      if (t.code && t.code.source) h += toolCodeHtml(t.code);
      if (x.kids.length) h += '<div class="tl-kids">' + x.kids.map(function (k) { return toolHtml(s, k); }).join('') + '</div>';
      if (ended) {
        h += '<div class="tl-res"><b>' + (t.kind === 'agent' ? '结论' : '结果') + '</b>' + (/^<(svg|div)/.test(t.result) ? '' : '<p>') + t.result + (/^<(svg|div)/.test(t.result) ? '' : '</p>') + '</div>';
        if (t.judge) h += kv('解读', '<span class="tg">AI</span> ' + esc(t.judge));
        if (t.out) h += kv('产物', [].concat(t.out).map(function (o) { return '<button type="button" class="lk" data-a="panel" data-id="' + o + '">' + esc(DEMO.arts[o].name) + '</button>'; }).join('　'));
        if (x.verdict) h += kv('判定', esc(x.verdict));
      }
      if (x.remoteTask) h += REMOTE.submission(x.remoteTask);
      else if (ended) {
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
    if (c.hitl && window.HITL_DEMO) return HITL_DEMO.card(s, x);
    if (x.dead) return '<div class="ln ln-static"><span class="si mute">' + ic('tBan') + '</span><span>任务已停止，未确认：' + esc(c.title) + '</span></div>';
    if (x.ans) return '<div class="ln ln-static"><span class="si">' + ic('tUser') + '</span><span>' + esc(x.ans === 'yes' ? c.yesText : c.noText) + '</span></div>';
    return '<div class="cf"><div class="cf-h"><span class="si warn">' + ic('tShield') + '</span><b>' + esc(c.title) + '</b>' + tg(c.risk, 'warn') + '</div>' + (c.plan ? '<ol class="cf-plan">' + c.plan.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ol>' : '<p>' + esc(c.why) + '</p>')
      + '<div class="cf-f"><span>' + esc(c.cost) + '</span><span class="sp"></span><button type="button" class="b2" data-a="decide" data-id="' + c.id + '" data-v="no">' + esc(c.no) + '</button><button type="button" class="b1" data-a="decide" data-id="' + c.id + '" data-v="yes">' + esc(c.yes) + '</button></div></div>';
  }
  /* ---------- 评审专家检查行：名称 + 检查项 + 结果 ---------- */
  var SEV = { hi: ['严重', 'bad'], mid: ['中', 'warn'], fmt: ['格式', ''] };
  function reviewCorrections(gate) {
    return gate.findings.filter(function (f) { return f.reviewKind === 'correction'; });
  }
  function revisionBadge(gate, finding) {
    var revised = !!gate.fixed[finding.id];
    return '<span class="tg revision-status' + (revised ? ' is-revised' : ' bad') + '">' + (revised ? ic('tCheck') + '已修订' : '未修订') + '</span>';
  }
  function reviewFindingSummary(gate, finding) {
    var revision = gate.fixed[finding.id];
    return revision ? revision.text : finding.why;
  }
  function verificationNotesHtml(review, showReviewer) {
    var notes = review.verificationNotes;
    if (!notes || !notes.length) return '';
    var reviewer = showReviewer ? '<span class="si">' + RV + '</span><span>评审专家</span>' : '';
    var time = showReviewer && review.time ? '<time title="评审时间">' + esc(review.time) + '</time>' : '';
    return '<details class="verification-notes"><summary>' + reviewer + tg('未核实') + '<small>' + notes.length + ' 项</small>' + time + chev(false) + '</summary><dl>' + notes.map(function (note) {
      return '<div><dt>' + esc(note.title) + '</dt><dd>' + esc(note.text) + '</dd></div>';
    }).join('') + '</dl></details>';
  }
  function gateChips(x) {
    return x.r.checks.map(function (c, i) {
      var st = i < x.done ? 'ok' : (x.live && i === x.done ? 'run' : '');
      return '<span class="gc ' + st + '">' + (st === 'ok' ? '<span class="si">' + ic('tCheck') + '</span>' : st === 'run' ? SPIN : '') + esc(c) + '</span>';
    }).join('');
  }
  function scopeHtml(r) { return '<dl class="scope"><dt>查了</dt><dd>' + esc(r.checked) + '</dd></dl>'; }
  function gateResult(x) {
    var n = x.findings.length, fx = Object.keys(x.fixed).length;
    if (x.live) return '';
    if (x.r.final && x.r.verificationNotes && x.r.verificationNotes.length) return x.r.verificationNotes.length + ' 项未核实';
    if (!n) return '范围内未发现问题';
    return fx >= n ? n + ' 项发现 · 已修订' : n + ' 项发现 · 修订中';
  }
  function revTools(s, corrections, pending) {
    if (!corrections.length) return '';
    var on = !!(s.ui.panel && s.ui.panel.kind === 'review');
    var label = on ? '收起修订' : '查看修订';
    var revisionCount = pending ? '<em aria-label="' + pending + ' 项未修订">' + pending + '</em>' : '';
    return '<span class="gt-tools"><span class="gt-seg" role="group" aria-label="修订的查看方式">' + [['orig', '原始', 'tDocOrig'], ['markup', '带标记', 'tDocMark'], ['final', '修订后', 'tDocFinal']].map(function (v) {
      var a = s.ui.view === v[0]; return '<button type="button" data-a="view" data-id="' + v[0] + '" aria-pressed="' + a + '" aria-label="' + v[1] + '" data-tip="' + v[1] + '"' + (a ? ' class="on"' : '') + '>' + ic(v[2]) + '</button>';
    }).join('') + '</span><button type="button" class="gt-open' + (on ? ' on' : '') + '" data-a="open-kind" data-id="review" aria-pressed="' + on + '">' + ic('tSide') + '<span>' + label + '</span>' + revisionCount + '</button></span>';
  }
  /* 检查项在原容器里展开方法、结果和保存的执行记录。 */
  function reviewOpen(s, key) { return !!(s.ui.reviewOpen && s.ui.reviewOpen[key]); }
  function reviewEvidence(a) {
    if (!a) return '';
    if (a.type === 'fig' || a.type === 'table') return '<figure class="review-evidence"><div class="review-evidence-content">' + a.body + '</div><figcaption>' + (a.cap || esc(a.name)) + '</figcaption></figure>';
    if (a.type === 'code') return '<div class="review-record">' + codeLines(a.body) + '</div>';
    return '<p class="review-file">' + ic(a.ic || 'paper') + esc(fileName(a)) + '</p>';
  }
  function reviewToggle(s, key, label, body, status) {
    var open = reviewOpen(s, key), control = 'review-detail-' + key.replace(/[^\w-]/g, '-');
    return '<div class="review-check' + (open ? ' is-open' : '') + '"><button type="button" class="review-check-h" data-a="review-toggle" data-id="' + esc(key) + '" aria-expanded="' + open + '" aria-controls="' + control + '"><span class="si ' + (status === '已核对' ? 'pos' : '') + '">' + (status === '正在核对' ? SPIN : status === '待核对' ? '<i class="review-check-dot"></i>' : ic('tCheck')) + '</span><span class="review-check-name">' + esc(label) + '</span>' + (status ? '<small>' + esc(status) + '</small>' : '') + chev(open) + '</button>'
      + (open ? '<div class="review-check-b" id="' + control + '">' + body + '</div>' : '') + '</div>';
  }
  function reviewEvidence(a) {
    if (!a) return '';
    if (a.type === 'fig' || a.type === 'table') return '<figure class="review-evidence"><div class="review-evidence-content">' + artBody(a) + '</div><figcaption>' + (a.cap || esc(a.name)) + '</figcaption></figure>';
    if (a.type === 'code') return '<div class="review-record">' + codeLines(a.body) + '</div>';
    return '<p class="review-file">' + ic(a.ic || 'paper') + esc(fileName(a)) + '</p>';
  }
  function reviewCheckBody(s, t, detail) {
    var html = '<dl class="review-facts"><dt>核对内容</dt><dd>' + esc(detail.method || '核对本阶段保存的记录。') + '</dd><dt>核对结果</dt><dd>' + esc(detail.result || '本次检查没有保存逐项说明。') + '</dd></dl>';
    (detail.tools || []).forEach(function (id) {
      var tool = t.toolMap[id]; if (!tool || tool.state !== 'ok') return;
      html += '<section class="review-record"><h5>' + esc(tool.t.name) + (tool.t.param ? '<small>' + esc(tool.t.param) + '</small>' : '') + '</h5><div class="review-record-content">' + codeLines(tool.t.result || '<p>未保存执行输出。</p>') + '</div></section>';
    });
    if (detail.refs) {
      var refs = Object.keys(refMap(s));
      html += '<ul class="review-sources">' + refs.map(function (key) { var ref = DEMO.refs[key]; return '<li><b>' + esc(ref.title) + '</b><span>' + esc([ref.au, ref.y, ref.type].filter(Boolean).join(' · ')) + '</span></li>'; }).join('') + '</ul>';
    }
    return html;
  }
  function reviewChecks(s, t, gate, prefix) {
    return '<div class="review-checks">' + gate.r.checks.map(function (title, index) {
      var detail = (gate.r.checkDetails || []).filter(function (d) { return d.title === title; })[0] || { title: title, method: gate.r.checked, result: '此项仅保存了阶段范围，暂无更细的核对记录。' };
      var done = index < gate.done, status = done ? '已核对' : gate.live && index === gate.done ? '正在核对' : '待核对';
      return reviewToggle(s, prefix + '-' + t.id + '-' + gate.r.id + '-' + index, title, done ? reviewCheckBody(s, t, detail) : '<p class="review-note">这项检查尚未完成。</p>', status);
    }).join('') + '</div>';
  }
  function gateHtml(s, x) {
    var unfixed = !x.r.final && x.findings.some(function (f) { return !x.fixed[f.id]; });
    var open = s.ui.gate[x.id] !== undefined ? s.ui.gate[x.id] : unfixed;
    var corrections = x.r.final && !x.live ? reviewCorrections(x) : [];
    var pendRev = corrections.filter(function (f) { return !x.fixed[f.id]; }).length;
    var tools = revTools(s, corrections, pendRev);
    var summary = tools ? '' : '<span class="gt-res">' + gateResult(x) + '</span>';
    if (x.live) summary = gateChips(x);
    var h = '<div class="gt' + (pendRev ? ' has-rev' : '') + (open ? ' is-open' : '') + '"><div class="gt-r"><button type="button" class="gt-t" data-a="gate" data-id="' + x.id + '" aria-expanded="' + !!open + '"><span class="gt-w"><span class="si">' + RV + '</span>评审专家' + (tools ? '' : ' · ' + esc(x.r.gate)) + '</span>' + summary + (x.live ? '' : chev(open)) + '</button>' + tools + '</div>';
    if (open) {
      var showScope = !corrections.length;
      h += '<div class="gt-b">' + (showScope ? '<div class="gt-c">' + x.r.checks.map(esc).join(' · ') + '</div>' : '');
      (x.r.final ? corrections : x.findings).forEach(function (f) {
        var fx = x.fixed[f.id];
        var stageLabel = f.reviewKind === 'notice' ? ['使用提示', 'warn'] : SEV[f.sev];
        var badge = x.r.final || fx ? revisionBadge(x, f) : tg(stageLabel[0], stageLabel[1]);
        h += '<div class="gf"><div class="gf-h">' + badge + '<b>' + esc(f.title || '') + '</b></div><p>' + esc(x.r.final ? reviewFindingSummary(x, f) : f.why) + '</p>'
          + (x.r.final ? '' : fx ? '<p class="gf-fix"><span>' + esc(fx.text) + ' <button type="button" class="lk" data-a="jump" data-id="' + fx.tool + '">查看修正证据</button></span></p>' : '<p class="gf-fix muted">修正后这里会附上新的证据。</p>') + '</div>';
      });
      h += (showScope ? scopeHtml(x.r) : '') + (x.live ? '' : verificationNotesHtml(x.r)) + '</div>';
    }
    return h + '</div>';
  }
  /* ---------- 参考来源：按轮次分配编号，同轮的报告优先，已引用来源沿用原编号 ---------- */
  function refIds(html) {
    return Array.from(new Set(Array.from(String(html).matchAll(/data-ev="(R\d+)"/g), function (m) { return m[1]; })));
  }
  function answerRefIds(t) { return refIds(t.answer || (t.delivery && t.delivery.html)); }
  function refMap(s) {
    var map = {}, n = 0;
    s.m.turns.forEach(function (t) {
      var ids = t.outs.indexOf('report') >= 0 ? refIds(DEMO.arts.report.body) : [];
      ids.concat(refIds(t.delivery ? t.pendingAnswer || t.delivery.html : t.answer)).forEach(function (ev) { if (!map[ev]) map[ev] = ++n; });
    });
    return map;
  }
  function unlinkedRefIds(s, map) {
    return Array.from(new Set(s.m.taskSourceIds || [])).filter(function (ev) { return DEMO.refs[ev] && !map[ev]; });
  }
  function sourceTotal(s) {
    var map = refMap(s);
    return Object.keys(map).length + unlinkedRefIds(s, map).length;
  }
  function citeHtml(html, s) {
    var map = refMap(s);
    return String(html).replace(/(?:<a class="cite" data-ev="R\d+">[^<]*(?:<\/a>|$))+/g, function (m) {
      var evs = refIds(m).sort(function (a, b) { return map[a] - map[b]; });
      return '<sup class="cites">[' + evs.map(function (ev) {
        var label = sourceKind(DEMO.refs[ev]) === 'web' ? '网页来源' : '参考文献';
        return '<a class="cite" role="button" tabindex="0" data-ev="' + ev + '" aria-label="' + label + ' ' + map[ev] + '">' + map[ev] + '</a>';
      }).join(',') + ']</sup>';
    });
  }
  var SOURCE_TYPES = { all: '全部', web: '网页', paper: '论文' };
  function sourceKind(r) { return r.kind === 'web' || (!r.kind && r.tp === 'DS/OL') ? 'web' : 'paper'; }
  function sourceKindLabel(kind) {
    return '<span class="tg source-kind">' + ic(kind === 'web' ? 'globe' : 'paper') + '<span class="source-kind-label">' + SOURCE_TYPES[kind] + '</span></span>';
  }
  function sourceUrl(r) {
    var domain = String(r.domain || '').trim();
    var candidates = [r.url, r.siteUrl, domain && 'https://' + domain];
    for (var value of candidates) {
      if (!value) continue;
      try {
        var url = new URL(value);
        if ((url.protocol === 'https:' || url.protocol === 'http:') && !url.username && !url.password) return url;
      } catch (e) { /* 继续尝试来源站点 */ }
    }
    return null;
  }
  function sourceMeta(r, url) {
    var site = r.site || r.domain || r.j || (url && url.hostname);
    var date = r.date || (sourceKind(r) === 'paper' ? r.y : '');
    return [site, date].filter(Boolean).join(' · ');
  }
  function sourceLink(url, cls, content, labelIds) {
    var label = labelIds ? ' aria-labelledby="' + esc(labelIds) + '"' : '';
    return '<a class="' + cls + ' source-link" href="' + esc(url.href) + '" target="_blank" rel="noopener noreferrer"' + label + '>' + content + '</a>';
  }
  var sourceExternal = '<span class="source-external" aria-hidden="true">' + ic('ext') + '</span>';
  /* 著录格式参考 GB/T 7714：作者. 题名[类型]. 刊名, 年, 卷(期): 页码. DOI */
  function gbt(r) {
    if (!r.au || !r.tp || !r.j || !r.y) return esc([r.title, sourceMeta(r, sourceUrl(r))].filter(Boolean).join(' · '));
    var tail = r.tp === 'J' ? '<i>' + esc(r.j) + '</i>, ' + r.y + (r.v ? ', ' + esc(r.v) : '') + (r.p ? ': ' + esc(r.p) : '') : '<i>' + esc(r.j) + '</i>, ' + r.y;
    return esc(r.au) + '. ' + esc(r.title) + '[' + esc(r.tp) + ']. ' + tail + '.' + (r.doi ? ' DOI: ' + esc(r.doi) + '.' : '');
  }
  function refCard(s, ev) {
    var r = DEMO.refs[ev], n = refMap(s)[ev], kind = sourceKind(r), url = sourceUrl(r);
    var meta = kind === 'paper' && r.au && r.j && r.y
      ? esc(r.au) + '. <i>' + esc(r.j) + '</i>, ' + esc(r.y) + (r.v ? ', ' + esc(r.v) : '') + (r.p ? ': ' + esc(r.p) : '')
      : esc(sourceMeta(r, url));
    var excerpt = r.excerpt || r.quote;
    var doi = r.doi ? '<span class="rc-f"><span class="rc-doi">DOI ' + esc(r.doi) + '</span></span>' : '';
    var title = url ? sourceLink(url, 'rc-t', esc(r.title) + sourceExternal) : '<b class="rc-t">' + esc(r.title) + '</b>';
    return '<div class="rc-h"><span class="rc-n">[' + n + ']</span>' + sourceKindLabel(kind) + (r.type && r.type !== '预印本' ? tg(r.type) : '') + '</div>' + title
      + (meta ? '<span class="rc-m">' + meta + '</span>' : '') + (excerpt ? '<q>' + esc(excerpt) + '</q>' : '') + doi;
  }
  function artBody(a) { return a.type === 'fig' ? '<figure class="fg">' + a.body + '<figcaption>' + a.cap + '</figcaption></figure>' : a.type === 'table' ? '<figure class="tbf"><figcaption>' + a.cap + '</figcaption>' + a.body + '</figure>' : a.body; }
  function embedHtml(html) { return html.replace(/<div data-embed="(\w+)"><\/div>/g, function (m, id) { return '<div class="embed xref-box" data-art-open="' + id + '">' + artBody(DEMO.arts[id]) + '</div>'; }); }
  function answerMarkup(s, html, gate) {
    return citeHtml(embedHtml(gate ? revHtml(html, gate) : html), s);
  }
  function paintDelivery(s, turn) {
    if (!turn || !turn.delivery) return;
    var container = document.querySelector('#chat-list [data-turn="' + turn.id + '"] .ans-stream');
    if (!container) return;
    var chunks = turn.delivery.chunks;
    var index = container._published || 0;
    for (; index < chunks.length; index++) {
      var packet = chunks[index];
      if (packet.startsBlock) {
        container._streamBlock = packet.html;
        container.insertAdjacentHTML('beforeend', answerMarkup(s, packet.html, turn.finalGate));
      } else {
        container._streamBlock += packet.html;
        container.lastElementChild.outerHTML = answerMarkup(s, container._streamBlock, turn.finalGate);
      }
    }
    container._published = index;
  }

  function capCard(s, key) {
    var p = key.split(':'), t = s.m.turns[+p[0]], a = t && t.att[+p[1]]; if (!a) return '';
    var h, body, kindZh;
    if (a.kind === 'skill') {
      var k = M.SK.filter(function (x) { return x.id === +a.id; })[0]; if (!k) return '';
      kindZh = '技能';
      h = '<span class="ico ' + M.skillIconColor(k) + '">' + ic(M.ICO[M.sub(k)] || 'spark') + '</span><div><b>' + esc(k.zh) + '</b><small>技能 · ' + esc(M.sub(k)) + '</small></div>';
      body = M.intro(k);
    } else if (a.kind === 'scp') {
      var q = M.scpById[String(a.id)]; if (!q) return '';
      kindZh = '连接器';
      h = M.scpIcon(q, true) + '<div><b>' + esc(q.title) + '</b><small>连接器 · ' + esc(q.domain) + '</small></div>';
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
  function artCard(id, sourceTaskId) {
    var a = DEMO.arts[id], s = sessions[sourceTaskId || cur], open = '<button type="button" class="lk" data-a="panel" data-id="' + id + '">打开' + ic('arrow') + '</button>';
    var at = s && artAt(s, id), when = at ? '<span class="rc-at" title="生成于 ' + fmtFull(at) + '">' + fmtShort(at) + ' 生成</span>' : '<span class="rc-doi"></span>';
    if (a.body && (a.type === 'fig' || a.type === 'table')) return '<div class="rc-prev">' + (s ? citeHtml(artBody(a), s) : artBody(a)) + '</div><span class="rc-f">' + when + open + '</span>';
    if (a.thumb) return '<div class="rc-prev"><span class="rc-shot"><img src="' + a.thumb + '" alt="' + esc(a.short) + '预览" loading="lazy"></span></div><span class="rc-f rc-f-name"><span class="rc-name"><b>' + esc(fileName(a)) + '</b><em>' + esc(a.meta || '') + '</em></span></span><span class="rc-f">' + when + open + '</span>';
    var t = s && s.m.turns.filter(function (x) { return x.arts && x.arts.main === id; })[0], ver = t ? artVer(t) : 0;
    var ext = (fileName(a).match(/\.(\w+)$/) || [, ''])[1].toUpperCase();
    return '<div class="rc-file">' + (a.type === 'code' ? CODE_THUMB : a.type === 'web' ? WEB_THUMB : ART_THUMB) + '<span class="art-m"><b>' + esc(fileName(a)) + (ver ? '<em>v' + ver + '</em>' : '') + '</b><small>' + (ext ? ext + ' · ' : '') + esc(a.meta || '') + '</small></span></div>'
      + '<span class="rc-f">' + when + open + '</span>';
  }
  function revHtml(html, gate) {
    var corrections = reviewCorrections(gate);
    return html.replace(/class="rev" data-rev="([\w-]+)"/g, function (m, id) {
      if (!corrections.some(function (f) { return f.id === id; })) return m;
      return 'class="rev ' + (gate.fixed[id] ? 'is-revised' : 'is-unrevised') + '" data-rev="' + id + '" role="button" tabindex="0"';
    });
  }
  function childHtml(s, x) {
    if (x.type === 'gate') return gateHtml(s, x);
    if (x.type === 'think') return thinkHtml(s, x);
    if (x.type === 'tool') return toolHtml(s, x);
    if (x.type === 'reroute') return '<div class="ln ln-static rr"><span class="si warn">' + ic('tBranch') + '</span><span>' + esc(x.text) + '</span></div>';
    if (x.type === 'confirm') return confirmHtml(s, x);
    return '';
  }
  /* 展开阶段，查看其产出的图和表。代码仍在工具详情里。 */
  function stepOuts(x) {
    var ids = [];
    x.items.forEach(function (i) { if (i.type !== 'tool') return; [i].concat(i.kids).forEach(function (k) { if (k.state === 'ok') [].concat(k.t.out || []).forEach(function (o) { if (ids.indexOf(o) < 0 && DEMO.arts[o].type !== 'code' && DEMO.arts[o].type !== 'doc') ids.push(o); }); }); });
    return ids.length ? '<div class="st-outs">' + ids.map(function (o) { var a = DEMO.arts[o]; return '<button type="button" class="art-mini xref" data-art="' + o + '">' + ic(a.ic) + '<span>' + esc(a.name) + '</span></button>'; }).join('') + '</div>' : '';
  }
  function stepMetaHtml(x) {
    var output = x.sum || x.lastResult;
    var label = x.interrupted ? '已中断' : x.stopped ? '已停止' : x.live ? '正在处理' : x.implicit && x.fails ? '未完成' : '已完成';
    var detail = '', hint = x.note;
    if (x.live) {
      var active = x.items.filter(function (item) { return item.type === 'tool' && item.state === 'running'; }).map(function (tool) { return toolActivity(tool).label; });
      var review = x.items.findLast(function (item) { return item.type === 'gate' && item.live; });
      var notice = x.items.findLast(function (item) { return item.type === 'reroute'; });
      if (review) label = '评审中 · ' + review.r.gate;
      else if (active.length > 1) label = '并行 ' + active.length + ' 项 · ' + active[0];
      else if (active.length) label = active[0] === x.title ? '运行中' : active[0];
      if (active.length > 1) detail = active.join('\n');
      if (notice) hint = notice.text;
    }
    return '<span class="st-action" title="' + esc(detail || label) + '">' + esc(label) + '</span>'
      + (output ? '<span class="st-result" title="' + esc(output) + '">' + esc(output) + '</span>' : '')
      + (hint ? '<span class="st-inline-note" title="' + esc(hint) + '" aria-label="' + esc(hint) + '">' + ic('tWarn') + '</span>' : '');
  }
  function stepBlock(s, x, id, current) {
    var open = s.ui.step[x.id] ?? current;
    var label = open ? '收起执行记录' : '展开执行记录';
    var head = '<div class="st' + (x.live ? ' live' : '') + (current ? ' is-current' : '') + '"><button type="button" class="ln ln-st st-single" data-a="step" data-id="' + x.id + '" aria-expanded="' + open + '" title="' + label + '">' + (x.live ? SPIN : '<span class="si' + (x.interrupted ? ' warn' : '') + '" aria-hidden="true">' + ic(x.interrupted ? 'tWarn' : x.stopped || x.implicit && x.fails ? 'tBan' : 'tCheck') + '</span>')
      + '<span class="st-n" title="' + esc(x.title) + '">' + esc(x.title) + '</span><span class="st-inline-meta" data-block-meta></span>' + chev(open) + '</button><div class="st-content"></div></div>';
    var body = open ? '<div class="st-b">' + x.items.map(function (item) { return childHtml(s, item); }).join('') + '</div>' + stepOuts(x) : '';
    return { id: id, html: head, meta: stepMetaHtml(x), stepBody: body };
  }
  function artIcon(a) { return ic(a.ic); }
  function artVer(t) {
    return t.review && reviewCorrections(t.review).some(function (f) { return t.review.fixed[f.id]; }) ? 2 : 1;
  }
  function artLabel(s, t) { return s.signed && t.review ? '已验收' : t.review ? '待验收' : (t.finalGate && t.finalGate.live) ? '评审中' : '未评审'; }
  /* 主产物缩略图：一页纸，标题条 + 三行正文 + 一组小柱状图 */
  var ART_THUMB = '<span class="art-th" aria-hidden="true"><svg viewBox="0 0 30 40"><rect class="pg" x=".5" y=".5" width="29" height="39" rx="2.5"/><rect class="hd" x="5" y="5" width="14" height="2.4" rx="1"/><rect class="ln" x="5" y="10" width="20" height="1.6" rx=".8"/><rect class="ln" x="5" y="13.5" width="20" height="1.6" rx=".8"/><rect class="ln" x="5" y="17" width="14" height="1.6" rx=".8"/><rect class="br" x="6" y="28" width="3.4" height="6" rx=".6"/><rect class="br" x="11.4" y="25" width="3.4" height="9" rx=".6"/><rect class="br" x="16.8" y="22" width="3.4" height="12" rx=".6"/><rect class="ln" x="5" y="34.6" width="20" height="1" rx=".5"/></svg></span>';
  /* 结构文件缩略图：一条螺旋飘带 + 两个标记位点 */
  var MOL_THUMB = '<span class="art-th is-mol" aria-hidden="true"><svg viewBox="0 0 30 40"><rect class="pg" x=".5" y=".5" width="29" height="39" rx="2.5"/><path class="rb" d="M6 30c3-6 6 2 9-4s6 2 9-4M6 21c3-6 6 2 9-4s6 2 9-4"/><circle class="hl" cx="12" cy="27" r="1.8"/><circle class="hl" cx="20" cy="15" r="1.8"/></svg></span>';
  /* 产物卡：使用通用文件提示，不依赖分类或数量统计；其余产物从「查看全部」进入。 */
  /* 没有主产物时的缩略图：三张错开的小文件（文档、图、结构），表示“一组文件” */
  var ALL_THUMB = '<span class="art-th is-all" aria-hidden="true"><svg viewBox="0 0 40 40">'
    + '<g transform="rotate(-12 13 30)"><rect class="pg" x="3" y="8" width="20" height="26" rx="2"/><rect class="ln" x="6.5" y="13" width="13" height="1.4" rx=".7"/><rect class="ln" x="6.5" y="16.5" width="13" height="1.4" rx=".7"/><rect class="ln" x="6.5" y="20" width="9" height="1.4" rx=".7"/></g>'
    + '<g transform="rotate(10 27 30)"><rect class="pg" x="17" y="8" width="20" height="26" rx="2"/><circle class="br" cx="23.5" cy="17" r="2"/><circle class="br" cx="30.5" cy="15" r="1.6"/><circle class="br" cx="28" cy="23" r="2.2"/><path class="lk" d="M23.5 17L30.5 15M30.5 15L28 23M23.5 17L28 23"/></g>'
    + '<g><rect class="pg" x="10" y="5" width="20" height="28" rx="2"/><rect class="hd" x="13.5" y="9" width="9" height="1.8" rx=".8"/><rect class="br" x="14" y="22" width="2.6" height="6" rx=".5"/><rect class="br" x="18.6" y="19" width="2.6" height="9" rx=".5"/><rect class="br" x="23.2" y="16" width="2.6" height="12" rx=".5"/></g>'
    + '</svg></span>';
  function artsHtml(s, t) {
    var main = DEMO.arts[t.arts.main], hasMore = t.outs.some(function (id) { return id !== t.arts.main; });
    /* 这一轮没有确定的主产物（例如只产出了几种同等重要的文件）：整张卡片就是「查看全部产物」的入口，不再分上下两部分 */
    if (!main) {
      return '<div class="art-box is-all"><button type="button" class="art" data-a="open-kind" data-id="art" data-tabbar="1" data-list="1" aria-label="查看本次生成的全部文件">' + ALL_THUMB
        + '<span class="art-m"><b>本次生成的文件</b><small>在工作空间中查看</small></span>'
        + '<span class="art-all-t">查看全部</span><span class="art-go is-on" aria-hidden="true">' + ic('tChev') + '</span></button></div>';
    }
    return '<div class="art-box"><button type="button" class="art" data-a="panel" data-id="' + t.arts.main + '">' + (main.type === 'struct' ? MOL_THUMB : ART_THUMB) + '<span class="art-m"><b>' + esc(main.name) + '<em>v' + artVer(t) + '</em></b><small>' + (/\.(\w+)$/.test(main.name) ? main.name.match(/\.(\w+)$/)[1].toUpperCase() + ' · ' : '') + esc(main.meta) + '</small></span>' + '<span class="art-go" aria-hidden="true">' + ic('tChev') + '</span></button>'
      + (hasMore ? '<button type="button" class="art-more" data-a="open-kind" data-id="art" data-tabbar="1" data-list="1"><span>本次生成的文件</span><span class="art-all">查看全部' + chev(false) + '</span></button>' : '') + '</div>';
  }
  /* 回答身份：Logo + 这一轮实际使用的模型。按轮次记录，切换模型不影响历史回答 */
  /* 「默认」按任务自动选择，演示里落到书生-S2；其他模型直接显示名称（旧对话里的「深度推理 / 快速」也保留映射） */
  var MODEL_NAME = { '默认': '书生-S2', '深度推理': '书生-S2 · 深度推理', '快速': '书生-S2 · 快速' };
  function asHead(s, t, hasProcess) {
    var sum = '';
    var clockId = t.status === 'running' && s.mode !== 'quick' ? 'elapsed-' + t.id : '';
    var elapsed = clockId ? '<span class="sum-elapsed" id="' + clockId + '" data-clock title="本轮用时"></span>' : '';
    if (t.status === 'running') {
      var label = s.scenario === 'hitl' && s.state === 'confirm' ? '等你处理' : s.m.reviewing ? '评审中' : '运行中';
      sum = '<span class="ln ln-sum is-static"><span class="sum-t is-run">' + label + '</span>' + elapsed + '</span>';
    } else if (t.procDone && hasProcess) {
      var dur = (t.simEnd === null ? s.m.sim : t.simEnd) - t.simStart, verb = t.status === 'interrupted' ? '已中断' : t.status === 'stopped' ? '已停止' : '已完成';
      sum = '<span class="ln ln-sum is-static"><span class="sum-t' + (t.status === 'done' ? ' is-done' : '') + '">' + verb + ' · ' + fmt(dur) + '</span></span>';
    }
    var cloud = t.runAt === 'cloud' ? '<span class="as-run">' + ic('cloud') + esc(t.sshHost || '云端') + '</span>' : '';
    return '<div class="as-h"><span class="as-logo">' + (window.LOGO_TILT || '书生·端砚') + '</span><span class="as-model"><span title="这一轮使用的模型">' + esc(MODEL_NAME[t.model] || t.model) + '</span>' + cloud + '</span>' + sum + '</div>';
  }
  /* 回复末尾的操作：复制、重新生成、赞踩和更多 */
  function actBtn(a, id, icon, label, on) { return '<button type="button" class="act-b' + (on ? ' on' : '') + (a === 'act-copy' && icon === 'tCheck' ? ' is-copied' : '') + '" data-a="' + a + '" data-id="' + id + '" data-tip="' + label + '" aria-label="' + label + '"' + (on === undefined ? '' : ' aria-pressed="' + !!on + '"') + (a === 'act-down' ? ' aria-haspopup="dialog" aria-controls="reply-feedback" aria-expanded="' + !!(replyFeedbackContext && replyFeedbackContext.sessionId === cur && replyFeedbackContext.turnId === id) + '"' : '') + '>' + ic(icon) + '</button>'; }
  /* 回答的生成时间：实时对话在首次完成时记录，演示对话用固定时间 */
  var SEED_AT = new Date(2026, 10, 8, 16, 42).getTime();
  function turnAt(s, t) {
    if (s.seed && s.scenario !== 'hitl' && s.scenario !== REMOTE.scenario) return SEED_AT;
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
    if (r.kind === 'skill') { var k = M.SK.find(function (x) { return x.id === +r.id; }); return M.skillAvailable(k) && { ico: '<span class="ico ' + M.skillIconColor(k) + '">' + ic(M.ICO[M.sub(k)] || 'spark') + '</span>', name: k.zh, kind: '技能 · ' + M.sub(k), intro: M.intro(k) }; }
    if (r.kind === 'scp') { var q = M.scpById[String(r.id)]; return q && { ico: M.scpIcon(q, true), name: q.title, kind: '连接器 · ' + q.domain, intro: M.SI[q.id] || q.domain }; }
    var g = M.installableAgents.find(function (x) { return x.id === r.id; }); return g && { ico: '<span class="avatar2 ' + M.CLR[g.suite] + '">' + ic(g.ic) + '</span>', name: g.name, kind: '智能体 · ' + M.SUITE_N[g.suite], intro: g.desc };
  }
  function recHtml(s, t) {
    var added = M.added(), list = t.recs.map(function (r) { return { r: r, x: recInfo(r), on: !!added[recKey(r)] }; }).filter(function (o) { return o.x; }).slice(0, 3);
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
  /* 少量附件可以直接点开，批量附件通过本轮的文件列表浏览。 */
  function upHtml(s, att, round) {
    var ups = window.INPUT_FILES.groups(att);
    var references = att.filter(function (a) { return a.kind === 'file'; });
    if (!ups.length && !references.length) return '';
    var batch = ups.length > 3;
    var cards = (batch ? ups.slice(0, 2) : ups).map(function (group) {
      var a = group.files[0];
      return '<button type="button" class="fcard is-sent" data-a="' + (group.folder ? 'input-folder' : 'input-open') + '" data-id="' + esc(group.id) + '" data-round="' + (group.folder || batch ? round : '') + '" data-file-name="' + esc(group.name) + '" title="' + esc(group.name) + '" aria-label="' + (group.folder ? '打开文件夹 ' : '预览 ') + esc(group.name) + '">' + (group.folder ? '<span class="f-folder-icon">' + ic('folder') + '</span>' : S.fileIcon(a.ext)) + '<span class="f-n"><b>' + esc(group.name) + '</b></span>' + (group.folder ? '<small class="f-folder-count">' + group.files.length + ' 个文件</small>' : '') + '</button>';
    }).join('');
    var more = batch ? '<button type="button" class="fcard is-sent ub-batch" data-a="input-batch" data-id="' + round + '" aria-label="查看第 ' + round + ' 轮的 ' + ups.length + ' 个附件">' + ic('tFiles') + '<span>共 ' + ups.length + ' 个附件</span>' + ic('tChev') + '</button>' : '';
    var referenceCards = references.map(function (a) {
      var artifact = referenceArtifact(s, a);
      var input = a.refKind === 'upload' && (!a.sourceTaskId || a.sourceTaskId === s.id) && inputFilesOf(s).some(function (item) { return item.key === a.uploadId; });
      var tag = artifact || input ? 'button' : 'span';
      var action = '';
      if (artifact) action = ' data-art="' + esc(artifact) + '" data-art-task="' + esc(a.sourceTaskId || s.id) + '" data-art-open="' + esc(artifact) + '"';
      else if (input) action = ' data-a="input-open" data-id="' + esc(a.uploadId) + '" data-round=""';
      var source = a.sourceTaskTitle ? '来自任务：' + a.sourceTaskTitle : '来自当前任务';
      return '<' + tag + (tag === 'button' ? ' type="button"' : '') + ' class="fcard is-sent' + (artifact ? ' is-art' : '') + '"' + action + ' title="' + esc(a.name + '\n' + source) + '" aria-label="' + esc(a.name + ' · ' + source) + '">' + S.fileIcon(window.INPUT_FILES.extension(a)) + '<span class="f-n"><b>' + esc(a.name) + '</b></span></' + tag + '>';
    }).join('');
    return '<div class="ub-files' + (batch ? ' is-batch' : '') + (references.length ? ' has-refs' : '') + '">' + cards + more + referenceCards + '</div>';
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
  /* 点踩原因是可选补充，关闭浮层不撤销点踩；沿用每轮 fb 的本机持久化。 */
  var REPLY_REASONS = [
    ['factual', '幻觉 / 事实错误'], ['incomplete', '不完整 / 被截断'],
    ['instructions', '没遵循我的要求'], ['loop', '卡住 / 原地循环'],
    ['failed', '任务中断 / 失败'], ['slow', '太慢'],
    ['format', '格式 / 排版乱'], ['other', '其他问题']
  ];
  var replyFeedback = null, replyFeedbackContext = null;
  function replyFeedbackAnchor(context) {
    if (!context || context.sessionId !== cur) return null;
    return Array.from($('chat-list').querySelectorAll('[data-a="act-down"]')).find(function (b) { return b.dataset.id === context.turnId; }) || null;
  }
  function closeReplyFeedback(restoreFocus) {
    var anchor = replyFeedbackAnchor(replyFeedbackContext);
    if (anchor) anchor.setAttribute('aria-expanded', 'false');
    replyFeedbackContext = null;
    if (replyFeedback) replyFeedback.hidden = true;
    if (restoreFocus && anchor) anchor.focus({ preventScroll: true });
  }
  function positionReplyFeedback() {
    if (!replyFeedbackContext || !replyFeedback || replyFeedback.hidden) return;
    var anchor = replyFeedbackAnchor(replyFeedbackContext);
    if (!anchor) { closeReplyFeedback(); return; }
    var r = anchor.getBoundingClientRect(), stream = $('chat-stream').getBoundingClientRect();
    if (r.bottom <= stream.top || r.top >= stream.bottom || r.right <= stream.left || r.left >= stream.right) { closeReplyFeedback(); return; }
    var w = replyFeedback.offsetWidth, h = replyFeedback.offsetHeight, above = r.top - h - 10 >= 8;
    var left = Math.max(8, Math.min(innerWidth - w - 8, r.left - 12));
    replyFeedback.style.left = left + 'px';
    replyFeedback.style.top = Math.max(8, Math.min(innerHeight - h - 8, above ? r.top - h - 10 : r.bottom + 10)) + 'px';
  }
  function openReplyFeedback(s, turnId, keyboard) {
    closeReplyFeedback();
    var feedback = s.fb[turnId];
    if (!feedback || feedback.rate !== 'down') return;
    if (!replyFeedback) {
      replyFeedback = document.createElement('div'); replyFeedback.id = 'reply-feedback';
      replyFeedback.className = 'reply-feedback'; replyFeedback.hidden = true;
      replyFeedback.setAttribute('role', 'dialog'); replyFeedback.setAttribute('aria-labelledby', 'reply-feedback-title');
      document.body.appendChild(replyFeedback);
      replyFeedback.addEventListener('click', function (event) {
        var context = replyFeedbackContext; if (!context) return;
        if (event.target.closest('[data-rf-close]')) { closeReplyFeedback(true); return; }
        var reason = event.target.closest('[data-rf-reason]');
        if (reason) {
          var key = reason.dataset.rfReason, at = context.reasons.indexOf(key);
          if (at < 0) context.reasons.push(key); else context.reasons.splice(at, 1);
          reason.setAttribute('aria-pressed', at < 0 ? 'true' : 'false');
          replyFeedback.querySelector('[data-rf-submit]').disabled = !context.reasons.length;
          return;
        }
        if (event.target.closest('[data-rf-submit]') && context.reasons.length) {
          var owner = sessions[context.sessionId], record = owner && owner.fb[context.turnId];
          if (!owner || owner.id !== cur || !record || record.rate !== 'down') { closeReplyFeedback(); return; }
          record.reasons = context.reasons.slice(); record.reasonAt = Date.now(); save(true);
          closeReplyFeedback(true); M.toast('感谢反馈，已记录你的选择');
        }
      });
      document.addEventListener('pointerdown', function (event) {
        if (replyFeedbackContext && !replyFeedback.contains(event.target)) closeReplyFeedback();
      });
      document.addEventListener('keydown', function (event) {
        if (replyFeedbackContext && event.key === 'Escape') { event.preventDefault(); closeReplyFeedback(true); }
      });
      document.addEventListener('scroll', positionReplyFeedback, true);
      window.addEventListener('resize', positionReplyFeedback);
      window.addEventListener('hashchange', function () { closeReplyFeedback(); });
    }
    var selected = (feedback.reasons || []).filter(function (key) { return REPLY_REASONS.some(function (reason) { return reason[0] === key; }); });
    replyFeedbackContext = { sessionId: s.id, turnId: turnId, reasons: selected.slice() };
    replyFeedback.innerHTML = '<div class="reply-feedback-head"><h3 id="reply-feedback-title">请选择不满意的原因</h3><button type="button" class="reply-feedback-close" data-rf-close aria-label="关闭反馈原因">' + ic('close') + '</button></div>'
      + '<div class="reply-feedback-reasons" role="group" aria-label="不满意的原因，可多选">' + REPLY_REASONS.map(function (reason) {
        return '<button type="button" data-rf-reason="' + reason[0] + '" aria-pressed="' + (selected.indexOf(reason[0]) >= 0) + '">' + reason[1] + '</button>';
      }).join('') + '</div>'
      + '<button type="button" class="reply-feedback-submit" data-rf-submit' + (selected.length ? '' : ' disabled') + '>提交反馈</button>';
    replyFeedback.hidden = false;
    var anchor = replyFeedbackAnchor(replyFeedbackContext);
    if (anchor) anchor.setAttribute('aria-expanded', 'true');
    if (S.hideTooltip) S.hideTooltip();
    positionReplyFeedback();
    if (keyboard && !replyFeedback.hidden) replyFeedback.querySelector('[data-rf-reason]').focus({ preventScroll: true });
  }
  function replyCopyButton(s, turnId) {
    return s.id === cur ? Array.from($('chat-list').querySelectorAll('[data-a="act-copy"]')).find(function (b) { return b.dataset.id === turnId; }) || null : null;
  }
  function paintReplyCopy(button, copied) {
    if (!button) return;
    button.innerHTML = ic(copied ? 'tCheck' : 'copy');
    button.classList.toggle('is-copied', copied);
    button.setAttribute('data-tip', copied ? '已复制' : '复制回答');
    button.setAttribute('aria-label', copied ? '已复制' : '复制回答');
  }
  function replyCopied(s, turnId) {
    var states = s.ui.copyFeedback || (s.ui.copyFeedback = {}), previous = states[turnId];
    if (previous) clearTimeout(previous.timer);
    var state = states[turnId] = { until: Date.now() + 2000 };
    state.anchor = replyCopyButton(s, turnId); paintReplyCopy(state.anchor, true);
    if (state.anchor && S.showTooltip) S.showTooltip(state.anchor);
    state.timer = setTimeout(function () {
      if (states[turnId] !== state) return;
      delete states[turnId];
      var button = replyCopyButton(s, turnId); paintReplyCopy(button, false);
      if (S.refreshTooltip) S.refreshTooltip(state.anchor, button);
    }, 2000);
  }
  function actHtml(s, t, past) {
    var f = s.fb[t.id] || {}, at = fmtAt(turnAt(s, t)), menuId = 'act-menu-' + esc(t.id);
    var copied = s.ui.copyFeedback && s.ui.copyFeedback[t.id] && s.ui.copyFeedback[t.id].until > Date.now();
    /* past：较早的回答，操作栏平时隐藏、悬停在这一轮回答上时出现，且没有「重新生成」 */
    return '<div class="act-bar' + (past ? ' is-past' : '') + '" role="group" aria-label="回复操作">' + actBtn('act-copy', t.id, copied ? 'tCheck' : 'copy', copied ? '已复制' : '复制回答') + (past ? '' : actBtn('act-regen', t.id, 'tReplay', '重新生成')) + '<i></i>'
      + actBtn('act-up', t.id, 'tThumbUp', '有帮助', f.rate === 'up') + actBtn('act-down', t.id, 'tThumbDown', '没有帮助', f.rate === 'down')
      + '<span class="act-more"><button type="button" class="act-b" data-a="act-more" aria-label="更多回复操作" aria-expanded="false" aria-controls="' + menuId + '">' + ic('tMore') + '</button>'
      + '<span class="act-menu" id="' + menuId + '" hidden><span class="act-menu-in"><button type="button" class="me-i" data-a="act-feedback" data-id="' + esc(t.id) + '">' + ic('flag') + '意见反馈</button></span></span></span>'
      + '<time class="act-at" datetime="' + at.replace(' ', 'T') + '">' + at + '</time></div>';
  }
  /* 复制的是当前结论：按修订状态取值，不带引用角标和内嵌图表 */
  function answerText(t) {
    var box = document.createElement('div'); box.innerHTML = t.answer;
    [].forEach.call(box.querySelectorAll('.rev'), function (r) {
      var revised = t.review && t.review.fixed[r.dataset.rev];
      var hidden = r.querySelector(revised ? 'del' : 'ins');
      if (hidden) hidden.remove();
    });
    [].forEach.call(box.querySelectorAll('.cite,[data-embed]'), function (n) { n.remove(); });
    return [].map.call(box.querySelectorAll('h3,p,li,tr,pre'), function (n) {
      if (n.tagName === 'LI') return '- ' + n.textContent;
      if (n.tagName === 'TR') return [].map.call(n.children, function (c) { return c.textContent; }).join('\t');
      return n.textContent;
    }).join('\n\n') || box.textContent;
  }
  function pendingDecision(item) {
    return item.type === 'confirm' && !item.ans && !item.dead;
  }
  function interruptionHtml(t, latest) {
    var reason = esc(t.interruption.reason) + (t.calls ? '执行记录已保留。' : '');
    if (!latest) return '<p class="ans-n">任务已中断。' + reason + '</p>';
    return '<section class="interrupt-card" aria-label="任务已中断">'
      + '<span class="interrupt-icon" aria-hidden="true">' + ic('serverBreak') + '</span>'
      + '<div class="interrupt-text"><h3>任务已中断</h3><p>' + reason + '</p></div>'
      + '<div class="interrupt-actions"><button type="button" class="lk interrupt-retry" data-a="interrupt-retry" data-id="' + t.id + '">重新尝试</button>'
      + '<button type="button" class="interrupt-feedback" data-a="interrupt-feedback" data-id="' + t.id + '">反馈问题</button></div></section>';
  }
  function latestThinking(t) {
    var latest = null;
    walk(t, function (x) { if (x.type === 'think' && (x.text || x.live) && (!latest || x.number > latest.number)) latest = x; });
    return latest;
  }
  function isThinking(t, x) {
    return !!(x && !x.handedOff && t.status === 'running' && !t.procDone && !t.running.length && !t.items.some(pendingDecision) && !Object.values(t.gates).some(function (gate) { return gate.live; }));
  }
  function thinkingDetail(s, t) {
    var current = latestThinking(t);
    if (current && current.text && isThinking(t, current)) return current;
    var pinned = s.ui.thinkingPinned[t.id], item = pinned && findThink(t, pinned);
    return item && s.ui.thinking[pinned] === true ? item : current;
  }
  function thinkingDetailsOpen(s, t, x) {
    if (!x) return false;
    if (Object.prototype.hasOwnProperty.call(s.ui.thinking, x.id)) return s.ui.thinking[x.id];
    return isThinking(t, x);
  }
  // 思考详情附着在原有运行状态入口下；流式更新只追加文本，不重建入口或滚动区域。
  function paintThinking(s) {
    if (s.id !== cur) return;
    $('chat-list').querySelectorAll('[data-run-think]').forEach(function (content) {
      var t = s.m.turns.find(function (turn) { return turn.id === content.dataset.runThink; }); if (!t) return;
      var current = latestThinking(t), x = thinkingDetail(s, t), text = content.querySelector('.run-think-text'), button = content.previousElementSibling;
      var hasProcess = t.items.some(function (item) { return item.type !== 'think' && !pendingDecision(item); });
      var detailAction = !!x && (isThinking(t, current) || !hasProcess), open = thinkingDetailsOpen(s, t, x) && !!x.text;
      button.dataset.thinkingId = detailAction ? x.id : '';
      button.title = detailAction ? '思考详情' : '执行记录';
      button.setAttribute('aria-expanded', detailAction ? open : !!s.ui.proc[t.id]);
      if (detailAction) button.setAttribute('aria-controls', content.id); else button.removeAttribute('aria-controls');
      content.hidden = !open;
      if (!x) return;
      if (text.dataset.thinkingId !== x.id) { text.dataset.thinkingId = x.id; text.textContent = ''; text._value = ''; text._follow = true; text._scroll = 0; }
      var previous = text._value || '';
      if (previous !== x.text) {
        if (x.text.indexOf(previous) === 0 && text.firstChild && text.firstChild.nodeType === 3) text.firstChild.appendData(x.text.slice(previous.length));
        else text.textContent = x.text;
        text._value = x.text;
      }
      if (!open) return;
      var selection = window.getSelection(), reading = selection && !selection.isCollapsed && text.contains(selection.anchorNode);
      if (text._follow !== false && !reading) text.scrollTop = text.scrollHeight; else text.scrollTop = text._scroll || 0;
      content.classList.toggle('can-scroll-up', text.scrollTop > 1);
      content.classList.toggle('can-scroll-down', text.scrollHeight - text.clientHeight - text.scrollTop > 1);
    });
  }
  function queueThinkingPaint(s) {
    if (s.id !== cur || s.thinkingFrame) return;
    s.thinkingFrame = requestAnimationFrame(function () { s.thinkingFrame = 0; if (s.id === cur) { paintThinking(s); toEnd(); updateBottom(); } });
  }
  function activityBlock(s, t, hasProcess) {
    var open = !!s.ui.proc[t.id];
    var review = !t.procDone && Object.values(t.gates).findLast(function (gate) { return gate.live; });
    var activity = !t.procDone && (review ? { label: review.r.gate, icon: 'tShield' } : t.running.length ? toolActivity(t.running[0]) : t.lastActivity);
    var detail = thinkingDetail(s, t), thinking = isThinking(t, latestThinking(t)), detailAction = !!detail && (thinking || !hasProcess);
    var label = thinking ? '正在思考' : !hasProcess && detail ? '思考详情' : activity ? activity.label : open ? '收起执行记录' : '查看执行记录';
    var icon = thinking ? 'tMore' : activity ? activity.icon : 'paper';
    var indicator = '<span class="si" aria-hidden="true">' + ic(icon) + '</span>';
    var content = indicator + '<span class="run-label" title="' + esc(label) + '">' + esc(label) + '</span>';
    return {
      id: t.id + '-activity',
      html: '<button type="button" class="ln ln-run" data-a="proc" data-id="' + t.id + '" title="执行记录"><span class="run-meta" data-block-meta></span>' + chev(false) + '</button>'
        + '<div class="run-think" id="run-think-' + t.id + '" data-run-think="' + t.id + '" hidden><div class="run-think-text" role="region" aria-label="思考详情" aria-live="off" tabindex="0"></div></div>',
      meta: content + (thinking || activity ? '<span class="run-highlight" aria-hidden="true">' + content + '</span>' : ''),
      expanded: detailAction ? thinkingDetailsOpen(s, t, detail) : open
    };
  }
  function blocks(s) {
    var out = [];
    if (s.scenario === 'hitl' && window.HITL_DEMO) out.push({ id: 'hitl-demo-notice', html: HITL_DEMO.banner(s) });
    if (s.scenario === REMOTE.scenario && !s.m.turns.length) out.push({ id: 'remote-demo-intro', html: REMOTE.intro() });
    s.m.turns.forEach(function (t, ti) {
      /* 提问气泡：超过 6 行默认折起（底部模糊渐隐），悬停时右下角出现展开按钮，气泡下方出现发送时间和复制 */
      var uo = !!(s.ui.uexp && s.ui.uexp[t.id]);
      var tags = t.att.map(function (a, ai) {
        if (a.kind === 'upload' || a.kind === 'file' || INLINE_MENTIONS.hasInline(t.user, a)) return '';
        var capability = a.kind === 'skill' || a.kind === 'scp' || a.kind === 'agent';
        return capability ? INLINE_MENTIONS.bubblePill(a.kind, a.name, ti + ':' + ai) : '<span class="tag">' + esc(a.name) + '</span>';
      }).join('');
      out.push({ id: t.id + '-u', cls: 'cb-u', html: '<div class="ub-col">' + upHtml(s, t.att, ti + 1) + '<div class="ub' + (uo ? ' is-open' : '') + '">' + (tags ? '<div class="ub-att">' + tags + '</div>' : '') + '<div class="ub-x">' + window.INLINE_MENTIONS.html(t.user, t.att, { capPrefix: ti }) + '</div>'
        + '<button type="button" class="ub-more" data-a="u-exp" data-id="' + t.id + '" aria-expanded="' + uo + '" aria-label="' + (uo ? '收起问题' : '展开完整问题') + '" data-tip="' + (uo ? '收起' : '展开完整问题') + '">' + ic('caret') + '</button></div>'
        + '<div class="ub-meta"><time>' + fmtShort(turnAt(s, t)) + '</time><button type="button" class="ub-copy" data-a="u-copy" data-id="' + t.id + '" aria-label="复制问题" data-tip="复制">' + ic('copy') + '</button></div></div>' });
      var from = out.length;
      var hasProcess = t.items.some(function (x) { return x.type !== 'think' && !pendingDecision(x); });
      var showItems = !!s.ui.proc[t.id];
      out.push({ id: t.id + '-h', html: asHead(s, t, hasProcess) });
      if (hasProcess || latestThinking(t)) out.push(activityBlock(s, t, hasProcess));
      var currentStep = !t.procDone && currentStepOf(t);
      t.items.forEach(function (x, i) {
        var id = t.id + '-' + i;
        if (x.type === 'think' || (!showItems && !pendingDecision(x) && !(x.type === 'confirm' && x.c.hitl))) return;
        out.push(x.type === 'step' ? stepBlock(s, x, id, x === currentStep) : { id: id, html: childHtml(s, x) });
      });
      if (showItems && t.finalGate && t.finalGate.live) out.push({ id: t.id + '-review-live', html: gateHtml(s, t.finalGate) });
      if (t.answer) out.push({ id: t.id + '-a', cls: 'cb-a', html: '<div class="ans ' + (t.review ? 'view-' + s.ui.view : 'is-draft') + '">' + answerMarkup(s, t.answer, t.review) + '</div>' });
      else if (t.delivery) out.push({ id: t.id + '-a', cls: 'cb-a', html: '<div class="ans ans-stream ' + (t.finalGate ? 'view-' + s.ui.view : 'is-draft') + '" aria-busy="true"></div>' });
      var sourceCount = t.answer && answerRefIds(t).length;
      if (sourceCount) out.push({ id: t.id + '-sources', html: '<button type="button" class="ln ln-run turn-sources" data-a="turn-sources" data-id="' + t.id + '" aria-controls="chat-panel" aria-label="查看第 ' + (ti + 1) + ' 轮的 ' + sourceCount + ' 条参考来源"><span class="run-meta"><span class="si">' + ic('book') + '</span><span>参考来源</span><span class="source-count">' + sourceCount + ' 条</span></span>' + chev(false) + '</button>' });
      if (t.arts) out.push({ id: t.id + '-arts', html: artsHtml(s, t) });
      if (t.review) out.push({ id: t.id + '-fg', html: gateHtml(s, t.review) });
      /* 调用过工具、但没有经过评审的回答，提醒对照来源核查；纯文字回答不加说明 */
      if (t.status === 'done' && t.answer && !t.review && t.calls) out.push({ id: t.id + '-n', html: '<p class="ans-n">回答和产物未经独立评审，数值请对照来源核查</p>' });
      if (t.status === 'stopped') out.push({ id: t.id + '-st', html: '<p class="ans-n">任务已停止，已完成的步骤仍保留在过程记录中。可以继续输入新的要求。</p>' });
      if (t.interruption) out.push({ id: t.id + '-interrupted', html: interruptionHtml(t, ti === s.m.turns.length - 1) });
      /* 回复操作栏：最后一轮成功完成的回答后面常显；更早的成功回答只在悬停这一轮回答时出现，且不带「重新生成」 */
      if (t.answer && t.status === 'done') out.push({ id: t.id + '-act', html: actHtml(s, t, ti !== s.m.turns.length - 1) });
      /* 墨点余额不足：不打断正在跑的任务，等最后一轮完整跑完、操作栏出来之后再提示 */
      if (s.quota && t.status === 'done' && ti === s.m.turns.length - 1) out.push({ id: t.id + '-q', html: quotaHtml(s) });
      /* 推荐工具只跟在最新一轮回答后面；用户继续追问后就不再显示 */
      if (t.recs && t.status === 'done' && ti === s.m.turns.length - 1) out.push({ id: t.id + '-rec', cls: 'cb-rec', html: recHtml(s, t) });
      // 当前轮只有回复头部时，用圆点占位，直到首个可见内容出现。
      if (t.status === 'running' && out.length === from + 1) out.push({ id: t.id + '-loading', html: REPLY_LOADER });
      for (var k = from; k < out.length; k++) out[k].turn = t.id;   /* 标出属于这一轮回答的各块，悬停时据此显示操作栏 */
    });
    return out;
  }
  function patchStepBody(content, html) {
    var codePositions = new Map(), focused = document.activeElement;
    content.querySelectorAll('.tl-code').forEach(function (block) {
      var pre = block.querySelector('pre'), focus = block.contains(focused) ? (focused === pre ? 'pre' : '.cb-copy') : '';
      if (pre.scrollLeft || pre.scrollTop || focus) codePositions.set(block.closest('[data-tool]').dataset.tool, { left: pre.scrollLeft, top: pre.scrollTop, focus: focus });
    });
    content.innerHTML = html;
    if (!codePositions.size) return;
    content.querySelectorAll('.tl-code').forEach(function (block) {
      var pos = codePositions.get(block.closest('[data-tool]').dataset.tool);
      if (!pos) return;
      var pre = block.querySelector('pre');
      pre.scrollLeft = pos.left; pre.scrollTop = pos.top;
      if (pos.focus) block.querySelector(pos.focus).focus({ preventScroll: true });
    });
  }
  function patch(box, list) {
    var prev = box._m || {}, next = {}, ref = box.firstChild;
    list.forEach(function (b) {
      var rec = prev[b.id];
      if (!rec) { var el = document.createElement('div'); el.className = 'cb' + (b.cls ? ' ' + b.cls : ''); el.innerHTML = b.html; rec = { el: el, html: b.html }; }
      else if (rec.html !== b.html) { rec.el.innerHTML = b.html; rec.html = b.html; rec.stepBody = undefined; rec.meta = undefined; }
      if (b.meta !== undefined && rec.meta !== b.meta) {
        rec.el.querySelector('[data-block-meta]').innerHTML = b.meta;
        rec.meta = b.meta;
      }
      if (b.expanded !== undefined && rec.expanded !== b.expanded) {
        rec.el.firstElementChild.setAttribute('aria-expanded', b.expanded);
        rec.expanded = b.expanded;
      }
      if (b.stepBody !== undefined && rec.stepBody !== b.stepBody) {
        patchStepBody(rec.el.querySelector('.st-content'), b.stepBody);
        rec.stepBody = b.stepBody;
      }
      if (b.turn) rec.el.setAttribute('data-turn', b.turn); else rec.el.removeAttribute('data-turn');
      next[b.id] = rec;
      if (rec.el === ref) ref = ref.nextSibling; else box.insertBefore(rec.el, ref);
    });
    Object.keys(prev).forEach(function (k) { if (!next[k]) prev[k].el.remove(); });
    box._m = next;
    updateThinkingRecordFades(box);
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
  function bindTurnNavigation(stream, messages) {
    var nav = $('chat-turn-nav'), rail = nav.querySelector('ol'), preview = $('chat-turn-preview');
    var title = preview.querySelector('strong'), excerpt = preview.querySelector('p');
    var session, buttons = [], active = -1, anchor = null, hideTimer, frame = 0, jump = null;
    function question(turn) { return (turn.user || '').replace(/\s+/g, ' ').trim() || session.title; }
    function questionBlock(index) {
      var turn = session.m.turns[index];
      return turn && messages._m[turn.id + '-u']?.el;
    }
    function hidePreview() {
      clearTimeout(hideTimer);
      if (anchor) anchor.removeAttribute('aria-describedby');
      anchor = null; preview.hidden = true;
    }
    function previewPosition() {
      if (!anchor) return;
      var box = nav.getBoundingClientRect(), target = anchor.getBoundingClientRect(), bounds = rail.getBoundingClientRect();
      if (target.bottom <= bounds.top || target.top >= bounds.bottom) { hidePreview(); return; }
      var y = target.top - box.top + (target.height - preview.offsetHeight) / 2;
      preview.style.top = Math.max(0, Math.min(y, box.height - preview.offsetHeight)) + 'px';
    }
    function previewText() {
      if (!anchor) return;
      var turn = session.m.turns[Number(anchor.dataset.turnIndex)];
      var answer = messages._m[turn.id + '-a']?.el.querySelector('.ans');
      var text = (answer?.innerText || '').replace(/\s+/g, ' ').trim();
      title.textContent = question(turn);
      excerpt.textContent = text.length > 200 ? text.slice(0, 200).trimEnd() + '…' : text || (turn.status === 'running' ? '等待模型回复…' : '本轮暂无回复');
      previewPosition();
    }
    function showPreview(button) {
      hidePreview();
      anchor = button; preview.hidden = false;
      anchor.setAttribute('aria-describedby', preview.id);
      previewText();
    }
    function hideLater() { clearTimeout(hideTimer); hideTimer = setTimeout(hidePreview, 160); }
    function mark(index) {
      if (index === active) return;
      buttons[active]?.removeAttribute('aria-current'); active = index;
      var button = buttons[index];
      button.setAttribute('aria-current', 'location');
      var r = button.getBoundingClientRect(), box = rail.getBoundingClientRect();
      if (r.top < box.top) rail.scrollTop += r.top - box.top;
      else if (r.bottom > box.bottom) rail.scrollTop += r.bottom - box.bottom;
    }
    function update() {
      if (frame || nav.hidden) return;
      frame = requestAnimationFrame(function () {
        frame = 0;
        if (nav.hidden || !nav.offsetWidth) return;
        var top = stream.scrollTop;
        if (jump && jump.top !== top) jump = null;
        var atBottom = top > 1 && stream.scrollHeight - stream.clientHeight - top < 2;
        var threshold = stream.getBoundingClientRect().top + 28;
        var index = jump ? jump.index : atBottom ? buttons.length - 1 : buttons.findLastIndex(function (_, i) { return questionBlock(i)?.getBoundingClientRect().top <= threshold; });
        mark(Math.max(0, index));
        previewPosition();
      });
    }
    function render(s) {
      if (session !== s) {
        hidePreview(); session = s; rail.innerHTML = ''; buttons = []; active = -1; jump = null;
      }
      var turns = s.m.turns;
      nav.hidden = turns.length < 2;
      nav.setAttribute('aria-label', '对话轮次 · ' + s.title);
      if (buttons.length !== turns.length) jump = null;
      while (buttons.length > turns.length) buttons.pop().parentElement.remove();
      if (anchor && !anchor.isConnected) hidePreview();
      for (var i = buttons.length; i < turns.length; i++) {
        rail.insertAdjacentHTML('beforeend', '<li><button type="button" class="turn-nav-button" data-turn-index="' + i + '" aria-label="第 ' + (i + 1) + ' 轮 ' + esc(question(turns[i])) + '"><span aria-hidden="true"></span></button></li>');
        buttons.push(rail.lastElementChild.firstElementChild);
      }
      if (nav.hidden) hidePreview(); else previewText();
      update();
    }
    rail.addEventListener('mouseover', function (event) { var button = event.target.closest('.turn-nav-button'); if (button && button !== anchor) showPreview(button); else clearTimeout(hideTimer); });
    rail.addEventListener('mouseleave', hideLater);
    rail.addEventListener('focusin', function (event) { if (event.target.matches('.turn-nav-button')) showPreview(event.target); });
    rail.addEventListener('focusout', hideLater);
    rail.addEventListener('keydown', function (event) { if (event.key === 'Escape' && anchor) { event.stopPropagation(); hidePreview(); } });
    rail.addEventListener('scroll', previewPosition);
    preview.addEventListener('mouseenter', function () { clearTimeout(hideTimer); });
    preview.addEventListener('mouseleave', hideLater);
    rail.addEventListener('click', function (event) {
      var button = event.target.closest('.turn-nav-button'); if (!button) return;
      var index = Number(button.dataset.turnIndex), block = questionBlock(index); if (!block) return;
      follow = false;
      stream.scrollTop += block.getBoundingClientRect().top - stream.getBoundingClientRect().top - 16;
      jump = { index: index, top: stream.scrollTop };
      mark(index); hidePreview(); updateBottom();
    });
    stream.addEventListener('scroll', update);
    if (window.ResizeObserver) new ResizeObserver(update).observe(stream);
    return { render: render, refreshPreview: previewText, closePreview: hidePreview };
  }
  function toEnd() { if (follow) { var st = $('chat-stream'); st.scrollTop = st.scrollHeight; } }
  function draw(s) {
    if (s.id !== cur) return;
    var list = $('chat-list'), focused = document.activeElement;
    patch(list, blocks(s));
    if (focused && !focused.isConnected && focused.matches('[data-remote-submission]')) {
      var replacement = list.querySelector('[data-remote-submission][data-id="' + CSS.escape(focused.dataset.id) + '"]');
      if (replacement) replacement.focus({ preventScroll: true });
    }
    paintThinking(s); updateClock(s); paintDelivery(s, turnOf(s)); turnNavigation.render(s); markClamp(); drawTray(s); drawPanel(s); drawTop(s); toEnd(); drawLinks(); positionReplyFeedback();
    if (recentTask === s.id) renderRecentFiles(s);
  }
  /* 连线：在带标记视图中关联正文和右侧修订卡。 */
  function drawLinks() {
    var svg = $('chat-links'), s = cur && sessions[cur], html = '';
    if (s && s.ui.panel && s.ui.panel.kind === 'review' && s.ui.view === 'markup' && window.innerWidth >= 1100) {
      var box = $('chatview').getBoundingClientRect(), sb = $('chat-stream').getBoundingClientRect(), pb = document.querySelector('#chat-panel .cp-b'), pr = pb && pb.getBoundingClientRect();
      [].forEach.call($('chat-list').querySelectorAll('.ans .rev[role="button"]'), function (sp) {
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
  function canReplayDemo(s) { return s.previewTool || s.startOnOpen || (s.scenario === REMOTE.scenario && s.m.turns.length); }
  function drawTop(s) {
    var STATE = s.state === 'running' && s.m.reviewing ? ['评审中', ''] : { running: ['运行中', ''], confirm: [s.scenario === 'hitl' ? '等你处理' : '等你确认', 'warn'], done: ['已完成', ''], stopped: ['已停止', ''], interrupted: ['已中断', ''], accept: ['已完成', ''], accepted: ['已验收', ''] }[s.state];
    var wsOn = !!s.ui.panel;
    /* 修订的入口和「原始 / 带标记 / 修订后」放在每轮回答下方的评审行里，标题栏只留全局操作 */
    /* 标题前的文件夹图标：悬停或聚焦时显示这条对话所属的项目 */
    var proj = s.proj ? '项目：' + s.proj : '未归入项目 · 产物保存在默认位置';
    var html = '<span class="ct-proj' + (s.proj ? '' : ' is-none') + '" tabindex="0" role="img" aria-label="' + esc(proj) + '" data-tip="' + esc(proj) + '">' + ic('folder') + '</span>'
      + '<h1 class="ct-t"' + (s.previewTool ? '' : ' style="min-width:' + Math.min(String(s.title).length, 7) + 'em"') + ' title="' + esc(s.title) + '">' + esc(s.title) + '</h1>' + (STATE[0] === '已完成' ? '' : tg(STATE[0], STATE[1]))
      + '<span class="sp"></span>'
      + (canReplayDemo(s) ? '<button type="button" class="' + (s.previewTool ? 'ct-b ct-replay' : 'ct-i') + '" data-a="demo-replay" data-id="' + esc(s.id) + '"'
        + (s.previewTool ? ' title="从头播放示例">' + ic('tReplay') + '重播' : ' aria-label="重新演示" title="重新演示">' + ic('tReplay')) + '</button>' : '')
      + '<button type="button" class="ct-i ct-recent-toggle" data-a="recent-toggle" aria-label="最近文件" title="最近文件" aria-controls="chat-recent-files" aria-expanded="' + (recentTask === s.id) + '"' + (wsOn ? ' disabled' : '') + '><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5.5" cy="6" r="1.7"/><circle cx="5.5" cy="12" r="1.7"/><circle cx="5.5" cy="18" r="1.7"/><path d="M11 6h9M11 12h9M11 18h9"/></svg></button>'
      + taskMenu(s)
      + (wsOn ? '' : '<button type="button" class="ct-i ct-ws" data-a="ws-toggle" title="打开工作空间" aria-label="打开工作空间">' + ic('tSide') + '</button>');
    var top = $('chat-top');
    if (top._h !== html) {
      var replayFocused = top.contains(document.activeElement) && document.activeElement.matches('.ct-replay');
      top.innerHTML = html; top._h = html;
      if (replayFocused) top.querySelector('.ct-replay')?.focus({ preventScroll: true });
    }
  }
  /* 本任务最近打开与最近输出的文件合并展示；打开记录独立保存，输出直接来自任务产物。 */
  var recentPopup = null, recentTask = null;
  function recentKey(item) { return item.kind + ':' + (item.ref || '') + ':' + item.id; }
  function recentFile(s, item) {
    if (item.kind === 'art') {
      var a = DEMO.arts[item.id];
      return a && outsOf(s).indexOf(item.id) >= 0 ? { name: fileName(a), icon: ic(a.ic), sub: '任务产物', item: item } : null;
    }
    if (item.kind === 'input') {
      var input = inputFilesOf(s).find(function (x) { return x.key === item.id; });
      return input ? { name: input.file.name, icon: inputIcon(input.file), sub: '输入文件' + (input.file.relativePath ? ' · ' + input.file.relativePath : ''), item: item } : null;
    }
    if (item.kind === 'local' && localDirs(s).indexOf(item.ref) >= 0) {
      var state = window.LOCAL_FILES.directory(item.ref), file = state.status === 'ready' && state.record.files.find(function (f) { return f.relativePath === item.id; });
      return file ? { name: file.name, icon: inputIcon(file), sub: '本地文件 · ' + state.record.name + '/' + file.relativePath, file: file, item: item } : null;
    }
    return null;
  }
  function rememberFile(s, item) {
    if (!recentFile(s, item)) return;
    item.at = Date.now();
    s.recentFiles = [item].concat((s.recentFiles || []).filter(function (old) { return recentKey(old) !== recentKey(item); })).slice(0, 12);
    save();
  }
  function rememberPanelFile(s) {
    var panel = s.ui.panel;
    if (!panel) return;
    if (panel.kind === 'art' && panel.id) rememberFile(s, { kind: 'art', id: panel.id });
    else if (panel.kind === 'inputs') { var input = selectedInput(s); if (input) rememberFile(s, { kind: 'input', id: input.key }); }
    else if (panel.kind === 'local') { var local = selectedLocal(s); if (local) rememberFile(s, { kind: 'local', ref: local.ref, id: local.file.relativePath }); }
  }
  function recentBlocked() {
    return window.innerWidth <= 960 || $('chatview').hidden || !!document.querySelector('.dw.open, dialog[open]') || Array.from(document.querySelectorAll('[aria-modal="true"], .st-wrap:not([hidden])')).some(function (el) { return el.getClientRects().length > 0; });
  }
  function closeRecentFiles(restoreFocus) {
    if (!recentTask) return;
    recentTask = null;
    if (recentPopup) recentPopup.hidden = true;
    $('chatview').classList.remove('recent-pinned');
    var button = document.querySelector('.ct-recent-toggle');
    if (button) { button.setAttribute('aria-expanded', 'false'); if (restoreFocus && !button.disabled) button.focus({ preventScroll: true }); }
  }
  function renderRecentFiles(s) {
    if (!recentPopup || recentTask !== s.id) return;
    var files = recentFileEntries(s);
    var html = '<div class="ct-recent-head"><h2>最近文件</h2><button type="button" class="ct-i" data-a="recent-close" aria-label="关闭最近文件">' + ic('close') + '</button></div>'
      + (files.length ? '<div class="ct-recent-list">' + files.map(function (file) {
        var item = file.item;
        return '<button type="button" class="ct-recent-file" data-a="recent-open" data-kind="' + item.kind + '" data-id="' + esc(item.id) + '"' + (item.ref ? ' data-ref="' + esc(item.ref) + '"' : '') + ' aria-label="打开 ' + esc(file.name) + '" title="' + esc(file.sub + '\n' + file.name + (item.at ? '\n' + file.action + '于 ' + fmtFull(item.at) : '')) + '"><span class="ct-recent-icon">' + file.icon + '</span><span class="ct-recent-name">' + esc(file.name) + '</span></button>';
      }).join('') + '</div><div class="ct-recent-footer"><button type="button" class="ct-recent-all" data-a="recent-all" aria-label="打开工作空间查看全部文件">' + ic('folder') + '<span>打开工作空间</span></button></div>' : '<div class="ct-recent-empty">还没有最近文件<small>最近打开或任务生成的文件会显示在这里。</small></div>');
    if (recentPopup._h !== html) { recentPopup.innerHTML = html; recentPopup._h = html; }
  }
  function recentFileEntries(s) {
    var entries = new Map();
    (s.recentFiles || []).forEach(function (item) {
      var file = recentFile(s, item);
      if (file) { file.action = '最近打开'; entries.set(recentKey(item), file); }
    });
    outsOf(s).forEach(function (id) {
      var item = { kind: 'art', id: id, at: artAt(s, id) || 0 }, key = recentKey(item), old = entries.get(key);
      if (old && old.item.at >= item.at) return;
      var file = recentFile(s, item);
      if (file) { file.action = '最近输出'; entries.set(key, file); }
    });
    return Array.from(entries.values()).sort(function (a, b) { return b.item.at - a.item.at; }).slice(0, 3);
  }
  function positionRecentFiles() {
    if (!recentTask) return;
    var s = sessions[cur], button = document.querySelector('.ct-recent-toggle');
    if (!s || s.id !== recentTask || s.ui.panel || !button || recentBlocked()) { closeRecentFiles(); return; }
    var viewBox = $('chatview').getBoundingClientRect(), top = $('chat-top').getBoundingClientRect().bottom - viewBox.top + 14;
    recentPopup.style.top = top + 'px';
    recentPopup.style.maxHeight = Math.max(80, viewBox.height - top - 16) + 'px';
  }
  function toggleRecentFiles(s) {
    if (recentTask === s.id) { closeRecentFiles(true); return; }
    if (s.ui.panel || recentBlocked()) return;
    if (!recentPopup) {
      recentPopup = document.createElement('section'); recentPopup.id = 'chat-recent-files'; recentPopup.className = 'ct-recent'; recentPopup.setAttribute('role', 'region'); recentPopup.setAttribute('aria-label', '最近文件');
      $('chatview').appendChild(recentPopup);
    }
    recentTask = s.id; recentPopup.hidden = false; $('chatview').classList.add('recent-pinned'); renderRecentFiles(s); positionRecentFiles();
    var button = document.querySelector('.ct-recent-toggle'); if (button) button.setAttribute('aria-expanded', 'true');
    recentPopup.querySelector('button').focus({ preventScroll: true });
    if (S.hideTooltip) S.hideTooltip();
  }
  function simNow(s) {
    var next = s.events[s.cursor], x = s.m.sim;
    if (s.state === 'running' && next && next.sim && s.lastWait) x += Math.min(1, (Date.now() - s.lastAt) * s.speed / s.lastWait) * next.sim;
    return x;
  }
  function updateClock(s) {
    var t = turnOf(s);
    if (!t || t.status !== 'running' || s.mode === 'quick') return;
    var node = $('elapsed-' + t.id);
    if (!node) return;
    var value = clock(Math.max(0, simNow(s) - t.simStart));
    if (node.textContent !== value) node.textContent = value;
  }
  function drawTray(s) {
    if (s.id !== cur) return;
    var tray = $('chat-tray'), trigger = tray.querySelector('[data-queue-trigger]');
    var queued = window.MESSAGE_QUEUE.pending(s).length, hasRemote = REMOTE.refresh(s);
    trigger.hidden = !queued;
    tray.hidden = !queued && !hasRemote;
    if (queued) {
      var label = trigger.querySelector('.tr-q-label'), text = '已排队 ' + queued + ' 条';
      if (label.textContent !== text) label.textContent = text;
    }
    if (queuePopover) { if (queued) queuePopover.refresh(); else queuePopover.close(); }
  }
  /* 产物排序：文档、模型、图、表、网页、文本、代码；同类按编号 */
  function artRank(id) { var a = DEMO.arts[id], n = parseInt((a.short.match(/\d+/) || [0])[0], 10); return { doc: 0, struct: 50, mol: 60, surf: 70, web: 290, fig: 100, table: 200, text: 295, code: 300 }[a.type] + n; }
  function sortArts(ids) { return ids.slice().sort(function (x, y) { return artRank(x) - artRank(y); }); }
  function outsOf(s) { var o = []; s.m.turns.forEach(function (t) { t.outs.forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); }); }); return sortArts(o); }
  function turnOfOut(s, id) { var f = null; s.m.turns.forEach(function (t) { if (t.outs.indexOf(id) >= 0) f = t; }); return f; }
  function revisionArtifactIds(review, finding) {
    var revision = review.fixed[finding.id];
    return revision && Array.isArray(revision.artifactIds) ? revision.artifactIds : [];
  }
  function revisionFilesHtml(s, review, finding) {
    var ids = revisionArtifactIds(review, finding);
    if (!ids.length) return '';
    var available = outsOf(s);
    var files = Array.from(new Set(ids)).filter(function (id) { return available.indexOf(id) >= 0; });
    if (!files.length) return '';
    var key = 'revision-files-' + finding.id, listId = 'list-' + key, limit = 5;
    var remaining = files.length - limit, expanded = remaining > 0 && reviewOpen(s, key);
    var links = (expanded ? files : files.slice(0, limit)).map(function (id) {
      return '<li><button type="button" role="link" class="lk" data-a="panel" data-id="' + esc(id) + '">' + esc(fileName(DEMO.arts[id])) + '</button></li>';
    });
    var count = files.length > 1 ? '<small>' + files.length + ' 个文件</small>' : '';
    var toggle = remaining > 0 ? '<button type="button" class="fd-more" data-a="review-toggle" data-id="' + key + '" aria-expanded="' + expanded + '" aria-controls="' + listId + '"><span>' + (expanded ? '收起' : '展开其余 ' + remaining + ' 个文件') + '</span>' + chev(expanded) + '</button>' : '';
    return '<section><div class="revision-files-head"><h5>修订产物</h5>' + count + '</div><ul class="revision-files" id="' + listId + '">' + links.join('') + '</ul>' + toggle + '</section>';
  }
  function evidenceTrail(s, f, t) {
    var points = f.evidenceTrail || [], differences = points.filter(function (p) { return p.verdict === 'difference'; }).length;
    if (!points.length) return reviewChecks(s, t, t.review, 'finding-' + f.id);
    var revised = !!t.review.fixed[f.id];
    var differenceLabel = revised ? '原文差异' : '需修正';
    var labels = { difference: differenceLabel, limited: '证据缺口', match: '已核对' };
    return '<div class="evidence-trail-head"><span>核验依据</span><small>' + points.length + ' 项查验' + (differences ? ' · ' + differences + ' 处差异' : '') + '</small></div><ol class="evidence-trail">' + points.map(function (point, index) {
      var key = 'trail-' + t.id + '-' + f.id + '-' + index, control = 'detail-' + key;
      s.ui.reviewOpen = s.ui.reviewOpen || {};
      if (s.ui.reviewOpen[key] == null) s.ui.reviewOpen[key] = point.verdict === 'difference';
      var open = reviewOpen(s, key), label = labels[point.verdict] || '';
      var body = '';
      if (point.method) body += '<p class="trail-method">' + esc(point.method) + '</p>';
      if (point.differences) body += '<dl class="trail-differences">' + point.differences.map(function (diff) { return '<div><dt>' + esc(diff.label) + '</dt><dd><span><small>原文</small>' + esc(diff.before) + '</span><span><small>核对依据</small>' + esc(diff.reference) + '</span>' + (diff.delta ? '<em>' + esc(diff.delta) + '</em>' : '') + '</dd></div>'; }).join('') + '</dl>';
      (point.tools || []).forEach(function (id) { var tool = t.toolMap[id]; if (!tool || tool.state !== 'ok') return; body += '<section class="review-record"><h5>' + esc(tool.t.name) + '<small>' + esc(tool.t.param || '') + '</small></h5><div class="review-record-content">' + codeLines(tool.t.result || '') + '</div></section>'; });
      if (point.art) body += reviewEvidence(DEMO.arts[point.art]);
      if (point.verdict === 'difference' && f.after) body += '<div class="trail-advice"><small>' + (revised ? '修订后' : '建议表述') + '</small><p>' + esc(f.after) + '</p></div>';
      return '<li class="trail-point is-' + point.verdict + '"><button type="button" class="trail-point-h" data-a="review-toggle" data-id="' + key + '" aria-expanded="' + open + '" aria-controls="' + control + '"><span class="trail-mark" aria-hidden="true">' + ic(point.verdict === 'match' ? 'tCheck' : 'info') + '</span><span class="trail-point-title">' + esc(point.title) + '</span><small>' + label + '</small>' + chev(open) + '</button><p class="trail-summary">' + esc(point.summary) + '</p>' + (open ? '<div class="trail-point-b" id="' + control + '">' + body + '</div>' : '') + '</li>';
    }).join('') + '</ol>';
  }
  function balloon(s, f, t) {
    var key = 'finding-' + f.id, open = reviewOpen(s, key), detailId = 'finding-detail-' + f.id;
    var statusClass = t.review.fixed[f.id] ? 'is-revised' : 'is-unrevised';
    var title = esc(f.title || '修订记录');
    if (t.answer && t.answer.includes('class="rev" data-rev="' + f.id + '"')) {
      title = '<button type="button" class="fd-title" data-a="revision-jump" data-id="' + esc(f.id) + '" title="查看正文中的修订">' + title + '</button>';
    }
    return '<article class="fd ' + statusClass + '" data-rev="' + esc(f.id) + '"><header><span class="who"><span class="si">' + RV + '</span>评审专家</span>' + revisionBadge(t.review, f) + '<time>' + esc(t.review.r.time || '') + '</time></header>'
      + '<div class="fd-b"><div class="op">' + (f.op || title) + '</div><p>' + esc(reviewFindingSummary(t.review, f)) + '</p>'
      + '<button type="button" class="fd-more" data-a="review-toggle" data-id="' + key + '" aria-expanded="' + open + '" aria-controls="' + detailId + '"><span>' + (open ? '收起核验依据' : '查看核验依据') + '</span>' + chev(open) + '</button></div>'
      + (open ? '<div class="fd-detail" id="' + detailId + '">' + evidenceTrail(s, f, t) + revisionFilesHtml(s, t.review, f) + '</div>' : '') + '</article>';
  }
  function reviewPanel(s, t) {
    var corrections = reviewCorrections(t.review);
    var notes = verificationNotesHtml(t.review.r, true);
    return corrections.map(function (f) { return balloon(s, f, t); }).join('') + notes
      || '<p class="rp-empty">本次检查未提出修订建议。</p>';
  }
  function evPanel(s) {
    var map = refMap(s), round = s.m.turns.findIndex(function (t) { return t.id === s.ui.sourceTurn; });
    var ids = (round < 0 ? Object.keys(map) : answerRefIds(s.m.turns[round])).sort(function (a, b) { return map[a] - map[b]; });
    var unlinked = round < 0 ? unlinkedRefIds(s, map) : [];
    if (!ids.length && !unlinked.length) return '<p class="rp-empty">还没有引用来源。</p>';
    var kinds = new Set(ids.concat(unlinked).map(function (ev) { return sourceKind(DEMO.refs[ev]); }));
    var filter = kinds.size > 1 && kinds.has(s.ui.sourceFilter) ? s.ui.sourceFilter : 'all';
    var header = kinds.size > 1 ? '<div class="gt-seg source-filters" role="group" aria-label="来源类型">' + Object.keys(SOURCE_TYPES).map(function (kind) {
      return '<button type="button"' + (kind === filter ? ' class="on"' : '') + ' data-a="source-filter" data-id="' + kind + '" aria-pressed="' + (kind === filter) + '">' + SOURCE_TYPES[kind] + '</button>';
    }).join('') + '</div>' : '';
    function matchesFilter(ev) { return filter === 'all' || sourceKind(DEMO.refs[ev]) === filter; }
    function sourceRow(ev) {
      var r = DEMO.refs[ev], kind = sourceKind(r), url = sourceUrl(r), meta = sourceMeta(r, url);
      var excerpt = r.excerpt || r.quote, open = !!(s.ui.sourceExcerpts && s.ui.sourceExcerpts[ev]);
      var numberId = 'source-number-' + ev, titleId = 'source-title-' + ev;
      var numbered = map[ev] ? '<span class="rc-n" id="' + numberId + '">[' + map[ev] + ']</span>' : '';
      var title = '<b class="ev-title" id="' + titleId + '">' + esc(r.title) + (url ? sourceExternal : '') + '</b>';
      var content = numbered + '<div>' + title + '<div class="ev-meta">' + sourceKindLabel(kind) + (meta ? '<span>' + esc(meta) + '</span>' : '') + '</div>'
        + (excerpt ? '<p class="ev-excerpt' + (open ? ' is-open' : '') + '" id="source-excerpt-' + ev + '"><strong class="ev-excerpt-label">摘录</strong> ' + esc(excerpt) + '</p>' : '')
        + '</div>';
      var row = url ? sourceLink(url, 'ev-row', content, numbered ? numberId + ' ' + titleId : titleId) : '<div class="ev-row">' + content + '</div>';
      var toggle = excerpt ? '<div class="ev-actions"><button type="button" class="lk ev-more" data-a="source-excerpt" data-id="' + ev + '" aria-expanded="' + open + '" aria-controls="source-excerpt-' + ev + '"' + (open ? '' : ' hidden') + '>' + (open ? '收起' : '展开') + chev(open) + '</button></div>' : '';
      return '<li class="ev-r' + (numbered ? '' : ' is-unlinked') + '" data-evr="' + ev + '">' + row + toggle + '</li>';
    }
    var linkedRows = ids.filter(matchesFilter).map(sourceRow).join('');
    var unlinkedRows = unlinked.filter(matchesFilter).map(sourceRow).join('');
    return header + (linkedRows ? '<ol class="ref-list" aria-label="参考来源">' + linkedRows + '</ol>' : '')
      + (unlinkedRows ? '<section class="source-unlinked" aria-labelledby="source-unlinked-title"><h4 id="source-unlinked-title">未关联到具体回复</h4><ul class="ref-list">' + unlinkedRows + '</ul></section>' : '');
  }
  function updateSourceExcerpts(panel) {
    panel.querySelectorAll('.ev-more[aria-expanded="false"]').forEach(function (button) {
      var excerpt = document.getElementById(button.getAttribute('aria-controls'));
      button.hidden = excerpt.scrollHeight <= excerpt.clientHeight + 1;
    });
  }
  function docRefs(s, a) {
    var list = refIds(a.body), full = refMap(s);
    if (!list.length) return '';
    list.sort(function (x, y) { return full[x] - full[y]; });
    return '<article class="paper"><h2>参考文献</h2><ol class="doc-refs">' + list.map(function (ev) { return '<li data-n="[' + full[ev] + ']"><a class="doc-ref" data-ev="' + ev + '" role="button" tabindex="0">' + gbt(DEMO.refs[ev]) + '</a></li>'; }).join('') + '</ol></article>';
  }
  /* ---------- 工作空间：右栏的「文件」页 ----------
     没有文件时是开始页；有文件时按生成时间排列，最新产物在上；点开的文件各占一个标签，可以来回切换和关闭。
     正文里的图表角标、产物卡、修订依据都从这里打开预览。预览按文件类型区分：报告 / 图 / 表 / 代码 / 其他。 */
  /* 汇总当前对话所有轮次的上传文件，同一次上传被重复引用时合并来源。 */
  function inputAttachments(s, visit) {
    (s.att || []).forEach(function (a) { visit(a, 1); });
    var round = 1;
    (DEMO.scenarios[s.scenario] || []).forEach(function (item) {
      if (item.k !== 'turn') return;
      round++; (item.att || []).forEach(function (a) { visit(a, round); });
    });
    (s.ops || []).forEach(function (op) { if (op.t === 'append') { round++; (op.att || []).forEach(function (a) { visit(a, round); }); } });
  }
  function inputFilesOf(s, onlyRound) {
    var list = [], seen = new Map();
    inputAttachments(s, function (a, round) {
      if (a.kind !== 'upload' || (onlyRound && round !== onlyRound)) return;
      var key = window.INPUT_FILES.identity(a), item = seen.get(key);
      if (!item) { item = { key: key, file: a, rounds: [], at: a.uploadedAt || s.times && s.times['turn' + (round - 1)] || 0, order: list.length }; seen.set(key, item); list.push(item); }
      if (item.rounds.indexOf(round) < 0) item.rounds.push(round);
    });
    return onlyRound ? list : list.sort(function (a, b) { return a.at && b.at && a.at !== b.at ? b.at - a.at : b.rounds[0] - a.rounds[0] || a.order - b.order; });
  }
  function selectedInput(s) { var id = wsOf(s).inputId; return inputFilesOf(s).filter(function (x) { return x.key === id; })[0]; }
  function updateInputRef(s, oldKey, ref) {
    function update(a) { if (a.kind === 'upload' && window.INPUT_FILES.identity(a) === oldKey) a.fileRef = ref; }
    inputAttachments(s, update); s.m.turns.forEach(function (t) { (t.att || []).forEach(update); }); s.events.forEach(function (e) { (e.att || []).forEach(update); }); window.INPUT_FILES.invalidate(oldKey);
  }
  function inputIcon(a) {
    var ext = window.INPUT_FILES.extension(a);
    return ic(/^(csv|tsv|xlsx?|ods)$/.test(ext) ? 'tTable' : isImageFile(ext) ? 'image' : isModelFile(ext) ? (/^(sdf|xyz)$/.test(ext) ? 'flask' : 'atom') : /^html?$/.test(ext) ? 'globe' : /^(py|r|js|ts|json|yaml|yml|css|sh|sql|ipynb)$/.test(ext) ? 'tCode' : /^(md|markdown|txt|pdf|docx?)$/.test(ext) ? 'paper' : 'tFiles');
  }
  function wsBackCrumb(label, action) {
    return { label: label, action: action, icon: 'back', title: '返回' + label + '列表' };
  }
  /* 路径中的上级可以返回，当前位置只显示名称。 */
  function wsBreadcrumb(parts) {
    return '<small class="ws-crumb" aria-label="文件路径">' + parts.map(function (part, index) {
      var separator = index ? '<i aria-hidden="true">/</i>' : '';
      if (part.action) {
        var title = esc(part.title || '返回' + part.label);
        var text = esc(part.label);
        var content = part.icon ? ic(part.icon) + '<span>' + text + '</span>' : text;
        return separator + '<button type="button" class="ws-crumb-link' + (part.icon ? ' ws-crumb-back' : '') + '" data-a="' + part.action + '"'
          + (part.id ? ' data-id="' + esc(part.id) + '"' : '') + (part.path != null ? ' data-path="' + esc(part.path) + '"' : '')
          + ' title="' + title + '"' + (part.icon ? ' aria-label="' + title + '"' : '') + '>' + content + '</button>';
      }
      var current = esc(part.title || part.label);
      return separator + '<b aria-current="page" title="' + current + '">' + esc(part.label) + '</b>';
    }).join('') + '</small>';
  }
  function inputPanel(s) {
    var w = wsOf(s), round = w.inputRound, files = inputFilesOf(s, round);
    var byKey = new Map(files.map(function (x) { return [x.key, x]; })), selected = byKey.get(w.inputId);
    var groups = window.INPUT_FILES.groups(files.map(function (x) { return x.file; }));
    var folder = w.inputFolder && groups.find(function (group) { return group.folder && group.id === w.inputFolder; });
    var tabName = tabInfo(s, 'inputs').t;
    var roundCrumb = round ? { label: '第 ' + round + ' 轮上传', action: 'input-batch', id: round } : null;
    w.inputClosed = w.inputClosed || {};
    function info(x) { return [(x.file.ext || (x.file.name.match(/\.([^.]+)$/) || ['', '文件'])[1]).toUpperCase(), S.fileSize(x.file.size || 0), '第 ' + x.rounds.join('、') + ' 轮上传'].join(' · '); }
    function fileRow(file, depth, nested) {
      var x = byKey.get(window.INPUT_FILES.identity(file));
      return '<button type="button" class="ws-row ws-file' + (nested ? '' : ' is-flat') + '" role="treeitem" data-a="input-open" data-id="' + esc(x.key) + '" style="padding-left:' + (nested ? 30 + depth * 18 : 8) + 'px" aria-label="预览 ' + esc(file.relativePath || file.name) + '" title="' + esc((file.relativePath || file.name) + '\n' + info(x)) + '">' + inputIcon(file) + '<span class="ws-n">' + esc(file.name) + '</span>' + (nested ? '<span class="ws-m">' + esc(S.fileSize(file.size || 0)) + '</span>' : x.at ? '<time class="ws-m" datetime="' + new Date(x.at).toISOString() + '" title="上传于 ' + fmtFull(x.at) + '">' + fmtShort(x.at) + '</time>' : '<span class="ws-m">第 ' + x.rounds[0] + ' 轮上传</span>') + '</button>';
    }
    function directory(group, node, depth) {
      if (node.file) return fileRow(node.file, depth, true);
      var key = group.id + '/' + node.path, open = !w.inputClosed[key];
      return '<button type="button" class="ws-row ws-dir" role="treeitem" data-a="input-dir" data-id="' + esc(key) + '" aria-expanded="' + open + '" style="padding-left:' + (8 + depth * 18) + 'px" title="' + esc(group.name + (node.path ? '/' + node.path : '')) + '">' + chev(open) + ic('folder') + '<span class="ws-n">' + esc(node.name) + '</span><span class="ws-m">' + (depth ? node.children.length + ' 项' : group.files.length + ' 个文件') + '</span></button>' + (open ? '<div role="group">' + node.children.map(function (child) { return directory(group, child, depth + 1); }).join('') + '</div>' : '');
    }
    if (!selected) {
      var scope = [];
      if (roundCrumb) scope.push(folder ? roundCrumb : { label: roundCrumb.label });
      if (folder) scope.push({ label: folder.name });
      var toolbar = '';
      if (scope.length && (files.length || inputFilesOf(s).length)) {
        scope.unshift(wsBackCrumb(tabName, 'input-all'));
        toolbar = '<div class="cp-sub ws-path">' + wsBreadcrumb(scope) + '</div>';
      } else if (files.length) toolbar = '<div class="cp-sub ws-path"><h3 class="ws-list-title">' + esc(tabName) + '</h3></div>';
      return '<div class="cp-art">' + toolbar
        + (files.length ? '<div class="cp-doc ws-tree input-list" role="tree" aria-label="' + esc(tabName) + '">' + (folder ? [folder] : groups).map(function (group) { return group.folder ? directory(group, window.INPUT_FILES.tree(group), 0) : fileRow(group.files[0], 0, false); }).join('') + '</div>' : '<div class="cp-doc ws-start"><span class="ws-mark">' + ic('tFiles') + '</span><h3>还没有输入文件</h3><p>在对话中上传文件或文件夹后，都会集中显示在这里。</p></div>') + '</div>';
    }
    var file = selected.file, crumbs = [wsBackCrumb(tabName, 'input-all')];
    if (roundCrumb) crumbs.push(roundCrumb);
    if (file.relativePath) file.relativePath.split('/').slice(0, -1).forEach(function (name) { crumbs.push({ label: name, action: 'input-parent', id: file.folderId }); });
    crumbs.push({ label: file.name, title: (file.relativePath || file.name) + '\n' + info(selected) });
    return storedFilePanel(s, file, 'input', w.inputSource, crumbs);
  }
  function localDirs(s) { return s.proj && S.projectDirs ? S.projectDirs(s.proj) : []; }
  function selectedLocal(s) {
    var selected = wsOf(s).localFile;
    if (!selected || localDirs(s).indexOf(selected.ref) < 0) return null;
    var state = window.LOCAL_FILES.directory(selected.ref);
    if (state.status !== 'ready') return null;
    var file = state.record.files.filter(function (f) { return f.fileRef === selected.id; })[0];
    return file ? { ref: selected.ref, file: file, record: state.record } : null;
  }
  function localPanel(s) {
    var w = wsOf(s), dirs = localDirs(s), selected = selectedLocal(s), L = window.LOCAL_FILES;
    var tabName = tabInfo(s, 'local').t;
    w.localClosed = w.localClosed || {};
    if (selected) {
      var file = selected.file, parts = [wsBackCrumb(tabName, 'local-root')], paths = [selected.record.name].concat(file.relativePath.split('/').slice(0, -1));
      paths.forEach(function (name, index) { parts.push({ label: name, action: 'local-parent', id: selected.ref, path: paths.slice(1, index + 1).join('/') }); });
      parts.push({ label: file.name });
      return storedFilePanel(s, file, 'local', w.localSource, parts);
    }
    function row(ref, node, depth) {
      var key = ref + '/' + node.path, open = !w.localClosed[key], pad = 8 + depth * 18, name = esc(node.name);
      if (node.file) return '<button type="button" class="ws-row ws-file" role="treeitem" data-a="local-open" data-ref="' + esc(ref) + '" data-id="' + esc(node.file.fileRef) + '" style="padding-left:' + (pad + 22) + 'px" title="' + esc(node.path) + '">' + inputIcon(node.file) + '<span class="ws-n">' + name + '</span><span class="ws-m">' + esc(S.fileSize(node.file.size)) + '</span></button>';
      return '<button type="button" class="ws-row ws-dir" role="treeitem" data-a="local-dir" data-id="' + esc(key) + '" aria-expanded="' + open + '" style="padding-left:' + pad + 'px" title="' + esc(node.path || node.name) + '">' + chev(open) + ic('folder') + '<span class="ws-n">' + name + '</span><span class="ws-m">' + node.children.length + '</span></button>'
        + (open ? '<div role="group">' + (node.children.length ? node.children.map(function (child) { return row(ref, child, depth + 1); }).join('') : '<div class="local-empty" style="padding-left:' + (pad + 40) + 'px">空文件夹</div>') + '</div>' : '');
    }
    return '<div class="cp-art">' + (dirs.length ? '<div class="cp-sub ws-path"><h3 class="ws-list-title">' + esc(tabName) + '</h3></div>' : '')
      + '<div class="cp-doc ws-tree" role="tree" aria-label="' + esc(tabName) + '">' + dirs.map(function (ref) {
      var state = L.directory(ref), label = L.label(ref);
      if (state.status === 'ready') return row(ref, { name: state.record.name, path: '', children: state.tree }, 0);
      return '<div class="local-unread"><div class="ws-row ws-dir">' + ic('folder') + '<span class="ws-n" title="' + esc(label) + '">' + esc(label) + '</span><span class="ws-m">' + (state.status === 'loading' ? '正在读取…' : '未读取') + '</span></div>' + (state.status !== 'loading' ? '<button type="button" class="b2" data-a="local-reconnect" data-id="' + esc(ref) + '">选择此文件夹</button>' : '') + '</div>';
    }).join('') + '</div></div>';
  }
  var WS_DIR = [['doc', '报告'], ['struct', '结构'], ['mol', '分子'], ['surf', '曲面'], ['fig', '图表'], ['table', '数据表'], ['code', '代码']], WS_EXT = { fig: '.svg', table: '.csv' };
  // 按类型展示暂不开放；保留实现，支持后可打开此开关。
  var WS_TYPE_SORT_ENABLED = false;
  function wsOf(s) { return s.ui.ws || (s.ui.ws = { tabs: [], closed: {}, zoom: {}, previewIndex: {}, cur: null, sort: 'time' }); }
  function mentionFileId(taskId, kind, fileId) { return [taskId, kind, fileId].map(encodeURIComponent).join(':'); }
  function mentionArtifacts(s) {
    return outsOf(s).map(function (id) {
      var a = DEMO.arts[id];
      return { id: mentionFileId(s.id, 'artifact', id), refKind: 'artifact', artifactId: id,
        sourceTaskId: s.id, sourceTaskTitle: s.title, name: fileName(a), icon: ic(a.ic),
        sub: [a.short, a.meta].filter(Boolean).join(' · '), at: artAt(s, id) || 0,
        main: s.m.turns.some(function (t) { return t.arts && t.arts.main === id; }) };
    });
  }
  function mentionFiles(s, query) {
    if (!s) return { arts: [], ups: [], projectArts: [], project: '' };
    var q = (query || '').trim().toLowerCase();
    function hit(f) { return !q || (f.name + ' ' + (f.path || '')).toLowerCase().indexOf(q) >= 0; }
    var arts = mentionArtifacts(s).filter(hit);
    var ups = inputFilesOf(s).map(function (item) {
      var a = item.file;
      return { id: mentionFileId(s.id, 'upload', item.key), refKind: 'upload', uploadId: item.key,
        sourceTaskId: s.id, sourceTaskTitle: s.title, name: a.name, icon: inputIcon(a),
        path: a.relativePath || '', sub: (a.relativePath ? a.relativePath + ' · ' : '上传 · ') + S.fileSize(a.size || 0) };
    }).filter(hit);
    var projectArts = [];
    if (q && s.proj) {
      order.forEach(function (id) {
        var other = sessions[id];
        if (other && other.id !== s.id && other.proj === s.proj) {
          projectArts = projectArts.concat(mentionArtifacts(other).filter(hit));
        }
      });
      projectArts.sort(function (a, b) { return b.at - a.at; });
    }
    return { arts: arts, ups: ups, projectArts: projectArts, project: s.proj };
  }
  function referenceArtifact(s, a) {
    if (a.kind !== 'file' || a.refKind === 'upload') return null;
    if (!a.sourceTaskId) return artByFile(a.id || a.name);
    var owner = sessions[a.sourceTaskId];
    if (!owner || (owner.id !== s.id && (!s.proj || owner.proj !== s.proj))) return null;
    return a.artifactId && outsOf(owner).indexOf(a.artifactId) >= 0 ? a.artifactId : null;
  }
  /* 提问里引用的文件若是本项目的产物，按文件名找回产物，供点击打开和悬停预览 */
  function artByFile(name) { var hit = null; Object.keys(DEMO.arts).forEach(function (k) { if (!hit && fileName(DEMO.arts[k]) === name) hit = k; }); return hit; }
  function fileName(a) { return /\.\w+$/.test(a.name) ? a.name : a.name + (WS_EXT[a.type] || ''); }
  function dirName(a) { var ty = a.type === 'web' ? 'code' : a.type, d = WS_DIR.filter(function (g) { return g[0] === ty; })[0]; return d ? d[1] : '其他'; }
  /* 抽屉只有一排标签，所有标签都能关；「+」新开一个「开始」标签，在开始页选择后原地换成对应内容。
     标签 key：'start' 开始 / 'files' 项目空间 / 'term' 终端 / 'review' 修订 / 'ev' 来源 / 其余为产物 id。关掉最后一个标签时收起抽屉 */
  var LOGO = '<svg class="logo-i" viewBox="1.2 1.15 18 18" aria-hidden="true"><path d="M11.2791 4.05704C11.4929 4.05039 12.0281 4.09952 12.2615 4.1254C13.8667 4.30347 15.5617 5.02586 16.6033 6.29337C17.4755 7.35496 17.7633 8.62463 17.7097 9.97599C17.6953 10.3366 17.6122 10.7171 17.5759 11.0678C17.615 11.0978 17.8561 11.114 17.9246 11.1352C18.4635 11.3037 18.7632 11.7511 18.9099 12.2807C19.0837 12.885 19.0078 13.5342 18.7 14.0824C18.4032 14.6039 18.0398 14.7687 17.4861 14.9203C17.3316 15.5877 16.8603 16.2842 16.365 16.7455C14.9093 18.1009 12.8119 18.6074 10.8738 18.5619C10.4598 18.5505 10.0465 18.5019 9.64136 18.4164C8.67131 18.2163 7.37848 17.6405 6.82397 16.7973C6.35172 16.8978 5.83502 16.9551 5.35718 16.8608C4.14913 16.6218 3.14157 15.4009 3.3728 14.1479C3.46681 13.6398 3.78475 13.3066 4.2019 13.0326C3.54853 11.4465 3.45573 9.8917 4.04761 8.45548L1.44604 9.82657L1.41089 7.40958L4.56323 7.46427L2.85327 6.98868L3.65991 4.9545L5.55249 6.35489C6.1468 5.84931 6.92134 5.35329 7.34155 5.11173C8.56695 4.42557 9.8778 4.1007 11.2791 4.05704ZM14.6882 7.04044C13.9444 7.09888 13.4702 7.41696 12.9216 7.84317C12.1066 8.4761 11.382 8.16914 10.5037 7.92521C10.0762 7.80658 9.43456 7.80552 8.99097 7.86661C8.16277 8.03161 7.41398 8.46214 6.83862 9.09806C5.56886 10.5025 6.54026 12.46 7.0437 13.975C7.12606 14.2228 7.2597 14.5751 7.36597 14.8051C6.41637 14.6635 5.91995 14.4155 5.45581 13.5053C5.02134 13.5286 4.64678 13.5718 4.33472 13.9145C3.63644 14.6822 4.486 15.8852 5.29761 16.143C5.54775 16.2223 5.79436 16.2528 6.05542 16.2348C6.44506 16.2259 6.78877 16.0711 7.16187 16.0102C7.22326 16.1076 7.35163 16.3244 7.41675 16.4067C7.65032 16.7543 8.30908 17.2127 8.68042 17.3861C10.7127 18.3351 13.3313 17.9584 15.2 16.7983C16.0419 16.2753 16.6979 15.4575 16.9421 14.4926C16.9576 14.4328 16.9864 14.3488 17.0085 14.2904C17.3694 14.2592 17.6949 14.2395 17.9431 13.932C18.1777 13.641 18.2966 13.1798 18.2566 12.8119C18.2001 12.2933 18.0335 11.93 17.4919 11.8022C17.4856 12.282 17.3809 12.7689 17.0388 13.1254C17.0553 12.5345 16.9955 11.9363 16.9656 11.3422C16.9013 10.0639 16.9066 8.5572 15.9978 7.54532C15.7006 7.21448 15.1286 6.997 14.6882 7.04044ZM10.1179 11.0277C10.5521 10.9268 10.9938 11.2292 11.1042 11.7035L11.3669 12.8344C11.4773 13.3089 11.2142 13.7754 10.78 13.8764C10.346 13.9771 9.90516 13.6747 9.79468 13.2006L9.53101 12.0697C9.42067 11.5953 9.6837 11.1288 10.1179 11.0277ZM14.9294 10.1781C15.338 10.0976 15.7434 10.4076 15.8347 10.8705L16.0525 11.974C16.1436 12.4369 15.8858 12.8779 15.4773 12.9584C15.0689 13.0386 14.6642 12.7278 14.573 12.265L14.3552 11.1625C14.264 10.6996 14.521 10.2588 14.9294 10.1781ZM8.44116 1.73966C8.9992 1.69108 9.60745 1.82351 10.1033 2.0795C10.8497 2.465 11.2465 2.99908 11.4998 3.78067C11.2701 3.73875 10.9117 3.73399 10.6726 3.73771C9.3776 3.75793 8.34084 4.07409 7.20386 4.65763C6.69625 4.93185 6.31432 5.22986 5.86792 5.59122C5.78955 5.65499 5.60638 5.89562 5.55151 5.90372C5.43369 5.79698 5.3462 5.20307 5.32983 5.0297C5.15248 3.14945 6.68674 1.88973 8.44116 1.73966Z"/></svg>';
  var KINDS = { start: 1, files: 1, inputs: 1, local: 1, term: 1, review: 1, ev: 1 };
  function keyOf(p) { return !p ? undefined : p.kind === 'art' ? (p.id || 'files') : p.kind; }
  function panelOf(key) { return key === 'files' ? { kind: 'art', id: null, tab: 'view' } : KINDS[key] ? { kind: key } : { kind: 'art', id: key, tab: 'view' }; }
  function openTab(s, key) {
    closeRecentFiles();
    var w = wsOf(s), now = keyOf(s.ui.panel);
    if (w.tabs.indexOf(key) < 0) { var at = w.tabs.indexOf(now); w.tabs.splice(at < 0 ? w.tabs.length : at + 1, 0, key); }
    s.ui.panel = panelOf(key);
    rememberPanelFile(s);
  }
  function openFile(s, id) { openTab(s, id); }
  /* 在开始页里选择：替换当前的「开始」标签；要打开的内容已经在别的标签里时，直接切过去 */
  function launch(s, key) {
    var w = wsOf(s), i = w.tabs.indexOf('start');
    if (key === 'inputs') { w.inputRound = null; w.inputId = null; w.inputFolder = null; }
    if (key === 'ev') { s.ui.sourceTurn = null; s.ui.sourceFilter = 'all'; }
    if (i >= 0) { if (w.tabs.indexOf(key) >= 0) w.tabs.splice(i, 1); else w.tabs[i] = key; }
    openTab(s, key);
  }
  function closeTab(s, key) {
    var w = wsOf(s), i = w.tabs.indexOf(key); if (i < 0) return;
    w.tabs.splice(i, 1);
    if (!w.tabs.length) { s.ui.panel = null; w.cur = undefined; return; }
    if (keyOf(s.ui.panel) === key) s.ui.panel = panelOf(w.tabs[i] || w.tabs[i - 1]);
  }
  function tabInfo(s, k) {
    if (k === 'start') return { ic: LOGO, t: '开始' };
    if (k === 'files') return { ic: ic('folder'), t: '项目空间' };
    if (k === 'inputs') return { ic: ic('tFiles'), t: '输入文件' };
    if (k === 'local') return { ic: ic('folder'), t: '本地文件' };
    if (k === 'term') return { ic: ic('tTerm'), t: '终端' };
    if (k === 'review') return { ic: ic('tShield'), t: '修订' };
    if (k === 'ev') return { ic: ic('book'), t: '来源', n: sourceTotal(s) };
    var a = DEMO.arts[k]; return { ic: ic(a.ic), t: fileName(a) };
  }
  /* 工作空间全屏：铺满整个窗口（隐藏侧栏和对话），三维视图随之重算尺寸 */
  function wsFull(on) {
    var r = document.documentElement; if (r.classList.contains('ws-fullscreen') === !!on) return;
    r.classList.toggle('ws-fullscreen', !!on);
    setTimeout(function () { if (molView) { molView.resize(); molView.render(); } if (surfChart) surfChart.resize(); drawLinks(); }, 60);
  }
  function wsStrip(s, st) {
    var w = wsOf(s), now = keyOf(st);
    var tabs = w.tabs.map(function (k) {
      var x = tabInfo(s, k), on = now === k, t = esc(x.t);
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
    var arts = outsOf(s).length, evs = sourceTotal(s);
    var cards = [
      ['files', ic('folder'), '打开项目空间', arts ? '浏览这次任务的 ' + arts + ' 个文件，按生成时间排列' : '浏览任务产出的报告、图表、数据和代码'],
      ['inputs', ic('tFiles'), '输入文件', inputFilesOf(s).length ? '查看当前对话各轮上传的 ' + inputFilesOf(s).length + ' 个文件' : '集中查看当前对话各轮上传的文件'],
      ['ev', ic('book'), '参考来源', evs ? '查看这次任务的 ' + evs + ' 条来源' : '查看这次任务的来源']
    ].concat(rvT ? [['review', ic('tShield'), '修订', '评审专家对报告提出的修改']] : []).concat(localDirs(s).length ? [['local', ic('folder'), '本地文件', '查看关联的本机文件夹和文件']] : []);
    /* 左下角的书生底纹：大尺寸、极淡，约 2/3 露出在区域内 */
    return '<span class="ws-wm" aria-hidden="true">' + LOGO + '</span><span class="ws-wm2" aria-hidden="true">' + fileCluster() + '</span><div class="cp-doc ws-start"><span class="ws-mark">' + LOGO + '</span><h3>在工作空间里继续</h3>'
      + '<p>查看任务产物、输入文件和参考来源。</p>'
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
  /* 产物默认按生成时间倒序排列；保留按类型分组的实现，已打开的文件有标记。 */
  function wsTree(s, arts) {
    var w = wsOf(s);
    if (!arts.length) return '<div class="cp-doc ws-start"><span class="ws-mark">' + ic('folder') + '</span><h3>' + (s.state === 'running' || s.state === 'confirm' ? '文件生成后会出现在这里' : '这次任务还没有产生文件') + '</h3><p>' + (s.mode === 'quick' ? '快速问答通常只给出回答。需要报告、图表或数据文件时，可以改用研究任务。' : '报告、图表、数据表和代码会按生成时间排列，随时可以打开预览。') + '</p></div>';
    var tabName = tabInfo(s, 'files').t;
    return '<div class="cp-sub ws-path"><h3 class="ws-list-title">' + esc(tabName) + '</h3><span class="sp"></span><button type="button" class="ct-i" data-a="dl" aria-label="下载全部" title="下载全部">' + ic('tDownload') + '</button>' + sortMenu(w) + '</div>'
      + '<div class="cp-doc ws-tree" role="tree" aria-label="' + esc(tabName) + '">' + (!WS_TYPE_SORT_ENABLED || w.sort !== 'type' ? byTime(s, w, arts) : WS_DIR.map(function (g) {
        var ids = arts.filter(function (i) { var ty = DEMO.arts[i].type; return ty === g[0] || (g[0] === 'code' && ty === 'web'); }); if (!ids.length) return '';
        var open = !w.closed[g[0]];
        return '<button type="button" class="ws-row ws-dir" role="treeitem" data-a="ws-dir" data-id="' + g[0] + '" aria-expanded="' + open + '">' + chev(open) + ic('folder') + '<span class="ws-n">' + g[1] + '</span><span class="ws-m">' + ids.length + '</span></button>'
          + (open ? ids.map(function (i) { return fileRow(s, w, i); }).join('') : '');
      }).join('')) + '</div>';
  }
  /* 排序切换暂不显示；启用后支持按类型与按生成时间（默认，最新在上）。 */
  function sortMenu(w) {
    if (!WS_TYPE_SORT_ENABLED) return '';
    var cur = w.sort === 'type' ? 'type' : 'time';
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
    html = html.replace(/<pre>([\s\S]*?)<\/pre>/, function (m, b) {
      return '<pre>' + b.split('\n').map(function (l, index, lines) { return '<span class="l">' + l + (index < lines.length - 1 ? '\n' : '') + '</span>'; }).join('') + '</pre>';
    });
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
  function storedModel(file, preview) {
    var format = preview.kind;
    return {
      name: file.name, cap: esc(file.name), src: preview.url, format: format === 'mmcif' ? 'cif' : format,
      type: /^(sdf|xyz)$/.test(format) ? 'mol' : 'struct'
    };
  }
  function molAsset(s, id) {
    if (DEMO.arts[id]) return DEMO.arts[id];
    var panel = s.ui.panel;
    var entry = panel && (panel.kind === 'inputs' ? selectedInput(s) : panel.kind === 'local' ? selectedLocal(s) : null);
    return entry && storedModel(entry.file, window.INPUT_FILES.state(entry.file));
  }
  function molState(s, id, a) { var w = wsOf(s); w.mol = w.mol || {}; return w.mol[id] || (w.mol[id] = a.type === 'mol' ? { style: 'ball', spin: false } : { style: 'cartoon', color: 'mono', spin: false }); }
  function molPreview(s, a, id) {
    var m = molState(s, id, a);
    function seg(k, v, label) { var on = m[k] === v; return '<button type="button" data-a="mol" data-k="' + k + '" data-v="' + v + '" aria-pressed="' + on + '"' + (on ? ' class="on"' : '') + '>' + label + '</button>'; }
    return '<div class="cp-doc pv-mol"><div class="mol-stage" data-mol="' + esc(id) + '"><div class="mol-load">' + SPIN + '正在加载结构…</div>'
      + '<div class="mol-tools" role="group" aria-label="视图"><button type="button" class="ct-i" data-a="mol" data-k="reset" aria-label="重置视角" data-tip="重置视角">' + ic('tReplay') + '</button>'
      + '<button type="button" class="ct-i' + (m.spin ? ' on' : '') + '" data-a="mol" data-k="spin" aria-pressed="' + m.spin + '" aria-label="自动旋转" data-tip="自动旋转">' + ic('tSpin') + '</button>'
      + '<button type="button" class="ct-i" data-a="mol" data-k="shot" aria-label="保存图片" data-tip="保存图片">' + ic('image') + '</button></div>'
      + '<div class="mol-card" role="status" aria-live="polite" hidden></div></div>'
      + (a.type === 'mol'
        ? '<div class="mol-bar"><span class="mol-seg" role="group" aria-label="样式">' + seg('style', 'ball', '球棍') + seg('style', 'stick', '棍状') + seg('style', 'sphere', '空间填充') + '</span></div>'
          + (a.elems ? '<div class="mol-legend">' + a.elems.map(function (e) { return '<span><i class="el" style="background:' + (ELEM[e] || '#bbb') + '"></i>' + e + '</span>'; }).join('') + '</div>' : '')
        : '<div class="mol-bar"><span class="mol-seg" role="group" aria-label="样式">' + seg('style', 'cartoon', '卡通') + seg('style', 'stick', '棍状') + seg('style', 'surface', '表面') + '</span>'
          + '<span class="mol-seg" role="group" aria-label="配色">' + seg('color', 'mono', '素色') + (a.format ? '' : seg('color', 'plddt', 'pLDDT')) + seg('color', 'spectrum', '光谱') + seg('color', 'chain', '链') + '</span></div>'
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
      + '<dl>' + cardRow('链', esc(at.chain || 'A')) + cardRow('二级结构', ss) + (a.format ? '' : cardRow('置信度', '<i style="background:' + lv[1] + '"></i>pLDDT ' + b.toFixed(0) + ' · ' + lv[2].split(' ')[0])) + cardRow('原子', esc(at.atom)) + '</dl>'
      + (key && a.hlInfo && a.hlInfo[at.resi] ? '<p class="mc-note">' + esc(a.hlInfo[at.resi]) + '</p>' : '');
  }
  function atomCard(a, at, atoms, chg) {
    var el = String(at.elem).toUpperCase(), nb = (at.bonds || []).map(function (j) { return cap1(atoms[j] ? atoms[j].elem : '?'); }), c = chg[at.serial + 1] || 0;
    var note = a.format ? '' : el === 'FE' ? '中心铁原子，与 4 个吡咯氮配位' : el === 'N' && nb.indexOf('Fe') >= 0 ? '吡咯氮，与中心铁原子配位' : el === 'O' && c < 0 ? '丙酸基上的羧基氧，已去质子化' : el === 'O' ? '丙酸基上的羧基氧' : '';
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
    var id = st.dataset.mol, a = molAsset(s, id); if (!a || !a.src) return;
    var m = molState(s, id, a);
    st._v = 1;
    var text = molText[a.src] ? Promise.resolve(molText[a.src]) : fetch(a.src).then(function (r) { if (!r.ok) throw new Error('file'); return r.text(); }).then(function (t) { molText[a.src] = t; return t; });
    Promise.all([loadMolLib(), text]).then(function (r) {
      if (!st.isConnected) return;
      var $3D = r[0], ld = st.querySelector('.mol-load');
      var v = $3D.createViewer(st, { backgroundColor: 'white', backgroundAlpha: 0, antialias: true });
      v.addModel(r[1], a.format || a.src.split('.').pop());
      var atoms = v.getModel().selectedAtoms({});
      if (!atoms.length) { v.clear(); st.querySelector('canvas')?.remove(); throw new Error('file'); }
      if (ld) ld.remove();
      molApply(v, a, m); v.zoomTo(); v.zoom(a.type === 'mol' ? 0.78 : 1.15); v.render();
      if (m.spin) v.spin('y', 0.5);
      /* 悬停残基：右下角显示「残基 · 编号 · pLDDT」 */
      /* 悬停：在光标旁显示位点 / 原子的详细信息卡，并在该位置放一个半透明标记球 */
      var card = st.querySelector('.mol-card'), px = 0, py = 0, mark = null, chg = molCharges(r[1]);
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
    var id = st.dataset.mol, a = molAsset(s, id); if (!a) return;
    var m = molState(s, id, a), k = b.dataset.k;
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
  function webBar(name, action, id, source, url) {
    function mode(value, label, on) {
      return '<button type="button" data-a="' + action + '" data-id="' + esc(id) + '" data-v="' + value + '" aria-pressed="' + on + '"' + (on ? ' class="on"' : '') + '>' + label + '</button>';
    }
    return '<div class="web-bar"><span class="mol-seg" role="group" aria-label="查看方式">' + mode('view', '预览', !source) + mode('src', '源码', !!source) + '</span>'
      + '<span class="web-url" title="' + esc(name) + '">' + ic('globe') + '<span>' + esc(name) + '</span></span>'
      + (url ? '<a class="ct-i" href="' + esc(url) + '" target="_blank" rel="noopener" aria-label="在新标签页打开" data-tip="在新标签页打开">' + ic('ext') + '</a>' : '') + '</div>';
  }
  function webFrame(bar, title, attrs, notice) {
    return '<div class="cp-doc pv-web">' + bar + (notice || '') + '<div class="web-stage"><iframe class="web-frame" ' + attrs + ' title="' + esc(title) + '" loading="lazy"></iframe></div></div>';
  }
  function fileCodeBlock(language, html, label) {
    label = label || '复制代码';
    return codeLines('<div class="cb-code"><div class="cb-h"><span></span><span class="cb-r"><em>' + esc(language) + '</em>'
      + '<button type="button" class="cb-copy" data-a="code-copy" title="' + label + '" aria-label="' + label + '">' + ic('copy') + '</button></span></div><pre>' + html + '</pre></div>');
  }
  function webSource(bar, txt, notice) {
    return '<div class="cp-doc pv-web is-src">' + bar + (notice || '') + '<div class="pv-code">'
      + fileCodeBlock('HTML · ' + txt.split('\n').length + ' 行', webHl(txt), '复制源码') + '</div></div>';
  }
  function webPreview(s, a, id) {
    var m = webState(s, id), url = encodeURI(a.src), bar = webBar(fileName(a), 'web', id, m === 'src', url);
    if (m === 'view') return webFrame(bar, a.name, 'src="' + esc(url) + '"');
    var txt = webSrc[a.src];
    if (txt == null) {
      fetch(a.src).then(function (r) { return r.text(); }).then(function (t) { webSrc[a.src] = t; var ss = sessions[cur]; if (ss) draw(ss); }, function () { webSrc[a.src] = ''; });
      return '<div class="cp-doc pv-web">' + bar + '<div class="mol-load">' + SPIN + '正在读取源码…</div></div>';
    }
    return webSource(bar, txt);
  }
  /* 预览页的主题跟随应用：同源页面，加载后直接写入 data-theme */
  function syncWebTheme() {
    var f = document.querySelector('#chat-panel .web-frame'); if (!f) return;
    var dark = document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    try { var d = f.contentDocument; if (d && d.documentElement) d.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light'); } catch (e) {}
  }
  document.addEventListener('load', function (e) { if (e.target && e.target.classList && e.target.classList.contains('web-frame')) syncWebTheme(); }, true);
  new MutationObserver(syncWebTheme).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  function documentPreview(contents) {
    return '<div class="cp-doc pv-document">' + contents + '</div>';
  }
  function figurePreview(contents, caption, zoom, name) {
    return '<div class="cp-doc pv-fig"><div class="pv-stage"><div class="pv-canvas" style="width:' + zoom + '%" data-image-name="' + esc(name) + '" tabindex="0" role="group" aria-label="图片预览" aria-haspopup="menu">' + contents + '</div></div><p class="pv-cap">' + caption + '</p></div>';
  }
  function downloadFile(source, name) {
    var blobUrl = source instanceof Blob ? URL.createObjectURL(source) : null;
    var link = document.createElement('a');
    link.href = blobUrl || source;
    link.download = name;
    link.click();
    if (blobUrl) setTimeout(function () { URL.revokeObjectURL(blobUrl); }, 1000);
  }
  function standaloneFigure(image) {
    var svg = image.cloneNode(true), bounds = image.viewBox.baseVal;
    var width = bounds.width || image.clientWidth, height = bounds.height || image.clientHeight;
    svg.setAttribute('width', width);
    svg.setAttribute('height', height);
    var style = getComputedStyle(image);
    ['color', 'font-family', 'font-size', 'font-weight', 'fill', 'stroke', 'stroke-width', 'stroke-linecap', 'stroke-linejoin'].forEach(function (name) {
      svg.style.setProperty(name, style.getPropertyValue(name));
    });
    // 内联图表从页面继承主题变量，单独打开时仍需保留原来的绘图颜色。
    for (var match of svg.outerHTML.matchAll(/var\((--[\w-]+)/g)) {
      svg.style.setProperty(match[1], style.getPropertyValue(match[1]));
    }
    var paper = document.createElementNS(svg.namespaceURI, 'rect');
    paper.setAttribute('x', bounds.x);
    paper.setAttribute('y', bounds.y);
    paper.setAttribute('width', width);
    paper.setAttribute('height', height);
    paper.setAttribute('fill', getComputedStyle(image.closest('.pv-stage')).backgroundColor);
    paper.setAttribute('stroke', 'none');
    svg.prepend(paper);
    return new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' });
  }
  async function figurePng(image) {
    var raster = image instanceof HTMLImageElement ? image : new Image();
    var svgUrl = raster === image ? null : URL.createObjectURL(standaloneFigure(image));
    if (svgUrl) raster.src = svgUrl;
    try {
      await raster.decode();
      var canvas = document.createElement('canvas'), scale = svgUrl ? 2 : 1;
      canvas.width = raster.naturalWidth * scale;
      canvas.height = raster.naturalHeight * scale;
      canvas.getContext('2d').drawImage(raster, 0, 0, canvas.width, canvas.height);
      return await new Promise(function (resolve, reject) {
        canvas.toBlob(function (blob) { if (blob) resolve(blob); else reject(new Error('图片编码失败')); }, 'image/png');
      });
    } finally {
      if (svgUrl) URL.revokeObjectURL(svgUrl);
    }
  }
  function bindFigureMenu(view) {
    var panel = $('chat-panel'), target = null;
    var menu = document.createElement('div');
    menu.className = 'pv-menu-in figure-menu';
    menu.setAttribute('role', 'menu');
    menu.setAttribute('aria-label', '图片操作');
    menu.hidden = true;
    menu.innerHTML = '<button type="button" class="me-i" role="menuitem" data-image-action="copy">' + ic('copy') + '<span>复制图片</span></button>'
      + '<button type="button" class="me-i" role="menuitem" data-image-action="save">' + ic('tDownload') + '<span>保存图片</span></button>';
    view.append(menu);
    function close(restoreFocus) {
      if (!target) return;
      var canvas = target.canvas;
      target = null;
      menu.hidden = true;
      if (restoreFocus && canvas.isConnected) canvas.focus({ preventScroll: true });
    }
    function open(event, keyboard) {
      var canvas = event.target.closest('.pv-canvas[data-image-name]'), image = canvas && canvas.querySelector('img.pv-image, svg.fig');
      if (!image || (image instanceof HTMLImageElement && !image.naturalWidth)) return;
      event.preventDefault();
      target = { canvas: canvas, image: image };
      menu.hidden = false;
      var imageBounds = image.getBoundingClientRect();
      var x = keyboard ? imageBounds.left + 8 : event.clientX, y = keyboard ? imageBounds.top + 8 : event.clientY;
      menu.style.left = Math.max(8, Math.min(x, innerWidth - menu.offsetWidth - 8)) + 'px';
      menu.style.top = Math.max(8, Math.min(y, innerHeight - menu.offsetHeight - 8)) + 'px';
      menu.firstElementChild.focus({ preventScroll: true });
    }
    panel.addEventListener('contextmenu', function (event) { open(event, false); });
    panel.addEventListener('keydown', function (event) {
      if (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10')) open(event, true);
    });
    menu.addEventListener('click', async function (event) {
      var button = event.target.closest('[data-image-action]');
      if (!button || !target) return;
      var image = target.image, name = target.canvas.dataset.imageName;
      close(true);
      if (button.dataset.imageAction === 'save') {
        downloadFile(image instanceof HTMLImageElement ? (image.currentSrc || image.src) : standaloneFigure(image), name);
        return;
      }
      try {
        if (!navigator.clipboard?.write || !window.ClipboardItem) throw new Error('当前浏览器不支持图片剪贴板');
        // 在点击事件内开始写入，图片转换由剪贴板等待完成。
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': figurePng(image) })]);
        M.toast('已复制图片');
      } catch (e) { M.toast('复制图片失败，可使用「保存图片」'); }
    });
    menu.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(true); }
      else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        (event.target === menu.firstElementChild ? menu.lastElementChild : menu.firstElementChild).focus({ preventScroll: true });
      }
    });
    menu.addEventListener('focusout', function (event) { if (!menu.contains(event.relatedTarget)) close(false); });
    document.addEventListener('pointerdown', function (event) { if (!menu.contains(event.target)) close(false); });
    panel.addEventListener('scroll', function () { close(false); }, true);
    window.addEventListener('resize', function () { close(false); });
    return close;
  }
  function sheetPreview(caption, body, rows, cols, wrap, workbook) {
    var foot = '<span class="pv-foot">' + rows + ' 行 × ' + cols + ' 列</span>';
    body = /<p class="tnote">[\s\S]*?<\/p>/.test(body) ? body.replace(/(<p class="tnote">[\s\S]*?<\/p>)/, '<div class="pv-note">$1' + foot + '</div>') : body + '<div class="pv-note">' + foot + '</div>';
    return '<div class="cp-doc pv-sheet' + (workbook ? ' pv-workbook' : '') + '"><p class="pv-cap">' + caption + '</p><div class="' + wrap + '">' + body + '</div></div>';
  }
  function codePreview(body, notice) {
    return '<div class="cp-doc pv-code">' + (notice || '') + body + '</div>';
  }
  function emptyPreview(icon, name, details, action, label) {
    return '<div class="cp-doc pv-none"><span class="ws-mark">' + icon + '</span><h3>' + esc(name) + '</h3>' + details
      + '<button type="button" class="b2" data-a="' + action + '">' + label + '</button></div>';
  }
  function previewIndex(s, id) { return wsOf(s).previewIndex[id] || 0; }
  function pagedPreview(s, a, id) {
    var index = previewIndex(s, id), unit = a.pageUnit || '页', zoom = wsOf(s).zoom[id] || 100;
    var maxWidth = (a.pageUnit ? 1000 : 680) * zoom / 100;
    var attrs = ' data-a="artifact-index" data-id="' + esc(id) + '"';
    var label = '第 ' + (index + 1) + ' ' + unit;
    var image = '<img class="pv-page-image" src="' + esc(a.pages[index]) + '" alt="' + esc(fileName(a) + ' · ' + label) + '">';
    return '<div class="cp-doc pv-pages"><div class="pv-page-canvas" style="width:min(' + zoom + '%,' + maxWidth + 'px)">' + image + '</div></div>'
      + '<div class="pv-file-nav pv-page-nav" role="group" aria-label="页面导航">'
      + '<button type="button" class="ct-i pv-prev"' + attrs + ' data-v="' + (index - 1) + '" aria-label="上一' + unit + '"' + (index === 0 ? ' disabled' : '') + '>' + ic('tChev') + '</button>'
      + '<span aria-live="polite">' + (index + 1) + ' / ' + a.pages.length + ' ' + unit + '</span>'
      + '<button type="button" class="ct-i"' + attrs + ' data-v="' + (index + 1) + '" aria-label="下一' + unit + '"' + (index === a.pages.length - 1 ? ' disabled' : '') + '>' + ic('tChev') + '</button></div>';
  }
  function workbookPreview(s, a, id) {
    var index = previewIndex(s, id), active = a.sheets[index];
    return storedSheet(active, { csv: { rows: active.rows } }, true)
      + '<div class="pv-file-nav pv-sheet-nav" role="group" aria-label="工作表">'
      + a.sheets.map(function (sheet, i) {
        var on = i === index;
        return '<button type="button" class="' + (on ? 'on' : '') + '" data-a="artifact-index" data-id="' + esc(id) + '" data-v="' + i + '" aria-pressed="' + on + '">' + esc(sheet.name) + '</button>';
      }).join('') + '</div>';
  }
  function wsPreview(s, a, t, id, source) {
    var mark = function (h) { return answerMarkup(s, h, t && t.review); };
    var wrap = t && t.review ? 'view-' + s.ui.view : 'is-draft';
    if (a.pages) return pagedPreview(s, a, id);
    if (a.sheets) return workbookPreview(s, a, id);
    if (a.fileRef) return storedPreview(s, a, window.INPUT_FILES.state(a), id, 'artifact', source);
    if (a.type === 'doc') return documentPreview('<div class="' + wrap + '">' + mark(artBody(a)) + docRefs(s, a) + '</div>');
    if (a.type === 'fig') return figurePreview(a.body, a.cap, wsOf(s).zoom[id] || 100, fileName(a));
    if (a.type === 'table') {
      var rows = Math.max(0, (a.body.match(/<tr>/g) || []).length - 1), cols = (a.body.match(/<th[ >]/g) || []).length;
      return sheetPreview(a.cap, mark(a.body), rows, cols, wrap);
    }
    if (a.type === 'code') return codePreview(codeLines(a.body));
    if (a.type === 'struct' || a.type === 'mol') return molPreview(s, a, id);
    if (a.type === 'surf') return surfPreview(s, a, id);
    if (a.type === 'web') return webPreview(s, a, id);
    return emptyPreview(ic(a.ic || 'tFiles'), fileName(a), '<p>' + esc(a.meta || '') + '</p><p>这种文件暂时不能在这里预览，可以下载后查看。</p>', 'dl', '下载文件');
  }
  function isImageFile(format) {
    return /^(svg|png|jpe?g|gif|webp|avif|bmp|ico)$/.test(format);
  }
  function isModelFile(format) {
    return /^(pdb|cif|mmcif|sdf|xyz)$/.test(format);
  }
  function storedSheet(file, p, workbook) {
    var rows = p.csv.rows, data = rows.slice(1);
    var width = rows.reduce(function (max, row) { return Math.max(max, row.length); }, 0), cols = Math.min(30, width);
    var numeric = Array.from({ length: cols }, function (_, index) {
      var values = data.map(function (row) { return (row[index] || '').trim(); }).filter(Boolean);
      return values.length > 0 && values.every(function (value) {
        return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+|%)?$/i.test(value);
      });
    });
    function rowHtml(row, tag) {
      return '<tr>' + numeric.map(function (right, index) {
        return '<' + tag + (right ? ' class="r"' : '') + '>' + esc(row[index] || '') + '</' + tag + '>';
      }).join('') + '</tr>';
    }
    var table = '<div class="tb3-s"><table class="tb3"><thead>' + rowHtml(rows[0] || [], 'th') + '</thead><tbody>'
      + data.map(function (row) { return rowHtml(row, 'td'); }).join('') + '</tbody></table></div>';
    var notes = [];
    if (p.cut) notes.push('文件较大，当前预览前 512 KB。');
    if (p.csv.cut || width > cols) notes.push('最多预览前 200 行、30 列。');
    if (notes.length) table += '<p class="tnote">' + notes.join('') + '下载可查看完整文件。</p>';
    return sheetPreview(esc(file.name), table, data.length, cols, 'is-draft', workbook);
  }
  function storedPreview(s, file, p, id, origin, source) {
    var download = origin === 'artifact' ? 'dl' : origin + '-download';
    if (p.status === 'loading') return '<div class="cp-doc pv-none" role="status"><p>正在读取文件…</p></div>';
    if (p.status !== 'ready') {
      if (origin === 'artifact') return emptyPreview(ic(file.ic), file.name, '<p>预览读取失败，可以下载原件查看。</p>', download, '下载文件');
      var missing = p.status === 'missing', text = missing ? '这份历史文件只保留了文件信息。选择原文件后即可预览。' : '文件读取失败，请重新选择原文件。';
      return emptyPreview(S.fileIcon(window.INPUT_FILES.extension(file)), file.name, '<p>' + text + '</p>', 'input-relink', origin === 'local' ? '选择此文件夹' : '选择原文件');
    }
    var format = p.kind, name = esc(file.name);
    var notice = p.cut ? '<p class="input-note">文件较大，当前预览前 512 KB，下载可查看完整文件。</p>' : '';
    if (/^html?$/.test(format)) {
      var bar = webBar(file.name, origin + '-mode', id, source);
      if (source) return webSource(bar, p.text, notice);
      // 上传的网页只做静态预览，禁止执行脚本和加载外部资源。
      var policy = '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; font-src data:; base-uri \'none\'; form-action \'none\'">';
      return webFrame(bar, file.name, 'sandbox srcdoc="' + esc(policy + p.text) + '" referrerpolicy="no-referrer"', notice);
    }
    if (isImageFile(format) && !source) return figurePreview('<img class="pv-image" src="' + esc(p.url) + '" alt="' + name + '">', name, wsOf(s).zoom[id] || 100, file.name);
    if (format === 'pdf') return documentPreview('<iframe class="pv-pdf" src="' + esc(p.url) + '" title="' + name + '"></iframe>');
    if (isModelFile(format) && !source) return molPreview(s, storedModel(file, p), id);
    if (p.markdown != null && !source) return documentPreview(notice + '<article class="' + (origin === 'artifact' ? 'ans pv-markdown' : 'paper') + '">' + p.markdown + '</article>');
    if (p.csv && !source) return storedSheet(file, p);
    if (p.text != null) {
      var lang = ({ txt: 'text', markdown: 'md', yml: 'yaml' })[format] || format.toUpperCase() || 'text';
      var code = window.MD.highlightCode(lang, p.text);
      return codePreview(fileCodeBlock(code.language, code.html, source || format === 'txt' ? '复制原文' : '复制代码'), notice);
    }
    return emptyPreview(S.fileIcon(format), file.name, '<p>这种文件暂时不能在这里预览，可以下载后查看。</p>', download, '下载文件');
  }
  function storedFilePanel(s, file, origin, source, crumbs) {
    var files = window.INPUT_FILES, p = files.state(file), id = origin + '-' + files.identity(file);
    var format = files.extension(file), zoom = p.status === 'ready' && !source && isImageFile(format) ? pvZoom(s, id) : '';
    var modes = p.status === 'ready' && (/^(md|markdown|csv|tsv|svg)$/.test(format) || isModelFile(format)) ? pvModes(origin + '-mode', source ? 'src' : 'view', [['src', 'tCode', '原文']]) : '';
    return '<div class="cp-art"><div class="cp-sub">' + wsBreadcrumb(crumbs) + '<span class="sp"></span>' + zoom + modes
      + pvActions(origin + '-download', origin === 'local' ? '下载本地文件' : '下载输入文件') + '</div>'
      + storedPreview(s, file, p, id, origin, source) + '</div>';
  }
  function pvZoom(s, id) {
    var z = wsOf(s).zoom[id] || 100, attrs = ' data-a="ws-zoom" data-id="' + esc(id) + '"';
    return '<span class="pv-zoom" role="group" aria-label="缩放"><button type="button" class="ct-i"' + attrs + ' data-v="-" aria-label="缩小" title="缩小"' + (z <= 60 ? ' disabled' : '') + '>' + ic('tMinus')
      + '</button><button type="button" class="pv-z"' + attrs + ' data-v="0" title="恢复到适应宽度">' + z
      + '%</button><button type="button" class="ct-i"' + attrs + ' data-v="+" aria-label="放大" title="放大"' + (z >= 240 ? ' disabled' : '') + '>' + ic('tPlus') + '</button></span>';
  }
  function pvModes(action, selected, alternatives) {
    function seg(value, icon, label) {
      var on = selected === value;
      return '<button type="button" class="pv-sb' + (on ? ' on' : '') + '" data-a="' + action + '" data-id="' + value + '" aria-pressed="' + on + '" aria-label="' + label + '" data-tip="' + label + '">' + ic(icon) + '</button>';
    }
    return '<span class="pv-seg" role="group" aria-label="查看方式">' + [['view', 'eye', '预览']].concat(alternatives).map(function (mode) { return seg.apply(null, mode); }).join('') + '</span><i class="pv-div" aria-hidden="true"></i>';
  }
  function pvActions(download, label) {
    var wide = $('chatview').classList.contains('ws-wide');
    return '<button type="button" class="ct-i pv-i' + (wide ? ' on' : '') + '" data-a="ws-wide" aria-pressed="' + wide + '" aria-label="' + (wide ? '恢复宽度' : '放大查看') + '" data-tip="' + (wide ? '恢复宽度' : '放大查看') + '">' + ic(wide ? 'tShrink' : 'tExpand') + '</button>'
      + '<button type="button" class="ct-i pv-i" data-a="' + download + '" aria-label="' + label + '" data-tip="下载">' + ic('tDownload') + '</button>';
  }
  /* 文件工具条：预览 / 溯源是一组图标切换（只有能溯源的文件才出现），然后是下载和「更多」。
     「更多」悬停或聚焦时展开：打开所在文件夹（本机）、就此文件提问（把文件引用到输入框）。图标按钮都有文字提示 */
  function pvTools(sub, alternatives, id) {
    return (alternatives.length ? pvModes('tab', sub, alternatives) : '') + pvActions('dl', '下载')
      + '<span class="pv-more"><button type="button" class="ct-i pv-i" aria-label="更多操作" aria-haspopup="menu">' + ic('tMore') + '</button>'
      + '<span class="pv-menu" role="menu"><span class="pv-menu-in">'
      + '<button type="button" role="menuitem" data-a="ws-folder" data-id="' + id + '">' + ic('folder') + '<span><b>打开所在文件夹</b><small>在本机的访达中显示这个文件</small></span></button>'
      + '<button type="button" role="menuitem" data-a="ws-ask" data-id="' + id + '">' + ic('chatz') + '<span><b>就此文件提问</b><small>把文件引用到输入框，继续追问</small></span></button>'
      + '</span></span></span>';
  }
  /* ---------- 溯源：在抽屉里查看「这个文件是怎么来的」 ----------
     页签：代码 / 执行日志 / 环境 / 评审结果。内容都取自生成它的步骤记录。 */
  var PROV_TABS = [['code', '代码'], ['log', '执行日志'], ['env', '环境'], ['rev', '评审结果']];
  var KIND_ZH = { skill: '技能', mcp: '连接器', agent: '智能体', code: '代码执行' };
  var KIND_ENV = { skill: 'Python 3.11 · 隔离沙箱', code: 'Python 3.11 · 隔离沙箱', mcp: 'SCP 远程服务（调用结果回传）', agent: '书生-S2 子智能体 · 独立上下文' };
  function provTools(a, t) {
    if (!t) return [];
    return (a.from || []).map(function (id) { return t.toolMap[id]; })
      .filter(function (x) { return x && (x.state === 'ok' || x.state === 'fail'); })
      .map(function (x) { return x.t; });
  }
  /* 生成这个文件的脚本：自身是代码文件就用自身；否则找由同一步骤产出的代码文件 */
  function provCode(a, tools) {
    if (a.type === 'code') return { file: fileName(a), body: a.body };
    for (var i = 0; i < tools.length; i++) for (var k in DEMO.arts) { var c = DEMO.arts[k]; if (c.type === 'code' && (c.from || []).indexOf(tools[i].id) >= 0) return { file: fileName(c), body: c.body }; }
    return null;
  }
  function jsonHtml(o) {
    return esc(JSON.stringify(o, null, 2)).replace(/(&quot;[^&]*?&quot;)(\s*:)/g, '<b>$1</b>$2').replace(/:\s(true|false|null)/g, ': <i>$1</i>');
  }
  function provPanel(s, a, t, id, tools) {
    var w = wsOf(s); w.prov = w.prov || {};
    var tab = w.prov[id];
    if (!PROV_TABS.some(function (p) { return p[0] === tab; })) {
      tab = 'code'; w.prov[id] = tab;
    }
    var first = tools[0];
    var head = '<div class="pr-h"><div class="pr-meta"><span class="pr-run">' + esc(first ? first.run : '—') + '</span><i>·</i><span>' + tools.length + ' 个生成步骤</span></div>'
      + '<div class="pr-tabs" role="tablist" aria-label="溯源内容">' + PROV_TABS.map(function (p) { var on = p[0] === tab; return '<button type="button" role="tab" aria-selected="' + on + '"' + (on ? ' class="on"' : '') + ' data-a="prov-tab" data-id="' + id + '" data-v="' + p[0] + '">' + p[1] + '</button>'; }).join('')
      + '</div></div>';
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
        var fs = reviewCorrections(rv).filter(function (f) { return f.art === id || revisionArtifactIds(rv, f).indexOf(id) >= 0; });
        body = '<div class="pr-card"><div class="pr-card-h"><span class="si">' + RV + '</span><b>评审专家 · ' + esc(rv.r.gate) + '</b><span>' + esc(rv.r.time || '') + '</span></div>'
          + '<div class="pr-checks">' + rv.r.checks.map(function (c) { return '<span>' + ic('tCheck') + esc(c) + '</span>'; }).join('') + '</div>'
          + (fs.length ? fs.map(function (f) { return '<div class="pr-find"><div class="pr-find-h"><b>' + esc(f.title || '') + '</b>' + revisionBadge(rv, f) + '</div><p>' + esc(reviewFindingSummary(rv, f)) + '</p></div>'; }).join('')
            : '<p class="pr-note">这次检查没有针对这个文件提出修订。</p>')
          + '<dl class="pr-kv"><dt>查了</dt><dd>' + esc(rv.r.checked) + '</dd></dl></div>';
      }
    }
    return '<div class="cp-doc pv-prov">' + head + '<div class="pr-b">' + body + '</div></div>';
  }
  function artPanel(s, st, arts) {
    if (!st.id) return '<div class="cp-art">' + wsTree(s, arts) + '</div>';
    var a = DEMO.arts[st.id], t = turnOfOut(s, st.id), tools = provTools(a, t);
    var alternatives = [];
    if (a.rawPreview) alternatives.push(['raw', 'tCode', '原文']);
    if (tools.length) alternatives.push(['src', 'tBranch', '溯源：由哪些步骤生成']);
    var sub = alternatives.some(function (alt) { return alt[0] === st.tab; }) ? st.tab : 'view';
    var body = sub === 'src' ? provPanel(s, a, t, st.id, tools) : wsPreview(s, a, t, st.id, sub === 'raw');
    var zoom = (a.type === 'fig' || a.pages) && sub === 'view' ? pvZoom(s, st.id) : '';
    var crumbs = [wsBackCrumb(tabInfo(s, 'files').t, 'ws-root')];
    if (WS_TYPE_SORT_ENABLED) crumbs.push({ label: dirName(a), action: 'ws-parent', id: a.type === 'web' ? 'code' : a.type });
    crumbs.push({ label: fileName(a) });
    return '<div class="cp-art"><div class="cp-sub ws-art-toolbar">' + wsBreadcrumb(crumbs)
      + '<span class="ws-art-tools">' + zoom + pvTools(sub, alternatives, st.id) + '</span></div>' + body + '</div>';
  }
  function drawPanel(s) {
    var p = $('chat-panel'), v = $('chatview'), arts = outsOf(s), st = s.ui.panel, rvT = lastReview(s), w = wsOf(s);
    if (st) closeRecentFiles();
    if (!localDirs(s).length) {
      w.tabs = w.tabs.filter(function (key) { return key !== 'local'; });
      if (st && st.kind === 'local') { openTab(s, 'start'); st = s.ui.panel; }
    }
    /* 重播或停止后，已经不存在的文件和修订从标签里移除 */
    w.tabs = w.tabs.filter(function (k) { return k === 'review' ? !!rvT : KINDS[k] || arts.indexOf(k) >= 0; });
    if (st && keyOf(st) && w.tabs.indexOf(keyOf(st)) < 0) st = s.ui.panel = w.tabs.length ? panelOf(w.tabs[0]) : null;
    if (!st) { if (!p.hidden) { closeFigureMenu(); p.hidden = true; p.innerHTML = ''; p._h = ''; v.classList.remove('has-panel', 'art-panel', 'ws-wide'); wsFull(false); } return; }
    w.cur = keyOf(st);
    var body = st.kind === 'review' ? reviewPanel(s, rvT) : st.kind === 'ev' ? evPanel(s) : st.kind === 'start' ? wsStart(s, rvT) : st.kind === 'term' ? wsTerm(s) : st.kind === 'inputs' ? inputPanel(s) : st.kind === 'local' ? localPanel(s) : artPanel(s, st, arts);
    var panelKey = st.kind + (st.id || '') + (st.kind === 'inputs' ? '|' + (w.inputRound || 'all') + '|' + (w.inputFolder || 'all') + '|' + (w.inputId || 'list') + '|' + !!w.inputSource : st.kind === 'local' ? '|' + (w.localFile ? w.localFile.id : 'list') + '|' + !!w.localSource : '');
    if (st.kind === 'ev') panelKey += '|' + (s.ui.sourceTurn || 'all');
    if (st.kind === 'art' && st.id) panelKey += '|' + st.tab + '|' + previewIndex(s, st.id);
    var html = '<div class="ws-grip" data-ws-grip role="separator" aria-orientation="vertical" aria-label="调整工作空间宽度" title="拖动调整宽度，双击恢复默认" tabindex="0"></div>' + wsStrip(s, st) + '<div class="cp-b' + (st.kind === 'review' || st.kind === 'ev' ? '' : ' is-art') + '">' + body + '</div>';
    if (p._h !== html) { closeFigureMenu(); var cb = p.querySelector('.cp-doc') || p.querySelector('.cp-b'), keep = cb ? cb.scrollTop : 0, same = p._k === panelKey; p.innerHTML = html; p._h = html; p._k = panelKey; var nb = p.querySelector('.cp-doc') || p.querySelector('.cp-b'); if (nb && same) nb.scrollTop = keep;
      /* 当前标签滚到可见位置 */
      var strip = p.querySelector('.ws-tabs'), onTab = strip && strip.querySelector('.ws-tab.on'); if (onTab) { var l = onTab.offsetLeft - strip.offsetLeft; if (l < strip.scrollLeft) strip.scrollLeft = l - 8; else if (l + onTab.offsetWidth > strip.scrollLeft + strip.clientWidth) strip.scrollLeft = l + onTab.offsetWidth - strip.clientWidth + 8; } }
    /* 从收起到打开：整个抽屉从右侧推出 */
    if (p.hidden) { p.classList.remove('enter'); void p.offsetWidth; p.classList.add('enter'); }
    p.hidden = false; v.classList.add('has-panel');
    if (st.kind === 'ev') updateSourceExcerpts(p);
    if (w.revealDir && st.kind === 'art' && !st.id) {
      var parentRow = Array.from(p.querySelectorAll('[data-a="ws-dir"]')).filter(function (row) { return row.dataset.id === w.revealDir; })[0];
      if (parentRow) { parentRow.scrollIntoView({ block: 'nearest' }); parentRow.focus({ preventScroll: true }); }
      w.revealDir = null;
    }
    if (w.revealLocal && st.kind === 'local') {
      var localRow = Array.from(p.querySelectorAll('[data-a="local-dir"]')).filter(function (row) { return row.dataset.id === w.revealLocal; })[0];
      if (localRow) { localRow.scrollIntoView({ block: 'nearest' }); localRow.focus({ preventScroll: true }); }
      w.revealLocal = null;
    }
    mountMol(s); mountSurf(s);
  }
  setInterval(function () { var s = cur && sessions[cur]; if (s && s.state === 'running') updateClock(s); }, 250);

  /* ---------- 定位到证据 ---------- */
  function jumpTool(s, id, focus) {
    var hit = null, turn = null;
    s.m.turns.forEach(function (t) { if (t.toolMap[id]) { hit = t.toolMap[id]; turn = t; } });
    if (!hit) return;
    s.ui.proc[turn.id] = true; if (hit.step) s.ui.step[hit.step.id] = true; s.ui.tool[id] = true; if (hit.parent) s.ui.tool[hit.parent.t.id] = true;
    if (window.innerWidth < 1100) s.ui.panel = null;
    follow = false;
    draw(s);
    var el = $('chat-list').querySelector('.tl[data-tool="' + CSS.escape(id) + '"]');
    if (el) {
      if (focus) el.firstElementChild.focus({ preventScroll: true });
      reveal(el, { block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      el.classList.remove('flash');
      void el.offsetWidth;
      el.classList.add('flash');
    }
    updateBottom();
  }
  var popT;
  function hidePop() { clearTimeout(popT); $('cite-pop').hidden = true; }
  function openSource(s, turnId, ev, keyboard) {
    var turn = turnId && s.m.turns.find(function (t) { return t.id === turnId; });
    var scope = turn && (!ev || answerRefIds(turn).includes(ev)) ? turn.id : null;
    if (!ev || s.ui.sourceTurn !== scope || s.ui.sourceFilter !== sourceKind(DEMO.refs[ev])) s.ui.sourceFilter = 'all';
    s.ui.sourceTurn = scope;
    hidePop(); openTab(s, 'ev');
    var keep = $('chat-stream').scrollTop, f = follow; follow = false; draw(s); $('chat-stream').scrollTop = keep; follow = f;
    var panel = $('chat-panel'), card = ev && panel.querySelector('.ev-r[data-evr="' + ev + '"]');
    if (!ev) panel.querySelector('.cp-b').scrollTop = 0;
    if (card) { reveal(card, { block: 'nearest' }); card.classList.remove('flash'); void card.offsetWidth; card.classList.add('flash'); }
    var target = keyboard && (card && card.querySelector('.source-link') || panel.querySelector('.source-filters [aria-pressed="true"], .ref-list .source-link'));
    if (target) target.focus({ preventScroll: true });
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
  function queuedEvents(s, op, ctx) {
    var first = turnStart(op.text, op.att, op.model, op.runAt, op.id);
    var steps = DEMO.scenarios.followup;
    if (s.scenario === REMOTE.scenario && op.sshHost) {
      first.sshHost = op.sshHost;
      steps = REMOTE.steps(op);
    }
    return [first].concat(compile(steps, ctx || { n: 1000 + (s.ops.indexOf(op) + 1) * 100 }));
  }
  function cutCurrent(s, at) {
    var queued = window.MESSAGE_QUEUE.pending(s).map(function (item) { return item.op; }), ids = new Set(queued.map(function (op) { return op.id; }));
    s.ops = s.ops.filter(function (op) { return !ids.has(op.id); }); s.ops.push({ t: 'cut', at: at });
    s.events = s.events.slice(0, at).concat([{ type: 'stopped', wait: 0 }]);
    queued.forEach(function (op) { s.ops.push(op); s.events = s.events.concat(queuedEvents(s, op)); });
  }
  function releaseQueue(s) {
    if (!s.ui.queueHeld) return;
    var next = s.events[s.cursor];
    if (!next || next.queueId !== s.ui.queueEditing) { s.ui.queueHeld = false; if (s.state === 'running') tick(s); }
  }
  function bind() {
    bindGrip();
    if (window.ResizeObserver) {
      var sourcePanel = $('chat-panel'), chatList = $('chat-list');
      new ResizeObserver(function () { if (!sourcePanel.hidden) updateSourceExcerpts(sourcePanel); }).observe(sourcePanel);
      new ResizeObserver(function () { updateThinkingRecordFades(chatList); }).observe(chatList);
    }
    queuePopover = window.MESSAGE_QUEUE.create({
      list: function () { var s = sessions[cur]; return s ? window.MESSAGE_QUEUE.pending(s).map(function (item) { return item.op; }) : []; },
      editing: function (id) { var s = sessions[cur]; if (s) { s.ui.queueEditing = id; releaseQueue(s); } },
      send: function (id) {
        var s = sessions[cur]; if (!s) return false;
        if (CHAT.blocked()) { M.toast('当前额度暂不可用，消息仍在队列中'); return false; }
        var list = window.MESSAGE_QUEUE.pending(s).map(function (item) { return item.op; });
        var index = list.findIndex(function (op) { return op.id === id; }); if (index < 0) return false;
        list.unshift(list.splice(index, 1)[0]);
        window.MESSAGE_QUEUE.replace(s, list, function (op) { return queuedEvents(s, op); });
        follow = true;
        if (turnOf(s)?.status === 'running') {
          if (s.state === 'confirm') window.HITL_DEMO?.close();
          CHAT.stop();
        } else { s.ui.queueHeld = false; play(s); save(true); }
        return true;
      },
      change: function (list) {
        var s = sessions[cur]; if (!s) return;
        window.MESSAGE_QUEUE.replace(s, list, function (op) { return queuedEvents(s, op); });
        save(true); drawTray(s); drawPanel(s); releaseQueue(s);
      }
    });
    document.addEventListener('pm-input-preview', function (event) {
      var s = sessions[cur], panel = s && s.ui.panel;
      if (!panel) return;
      var artifact = panel.kind === 'art' && DEMO.arts[panel.id];
      if (panel.kind === 'inputs' || panel.kind === 'local' || (artifact && artifact.fileRef === event.detail.key)) drawPanel(s);
    });
    document.addEventListener('pm-local-files', function () { var s = sessions[cur]; if (s && s.ui.panel && (s.ui.panel.kind === 'local' || s.ui.panel.kind === 'start')) drawPanel(s); });
    document.addEventListener('pm-projects', function () { var s = sessions[cur]; if (s && s.ui.panel) drawPanel(s); });
    var view = $('chatview'), st = $('chat-stream');
    closeFigureMenu = bindFigureMenu(view);
    turnNavigation = bindTurnNavigation(st, $('chat-list'));
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && recentTask) { e.preventDefault(); e.stopImmediatePropagation(); closeRecentFiles(true); }
    }, true);
    window.addEventListener('resize', positionRecentFiles);
    window.addEventListener('hashchange', function () { closeRecentFiles(); });
    new MutationObserver(function () {
      if (!recentTask) return;
      var s = sessions[cur];
      if (!s || s.id !== recentTask || s.ui.panel || recentBlocked()) closeRecentFiles();
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class', 'open'] });
    document.addEventListener('pm-local-files', function () { if (recentTask && sessions[cur]) renderRecentFiles(sessions[cur]); });
    var replyMenu = null;
    function closeReplyMenu() {
      if (!replyMenu) return;
      var more = replyMenu;
      replyMenu = null;
      more.querySelector('.act-menu').hidden = true;
      more.querySelector('.act-b').setAttribute('aria-expanded', 'false');
    }
    function openReplyMenu(more) {
      if (S.hideTooltip) S.hideTooltip();
      if (replyMenu === more) return;
      closeReplyMenu();
      replyMenu = more;
      var control = more.querySelector('.act-b'), menu = more.querySelector('.act-menu');
      menu.hidden = false;
      var anchor = control.getBoundingClientRect(), stream = st.getBoundingClientRect(), spaceBelow = stream.bottom - anchor.bottom;
      menu.classList.toggle('is-above', spaceBelow < menu.getBoundingClientRect().height && anchor.top - stream.top > spaceBelow);
      control.setAttribute('aria-expanded', 'true');
    }
    st.addEventListener('pointerover', function (e) {
      var more = e.target.closest('.act-more');
      if (e.pointerType === 'mouse' && more && !more.contains(e.relatedTarget)) openReplyMenu(more);
    });
    st.addEventListener('pointerout', function (e) {
      if (e.pointerType === 'mouse' && replyMenu && replyMenu.contains(e.target) &&
          !replyMenu.contains(e.relatedTarget) && !replyMenu.querySelector(':focus-visible')) closeReplyMenu();
    });
    st.addEventListener('focusout', function (e) {
      if (replyMenu && replyMenu.contains(e.target) && !replyMenu.contains(e.relatedTarget) && !replyMenu.matches(':hover')) closeReplyMenu();
    });
    document.addEventListener('pointerdown', function (e) {
      if (replyMenu && !replyMenu.contains(e.target)) closeReplyMenu();
    });
    $('chat-bottom').innerHTML = ic('tDown');
    st.addEventListener('scroll', function () { closeReplyMenu(); follow = st.scrollHeight - st.scrollTop - st.clientHeight < 48; updateBottom(); });
    st.addEventListener('scroll', function (e) {
      var text = e.target;
      if (!text.matches) return;
      if (text.matches('.th-b.full')) { updateThinkingRecordFade(text); return; }
      if (!text.matches('.run-think-text') || text.parentElement.hidden) return;
      text._scroll = text.scrollTop;
      text._follow = text.scrollHeight - text.clientHeight - text.scrollTop < 12;
      text.parentElement.classList.toggle('can-scroll-up', text.scrollTop > 1);
      text.parentElement.classList.toggle('can-scroll-down', text.scrollHeight - text.clientHeight - text.scrollTop > 1);
      if (!text._follow) { follow = false; updateBottom(); }
    }, true);
    $('chat-bottom').addEventListener('click', function () { follow = true; st.scrollTo({ top: st.scrollHeight, behavior: 'smooth' }); updateBottom(); });
    view.addEventListener('click', function (e) {
      var s = sessions[cur]; if (!s) return;
      var c = e.target.closest('.cite[data-ev],.doc-ref[data-ev]');
      if (c) {
        var answer = c.closest('#chat-list .cb-a[data-turn]');
        openSource(s, s.m.turns.length > 1 && answer && answer.dataset.turn, c.dataset.ev, e.detail === 0); return;
      }
      var xr = e.target.closest('.xref,[data-art-open]'); if (xr && !e.target.closest('[data-a]')) { hidePop(); openFile(s, xr.dataset.art || xr.dataset.artOpen); var k0 = st.scrollTop, f0 = follow; follow = false; draw(s); st.scrollTop = k0; follow = f0; return; }
      var b = e.target.closest('[data-a]');
      if (!b) { var rv = e.target.closest('.rev[role="button"]'); if (rv) openFinding(s, rv.dataset.rev); return; }
      var a = b.dataset.a, id = b.dataset.id, ui = s.ui;
      if (a === 'turn-sources') { openSource(s, id, null, e.detail === 0); return; }
      if (a === 'source-filter' || a === 'source-excerpt') {
        if (a === 'source-filter') ui.sourceFilter = id;
        else {
          ui.sourceExcerpts = ui.sourceExcerpts || {};
          ui.sourceExcerpts[id] = !ui.sourceExcerpts[id];
        }
        drawPanel(s);
        var sourceBody = $('chat-panel').querySelector('.cp-b');
        if (a === 'source-filter') sourceBody.scrollTop = 0;
        sourceBody.querySelector('[data-a="' + a + '"][data-id="' + id + '"]').focus({ preventScroll: true });
        return;
      }
      if (a === 'demo-replay' && canReplayDemo(s)) {
        clearTimeout(s.timer);
        if (s.thinkingFrame) cancelAnimationFrame(s.thinkingFrame);
        var demo = mk({ id: s.id, title: s.title, text: s.text, mode: s.mode, proj: s.proj, att: s.att, model: s.model, firstRunAt: s.firstRunAt, appr: s.appr, scenario: s.scenario, seed: s.seed, state: s.scenario === REMOTE.scenario ? 'done' : 'running' });
        demo.startOnOpen = s.startOnOpen;
        demo.previewTool = s.previewTool;
        if (demo.previewTool) demo.ui.proc.turn0 = true;
        sessions[s.id] = demo;
        save(true); CHAT.open(s.id);
        if (!demo.startOnOpen && demo.state === 'running') tick(demo);
        if (onChange) onChange();
        return;
      }
      if (a === 'recent-toggle') { closeReplyMenu(); toggleRecentFiles(s); return; }
      if (a === 'recent-close') { closeRecentFiles(true); return; }
      if (a === 'recent-all') {
        closeRecentFiles();
        openTab(s, 'start');
        var allScroll = st.scrollTop, allFollow = follow; follow = false; draw(s); st.scrollTop = allScroll; follow = allFollow;
        return;
      }
      if (a === 'recent-open') {
        var recent = recentFile(s, { kind: b.dataset.kind, ref: b.dataset.ref, id: id });
        closeRecentFiles();
        if (!recent) { M.toast('文件已不可用，请从文件列表重新打开'); return; }
        var recentSpace = wsOf(s);
        if (b.dataset.kind === 'art') openFile(s, id);
        else if (b.dataset.kind === 'input') { recentSpace.inputRound = null; recentSpace.inputFolder = null; recentSpace.inputId = id; recentSpace.inputSource = false; openTab(s, 'inputs'); }
        else { recentSpace.localFile = { ref: b.dataset.ref, id: recent.file.fileRef }; recentSpace.localSource = false; openTab(s, 'local'); }
        var recentScroll = st.scrollTop, recentFollow = follow; follow = false; draw(s); st.scrollTop = recentScroll; follow = recentFollow;
        var panel = $('chat-panel'); panel.setAttribute('tabindex', '-1'); panel.focus({ preventScroll: true });
        return;
      }
      if (a === 'act-more') {
        openReplyMenu(b.closest('.act-more'));
        if (e.detail === 0) replyMenu.querySelector('[data-a="act-feedback"]').focus({ preventScroll: true });
        return;
      }
      if (a === 'act-feedback') {
        var index = s.m.turns.findIndex(function (item) { return item.id === id; });
        b.closest('.act-more').querySelector('.act-b').focus({ preventScroll: true });
        closeReplyMenu();
        if (index >= 0 && window.FEEDBACK) window.FEEDBACK.open({
          task: { id: s.id, title: s.title },
          reply: { id: id, number: index + 1 }
        });
        return;
      }
      if (a === 'interrupt-retry') {
        if (s.state !== 'interrupted' || turnOf(s).id !== id) return;
        var failure = s.events[s.cursor - 1];
        if (!failure || failure.type !== 'interrupted') return;
        var startedAt = s.events.findLastIndex(function (event, i) {
          return i < s.cursor && event.type === 'tool_start' && event.tool.id === failure.id;
        });
        if (startedAt < 0) return;
        // 回到中断的调用，已完成的步骤仍由前面的事件恢复。
        s.cursor = startedAt;
        rebuild(s);
        follow = true;
        play(s);
        save(true);
        return;
      }
      if (a === 'interrupt-feedback') {
        var turn = s.m.turns.find(function (item) { return item.id === id; });
        if (turn && turn.interruption && window.FEEDBACK) window.FEEDBACK.open({
          task: { id: s.id, title: s.title },
          interruption: turn.interruption
        });
        return;
      }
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
      if (a === 'review-toggle') { ui.reviewOpen = ui.reviewOpen || {}; ui.reviewOpen[id] = !ui.reviewOpen[id]; }
      else if (a === 'revision-jump') { jumpToRevision(s, id); return; }
      else if (a === 'think') ui.think[id] = !ui.think[id];
      else if (a === 'tool') { var tx = findToolAny(s, id), wasOpen = b.getAttribute('aria-expanded') === 'true'; ui.tool[id] = !wasOpen; if (!tx) return; }
      else if (a === 'step') ui.step[id] = b.getAttribute('aria-expanded') !== 'true';
      else if (a === 'proc') {
        if (b.dataset.thinkingId) {
          var thinkingTurn = s.m.turns.find(function (turn) { return turn.id === id; }), thought = thinkingTurn && findThink(thinkingTurn, b.dataset.thinkingId);
          if (thought) { ui.thinking[thought.id] = !thinkingDetailsOpen(s, thinkingTurn, thought); if (ui.thinking[thought.id]) ui.thinkingPinned[id] = thought.id; else delete ui.thinkingPinned[id]; }
        } else {
          ui.proc[id] = !ui.proc[id];
          var thinkingTurn = s.m.turns.find(function (turn) { return turn.id === id; }), thought = thinkingTurn && thinkingDetail(s, thinkingTurn);
          if (thought) { ui.thinking[thought.id] = false; delete ui.thinkingPinned[id]; }
        }
      }
      else if (a === 'raw') ui.raw[id] = !ui.raw[id];
      else if (a === 'gate') ui.gate[id] = b.getAttribute('aria-expanded') !== 'true';
      else if (a === 'panel') openFile(s, id);
      else if (a === 'input-open') {
        var inputs = wsOf(s);
        if (b.hasAttribute('data-round')) { inputs.inputRound = +b.dataset.round || null; inputs.inputFolder = null; }
        if (inputs.inputId !== id) inputs.inputSource = false;
        inputs.inputId = id;
        openTab(s, 'inputs');
      }
      else if (a === 'input-folder') {
        var folderSpace = wsOf(s); folderSpace.inputRound = +b.dataset.round || null; folderSpace.inputFolder = id; folderSpace.inputId = null;
        folderSpace.inputClosed = folderSpace.inputClosed || {}; folderSpace.inputClosed[id + '/'] = false;
        openTab(s, 'inputs');
      }
      else if (a === 'input-dir') { var inputSpace = wsOf(s); inputSpace.inputClosed[id] = !inputSpace.inputClosed[id]; }
      else if (a === 'input-parent') { var parentSpace = wsOf(s); parentSpace.inputId = null; parentSpace.inputFolder = id; parentSpace.inputClosed[id + '/'] = false; }
      else if (a === 'input-batch' || a === 'input-all') {
        var inputList = wsOf(s);
        inputList.inputRound = a === 'input-batch' ? +id : null;
        inputList.inputId = null; inputList.inputFolder = null;
        openTab(s, 'inputs');
      }
      else if (a === 'input-mode') { wsOf(s).inputSource = (b.dataset.v || id) === 'src'; }
      else if (a === 'local-open') { var localSpace = wsOf(s); localSpace.localFile = { ref: b.dataset.ref, id: id }; localSpace.localSource = false; rememberPanelFile(s); }
      else if (a === 'local-root') { wsOf(s).localFile = null; }
      else if (a === 'local-dir') { var localClosed = wsOf(s).localClosed; localClosed[id] = !localClosed[id]; }
      else if (a === 'local-parent') { var localParent = wsOf(s), localPath = b.dataset.path || ''; localParent.localFile = null; localParent.localClosed[id + '/'] = false; var ancestor = ''; localPath.split('/').filter(Boolean).forEach(function (segment) { ancestor += (ancestor ? '/' : '') + segment; localParent.localClosed[id + '/' + ancestor] = false; }); localParent.revealLocal = id + '/' + localPath; }
      else if (a === 'local-mode') { wsOf(s).localSource = (b.dataset.v || id) === 'src'; }
      else if (a === 'local-download') { var localEntry = selectedLocal(s); if (localEntry) window.INPUT_FILES.download(localEntry.file).catch(function () { M.toast('无法读取文件，请重新选择关联的文件夹。'); }); return; }
      else if (a === 'local-reconnect' || a === 'input-relink' && ui.panel && ui.panel.kind === 'local') { var ref = id || wsOf(s).localFile && wsOf(s).localFile.ref; if (ref) window.LOCAL_FILES.choose(ref).then(function (selected) { if (selected) { wsOf(s).localFile = null; drawPanel(s); } }).catch(function () { M.toast('文件夹读取失败，请重新选择'); }); return; }
      else if (a === 'input-download') { var entry = selectedInput(s); if (entry) window.INPUT_FILES.download(entry.file).catch(function () { M.toast('下载失败，请重新选择原文件。'); }); return; }
      else if (a === 'input-relink') { var legacy = selectedInput(s); if (!legacy) return; window.INPUT_FILES.original(legacy.file).then(function (ref) { if (!ref) return; var oldKey = legacy.key; updateInputRef(s, oldKey, ref); wsOf(s).inputId = ref; save(true); var pos = $('chat-stream').scrollTop, wasFollowing = follow; follow = false; draw(s); $('chat-stream').scrollTop = pos; follow = wasFollowing; }); return; }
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
      else if (a === 'ws-toggle') { var wt = wsOf(s), target = wt.tabs.indexOf(wt.cur) >= 0 ? wt.cur : wt.tabs[0] || 'start'; if (inputFilesOf(s).length && wt.tabs.indexOf('inputs') < 0) wt.tabs.push('inputs'); openTab(s, target); }
      else if (a === 'ws-root') { wsOf(s).revealDir = null; openTab(s, 'files'); }
      else if (a === 'ws-parent') { var parentSpace = wsOf(s); parentSpace.sort = WS_TYPE_SORT_ENABLED ? 'type' : 'time'; parentSpace.closed[id] = false; parentSpace.revealDir = WS_TYPE_SORT_ENABLED ? id : null; openTab(s, 'files'); }
      else if (a === 'ws-sort') { wsOf(s).sort = WS_TYPE_SORT_ENABLED ? b.dataset.v : 'time'; if (document.activeElement) document.activeElement.blur(); }
      else if (a === 'ws-dir') { var wd = wsOf(s); wd.closed[id] = !wd.closed[id]; }
      else if (a === 'ws-zoom') { var wz = wsOf(s), zv = wz.zoom[id] || 100; wz.zoom[id] = b.dataset.v === '0' ? 100 : Math.max(60, Math.min(240, zv + (b.dataset.v === '+' ? 20 : -20))); }
      else if (a === 'panel-close') { ui.panel = null; wsFull(false); }
      else if (a === 'ws-full') { wsFull(!document.documentElement.classList.contains('ws-fullscreen')); }
      else if (a === 'open-kind') {
        /* 标题栏上的「修订」再点一次收起；「产物」和「文件」标签回到目录；修订、来源作为标签打开 */
        if (!b.dataset.tabbar && ui.panel && ui.panel.kind === id) ui.panel = null;
        else openTab(s, id === 'art' ? 'files' : id);
      }
      else if (a === 'tab') ui.panel.tab = id;
      else if (a === 'artifact-index') {
        var preview = DEMO.arts[id], items = preview && (preview.pages || preview.sheets), index = Number(b.dataset.v);
        if (items && Number.isInteger(index) && index >= 0 && index < items.length) wsOf(s).previewIndex[id] = index;
      }
      else if (a === 'view') ui.view = id;
      else if (a === 'ev-jump') { openSource(s, b.dataset.ev); return; }
      else if (a === 'quota-apply') { s.quota = 'wait'; s.quotaAt = Date.now(); quotaWatch(s); save(); M.toast('已提交提额申请，审批通过后会通知你'); }
      else if (a === 'quota-view') { M.toast('原型演示：打开提额申请详情'); return; }
      else if (a === 'sign' || a === 'unsign') {
        s.signed = a === 'sign';
        if (s.state === 'accept' || s.state === 'accepted') s.state = finalState(s);
        changed(s);
      }
      else if (a === 'jump') { hidePop(); jumpTool(s, id); return; }
      else if (a === 'cap-more') { hidePop(); var cp = id.split(':'), ca = s.m.turns[+cp[0]].att[+cp[1]]; if (ca.kind === 'skill') M.openSkill(ca.id); else if (ca.kind === 'scp') M.openScp(ca.id); else M.openAgent(ca.id); return; }
      else if (a === 'act-copy') {
        var ct = s.m.turns.filter(function (x) { return x.id === id; })[0], txt = ct ? answerText(ct) : '';
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(function () { replyCopied(s, id); }, function () { M.toast('复制失败，请手动选择文字'); });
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
        else {
          closeReplyFeedback();
          var want = a === 'act-up' ? 'up' : 'down'; fb.rate = fb.rate === want ? null : want;
          if (fb.rate !== 'down') { delete fb.reasons; delete fb.reasonAt; }
          if (fb.rate === 'up') M.toast('感谢反馈');
        }
        save();
      }
      else if (a === 'dl') {
        var artifact = ui.panel && ui.panel.kind === 'art' && DEMO.arts[ui.panel.id];
        if (!artifact || !(artifact.downloadSrc || artifact.downloadText)) { M.toast('原型演示：下载产物'); return; }
        downloadFile(artifact.downloadSrc || new Blob([artifact.downloadText], { type: artifact.downloadMime }), fileName(artifact));
        return;
      }
      else if (a === 'decide') { decide(s, id, b.dataset.v); return; }
      var keep = st.scrollTop, wasFollow = follow; follow = false; draw(s); st.scrollTop = keep; follow = wasFollow; drawLinks();
      if (a === 'artifact-index' && e.detail === 0) {
        var nav = view.querySelector(b.closest('.pv-sheet-nav') ? '.pv-sheet-nav' : '.pv-page-nav');
        var next = nav && (nav.querySelector('[aria-pressed="true"]') || nav.querySelector('[aria-label="' + b.getAttribute('aria-label') + '"]:not(:disabled)') || nav.querySelector('button:not(:disabled)'));
        if (next) next.focus({ preventScroll: true });
      }
      if (a === 'act-down' && s.fb[id].rate === 'down') openReplyFeedback(s, id, e.detail === 0);
      if (a === 'review-toggle') { var reviewButton = Array.from(view.querySelectorAll('[data-a="review-toggle"]')).filter(function (button) { return button.dataset.id === id; })[0]; if (reviewButton) reviewButton.focus({ preventScroll: true }); }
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
      if (c.dataset.ev) pop.innerHTML = refCard(s, c.dataset.ev); else if (c.dataset.art) pop.innerHTML = artCard(c.dataset.art, c.dataset.artTask); else if (c.dataset.cap) { var ch = capCard(s, c.dataset.cap); if (!ch) return; pop.innerHTML = ch; } else return;
      pop.classList.toggle('is-art', !!c.dataset.art); var pa = c.dataset.art && DEMO.arts[c.dataset.art]; pop.classList.toggle('is-file', !!pa && !pa.thumb && pa.type !== 'fig' && pa.type !== 'table'); pop.classList.toggle('is-cap', !!c.dataset.cap); pop.hidden = false;
      var r = c.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight;
      pop.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
      pop.style.top = (r.top - h - 8 < 8 ? r.bottom + 8 : r.top - h - 8) + 'px';
    }
    var SEL = '.cite,.doc-ref,.xref,[data-cap],.tag.is-art,.fcard.is-art';
    view.addEventListener('mouseover', function (e) { var c = e.target.closest(SEL); if (c) { clearTimeout(popT); popT = setTimeout(function () { showPop(c); }, 120); } });
    view.addEventListener('mouseout', function (e) { if (e.target.closest(SEL) || e.target.closest('#cite-pop')) { clearTimeout(popT); popT = setTimeout(hidePop, 180); } });
    pop.addEventListener('mouseover', function () { clearTimeout(popT); });
    view.addEventListener('focusin', function (e) { var c = e.target.closest('.cite,.doc-ref,[data-cap]'); if (c) showPop(c); });
    view.addEventListener('focusout', function (e) { if (e.target.closest('.cite,.doc-ref,[data-cap]')) { clearTimeout(popT); popT = setTimeout(hidePop, 180); } });
    view.addEventListener('keydown', function (e) { var c = e.target.closest('.cite,.doc-ref,a.xref[role="button"],.tag.is-art,.rev[role="button"]'); if (c && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); c.click(); } if (e.key === 'Escape' && !pop.hidden) { hidePop(); e.stopPropagation(); } });
    st.addEventListener('scroll', function () { pop.hidden = true; });
    /* Esc：全屏时先退出全屏，再按一次才收起工作空间 */
    document.addEventListener('keydown', function (e) {
      var s = sessions[cur];
      if (e.key !== 'Escape' || !s || view.hidden) return;
      if (replyMenu) {
        if (replyMenu.contains(document.activeElement)) replyMenu.querySelector('.act-b').focus({ preventScroll: true });
        closeReplyMenu();
        return;
      }
      if (!s.ui.panel) return;
      if (document.documentElement.classList.contains('ws-fullscreen')) { wsFull(false); draw(s); return; }
      s.ui.panel = null; draw(s);
    });
    window.addEventListener('hashchange', function () { closeReplyMenu(); if (!/^#chat\//.test(location.hash)) wsFull(false); });
  }
  var hotId = null;
  function hotRev(id) {
    if (id === hotId) return; hotId = id;
    [].forEach.call($('chatview').querySelectorAll('[data-rev]'), function (n) { n.classList.toggle('hot', !!id && n.dataset.rev === id); });
  }
  function jumpToRevision(s, id) {
    var turn = lastReview(s);
    var target = turn && $('chat-list').querySelector('.cb-a[data-turn="' + CSS.escape(turn.id) + '"] .rev[role="button"][data-rev="' + CSS.escape(id) + '"]');
    if (!target) return;
    follow = false;
    var narrow = window.innerWidth <= 1100;
    if (narrow || document.documentElement.classList.contains('ws-fullscreen')) {
      wsFull(false);
      if (narrow) s.ui.panel = null;
      draw(s);
    }
    reveal(target, { block: 'center' });
    target.focus({ preventScroll: true });
    target.classList.remove('flash'); void target.offsetWidth; target.classList.add('flash');
    drawLinks();
  }
  function openFinding(s, id) {
    var turn = lastReview(s);
    if (!turn || !reviewCorrections(turn.review).some(function (f) { return f.id === id; })) return;
    s.ui.reviewOpen = s.ui.reviewOpen || {}; s.ui.reviewOpen['finding-' + id] = true;
    openTab(s, 'review'); var keep = $('chat-stream').scrollTop, f = follow; follow = false; draw(s); $('chat-stream').scrollTop = keep; follow = f;
    var card = document.querySelector('.fd[data-rev="' + id + '"]');
    if (card) { reveal(card, { block: 'nearest' }); card.classList.remove('flash'); void card.offsetWidth; card.classList.add('flash'); }
    drawLinks();
  }
  function findToolAny(s, id) { var f = null; s.m.turns.forEach(function (t) { if (t.toolMap[id]) f = t.toolMap[id]; }); return f; }
  function decide(s, id, v) {
    var active = s.events[s.cursor - 1];
    if (s.state !== 'confirm' || !active || active.type !== 'confirm' || active.c.id !== id) return;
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
    renameProject: function (oldName, name) {
      order.forEach(function (id) { if (sessions[id].proj === oldName) sessions[id].proj = name; });
      save(true); S.refreshRecent(); if (cur && sessions[cur]) { $('chat-top')._h = ''; drawTop(sessions[cur]); }
    },
    removeProject: function (name) {
      var removed = order.filter(function (id) { return sessions[id].proj === name; });
      removed.forEach(function (id) { clearTimeout(sessions[id].timer); delete sessions[id]; });
      order = order.filter(function (id) { return removed.indexOf(id) < 0; });
      save(true); S.refreshRecent();
      if (removed.indexOf(cur) >= 0) location.hash = '#new';
      return removed;
    },
    setUnread: function (id, v) { var x = sessions[id]; if (!x) return; x.unread = !!v; save(); S.refreshRecent(); },
    remove: function (id) { if (!sessions[id]) return; if (id === cur) { deleteTask(id); return; } delete sessions[id]; order = order.filter(function (k) { return k !== id; }); save(); S.refreshRecent(); },
    currentId: function () { return cur; },
    remoteDemo: function (id) { return sessions[id]?.scenario === REMOTE.scenario; },
    /* @ 默认只列本任务文件；输入关键词后，补充同一项目其他任务的产物。 */
    mentions: function (query) {
      return mentionFiles(sessions[cur], query);
    },
    has: function (id) { return !!sessions[id]; },
    setOnChange: function (fn) { onChange = fn; },
    running: function (id) { var s = sessions[id]; return !!s && (s.state === 'running' || s.state === 'confirm'); },
    create: function (o) {
      var text = o.text || '新任务', id = 'c' + Date.now().toString(36) + (++uid);
      var s = mk({ id: id, title: text.length > 18 ? text.slice(0, 18) + '…' : text, text: text, mode: o.mode, proj: o.proj, att: o.att, appr: o.appr, model: o.model, firstRunAt: o.runAt, scenario: o.mode === 'quick' ? 'quick' : 'research' });
      sessions[id] = s; order.unshift(id); S.noteProjectUse(s.proj); S.refreshRecent();
      save(true);
      setTimeout(function () { tick(s); }, 340);
      return id;
    },
    open: function (id) {
      var s = sessions[id]; if (!s) return;
      closeReplyFeedback();
      turnNavigation.closePreview();
      if (s.unread) { s.unread = false; save(); }
      if (queuePopover) queuePopover.close();
      REMOTE.close();
      cur = id; var list = $('chat-list'); list.innerHTML = ''; list._m = {};
      var p = $('chat-panel'); p._h = ''; $('chat-top')._h = '';
      follow = s.state === 'running' || s.state === 'confirm';
      var rvO = lastReview(s);
      patch(list, blocks(s)); paintDelivery(s, turnOf(s)); turnNavigation.render(s); markClamp(); drawTop(s); drawTray(s); drawPanel(s);
      var st = $('chat-stream');
      if (follow) st.scrollTop = st.scrollHeight;
      else { var us = list.querySelectorAll('.cb-u'), last = us[us.length - 1]; st.scrollTop = last ? last.offsetTop - 14 : 0; follow = st.scrollHeight - st.scrollTop - st.clientHeight < 48; }
      updateBottom(); S.refreshRecent(); drawLinks();
      if (s.startOnOpen && s.state === 'running') tick(s);
    },
    close: function () { closeReplyFeedback(); turnNavigation.closePreview(); closeFigureMenu(); if (queuePopover) queuePopover.close(); REMOTE.close(); cur = null; $('cite-pop').hidden = true; $('chat-links').innerHTML = ''; S.refreshRecent(); },
    title: function (id) { return sessions[id] ? sessions[id].title : ''; },
    stop: function () {
      var s = sessions[cur]; if (!s) return;
      clearTimeout(s.timer);
      s.ui.queueHeld = false; s.ui.queueEditing = null; if (queuePopover) queuePopover.close();
      cutCurrent(s, s.cursor); s.state = 'running'; tick(s); save(true);
    },
    /* 余额不足或审批中时，输入框里的新问题先不发出 */
    blocked: function () { var s = sessions[cur]; return !!(s && (s.quota === 'low' || s.quota === 'wait')); },
    followup: function (text, att, model, runAt, sshHost) {
      var s = sessions[cur]; if (!s) return;
      if (s.quota === 'ok') s.quota = '';
      var busy = s.state === 'running' || s.state === 'confirm';
      var op = { t: 'append', id: window.MESSAGE_QUEUE.id(), text: text || '', att: att || [], model: model || s.model, runAt: runAt };
      if (sshHost) op.sshHost = sshHost;
      if (!op.text.trim() && !op.att.length) op.text = '继续';
      s.ops.push(op);
      S.noteProjectUse(s.proj);
      s.events = s.events.concat(queuedEvents(s, op));
      if (busy) drawTray(s);
      else { follow = true; play(s); }
      save(true);
    },
    setSpeed: function (id, v) { if (sessions[id]) sessions[id].speed = v; }
  };

  REMOTE.connect({
    persist: function () { save(true); },
    locate: function (id) {
      var s = sessions[cur];
      if (s) jumpTool(s, id, true);
    }
  });
  if (window.HITL_DEMO) HITL_DEMO.connect({
    get: function (id) { return sessions[id || cur]; },
    persist: function () { save(true); },
    refresh: function (s) { save(true); if (s.id === cur) draw(s); S.refreshRecent(); },
    decide: decide,
    restart: function (id) {
      var old = sessions[id]; if (!old || old.scenario !== 'hitl') return;
      clearTimeout(old.timer); HITL_DEMO.close();
      sessions[id] = mk({ id: id, title: old.title, text: old.text, mode: old.mode, proj: old.proj, firstRunAt: old.firstRunAt, scenario: 'hitl', seed: true });
      save(true); CHAT.open(id); tick(sessions[id]); if (onChange) onChange();
    }
  });
  bind(); init();
})();
