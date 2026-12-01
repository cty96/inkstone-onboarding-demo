/* 行内引用：文本位置与实际引用分开保存，不按名称猜测普通文本。 */
(function (g) {
  'use strict';
  var kindLabels = { skill: '技能', scp: '连接器', agent: '智能体' };
  var iconSpace = '\u2007\u2007';
  function icon(kind) {
    return g.SHELL.icon(g.SHELL.toolKindIcons[kind === 'scp' ? 'mcp' : kind], 'inline-plugin-icon');
  }
  function pill(kind, name, body, attrs, hint) {
    var label = kindLabels[kind], escapedName = g.MARKET.esc(name);
    return '<span class="inline-plugin is-' + kind + '" role="button" tabindex="0"' + attrs + ' title="' + label + ' · ' + escapedName
      + '" aria-label="' + label + ' ' + escapedName + hint + '">' + body + '</span>';
  }
  function bubblePill(kind, name, cap, label) {
    return pill(kind, name, icon(kind) + '<span>' + g.MARKET.esc(label ?? name) + '</span>', ' data-cap="' + g.MARKET.esc(cap) + '"', '，查看详情');
  }
  function ranges(text, attachments) {
    var all = [];
    (attachments || []).forEach(function (a, index) {
      if (!Object.hasOwn(kindLabels, a.kind)) return;
      (a.inlineRefs || []).forEach(function (r) {
        if (Number.isInteger(r.start) && Number.isInteger(r.end) && r.start >= 0 && r.end > r.start && r.end <= text.length && typeof r.label === 'string' && text.slice(r.start, r.end) === r.label) all.push({ start: r.start, end: r.end, label: r.label, kind: a.kind, name: a.name, index: index });
      });
    });
    var end = -1;
    return all.sort(function (a, b) { return a.start - b.start || a.end - b.end; }).filter(function (r) { if (r.start < end) return false; end = r.end; return true; });
  }
  function remap(before, after, attachments, start, oldEnd, newEnd) {
    var delta = newEnd - oldEnd;
    return (attachments || []).map(function (a) {
      if (!Array.isArray(a.inlineRefs)) return a;
      var refs = a.inlineRefs.map(function (r) {
        if (r.end <= start) return Object.assign({}, r);
        if (r.start >= oldEnd) return Object.assign({}, r, { start: r.start + delta, end: r.end + delta });
        return null;
      }).filter(function (r) { return r && r.start >= 0 && after.slice(r.start, r.end) === r.label; });
      return refs.length ? Object.assign({}, a, { inlineRefs: refs }) : null;
    }).filter(Boolean);
  }
  function reconcile(before, after, attachments) {
    if (before === after) return attachments;
    var start = 0, oldEnd = before.length, newEnd = after.length;
    while (start < oldEnd && start < newEnd && before[start] === after[start]) start++;
    while (oldEnd > start && newEnd > start && before[oldEnd - 1] === after[newEnd - 1]) { oldEnd--; newEnd--; }
    return remap(before, after, attachments, start, oldEnd, newEnd);
  }
  function edit(text, attachments, start, end, replacement) {
    var next = text.slice(0, start) + replacement + text.slice(end);
    return { text: next, att: remap(text, next, attachments, start, end, start + replacement.length) };
  }
  function trim(text, attachments) {
    var value = '', from = 0, byAttachment = {};
    ranges(text, attachments).forEach(function (r) {
      value += text.slice(from, r.start);
      var label = r.label.startsWith(iconSpace) ? r.label.slice(iconSpace.length) : r.label;
      var refs = byAttachment[r.index] || (byAttachment[r.index] = []);
      refs.push({ start: value.length, end: value.length + label.length, label: label });
      value += label;
      from = r.end;
    });
    value += text.slice(from);
    var start = value.length - value.trimStart().length;
    return { text: value.trim(), att: (attachments || []).map(function (a, index) {
      if (!Array.isArray(a.inlineRefs)) return a;
      var refs = (byAttachment[index] || []).map(function (r) { return { start: r.start - start, end: r.end - start, label: r.label }; });
      return refs.length ? Object.assign({}, a, { inlineRefs: refs }) : null;
    }).filter(Boolean) };
  }
  function bounds(text, attachments, start, end, type) {
    var touched = false;
    ranges(text, attachments).forEach(function (r) {
      var hit = start === end ? /^delete.*Backward$/.test(type) ? r.start < start && r.end >= start : /^delete.*Forward$/.test(type) ? r.start <= start && r.end > start : r.start < start && r.end > start : r.start < end && r.end > start;
      if (hit) { touched = true; start = Math.min(start, r.start); end = Math.max(end, r.end); }
    });
    if (touched && /^delete/.test(type) && text[end] === ' ' && (start === 0 || text[start - 1] === ' ')) {
      while (text[end] === ' ') end++;
      while (start > 1 && text[start - 1] === ' ' && text[start - 2] === ' ') start--;
    }
    return { start: start, end: end };
  }
  function trigger(text, caret, attachments) {
    var before = text.slice(0, caret), start = before.lastIndexOf('/');
    if (start < 0 || /[\s/]/.test(before.slice(start + 1)) || /[:/]/.test(before[start - 1] || '') || ranges(text, attachments).some(function (r) { return r.start <= start && caret <= r.end; })) return null;
    var urls = /(?:https?:\/\/|www\.)[^\s<>"'`，。！？；：、（）【】「」『』《》]+/gi, match;
    while ((match = urls.exec(text))) if (start >= match.index && start < match.index + match[0].length) return null;
    return { start: start, end: caret, query: before.slice(start + 1) };
  }
  function insertion(text, from, to, name) {
    var left = text.slice(0, from), right = text.slice(to);
    var leftSpaces = (left.match(/ +$/) || [''])[0].length, rightSpaces = (right.match(/^ +/) || [''])[0].length;
    // 留出两格正文宽度容纳胶囊外扩的底色，保持真实光标与文字严格对齐。
    var lead = !left || /[\n\r\t([{（【「『《]$/.test(left) ? '' : ' '.repeat(Math.max(0, 2 - leftSpaces));
    var trail = /^[\n\r\t,.;:!?，。！？；：、)\]}）】」』》]/.test(right) ? '' : ' '.repeat(Math.max(0, 2 - rightSpaces));
    // 原生输入框预留图标的宽度，发送时去掉这两格空白。
    var label = iconSpace + name, value = lead + label + trail;
    return { value: value, label: label, start: from + lead.length, end: from + lead.length + label.length, caret: from + value.length + rightSpaces };
  }
  function html(text, attachments, options) {
    var opts = options || {}, from = 0, out = '';
    var sent = !opts.mirror && opts.capPrefix != null;
    ranges(text, attachments).forEach(function (r) {
      out += g.TEXT_LINKS.html(text.slice(from, r.start), opts);
      var label = opts.mirror ? r.label : r.label.replace(/^\//, '');
      if (sent) {
        out += bubblePill(r.kind, r.name, opts.capPrefix + ':' + r.index, label);
      } else {
        var attrs = opts.mirror ? ' data-inline-start="' + r.start + '" data-inline-end="' + r.end + '"' : '';
        var body = g.MARKET.esc(label);
        if (opts.mirror && label.startsWith(iconSpace)) body = '<span class="inline-plugin-space" aria-hidden="true">' + iconSpace + icon(r.kind) + '</span>' + g.MARKET.esc(label.slice(iconSpace.length));
        out += pill(r.kind, r.name, body, attrs, opts.mirror ? '，点击选中，可整项删除' : '，查看详情');
      }
      from = r.end;
    });
    return out + g.TEXT_LINKS.html(text.slice(from), opts);
  }
  g.INLINE_MENTIONS = { ranges: ranges, reconcile: reconcile, edit: edit, trim: trim, bounds: bounds, trigger: trigger, insertion: insertion, html: html, icon: icon, bubblePill: bubblePill, hasInline: function (text, a) { return ranges(text, [a]).length > 0; } };
})(window);
