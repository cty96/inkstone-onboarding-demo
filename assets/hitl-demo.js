/* 独立 HITL 演示：沿用对话事件流；所有服务、目录和认证均为模拟，不保存秘密。 */
(function () {
  'use strict';
  var D = window.CHAT_DEMO, S = window.SHELL, esc = window.MARKET.esc, bridge, inlineContext = null;
  var debug = new URLSearchParams(location.search).get('hitlDebug') === '1';
  var kinds = ['clarify', 'directory', 'plan', 'credential', 'operation', 'ssh'];
  var titles = { clarify: '先明确这次研究的目标', directory: '需要访问实验数据文件夹', plan: '确认这次研究计划', credential: '材料数据库尚未完成配置', operation: '允许提交这次分析任务吗？', ssh: '首次连接研究服务器' };
  var icons = { clarify: 'tUser', directory: 'folder', plan: 'tFiles', credential: 'key', operation: 'tShield', ssh: 'server' };
  var options = [['环境稳定性', '热稳定性', '光照稳定性', '其他'], ['筛选下一轮实验候选', '解释已有样本差异', '其他']];
  var questions = ['这次主要比较哪一种稳定性？', '希望支持哪些研究决策？（可多选）'];
  function button(text, action, primary, extra) { return '<button type="button" class="' + (primary ? 'b1' : 'b2') + '" data-hitl-action="' + action + '"' + (extra || '') + '>' + text + '</button>'; }
  function confirm(kind, requires) { return { k: 'confirm', id: 'hitl-' + kind, hitl: kind, title: titles[kind], hitlRequires: requires }; }
  function tool(id, name, kind, result, extra) {
    return Object.assign({ k: 'tool', id: id, name: name, kind: kind, param: '交互演示', purpose: name, ms: 900, sim: 12, result: result, tag: { t: '已完成' }, input: '{"mode":"demo"}', raw: '模拟结果，不连接真实服务', run: 'demo-' + id, hash: 'demo', at: '2026-11-22' }, extra || {});
  }
  D.scenarios.hitl = [
    { k: 'think', secs: 2, text: '先确认稳定性的含义和筛选目标，再检查数据与计算条件。' },
    confirm('clarify'), confirm('directory'),
    { k: 'step', id: 'hitl-data', title: '检查数据与研究条件' },
    tool('hitl-read', '读取实验数据清单', 'code', '已检查 samples.csv、stability.csv 和隐藏文件 .experiment.yaml。', { hitlRequires: ['hitl-directory'] }),
    tool('hitl-public-input', '准备公开示例数据', 'code', '未授权本地目录，使用公开示例数据；报告将注明没有核对本地实验。', { ifAns: ['hitl-directory', 'no'] }),
    { k: 'endstep', id: 'hitl-data', sum: '数据来源已确定' },
    confirm('plan'), confirm('credential'),
    { k: 'step', id: 'hitl-query', title: '补充材料数据与文献依据' },
    tool('hitl-mp', '查询 Materials Project', 'mcp', '演示连接已验证，取得 3 个候选的材料记录。', { hitlRequires: ['hitl-credential'] }),
    tool('hitl-literature', '改用公开文献记录', 'mcp', '未配置数据库凭证，改用公开文献中的候选信息；缺失字段保留为空。', { ifAns: ['hitl-credential', 'no'] }),
    { k: 'endstep', id: 'hitl-query', sum: '可用依据已整理' },
    confirm('operation'), confirm('ssh', ['hitl-operation']),
    { k: 'step', id: 'hitl-compute', title: '执行分析并整理交付文件' },
    tool('hitl-remote', '提交服务器分析任务', 'code', '已在示例主机执行既有脚本。任务 job-demo-024 已完成，结果写入独立目录。', { hitlRequires: ['hitl-operation', 'hitl-ssh'] }),
    tool('hitl-package', '整理候选清单与研究报告', 'skill', '保留此次选择、授权范围与未执行项。图表和候选数据仅供交互演示。', { out: ['hitl-report', 'hitl-table', 'hitl-figure'] }),
    { k: 'endstep', id: 'hitl-compute', sum: '交付文件已整理' },
    { k: 'answer', html: '<p>人工协作演示已完成。</p>' }, { k: 'artifacts', main: 'hitl-report' }, { k: 'done' }
  ];
  D.arts['hitl-report'] = { name: '候选稳定性研究说明.html', short: '研究说明', type: 'doc', ic: 'tPaper', meta: '演示报告 · 研究边界与后续验证', from: ['hitl-package'], body: '<article class="paper"><h2>钙钛矿候选稳定性研究说明</h2><p>交互演示模板，不包含真实实验结论。此次选择与实际执行范围请查看对话中的协作回执。</p><h3>研究方法</h3><p>将实验记录、材料数据库字段与文献证据对齐；缺失字段不补造，统计关联不直接解释为因果。</p><h3>验证建议</h3><p>统一温湿度、光照、封装和测量时间，再安排重复实验。候选 A、B、C 为虚构标记，不构成材料推荐。</p></article>' };
  D.arts['hitl-table'] = { name: 'candidate_comparison.csv', short: '候选对比', type: 'table', ic: 'tTable', meta: '3 个演示候选 · 待验证', from: ['hitl-package'], body: '<table><thead><tr><th>候选</th><th>记录用途</th><th>研究状态</th></tr></thead><tbody><tr><td>A</td><td>示例样本</td><td>待实验验证</td></tr><tr><td>B</td><td>示例样本</td><td>待实验验证</td></tr><tr><td>C</td><td>示例样本</td><td>待实验验证</td></tr></tbody></table>' };
  D.arts['hitl-figure'] = { name: 'stability_comparison.svg', short: '稳定性示意图', type: 'fig', ic: 'chart', meta: 'SVG · 虚构演示数据', from: ['hitl-package'], body: '<svg viewBox="0 0 520 260" role="img" aria-label="虚构候选的稳定性示意图"><rect width="520" height="260" fill="white"/><g fill="#1a2332" font-family="sans-serif" font-size="14"><text x="38" y="30">稳定性对比示意 · 非真实实验结果</text><path d="M60 55v145h400" stroke="#7a8394" fill="none"/><rect x="110" y="108" width="64" height="92" fill="#98aec9"/><rect x="235" y="77" width="64" height="123" fill="#6c8db4"/><rect x="360" y="125" width="64" height="75" fill="#bac9db"/><text x="136" y="224">A</text><text x="260" y="224">B</text><text x="386" y="224">C</text><text x="60" y="249" fill="#7a8394">仅展示交付形式，不能用于材料筛选。</text></g></svg>' };
  D.arts['hitl-table'].cap = '候选对比 · 虚构示例记录，尚未进行实验验证。';
  D.arts['hitl-figure'].cap = '稳定性对比示意 · 图中数值仅用于展示交付形式。';
  D.seeds.unshift({ id: 'demo-hitl', proj: '通用模板', title: '科研任务 · 人工协作示例', text: '结合我的本地实验数据和公开材料数据库，比较钙钛矿候选的稳定性。复用研究服务器上的分析脚本，输出候选对比表、稳定性图和研究报告。', mode: 'research', scenario: 'hitl', live: true });

  function state(s) {
    if (!s.decisions.__hitl) s.decisions.__hitl = { generation: Date.now(), requests: {}, answers: ['', []], other: ['', ''], page: 0, planVersion: 1 };
    return s.decisions.__hitl;
  }
  function request(s, c) {
    var m = state(s);
    return m.requests[c.id] || (m.requests[c.id] = { version: 1, status: 'pending', deadline: Date.now() + (c.hitl === 'clarify' ? 120000 : 1800000) });
  }
  function token(s, c) { return state(s).generation + ':' + c.id + ':' + request(s, c).version; }
  function pending(s) { var e = s && s.events[s.cursor - 1]; return s && s.state === 'confirm' && e && e.type === 'confirm' && e.c.hitl && !s.decisions[e.c.id] ? e.c : null; }
  function value(m, i) { var a = m.answers[i]; return Array.isArray(a) ? a.filter(function (v) { return v !== '其他'; }).concat(a.indexOf('其他') >= 0 && m.other[i].trim() ? [m.other[i].trim()] : []).join('、') : a === '其他' ? m.other[i].trim() : a; }
  function list(items) { return '<ul class="hitl-list">' + items.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; }
  function plan(s) {
    var m = state(s);
    return '<p>以<strong>' + esc(value(m, 0) || '环境稳定性') + '</strong>为重点，' + esc(value(m, 1) || '筛选下一轮实验候选') + '。</p>'
      + '<ol class="hitl-plan"><li>' + (s.decisions['hitl-directory'] === 'no' ? '使用公开示例数据，注明本地实验未核对。' : '检查实验记录与元数据，统一样本标识和评价条件。') + '</li><li>补充材料数据库与文献依据，比较候选与证据缺口。</li><li>' + (m.adjustment ? '按调整要求执行：' + esc(m.adjustment) : '复用服务器上的分析脚本，将结果写入独立目录。') + '</li></ol>'
      + '<p class="hitl-note">预期交付：候选对比表、稳定性图、研究报告。批准计划后，服务器提交仍需单独确认。</p>';
  }
  function controls(c) {
    if (!debug) return '';
    return '<details class="hitl-test"><summary>演示分支</summary><div>' + button('模拟请求过期', 'expire')
      + (c.hitl === 'clarify' ? button('切换选择题或开放问题', 'toggle-open') : '')
      + (c.hitl === 'ssh' ? button('模拟指纹变化', 'mismatch') : '') + '</div></details>';
  }
  function inlineOf(s, c) {
    return inlineContext && inlineContext.session === s && inlineContext.card === c && inlineContext.token === token(s, c) ? inlineContext : null;
  }
  function inlineForm(s, c) {
    var form = inlineOf(s, c), body = '', title = '';
    if (!form) return '';
    if (form.type === 'folder') {
      title = '选择实验数据文件夹';
      body = '<div class="hitl-folder-preview"><div class="hitl-folder-name">' + S.icon('folder') + '<b>perovskite-experiments</b><span>3 个文件</span></div><div class="hitl-directory-tree" aria-label="所选文件夹内容">' + ['samples.csv', 'stability.csv', '.experiment.yaml'].map(function (name) { return '<div>' + S.fileIcon(name.split('.').pop()) + '<span>' + name + '</span></div>'; }).join('') + '</div></div><p class="hitl-note">访问范围：仅此文件夹，包含隐藏文件。原始文件保持只读。</p>';
    } else if (form.type === 'credential') {
      title = '配置 Materials Project';
      body = '<label class="hitl-input-label">演示 API Key<input type="password" data-hitl-secret value="' + esc(form.secret) + '" autocomplete="off" spellcheck="false" aria-describedby="hitl-credential-help"></label><p class="hitl-note" id="hitl-credential-help">使用预填的演示值即可，不要填写真实凭证。输入不会写入对话记录或浏览器存储。</p>' + (debug ? '<label class="hitl-check"><input type="checkbox" data-hitl-fail' + (form.fail ? ' checked' : '') + '>模拟验证失败</label>' : '');
    } else {
      title = '认证研究服务器';
      body = '<dl class="hitl-facts"><dt>主机</dt><dd>compute.lab.example:22</dd><dt>账号</dt><dd>researcher</dd><dt>演示指纹</dt><dd><code>SHA256:DEMO-verified-lab-host</code></dd></dl><label class="hitl-check"><input type="checkbox" data-hitl-trust' + (form.trust ? ' checked' : '') + '>已核对主机身份，仅信任本次连接</label><label class="hitl-input-label">演示登录密码<input type="password" data-hitl-secret value="' + esc(form.secret) + '" autocomplete="off" aria-describedby="hitl-ssh-help"></label><p class="hitl-note" id="hitl-ssh-help">预填密码仅用于模拟认证，不会保存。连接认证不扩大刚才批准的操作范围。</p>' + (debug ? '<label class="hitl-check"><input type="checkbox" data-hitl-fail' + (form.fail ? ' checked' : '') + '>模拟认证失败</label>' : '');
    }
    return '<div class="hitl-inline" role="group" aria-labelledby="' + c.id + '-form-title"><h4 id="' + c.id + '-form-title">' + title + '</h4>' + body + '</div>';
  }
  function card(s, x) {
    var c = x.c, r = request(s, c), m = state(s), kind = c.hitl;
    if (x.dead) return '<div class="hitl-receipt">' + S.icon('tBan') + '<span>任务已停止：' + esc(titles[kind]) + '</span></div>';
    if (x.ans) {
      var receipt = r.receipt || '已处理：' + titles[kind];
      if (kind === 'operation' && x.ans === 'yes') {
        var remoteTool = null; s.m.turns.forEach(function (t) { if (t.toolMap['hitl-remote']) remoteTool = t.toolMap['hitl-remote']; });
        if (s.decisions['hitl-ssh'] === 'no') receipt = '已允许本次提交；连接已取消，任务未执行';
        else if (remoteTool) receipt = remoteTool.state === 'ok' ? '已允许本次提交，远程分析已完成' : '已允许本次提交，远程分析正在执行';
        else if (s.decisions['hitl-ssh'] === 'yes') receipt = '已允许本次提交，正在准备执行';
      }
      return '<details class="hitl-receipt"><summary>' + S.icon(x.ans === 'no' ? 'tBan' : 'tCheck') + '<span>' + esc(receipt) + '</span>' + S.icon('tChev') + '</summary><p>' + esc(r.detail || '该决定只适用于此处记录的请求。') + '</p></details>';
    }
    if (Date.now() >= r.deadline && r.status === 'pending') r.status = 'expired';
    var body = '', actions = '', form = inlineOf(s, c), disabled = r.status === 'submitting' ? ' disabled' : '';
    if (r.status === 'expired') {
      body = '<p>本次请求已过期，操作尚未执行。已填写的研究信息仍然保留，重新发起后才能提交。</p>';
      actions = button('重新发起请求', 'renew', true);
    } else if (kind === 'clarify') {
      var page = m.page || 0;
      if (m.openQuestion) {
        body = '<p>请用一句话说明这次最想解决的研究问题，以及判断候选优劣的标准。</p><label class="hitl-input-label">研究问题与判断标准<textarea data-hitl-field="open-draft" maxlength="500" placeholder="例如：比较湿热条件下的性能保持情况，优先找出值得复测的候选">' + esc(m.openDraft || '') + '</textarea></label>';
        actions = button('提交并继续', 'open-answer', true, disabled);
      } else {
        body = '<div class="hitl-question-meta"><span>问题 ' + (page + 1) + ' / 2</span><span data-hitl-countdown aria-live="off"></span></div><fieldset><legend>' + questions[page] + '</legend>'
        + options[page].map(function (option, i) { var selected = Array.isArray(m.answers[page]) ? m.answers[page].indexOf(option) >= 0 : m.answers[page] === option; return '<label class="hitl-option"><input type="' + (page ? 'checkbox' : 'radio') + '" name="hitl-question" data-hitl-field="answer" value="' + esc(option) + '"' + (selected ? ' checked' : '') + disabled + '><span>' + esc(option) + '</span></label>'; }).join('') + '</fieldset>'
        + ((m.answers[page] || []).indexOf('其他') >= 0 ? '<label class="hitl-input-label">补充你的选择<input data-hitl-field="other" maxlength="300" value="' + esc(m.other[page]) + '" placeholder="简短描述你的研究目标"' + disabled + '></label>' : '')
        + (page ? '<p class="hitl-note">上一题：' + esc(value(m, 0)) + '</p>' : '');
      actions = (page ? button('上一题', 'previous', false, disabled) : '') + button(page ? '提交并继续' : '下一题', page ? 'answer' : 'next', true, disabled);
      }
    } else if (kind === 'directory') {
      body = '<p>需要读取实验记录与隐藏的配置文件，以确认样本、测量条件和数据缺口。结果写入独立输出目录，不覆盖原始实验文件。</p>' + (form ? inlineForm(s, c) : '<p class="hitl-note">选择后可在此确认目录和读取范围。本例使用虚拟文件夹，不访问真实文件。</p>');
      actions = form ? button('取消', 'inline-cancel') + button('添加并继续', 'inline-submit', true) : button('暂不提供，使用公开数据', 'decline', false, disabled) + button('选择文件夹', 'folder', true, disabled);
    } else if (kind === 'plan') {
      body = (m.planVersion > 1 ? '<p class="hitl-note">已按你的要求调整</p>' : '') + plan(s)
        + '<details class="hitl-details"><summary>查看完整计划</summary>' + list(['先检查缺失值、重复样本和评价条件，不直接合并条件不同的实验。', '数据库查询失败时保留缺失字段，公开文献作为备选。', '仅在操作获准且主机认证通过后提交远程任务。', '报告区分演示结果、研究假设与需要补做的验证。']) + '</details>'
        + (m.editPlan ? '<label class="hitl-input-label">你希望怎样调整？<textarea data-hitl-field="adjustment" maxlength="500" placeholder="例如：先做描述性比较，暂不运行复杂计算">' + esc(m.adjustDraft || '') + '</textarea></label>' : '');
      actions = m.editPlan ? button('取消调整', 'cancel-plan') + button('更新计划', 'update-plan', true) : button('要求调整', 'edit-plan', false, disabled) + button('按计划执行', 'approve', true, disabled);
    } else if (kind === 'credential') {
      body = '<p>查询 Materials Project 前，需要为这个连接器配置凭证，用于读取候选的材料属性与来源记录。</p><p class="hitl-note">此配置只用于材料数据库，不用于模型服务。Agent 只收到配置结果。</p>' + (form ? inlineForm(s, c) : '<p class="hitl-note">也可以改用公开文献；缺失字段会在报告中标注。</p>');
      actions = form ? button('取消', 'inline-cancel') + button('验证并继续', 'inline-submit', true) : button('改用公开文献', 'decline', false, disabled) + button('配置并继续', 'credential', true, disabled);
    } else if (kind === 'operation') {
      body = '<p>准备在研究服务器运行已有的候选对比脚本。批准仅适用于下面这一次提交。</p>'
        + '<dl class="hitl-facts"><dt>目标主机</dt><dd>compute.lab.example · researcher</dd><dt>工作目录</dt><dd>~/research/perovskite</dd><dt>写入范围</dt><dd>outputs/hitl-demo/，不覆盖原始数据</dd><dt>资源影响</dt><dd>4 个 CPU 核，约 10 分钟（演示估计）</dd></dl>'
        + '<details class="hitl-details"><summary>查看提交命令</summary><pre>python compare_candidates.py --input prepared.csv\n  --output outputs/hitl-demo/ --workers 4</pre></details>';
      actions = button('不允许，整理已有结果', 'decline', false, disabled) + button('仅允许本次', 'approve', true, disabled);
    } else {
      body = '<p>本次任务已获准提交，但尚未执行。需要先核对主机身份并完成登录。</p>' + (form ? inlineForm(s, c) : '<dl class="hitl-facts"><dt>主机</dt><dd>compute.lab.example:22</dd><dt>登录账号</dt><dd>researcher</dd><dt>连接状态</dt><dd>未认证 · 任务尚未提交</dd></dl>')
        + (m.hostMismatch ? '<p class="hitl-warning">主机指纹与已记录的身份不同，连接已阻止。请核对主机，不会自动信任新的指纹。</p>' : '');
      actions = form ? button('取消', 'inline-cancel') + button('信任本次主机并连接', 'inline-submit', true) : button('取消连接，整理已有结果', 'decline', false, disabled) + (m.hostMismatch ? button('改选正确的示例主机', 'restore-host', true) : button('核对主机并连接', 'ssh', true, disabled));
    }
    return '<section class="hitl-card" data-hitl-request="' + c.id + '" data-hitl-token="' + token(s, c) + '" aria-labelledby="' + c.id + '-title"><div class="hitl-card-head"><span class="hitl-card-icon">' + S.icon(icons[kind]) + '</span><h3 id="' + c.id + '-title">' + titles[kind] + '</h3><span class="hitl-status">' + (kind === 'plan' ? '计划 v' + m.planVersion + ' · ' : '') + (r.status === 'expired' ? '已过期' : r.status === 'submitting' ? '正在提交' : '等你处理') + '</span></div>'
      + body + (r.error ? '<p class="hitl-error" role="alert">' + esc(r.error) + '</p>' : '') + (r.notice ? '<p class="hitl-note" role="status">' + esc(r.notice) + '</p>' : '')
      + '<div class="hitl-card-actions">' + actions + '</div>' + (r.status === 'submitting' ? '<p class="hitl-note" role="status">正在确认处理结果，任务尚未恢复…</p>' : '') + controls(c) + '</section>';
  }
  function banner(s) {
    var count = kinds.filter(function (kind) { return !!s.decisions['hitl-' + kind]; }).length;
    return '<div class="hitl-banner"><div><b>科研任务 · 人工协作示例</b><p>六类交互独立演示 · ' + count + '/6 已处理' + (s.decisions['hitl-operation'] === 'no' ? '，主机认证无需触发' : '') + '。目录、凭证、连接和计算均为模拟。</p></div>' + button('重新演示', 'restart') + '</div>';
  }
  function result(s) {
    var m = state(s), remote = s.decisions['hitl-operation'] === 'yes' && s.decisions['hitl-ssh'] === 'yes';
    return '<h3>本次协作已完成</h3><p>研究目标：' + esc(value(m, 0)) + '；' + esc(value(m, 1)) + '。</p><ul><li>' + (s.decisions['hitl-directory'] === 'yes' ? '使用已选择的示例实验目录。' : '未访问本地实验目录，使用公开示例数据。') + '</li><li>' + (s.decisions['hitl-credential'] === 'yes' ? '材料数据库已完成演示配置与查询。' : '未配置材料数据库，改用公开文献记录。') + '</li><li>' + (remote ? '本次远程操作经过单独批准，完成主机认证后模拟执行。' : '远程分析未执行；已整理现有依据和后续验证建议。') + '</li></ul><p>候选表、示意图和研究说明已整理在工作空间。所有候选与数值均为虚构演示，不能作为科研结论。</p>';
  }
  function refresh(s) { bridge.refresh(s); }
  function complete(s, c, yes, receipt, detail) {
    var r = request(s, c), stamp = token(s, c);
    if (r.status === 'expired' || Date.now() >= r.deadline || pending(s) !== c) return;
    r.status = 'submitting'; r.error = ''; r.notice = ''; closeInline(); refresh(s);
    setTimeout(function () {
      if (bridge.get(s.id) !== s || pending(s) !== c || token(s, c) !== stamp || request(s, c).status !== 'submitting') return;
      r.status = 'resolved'; r.receipt = receipt; r.detail = detail || receipt;
      bridge.decide(s, c.id, yes ? 'yes' : 'no'); refresh(s);
    }, 650);
  }
  /* 表单草稿只留在客户端内存中；不放进 decisions、消息、回执或持久化数据。 */
  function closeInline() {
    if (!inlineContext) return;
    var root = document.querySelector('[data-hitl-request="' + inlineContext.card.id + '"]');
    if (root) { var secret = root.querySelector('[data-hitl-secret]'); if (secret) { secret.value = ''; secret.removeAttribute('value'); } }
    inlineContext.secret = ''; inlineContext = null;
  }
  function focusInline(c, selector) {
    var root = document.querySelector('[data-hitl-request="' + c.id + '"]');
    var target = root && root.querySelector(selector || '.hitl-inline input, [data-hitl-action="inline-submit"]');
    if (target) target.focus({ preventScroll: true });
  }
  function openInline(s, c, type) {
    closeInline();
    inlineContext = { session: s, card: c, token: token(s, c), type: type, secret: type === 'ssh' ? 'demo-password' : type === 'credential' ? 'DEMO-materials-key' : '', trust: false, fail: false };
    refresh(s); focusInline(c);
  }
  function inlineAction(s, c, action) {
    var form = inlineOf(s, c); if (!form) return;
    var r = request(s, c);
    if (action === 'inline-cancel') {
      var original = form.type; closeInline(); r.notice = '已取消，本次请求仍待处理，尚未执行。'; refresh(s); focusInline(c, '[data-hitl-action="' + original + '"]'); return;
    }
    var error = '';
    if (form.type !== 'folder' && !form.secret.trim()) error = '请填写预置的演示值，或取消配置。';
    else if (form.type === 'ssh' && !form.trust) error = '请先核对并确认本次主机身份。';
    else if (form.fail) error = form.type === 'ssh' ? '模拟认证失败，任务尚未提交。取消模拟失败后可以重试。' : '模拟凭证验证失败，配置尚未生效。取消模拟失败后可以重试。';
    else if (form.type !== 'folder' && form.secret !== (form.type === 'ssh' ? 'demo-password' : 'DEMO-materials-key')) error = '此演示不接受真实凭证，请使用预填的演示值。';
    if (error) { r.error = error; refresh(s); focusInline(c, form.type === 'ssh' && !form.trust ? '[data-hitl-trust]' : '[data-hitl-secret]'); return; }
    if (form.type === 'folder') complete(s, c, true, '目录已添加，正在继续', '已选择 perovskite-experiments；只读输入文件，包含 .experiment.yaml，结果写入独立输出目录。');
    else if (form.type === 'credential') complete(s, c, true, '材料数据库配置已验证，正在继续查询', '仅保存演示配置结果，没有保存或传递 API Key。');
    else complete(s, c, true, '主机身份已核对，登录认证通过', '仅信任本次示例主机；现可执行已单独批准的任务，未授权其他命令。');
  }
  function handle(e) {
    var b = e.target.closest('[data-hitl-action]'); if (!b || !bridge) return;
    var action = b.dataset.hitlAction;
    if (!debug && ['expire', 'toggle-open', 'mismatch'].indexOf(action) >= 0) return;
    var s = bridge.get(); if (!s || s.scenario !== 'hitl') return;
    if (action === 'restart') { bridge.restart(s.id); return; }
    var c = pending(s), cardElement = b.closest('[data-hitl-token]');
    if (!c || !cardElement || cardElement.dataset.hitlToken !== token(s, c)) return;
    var m = state(s), r = request(s, c);
    if (action === 'renew') { if (r.status !== 'expired') return; r.version++; r.deadline = Date.now() + (c.hitl === 'clarify' ? 120000 : 1800000); r.status = 'pending'; r.error = ''; r.notice = ''; closeInline(); refresh(s); return; }
    if (action === 'expire') { r.deadline = 0; r.status = 'expired'; closeInline(); refresh(s); return; }
    if (r.status !== 'pending' || Date.now() >= r.deadline) { if (r.status === 'pending') { r.status = 'expired'; closeInline(); refresh(s); } return; }
    r.error = ''; r.notice = '';
    if (action === 'inline-submit' || action === 'inline-cancel') { inlineAction(s, c, action); return; }
    if (['folder', 'credential', 'ssh'].indexOf(action) >= 0) { openInline(s, c, action); return; }
    if (action === 'toggle-open') m.openQuestion = !m.openQuestion;
    else if (action === 'open-answer') {
      if (!(m.openDraft || '').trim()) r.error = '请填写研究问题与判断标准。';
      else { m.answers = [m.openDraft.trim(), ['制定候选比较方案']]; complete(s, c, true, '已确认研究问题：' + m.answers[0], '使用开放问题收集研究要求，后续计划将按此制定。'); return; }
    }
    else if (action === 'next' || action === 'answer') {
      var page = m.page || 0;
      if (!value(m, page) || ((m.answers[page] || []).indexOf('其他') >= 0 && !m.other[page].trim())) r.error = '请选择一项，选择“其他”时请补充内容。';
      else if (action === 'next') m.page = 1;
      else { complete(s, c, true, '已确认：' + value(m, 0) + '，' + value(m, 1), '两项研究目标已提交，后续计划按此制定。'); return; }
    } else if (action === 'previous') m.page = 0;
    else if (action === 'edit-plan') { m.editPlan = true; m.adjustDraft = m.adjustment || ''; }
    else if (action === 'cancel-plan') m.editPlan = false;
    else if (action === 'update-plan') {
      if (!(m.adjustDraft || '').trim()) r.error = '请描述希望调整的内容。';
      else { m.adjustment = m.adjustDraft.trim(); m.planVersion++; r.version++; m.editPlan = false; }
    } else if (action === 'mismatch') { closeInline(); m.hostMismatch = true; }
    else if (action === 'restore-host') { m.hostMismatch = false; r.notice = '已改选指纹一致的示例主机，请重新核对并连接。'; }
    else if (action === 'approve') { complete(s, c, true, c.hitl === 'plan' ? '已确认研究计划 v' + m.planVersion : '已允许本次提交；等待主机认证，尚未执行', c.hitl === 'plan' ? (m.adjustment || '按展示的研究步骤执行；具体操作仍需单独批准。') : '仅允许对 compute.lab.example 的本次分析任务提交。'); return; }
    else if (action === 'decline') { complete(s, c, false, { directory: '未提供本地目录，改用公开示例数据', credential: '未配置数据库，改用公开文献', operation: '未允许远程提交，整理已有结果', ssh: '已取消连接，远程任务未执行' }[c.hitl]); return; }
    refresh(s);
  }
  document.addEventListener('click', handle);
  document.addEventListener('input', function (e) {
    if (!bridge) return;
    if (e.target.matches('[data-hitl-secret], [data-hitl-trust], [data-hitl-fail]')) {
      var current = bridge.get(), active = current && pending(current), form = active && inlineOf(current, active), root = e.target.closest('[data-hitl-token]');
      if (!form || !root || root.dataset.hitlToken !== form.token || request(current, active).status !== 'pending') return;
      if (e.target.hasAttribute('data-hitl-secret')) form.secret = e.target.value;
      else if (e.target.hasAttribute('data-hitl-trust')) form.trust = e.target.checked;
      else form.fail = e.target.checked;
      request(current, active).error = '';
      var error = root.querySelector('.hitl-error'); if (error) error.remove();
      return;
    }
    if (!e.target.dataset.hitlField) return;
    var s = bridge.get(), c = pending(s); if (!c || request(s, c).status !== 'pending') return;
    var cardElement = e.target.closest('[data-hitl-token]'); if (!cardElement || cardElement.dataset.hitlToken !== token(s, c)) return;
    var m = state(s), field = e.target.dataset.hitlField;
    if (field === 'answer') {
      var selected = e.target.value, page = m.page || 0;
      if (page) { var values = Array.isArray(m.answers[page]) ? m.answers[page] : []; m.answers[page] = e.target.checked ? values.concat([selected]) : values.filter(function (v) { return v !== selected; }); }
      else m.answers[page] = selected;
      refresh(s);
      var input = Array.from(document.querySelectorAll('[data-hitl-field="answer"]')).find(function (el) { return el.value === selected; }); if (input) input.focus({ preventScroll: true });
    }
    else if (field === 'other') { m.other[m.page || 0] = e.target.value; bridge.persist(); }
    else if (field === 'adjustment') { m.adjustDraft = e.target.value; bridge.persist(); }
    else if (field === 'open-draft') { m.openDraft = e.target.value; bridge.persist(); }
  });
  document.addEventListener('keydown', function (e) {
    if (!inlineContext || !e.target.closest('.hitl-inline')) return;
    var s = bridge.get(), c = s && pending(s); if (!c || !inlineOf(s, c) || request(s, c).status !== 'pending') return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); inlineAction(s, c, 'inline-cancel'); }
    else if (e.key === 'Enter' && e.target.hasAttribute('data-hitl-secret')) { e.preventDefault(); inlineAction(s, c, 'inline-submit'); }
  }, true);
  window.addEventListener('hashchange', closeInline);
  window.addEventListener('popstate', closeInline);
  window.addEventListener('pagehide', closeInline);
  setInterval(function () {
    if (!bridge) return;
    if (inlineContext && (bridge.get() !== inlineContext.session || pending(inlineContext.session) !== inlineContext.card || token(inlineContext.session, inlineContext.card) !== inlineContext.token)) closeInline();
    var s = bridge.get(), c = pending(s); if (!c) return;
    var r = request(s, c);
    if (r.status === 'pending' && Date.now() >= r.deadline) { r.status = 'expired'; closeInline(); refresh(s); }
    var counter = document.querySelector('[data-hitl-countdown]'), remaining = Math.max(0, Math.ceil((r.deadline - Date.now()) / 1000));
    if (counter) counter.textContent = r.status === 'pending' ? '剩余 ' + Math.floor(remaining / 60) + ':' + String(remaining % 60).padStart(2, '0') : '';
  }, 1000);
  window.HITL_DEMO = { card: card, banner: banner, result: result, close: closeInline, wait: function (s, c) { request(s, c); }, connect: function (b) { bridge = b; } };
})();
