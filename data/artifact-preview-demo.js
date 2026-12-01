/* 产物预览示例。Office 页面及工作表取自随附原件。 */
(function (g) {
  'use strict';

  var directory = 'data/artifact-preview/';
  var prefix = 'preview-';
  var script = [
    'import csv',
    'from pathlib import Path',
    '',
    'with Path("coverage.csv").open(encoding="utf-8", newline="") as file:',
    '    rows = list(csv.DictReader(file))',
    '',
    'def coverage(row):',
    '    return int(row["有效记录"]) / int(row["记录数"])',
    '',
    'lowest = min(rows, key=coverage)',
    'print(f"{lowest[\'年份\']} 年覆盖率最低：{coverage(lowest):.1%}")',
    'print("年度质控通过" if coverage(lowest) >= 0.95 else "需要复核")'
  ].join('\n') + '\n';

  g.registerArtifactPreviewDemo = function (demo, tool, code, xref) {
    var inputFiles = demo.inputFiles || (demo.inputFiles = {});
    function pages(stem) { return [1, 2].map(function (page) { return directory + stem + '-' + page + '.webp'; }); }
    function local(name, type, icon, meta, options) {
      return Object.assign({ name: name, type: type, ic: icon, meta: meta, downloadSrc: directory + name }, options);
    }
    function text(name, type, icon, meta, mime, rawPreview) {
      var fileRef = prefix + name;
      inputFiles[fileRef] = { name: name, src: directory + name, mime: mime };
      return local(name, type, icon, meta, { fileRef: fileRef, rawPreview: rawPreview });
    }
    var markdown = text('coverage_notes.md', 'doc', 'tFiles', 'Markdown · 全语法示例', 'text/markdown', true);
    inputFiles[markdown.fileRef].markdownAssets = ['coverage_trend.png', 'coverage_trend.svg'];
    function reuse(id) {
      var art = demo.arts[id];
      return Object.assign({}, art, { downloadSrc: art.src || directory + art.name });
    }
    var groups = [
      ['文档与演示', '分页浏览，并保留原始页面版式。', [
        ['word', local('coverage_report.docx', 'doc', 'tFiles', 'Word · 2 页', { pages: pages('report') }), 'Word 报告'],
        ['legacy', local('coverage_report.doc', 'doc', 'tFiles', 'Word 97–2003 · 2 页', { pages: pages('legacy') }), '旧版 Word'],
        ['pdf', local('coverage_report.pdf', 'doc', 'tFiles', 'PDF · 2 页', { pages: pages('report') }), '定稿'],
        ['slides', local('coverage_brief.pptx', 'doc', 'tFiles', 'PowerPoint · 2 张', { pages: pages('brief'), pageUnit: '张' }), '幻灯片']
      ]],
      ['表格与文本', 'Excel 按工作表浏览，CSV 和 Markdown 可切换原文。', [
        ['workbook', local('coverage.xlsx', 'table', 'tTable', '2 个工作表', { sheets: [
          { name: '年度统计', rows: [
            ['年份', '记录数', '有效记录', '覆盖率'],
            ['2020', '366', '360', '98.4%'], ['2021', '365', '358', '98.1%'],
            ['2022', '365', '363', '99.5%'], ['2023', '365', '361', '98.9%'], ['2024', '366', '362', '98.9%']
          ] },
          { name: '质控规则', rows: [
            ['检查项', '判定规则'], ['日期唯一性', '同日仅保留一条有效记录'],
            ['覆盖率', '有效记录数 / 记录数'], ['年度门槛', '覆盖率不低于 95%']
          ] }
        ] }), '多工作表'],
        ['csv', text('coverage.csv', 'table', 'tTable', '5 行 × 4 列', 'text/csv', true), '数据表'],
        ['markdown', markdown, 'Markdown 语法对照'],
        ['text', text('quality_check.txt', 'text', 'tFiles', '纯文本', 'text/plain'), '质控记录'],
        ['json', text('coverage_summary.json', 'text', 'tCode', '结构化数据', 'application/json'), '结构化摘要'],
        ['python', {
          name: 'check_coverage.py', type: 'code', ic: 'tCode', meta: 'Python',
          body: code('check_coverage.py', 'Python', script), downloadText: script, downloadMime: 'text/x-python'
        }, '带高亮的代码']
      ]],
      ['图像与网页', '图像支持缩放，网页可切换源码。', [
        ['png', text('coverage_trend.png', 'fig', 'image', '1,200 × 690 px', 'image/png'), '位图'],
        ['svg', text('coverage_trend.svg', 'fig', 'chart', '矢量图', 'image/svg+xml', true), '矢量图及原文'],
        ['html', reuse('webplan'), '交互网页']
      ]],
      ['科研模型', '在工作空间旋转查看结构、分子和曲面。', [
        ['pdb', reuse('hba1'), '蛋白结构'],
        ['sdf', reuse('heme'), '小分子'],
        ['surface', reuse('surf'), '三维目标面']
      ]]
    ];

    var events = [{ k: 'step', id: 'artifact-preview-step', title: '整理产物样例' }];
    var answer = '<p>这里汇总了 <strong>16 种产物预览</strong>。点文件名可在工作空间对照查看。质控报告和表格使用同一份模拟数据，科研模型沿用已有示例。</p>';
    groups.forEach(function (group, index) {
      var toolId = prefix + 'tool-' + index;
      var out = group[2].map(function (entry) {
        var id = prefix + entry[0];
        demo.arts[id] = Object.assign({ short: entry[2] }, entry[1], { from: [toolId] });
        return id;
      });
      events.push(Object.assign({ k: 'tool' }, tool('skill', toolId, '整理' + group[0], '产物预览样例', 1, 300,
        out.length + ' 个文件', group[1], '样例文件已加入产物目录。', { out: out })));
      answer += '<h3>' + group[0] + '</h3><ul class="artifact-preview-index">' + group[2].map(function (entry) {
        return '<li>' + xref(prefix + entry[0], entry[1].name) + ' · ' + entry[2] + '</li>';
      }).join('') + '</ul>';
    });
    events.push({ k: 'endstep', id: 'artifact-preview-step', sum: '已整理 16 个样例文件' },
      { k: 'answer', html: answer }, { k: 'artifacts' }, { k: 'done' });
    demo.scenarios.artifactPreviews = events;
    demo.seeds.push({
      id: 'demo-artifact-previews', proj: '', title: '产物预览规范示例',
      text: '整理一组产物样例，供我对照检查 Word、PDF、Excel、Markdown、图表和科研文件在工作空间里的预览样式。',
      mode: 'research', scenario: 'artifactPreviews', recentFirst: true
    });
  };
})(window);
