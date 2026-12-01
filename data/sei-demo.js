/* SEI 调研演示：公开论文为依据，执行、检索和评审事件均为原型回放。 */
(function (g) {
  'use strict';

  var papers = [
    { id: 'R101', au: 'Peled E', y: 1979, j: 'Journal of The Electrochemical Society', v: '126(12)', p: '2047–2051', doi: '10.1149/1.2128859', title: 'The Electrochemical Behavior of Alkali and Alkaline Earth Metals in Nonaqueous Battery Systems—The Solid Electrolyte Interphase Model', system: '非水电解液／活泼金属', evidence: '提出 SEI 模型，将表面反应形成的膜纳入电极界面描述。', limit: '概念模型，不能给出所有电极体系的膜组成。', lane: '领域基础' },
    { id: 'R102', au: 'Xu K', y: 2004, j: 'Chemical Reviews', v: '104(10)', p: '4303–4418', doi: '10.1021/cr030203g', title: 'Nonaqueous Liquid Electrolytes for Lithium-Based Rechargeable Batteries', system: '锂电池非水电解液', evidence: '综述盐、溶剂、界面反应与电池性能的关系。', limit: '适合学习术语和历史，不覆盖近期原位测量。', lane: '领域基础' },
    { id: 'R103', au: 'Li Y, Li Y, Pei A, et al.', y: 2017, j: 'Science', v: '358(6362)', p: '506–510', doi: '10.1126/science.aam6014', title: 'Atomic structure of sensitive battery materials and interfaces revealed by cryo-electron microscopy', system: '液态体系／金属锂', evidence: '低温电镜观察高反应性锂及其界面，显示纳米尺度结构差异。', limit: '显微快照受取样位置和制样条件影响。', lane: '结构与动态表征' },
    { id: 'R104', au: 'Zhang Z, Li Y, Wang C, et al.', y: 2022, j: 'Science', v: '375(6576)', p: '66–70', doi: '10.1126/science.abi8703', title: 'Capturing the swelling of solid-electrolyte interphase in lithium metal batteries', system: '液态体系／金属锂', evidence: '保留液态环境的冷冻观察揭示了 SEI 的溶胀。', limit: '观察结果受电解液与取样条件约束。', lane: '结构与动态表征' },
    { id: 'R105', au: 'Sayavong P, Zhang W, Oyakhire S T, et al.', y: 2023, j: 'Journal of the American Chemical Society', v: '145', p: '12342–12350', doi: '10.1021/jacs.3c03195', title: 'Dissolution of the Solid Electrolyte Interphase and Its Effects on Lithium Metal Anode Cyclability', system: '液态体系／金属锂', evidence: '在所比较的电解液中，SEI 溶解、钝化与循环性能相关。', limit: '无法据此确定不同电池体系共同的首要失效机制。', lane: '输运与失效' },
    { id: 'R106', au: 'Li A M, Wang Z, Lee T, et al.', y: 2024, j: 'Nature Energy', v: '9(12)', p: '1551–1560', doi: '10.1038/s41560-024-01619-2', title: 'Asymmetric electrolyte design for high-energy lithium-ion batteries with micro-sized alloying anodes', system: '液态体系／微米合金负极', evidence: '通过不对称电解液设计调控两极界面，在所测电池中改善循环。', limit: '结论对应论文的合金负极和电池条件。', lane: '配方与界面设计' },
    { id: 'R107', au: 'Tao L, Zhang H, Shah S R, et al.', y: 2025, j: 'Proceedings of the National Academy of Sciences', v: '122(13)', p: 'e2420398122', doi: '10.1073/pnas.2420398122', title: 'Revealing the roles of the solid–electrolyte interphase in designing stable, fast-charging, low-temperature Li-ion batteries', system: '液态体系／石墨快充', evidence: '在对照体系中，细小分散的 LiF 与较快的界面锂离子输运相联系。', limit: 'LiF 的含量和形态需要一起比较，结论有温度和配方边界。', lane: '输运与失效' },
    { id: 'R108', au: 'Zhao L, Feng M, Wu C, et al.', y: 2025, j: 'Nature Communications', v: '16', p: '4283', doi: '10.1038/s41467-025-59567-8', title: 'Imaging the evolution of lithium-solid electrolyte interface using operando scanning electron microscopy', system: '全固态对照／锂与固体电解质', evidence: '工况扫描电镜观察锂与固体电解质之间的界面演化。', limit: '作为相邻体系对照，压力与接触条件需独立核对。', lane: '结构与动态表征' },
    { id: 'R109', au: 'Zhang H, Tian W, Guo Y, Chen D, Shi F', y: 2026, j: 'ACS Nano', v: '20(4)', p: '3565–3573', doi: '10.1021/acsnano.5c16454', title: 'Solid Electrolyte Interphase and Interface Effect on the Nucleation of Lithium Pitting', system: '液态体系／金属锂剥离', evidence: '比较锂剥离时的点蚀成核，并讨论界面与界面膜的影响。', limit: '点蚀结论涉及去溶剂化和电荷转移等耦合过程。', lane: '输运与失效' }
  ];

  var liF = { id: 'sei-lif', before: 'SEI 中 LiF 含量越高，低温快充越好', after: '低温快充需要同时考察 LiF 的含量、粒径和分布。该对照体系中，细小分散的 LiF 更有利于锂离子输运' };
  var scope = { id: 'sei-scope', before: '全固态电池的界面观察可以直接解释液态体系的 SEI', after: '全固态界面的观察作为独立对照。解释液态体系的 SEI 时，需要核对电解质形态、界面接触和压力等条件' };

  function esc(value) {
    return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function cite(id) { return '<a class="cite" data-ev="' + id + '">' + id + '</a>'; }
  function link(id, label) { return '<a class="xref" data-art="' + id + '">' + label + '</a>'; }
  function embed(id) { return '<div data-embed="' + id + '"></div>'; }
  function rev(finding) { return '<span class="rev" data-rev="' + finding.id + '"><del>' + finding.before + '</del><ins>' + finding.after + '</ins></span>'; }
  function csv(rows) {
    return '\ufeff' + rows.map(function (row) { return row.map(function (s) { return '"' + String(s).replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n') + '\r\n';
  }

  var palette = { ink: 'var(--ink,#1A2332)', muted: 'var(--muted,#3A4556)', faint: 'var(--faint,#657186)', line: 'var(--line,#DDE2E8)', bg: 'var(--bg,#FFF)', soft: 'var(--soft,#F6F6F3)', accent: 'var(--accent,#1554A8)', tint: 'var(--accent-soft,#F4F7FB)' };
  function svg(w, h, label, content) {
    return '<svg xmlns="http://www.w3.org/2000/svg" class="fig" viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-label="' + esc(label) + '" font-family="PingFang SC, Microsoft YaHei, system-ui, sans-serif"><title>' + esc(label) + '</title>' + content + '</svg>';
  }
  function text(x, y, value, size, opts) {
    opts = opts || {};
    return '<text x="' + x + '" y="' + y + '" font-size="' + size + '" style="fill:' + (opts.fill || palette.ink) + '"' + (opts.center || opts.end ? ' text-anchor="' + (opts.center ? 'middle' : 'end') + '"' : '') + (opts.bold ? ' font-weight="650"' : '') + '>' + esc(value) + '</text>';
  }
  function rect(x, y, w, h, fill, stroke, radius) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + (radius || 0) + '" style="fill:' + fill + (stroke ? ';stroke:' + stroke : '') + '"/>';
  }
  function path(d, c, dashed) { return '<path d="' + d + '" style="stroke:' + (c || palette.faint) + '" stroke-width="1.25" fill="none"' + (dashed ? ' stroke-dasharray="4 4"' : '') + '/>'; }
  function dot(x, y, radius) { return '<circle cx="' + x + '" cy="' + y + '" r="' + radius + '" style="fill:' + palette.accent + '"/>'; }
  function circle(x, y, radius, fill, stroke) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + radius + '" style="fill:' + fill + (stroke ? ';stroke:' + stroke + ';stroke-width:1.5' : '') + '"/>';
  }
  function mix(color, amount, base) {
    return 'color-mix(in srgb,' + color + ' ' + amount + '%,' + (base || palette.bg) + ')';
  }
  function transportDiagram() {
    var ink = palette.ink, blue = palette.accent, clay = 'var(--warn,#9B522A)';
    var note = { fill: palette.muted }, heading = { bold: true };
    var film = mix(blue, 13), mineral = mix(blue, 34), lattice = mix(ink, 23);
    function molecule(x, y, angle) {
      return '<ellipse cx="' + x + '" cy="' + y + '" rx="12" ry="5" transform="rotate(' + angle + ' ' + x + ' ' + y + ')" style="fill:' + mix(blue, 12) + ';stroke:' + mix(blue, 38) + '"/>';
    }
    var content = rect(0, 0, 780, 339, palette.bg, null, 10)
      + text(26, 31, '液态电解液', 17, heading)
      + text(331, 31, 'SEI 界面膜', 17, heading)
      + text(502, 31, '石墨负极', 17, heading)
      + path('M27 46H302M331 46H477M502 46H754', palette.line)
      + rect(26, 62, 728, 184, mix(blue, 4), palette.line, 12)
      + '<path d="M472 63H742Q753 63 753 74V234Q753 245 742 245H472Z" style="fill:' + mix(ink, 6) + '"/>'
      + '<path d="M330 63H484V245H325C339 225 321 219 324 196S344 161 332 138S322 112 335 97S319 77 330 63Z" style="fill:' + film + ';stroke:' + mineral + '"/>';
    [86, 113, 140, 167, 194, 221].forEach(function (y) {
      content += path('M484 ' + y + 'H732', lattice);
      [500, 539, 578, 617, 656, 695, 732].forEach(function (x) {
        content += circle(x, y, 2.3, lattice);
      });
    });
    [[350, 89, 7], [395, 91, 5], [440, 85, 11], [378, 115, 9], [460, 121, 6], [414, 136, 9],
      [355, 166, 7], [386, 179, 10], [451, 167, 8], [425, 205, 7], [364, 221, 8], [460, 227, 10]].forEach(function (grain) {
      content += circle(grain[0], grain[1], grain[2], mineral);
    });
    [[65, 104, -23], [121, 213, 54], [254, 90, 27], [279, 196, -30], [82, 187, -25], [234, 212, 22],
      [129, 129, 34], [130, 169, -31], [175, 110, -52], [176, 187, 59]].forEach(function (solvent) {
      content += molecule(solvent[0], solvent[1], solvent[2]);
    });
    content += '<path d="M168 147H292C326 147 339 124 366 129S405 156 429 151S454 128 490 128H659" fill="none" stroke-linecap="round" style="stroke:' + blue + ';stroke-width:2.5"/>'
      + '<path d="M649 122L660 128L649 134Z" style="fill:' + blue + '"/>'
      + circle(153, 147, 18, palette.bg, blue) + text(153, 152, 'Li⁺', 15, { center: true, bold: true, fill: blue })
      + circle(311, 144, 9, palette.bg, blue) + circle(413, 149, 9, palette.bg, blue)
      + circle(586, 128, 11, palette.bg, blue)
      + '<path d="M670 207H467" fill="none" stroke-linecap="round" stroke-dasharray="5 4" style="stroke:' + clay + ';stroke-width:2"/>'
      + path('M475 201L467 207L475 213M456 199V215', clay)
      + circle(686, 207, 13, palette.bg, clay) + text(686, 212, 'e⁻', 15, { fill: clay, center: true })
      + text(153, 233, '溶剂化 Li⁺', 15, { fill: palette.muted, center: true })
      + path('M28 279H62M55 274L63 279L55 284', blue)
      + text(74, 284, 'Li⁺ 去溶剂化、穿膜并嵌入石墨', 16, note)
      + path('M430 279H463M468 272V286', clay, true)
      + text(480, 284, 'SEI 抑制电子向电解液泄漏', 16, note)
      + text(27, 320, '示意剖面 · 膜内颗粒表示组成不均一，位置与尺寸未按比例绘制', 15, note);
    return svg(780, 339, 'SEI 界面剖面：锂离子从电解液去溶剂化、穿膜并嵌入石墨，界面膜抑制电子泄漏', content);
  }

  // Tao 等，2025，图 2E–F 和补充表 S3。阻抗变化用各配方自身的 23 °C 阻抗归一化。
  var graphiteComparison = [
    { label: 'LiPF₆ / 2MeTHF + 2 vol.% FEC', formula: 'LiPF₆ / 2MeTHF', additive: '+ 2 vol.% FEC', ratio: 34, energy: 55 },
    { label: 'LiFSI / 2MeTHF', ratio: 15, energy: 42 },
    { label: 'LiPF₆ / 2MeTHF', ratio: 10, energy: 35 }
  ];
  function graphitePlot(metric, title, label, axisLabel, ticks, unit) {
    var isRatio = metric === 'ratio', blue = palette.accent, note = { fill: palette.muted };
    var base = ticks[0], max = ticks[ticks.length - 1];
    function x(value) { return 248 + (value - base) / (max - base) * 398; }
    var content = rect(0, 0, 780, 330, palette.bg, null, 10)
      + text(27, 31, title, 19, { bold: true })
      + text(753, 31, '石墨半电池 · 1 M 电解液', 15, { fill: palette.muted, end: true })
      + path('M26 48H754', palette.line)
      + text(27, 74, '电解液配方', 15, note)
      + text(753, 74, label, 15, { fill: palette.muted, end: true });
    ticks.forEach(function (v) {
      content += path('M' + x(v) + ' 91V246', palette.line) + text(x(v), 269, v, 15, { center: true, fill: palette.muted });
    });
    graphiteComparison.forEach(function (row, i) {
      var y = 109 + i * 58, value = row[metric];
      content += text(27, y + (row.additive ? -3 : 5), row.formula || row.label, 16, {});
      if (row.additive) content += text(27, y + 17, row.additive, 15, note);
      if (isRatio) {
        content += rect(x(1), y - 5, x(max) - x(1), 10, mix(blue, 9), null, 5)
          + rect(x(1), y - 5, x(value) - x(1), 10, mix(blue, 60), null, 5)
          + circle(x(1), y, 3.5, palette.bg, blue) + dot(x(value), y, 6.5);
      } else {
        content += path('M' + x(base) + ' ' + y + 'H' + x(max), palette.line)
          + circle(x(value), y, 8, palette.bg, blue) + dot(x(value), y, 4.2);
      }
      content += text(753, y + 5, value + unit, 16, { bold: true, fill: blue, end: true });
    });
    content += path('M248 246H646', palette.faint)
      + text(447, 296, axisLabel, 15, { center: true, fill: palette.muted });
    if (isRatio) content += text(447, 319, '空心点为各配方的 23 ℃ 基准（1×）', 15, { center: true, fill: palette.muted });
    else content += text(447, 319, '由温度依赖阻抗作 Arrhenius 拟合', 15, { center: true, fill: palette.muted });
    return svg(780, 330, title + '：' + graphiteComparison.map(function (row) { return row.label + ' ' + row[metric] + unit; }).join('，'), content);
  }
  function timeline() {
    var steps = [
      ['1979', 'SEI 钝化模型', '用界面膜解释钝化', '[1]'],
      ['2004', '电解液与界面综述', '梳理盐、溶剂与反应', '[2]'],
      ['2017', '冷冻电镜观察', '观察敏感纳米界面', '[3]'],
      ['2022–2023', '溶胀与溶解', '追踪界面膜演化', '[4, 5]'],
      ['2024–2026', '配方、输运与工况', '在具体工况下验证', '[6–9]']
    ];
    var content = rect(0, 0, 780, 194, palette.bg, null, 10) + path('M80 60H700', palette.line);
    steps.forEach(function (row, index) {
      var x = 80 + index * 155;
      content += text(x, 38, row[0], 19, { center: true, bold: true, fill: palette.accent })
        + dot(x, 60, 4.5) + path('M' + x + ' 65V84', palette.line)
        + rect(x - 71, 84, 142, 94, palette.soft, palette.line, 8)
        + text(x, 113, row[1], 15, { center: true, bold: true }) + text(x, 136, row[2], 13, { center: true, fill: palette.muted })
        + text(x, 159, row[3], 13, { center: true, fill: palette.accent });
    });
    return svg(780, 194, 'SEI 研究脉络，1979 至 2026 年代表性成果', content);
  }
  function knowledgeMap() {
    var branches = [
      { title: '配方与界面设计', detail: '盐、溶剂、添加剂与成膜',
        color: palette.accent, connection: 'M154 239C198 239 166 124 220 124',
        evidence: [['微米合金负极配方', '[6]'], ['石墨低温快充对照', '[7]']],
        question: '配方能跨负极迁移吗？', next: '在目标工况复测效率和阻抗' },
      { title: '结构与动态表征', detail: '界面膜的组成、形貌与演化',
        color: 'var(--sei-structure,#35796F)', connection: 'M158 253H220',
        evidence: [['冷冻电镜观察纳米结构', '[3]'], ['湿态观察界面膜溶胀', '[4]'], ['全固态工况观察（对照）', '[8]']],
        question: '制样会改变观察结果吗？', next: '对照湿态、原位与工况测量' },
      { title: '输运与失效', detail: 'Li⁺ 输运、膜损耗与负极失效',
        color: 'var(--sei-transport,#74608D)', connection: 'M154 267C200 267 170 382 220 382',
        evidence: [['膜溶解与循环表现', '[5]'], ['LiF 分布与低温输运', '[7]'], ['锂剥离时的点蚀成核', '[9]']],
        question: '哪类过程限制性能？', next: '同步追踪阻抗与形貌变化' }
    ];
    var blue = palette.accent, line = palette.line, note = { fill: palette.muted };
    var content = rect(0, 0, 780, 560, palette.bg, null, 12)
      + text(26, 40, 'SEI 稳定性研究', 24, { bold: true })
      + text(26, 66, '界面膜如何形成、演化，又在什么条件下限制电池性能？', 15, note)
      + path('M26 86H754', line);
    branches.forEach(function (branch, index) {
      var y = 124 + index * 129;
      var color = mix(branch.color, 77, palette.ink);
      content += path(branch.connection, color)
        + circle(222, y, 6, palette.bg, color) + circle(222, y, 2.4, color)
        + text(245, y + 6, branch.title, 19, { bold: true })
        + text(754, y + 5, branch.detail, 15, { end: true, fill: palette.muted })
        + text(245, y + 33, '文献证据', 14, note)
        + text(516, y + 33, '待验证问题', 14, note)
        + path('M496 ' + (y + 22) + 'v81', line)
        + text(516, y + 59, branch.question, 16, { bold: true })
        + text(516, y + 81, branch.next, 15, note);
      branch.evidence.forEach(function (row, i) {
        var rowY = y + 57 + i * 21;
        content += text(245, rowY, row[0], 15)
          + text(473, rowY, row[1], 15, { end: true, fill: blue });
      });
      content += path('M221 ' + (y + 112) + 'H754', line);
    });
    content += circle(95, 253, 63, palette.tint, mix(blue, 27))
      + path('M69 225L95 213L121 225L95 237ZM69 232L95 244L121 232M69 239L95 251L121 239', blue)
      + text(95, 284, 'SEI', 25, { center: true, bold: true, fill: blue })
      + path('M95 316V339M26 339H164', line)
      + text(26, 364, '领域基础', 16, { bold: true })
      + text(164, 364, '[1, 2]', 15, { end: true, fill: blue });
    ['电解液反应成膜', '抑制电子泄漏', '允许 Li⁺ 输运'].forEach(function (label, index) {
      var y = 393 + index * 23;
      content += circle(29, y - 5, 2.5, palette.faint) + text(41, y, label, 15, note);
    });
    content += text(26, 534, '研究如何衔接', 15, { bold: true })
      + text(221, 534, '提出成膜假设', 15, note)
      + path('M331 528H397L391 523M397 528L391 533', palette.faint)
      + text(412, 534, '识别结构变化', 15, note)
      + path('M522 528H588L582 523M588 528L582 533', palette.faint)
      + text(603, 534, '验证性能影响', 15, note);
    return svg(780, 560, 'SEI 研究知识地图：以界面膜为核心，按配方设计、动态表征、输运与失效三条分支展示文献证据和待验证问题', content);
  }

  function register(demo, tool, table, inlineReferences) {
    var refs = demo.refs, arts = demo.arts;
    var accession = papers.map(function (p) { return [p.y, p.title, p.doi, p.system, p.lane, p.evidence, p.limit]; });
    var evidenceTable = table(['文献', '适用体系', '研究发现', '证据边界'], papers.map(function (p) {
      return [esc(p.au.split(',')[0]) + ' · ' + p.y + cite(p.id), esc(p.system), esc(p.evidence), esc(p.limit)];
    }), '代表性样本按出版年整理。各研究的负极、温度和工况不同，适合定性比对。', 9);
    var comparisonHeader = ['电解液（均为 1 M）', '降温阻抗倍数', '活化能（kJ/mol）'];
    var comparisonRows = graphiteComparison.map(function (row) { return [row.label, row.ratio + '×', row.energy]; });
    var comparisonTable = table(comparisonHeader, comparisonRows, '阻抗倍数以各配方自身的 23 ℃ 阻抗为基线。来源为 Tao 等（2025）图 2E–F 和补充表 S3。');
    var evolution = timeline(), map = knowledgeMap(), transport = transportDiagram();
    var resistance = graphitePlot('ratio', '降温后的 SEI 阻抗变化', '阻抗倍数', '−20 ℃ 阻抗 ÷ 23 ℃ 阻抗（倍）', [0, 10, 20, 30, 40], '×');
    var activation = graphitePlot('energy', 'Li⁺ 穿越 SEI 的拟合活化能', '拟合值', '活化能（kJ/mol）', [30, 40, 50, 60], '');
    var inputName = 'SEI 种子文献.csv', inputId = 'demo-sei-seed-refs';
    demo.inputFiles = Object.assign({}, demo.inputFiles, { [inputId]: { name: inputName, src: 'data/sei/seed-papers.csv', mime: 'text/csv' } });
    papers.forEach(function (p, i) {
      refs[p.id] = { kind: 'paper', au: p.au, title: p.title, j: p.j, y: p.y, v: p.v, p: p.p, doi: p.doi, tp: 'J',
        type: [0, 1].includes(i) ? (i === 0 ? '概念模型' : '综述') : '实证研究',
        url: 'https://doi.org/' + p.doi, tool: i < 5 ? 'sei-sciverse' : 'sei-material-literature', excerpt: p.evidence + ' ' + p.limit };
    });

    var sections = '<h3>1　领域概况</h3><p>固体电解质界面膜（solid electrolyte interphase，SEI）通常由电解液在低电位负极上发生还原反应形成。理想的膜要抑制进一步电子泄漏和副反应，同时允许 Li⁺ 通过。稳定性涉及化学钝化、离子输运和随循环变化的结构完整性。入门可先读 Peled 的界面膜模型及 Xu 的非水电解液综述' + cite('R101') + cite('R102') + '。' + link('seiTransport', '界面输运示意图') + '概括了膜的两项作用。</p>'
      + embed('seiTransport')
      + '<h3>2　发展脉络</h3><p>早期研究从钝化模型和电解液配方出发。2017 年冷冻电镜提供了敏感界面的纳米尺度观察' + cite('R103') + '。2022 年的湿态观察与 2023 年的溶解研究，把问题扩展到膜如何吸收溶剂、损耗和重组' + cite('R104') + cite('R105') + '。近年研究进一步把界面设计和具体应用条件联系起来（' + link('seiTimeline', '研究脉络图') + '）。</p>'
      + embed('seiTimeline')
      + '<h3>3　主要研究方向</h3><ul><li><b>配方与界面设计。</b>改变盐、溶剂或添加剂来调控成膜反应。微米合金负极研究给出了不对称电解液调控两极界面的实例' + cite('R106') + '。</li>'
      + '<li><b>结构与动态表征。</b>结合冷冻、湿态和工况测量，追踪界面从生成到循环中的演变。配方设计提出可检验的结构假设，表征负责找出哪些变化确实发生。</li>'
      + '<li><b>输运与失效。</b>把阻抗、通量或锂形貌与局部结构对应起来。' + rev(liF) + cite('R107') + '。</li></ul>'
      + '<h4>石墨低温快充案例</h4><p>同一项石墨研究比较了三种 1 M 电解液，' + link('seiComparisonTable', '表 1') + '列出两个指标' + cite('R107') + '。' + link('seiResistance', '图 3') + '比较各配方相对自身 23 ℃ 基线的阻抗变化，' + link('seiActivation', '图 4') + '比较由温度依赖阻抗拟合得到的活化能。</p>'
      + embed('seiComparisonTable') + embed('seiResistance') + embed('seiActivation')
      + '<h3>4　2021–2026 年的前沿与挑战</h3><p><b>已有证据。</b>湿态与工况观察拓宽了能直接观察的界面行为。' + rev(scope) + cite('R108') + '。2026 年的点蚀工作进一步比较了锂剥离过程中的界面效应' + cite('R109') + '。</p>'
      + '<p><b>趋势判断。</b>跨尺度联用表征和对照条件标准化值得关注。读论文应同时记录负极类型、温度、电流密度、电解液和压力，优先比较条件接近的结果。不同电池体系是否存在通用的成膜指标，以及如何区分溶解、接触损失和传输障碍，仍需验证。</p>'
      + '<p>' + link('seiEvidence', '表 2') + '并列展示代表性结果与适用条件。读到相似结论时，先核对研究的是石墨、金属锂还是全固态界面。</p>'
      + embed('seiEvidence')
      + '<h3>研究领域知识地图</h3><p>从左侧的 SEI 核心展开三个研究方向。每条分支并列展示代表性证据与待验证问题，底部箭头标出三个方向如何衔接。</p>'
      + embed('seiMap') + '<p>查看 ' + link('seiMap', 'SEI 研究领域知识地图') + '，可在项目空间放大或下载。</p>';
    var briefSrc = 'data/sei/sei-brief.html';
    arts.seiBrief = { name: 'SEI 稳定性研究简报.html', short: '调研简报', type: 'web', ic: 'paper', meta: '5 张图 · 2 张表 · 9 篇文献', from: ['sei-synthesis', 'sei-report'],
      src: briefSrc, downloadSrc: briefSrc };
    arts.seiComparisonTable = { name: 'SEI 低温性能对照表.csv', short: '低温性能对照表', type: 'table', ic: 'tTable', meta: '3 种配方 · 2 项指标', from: ['sei-compare'], body: comparisonTable,
      cap: '<b>表 1</b> 三种电解液在石墨半电池中的低温性能对照', downloadText: csv([comparisonHeader].concat(comparisonRows)), downloadMime: 'text/csv;charset=utf-8' };
    arts.seiEvidence = { name: 'SEI 文献证据表.csv', short: '文献证据表', type: 'table', ic: 'tTable', meta: '9 篇 · 适用条件与证据边界', from: ['sei-sciverse', 'sei-material-literature', 'sei-synthesis'], body: evidenceTable, cap: '<b>表 2</b> 代表性文献与适用体系',
      downloadText: csv([['出版年', '题名', 'DOI', '适用体系', '研究方向', '研究发现', '证据边界']].concat(accession)), downloadMime: 'text/csv;charset=utf-8' };
    function figure(name, short, meta, from, body, cap) {
      return { name: name + '.svg', short: short, type: 'fig', ic: 'chart', meta: meta, from: from, body: body, cap: cap, downloadText: body, downloadMime: 'image/svg+xml' };
    }
    arts.seiTransport = figure('SEI 界面输运示意', '界面输运示意', '概念图', ['sei-diagram'], transport,
      '<b>图 1</b> 液态电解液、SEI 与石墨负极的界面剖面。实线为 Li⁺ 输运路径，虚线为受到抑制的电子泄漏。');
    arts.seiTimeline = figure('SEI 研究脉络', '研究脉络图', '1979–2026 · 代表性里程碑', ['sei-synthesis', 'sei-diagram'], evolution,
      '<b>图 2</b> SEI 研究脉络。按代表性论文的出版年份和主题组织。');
    arts.seiResistance = figure('SEI 低温阻抗对照', '低温阻抗对照', '−20 ℃ / 23 ℃ · 相对阻抗', ['sei-compare'], resistance,
      '<b>图 3</b> 从 23 ℃ 降至 −20 ℃ 的 SEI 阻抗倍数。空心点为各配方的室温基准（1×），实心点为降温后的倍数。数据来自 Tao 等（2025）图 2E 与补充表 S3。');
    arts.seiActivation = figure('SEI 输运活化能对照', '输运活化能对照', '石墨 · Arrhenius 拟合', ['sei-compare'], activation,
      '<b>图 4</b> Li⁺ 穿越 SEI 的拟合活化能。横轴范围为 30–60 kJ/mol，三种配方均为 1 M。数据来自 Tao 等（2025）图 2F。');
    arts.seiMap = figure('SEI 研究领域知识地图', '领域知识地图', '3 个方向 · 代表性成果与前沿问题', ['sei-graph', 'sei-diagram'], map,
      '<b>图 5</b> SEI 研究领域知识地图。三条分支分别表示配方、表征和失效研究，方括号内为文献编号。');

    var attachments = [
      { kind: 'agent', id: 'matsci', name: '物质科学专家' },
      { kind: 'skill', id: 1014, name: 'Sciverse 学术文献检索' },
      { kind: 'scp', id: 40, name: 'SciGraph-Material' },
      { kind: 'skill', id: 1678, name: '文献结构化科研简报' },
      { kind: 'skill', id: 327, name: '文献知识图谱构建' },
      { kind: 'skill', id: 90001, name: 'Report UI 研究报告' }
    ];
    var prompt = '请物质科学专家基于附件中的种子文献，使用 Sciverse 学术文献检索和 SciGraph-Material 补充并核对公开来源。用文献结构化科研简报和 Report UI 研究报告整理调研，用文献知识图谱构建生成研究领域知识地图。\n\n'
      + '我正在初步了解固体电解质界面膜（SEI）稳定性研究。请从领域概况、发展脉络、主要研究方向、前沿趋势与挑战四个方面，制作入门调研简报，重点覆盖 2021–2026 年。优先参考同行评审论文、综述及有原始来源的重要会议成果。请逐条标明代表性文献，区分已有证据和趋势判断，注明研究条件。\n\n'
      + '同轮交付一张知识地图。请围绕领域基础、主要研究方向、代表性研究成果、关键问题和前沿方向分层展示，并标出方向间的联系，适合没有背景的科研人员阅读。';
    var downloadInput = { kind: 'upload', id: inputId, fileRef: inputId, name: inputName, ext: 'csv' };
    var step = function (id, title) { return { k: 'step', id: id, title: title }; };
    var end = function (id, sum) { return { k: 'endstep', id: id, sum: sum }; };
    var run = function () { return Object.assign({ k: 'tool' }, tool.apply(null, arguments)); };
    var check = function (f, title, why, evidence, art, toolId) {
      return { id: f.id, sev: 'hi', reviewKind: 'correction', title: title, before: f.before, after: f.after, why: why, art: art,
        evidenceTrail: [
          { title: '论断与来源的差异', verdict: 'difference', summary: why, differences: [{ label: '结论边界', before: f.before, reference: evidence }] },
          { title: '原始文献与适用体系', verdict: 'match', summary: evidence, tools: [toolId], art: art }
        ] };
    };
    demo.scenarios.sei = [
      { k: 'think', secs: 5, text: '先读附件里的种子文献，把 SEI 界面膜和全固态电池的界面分开。以经典模型和综述建立基础，再补近期有明确体系和测试条件的代表性研究。' },
      step('sei-s1', '读取附件并界定研究范围'),
      run('agent', 'sei-scope-work', '物质科学专家', inputName + ' · DOI 与阅读重点', 28, 1000, '3 条种子文献', '界定电极、电解质与稳定性指标', '<p>已读取 3 条种子文献。主范围为液态锂电体系负极 SEI，全固态界面另列为相邻对照。归纳指标包括钝化、界面离子输运和循环演化。</p>', { phases: [[280, '核对研究对象'], [300, '确定适用条件']] }),
      end('sei-s1', '液态体系为主 · 固态界面对照'),
      { k: 'review', id: 'sei-plan-gate', gate: '阶段评审', short: '范围', secs: 8, checks: ['术语和范围', '检索覆盖'], checked: '核对 SEI 定义、研究范围与 2021–2026 年时间窗口。', unchecked: '逐篇证据在交付前继续核对。' },
      step('sei-s2', '检索文献并核对出版来源'),
      { k: 'par', tools: [
        tool('skill', 'sei-sciverse', 'Sciverse 学术文献检索', 'SEI formation OR swelling OR dissolution · 主题与 DOI', 62, 1420, '原文与书目核对', '用 Sciverse 连接器补查经典与近期研究', '<p>代表性条目包含 Peled 模型、非水电解液综述、冷冻电镜、膜溶胀与溶解等。按 DOI 合并重复条目，保留可直接访问的出版来源。</p>', { kids: [tool('mcp', 'sei-sciverse-mcp', 'Sciverse', '检索和出版元数据', 48, 700, 'DOI 已归一', '核对论文出版信息', '<p>保留题名、年份、DOI 与来源链接。</p>')] }),
        tool('mcp', 'sei-material-literature', 'SciGraph-Material', 'LiF 分布 · 固态界面对照 · 锂点蚀', 54, 1290, '区分负极与工况', '查找材料体系与界面机制证据', '<p>低温快充证据来自石墨对照体系。锂与固体电解质的工况显微观察单独标为全固态对照。点蚀结果来自金属锂剥离研究。</p>')
      ] },
      end('sei-s2', '9 篇代表性来源 · 含综述及原始研究'),
      step('sei-s3', '归纳研究方向并构建知识地图'),
      run('skill', 'sei-synthesis', '文献结构化科研简报', '9 篇文献 · 体系／证据／边界', 45, 1130, '文献证据表已生成', '提取各研究的观察结果和外推范围', evidenceTable, { out: 'seiEvidence' }),
      { k: 'par', tools: [
        tool('skill', 'sei-graph', '文献知识图谱构建', '领域基础 · 3 条方向 · 证据节点', 39, 1220, '三个方向及其联系', '把论文与对应方向、待验证问题相连', map, { out: 'seiMap' }),
        tool('skill', 'sei-diagram', '科研配图规格生成', '界面输运、研究脉络和知识地图', 25, 1000, '示意、时间轴与关系图', '整理图面层级、来源编号和可读版式', evolution, { out: ['seiTransport', 'seiTimeline'] })
      ] },
      end('sei-s3', '证据表、输运示意、脉络图与知识地图'),
      step('sei-s3b', '整理石墨低温输运的文献对照'),
      run('code', 'sei-compare', '整理文献对照数据', 'Tao 等（2025） · 图 2E–F 与补充表 S3', 18, 800, '对照表和两张图已生成', '分开比较降温阻抗倍数与拟合活化能',
        comparisonTable, { out: ['seiComparisonTable', 'seiResistance', 'seiActivation'] }),
      end('sei-s3b', '3 个配方 · 两种指标'),
      step('sei-s4', '撰写研究领域调研简报'),
      run('skill', 'sei-report', 'Report UI 研究报告', '概况 · 脉络 · 方向 · 前沿', 38, 1000, 'HTML 简报已生成', '把研究解读、图表和来源汇总为研究简报', '<p>简报包含四个调研维度、五张图、两张表和代表性文献。</p>', { out: 'seiBrief' }),
      end('sei-s4', '简报、五张图和两张表'),
      { k: 'review', id: 'sei-final-gate', gate: '交付前检查', short: '交付前', final: true, secs: 28, time: '16:42',
        checks: ['术语与研究范围', '论断与证据边界', '来源与产物一致性'],
        findings: [
          check(liF, 'LiF 含量与低温快充', '原稿把特定石墨对照的结果概括为单调的含量规律。', '2025 年 PNAS 对照显示，细小、分散的 LiF 与更快输运相联系。三种配方的阻抗倍数均以各自的室温阻抗为基线。', 'seiResistance', 'sei-compare'),
          check(scope, '全固态界面观察的适用范围', '原稿用全固态界面观察直接解释液态电解液中的 SEI。', 'Zhao 等的工况显微观察针对锂和固体电解质的接触界面，适合作为独立对照。', 'seiMap', 'sei-material-literature')
        ],
        appliedRevisions: {
          'sei-lif': { text: '已补充 LiF 粒径、分布和测试条件，并标明阻抗图的室温基线。', artifactIds: ['seiBrief', 'seiMap', 'seiResistance', 'seiActivation'] },
          'sei-scope': { text: '已将全固态观察单独标为对照，简报、证据表和地图保留原始体系。', artifactIds: ['seiBrief', 'seiEvidence', 'seiMap'] }
        },
        verificationNotes: [{ title: '不同负极体系的可迁移性', text: '锂金属、石墨与硅基负极的界面反应和失效路径有差别。跨体系因果判断仍需统一工况下的对照数据。' }],
        verdicts: { 'sei-sciverse': '有效', 'sei-material-literature': '有效', 'sei-synthesis': '有效', 'sei-compare': '有效', 'sei-report': '已评审' },
        checked: '核对了主要术语、代表性出处、案例适用条件及简报与知识地图的一致性。', unchecked: '未验证各体系之间的定量可比性或通用机制。' },
      { k: 'answer', stream: true, html: sections + '<p class="ans-n">交互演示。执行记录为脚本回放，参考来源链接指向公开论文。</p>' },
      { k: 'artifacts', main: 'seiBrief' },
      { k: 'done' }
    ];
    demo.seeds.push({ id: 'demo-sei-research', proj: '科学研究', title: 'SEI 稳定性调研与知识地图', text: prompt, mode: 'research',
      att: [downloadInput].concat(inlineReferences(prompt, attachments)), scenario: 'sei', startOnOpen: true });
  }
  g.registerSEIDemo = register;
})(window);
