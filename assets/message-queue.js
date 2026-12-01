/* 待处理消息的事件流操作与队列浮层。只改写尚未开始的 turn_start 及其后续事件。 */
(function (g) {
  'use strict';
  var serial = 0;
  function id() { return 'q-' + Date.now().toString(36) + '-' + (++serial) + '-' + Math.random().toString(36).slice(2, 7); }
  function ensure(ops) { (ops || []).forEach(function (op) { if (op.t === 'append' && !op.id) op.id = id(); }); }
  function pending(s) {
    var byId = new Map(); (s.ops || []).forEach(function (op) { if (op.t === 'append') byId.set(op.id, op); });
    var list = [];
    for (var i = s.cursor; i < s.events.length; i++) { var e = s.events[i], op = e.type === 'turn_start' && byId.get(e.queueId); if (op) list.push({ op: op, at: i }); }
    return list;
  }
  function replace(s, next, eventsFor) {
    var current = pending(s), removed = new Set(current.map(function (item) { return item.op.id; }));
    var boundary = current.length ? current[0].at : s.events.length;
    s.ops = s.ops.filter(function (op) { return !removed.has(op.id); }).concat(next);
    s.events = s.events.slice(0, boundary);
    next.forEach(function (op) { s.events = s.events.concat(eventsFor(op)); });
    s.simTotal = s.events.reduce(function (total, event) { return total + (event.sim || 0); }, 0) || 1;
  }
  function create(options) {
    var M = g.MARKET, S = g.SHELL, esc = M.esc, icon = S.icon;
    var root = document.createElement('section'); root.className = 'message-queue-pop queued-messages'; root.id = 'queued-messages'; root.hidden = true; root.setAttribute('role', 'region'); root.setAttribute('aria-label', '排队消息'); document.body.appendChild(root);
    var pinned = false, draft = null, hideTimer, hash = '', dragging = null, pointerDrag = null, ghost = null, suppressClick = 0, anchor = null, returningFocus = false;
    var announcement = document.createElement('span'); announcement.className = 'queue-announcement'; announcement.setAttribute('aria-live', 'polite'); document.body.appendChild(announcement);
    function items() { return options.list(); }
    function tell(text) { announcement.textContent = ''; requestAnimationFrame(function () { announcement.textContent = text; }); }
    function name(a) {
      if (a.name) return a.name;
      var item = a.kind === 'skill' ? M.SK.filter(function (x) { return String(x.id) === String(a.id); })[0] : a.kind === 'scp' ? M.scpById[a.id] : a.kind === 'agent' ? M.AG.filter(function (x) { return x.id === a.id; })[0] : null;
      return item ? item.zh || item.title || item.name : String(a.id || '附件');
    }
    function attachments(list, edit) {
      return (list || []).length ? '<div class="queue-attachments">' + (edit ? list : list.slice(0, 1)).map(function (a, index) {
        var label = name(a), url = a.kind === 'upload' && /^(png|jpe?g|gif|webp|avif|bmp)$/i.test(a.ext || '') ? g.INPUT_FILES.thumbnail(a) : '';
        return '<span class="queue-file" title="' + esc(label) + '">' + (url ? '<img src="' + url + '" alt="">' : a.kind === 'upload' ? S.fileIcon(a.ext || '') : icon(a.kind === 'file' ? 'paper' : 'spark')) + '<span>' + esc(label) + '</span>' + (edit ? '<button type="button" data-q-action="remove-file" data-index="' + index + '" aria-label="移除附件 ' + esc(label) + '">' + icon('close') + '</button>' : '') + '</span>';
      }).join('') + (!edit && list.length > 1 ? '<span class="queue-file-more" title="共 ' + list.length + ' 个附件">+' + (list.length - 1) + '</span>' : '') + '</div>' : '';
    }
    function tool(action, ic, label, title, disabled) { return '<button type="button" class="queue-icon" data-q-action="' + action + '" aria-label="' + label + '" title="' + (title || label) + '"' + (disabled ? ' disabled' : '') + '>' + icon(ic) + '</button>'; }
    function position() {
      var currentAnchor = document.querySelector('[data-queue-trigger]'); if (currentAnchor) anchor = currentAnchor;
      if (!anchor || !anchor.isConnected) return;
      var r = anchor.getBoundingClientRect();
      root.style.maxHeight = Math.max(48, r.top - 20) + 'px';
      var w = root.offsetWidth, h = root.offsetHeight;
      root.style.left = Math.max(12, Math.min(innerWidth - w - 12, r.left)) + 'px';
      root.style.top = Math.max(12, r.top - h - 8) + 'px';
      anchor.setAttribute('aria-expanded', String(!root.hidden));
    }
    function render(force) {
      if (root.hidden) return;
      var list = items(), signature = JSON.stringify(list) + '|' + (draft ? draft.id + '|' + JSON.stringify(draft.att) : '');
      if (!force && signature === hash) { position(); return; } hash = signature;
      if (dragging && !list.some(function (op) { return op.id === dragging; })) endDrag();
      if (draft && !list.some(function (op) { return op.id === draft.id; })) { draft = null; options.editing(null); tell('这条消息已开始处理'); }
      var scroller = root.querySelector('.queue-list'), scroll = scroller ? scroller.scrollTop : 0;
      root.innerHTML = '<header class="queue-head"><div><strong>排队消息</strong><span>' + list.length + ' 条</span></div>' + tool('close', 'close', '关闭队列') + '</header>'
        + '<div class="queue-list" role="list" aria-label="按发送顺序">' + (list.length ? list.map(function (op, index) {
          var edit = draft && draft.id === op.id;
          var grip = '<button type="button" class="queue-grip" draggable="false" data-q-action="grip" aria-label="拖动第 ' + (index + 1) + ' 条消息排序，或使用上下方向键" title="拖动排序；上下方向键调整"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M7 5h.01M13 5h.01M7 10h.01M13 10h.01M7 15h.01M13 15h.01"/></svg></button>';
          var order = '<span class="queue-order" aria-label="第 ' + (index + 1) + ' 条">' + (index + 1) + '</span>';
          var row = '<article class="queue-item' + (edit ? ' is-editing' : '') + (index === 0 ? ' is-next' : '') + '" role="listitem" data-q-id="' + esc(op.id) + '">' + order;
          if (edit) return row + '<div class="queue-editor"><textarea aria-label="编辑排队消息" placeholder="输入消息内容">' + esc(draft.text) + '</textarea>' + attachments(draft.att, true) + '<div class="queue-edit-actions">' + tool('add-file', 'tPlus', '添加附件') + '<span class="queue-spacer"></span><button type="button" class="b2" data-q-action="cancel">取消</button><button type="button" class="b1" data-q-action="save"' + (!draft.text.trim() && !draft.att.length ? ' disabled' : '') + '>保存</button></div></div></article>';
          var details = (index === 0 ? '<span>下一条</span>' : '') + attachments(op.att, false);
          var preview = '<div class="queue-message"><p class="queue-text" title="' + esc(op.text || '') + '">' + esc(op.text || '（仅附件）') + '</p>' + (details ? '<div class="queue-item-meta">' + details + '</div>' : '') + '</div>';
          var actions = '<div class="queue-item-tools">' + grip + tool('send', 'tSendNow', '立即发送', '立即发送（将停止当前回复）', !!draft) + tool('edit', 'pen', '编辑这条排队消息', '', !!draft) + tool('delete', 'trash', '删除这条排队消息') + '</div>';
          return row + preview + actions + '</article>';
        }).join('') : '<div class="queue-empty">暂无排队消息</div>') + '</div>';
      root.querySelector('.queue-list').scrollTop = scroll; position();
    }
    function open(pin) { clearTimeout(hideTimer); pinned = pinned || !!pin; root.hidden = false; render(); }
    function cancelEdit() { if (!draft) return; draft = null; options.editing(null); }
    function close() { endDrag(); clearTimeout(hideTimer); root.hidden = true; pinned = false; hash = ''; cancelEdit(); if (anchor && anchor.isConnected) anchor.setAttribute('aria-expanded', 'false'); }
    function closeAndFocus() {
      close();
      returningFocus = true;
      document.querySelector('[data-queue-trigger]')?.focus({ preventScroll: true });
      returningFocus = false;
    }
    function later() { clearTimeout(hideTimer); if (!pinned && !draft && !dragging) hideTimer = setTimeout(close, 180); }
    function startEdit(id) {
      var op = items().filter(function (item) { return item.id === id; })[0]; if (!op) return;
      if (draft && draft.id !== id) return;
      draft = { id: id, text: op.text || '', att: (op.att || []).map(function (a) { return Object.assign({}, a); }) }; pinned = true; options.editing(id); render(true);
      var textarea = root.querySelector('textarea'); if (textarea) { textarea.focus(); textarea.setSelectionRange(textarea.value.length, textarea.value.length); }
    }
    function move(id, at) {
      var list = items(), index = list.findIndex(function (op) { return op.id === id; }); if (index < 0) return;
      at = Math.max(0, Math.min(list.length - 1, at)); if (at === index) return;
      var op = list.splice(index, 1)[0]; list.splice(at, 0, op); options.change(list); render(true); tell('已移至第 ' + (at + 1) + ' 条');
    }
    root.addEventListener('click', function (event) {
      if (Date.now() < suppressClick) { event.preventDefault(); event.stopPropagation(); return; }
      var button = event.target.closest('[data-q-action]'); if (!button) return; event.stopPropagation();
      var action = button.dataset.qAction, row = button.closest('[data-q-id]'), id = row && row.dataset.qId;
      if (action === 'close') { closeAndFocus(); return; }
      if (action === 'send') {
        if (!draft && options.send(id)) { close(); tell('已发送排队消息'); document.getElementById('ta')?.focus({ preventScroll: true }); }
        return;
      }
      if (action === 'edit') { startEdit(id); return; }
      if (action === 'delete') { if (draft && draft.id === id) cancelEdit(); options.change(items().filter(function (op) { return op.id !== id; })); render(true); tell('已删除排队消息'); return; }
      if (action === 'cancel') { cancelEdit(); render(true); return; }
      if (action === 'save' && draft) {
        var list = items(), index = list.findIndex(function (op) { return op.id === draft.id; }); if (index < 0) { cancelEdit(); render(true); return; }
        if (!draft.text.trim() && !draft.att.length) return;
        var prepared = g.INLINE_MENTIONS.trim(draft.text, draft.att);
        list[index] = Object.assign({}, list[index], { text: prepared.text, att: prepared.att });
        options.change(list); cancelEdit(); render(true); tell('已保存排队消息'); return;
      }
      if (action === 'remove-file' && draft) { draft.att.splice(+button.dataset.index, 1); render(true); return; }
      if (action === 'add-file' && draft) {
        var editing = draft, input = document.createElement('input'); input.type = 'file'; input.multiple = true; input.hidden = true; document.body.appendChild(input);
        input.addEventListener('change', function () { if (draft === editing) Array.from(input.files || []).forEach(function (file) { draft.att.push({ kind: 'upload', id: file.name + ':' + file.size, fileRef: g.INPUT_FILES.put(file), name: file.name, ext: (file.name.match(/\.([^.]+)$/) || ['', ''])[1].toLowerCase(), mime: file.type, size: file.size, uploadedAt: Date.now() }); }); input.remove(); render(true); }, { once: true });
        input.addEventListener('cancel', function () { input.remove(); }, { once: true }); input.click();
      }
    });
    root.addEventListener('input', function (event) { if (!draft || event.target.tagName !== 'TEXTAREA') return; draft.att = g.INLINE_MENTIONS.reconcile(draft.text, event.target.value, draft.att); draft.text = event.target.value; var save = root.querySelector('[data-q-action="save"]'); if (save) save.disabled = !draft.text.trim() && !draft.att.length; });
    root.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); if (draft) { cancelEdit(); render(true); } else closeAndFocus(); return; }
      var grip = event.target.closest('[data-q-action="grip"]'); if (!grip || !['ArrowUp', 'ArrowDown'].includes(event.key)) return;
      event.preventDefault(); var id = grip.closest('[data-q-id]').dataset.qId, index = items().findIndex(function (op) { return op.id === id; }); move(id, index + (event.key === 'ArrowUp' ? -1 : 1)); var handle = Array.from(root.querySelectorAll('.queue-item')).find(function (row) { return row.dataset.qId === id; }); if (handle) handle.querySelector('.queue-grip').focus();
    });
    function endDrag() {
      if (ghost) { ghost.remove(); ghost = null; }
      if (pointerDrag) { try { root.releasePointerCapture(pointerDrag.pointer); } catch (ignore) {} }
      pointerDrag = null; dragging = null; root.classList.remove('is-reordering');
      root.querySelectorAll('.is-dragging,.is-drop-before,.is-drop-after').forEach(function (row) { row.classList.remove('is-dragging', 'is-drop-before', 'is-drop-after'); });
    }
    root.addEventListener('pointerdown', function (event) {
      var grip = event.target.closest('.queue-grip'); if (!grip || draft || event.button !== 0) return;
      var row = grip.closest('[data-q-id]'), rect = row.getBoundingClientRect();
      pointerDrag = { id: row.dataset.qId, pointer: event.pointerId, x: event.clientX, y: event.clientY, dx: event.clientX - rect.left, dy: event.clientY - rect.top, active: false };
      event.preventDefault(); grip.focus(); root.setPointerCapture(event.pointerId);
    });
    root.addEventListener('pointermove', function (event) {
      var drag = pointerDrag; if (!drag || event.pointerId !== drag.pointer) return;
      if (!drag.active && Math.abs(event.clientX - drag.x) + Math.abs(event.clientY - drag.y) < 5) return;
      if (!drag.active) {
        var source = Array.from(root.querySelectorAll('[data-q-id]')).filter(function (row) { return row.dataset.qId === drag.id; })[0];
        if (!source) { endDrag(); return; }
        drag.active = true; dragging = drag.id; pinned = true; root.classList.add('is-reordering');
        ghost = source.cloneNode(true); ghost.classList.add('queue-drag-preview'); ghost.setAttribute('aria-hidden', 'true'); ghost.inert = true; ghost.style.width = source.getBoundingClientRect().width + 'px'; ghost.style.height = source.getBoundingClientRect().height + 'px'; document.body.appendChild(ghost); source.classList.add('is-dragging');
      }
      event.preventDefault(); ghost.style.left = event.clientX - drag.dx + 'px'; ghost.style.top = event.clientY - drag.dy + 'px';
      root.querySelectorAll('.is-drop-before,.is-drop-after').forEach(function (row) { row.classList.remove('is-drop-before', 'is-drop-after'); });
      var target = document.elementFromPoint(event.clientX, event.clientY), row = target && target.closest('.message-queue-pop [data-q-id]');
      if (row && row.dataset.qId !== drag.id) { var rect = row.getBoundingClientRect(); row.classList.add(event.clientY < rect.top + rect.height / 2 ? 'is-drop-before' : 'is-drop-after'); }
      var scroller = root.querySelector('.queue-list'), bounds = scroller.getBoundingClientRect(); if (event.clientY < bounds.top + 24) scroller.scrollTop -= 8; else if (event.clientY > bounds.bottom - 24) scroller.scrollTop += 8;
    });
    root.addEventListener('pointerup', function (event) {
      var drag = pointerDrag; if (!drag || event.pointerId !== drag.pointer) return;
      var target = document.elementFromPoint(event.clientX, event.clientY), row = target && target.closest('.message-queue-pop [data-q-id]'), targetId = row && row.dataset.qId;
      var after = row && event.clientY >= row.getBoundingClientRect().top + row.getBoundingClientRect().height / 2;
      endDrag(); if (!drag.active) return;
      suppressClick = Date.now() + 200;
      if (targetId && targetId !== drag.id) { var list = items(), from = list.findIndex(function (op) { return op.id === drag.id; }), to = list.findIndex(function (op) { return op.id === targetId; }); if (from >= 0 && to >= 0) move(drag.id, to + (after ? 1 : 0) - (from < to ? 1 : 0)); }
      render(true);
    });
    root.addEventListener('pointercancel', endDrag);
    root.addEventListener('mouseenter', function () { clearTimeout(hideTimer); }); root.addEventListener('mouseleave', later);
    document.addEventListener('mouseover', function (event) { var trigger = event.target.closest('[data-queue-trigger]'); if (trigger) { anchor = trigger; open(false); } });
    document.addEventListener('mouseout', function (event) { var trigger = event.target.closest('[data-queue-trigger]'); if (trigger && !trigger.contains(event.relatedTarget)) later(); });
    document.addEventListener('focusin', function (event) { var trigger = event.target.closest('[data-queue-trigger]'); if (trigger && !returningFocus) { anchor = trigger; open(false); } });
    document.addEventListener('click', function (event) {
      var trigger = event.target.closest('[data-queue-trigger]');
      if (trigger) { anchor = trigger; open(true); if (event.detail === 0) root.querySelector('[data-q-action="close"]').focus(); }
      else if (!root.contains(event.target) && !draft) close();
    });
    window.addEventListener('resize', function () { if (!root.hidden) position(); });
    document.addEventListener('keydown', function (event) { if (event.key === 'Escape' && !root.hidden && !root.contains(event.target)) { event.preventDefault(); close(); } });
    document.addEventListener('pm-input-preview', function () { if (!root.hidden && !draft) render(true); });
    document.addEventListener('scroll', function (event) { if (!root.hidden && !root.contains(event.target)) position(); }, true);
    return { refresh: function () { render(); }, close: close };

  }
  g.MESSAGE_QUEUE = { id: id, ensure: ensure, pending: pending, replace: replace, create: create };
})(window);
