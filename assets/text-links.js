/* URL 只转换显示形式，草稿、发送和复制始终保留原文；不自动访问链接。 */
(function (g) {
  'use strict';
  var esc = g.MARKET.esc;
  function parts(value) {
    var text = String(value == null ? '' : value), out = [], from = 0;
    var pattern = /\b(?:https?:\/\/|www\.)[^\s<>"'`，。！？；：、（）【】「」『』《》]+/gi, match;
    while ((match = pattern.exec(text))) {
      var label = match[0].replace(/[.,!?;:]+$/, '');
      [['(', ')'], ['[', ']'], ['{', '}']].forEach(function (pair) {
        while (label.endsWith(pair[1]) && label.split(pair[1]).length > label.split(pair[0]).length) label = label.slice(0, -1);
      });
      var href;
      try { var url = new URL(/^www\./i.test(label) ? 'https://' + label : label); if (!/^https?:$/.test(url.protocol) || !url.hostname) continue; href = url.href; } catch (e) { continue; }
      if (match.index > from) out.push({ text: text.slice(from, match.index) });
      out.push({ text: label, href: href }); from = match.index + label.length;
    }
    if (from < text.length) out.push({ text: text.slice(from) });
    return out;
  }
  function html(value, options) {
    var opts = options || {};
    return parts(value).map(function (part) {
      if (!part.href) return opts.mirror ? '<span aria-hidden="true">' + esc(part.text) + '</span>' : esc(part.text);
      return '<a class="auto-url" href="' + esc(part.href) + '" target="_blank" rel="noopener noreferrer" title="' + esc(opts.title || '在新标签页打开链接') + '" aria-label="在新标签页打开 ' + esc(part.text) + '">' + esc(part.text) + '</a>';
    }).join('');
  }
  g.TEXT_LINKS = { parts: parts, html: html };
})(window);
