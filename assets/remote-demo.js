/* 独立的 SSH 原型：提交跟随对话事件流，远程状态按提交时间推进。 */
(function () {
  'use strict';
  var D = window.CHAT_DEMO, icon = window.SHELL.icon, esc = window.MARKET.esc;
  var SCENARIO = 'remoteSsh', DEMO_HOST = 'claude-science';
  var OUTPUT = 'outputs/preview_limit_test_110MiB.json';
  var SCRIPT = 'generate_preview_json.py';
  var PROMPT = '请在选中的 SSH 主机上生成一个约 110 MiB 的合法 JSON 文件，用于文件预览边界测试。\n\n'
    + '文件名为 preview_limit_test_110MiB.json，放入本次任务的 outputs 目录。使用 1 MiB 分块写入 ASCII 字符，不覆盖已有文件。完成后报告文件路径、大小和校验结果。';
  var CONNECT_AT = 3500, START_AT = 5700, FINISH_AT = 14700;
  var STATUS = {
    queued: ['排队中', '等待主机接收任务'],
    connecting: ['连接中', '正在建立 SSH 会话'],
    running: ['运行中', '正在远程处理'],
    done: ['已完成', '远程运行已结束'],
    cancelled: ['已取消', '任务已停止']
  };
  D.scenarios[SCENARIO] = [];
  D.seeds.unshift({
    id: 'demo-remote-ssh', proj: '', title: '云端连接处理示例',
    text: '', mode: 'research', scenario: SCENARIO, recentFirst: true
  });

  var trigger = document.getElementById('remote-queue-trigger');
  var queue = document.getElementById('remote-queue');
  var dialog = document.createElement('dialog');
  dialog.id = 'remote-task-detail';
  dialog.className = 'remote-dialog';
  dialog.setAttribute('aria-labelledby', 'remote-detail-title');
  document.body.appendChild(dialog);
  var bridge, session, selected, timer;

  function hosts(selectedHost) {
    var configured = window.SETTINGS?.get('ssh');
    var names = [DEMO_HOST].concat(Array.isArray(configured) ? configured.map(function (host) { return host?.name; }).filter(Boolean) : []);
    return Array.from(new Set(names)).map(function (name) {
      var on = name === selectedHost;
      return '<button type="button" data-v="ssh" data-ssh-host="' + esc(name) + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '">'
        + '<span class="mi">' + icon('server') + '</span><span class="mr-t"><b>' + esc(name) + '</b>'
        + '<small>' + (name === DEMO_HOST ? '演示主机' : '已配置主机') + '</small></span></button>';
    }).join('');
  }

  function taskId(queueId) { return 'ssh-' + queueId.slice(2); }

  function steps(op) {
    var id = taskId(op.id);
    var sample = op.text === PROMPT;
    var answer = '<p>已向 SSH 主机 <code>' + esc(op.sshHost) + '</code> 提交模拟任务。'
      + (sample
        ? '脚本按 1 MiB 分块写入，预期生成 110 MiB 的 <code>' + OUTPUT + '</code>。'
        : '任务声明已记录本轮处理要求。')
      + '</p><p>可以从输入框上方的「远程任务」查看进度和运行日志，或从执行记录下载提交文件。</p>';
    return [
      { k: 'think', secs: 2, text: '先整理主机运行要求和提交文件，再把任务交给选中的 SSH 主机。' },
      { k: 'step', id: id + '-step', title: '准备并提交远程任务' },
      {
        k: 'tool', id: id + '-prepare', kind: 'code', name: '准备运行要求和文件',
        purpose: '整理本轮任务要求', param: op.sshHost, ms: 660, sim: 2,
        tag: { t: '已准备' }, result: sample ? '已准备任务声明与 JSON 生成脚本。' : '已准备任务声明。',
        input: op.text, raw: 'remote-task.json', run: id, hash: '—', at: '—'
      },
      {
        k: 'tool', id: id, name: '提交远程任务', purpose: '提交到 SSH 主机',
        param: op.sshHost, ms: 760, sim: 2, remoteSubmission: true,
        tag: { t: '已提交' }, result: '任务已进入远程队列。'
      },
      { k: 'endstep', sum: '已提交远程任务' },
      { k: 'answer', html: answer, stream: true },
      { k: 'done' }
    ];
  }

  function submit(s, turn) {
    var run = s.remoteRuns[turn.queueId] || (s.remoteRuns[turn.queueId] = { at: Date.now() });
    var sample = turn.user === PROMPT;
    var headline = turn.user.trim().split(/\n/)[0];
    return {
      id: taskId(turn.queueId),
      title: sample ? '生成 110 MiB JSON 预览测试文件' : headline.slice(0, 72) + (headline.length > 72 ? '…' : ''),
      prompt: turn.user, host: turn.sshHost, run: run, sample: sample,
      inputs: turn.att.map(function (file) { return file.name || file.id; }).filter(Boolean)
    };
  }

  function state(task, now) {
    if (task.run.cancelledAt) return 'cancelled';
    var age = now - task.run.at;
    if (age >= FINISH_AT) return 'done';
    if (age >= START_AT) return 'running';
    if (age >= CONNECT_AT) return 'connecting';
    return 'queued';
  }

  function active(status) { return status !== 'done' && status !== 'cancelled'; }
  function setText(el, text) { if (el.textContent !== text) el.textContent = text; }
  function tag(status) {
    return '<span class="remote-status is-' + status + '"><i aria-hidden="true"></i>' + STATUS[status][0] + '</span>';
  }
  function action(label, key, id, cls) {
    return '<button type="button" class="' + (cls || 'remote-link') + '" data-remote-action="' + key + '"'
      + (id ? ' data-remote-id="' + id + '"' : '') + '>' + label + '</button>';
  }
  function iconButton(key, label) {
    return '<button type="button" class="remote-icon" data-remote-action="' + key + '" aria-label="' + label + '" title="' + label + '">' + icon('close') + '</button>';
  }

  function intro() {
    return '<section class="remote-intro"><span class="remote-intro-icon">' + icon('server') + '</span><div>'
      + '<b>SSH 远程运行示例</b><p>在输入框的运行位置菜单中选择 SSH 主机，再发送任务要求。示例会生成提交文件并模拟远程运行。</p></div>'
      + '<button type="button" class="remote-link" data-remote-prompt>填入示例要求</button></section>';
  }

  function submission(task) {
    var script = task.sample ? '<a class="remote-file" href="data/remote-ssh/' + SCRIPT + '" download>' + icon('tCode')
      + '<span>' + SCRIPT + '<small>JSON 生成脚本</small></span>' + icon('tDownload') + '</a>' : '';
    return '<section class="remote-submit" aria-label="远程任务提交记录">'
      + action('查看远程任务', 'open', task.id, 'lk')
      + '<details class="remote-submit-details"><summary>' + icon('tChev') + '运行要求与提交文件</summary>'
      + '<dl class="remote-spec"><dt>SSH 主机</dt><dd>' + esc(task.host) + '</dd>'
      + (task.sample
        ? '<dt>运行环境</dt><dd>Python 3，CPU，至少 110 MiB 可用磁盘空间</dd><dt>声明产物</dt><dd><code>' + OUTPUT + '</code></dd>'
        : '<dt>处理要求</dt><dd class="remote-request">' + esc(task.prompt) + '</dd>')
      + '</dl><div class="remote-files">' + action(icon('paper') + '<span>remote-task.json<small>任务声明</small></span>' + icon('tDownload'), 'manifest', task.id, 'remote-file')
      + script + '</div></details></section>';
  }

  function tasks() {
    return session ? session.m.turns.map(function (turn) { return turn.remoteTask; }).filter(Boolean).reverse() : [];
  }

  function drawQueue(items, now) {
    if (queue.hidden) return;
    var statuses = items.map(function (task) { return state(task, now); });
    var key = items.map(function (task, i) { return task.id + statuses[i]; }).join('/');
    if (queue.dataset.rendered === key) return;
    queue.dataset.rendered = key;
    var focused = queue.contains(document.activeElement) ? document.activeElement.dataset : null;
    var list = queue.querySelector('.queue-list'), scroll = list ? list.scrollTop : 0;
    queue.innerHTML = '<header class="queue-head"><div><strong>当前对话的远程任务</strong><span>' + items.length + ' 项</span></div>'
      + iconButton('close-queue', '关闭远程任务') + '</header><div class="queue-list">'
      + items.map(function (task, i) {
        return '<article class="queue-item remote-queue-item"><button type="button" class="remote-queue-main" aria-haspopup="dialog" data-remote-action="open" data-remote-id="' + task.id + '">'
          + '<span class="remote-row-icon">' + icon('server') + '</span><span class="remote-row-text"><b title="' + esc(task.title) + '">' + esc(task.title) + '</b>'
          + '<small>' + esc(task.host) + ' <span>· ' + STATUS[statuses[i]][1] + '</span></small></span>'
          + tag(statuses[i]) + icon('tChev') + '</button><div class="remote-row-actions">'
          + action('查看提交位置', 'locate', task.id)
          + (active(statuses[i]) ? action('取消任务', 'cancel', task.id, 'remote-link is-danger') : '') + '</div></article>';
      }).join('') + '</div><footer>' + action('管理计算资源', 'manage') + '</footer>';
    queue.querySelector('.queue-list').scrollTop = scroll;
    if (focused) {
      var replacement = Array.from(queue.querySelectorAll('[data-remote-action]')).find(function (button) {
        return button.dataset.remoteAction === focused.remoteAction && button.dataset.remoteId === focused.remoteId;
      });
      (replacement || queue.querySelector('[data-remote-action="close-queue"]')).focus({ preventScroll: true });
    }
  }

  function elapsed(ms) {
    var secs = Math.max(0, Math.floor(ms / 1000));
    return String(Math.floor(secs / 60)).padStart(2, '0') + ':' + String(secs % 60).padStart(2, '0');
  }

  function logText(task, now) {
    var age = (task.run.cancelledAt || now) - task.run.at;
    var lines = [
      [0, '任务已进入远程队列'],
      [CONNECT_AT, '开始连接 SSH 主机 ' + task.host],
      [START_AT, '模拟 SSH 会话已建立，已加载任务声明 remote-task.json'],
      [START_AT + 1200, task.sample ? '执行 ' + SCRIPT + '，每次写入 1 MiB' : '模拟执行，已读取对话中的处理要求'],
      [START_AT + 4800, task.sample ? '已写入 64 MiB / 110 MiB' : '正在整理运行记录'],
      [FINISH_AT, task.sample ? '模拟校验通过：JSON 格式有效，文件大小 115343360 字节\n         产物：' + OUTPUT : '模拟运行完成，任务声明可在提交记录中下载']
    ];
    if (task.run.cancelledAt) lines.push([age, '任务已取消']);
    return lines.filter(function (line) { return line[0] <= age; }).map(function (line) {
      return '[' + elapsed(line[0]) + ']  ' + line[1];
    }).join('\n');
  }

  function openDetail(task) {
    selected = task;
    dialog.innerHTML = '<header class="remote-detail-head"><h2 id="remote-detail-title" title="' + esc(task.title) + '">' + esc(task.title) + '</h2>'
      + '<div class="remote-detail-actions">' + action('取消任务', 'cancel', task.id, 'remote-link is-danger')
      + action('查看提交位置', 'locate', task.id) + iconButton('close-detail', '关闭任务详情') + '</div></header>'
      + '<dl class="remote-detail-facts"><div><dt>任务状态</dt><dd data-remote-status></dd></div><div><dt>SSH 主机</dt><dd>' + esc(task.host) + '</dd></div>'
      + '<div><dt>任务编号</dt><dd><code>' + task.id + '</code></dd></div><div><dt data-remote-time-label></dt><dd data-remote-time></dd></div></dl>'
      + '<div class="remote-tabs" role="tablist" aria-label="远程任务记录">'
      + '<button type="button" role="tab" id="remote-tab-log" aria-controls="remote-log" aria-selected="true" data-remote-action="log">' + icon('tTerm') + '运行日志</button>'
      + '<button type="button" role="tab" id="remote-tab-diagnostic" aria-controls="remote-diagnostic" aria-selected="false" tabindex="-1" data-remote-action="diagnostic">' + icon('tWarn') + '诊断信息</button></div>'
      + '<pre class="remote-log" id="remote-log" role="tabpanel" aria-labelledby="remote-tab-log" tabindex="0"></pre>'
      + '<div class="remote-diagnostic" id="remote-diagnostic" role="tabpanel" aria-labelledby="remote-tab-diagnostic" tabindex="0" hidden>'
      + '<div class="remote-diagnostic-status"></div></div>'
      + '<footer class="remote-detail-foot">模拟 SSH 运行</footer>';
    drawDetail(Date.now());
    dialog.showModal();
    dialog.querySelector('[data-remote-action="close-detail"]').focus();
  }

  function drawDetail(now) {
    var task = selected, status = state(task, now);
    var stateNode = dialog.querySelector('[data-remote-status]');
    if (stateNode.dataset.state !== status) {
      stateNode.dataset.state = status;
      stateNode.innerHTML = tag(status);
      var cancel = dialog.querySelector('[data-remote-action="cancel"]');
      if (!active(status) && document.activeElement === cancel) dialog.querySelector('[data-remote-action="close-detail"]').focus();
      cancel.hidden = !active(status);
      var diagnostic = dialog.querySelector('.remote-diagnostic-status');
      diagnostic.classList.toggle('has-message', status === 'cancelled');
      diagnostic.classList.toggle('is-done', status === 'done');
      diagnostic.innerHTML = status === 'cancelled'
        ? icon('tWarn') + '<div><b>任务已取消</b><p>已停止等待或远程处理，可在对话中重新提交。</p></div>'
        : status === 'done' ? icon('tCheck') + '<span>本次运行未记录警告或错误</span>'
          : icon('info') + '<span>暂未记录警告或错误</span>';
    }
    var start = task.run.at + START_AT;
    var end = Math.min(task.run.cancelledAt || now, task.run.at + FINISH_AT);
    var started = end >= start;
    setText(dialog.querySelector('[data-remote-time-label]'), started ? '运行用时' : '等待用时');
    setText(dialog.querySelector('[data-remote-time]'), elapsed(end - (started ? start : task.run.at)));
    var log = dialog.querySelector('#remote-log');
    var follow = log.scrollHeight - log.scrollTop - log.clientHeight < 20;
    setText(log, logText(task, now));
    if (follow) log.scrollTop = log.scrollHeight;
  }

  function switchTab(action) {
    var activeTab;
    dialog.querySelectorAll('[role="tab"]').forEach(function (tab) {
      var on = tab.dataset.remoteAction === action;
      tab.setAttribute('aria-selected', on);
      tab.tabIndex = on ? 0 : -1;
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !on;
      if (on) activeTab = tab;
    });
    activeTab.focus({ preventScroll: true });
  }

  function closeQueue(focus) {
    queue.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    if (focus) trigger.focus();
  }

  function close() {
    clearTimeout(timer);
    if (dialog.open) dialog.close();
    selected = null; session = null;
    closeQueue();
    trigger.hidden = true;
  }

  function refresh(s) {
    clearTimeout(timer);
    session = s.scenario === SCENARIO ? s : null;
    var items = tasks(), now = Date.now();
    trigger.hidden = !items.length;
    if (!items.length) { closeQueue(); return false; }
    var count = items.filter(function (task) { return active(state(task, now)); }).length;
    var label = '远程任务 ' + items.length + ' 项';
    var content = icon('server') + '<span>' + label + '</span>'
      + (count ? '<span class="remote-trigger-count">' + count + ' 项进行中</span>' : '');
    if (trigger._content !== content) { trigger.innerHTML = content; trigger._content = content; }
    drawQueue(items, now);
    if (dialog.open && selected) drawDetail(now);
    if (count) timer = setTimeout(function () { refresh(s); }, 500);
    return true;
  }

  function downloadManifest(task) {
    var manifest = {
      task_id: task.id, purpose: task.prompt, host: task.host, transport: 'ssh', mode: 'simulation',
      inputs: task.inputs, outputs: task.sample ? [OUTPUT] : []
    };
    if (task.sample) Object.assign(manifest, { entrypoint: SCRIPT, requirements: { runtime: 'Python 3', accelerator: 'CPU', available_disk_mib: 110 } });
    var url = URL.createObjectURL(new Blob([JSON.stringify(manifest, null, 2) + '\n'], { type: 'application/json' }));
    var link = document.createElement('a');
    link.href = url; link.download = 'remote-task.json'; link.click();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function click(event) {
    var button = event.target.closest('[data-remote-action]');
    if (!button) return;
    var key = button.dataset.remoteAction;
    var task = tasks().find(function (item) { return item.id === button.dataset.remoteId; });
    if (key === 'toggle') {
      if (!queue.hidden) { closeQueue(); return; }
      queue.hidden = false;
      trigger.setAttribute('aria-expanded', 'true');
      refresh(session);
      if (!event.detail) queue.querySelector('.remote-queue-main').focus();
    } else if (key === 'close-queue') closeQueue(true);
    else if (key === 'close-detail') dialog.close();
    else if (key === 'log' || key === 'diagnostic') switchTab(key);
    else if (key === 'manage') { closeQueue(); window.SETTINGS.open('compute'); }
    else if (task && key === 'open') openDetail(task);
    else if (task && key === 'locate') {
      if (dialog.open) dialog.close();
      closeQueue();
      bridge.locate(task.id);
    } else if (task && key === 'cancel') {
      var now = Date.now();
      if (!active(state(task, now))) { refresh(session); return; }
      task.run.cancelledAt = now;
      bridge.persist();
      refresh(session);
    } else if (task && key === 'manifest') downloadManifest(task);
  }

  document.getElementById('chatview').addEventListener('click', click);
  dialog.addEventListener('click', click);
  dialog.addEventListener('keydown', function (event) {
    if (!event.target.matches('[role="tab"]')) return;
    if (event.key === 'Home' || event.key === 'End' || event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      switchTab(event.key === 'Home' || (event.key !== 'End' && event.target.dataset.remoteAction === 'diagnostic') ? 'log' : 'diagnostic');
    }
  });
  dialog.addEventListener('close', function () {
    if (dialog.open) return;
    if (selected && !queue.hidden && document.activeElement === document.body) {
      var row = Array.from(queue.querySelectorAll('.remote-queue-main')).find(function (button) {
        return button.dataset.remoteId === selected.id;
      });
      (row || trigger).focus({ preventScroll: true });
    }
    selected = null;
  });
  document.addEventListener('click', function (event) {
    if (!dialog.open && !queue.hidden && !event.target.closest('#remote-queue,#remote-queue-trigger,#remote-task-detail')) closeQueue();
  }, true);
  document.getElementById('chat-tray').addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && !queue.hidden && (event.target === trigger || queue.contains(event.target))) {
      event.preventDefault();
      event.stopPropagation();
      closeQueue(true);
    }
  });
  window.REMOTE_DEMO = {
    scenario: SCENARIO, prompt: PROMPT, hostOptions: hosts, taskId: taskId, steps: steps, submit: submit,
    intro: intro, submission: submission, refresh: refresh, close: close,
    connect: function (callbacks) { bridge = callbacks; }
  };
})();
