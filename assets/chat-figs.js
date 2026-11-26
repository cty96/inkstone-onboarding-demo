/* chat-figs.js — 对话页的专业图表（内联 SVG）
   按研究问题选图：文献筛选 → PRISMA；长期趋势 → 时间序列；季节变化 → 年×月热力图；空间差异 → 格点图；两变量关系 → 回归散点；已发表结果对比 → 森林图。
   颜色只用主题变量，单一色相加灰阶；强调项同时有文字标注；数据点带 <title>，悬停可读数。 */
(function (g) {
  'use strict';
  var INK = 'var(--ink)', MUTED = 'var(--muted)', FAINT = 'var(--faint)', LINE = 'var(--line)', ACC = 'var(--accent)', BG = 'var(--bg)';
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function svg(w, h, label, body) { return '<svg class="fig" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(label) + '">' + body + '</svg>'; }
  function text(x, y, t, o) { o = o || {}; return '<text x="' + x + '" y="' + y + '" font-size="' + (o.size || 12) + '" fill="' + (o.fill || MUTED) + '" text-anchor="' + (o.anchor || 'start') + '"' + (o.weight ? ' font-weight="' + o.weight + '"' : '') + '>' + esc(t) + '</text>'; }
  function line(x1, y1, x2, y2, c, w, dash) { return '<path d="M' + x1 + ' ' + y1 + 'L' + x2 + ' ' + y2 + '" stroke="' + (c || LINE) + '" stroke-width="' + (w || 1) + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + ' fill="none"/>'; }
  function ylabel(x, y, t) { return '<text x="' + x + '" y="' + y + '" font-size="12" fill="' + MUTED + '" text-anchor="middle" transform="rotate(-90 ' + x + ' ' + y + ')">' + esc(t) + '</text>'; }

  function prisma(d) {
    var box = function (x, y, w, h, lines, strong) {
      return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="6" fill="' + (strong ? 'color-mix(in srgb,var(--accent) 12%,var(--bg))' : BG) + '" stroke="' + (strong ? ACC : LINE) + '"/>'
        + lines.map(function (l, i) { return text(x + w / 2, y + h / 2 + 5 + (i - (lines.length - 1) / 2) * 17, l, { anchor: 'middle', fill: i === 0 ? INK : MUTED, size: i === 0 ? 13 : 12 }); }).join('');
    };
    var down = function (x, a, b) { return line(x, a, x, b, FAINT, 1.2) + '<path d="M' + (x - 4) + ' ' + (b - 5) + 'L' + x + ' ' + b + 'L' + (x + 4) + ' ' + (b - 5) + '" stroke="' + FAINT + '" stroke-width="1.2" fill="none"/>'; };
    var side = function (a, y, b) { return line(a, y, b, y, FAINT, 1.2) + '<path d="M' + (b - 5) + ' ' + (y - 4) + 'L' + b + ' ' + y + 'L' + (b - 5) + ' ' + (y + 4) + '" stroke="' + FAINT + '" stroke-width="1.2" fill="none"/>'; };
    return svg(640, 406, 'PRISMA 文献筛选流程：检索 ' + d.found + ' 条，纳入 ' + d.included + ' 篇',
      box(30, 10, 330, 60, ['数据库检索 ' + d.found + ' 条', d.src]) + down(195, 70, 102) + box(30, 102, 330, 46, ['去重后 ' + d.unique + ' 条'])
      + side(360, 125, 420) + box(420, 102, 200, 46, ['去除重复 ' + d.dup + ' 条'])
      + down(195, 148, 180) + box(30, 180, 330, 46, ['标题和摘要筛选 ' + d.unique + ' 条']) + side(360, 203, 420) + box(420, 180, 200, 46, ['排除 ' + d.ex1 + ' 条'])
      + down(195, 226, 258) + box(30, 258, 330, 46, ['全文评估 ' + d.full + ' 篇']) + side(360, 281, 420) + box(420, 250, 200, 62, ['排除 ' + d.ex2 + ' 篇', d.ex2why])
      + down(195, 304, 336) + box(30, 336, 330, 60, ['纳入 ' + d.included + ' 篇', '其中 ' + d.quant + ' 项进入结果对比'], true));
  }

  /* 时间序列：逐年折线、趋势线；不用双轴 */
  function series(d) {
    var L = 52, R = 610, T = 14, B = 270, n = d.pts.length, y0 = d.pts[0][0], y1 = d.pts[n - 1][0], top = d.yMax, h = '';
    var X = function (v) { return L + (v - y0) / (y1 - y0) * (R - L); }, Y = function (v) { return B - v / top * (B - T); };
    for (var t = 0; t <= top; t += d.yStep) h += line(L, Y(t), R, Y(t), LINE) + text(L - 8, Y(t) + 4, t, { anchor: 'end', size: 11 });
    for (var yr = 1990; yr <= y1; yr += 5) h += text(X(yr), B + 18, yr, { anchor: 'middle', size: 11 });
    h += '<path d="M' + d.pts.map(function (p) { return X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1); }).join('L') + '" stroke="' + ACC + '" stroke-width="2" fill="none"/>';
    h += line(X(y0).toFixed(1), Y(d.fit(y0)).toFixed(1), X(y1).toFixed(1), Y(d.fit(y1)).toFixed(1), INK, 1.2, '5 4');
    d.pts.forEach(function (p) { h += '<circle cx="' + X(p[0]).toFixed(1) + '" cy="' + Y(p[1]).toFixed(1) + '" r="6" fill="transparent"><title>' + p[0] + ' 年：' + p[1] + ' 天</title></circle>'; });
    h += text(X(y1) - 4, Y(d.fit(y1)) - 34, d.label, { anchor: 'end', fill: INK, size: 12 }) + ylabel(14, (T + B) / 2, '年海洋热浪日数（天）');
    return svg(630, B + 28, '年海洋热浪日数时间序列，' + d.label, h);
  }

  /* 年×月热力图：单色深浅表示当月热浪日数 */
  function hov(d) {
    var L = 44, T = 10, cw = 15.4, ch = 19, M = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12'], h = '', B = T + 12 * ch;
    d.grid.forEach(function (col, yi) {
      col.forEach(function (v, mi) { h += '<rect x="' + (L + yi * cw).toFixed(1) + '" y="' + (T + mi * ch) + '" width="' + (cw - 1).toFixed(1) + '" height="' + (ch - 1) + '" fill="var(--accent)" fill-opacity="' + Math.min(1, v / d.max * .95 + .04).toFixed(2) + '"><title>' + d.years[yi] + ' 年 ' + (mi + 1) + ' 月：' + v + ' 天</title></rect>'; });
      if (d.years[yi] % 5 === 0) h += text(L + yi * cw + cw / 2, B + 16, d.years[yi], { anchor: 'middle', size: 11 });
    });
    M.forEach(function (m, i) { h += text(L - 8, T + i * ch + 14, m, { anchor: 'end', size: 11 }); });
    h += ylabel(12, (T + B) / 2, '月份');
    return svg(L + d.grid.length * cw + 10, B + 26, '年与月份的海洋热浪日数热力图，颜色越深日数越多', h);
  }

  /* 格点图：南海趋势的空间分布，陆地和缺测留白 */
  function grid(d) {
    var L = 50, T = 10, c = 26, h = '', nx = d.lon.length, ny = d.lat.length;
    d.val.forEach(function (row, j) { row.forEach(function (v, i) {
      if (v === null) { h += '<rect x="' + (L + i * c) + '" y="' + (T + j * c) + '" width="' + (c - 1) + '" height="' + (c - 1) + '" fill="var(--soft)"><title>陆地或缺测</title></rect>'; return; }
      h += '<rect x="' + (L + i * c) + '" y="' + (T + j * c) + '" width="' + (c - 1) + '" height="' + (c - 1) + '" fill="var(--accent)" fill-opacity="' + Math.min(1, v / d.max).toFixed(2) + '"><title>' + d.lon[i] + '°E, ' + d.lat[j] + '°N：' + v.toFixed(1) + ' 天/十年</title></rect>';
    }); });
    d.lon.forEach(function (x, i) { if (i % 2 === 0) h += text(L + i * c + c / 2, T + ny * c + 15, x + '°E', { anchor: 'middle', size: 11 }); });
    d.lat.forEach(function (y, j) { if (j % 2 === 0) h += text(L - 6, T + j * c + 17, y + '°N', { anchor: 'end', size: 11 }); });
    var lx = L + nx * c + 22, lh = ny * c - 30;
    for (var k = 0; k < 8; k++) h += '<rect x="' + lx + '" y="' + (T + 18 + k * lh / 8).toFixed(1) + '" width="14" height="' + (lh / 8 + .5).toFixed(1) + '" fill="var(--accent)" fill-opacity="' + (1 - k / 8).toFixed(2) + '"/>';
    h += text(lx, T + 10, '天/十年', { size: 11 }) + text(lx + 20, T + 30, d.max.toFixed(0), { size: 11 }) + text(lx + 20, T + 18 + lh, '0', { size: 11 });
    return svg(lx + 58, T + ny * c + 24, '南海海洋热浪日数趋势的空间分布，灰色为陆地或缺测', h);
  }

  /* 回归散点：去趋势后的年热浪日数与气候指数的关系 */
  function scatter(d) {
    var L = 52, R = 610, T = 14, B = 290, h = '', X = function (v) { return L + (v - d.xa) / (d.xb - d.xa) * (R - L); }, Y = function (v) { return B - (v - d.ya) / (d.yb - d.ya) * (B - T); }, t;
    for (t = d.xa; t <= d.xb + 1e-6; t += d.xs) h += line(X(t), B, X(t), B + 4, FAINT) + text(X(t).toFixed(1), B + 18, +t.toFixed(1), { anchor: 'middle', size: 11 });
    for (t = d.ya; t <= d.yb + 1e-6; t += d.ys) h += line(L, Y(t), R, Y(t), LINE) + text(L - 8, Y(t) + 4, t, { anchor: 'end', size: 11 });
    h += line(X(d.xa).toFixed(1), Y(d.fit(d.xa)).toFixed(1), X(d.xb).toFixed(1), Y(d.fit(d.xb)).toFixed(1), INK, 1.2, '5 4');
    d.pts.forEach(function (p) { h += '<circle cx="' + X(p[0]).toFixed(1) + '" cy="' + Y(p[1]).toFixed(1) + '" r="4.5" fill="' + ACC + '" fill-opacity=".72" stroke="' + BG + '"><title>' + p[2] + ' 年：指数 ' + p[0] + '，距平 ' + p[1] + ' 天</title></circle>'; });
    h += text(R, T + 14, d.label, { anchor: 'end', fill: INK }) + text((L + R) / 2, B + 38, d.xLabel, { anchor: 'middle' }) + ylabel(14, (T + B) / 2, d.yLabel);
    return svg(630, B + 46, d.label, h);
  }

  /* 森林图：方块大小表示权重，菱形为合并估计 */
  function forest(d) {
    var L = 170, R = 450, T = 34, rowH = 25, h = '', n = d.rows.length, B = T + (n + 1) * rowH + 8, X = function (v) { return L + (v - d.xMin) / (d.xMax - d.xMin) * (R - L); };
    h += text(10, 18, '研究', { fill: INK, weight: 600 }) + text((L + R) / 2, 18, d.head, { fill: INK, weight: 600, anchor: 'middle' }) + text(560, 18, '95% CI', { fill: INK, weight: 600, anchor: 'end' }) + text(625, 18, '权重', { fill: INK, weight: 600, anchor: 'end' }) + line(0, T - 8, 630, T - 8, INK, 1);
    d.ticks.forEach(function (t) { h += line(X(t), T - 8, X(t), B, LINE) + text(X(t), B + 16, t, { anchor: 'middle', size: 11 }); });
    h += line(X(d.pooled), T - 8, X(d.pooled), B, ACC, 1, '3 3');
    d.rows.forEach(function (r, i) {
      var y = T + i * rowH + 8, s = 3 + Math.sqrt(r.w) * 1.5;
      h += text(10, y + 4, r.name, { fill: INK }) + line(X(r.lo), y, X(r.hi), y, MUTED, 1.2) + '<rect x="' + (X(r.est) - s / 2).toFixed(1) + '" y="' + (y - s / 2).toFixed(1) + '" width="' + s.toFixed(1) + '" height="' + s.toFixed(1) + '" fill="' + INK + '"><title>' + esc(r.name + '：' + r.est + '（' + r.lo + '–' + r.hi + '），权重 ' + r.w + '%') + '</title></rect>'
        + text(560, y + 4, r.est.toFixed(1) + ' [' + r.lo.toFixed(1) + ', ' + r.hi.toFixed(1) + ']', { anchor: 'end', size: 11.5 }) + text(625, y + 4, r.w.toFixed(1) + '%', { anchor: 'end', size: 11.5 });
    });
    var yp = T + n * rowH + 10;
    h += line(0, yp - 12, 630, yp - 12, LINE) + text(10, yp + 4, '合并（随机效应）', { fill: INK, weight: 600 }) + '<path d="M' + X(d.lo).toFixed(1) + ' ' + yp + 'L' + X(d.pooled).toFixed(1) + ' ' + (yp - 7) + 'L' + X(d.hi).toFixed(1) + ' ' + yp + 'L' + X(d.pooled).toFixed(1) + ' ' + (yp + 7) + 'Z" fill="' + ACC + '"><title>合并 ' + d.pooled.toFixed(1) + '（' + d.lo.toFixed(1) + '–' + d.hi.toFixed(1) + '）</title></path>'
      + text(560, yp + 4, d.pooled.toFixed(1) + ' [' + d.lo.toFixed(1) + ', ' + d.hi.toFixed(1) + ']', { anchor: 'end', size: 11.5, fill: INK, weight: 600 }) + text(625, yp + 4, '100%', { anchor: 'end', size: 11.5, fill: INK });
    h += line(0, B + 24, 630, B + 24, INK, 1) + text(10, B + 42, '异质性：I² = ' + d.i2.toFixed(0) + '%，Q = ' + d.q.toFixed(2) + '（df = ' + (n - 1) + '）', { size: 11.5 });
    return svg(640, B + 52, '森林图：' + n + ' 项研究，合并估计 ' + d.pooled.toFixed(1), h);
  }

  function seeded(seed) { var x = seed; return function () { x = (x * 1664525 + 1013904223) % 4294967296; return x / 4294967296; }; }
  g.CHAT_FIGS = { prisma: prisma, series: series, hov: hov, grid: grid, scatter: scatter, forest: forest, seeded: seeded };
})(window);
