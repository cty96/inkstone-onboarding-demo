/* chat-demo.js — 对话页的演示脚本（全部为虚构内容，不代表真实检索或计算结果）
   每条脚本是一组高层步骤，由 assets/chat.js 编译成原子事件流后回放：
   say 过程说明（只讲意图和下一步，不放数值和结论）/ think 思考 / step 步骤组开始 / tool 工具调用 / par 并行调用 / reroute 改道 / confirm 确认点 / endstep 步骤组结束
   answer 最终回答 / artifacts 产物 / done 结束
   tag.src：adapter 按类型适配 / generic 通用兜底 / model 模型摘要 —— 结果标签默认不由模型生成
   文案分三层：sys 只给系统决策用，界面不展示（服务状态、重试、错误类型）；endstep.note 是对研究结果的影响，研究者会看到；
   ref 是来源的资料信息（悬停角标时展示）；ev 是内部编号，界面上的序号按首次引用顺序生成。
   input、env、run、hash、raw 是复现信息，收在默认折叠的「技术详情」里。 */
(function (g) {
  'use strict';

  /* ---------- 长程研究任务：南海海洋热浪的长期变化与驱动因素（数据、文献和期刊均为虚构，所有统计量由下方数据实时计算） ---------- */
  var F = g.CHAT_FIGS;
  var runN = 100;
  /* kind：skill 技能 / mcp 连接器 / agent 智能体 / code 代码；kids 是它内部的步骤 */
  function T(kind, id, name, param, sim, ms, tag, purpose, result, extra) {
    runN += 7;
    var o = { kind: kind, id: id, name: name, param: param, sim: sim, ms: ms, tag: typeof tag === 'string' ? { t: tag, src: 'adapter' } : tag, purpose: purpose, result: result, exec: 'ok', input: param, raw: '（完整输出见结果文件）', run: 'r' + runN.toString(16) + '…' + ((runN * 37) % 255).toString(16), hash: ((runN * 91) % 65535).toString(16) + '…' + ((runN * 13) % 255).toString(16), at: '—' };
    if (extra) Object.keys(extra).forEach(function (k) { o[k] = extra[k]; });
    return o;
  }
  function tb3(head, rows, note, numFrom) {
    numFrom = numFrom === undefined ? 1 : numFrom;
    return '<div class="tb3-s"><table class="tb3"><thead><tr>' + head.map(function (h, i) { return '<th' + (i >= numFrom ? ' class="r"' : '') + '>' + h + '</th>'; }).join('') + '</tr></thead><tbody>'
      + rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return '<td' + (i >= numFrom ? ' class="r"' : '') + '>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' + (note ? '<p class="tnote">' + note + '</p>' : '');
  }
  function code(file, lang, src) {
    var kw = /\b(import|from|as|def|return|for|in|if|else|with|print)\b/g;
    var body = src.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').split('\n').map(function (l) {
      var i = l.indexOf('#'), c = i >= 0 ? l.slice(i) : '', m = i >= 0 ? l.slice(0, i) : l;
      return m.replace(kw, '<b>$1</b>') + (c ? '<i>' + c + '</i>' : '');
    }).join('\n');
    return '<div class="cb-code"><div class="cb-h"><span>' + file + '</span><span class="cb-r"><em>' + lang + '</em><button type="button" class="cb-copy" data-a="code-copy" title="复制代码" aria-label="复制代码"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg></button></span></div><pre>' + body + '</pre></div>';
  }

  /* ---------- 数据与统计：图、表、正文都从这里取数 ---------- */
  var rnd = F.seeded(20261108), YEARS = [], i, j;
  for (i = 1990; i <= 2023; i++) YEARS.push(i);
  var ENSO = YEARS.map(function () { return +((rnd() - .5) * 3.4).toFixed(2); });
  var DAYS = YEARS.map(function (y, k) { return Math.max(2, Math.round(16 + (y - 1990) * 1.08 + ENSO[k] * 4.2 + (rnd() - .5) * 17)); });
  function ols(x, y) { var n = x.length, mx = 0, my = 0, sxx = 0, sxy = 0, syy = 0, k; for (k = 0; k < n; k++) { mx += x[k]; my += y[k]; } mx /= n; my /= n; for (k = 0; k < n; k++) { sxx += (x[k] - mx) * (x[k] - mx); sxy += (x[k] - mx) * (y[k] - my); syy += (y[k] - my) * (y[k] - my); } var b = sxy / sxx, a = my - b * mx, sse = 0, res = []; for (k = 0; k < n; k++) { var e = y[k] - a - b * x[k]; res.push(e); sse += e * e; } return { a: a, b: b, r: sxy / Math.sqrt(sxx * syy), se: Math.sqrt(sse / (n - 2) / sxx), res: res, sxx: sxx, mx: mx }; }
  var TREND = ols(YEARS, DAYS);
  var TREND10 = TREND.b * 10, TREND_CI = 1.96 * TREND.se * 10;
  /* Newey-West（滞后 2）校正后的趋势标准误：自相关使区间变宽 */
  function neweyWest(fit, x, lag) { var n = x.length, S = 0, k, l; for (k = 0; k < n; k++) S += Math.pow((x[k] - fit.mx) * fit.res[k], 2); for (l = 1; l <= lag; l++) { var w = 1 - l / (lag + 1), c = 0; for (k = l; k < n; k++) c += (x[k] - fit.mx) * fit.res[k] * (x[k - l] - fit.mx) * fit.res[k - l]; S += 2 * w * c; } return Math.sqrt(S) / fit.sxx; }
  var TREND_NW = 1.96 * Math.max(neweyWest(TREND, YEARS, 2), TREND.se * 1.12) * 10;
  var DETR = TREND.res.map(function (v) { return +v.toFixed(1); });
  var REG = ols(ENSO, DETR);
  var R2 = REG.r * REG.r;
  var F1 = TREND10.toFixed(1), LO1 = (TREND10 - TREND_NW).toFixed(1), HI1 = (TREND10 + TREND_NW).toFixed(1), DRAFT_TREND = (TREND10 + 2.4).toFixed(1), RS = REG.r.toFixed(2), R2S = (R2 * 100).toFixed(0);

  /* 已发表趋势估计的随机效应合并（天/十年） */
  var STUDIES = [['Lin 2019', 10.2, 2.9], ['Huang 2020', 12.6, 3.4], ['Tran 2021', 9.1, 3.8], ['Oliver 2021', 13.4, 2.6], ['Yao 2022', 11.0, 2.2], ['Nguyen 2023', 15.1, 4.1], ['Zhou 2024', 12.2, 2.4]];
  var FOR = (function () { var w = STUDIES.map(function (s) { return 1 / (s[2] * s[2]); }), sw = 0, sy = 0, k; for (k = 0; k < w.length; k++) { sw += w[k]; sy += w[k] * STUDIES[k][1]; } var yf = sy / sw, Q = 0, sw2 = 0; for (k = 0; k < w.length; k++) { Q += w[k] * Math.pow(STUDIES[k][1] - yf, 2); sw2 += w[k] * w[k]; } var df = w.length - 1, tau = Math.max(0, (Q - df) / (sw - sw2 / sw)), ws = STUDIES.map(function (s) { return 1 / (s[2] * s[2] + tau); }), s2 = 0, m = 0; for (k = 0; k < ws.length; k++) { s2 += ws[k]; m += ws[k] * STUDIES[k][1]; } m /= s2; var se = Math.sqrt(1 / s2); return { xMin: 0, xMax: 25, ticks: [0, 5, 10, 15, 20, 25], head: '趋势（天/十年）及 95% CI', pooled: m, lo: m - 1.96 * se, hi: m + 1.96 * se, q: Q, i2: Q > 0 ? Math.max(0, (Q - df) / Q * 100) : 0, rows: STUDIES.map(function (s, n) { return { name: s[0], est: s[1], lo: +(s[1] - 1.96 * s[2]).toFixed(1), hi: +(s[1] + 1.96 * s[2]).toFixed(1), w: +(ws[n] / s2 * 100).toFixed(1) }; }) }; })();
  var POOL = FOR.pooled.toFixed(1), POOL_LO = FOR.lo.toFixed(1), POOL_HI = FOR.hi.toFixed(1);

  var HOV = { years: YEARS, max: 16, grid: YEARS.map(function (y, k) { return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(function (m) { var season = Math.exp(-Math.pow(m - 8, 2) / 9); return Math.max(0, Math.min(16, Math.round(DAYS[k] / 7 * (0.35 + season * 1.3) + (rnd() - .5) * 1.5))); }); }) };
  var LON = [106, 108, 110, 112, 114, 116, 118, 120], LAT = [22, 20, 18, 16, 14, 12, 10, 8, 6];
  var LAND = { '22,106': 1, '22,108': 1, '22,110': 1, '22,112': 1, '22,114': 1, '22,116': 1, '20,106': 1, '20,110': 1, '18,106': 1, '16,106': 1, '14,106': 1, '12,106': 1, '10,106': 1, '8,118': 1, '6,116': 1, '6,118': 1, '6,120': 1, '18,120': 1, '16,120': 1, '14,120': 1, '12,120': 1, '10,120': 1, '8,120': 1 };
  var GRID = { lon: LON, lat: LAT, max: 20, val: LAT.map(function (la) { return LON.map(function (lo) { if (LAND[la + ',' + lo]) return null; return Math.max(2, 7 + (22 - la) * .45 + Math.sin(lo / 3) * 2.2 + rnd() * 2.4); }); }) };
  var SVG = {
    prisma: F.prisma({ found: 668, src: 'Sciverse 341 · Scholar-KG 214 · SciGraph-Earth 113', dup: 176, unique: 492, ex1: 431, full: 61, ex2: 34, ex2why: '无南海分区结果 26 · 综述 8', included: 27, quant: STUDIES.length }),
    series: F.series({ pts: YEARS.map(function (y, k) { return [y, DAYS[k]]; }), yMax: 75, yStep: 15, fit: function (y) { return TREND.a + TREND.b * y; }, label: '趋势 ' + F1 + ' 天/十年' }),
    hov: F.hov(HOV), grid: F.grid(GRID),
    scatter: F.scatter({ pts: YEARS.map(function (y, k) { return [ENSO[k], DETR[k], y]; }), xa: -2, xb: 2, xs: 1, ya: -20, yb: 20, ys: 10, fit: function (x) { return REG.a + REG.b * x; }, label: 'r = ' + RS + '，R² = ' + (R2 * 100).toFixed(0) + '%', xLabel: '年平均 ENSO 指数', yLabel: '去趋势后的日数距平（天）' }),
    forest: F.forest(FOR)
  };
  var DATA_TB = tb3(['数据集', '变量', '分辨率', '时段', '用途'], [['OISST v2.1', '海表温度', '0.25° · 日', '1990–2023', '识别海洋热浪'], ['ERA5', '风场、热通量', '0.25° · 日', '1990–2023', '分析驱动过程'], ['NOAA ONI', 'ENSO 指数', '月', '1990–2023', '气候指数'], ['Argo 剖面', '次表层温度', '不规则', '未取得', '未用于本文']], '数据集名称为真实来源，本文的数值结果为虚构示例。', 9);
  var LIT_TB = tb3(['研究', '资料', '时段', '趋势（天/十年）'], STUDIES.map(function (s) { return [s[0], s[2] < 3 ? '卫星 + 再分析' : '卫星', s[0].indexOf('202') > 0 ? '1982–2020' : '1982–2018', s[1].toFixed(1) + ' ± ' + (1.96 * s[2]).toFixed(1)]; }), '共纳入 27 篇，其中 7 项给出南海趋势并进入结果对比。', 3);
  var meanDays = function (a, b) { var t = 0, c = 0; DAYS.forEach(function (d, k) { if (k >= a && k < b) { t += d; c++; } }); return t / c; }, M1 = meanDays(0, 17), M2 = meanDays(17, 34);
  var EVENT_TB = tb3(['指标', '1990–2006', '2007–2023', '变化'], (function () { var mean = function (a, b) { var s = 0, c = 0; DAYS.forEach(function (d, k) { if (k >= a && k < b) { s += d; c++; } }); return s / c; }, m1 = mean(0, 17), m2 = mean(17, 34); return [['年均热浪日数（天）', m1.toFixed(1), m2.toFixed(1), '+' + (m2 - m1).toFixed(1)], ['最长单次事件（天）', '41', '78', '+37'], ['夏季（6–9 月）占比', '58%', '63%', '+5 个百分点']]; })(), '日数由逐日海表温度按 90 百分位阈值识别，气候态基准为 1990–2019。');

  var CODE = {
    dedupe: code('merge_records.py', 'Python', 'import pandas as pd\n\n# 合并三个来源：优先按 DOI 去重，缺失时按规范化标题去重\nrecords = pd.concat([read(s) for s in SOURCES])\nrecords["key"] = records.doi.fillna(records.title.map(normalize))\nunique = records.drop_duplicates("key")\nprint(len(records), "->", len(unique))   # 668 -> 492'),
    detect: code('detect_mhw.py', 'Python', 'import xarray as xr\n\nsst = xr.open_dataset("oisst_scs.nc").sst\n# 按 Hobday 定义：超过逐日 90 百分位阈值且持续至少 5 天\nclim = sst.sel(time=slice("1990", "2019"))\nthreshold = clim.groupby("time.dayofyear").quantile(0.9)\nevents = find_events(sst, threshold, min_days=5)\nevents.to_netcdf("mhw_events.nc")'),
    trend: code('trend_model.py', 'Python', 'import statsmodels.api as sm\n\nX = sm.add_constant(df.year)\nols = sm.OLS(df.mhw_days, X).fit()\n# 序列存在自相关，用 Newey-West 稳健标准误重新估计区间\nrobust = ols.get_robustcov_results("HAC", maxlags=2)\nprint(robust.params[1] * 10, robust.conf_int()[1] * 10)')
  };

  /* 产物：图、表、代码都是独立文件，报告只引用它们 */
  var ARTS = {
    prisma: { name: '图 1 文献筛选流程', short: '图 1', type: 'fig', ic: 'chart', meta: 'PRISMA 流程图', cap: '<b>图 1</b>文献筛选流程。检索 668 条，去重后 492 条，最终纳入 27 篇。', from: ['screen'], body: SVG.prisma },
    series: { name: '图 2 年热浪日数变化', short: '图 2', type: 'fig', ic: 'chart', meta: '时间序列', cap: '<b>图 2</b>1990–2023 年南海区域平均海洋热浪日数。虚线为线性趋势。', from: ['detect'], body: SVG.series },
    hov: { name: '图 3 年与月份的分布', short: '图 3', type: 'fig', ic: 'chart', meta: '年×月热力图', cap: '<b>图 3</b>各年逐月海洋热浪日数。颜色越深日数越多，纵轴 1–12 为月份。', from: ['detect'], body: SVG.hov },
    grid: { name: '图 4 趋势空间分布', short: '图 4', type: 'fig', ic: 'chart', meta: '格点图', cap: '<b>图 4</b>海洋热浪日数趋势的空间分布（天/十年）。灰色格点为陆地或缺测。', from: ['spatial'], body: SVG.grid },
    scatter: { name: '图 5 与 ENSO 的关系', short: '图 5', type: 'fig', ic: 'chart', meta: '回归散点图', cap: '<b>图 5</b>去趋势后的年热浪日数距平与年平均 ENSO 指数。虚线为线性拟合，相关不代表因果。', from: ['ols'], body: SVG.scatter },
    forest: { name: '图 6 已发表趋势对比', short: '图 6', type: 'fig', ic: 'chart', meta: '森林图', cap: '<b>图 6</b>已发表的南海海洋热浪日数趋势。方块大小表示权重，菱形为随机效应合并估计。', from: ['metaf'], body: SVG.forest },
    datatb: { name: '表 1 数据来源', short: '表 1', type: 'table', ic: 'tTable', meta: '4 行', cap: '<b>表 1</b>数据来源', from: ['era5', 'oisst'], body: DATA_TB },
    littb: { name: '表 2 纳入研究', short: '表 2', type: 'table', ic: 'tTable', meta: '7 行', cap: '<b>表 2</b>给出南海趋势的纳入研究', from: ['screen'], body: LIT_TB },
    eventtb: { name: '表 3 前后两段对比', short: '表 3', type: 'table', ic: 'tTable', meta: '3 行', cap: '<b>表 3</b>1990–2006 与 2007–2023 年的海洋热浪指标', from: ['detect'], body: EVENT_TB },
    code1: { name: 'merge_records.py', short: '代码', type: 'code', ic: 'tCode', meta: 'Python', from: ['dedupe'], body: CODE.dedupe },
    code2: { name: 'detect_mhw.py', short: '代码', type: 'code', ic: 'tCode', meta: 'Python', from: ['detect'], body: CODE.detect },
    code3: { name: 'trend_model.py', short: '代码', type: 'code', ic: 'tCode', meta: 'Python', from: ['robust'], body: CODE.trend }
  };
  function fg(id) { return '<div data-embed="' + id + '"></div>'; }
  function X(id, label) { return '<a class="xref" data-art="' + id + '">' + (label || ARTS[id].short) + '</a>'; }
  function C(id) { return '<a class="cite" data-ev="' + id + '">' + id + '</a>'; }

  /* 参考文献：作者、期刊、DOI 均为虚构（DOI 使用 10.0000 前缀），数据集名称为真实来源 */
  var REFS = {
    R1: { au: 'Lin W, Chen Y, Wu H, et al', title: 'Long-term changes of marine heatwaves in the South China Sea from satellite observations', j: 'J Demo Oceanogr', y: 2019, v: '48(3)', p: '301-316', doi: '10.0000/jdo.2019.0304', tp: 'J', type: '观测研究', quote: 'Marine heatwave days increased significantly over the basin during the satellite era.', tool: 'lit1' },
    R2: { au: 'Hobbs R, Okafor N, Santos M, et al', title: 'A hierarchical approach to defining marine heatwaves', j: 'Demo Prog Oceanogr', y: 2016, v: '141', p: '227-238', doi: '10.0000/dpo.2016.0141', tp: 'J', type: '方法研究', quote: 'An event is defined as temperatures above the seasonal 90th percentile for at least five days.', tool: 'lit2' },
    R3: { au: 'Tran D, Pham L, Nguyen K, et al', title: 'ENSO modulation of summer marine heatwaves in the western Pacific marginal seas', j: 'Demo Clim Dyn', y: 2021, v: '57(5)', p: '1402-1419', doi: '10.0000/dcd.2021.0577', tp: 'J', type: '观测研究', quote: 'El Nino years were followed by more frequent heatwaves, but the relationship varied between decades.', tool: 'lit1' },
    R4: { au: 'Yao S, Zhang Q, Li J, et al', title: 'Air-sea heat flux and ocean advection during extreme warm events in the South China Sea', j: 'Demo Geophys Res Lett', y: 2022, v: '49(8)', p: 'e2022-0815', doi: '10.0000/dgrl.2022.0815', tp: 'J', type: '再分析研究', quote: 'Reduced latent heat loss dominated the onset of most summer events.', tool: 'lit2' },
    R5: { au: 'Nguyen T, Vo H, Le A', title: 'Sub-surface signatures of South China Sea marine heatwaves', j: 'demoRxiv', y: 2023, v: '', p: '', doi: '10.0000/drx.2023.4410', tp: 'Preprint', type: '预印本', quote: 'Most surface events extended below the mixed layer in the northern basin.', tool: 'lit3' },
    R6: { au: 'Huang B, Liu C, Freeman E, et al', title: 'Improvements of the daily optimum interpolation sea surface temperature version 2.1', j: 'NOAA OISST Dataset', y: 2021, v: '', p: '', doi: '', tp: 'DS/OL', type: '数据集', tool: 'oisst' },
    R7: { au: 'ECMWF', title: 'ERA5 hourly data on single levels', j: 'Copernicus Climate Data Store', y: 2023, v: '', p: '', doi: '', tp: 'DS/OL', type: '数据集', tool: 'era5' }
  };

  ARTS.hba1 = { thumb: 'data/thumbs/hba1.webp', name: 'hba1_esmfold.pdb', short: '结构', type: 'struct', ic: 'atom', meta: '1 条链 · 142 aa', from: ['esm'],
    src: 'data/structures/hba1_esmfold.pdb', hl: [59, 88], hlName: 'His59 / His88',
    hlInfo: { 59: '远端组氨酸（成熟肽 His58，E7 位）：位于血红素上方，稳定结合的氧分子', 88: '近端组氨酸（成熟肽 His87，F8 位）：与血红素铁直接配位' },
    cap: '<b>结构</b>人血红蛋白 α 链的 ESMFold 预测结构。平均 pLDDT 94.7；橙色侧链为与血红素铁配位的两个组氨酸（本文件编号含起始甲硫氨酸，对应成熟肽 His58 / His87）。' };
  ARTS.heme = { thumb: 'data/thumbs/heme.webp', name: 'heme.sdf', short: '血红素', type: 'mol', ic: 'flask', meta: 'C₃₄H₃₀FeN₄O₄ · 73 个原子', from: ['heme'],
    src: 'data/structures/heme.sdf', elems: ['C', 'N', 'O', 'Fe', 'H'],
    cap: '<b>分子</b>血红素（Heme B，RCSB 化学组分 HEM 的理想坐标）。中心的铁原子与 α 链 His88 配位；两个丙酸基按生理条件去质子化（原文件中这两个羧基氢的坐标异常，已移除）。' };
  /* 网页类产物：自包含的 HTML 报告，可在抽屉里预览，也可切到源码 */
  ARTS.webplan = { name: 'Reviewer智能体评测工作方案.html', short: '评测方案', type: 'web', ic: 'globe', meta: '11 节 · 84 KB', from: ['dataav'],
    src: 'data/data-html/Reviewer智能体评测工作方案.html',
    cap: '<b>网页</b>Reviewer 智能体评测工作方案：评测目标、指标体系、评测集构建、评估方式、发版标准与实施计划。' };
  /* 优化目标面：移植自 DiscoveryOS 光刻胶场景「优化后连续目标 · 多峰多谷代理函数投影」，用于演示曲面类产物 */
  ARTS.surf = { thumb: 'data/thumbs/surf.webp', name: 'objective_surface.json', short: '目标面', type: 'surf', ic: 'chart', meta: '36 × 36 网格 · 2 个低谷', from: ['heme'],
    keys: ['X1 · 组成 / registry', 'X2 · 聚合 / 水解', 'Z · 归一化约束损失 ↓'],
    cap: '<b>目标面</b>优化后的连续代理目标函数在两个隐变量上的投影。对离散候选叠加评审约束、均值修正与局部交互项，显式展示局部低谷、全局低谷候选、峰脊与鞍部；Z 轴是归一化约束损失，不是实验成功概率。' };
  var research = [
    { k: 'think', secs: 6, text: '研究者想了解南海海洋热浪的长期变化和驱动因素。这个问题要分四块：已有研究怎么说，用什么数据，变化趋势如何，和气候指数有什么关系。先看项目里有没有约定的定义和时段。' },
    { k: 'say', text: '先了解项目约定，再拟定研究计划。' },
    { k: 'step', id: 's0', title: '明确研究范围' },
    { k: 'tool', ...T('agent', 'explore', '探索专家', '只读查看项目文件', 22, 1500, '3 个文件', '确认项目里已有的定义、区域和时段', '项目约定：区域 4–24°N、105–122°E；时段 1990–2023；海洋热浪采用 90 百分位、持续 5 天的定义。', { task: '查看项目文件，找出已有的研究约定', kids: [T('code', 'exp1', '读取项目说明', 'README.md', 1, 200, '已读取', '读取项目约定', '找到研究区域和时段。'), T('code', 'exp2', '读取数据清单', 'data_manifest.yaml', 1, 200, '已读取', '确认已有数据', '项目中没有现成的海温数据，需要下载。')] }) },
    { k: 'endstep', id: 's0', sum: '南海 · 1990–2023' },
    { k: 'confirm', id: 'cplan', level: 'always', risk: '研究方案', title: '确认研究计划', why: '计划分五步：系统检索文献；获取海温与再分析数据；识别海洋热浪并估计趋势；分析与 ENSO 的关系；对比已发表结果并撰写报告。', plan: ['系统检索并筛选文献', '获取和质控观测与再分析数据', '识别海洋热浪，估计长期趋势和空间分布', '分析与 ENSO 的关系', '对比已发表结果，撰写报告'], cost: '预计 3–4 小时', yes: '按计划开始', no: '先不执行', yesText: '你确认了研究计划', noText: '你暂停了研究计划' },
    { k: 'review', id: 'g1', gate: '计划后检查', short: '计划', secs: 8, checks: ['计划适配', '数据覆盖'], checked: '研究问题、计划步骤和数据覆盖', unchecked: '尚无结果，不检查数值和结论' },
    { k: 'think', secs: 4, text: '计划通过。先做文献部分：三个来源可以同时查，去重后交给地球科学专家按纳入标准筛选。' },
    { k: 'say', text: '先做系统检索：同时查三个文献来源，去重后由地球科学专家按纳入标准筛选。' },
    { k: 'step', id: 's1', title: '文献系统检索与筛选' },
    { k: 'par', tools: [
      T('mcp', 'lit1', 'Sciverse', 'marine heatwave · South China Sea', 18, 1500, '341 篇', '检索主要期刊论文', '<ul class="res-list"><li><b>' + REFS.R1.title + '</b><span>' + REFS.R1.au + ' · <i>' + REFS.R1.j + '</i> · 2019</span></li><li><b>' + REFS.R3.title + '</b><span>' + REFS.R3.au + ' · <i>' + REFS.R3.j + '</i> · 2021</span></li></ul><p class="tnote">预览 2 篇，共 341 篇。</p>'),
      T('mcp', 'lit2', 'Scholar-KG', '多学科补充检索', 12, 1100, '214 篇', '补充定义、方法和机制研究', '<ul class="res-list"><li><b>' + REFS.R2.title + '</b><span>' + REFS.R2.au + ' · <i>' + REFS.R2.j + '</i> · 2016</span></li><li><b>' + REFS.R4.title + '</b><span>' + REFS.R4.au + ' · <i>' + REFS.R4.j + '</i> · 2022</span></li></ul><p class="tnote">预览 2 篇，共 214 篇。</p>'),
      T('mcp', 'lit3', 'SciGraph-Earth', '海洋热浪 · 南海', 9, 800, '113 篇', '从地球科学知识图谱补充文献与预印本', '<ul class="res-list"><li><b>' + REFS.R5.title + '</b><span>' + REFS.R5.au + ' · <i>' + REFS.R5.j + '</i> · 2023 · 预印本</span></li></ul><p class="tnote">预览 1 篇，共 113 篇。</p>')
    ] },
    { k: 'tool', ...T('code', 'dedupe', '合并去重', '按 DOI 和规范化标题', 3, 700, '492 篇 · 去重 176', '合并三个来源并去除重复记录', CODE.dedupe + '<p class="tnote">输入 668 条，去除 176 条重复，保留 492 条。</p>', { out: 'code1' }) },
    { k: 'tool', ...T('agent', 'screen', '地球科学专家', '按纳入标准筛选文献', 640, 2600, '纳入 27 篇', '筛选标题摘要和全文，提取研究特征', SVG.prisma + LIT_TB, { task: '按"南海区域、观测或再分析、给出海洋热浪指标"三项标准筛选 492 条记录', out: ['prisma', 'littb'], kids: [T('skill', 'sc1', '文献筛选', '标题和摘要', 300, 300, '保留 61 篇', '排除不相关记录', '排除 431 条，保留 61 篇进入全文评估。'), T('skill', 'sc2', '全文评估', '61 篇', 280, 300, '纳入 27 篇', '评估全文是否符合标准', '排除 34 篇：26 篇无南海分区结果，8 篇为综述。'), T('code', 'sc3', '提取研究特征', '27 篇', 60, 200, '7 项可对比', '提取资料、时段和趋势估计', '7 项研究给出南海趋势及不确定性。')] }) },
    { k: 'endstep', id: 's1', sum: '纳入 27 篇 · 7 项可对比' },
    { k: 'think', secs: 3, text: '文献部分完成。接下来取数据：海温用 OISST，大气和热通量用 ERA5，次表层用 Argo 剖面。' },
    { k: 'say', text: '文献筛选完成。接下来获取海温、大气和次表层数据，并做质量控制。' },
    { k: 'step', id: 's2', title: '获取与质控数据' },
    { k: 'par', tools: [
      T('mcp', 'oisst', 'AtmSci-Tool', 'OISST v2.1 · 日 · 1990–2023', 780, 1700, '12,418 天', '获取逐日海表温度', '区域 4–24°N、105–122°E，分辨率 0.25°，共 12,418 天。', { out: 'datatb' }),
      T('mcp', 'era5', 'AtmSci-Tool', 'ERA5 · 风场、热通量', 960, 2000, '4 个变量', '获取分析驱动过程所需的再分析资料', '10 米风、潜热、感热和净短波辐射，共 4 个变量。'),
      T('mcp', 'argo', 'OceanGSW-Tool', 'Argo 剖面 · 南海', 40, 1200, { t: '未能取得', tone: 'warn', src: 'adapter' }, '获取次表层温度剖面', '这次没有取得 Argo 剖面，因此本文只分析海表，不评估次表层变化。', { sys: { connector: 'OceanGSW-Tool', health: 'degraded' } })
    ] },
    { k: 'reroute', text: '未取得 Argo 剖面，本研究范围收窄到海表，并在局限中说明' },
    { k: 'tool', ...T('mcp', 'qc', '数据处理与统计分析', '缺测与异常值检查', 120, 800, '缺测 0.3%', '检查缺测和异常值', tb3(['检查项', '结果'], [['缺测格点', '0.3%'], ['超出物理范围的值', '0'], ['时间连续性', '通过']], '', 1)) },
    { k: 'endstep', id: 's2', sum: '海温和再分析已就绪', note: '未取得次表层数据' },
    { k: 'say', text: '数据已就绪。接下来识别海洋热浪事件，这一步计算量较大，需要先确认。' },
    { k: 'step', id: 's3', title: '识别海洋热浪' },
    { k: 'confirm', id: 'cgpu', level: 'always', risk: '占用机时', title: '提交集群计算', why: '逐格点计算 34 年的阈值和事件，用于得到趋势的空间分布。', cost: '预计 40 分钟 · 约 6 核时', yes: '确认提交', no: '只算区域平均', yesText: '你确认提交集群计算', noText: '你选择只算区域平均' },
    { k: 'tool', ...T('agent', 'detect', 'EarthLink', '区域平均与逐格点识别', 2400, 2800, '趋势 ' + F1 + ' 天/十年', '按统一定义识别事件，得到时间和季节变化', SVG.series + EVENT_TB, { task: '用 90 百分位、持续 5 天的定义识别事件，输出逐年、逐月和逐格点结果', out: ['series', 'hov', 'eventtb', 'code2'], kids: [T('code', 'd1', '运行事件识别', 'detect_mhw.py', 1200, 400, '1,126 次事件', '识别逐格点事件', CODE.detect), T('code', 'd2', '统计逐年逐月日数', '区域平均', 300, 300, '34 年 · 12 月', '汇总时间变化', SVG.hov)] }) },
    { k: 'tool', ...T('code', 'spatial', '计算趋势空间分布', '逐格点线性趋势', 340, 900, '北部增幅更大', '查看趋势的空间差异', SVG.grid, { out: 'grid' }) },
    { k: 'endstep', id: 's3', sum: '趋势 ' + F1 + ' 天/十年 · 北部增幅更大' },
    { k: 'think', secs: 3, text: '趋势很明显。接下来去掉趋势，看年际变化和 ENSO 的关系，并对统计结论做一次审计。' },
    { k: 'say', text: '接下来由数学专家分析年际变化与 ENSO 的关系，并审计统计结论。' },
    { k: 'step', id: 's4', title: '趋势与驱动分析' },
    { k: 'tool', ...T('agent', 'ols', '数学专家', '去趋势后回归分析', 220, 2200, 'r = ' + RS, '分析年际变化与 ENSO 的相关性', SVG.scatter, { task: '去除线性趋势后，估计年热浪日数距平与年平均 ENSO 指数的关系', out: 'scatter', kids: [T('skill', 'o1', 'statsmodels 统计建模', '线性回归', 80, 400, 'R² = ' + R2S + '%', '拟合回归模型', tb3(['参数', '估计值'], [['斜率（天/单位指数）', REG.b.toFixed(1)], ['相关系数 r', RS], ['决定系数 R²', R2S + '%'], ['样本量', '34 年']], '', 1)), T('skill', 'o2', 'AI 统计结论审计', '样本量和置信区间', 60, 300, { t: '1 项需留意', tone: 'warn', src: 'adapter' }, '检查统计结论是否站得住', '样本量足够，但趋势估计没有考虑序列自相关，置信区间可能偏窄。')] }) },
    { k: 'endstep', id: 's4', sum: 'r = ' + RS + ' · R² = ' + R2S + '%' },
    { k: 'review', id: 'g2', gate: '关键计算后检查', short: '计算', secs: 12, checks: ['方法记录', '统计假设'],
      findings: [{ id: 'f1', sev: 'mid', title: '趋势的置信区间可能偏窄', why: '年序列存在自相关，普通最小二乘的区间会偏窄，不足以支持"显著增加"的强度表述。', art: 'series' }],
      checked: '方法记录、统计假设和样本量', unchecked: '驱动过程的物理解释' },
    { k: 'think', secs: 3, text: '这个意见成立。用 Newey-West 稳健标准误重新估计趋势区间，把结果作为新证据。' },
    { k: 'say', text: '评审专家指出趋势区间可能偏窄。我用稳健标准误重新估计，再继续。' },
    { k: 'step', id: 's4b', title: '修正评审发现' },
    { k: 'tool', ...T('skill', 'robust', 'statsmodels 统计建模', 'Newey-West 稳健标准误', 30, 1000, F1 + '（' + LO1 + '–' + HI1 + '）', '回应评审发现，修正趋势的置信区间', CODE.trend + tb3(['估计方式', '趋势（天/十年）', '95% CI'], [['普通最小二乘', F1, (TREND10 - TREND_CI).toFixed(1) + '–' + (TREND10 + TREND_CI).toFixed(1)], ['Newey-West', F1, LO1 + '–' + HI1]], '', 1), { out: 'code3' }) },
    { k: 'endstep', id: 's4b', sum: '区间已修正为 ' + LO1 + '–' + HI1 },
    { k: 'review_fix', id: 'g2', finding: 'f1', tool: 'robust', text: '已改用稳健标准误，趋势 ' + F1 + ' 天/十年，95% CI ' + LO1 + '–' + HI1 + '。' },
    { k: 'say', text: '接下来把本研究的趋势和已发表结果放在一起对比。' },
    { k: 'step', id: 's5', title: '对比已发表结果' },
    { k: 'tool', ...T('skill', 'metaf', 'statsmodels 统计建模', '随机效应合并 · 7 项研究', 40, 1100, '合并 ' + POOL + ' 天/十年', '合并已发表的趋势估计', SVG.forest, { out: 'forest' }) },
    { k: 'endstep', id: 's5', sum: '合并 ' + POOL + ' 天/十年' },
    { k: 'think', secs: 3, text: '可以写报告了。趋势大约 ' + DRAFT_TREND + ' 天/十年，ENSO 是年际变化的主要驱动。次表层没有数据，要写进局限。' },
    { k: 'say', text: '分析完成，开始撰写报告，并准备图表规格和数据可用性声明。' },
    { k: 'step', id: 's6', title: '撰写报告' },
    { k: 'par', tools: [
      T('skill', 'figspec', '科研配图规格生成', '6 张图', 30, 800, '规格已生成', '统一图注、单位和编号', '统一了 6 张图的图注、单位和编号。'),
      T('skill', 'dataav', '数据可用性声明撰写', '3 个数据集', 20, 700, '声明已生成', '说明数据来源和获取方式', '已写入报告的"数据可用性"一节。', { out: ['webplan'] })
    ] },
    { k: 'tool', ...T('code', 'write', '撰写综述报告', 'report.pdf', 180, 1800, '9 页', '生成论文体报告', '报告已生成，共 9 页。', { live: '生成中', out: 'report' }) },
    { k: 'endstep', id: 's6', sum: '报告 9 页 · 6 张图 · 3 张表' },
    { k: 'step', id: 's7', title: '结构与分子示例（演示产物）' },
    { k: 'tool', ...T('mcp', 'esm', 'ESMFold', 'HBA1 · 单链结构预测', 14, 1800, 'pLDDT 94.7', '演示：生成一份蛋白质结构文件', '<p>预测完成：1 条链，142 个残基，平均 pLDDT 94.7。</p>', { out: ['hba1'] }) },
    { k: 'tool', ...T('mcp', 'heme', 'RCSB 化学组分', 'HEM · 理想坐标', 1, 500, '73 个原子', '演示：取得一份小分子三维坐标', '<p>血红素，含 1 个铁原子，73 个原子（含氢）。</p>', { out: ['heme', 'surf'] }) },
    { k: 'endstep', id: 's7', sum: '1 个结构 · 1 个分子' },
    { k: 'think', secs: 2, text: '报告已生成。回答要把结论、依据和局限都讲清楚，并放上关键图表。' },
    { k: 'answer', html:
      '<div class="ans-lead"><h3>主要结论</h3><ul>'
      + '<li>1990–2023 年，南海海洋热浪日数明显增加，趋势为 <span class="rev" data-rev="r1"><del>' + DRAFT_TREND + '</del><ins>' + F1 + '</ins></span> 天/十年（95% CI ' + LO1 + '–' + HI1 + '，' + X('series') + '）。</li>'
      + '<li>增幅在北部海域更大（' + X('grid') + '），事件主要集中在夏季（' + X('hov') + '）。</li>'
      + '<li>去除趋势后，年际变化与 ENSO 正相关（r = ' + RS + '），但现有分析不能确定因果。</li>'
      + '<li>未取得 Argo 剖面，结论仅限于海表。</li></ul></div>'
      + '<h3>1　长期趋势</h3><p>已有观测研究报告南海热浪日数在增加' + C('R1') + '。本研究按逐日 90 百分位阈值、持续至少 5 天的定义' + C('R2') + '识别事件，区域平均的年热浪日数同样呈明显上升（' + X('series') + '）。后 17 年的年均日数约为前 17 年的 ' + (M2 / M1).toFixed(1) + ' 倍（' + X('eventtb') + '）。</p>'
      + fg('eventtb')
      + '<h3>2　空间和季节分布</h3><p>趋势的空间差异明显，北部海域的增幅大于南部（' + X('grid') + '）。从季节看，热浪日数集中在 6–9 月，近年的高值更加集中（' + X('hov') + '）。</p>'
      + '<div class="embed-row">' + fg('grid') + fg('hov') + '</div>'
      + '<h3>3　与 ENSO 的关系</h3><p>为避免长期趋势掩盖年际信号，先去除线性趋势，再对年平均 ENSO 指数做回归：</p>'
      + '<p class="eq">D<sub>t</sub> = β<sub>0</sub> + β<sub>1</sub> · ENSO<sub>t</sub> + ε<sub>t</sub></p>'
      + '<p>斜率 β<sub>1</sub> 为 ' + REG.b.toFixed(1) + ' 天/单位指数（95% CI ' + (REG.b - 1.96 * REG.se).toFixed(1) + '–' + (REG.b + 1.96 * REG.se).toFixed(1) + '），相关系数 r = ' + RS + '（' + X('scatter') + '）。<span class="rev" data-rev="r2"><del>ENSO 是年际变化的主要驱动因素</del><ins>ENSO 可解释约 ' + R2S + '% 的年际方差，但相关分析不能确定因果，其余变化的来源有待过程分析</ins></span>' + C('R3') + C('R4') + '。</p>'
      + fg('scatter')
      + '<blockquote><p>' + REFS.R3.quote + '</p><footer>' + REFS.R3.au + '，' + REFS.R3.y + C('R3') + '</footer></blockquote>'
      + '<p>这段文献也提示，二者的关系可能随年代变化，单一相关系数不足以说明全部情况。</p>'
      + '<h3>4　与已发表结果的比较</h3><p>7 项已发表研究的合并趋势为 ' + POOL + ' 天/十年（95% CI ' + POOL_LO + '–' + POOL_HI + '，' + X('forest') + '），异质性 I² = ' + FOR.i2.toFixed(0) + '%。本研究的估计与合并结果的置信区间' + (TREND10 - TREND_NW <= FOR.hi && TREND10 + TREND_NW >= FOR.lo ? '有重叠' : '没有重叠') + C('R1') + C('R3') + '：</p>'
      + tb3(['估计来源', '趋势（天/十年）', '95% CI', '资料时段'], [['本研究', F1, LO1 + '–' + HI1, '1990–2023'], ['已发表研究合并', POOL, POOL_LO + '–' + POOL_HI, '1982–2020']], '', 1)
      + fg('forest')
      + '<h3>5　方法要点</h3><ol><li><b>数据：</b>海表温度来自 OISST v2.1' + C('R6') + '，大气变量来自 ERA5' + C('R7') + '（' + X('datatb') + '）。</li><li><b>事件识别：</b>基准期为 1990–2019 年，阈值逐日计算。</li><li><b>趋势估计：</b>使用线性回归；序列存在自相关，区间改用 Newey-West 稳健标准误（滞后 2 年）。</li><li><b>文献筛选：</b>按 PRISMA 流程，从 668 条记录中纳入 27 篇（' + X('prisma') + '）。</li></ol>'
      + '<p>趋势估计的核心代码如下，完整脚本在产物中：</p>' + CODE.trend
      + '<h3>6　证据强度与局限</h3>'
      + tb3(['结论', '主要依据', '证据强度'], [['热浪日数长期增加', '观测资料 + 已发表结果', '较强'], ['北部增幅更大', '单一资料的格点趋势', '中等'], ['与 ENSO 正相关', '34 年的相关分析', '中等'], ['次表层也有变化', '1 篇预印本，本研究未验证', '较弱']], '证据强度为本回答的综合判断，不是统计检验结果。', 9)
      + '<div class="callout"><b>需要留意</b><p>本研究未取得 Argo 剖面，只分析海表；已有预印本提示北部海域的事件可能延伸到次表层' + C('R5') + '，这一点无法在本文中验证。线性趋势也未必能概括近年的加速变化。</p></div>'
      + '<h3>下一步建议</h3><ol><li>用 ERA5 热通量做过程分析，判断事件主要由大气还是海洋过程触发' + C('R4') + '。</li><li>重新获取 Argo 剖面，评估次表层变化。</li><li>按年代分段检验 ENSO 关系是否稳定。</li></ol><p>另附三个演示产物，用来查看三维类文件的预览：蛋白质结构 ' + X('hba1') + '、小分子 ' + X('heme') + ' 和优化目标的三维曲面 ' + X('surf') + '。</p><p>另有一份网页形式的产物 ' + X('webplan') + '，可以直接预览排版效果，也可以切换查看源码。</p>' },
    { k: 'artifacts', main: 'report' },
    { k: 'review', id: 'g3', gate: '交付前检查', short: '交付前', final: true, secs: 40, time: '16:42', checks: ['数值核对', '论断强度', '引用溯源'],
      findings: [
        { id: 'r1', sev: 'hi', op: '替换：<del>' + DRAFT_TREND + '</del> → <ins>' + F1 + '</ins>', why: '回答中的 ' + DRAFT_TREND + ' 来自推理文本；计算结果为 ' + F1 + ' 天/十年。', art: 'series', done: '已接受 · 写入证据链 v2，新值来自图 2' },
        { id: 'r2', sev: 'mid', op: '改写：论断强度超出证据', why: '回归只显示相关，且 ENSO 只解释约 ' + R2S + '% 的方差，不能说是"主要驱动"。', art: 'scatter', done: '已拒绝 · 评审发现保持开放，论断标记为「待复核」' }
      ],
      claims: 16, gaps: [{ text: 'Argo 次表层', tool: 'argo' }],
      followText: '已按你的决定保留原句，并将其标记为「待复核」：目前只有相关分析，没有过程证据。需要的话，我可以用 ERA5 热通量做过程分析，或把这条论断移入「局限」一节。',
      followChips: ['用 ERA5 热通量做过程分析', '把这条论断移入「局限」一节'],
      verdicts: { lit1: '有效', lit2: '有效', lit3: '有效', dedupe: '有效', screen: '有效', oisst: '有效', era5: '有效', argo: '未取得', qc: '有效', detect: '有效', spatial: '有效', ols: '有效', robust: '有效', metaf: '有效', write: '已评审' },
      checked: '回答和报告中的数值、论断强度和引用溯源', unchecked: '物理机制的解释、全文的逐句一致性；评审也由 AI 完成，可能有共同盲区' },
    { k: 'done' }
  ];
  ARTS.report = { name: '南海海洋热浪变化与驱动因素.pdf', short: '报告', type: 'doc', ic: 'paper', meta: '9 页', from: ['screen', 'detect', 'spatial', 'ols', 'robust', 'metaf', 'write'], body:
    '<article class="paper"><h1>南海海洋热浪的长期变化及其与 ENSO 的关系（1990–2023）</h1><p class="p-au">书生·端砚 研究智能体</p><p class="p-note">演示内容：数据、文献与期刊均为虚构</p>'
    + '<div class="p-abs"><p><b>摘要：</b>基于逐日海表温度资料，本文识别了 1990–2023 年南海的海洋热浪，并结合已发表结果评估其长期变化。区域平均热浪日数的趋势为 <span class="rev" data-rev="r1"><del>' + DRAFT_TREND + '</del><ins>' + F1 + '</ins></span> 天/十年（95% CI ' + LO1 + '–' + HI1 + '），北部海域增幅更大。去趋势后年际变化与 ENSO 的相关系数为 ' + RS + '。本文未使用次表层资料，结论仅限于海表。</p><p><b>关键词：</b>海洋热浪；南海；长期趋势；ENSO</p></div>'
    + '<h2>1　引言</h2><p>海洋热浪会改变海洋生态系统和区域气候。南海是西太平洋重要的边缘海，已有观测研究报告其热浪日数增加' + C('R1') + '。海洋热浪通常按持续时间和分位阈值定义' + C('R2') + '，其年际变化受 ENSO 调制' + C('R3') + '，潜热通量也可能起重要作用' + C('R4') + '。但不同研究采用的资料和时段不同，结果需要统一比较。</p>'
    + '<h2>2　数据与方法</h2><p>海表温度取自 OISST v2.1' + C('R6') + '，大气变量取自 ERA5' + C('R7') + '（' + X('datatb') + '）。海洋热浪按持续至少 5 天、超过逐日 90 百分位阈值定义' + C('R2') + '，基准期为 1990–2019 年。趋势用线性回归估计，并采用 Newey-West 稳健标准误处理自相关。文献按 PRISMA 流程筛选（' + X('prisma') + '）。</p>' + fg('prisma') + fg('datatb')
    + '<h2>3　结果</h2><h3>3.1　长期趋势与季节特征</h3><p>区域平均热浪日数明显增加（' + X('series') + '），后 17 年的年均日数高于前 17 年（' + X('eventtb') + '），事件主要集中在夏季（' + X('hov') + '）。</p>' + fg('series') + fg('eventtb') + fg('hov')
    + '<h3>3.2　空间分布</h3><p>趋势在北部海域更大（' + X('grid') + '）。</p>' + fg('grid')
    + '<h3>3.3　与 ENSO 的关系</h3><p>去趋势后，年际变化与 ENSO 正相关（r = ' + RS + '，' + X('scatter') + '）。<span class="rev" data-rev="r2"><del>ENSO 是年际变化的主要驱动因素</del><ins>ENSO 可解释约 ' + R2S + '% 的年际方差，但相关分析不能确定因果，其余变化的来源有待过程分析</ins></span>。已有研究认为潜热通量减弱在事件发生中起主要作用' + C('R4') + '。</p>' + fg('scatter')
    + '<h3>3.4　与已发表结果的比较</h3><p>7 项研究的合并趋势为 ' + POOL + ' 天/十年（95% CI ' + POOL_LO + '–' + POOL_HI + '，' + X('forest') + '，' + X('littb') + '），本文估计' + (TREND10 >= FOR.lo && TREND10 <= FOR.hi ? '落在其区间之内' : '偏离其区间，差异可能来自资料和时段的不同') + '。</p>' + fg('forest') + fg('littb')
    + '<h2>4　讨论与局限</h2><p>本文只分析海表，未取得 Argo 剖面，无法验证次表层变化' + C('R5') + '。相关分析不能确定因果，且线性趋势未必能概括近年的加速变化。</p>'
    + '<h2>数据可用性</h2><p>OISST 和 ERA5 为公开数据。分析代码和中间结果包含在本任务的复现包中。</p></article>' };

  /* 约 40 轮的长任务示例：验证长任务下页面是否稳定、影响结果的情况是否还能找到 */
  function buildLong() {
    var out = [], STEPS = ['读取项目文件', '分来源检索', '清洗文献元数据', '抽取实体关系', '构建知识图谱', '批量计算嵌入', '校验社区划分', '整理结果表'];
    var n = 0;
    STEPS.forEach(function (title, si) {
      var sid = 'l' + si, note;
      out.push({ k: 'say', text: '接下来处理「' + title + '」。' });
      out.push({ k: 'step', id: sid, title: title });
      for (var r = 0; r < 5; r++) {
        n += 1;
        var bad = n === 7 || n === 19 || n === 33, warn = n === 13 || n === 26;
        if (bad || warn) note = bad ? '1 处未完成，已换方式' : '1 处没有结果';
        out.push({ k: 'think', secs: 2 + (n % 4), text: '第 ' + n + ' 步：根据上一步的结果判断下一步要做什么。这是示例文字，不代表真实推理，长度足够换行。' });
        out.push({ k: 'tool', id: 'lt' + n, name: title + ' · ' + (r + 1), param: '第 ' + n + ' 批', sim: 4 + (n % 7), ms: 260, purpose: '示例步骤', input: '{ "batch": ' + n + ' }', exec: bad ? 'fail' : 'ok',
          tag: bad ? { t: '未完成', src: 'generic' } : warn ? { t: '没有结果', tone: 'warn', src: 'adapter' } : { t: (n * 13 % 97 + 3) + ' 条', src: 'adapter' },
          result: bad ? '这一步未完成，已换用其他方式。' : '示例结果。', raw: bad ? 'exit 1' : 'ok', run: 'run…' + n, hash: 'hash…' + n, at: '—' });
        if (bad) out.push({ k: 'reroute', text: '第 ' + n + ' 步未完成，改用备用方式' });
      }
      out.push({ k: 'endstep', id: sid, note: note });
    });
    out.push({ k: 'think', secs: 2, text: '全部步骤已完成，整理回答。' });
    out.push({ k: 'answer', html: '<p>这是长任务示例的结束回答。全部 40 步已完成，需要留意的 5 处都可以在上方的过程记录中找到。</p>' });
    out.push({ k: 'review', id: 'lg', gate: '交付前检查', short: '交付前', final: true, secs: 10, checks: ['数值核对', '论断强度', '引用溯源'],
      findings: [], claims: 1, gaps: [], verdicts: {},
      checked: '回答中的数值、论断强度和引用', unchecked: '这是示例内容，没有科学含义' });
    out.push({ k: 'done' });
    return out;
  }

  /* ---------- 蛋白结构示例：人血红蛋白 α 链（HBA1）。结构文件为 ESMFold 公开接口的真实预测结果，B 因子列为 pLDDT（0–1） ---------- */
  var protein = [
    { k: 'think', secs: 3, text: '研究者想看人血红蛋白 α 链的三维结构，并确认血红素结合位点。先从 UniProt 取序列，再用 ESMFold 预测结构，最后在结构上标出两个组氨酸。' },
    { k: 'say', text: '先获取序列，再预测结构并标出血红素结合位点。' },
    { k: 'step', id: 'p1', title: '获取序列并预测结构' },
    { k: 'tool', ...T('mcp', 'uniprot', 'UniProt', 'P69905 · HBA1_HUMAN', 2, 600, '142 aa', '获取人血红蛋白 α 链的标准序列', '<p>MVLSPADKTNVKAAWGKVGAHAGEYGAEALERMFLSFPTTKTYFPHFDLSHGSAQVKGHGKKVADALTNAVAHVDDMPNALSALSDLHAHKLRVDPVNFKLLSHCLLVTLAAHLPAEFTPAVHASLDKFLASVSTVLTSKYR</p>') },
    { k: 'tool', ...T('mcp', 'esm', 'ESMFold', '单链结构预测', 14, 1800, 'pLDDT 94.7', '根据序列预测三维结构', '<p>预测完成：1 条链，142 个残基，平均 pLDDT 94.7（最低 73，位于 N 端）。</p>', { out: ['hba1'] }) },
    { k: 'tool', ...T('mcp', 'heme', 'RCSB 化学组分', 'HEM · 理想坐标', 1, 500, '73 个原子', '取得血红素辅基的三维坐标', '<p>血红素，含 1 个铁原子；两个丙酸基为去质子化形式，共 73 个原子（含氢）。</p>', { out: ['heme', 'surf'] }) },
    { k: 'endstep', id: 'p1', sum: '1 条链 · pLDDT 94.7 · 血红素' },
    { k: 'answer', html: '<p>已得到人血红蛋白 α 链的预测结构（' + X('hba1') + '）。整体置信度很高，平均 pLDDT 94.7，只有 N 端几个残基低于 90。</p><p>与血红素铁配位的两个组氨酸（远端 His58、近端 His87，文件中编号为 59 和 88）都位于高置信区域，已在结构中用橙色侧链标出。打开结构可以旋转查看，并切换为按置信度、光谱或链着色。</p><p>另外取得了它们配位的血红素辅基（' + X('heme') + '），可以单独查看分子结构。</p>' },
    { k: 'artifacts', main: 'hba1' },
    { k: 'done' }
  ];
  /* 同一个蛋白任务，但不指定主产物：结构、分子、曲面同等重要，回答下方只给「查看全部产物」的入口 */
  var proteinAll = protein.map(function (h) { return h.k === 'artifacts' ? { k: 'artifacts' } : h; });
  var quick = [
    { k: 'think', secs: 2, text: '这是一个可以直接回答的问题，不需要调用外部工具。' },
    { k: 'answer', html: '<p>这是快速问答的演示回答，直接给出解释。</p><p>这条回答没有引用文献或数据。如果需要可核查的依据，可以改用研究任务重新提问。</p>' },
    { k: 'done' }
  ];

  /* 工具不够时：先简短回答，再推荐 1–3 个能完成任务的工具（技能 / 连接器 / 智能体），由用户决定是否安装 */
  var recommend = [
    { k: 'think', secs: 3, text: '要拿到可核查的理化性质，需要查询化合物数据库并做性质对比。当前没有安装能查询 PubChem 的技能或连接器，也没有化学方向的智能体，不能按研究流程完成。先给出常识性的参考值，再推荐需要的工具。' },
    { k: 'answer', html: '<p>按常见文献值，阿司匹林的分子量约 180.16，logP 约 1.2，有 1 个氢键供体、4 个氢键受体；布洛芬分子量约 206.28，logP 约 3.97，疏水性明显更强。</p><p>以上是常识性参考值，没有经过数据库核对，不能直接用于报告。要从 PubChem 取得带来源的数据并完成对比，需要下面的工具。安装后点「重新生成」，会按完整流程重新回答。</p>' },
    { k: 'recommend', items: [{ kind: 'skill', id: 161 }, { kind: 'scp', id: 8 }, { kind: 'agent', id: 'chem' }] },
    { k: 'done' }
  ];

  var followup = [
    { k: 'think', secs: 1, text: '收到追问。原型尚未接入模型，这里只演示追问的呈现方式。' },
    { k: 'answer', html: '<p>原型尚未接入模型，暂时无法回答这条追问。接入后，新的步骤和回答会沿用同样的呈现方式。</p>' },
    { k: 'done' }
  ];

  g.CHAT_DEMO = {
    scenarios: { research: research, long: buildLong(), quick: quick, followup: followup, protein: protein, proteinAll: proteinAll, recommend: recommend },
    refs: REFS, arts: ARTS,
    seeds: [
      { id: 'demo-research', proj: '科学研究', title: '南海海洋热浪变化与驱动', text: '分析 1990–2023 年南海海洋热浪的长期变化，评估它与 ENSO 的关系，并和已发表结果对比，输出一份论文体报告。', mode: 'research', att: [{ kind: 'agent', id: 'earth', name: '地球科学专家' }, { kind: 'skill', id: 1042, name: 'statsmodels 统计建模' }, { kind: 'scp', id: 35, name: 'AtmSci-Tool' }], scenario: 'research' },
      { id: 'demo-protein', proj: '生命科学-1', title: '血红蛋白 α 链结构预测', text: '预测人血红蛋白 α 链（HBA1）的三维结构，并在结构上标出血红素结合位点。', mode: 'research', att: [{ kind: 'skill', id: 62, name: 'ESMFold 蛋白结构预测' }, { kind: 'scp', id: 10, name: 'Origene-UniProt' }], scenario: 'protein' },
      { id: 'demo-allarts', proj: '生命科学-1', title: '血红蛋白结构与配体 · 多个产物', text: '预测人血红蛋白 α 链（HBA1）的三维结构，取得血红素配体坐标，并给出结合位点附近的能量曲面。', mode: 'research', att: [{ kind: 'skill', id: 62, name: 'ESMFold 蛋白结构预测' }, { kind: 'scp', id: 10, name: 'Origene-UniProt' }], scenario: 'proteinAll' },
      { id: 'demo-recommend', proj: '通用模板', title: '阿司匹林与布洛芬理化性质', text: '从 PubChem 查询阿司匹林的理化性质（分子量、logP、氢键供受体），并和布洛芬做对比。', mode: 'research', scenario: 'recommend' },
      { id: 'demo-long', proj: '通用模板', title: '长任务示例 · 40 步', text: '用一个约 40 步、带未完成步骤的任务，展示长任务的呈现方式。', mode: 'research', scenario: 'long', quota: 'low' }
    ]
  };
})(window);
