/* md.js — Markdown 渲染组件（参考实现）
   把模型输出的 Markdown 转成回答区已有的 HTML 结构与类名，样式全部在 chat.css 的 .chat .ans 下：
     标题 h1–h4 · 段落 · 加粗 / 斜体 / 删除线 / 高亮 · 行内代码 · 链接 · 脚注角标
     无序 / 有序 / 嵌套 / 任务列表 · 引用块 · 提示块（> [!NOTE] 等四种）· 分割线
     代码块（.cb-code，带语言名和复制）· 蛋白质序列（```sequence）· 表格（.tb3 三线表，支持对齐与表注）
     图片（figure.fg + 图注）· 图表（```chart，柱状 / 折线）· 公式（$…$ 与 $$…$$）
   用法：el.innerHTML = MD.render(markdownText)
   正式开发可换成 markdown-it / remark 等解析器，只要输出同样的结构与类名即可沿用样式。 */
(function (g) {
  'use strict';
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  var COPY = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>';
  var LANG = { py: 'Python', python: 'Python', js: 'JavaScript', javascript: 'JavaScript', ts: 'TypeScript', r: 'R', sh: 'Shell', bash: 'Shell', json: 'JSON', sql: 'SQL', html: 'HTML', css: 'CSS', yaml: 'YAML', md: 'Markdown', text: '文本' };
  var KW = { Python: /\b(import|from|as|def|return|for|in|if|elif|else|with|while|class|print|True|False|None|and|or|not|lambda|try|except)\b/g,
    JavaScript: /\b(const|let|var|function|return|for|of|in|if|else|while|class|new|import|from|export|await|async|true|false|null)\b/g,
    R: /\b(function|return|for|in|if|else|while|library|TRUE|FALSE|NULL)\b/g, SQL: /\b(SELECT|FROM|WHERE|GROUP BY|ORDER BY|JOIN|ON|AS|AND|OR|LIMIT|COUNT|AVG)\b/g };

  /* ---------- 行内 ---------- */
  function inline(t, ctx) {
    var codes = [];
    t = t.replace(/`([^`]+)`/g, function (m, c) { codes.push(c); return '\u0000' + (codes.length - 1) + '\u0000'; });
    t = esc(t).replace(/&lt;(\/?)(kbd|sub|sup|br)&gt;/g, '<$1$2>');
    t = t.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, '<img class="md-img" src="$2" alt="$1">');
    t = t.replace(/\[([^\]]+)\]\(([^)\s]+)(?:\s+&quot;([^&]*)&quot;)?\)/g, function (m, text, url, title) {
      if (/^#art:/.test(url)) return '<a class="xref" role="button" tabindex="0" data-art="' + url.slice(5) + '">' + text + '</a>';
      var ext = /^https?:/.test(url);
      return '<a class="md-a" href="' + url + '"' + (title ? ' title="' + title + '"' : '') + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + text + '</a>'; });
    t = t.replace(/&lt;(https?:\/\/[^&\s]+)&gt;/g, '<a class="md-a" href="$1" target="_blank" rel="noopener">$1</a>');
    t = t.replace(/(?:\[\^[^\]]+\])+/g, function (m) {
      return '<sup class="cites">[' + m.slice(2, -1).split('][^').map(function (id) {
        var n = ctx.fnOrder.indexOf(id); if (n < 0) { ctx.fnOrder.push(id); n = ctx.fnOrder.length - 1; }
        return '<a class="cite md-fn" role="button" tabindex="0" data-fn="' + esc(id) + '" title="' + esc(String(ctx.fns[id] || '').replace(/[*`]/g, '')) + '" aria-label="参考文献 ' + (n + 1) + '">' + (n + 1) + '</a>';
      }).join(',') + ']</sup>'; });
    t = t.replace(/\*\*\*([^*]+)\*\*\*/g, '<b><em>$1</em></b>').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');
    t = t.replace(/~~([^~]+)~~/g, '<del>$1</del>').replace(/==([^=]+)==/g, '<mark>$1</mark>');
    t = t.replace(/\$([^$\s][^$]*)\$/g, function (m, f) { return '<span class="eq-i">' + scripts(f) + '</span>'; });
    return t.replace(/\u0000(\d+)\u0000/g, function (m, i) { return '<code class="md-c">' + esc(codes[+i]) + '</code>'; });
  }
  /* 公式里的上下标：w_1、x^2、w_{ij}（正式实现交给 KaTeX） */
  function scripts(f) { return f.replace(/_(\{[^}]+\}|\w+)/g, function (m, x) { return '<sub>' + x.replace(/[{}]/g, '') + '</sub>'; }).replace(/\^(\{[^}]+\}|\w+)/g, function (m, x) { return '<sup>' + x.replace(/[{}]/g, '') + '</sup>'; }); }
  /* 段落里的换行：中文之间直接相接，其余用空格 */
  function joinLines(a) { return a.reduce(function (s, l) { if (!s) return l; return s + (/[一-鿿，。；：、！？）」》]$/.test(s) || /^[一-鿿，。；：、！？（「《]/.test(l) ? '' : ' ') + l; }, ''); }

  /* ---------- 代码块 ---------- */
  function highlightCode(lang, src) {
    var name = LANG[(lang || '').toLowerCase()] || (lang || '文本'), kw = KW[name];
    var body = src.split('\n').map(function (l) {
      var cm = /^(Python|R|Shell|YAML)$/.test(name) ? l.indexOf('#') : /^(JavaScript|TypeScript)$/.test(name) ? l.indexOf('//') : name === 'SQL' ? l.indexOf('--') : -1;
      var c = cm >= 0 ? l.slice(cm) : '', m = esc(cm >= 0 ? l.slice(0, cm) : l);
      return (kw ? m.replace(kw, '<b>$1</b>') : m) + (c ? '<i>' + esc(c) + '</i>' : '');
    }).join('\n');
    return { language: name, html: body };
  }
  function codeBlock(lang, src) {
    var code = highlightCode(lang, src);
    return '<div class="cb-code"><div class="cb-h"><span>' + esc(code.language) + '</span><span class="cb-r"><button type="button" class="cb-copy" data-md-copy title="复制代码" aria-label="复制代码">' + COPY + '</button></span></div><pre>' + code.html + '</pre></div>';
  }
  function sequenceBlock(src) {
    var sequence = src.replace(/\s+/g, '');
    if (!/^[A-Za-z]+$/.test(sequence)) return codeBlock('sequence', src);
    // 位点编号由样式显示，pre.textContent 保留可直接复制的原始字母。
    var groups = sequence.match(/.{1,10}/g).map(function (part) {
      return '<span class="md-sequence-group"><span class="md-sequence-position" aria-hidden="true"></span>' + part + '</span>';
    }).join('');
    return '<div class="cb-code md-sequence"><div class="cb-h"><span>Sequence</span><span class="cb-r"><em>' + sequence.length + ' aa</em>'
      + '<button type="button" class="cb-copy" data-md-copy title="复制序列" aria-label="复制序列">' + COPY + '<span class="md-copy-status" role="status"></span></button></span></div>'
      + '<pre class="md-sequence-grid">' + groups + '</pre></div>';
  }

  /* ---------- 图表：```chart 里写 JSON，type = bar | line ---------- */
  function chart(src) {
    var d; try { d = JSON.parse(src); } catch (e) { return codeBlock('json', src); }
    var S = d.series || [], X = d.x || [], W = 630, L = 46, R = 616, T = S.length > 1 ? 34 : 14, B = 236, isLine = d.type === 'line';
    var max = Math.max.apply(null, S.map(function (s) { return Math.max.apply(null, s.data); }).concat([0]));
    var step = Math.pow(10, Math.floor(Math.log10(max || 1))); step = max / step < 2 ? step / 5 : max / step < 5 ? step / 2 : step; var top = Math.ceil(max / step) * step;
    var Y = function (v) { return B - v / top * (B - T); }, slot = (R - L) / X.length, h = '', hit = '';
    var cx = function (i) { return (L + slot * (i + .5)).toFixed(1); };
    var COL = ['var(--accent)', 'color-mix(in srgb,var(--ink) 38%,transparent)', 'color-mix(in srgb,var(--accent) 45%,transparent)'];
    for (var t = 0; t <= top + 1e-9; t += step) h += '<path d="M' + L + ' ' + Y(t).toFixed(1) + 'H' + R + '" stroke="var(--line)"/><text x="' + (L - 8) + '" y="' + (Y(t) + 4).toFixed(1) + '" font-size="11" fill="var(--muted)" text-anchor="end">' + (+t.toFixed(4)) + '</text>';
    X.forEach(function (x, i) {
      /* 悬停指示：柱状图是整列的浅色底，折线图是一条竖向参考线；最上层再盖一块透明的感应区 */
      h += isLine ? '<path class="md-guide" data-i="' + i + '" d="M' + cx(i) + ' ' + T + 'V' + B + '" stroke="var(--faint)" stroke-dasharray="3 3"/>'
        : '<rect class="md-band" data-i="' + i + '" x="' + (L + slot * i + 3).toFixed(1) + '" y="' + T + '" width="' + (slot - 6).toFixed(1) + '" height="' + (B - T) + '" rx="4" fill="var(--hover)"/>';
      h += '<text x="' + cx(i) + '" y="' + (B + 17) + '" font-size="11" fill="var(--muted)" text-anchor="middle">' + esc(x) + '</text>';
      hit += '<rect class="md-hit" data-i="' + i + '" x="' + (L + slot * i).toFixed(1) + '" y="' + T + '" width="' + slot.toFixed(1) + '" height="' + (B - T + 22) + '" fill="transparent"/>';
    });
    S.forEach(function (s, k) {
      if (isLine) {
        h += '<path d="M' + s.data.map(function (v, i) { return cx(i) + ' ' + Y(v).toFixed(1); }).join('L') + '" stroke="' + COL[k % 3] + '" stroke-width="2" fill="none"/>';
        s.data.forEach(function (v, i) { h += '<circle class="md-m md-pt" data-i="' + i + '" cx="' + cx(i) + '" cy="' + Y(v).toFixed(1) + '" r="3" fill="var(--bg)" stroke="' + COL[k % 3] + '" stroke-width="1.6"/>'; });
      } else {
        var bw = Math.min(34, slot * .7 / S.length);
        s.data.forEach(function (v, i) { var x = L + slot * (i + .5) - bw * S.length / 2 + bw * k; h += '<rect class="md-m" data-i="' + i + '" x="' + (x + 1).toFixed(1) + '" y="' + Y(v).toFixed(1) + '" width="' + (bw - 2).toFixed(1) + '" height="' + (B - Y(v)).toFixed(1) + '" rx="2" fill="' + COL[k % 3] + '"/>'; });
      }
    });
    if (S.length > 1) { var lx = L; S.forEach(function (s, k) { h += '<rect x="' + lx + '" y="6" width="10" height="10" rx="2" fill="' + COL[k % 3] + '"/><text x="' + (lx + 15) + '" y="15" font-size="11.5" fill="var(--muted)">' + esc(s.name) + '</text>'; lx += 26 + String(s.name).length * 12; }); }
    if (d.unit) h += '<text x="' + R + '" y="' + (S.length > 1 ? 15 : 10) + '" font-size="11" fill="var(--faint)" text-anchor="end">单位：' + esc(d.unit) + '</text>';
    var tip = { x: X, u: d.unit || '', s: S.map(function (s, k) { return { n: s.name, c: COL[k % 3], d: s.data }; }) };
    return '<figure class="fg md-chart' + (isLine ? ' is-line' : '') + '" data-chart="' + esc(JSON.stringify(tip)) + '"><svg class="fig" viewBox="0 0 ' + W + ' ' + (B + 26) + '" role="img" aria-label="' + esc(d.title || '图表') + '">' + h + hit + '</svg>' + caption(d.title) + '</figure>';
  }
  function caption(t) { if (!t) return ''; var m = String(t).match(/^((?:图|表)\s*\d+)\s*(.*)$/); return '<figcaption>' + (m ? '<b>' + esc(m[1]) + '</b>' + esc(m[2]) : esc(t)) + '</figcaption>'; }

  /* ---------- 列表（支持嵌套与任务项） ---------- */
  var ITEM = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;
  function list(lines, ctx) {
    var base = lines[0].match(ITEM), ind = base[1].length, ordered = /\d/.test(base[2]), items = [], task = false;
    lines.forEach(function (l) {
      var m = l.match(ITEM);
      if (m && m[1].length <= ind + 1) items.push({ text: m[3], sub: [] }); else if (items.length) items[items.length - 1].sub.push(l);
    });
    var body = items.map(function (it) {
      var tk = it.text.match(/^\[( |x|X)\]\s+(.*)$/), sub = it.sub.filter(function (l) { return l.trim(); }), inner = '';
      if (sub.length) inner = ITEM.test(sub[0]) ? list(sub, ctx) : ' ' + inline(joinLines(sub.map(function (l) { return l.trim(); })), ctx);
      if (tk) { task = true; return '<li class="md-task' + (tk[1] !== ' ' ? ' is-done' : '') + '"><span class="md-box" role="checkbox" aria-checked="' + (tk[1] !== ' ') + '"></span><span>' + inline(tk[2], ctx) + '</span>' + inner + '</li>'; }
      return '<li>' + inline(it.text, ctx) + inner + '</li>';
    }).join('');
    var start = ordered ? parseInt(base[2], 10) : 1;
    return '<' + (ordered ? 'ol' : 'ul') + (task ? ' class="md-tasks"' : '') + (ordered && start > 1 ? ' start="' + start + '"' : '') + '>' + body + '</' + (ordered ? 'ol' : 'ul') + '>';
  }

  /* ---------- 表格（三线表；对齐来自分隔行的冒号） ---------- */
  var SEP = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)+\|?\s*$/;
  function cells(l) { return l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(function (c) { return c.trim(); }); }
  function table(rows, ctx, note, cap) {
    var al = cells(rows[1]).map(function (c) { return /^:-+:$/.test(c) ? 'c' : /-+:$/.test(c) ? 'r' : ''; });
    function tr(l, tag) { return '<tr>' + cells(l).map(function (c, i) { return '<' + tag + (al[i] ? ' class="' + al[i] + '"' : '') + '>' + inline(c, ctx) + '</' + tag + '>'; }).join('') + '</tr>'; }
    var t = '<div class="tb3-s"><table class="tb3"><thead>' + tr(rows[0], 'th') + '</thead><tbody>' + rows.slice(2).map(function (l) { return tr(l, 'td'); }).join('') + '</tbody></table></div>'
      + (note ? '<p class="tnote">' + inline(note, ctx) + '</p>' : '');
    return cap ? '<figure class="tbf md-tbf">' + caption(cap) + t + '</figure>' : t;
  }

  /* ---------- 块级 ---------- */
  var CALL = { NOTE: ['说明', 'is-note'], TIP: ['建议', 'is-tip'], WARNING: ['需要留意', 'is-warn'], CAUTION: ['风险', 'is-risk'] };
  function blocks(src, ctx) {
    var L = src.replace(/\r\n?/g, '\n').split('\n'), out = [], i = 0, m;
    function startsBlock(l) { return /^(#{1,4}\s|>|```|~~~|\$\$|!\[)/.test(l) || /^(\s*)([-*+]|\d+[.)])\s+/.test(l) || /^(-{3,}|\*{3,}|_{3,})\s*$/.test(l); }
    while (i < L.length) {
      var l = L[i];
      if (!l.trim()) { i++; continue; }
      if ((m = l.match(/^(```|~~~)\s*([\w-]*)\s*$/))) {                         // 代码块 / 图表
        var buf = []; i++; while (i < L.length && L[i].trim() !== m[1]) buf.push(L[i++]); i++;
        var source = buf.join('\n');
        out.push(m[2] === 'chart' ? chart(source) : m[2].toLowerCase() === 'sequence' ? sequenceBlock(source) : codeBlock(m[2], source)); continue;
      }
      if (/^\$\$/.test(l)) {                                                    // 公式块
        var eq = [l.replace(/^\$\$/, '')]; if (!/\$\$\s*$/.test(eq[0]) || eq[0].trim() === '') { i++; while (i < L.length && !/\$\$\s*$/.test(L[i])) eq.push(L[i++]); if (i < L.length) eq.push(L[i]); }
        i++; out.push('<p class="eq">' + scripts(esc(eq.join(' ').replace(/\$\$\s*$/, '').trim())) + '</p>'); continue;
      }
      if ((m = l.match(/^(#{1,4})\s+(.*?)\s*#*$/))) { out.push('<h' + m[1].length + '>' + inline(m[2], ctx) + '</h' + m[1].length + '>'); i++; continue; }
      if (/^(-{3,}|\*{3,}|_{3,})\s*$/.test(l)) { out.push('<hr>'); i++; continue; }
      var IMG = /!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/g, imgs = l.match(IMG);
      if (imgs && imgs.length > 1 && !l.replace(IMG, '').trim()) {
        out.push('<div class="embed-row">' + imgs.map(function (x) { var k = x.match(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)/); return '<figure class="fg md-fig"><img src="' + esc(k[2]) + '" alt="' + esc(k[1]) + '" loading="lazy">' + caption(k[3] || k[1]) + '</figure>'; }).join('') + '</div>'); i++; continue;
      }
      if ((m = l.match(/^!\[([^\]]*)\]\(([^)\s]+)(?:\s+"([^"]*)")?\)\s*$/))) {  // 独占一行的图片 → 带图注的图
        out.push('<figure class="fg md-fig"><img src="' + esc(m[2]) + '" alt="' + esc(m[1]) + '" loading="lazy">' + caption(m[3] || m[1]) + '</figure>'); i++; continue;
      }
      var cap = '';
      if (/^表\s*\d+/.test(l) && i + 2 < L.length && /\|/.test(L[i + 1]) && SEP.test(L[i + 2])) { cap = l.trim(); l = L[++i]; }
      if (/\|/.test(l) && i + 1 < L.length && SEP.test(L[i + 1])) {             // 表格
        var rows = []; while (i < L.length && /\|/.test(L[i]) && L[i].trim()) rows.push(L[i++]);
        var note = ''; if (i < L.length && /^注[：:]/.test(L[i].trim())) note = L[i++].trim();
        out.push(table(rows, ctx, note, cap)); continue;
      }
      if (/^>/.test(l)) {                                                       // 引用块 / 提示块
        var q = []; while (i < L.length && /^>/.test(L[i])) q.push(L[i++].replace(/^>\s?/, ''));
        var c = q[0].match(/^\[!(NOTE|TIP|WARNING|CAUTION|SUMMARY)\]\s*(.*)$/);
        if (c && c[1] === 'SUMMARY') { out.push('<div class="ans-lead"><h3>' + inline(c[2] || '主要结论', ctx) + '</h3>' + blocks(q.slice(1).join('\n'), ctx) + '</div>'); continue; }
        if (c) { out.push('<div class="callout ' + CALL[c[1]][1] + '"><b>' + esc(c[2] || CALL[c[1]][0]) + '</b>' + blocks(q.slice(1).join('\n'), ctx) + '</div>'); continue; }
        var foot = ''; if (/^(——|--)\s*/.test(q[q.length - 1])) foot = '<footer>' + inline(q.pop(), ctx) + '</footer>';
        out.push('<blockquote>' + blocks(q.join('\n'), ctx) + foot + '</blockquote>'); continue;
      }
      if (ITEM.test(l)) {                                                       // 列表
        var ls = []; while (i < L.length && (ITEM.test(L[i]) || (/^\s+\S/.test(L[i]) && ls.length) || (!L[i].trim() && i + 1 < L.length && /^\s+\S/.test(L[i + 1])))) ls.push(L[i++]);
        out.push(list(ls, ctx)); continue;
      }
      var p = []; while (i < L.length && L[i].trim() && !(p.length && startsBlock(L[i])) && !(/\|/.test(L[i]) && i + 1 < L.length && SEP.test(L[i + 1]))) p.push(L[i++].trim());
      out.push('<p>' + inline(joinLines(p), ctx) + '</p>');
    }
    return out.join('');
  }

  function render(src) {
    var ctx = { fns: {}, fnOrder: [] };
    src = String(src || '').replace(/^\[\^([^\]]+)\]:\s+(.*)$/gm, function (m, id, text) { ctx.fns[id] = text; return ''; });   // 脚注定义
    var html = blocks(src, ctx);
    if (ctx.fnOrder.length) html += '<ol class="md-fns">' + ctx.fnOrder.map(function (id, n) { return '<li tabindex="-1" data-n="[' + (n + 1) + ']" id="fn-' + esc(id) + '">' + inline(ctx.fns[id] || '', { fns: {}, fnOrder: [] }) + '</li>'; }).join('') + '</ol>';
    return html;
  }

  /* 图表悬停：高亮当前类目、其余变淡，并在指针旁显示数值卡片（样式与三维曲面图的提示一致） */
  var tipEl, tipFig;
  function chartOff() { if (!tipFig) return; tipFig.classList.remove('is-hov'); [].forEach.call(tipFig.querySelectorAll('.on'), function (n) { n.classList.remove('on'); }); if (tipEl) tipEl.hidden = true; tipFig = null; }
  document.addEventListener('pointermove', function (e) {
    var hit = e.target.closest && e.target.closest('.md-hit'); if (!hit) { chartOff(); return; }
    var fig = hit.closest('.md-chart'), i = hit.getAttribute('data-i'), d;
    if (tipFig !== fig || fig.getAttribute('data-on') !== i) {
      chartOff(); tipFig = fig; fig.setAttribute('data-on', i); fig.classList.add('is-hov');
      [].forEach.call(fig.querySelectorAll('[data-i="' + i + '"]'), function (n) { n.classList.add('on'); });
      try { d = JSON.parse(fig.getAttribute('data-chart')); } catch (er) { return; }
      if (!tipEl) { tipEl = document.createElement('div'); tipEl.className = 'md-tip'; }
      (fig.closest('.chat') || document.body).appendChild(tipEl);
      tipEl.innerHTML = '<b>' + esc(d.x[i]) + '</b>' + d.s.map(function (s) { return '<span><i style="background:' + s.c + '"></i>' + esc(s.n) + '<em>' + s.d[i] + (d.u ? ' ' + esc(d.u) : '') + '</em></span>'; }).join('');
      tipEl.hidden = false;
    }
    var w = tipEl.offsetWidth, hgt = tipEl.offsetHeight, x = e.clientX + 14, y = e.clientY + 14;
    if (x + w > innerWidth - 8) x = e.clientX - w - 14; if (y + hgt > innerHeight - 8) y = e.clientY - hgt - 14;
    tipEl.style.left = Math.max(8, x) + 'px'; tipEl.style.top = Math.max(8, y) + 'px';
  });
  document.addEventListener('pointerleave', chartOff); window.addEventListener('scroll', chartOff, true);

  /* 跳转到本篇文档的脚注，或复制代码块 */
  var copyTimers = new WeakMap();
  document.addEventListener('click', async function (e) {
    var ref = e.target.closest && e.target.closest('.md-fn[data-fn]');
    if (ref) {
      var note = ref.closest('.ans')?.querySelector('.md-fns #' + CSS.escape('fn-' + ref.dataset.fn));
      if (note) { note.focus({ preventScroll: true }); note.scrollIntoView({ block: 'nearest' }); }
      return;
    }
    var b = e.target.closest && e.target.closest('[data-md-copy]'); if (!b) return;
    var pre = b.closest('.cb-code').querySelector('pre'), status = b.querySelector('.md-copy-status');
    var copied = false;
    try { await navigator.clipboard.writeText(pre.textContent); copied = true; } catch (ignore) {}
    clearTimeout(copyTimers.get(b));
    b.classList.toggle('done', copied);
    if (status) b.title = status.textContent = copied ? '已复制' : '复制失败';
    copyTimers.set(b, setTimeout(function () {
      b.classList.remove('done');
      if (status) { status.textContent = ''; b.title = b.getAttribute('aria-label'); }
      copyTimers.delete(b);
    }, 1400));
  });

  g.MD = { render: render, highlightCode: highlightCode };
})(window);
