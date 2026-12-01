/* chat-demo.js — 对话页的演示脚本（全部为虚构内容，不代表真实检索或计算结果）
   每条脚本是一组高层步骤，由 assets/chat.js 编译成原子事件流后回放：
   say 旧版旁白（仅用于保持已保存的事件索引）/ turn 新一轮提问 / think 思考 / step 步骤分组 / tool 工具调用 / par 并行调用 / reroute 改道 / confirm 确认点 / endstep 步骤组结束
   answer 最终回答 / artifacts 产物 / done 结束
   工具若包含 code（name、language、source），展开时展示实际执行的代码。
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
  function X(id, label) { return '<a class="xref" role="button" tabindex="0" data-art="' + id + '">' + (label || ARTS[id].short) + '</a>'; }
  function C(id) { return '<a class="cite" data-ev="' + id + '">' + id + '</a>'; }

  /* 演示引用链接到实际的数据和论文页面。 */
  var REFS = {
    R1: { kind: 'paper', au: 'Li Y, Ren G, Wang Q, et al', title: 'Marine Heatwaves in the South China Sea: Tempo-Spatial Pattern and Its Association with Large-Scale Circulation', j: 'Remote Sensing', y: 2022, v: '14(22)', p: '5829', doi: '10.3390/rs14225829', tp: 'J', type: '观测研究', url: 'https://www.mdpi.com/2072-4292/14/22/5829', tool: 'lit1',
      excerpt: '研究基于卫星海表温度资料分析了 1982—2020 年南海暖季海洋热浪。2010 年以来，热浪发生得更频繁、持续时间更长，严重程度也有所增加。（节译）' },
    R2: { kind: 'paper', au: 'Hobday A J, Alexander L V, Perkins S E, et al', title: 'A hierarchical approach to defining marine heatwaves', j: 'Progress in Oceanography', y: 2016, v: '141', p: '227-238', doi: '10.1016/j.pocean.2015.12.014', tp: 'J', type: '方法研究', url: 'https://pure.uhi.ac.uk/en/publications/a-hierarchical-approach-to-defining-marine-heatwaves/', tool: 'lit2',
      excerpt: '研究建议用 30 年基准期的第 90 百分位数设定阈值，并将连续至少 5 天超过该阈值的暖事件定义为海洋热浪。（节译）' },
    R3: { kind: 'paper', au: '彭晓萌, 于溢, 马文涛, 等', title: '南海海洋热浪面积特征及其影响因素研究', j: '海洋学研究', y: 2024, v: '42(4)', p: '21-33', doi: '10.3969/j.issn.1001-909X.2024.04.003', tp: 'J', type: '观测研究', url: 'https://hyxyj.sio.org.cn/CN/10.3969/j.issn.1001-909X.2024.04.003', tool: 'lit1',
      excerpt: '厄尔尼诺时期Ⅲ类海洋热浪事件持续时间比拉尼娜时期长2 d。' },
    R4: { kind: 'paper', au: 'Xie B, Sun H, Liu T, et al', title: 'Formation of record-breaking 2015/2016 winter marine heatwave in the northwest South China Sea', j: 'Frontiers in Marine Science', y: 2025, v: '12', p: '1671389', doi: '10.3389/fmars.2025.1671389', tp: 'J', type: '再分析研究', url: 'https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2025.1671389/full', tool: 'lit2',
      excerpt: '研究分析了南海西北部的冬季海洋热浪，指出减弱的季风、上层海洋环流和中尺度涡旋参与了极端事件的形成与增强。（节译）' },
    R5: { kind: 'paper', au: 'Gao F, Liu C, Zhai F, et al', title: 'The spatiotemporal characteristics and driving mechanisms of subsurface marine heatwaves in the Xisha Region', j: 'Frontiers in Marine Science', y: 2024, v: '11', p: '1399096', doi: '10.3389/fmars.2024.1399096', tp: 'J', type: '再分析研究', url: 'https://www.frontiersin.org/journals/marine-science/articles/10.3389/fmars.2024.1399096/full', tool: 'lit3',
      excerpt: '研究用 1992—2021 年的 ECCO2 温度资料分析西沙海域的次表层热浪，发现其强度在约 100 米深处达到峰值。（节译）' },
    R6: { kind: 'web', title: 'Optimum Interpolation Sea Surface Temperature (OISST)', site: 'NOAA 国家环境信息中心', url: 'https://www.ncei.noaa.gov/products/optimum-interpolation-sst', tp: 'DS/OL', type: '数据集', tool: 'oisst',
      excerpt: 'NOAA 将卫星、船舶、浮标和 Argo 的海表温度观测整合到全球 0.25° 网格，每日更新。网格空缺通过插值补齐，卫星和船舶观测以浮标观测为参照，减少不同观测平台之间的偏差。2.1 版改进了 2016 年以来数据的质量，并提供温度距平及误差估计等配套数据。（节译）' },
    R7: { kind: 'web', title: 'ERA5 hourly data on single levels from 1940 to present', site: 'Copernicus Climate Data Store', url: 'https://cds.climate.copernicus.eu/datasets/reanalysis-era5-single-levels?tab=overview', tp: 'DS/OL', type: '数据集', tool: 'era5',
      excerpt: 'ECMWF 的第五代全球再分析数据集，自 1940 年起提供大气、陆面和海浪等变量的逐小时估计。（节译）' },
    R8: { kind: 'paper', au: 'Oliver E C J, Donat M G, Burrows M T, et al', title: 'Longer and more frequent marine heatwaves over the past century', j: 'Nature Communications', y: 2018, v: '9(1)', doi: '10.1038/s41467-018-03732-9', tp: 'J', site: 'NOAA 文献库', url: 'https://repository.library.noaa.gov/view/noaa/64806',
      excerpt: '研究利用卫星与现场观测等温度记录，估计 1925 至 2016 年间全球海洋热浪的频次和持续时间分别增加了 34% 和 17%。（节译）' }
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
    { k: 'review', id: 'g1', gate: '阶段评审', short: '计划', secs: 8, checks: ['计划适配', '数据覆盖'],  checked: '研究问题、计划步骤和数据覆盖', unchecked: '尚无结果，不检查数值和结论' },
    { k: 'endstep', id: 's0', sum: '南海 · 1990–2023' },
    { k: 'think', secs: 4, text: '计划通过。先做文献部分：三个来源可以同时查，去重后交给地球科学专家按纳入标准筛选。' },
    { k: 'say', text: '先做系统检索：同时查三个文献来源，去重后由地球科学专家按纳入标准筛选。' },
    { k: 'step', id: 's1', title: '检索并筛选相关文献' },
    { k: 'par', tools: [
      T('mcp', 'lit1', 'Sciverse', 'marine heatwave · South China Sea', 18, 1500, '341 篇', '检索主要期刊论文', '<ul class="res-list"><li><b>' + REFS.R1.title + '</b><span>' + REFS.R1.au + ' · <i>' + REFS.R1.j + '</i> · ' + REFS.R1.y + '</span></li><li><b>' + REFS.R3.title + '</b><span>' + REFS.R3.au + ' · <i>' + REFS.R3.j + '</i> · ' + REFS.R3.y + '</span></li></ul><p class="tnote">预览 2 篇，共 341 篇。</p>'),
      T('mcp', 'lit2', 'Scholar-KG', '多学科补充检索', 12, 1100, '214 篇', '补充定义、方法和机制研究', '<ul class="res-list"><li><b>' + REFS.R2.title + '</b><span>' + REFS.R2.au + ' · <i>' + REFS.R2.j + '</i> · ' + REFS.R2.y + '</span></li><li><b>' + REFS.R4.title + '</b><span>' + REFS.R4.au + ' · <i>' + REFS.R4.j + '</i> · ' + REFS.R4.y + '</span></li></ul><p class="tnote">预览 2 篇，共 214 篇。</p>'),
      T('mcp', 'lit3', 'SciGraph-Earth', '海洋热浪 · 南海', 9, 800, '113 篇', '从地球科学知识图谱补充次表层研究', '<ul class="res-list"><li><b>' + REFS.R5.title + '</b><span>' + REFS.R5.au + ' · <i>' + REFS.R5.j + '</i> · ' + REFS.R5.y + '</span></li></ul><p class="tnote">预览 1 篇，共 113 篇。</p>')
    ] },
    { k: 'tool', ...T('code', 'dedupe', '合并去重', '按 DOI 和规范化标题', 3, 700, '492 篇 · 去重 176', '合并三个来源并去除重复记录', CODE.dedupe + '<p class="tnote">输入 668 条，去除 176 条重复，保留 492 条。</p>', { out: 'code1' }) },
    { k: 'tool', ...T('agent', 'screen', '地球科学专家', '按纳入标准筛选文献', 640, 2600, '纳入 27 篇', '筛选标题摘要和全文，提取研究特征', SVG.prisma + LIT_TB, { task: '按"南海区域、观测或再分析、给出海洋热浪指标"三项标准筛选 492 条记录', out: ['prisma', 'littb'], kids: [T('skill', 'sc1', '文献筛选', '标题和摘要', 300, 300, '保留 61 篇', '排除不相关记录', '排除 431 条，保留 61 篇进入全文评估。'), T('skill', 'sc2', '全文评估', '61 篇', 280, 300, '纳入 27 篇', '评估全文是否符合标准', '排除 34 篇：26 篇无南海分区结果，8 篇为综述。'), T('code', 'sc3', '提取研究特征', '27 篇', 60, 200, '7 项可对比', '提取资料、时段和趋势估计', '7 项研究给出南海趋势及不确定性。')] }) },
    { k: 'endstep', id: 's1', sum: '纳入 27 篇 · 7 项可对比' },
    { k: 'think', secs: 3, text: '文献部分完成。接下来取数据：海温用 OISST，大气和热通量用 ERA5，次表层用 Argo 剖面。' },
    { k: 'say', text: '文献筛选完成。接下来获取海温、大气和次表层数据，并做质量控制。' },
    { k: 'step', id: 's2', title: '获取数据并检查质量' },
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
    { k: 'legacy_confirmation' }, // 保留旧演示确认卡的事件位置，以便恢复已保存的进度。
    { k: 'tool', ...T('agent', 'detect', 'EarthLink', '区域平均与逐格点识别', 2400, 2800, '趋势 ' + F1 + ' 天/十年', '按统一定义识别事件，得到时间和季节变化', SVG.series + EVENT_TB, { task: '用 90 百分位、持续 5 天的定义识别事件，输出逐年、逐月和逐格点结果', out: ['series', 'hov', 'eventtb', 'code2'], kids: [T('code', 'd1', '运行事件识别', 'detect_mhw.py', 1200, 400, '1,126 次事件', '识别逐格点事件', CODE.detect), T('code', 'd2', '统计逐年逐月日数', '区域平均', 300, 300, '34 年 · 12 月', '汇总时间变化', SVG.hov)] }) },
    { k: 'tool', ...T('code', 'spatial', '计算趋势空间分布', '逐格点线性趋势', 340, 900, '北部增幅更大', '查看趋势的空间差异', SVG.grid, { out: 'grid' }) },
    { k: 'endstep', id: 's3', sum: '趋势 ' + F1 + ' 天/十年 · 北部增幅更大' },
    { k: 'think', secs: 3, text: '趋势很明显。接下来去掉趋势，看年际变化和 ENSO 的关系，并对统计结论做一次审计。' },
    { k: 'say', text: '接下来由数学专家分析年际变化与 ENSO 的关系，并审计统计结论。' },
    { k: 'step', id: 's4', title: '分析趋势及其与 ENSO 的关系' },
    { k: 'tool', ...T('agent', 'ols', '数学专家', '去趋势后回归分析', 220, 2200, 'r = ' + RS, '分析年际变化与 ENSO 的相关性', SVG.scatter, { task: '去除线性趋势后，估计年热浪日数距平与年平均 ENSO 指数的关系', out: 'scatter', kids: [T('skill', 'o1', 'statsmodels 统计建模', '线性回归', 80, 400, 'R² = ' + R2S + '%', '拟合回归模型', tb3(['参数', '估计值'], [['斜率（天/单位指数）', REG.b.toFixed(1)], ['相关系数 r', RS], ['决定系数 R²', R2S + '%'], ['样本量', '34 年']], '', 1)), T('skill', 'o2', 'AI 统计结论审计', '样本量和置信区间', 60, 300, { t: '1 项需留意', tone: 'warn', src: 'adapter' }, '检查统计结论是否站得住', '样本量足够，但趋势估计没有考虑序列自相关，置信区间可能偏窄。')] }) },
    { k: 'endstep', id: 's4', sum: 'r = ' + RS + ' · R² = ' + R2S + '%' },
    { k: 'review', id: 'g2', gate: '阶段评审', short: '计算', secs: 12, checks: ['方法记录', '统计假设'],
      findings: [{ id: 'f1', sev: 'mid', reviewKind: 'notice', title: '趋势的置信区间可能偏窄', why: '普通最小二乘估计未考虑年序列的自相关，趋势的置信区间可能偏窄。', art: 'series' }],
      checked: '方法记录、统计假设和样本量', unchecked: '驱动过程的物理解释' },
    { k: 'think', secs: 3, text: '这个意见成立。用 Newey-West 稳健标准误重新估计趋势区间，把结果作为新证据。' },
    { k: 'say', text: '评审专家指出趋势区间可能偏窄。我用稳健标准误重新估计，再继续。' },
    { k: 'step', id: 's4b', title: '修正评审发现' },
    { k: 'tool', ...T('skill', 'robust', 'statsmodels 统计建模', 'Newey-West 稳健标准误', 30, 1000, F1 + '（' + LO1 + '–' + HI1 + '）', '回应评审发现，修正趋势的置信区间', CODE.trend + tb3(['估计方式', '趋势（天/十年）', '95% CI'], [['普通最小二乘', F1, (TREND10 - TREND_CI).toFixed(1) + '–' + (TREND10 + TREND_CI).toFixed(1)], ['Newey-West', F1, LO1 + '–' + HI1]], '', 1), { out: 'code3' }) },
    { k: 'endstep', id: 's4b', sum: '区间更新为 ' + LO1 + '–' + HI1 },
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
    { k: 'tool_request', id: 'esm' },
    { k: 'tool', ...T('mcp', 'esm', 'ESMFold', 'HBA1 · 单链结构预测', 14, 1800, 'pLDDT 94.7', '演示：生成一份蛋白质结构文件', '<p>预测完成：1 条链，142 个残基，平均 pLDDT 94.7。</p>', { out: ['hba1'] }) },
    { k: 'tool', ...T('mcp', 'heme', 'RCSB 化学组分', 'HEM · 理想坐标', 1, 500, '73 个原子', '演示：取得一份小分子三维坐标', '<p>血红素，含 1 个铁原子，73 个原子（含氢）。</p>', { out: ['heme', 'surf'] }) },
    { k: 'endstep', id: 's7' },
    { k: 'think', secs: 2, text: '报告已生成。回答要把结论、依据和局限都讲清楚，并放上关键图表。' },
    { k: 'answer', stream: true, html:
      '<div class="ans-lead"><h3>主要结论</h3><ul>'
      + '<li>1990–2023 年，南海海洋热浪日数明显增加，趋势为 <span class="rev" data-rev="r1"><del>' + DRAFT_TREND + '</del><ins>' + F1 + '</ins></span> 天/十年（95% CI ' + LO1 + '–' + HI1 + '，' + X('series') + '）。</li>'
      + '<li>增幅在北部海域更大（' + X('grid') + '），事件主要集中在夏季（' + X('hov') + '）。</li>'
      + '<li>去除趋势后，年际变化与 ENSO 正相关（r = ' + RS + '），但现有分析不能确定因果。</li>'
      + '<li>未取得 Argo 剖面，结论仅限于海表。</li></ul></div>'
      + '<h3>1　长期趋势</h3><p>已有观测研究发现，南海暖季海洋热浪更频繁、持续更久' + C('R1') + '。本研究按逐日 90 百分位阈值、持续至少 5 天的定义' + C('R2') + '识别事件，区域平均的年热浪日数同样呈明显上升（' + X('series') + '）。后 17 年的年均日数约为前 17 年的 ' + (M2 / M1).toFixed(1) + ' 倍（' + X('eventtb') + '）。</p>'
      + fg('eventtb')
      + '<h3>2　空间和季节分布</h3><p>趋势的空间差异明显，北部海域的增幅大于南部（' + X('grid') + '）。从季节看，热浪日数集中在 6–9 月，近年的高值更加集中（' + X('hov') + '）。</p>'
      + '<div class="embed-row">' + fg('grid') + fg('hov') + '</div>'
      + '<h3>3　与 ENSO 的关系</h3><p>为避免长期趋势掩盖年际信号，先去除线性趋势，再对年平均 ENSO 指数做回归：</p>'
      + '<p class="eq">D<sub>t</sub> = β<sub>0</sub> + β<sub>1</sub> · ENSO<sub>t</sub> + ε<sub>t</sub></p>'
      + '<p>斜率 β<sub>1</sub> 为 ' + REG.b.toFixed(1) + ' 天/单位指数（95% CI ' + (REG.b - 1.96 * REG.se).toFixed(1) + '–' + (REG.b + 1.96 * REG.se).toFixed(1) + '），相关系数 r = ' + RS + '（' + X('scatter') + '）。<span class="rev" data-rev="r2"><del>ENSO 是年际变化的主要驱动因素</del><ins>ENSO 可解释约 ' + R2S + '% 的年际方差，但相关分析不能确定因果，其余变化的来源有待过程分析</ins></span>' + C('R3') + C('R4') + '。</p>'
      + fg('scatter')
      + '<blockquote><p>' + REFS.R3.excerpt + '</p><footer>' + REFS.R3.au + '，' + REFS.R3.y + C('R3') + '</footer></blockquote>'
      + '<p>这项研究也提示，比较不同 ENSO 位相时，可以进一步核对热浪持续时间的差异。</p>'
      + '<h3>4　与已发表结果的比较</h3><p>7 项文献记录的演示合并趋势为 ' + POOL + ' 天/十年（95% CI ' + POOL_LO + '–' + POOL_HI + '，' + X('forest') + '），异质性 I² = ' + FOR.i2.toFixed(0) + '%。本研究的估计与合并结果的置信区间' + (TREND10 - TREND_NW <= FOR.hi && TREND10 + TREND_NW >= FOR.lo ? '有重叠' : '没有重叠') + '：</p>'
      + tb3(['估计来源', '趋势（天/十年）', '95% CI', '资料时段'], [['本研究', F1, LO1 + '–' + HI1, '1990–2023'], ['已发表研究合并', POOL, POOL_LO + '–' + POOL_HI, '1982–2020']], '', 1)
      + fg('forest')
      + '<h3>5　方法要点</h3><ol><li><b>数据：</b>海表温度来自 OISST v2.1' + C('R6') + '，大气变量来自 ERA5' + C('R7') + '（' + X('datatb') + '）。</li><li><b>事件识别：</b>基准期为 1990–2019 年，阈值逐日计算。</li><li><b>趋势估计：</b>使用线性回归；序列存在自相关，区间改用 Newey-West 稳健标准误（滞后 2 年）。</li><li><b>文献筛选：</b>按 PRISMA 流程，从 668 条记录中纳入 27 篇（' + X('prisma') + '）。</li></ol>'
      + '<p>趋势估计的核心代码如下，完整脚本在产物中：</p>' + CODE.trend
      + '<h3>6　证据强度与局限</h3>'
      + tb3(['结论', '主要依据', '证据强度'], [['热浪日数长期增加', '观测资料 + 已发表结果', '较强'], ['北部增幅更大', '单一资料的格点趋势', '中等'], ['与 ENSO 正相关', '34 年的相关分析', '中等'], ['次表层也有变化', '已有再分析研究，本研究未验证', '较弱']], '证据强度为本回答的综合判断，不是统计检验结果。', 9)
      + '<div class="callout"><b>需要留意</b><p>本研究未取得 Argo 剖面，只分析海表。已有研究用再分析资料识别了西沙海域的次表层海洋热浪' + C('R5') + '，这一点无法在本文中验证。线性趋势也未必能概括近年的加速变化。</p></div>'
      + '<h3>下一步建议</h3><ol><li>用 ERA5 热通量做过程分析，判断事件主要由大气还是海洋过程触发' + C('R4') + '。</li><li>重新获取 Argo 剖面，评估次表层变化。</li><li>按年代分段检验 ENSO 关系是否稳定。</li></ol><p>另附三个演示产物，用来查看三维类文件的预览：蛋白质结构 ' + X('hba1') + '、小分子 ' + X('heme') + ' 和优化目标的三维曲面 ' + X('surf') + '。</p><p>另有一份网页形式的产物 ' + X('webplan') + '，可以直接预览排版效果，也可以切换查看源码。</p>' },
    { k: 'artifacts', main: 'report' },
    { k: 'review', id: 'g3', gate: '交付前检查', short: '交付前', final: true, secs: 40, time: '16:42', checks: ['数值核对', '论断强度', '引用溯源'],

      findings: [
        { id: 'r1', sev: 'hi', reviewKind: 'correction', title: '热浪日数趋势数值', before: '年热浪日数的趋势为 ' + DRAFT_TREND + ' 天/十年。', after: '年热浪日数的趋势为 ' + F1 + ' 天/十年。', evidenceTrail: [
          { title: '需要修正的数值', verdict: 'difference', summary: '回答的主要结论与报告摘要需要采用核对后的趋势数值。', differences: [{ label: '年热浪日数趋势', before: DRAFT_TREND + ' 天/十年', reference: F1 + ' 天/十年', delta: '原文高出 ' + (Number(DRAFT_TREND) - Number(F1)).toFixed(1) + ' 天/十年' }] },
          { title: '趋势计算记录', verdict: 'match', summary: '趋势 ' + F1 + ' 天/十年，95% CI ' + LO1 + '–' + HI1 + '。', method: '核对 Newey–West 稳健估计记录中的趋势数值、单位和区间。', tools: ['robust'] },
          { title: '报告图 2', verdict: 'match', summary: '图中标注 ' + F1 + ' 天/十年，与计算记录一致。', art: 'series' }
        ], why: '原文为 ' + DRAFT_TREND + ' 天/十年，计算记录和图 2 均为 ' + F1 + ' 天/十年。', art: 'series' },
        { id: 'r2', sev: 'hi', reviewKind: 'correction', title: 'ENSO 的因果表述超出证据', before: 'ENSO 是年际变化的主要驱动因素。', after: 'ENSO 可解释约 ' + R2S + '% 的年际方差，但相关分析不能确定因果，其余变化的来源有待过程分析。', evidenceTrail: [
          { title: '需要修正的论断', verdict: 'difference', summary: '将回答和报告中的主要驱动结论改为相关性结论。', differences: [{ label: '与 ENSO 的关系', before: 'ENSO 是年际变化的主要驱动因素。', reference: '去趋势后，年际变化与 ENSO 正相关。' }] },
          { title: '回归分析记录', verdict: 'match', summary: '去趋势回归显示正相关（r = ' + RS + '），模型解释约 ' + R2S + '% 的年际方差，样本覆盖 34 年。', tools: ['o1'], art: 'scatter' }
        ], why: '回答和报告将 ENSO 写成主要驱动因素。现有回归只支持相关关系。', art: 'scatter' }
      ],
      appliedRevisions: {
        r1: { text: '已将回答和报告摘要中的趋势从 ' + DRAFT_TREND + ' 更正为 ' + F1 + ' 天/十年，与计算记录和图 2 一致。', artifactIds: ['report'] },
        r2: { text: '已将回答和报告中的主要驱动结论改为相关性结论，并说明了证据边界。', artifactIds: ['report'] }
      },
      verificationNotes: [
        { title: 'ENSO 的驱动机制', text: '现有分析量化了相关性。识别具体驱动机制还需补充热通量等过程证据。' },
        { title: '次表层热浪变化', text: '本次未取得 Argo 剖面，核对范围限于海表。次表层变化仍需用剖面数据验证。' }
      ],
      verifiedResult: { text: '趋势计算记录与图 2 均为 ' + F1 + ' 天/十年。' },
      verdicts: { lit1: '有效', lit2: '有效', lit3: '有效', dedupe: '有效', screen: '有效', oisst: '有效', era5: '有效', argo: '未取得', qc: '有效', detect: '有效', spatial: '有效', ols: '有效', robust: '有效', metaf: '有效', write: '已评审' },
      checked: '回答和报告中的趋势数值、ENSO 回归能支持的论断及引用出处。', unchecked: 'ENSO 驱动的物理机制、次表层变化、报告全文逐句一致性。' },
    { k: 'done' }
  ];
  ARTS.report = { name: '南海海洋热浪变化与驱动因素.pdf', short: '报告', type: 'doc', ic: 'paper', meta: '9 页', from: ['screen', 'detect', 'spatial', 'ols', 'robust', 'metaf', 'write'], body:
    '<article class="paper"><h1>南海海洋热浪的长期变化及其与 ENSO 的关系（1990–2023）</h1><p class="p-au">书生·端砚 研究智能体</p><p class="p-note">演示内容：分析数据和结果为模拟，引用链接指向公开来源。</p>'
    + '<div class="p-abs"><p><b>摘要：</b>基于逐日海表温度资料，本文识别了 1990–2023 年南海的海洋热浪，并结合已发表结果评估其长期变化。区域平均热浪日数的趋势为 <span class="rev" data-rev="r1"><del>' + DRAFT_TREND + '</del><ins>' + F1 + '</ins></span> 天/十年（95% CI ' + LO1 + '–' + HI1 + '），北部海域增幅更大。去趋势后年际变化与 ENSO 的相关系数为 ' + RS + '。本文未使用次表层资料，结论仅限于海表。</p><p><b>关键词：</b>海洋热浪；南海；长期趋势；ENSO</p></div>'
    + '<h2>1　引言</h2><p>海洋热浪会改变海洋生态系统和区域气候。南海是西太平洋重要的边缘海，已有观测研究发现其暖季海洋热浪更频繁、持续更久' + C('R1') + '。海洋热浪通常按持续时间和分位阈值定义' + C('R2') + '，其年际变化受 ENSO 调制' + C('R3') + '，潜热通量也可能起重要作用' + C('R4') + '。但不同研究采用的资料和时段不同，结果需要统一比较。</p>'
    + '<h2>2　数据与方法</h2><p>海表温度取自 OISST v2.1' + C('R6') + '，大气变量取自 ERA5' + C('R7') + '（' + X('datatb') + '）。海洋热浪按持续至少 5 天、超过逐日 90 百分位阈值定义' + C('R2') + '，基准期为 1990–2019 年。趋势用线性回归估计，并采用 Newey-West 稳健标准误处理自相关。文献按 PRISMA 流程筛选（' + X('prisma') + '）。</p>' + fg('prisma') + fg('datatb')
    + '<h2>3　结果</h2><h3>3.1　长期趋势与季节特征</h3><p>区域平均热浪日数明显增加（' + X('series') + '），后 17 年的年均日数高于前 17 年（' + X('eventtb') + '），事件主要集中在夏季（' + X('hov') + '）。</p>' + fg('series') + fg('eventtb') + fg('hov')
    + '<h3>3.2　空间分布</h3><p>趋势在北部海域更大（' + X('grid') + '）。</p>' + fg('grid')
    + '<h3>3.3　与 ENSO 的关系</h3><p>去趋势后，年际变化与 ENSO 正相关（r = ' + RS + '，' + X('scatter') + '）。<span class="rev" data-rev="r2"><del>ENSO 是年际变化的主要驱动因素</del><ins>ENSO 可解释约 ' + R2S + '% 的年际方差，但相关分析不能确定因果，其余变化的来源有待过程分析</ins></span>。南海西北部的个案研究显示，海洋向大气释放的潜热减少可促进热浪形成' + C('R4') + '。</p>' + fg('scatter')
    + '<h3>3.4　与已发表结果的比较</h3><p>7 项研究的合并趋势为 ' + POOL + ' 天/十年（95% CI ' + POOL_LO + '–' + POOL_HI + '，' + X('forest') + '，' + X('littb') + '），本文估计' + (TREND10 >= FOR.lo && TREND10 <= FOR.hi ? '落在其区间之内' : '偏离其区间，差异可能来自资料和时段的不同') + '。</p>' + fg('forest') + fg('littb')
    + '<h2>4　讨论与局限</h2><p>本文只分析海表，未取得 Argo 剖面，无法验证次表层变化' + C('R5') + '。相关分析不能确定因果，且线性趋势未必能概括近年的加速变化。</p>'
    + '<h2>数据可用性</h2><p>OISST 和 ERA5 为公开数据。分析代码和中间结果包含在本任务的复现包中。</p></article>' };

  /* 多文件修订示例复用南海任务现有的报告和独立图表预览。 */
  var releaseId = 'release-files';
  var releaseBefore = '报告已更新，配套图表仍沿用上一批版本。';
  var releaseAfter = '报告、6 张图和 3 张表均已同步至本次交付版本。';
  var researchWithRevisionFiles = research.map(function (event) {
    if (event.k === 'answer') {
      var note = '<p><b>交付版本</b>　<span class="rev" data-rev="' + releaseId + '"><del>' + releaseBefore + '</del><ins>' + releaseAfter + '</ins></span></p>';
      var context = '<p>全球海洋热浪的长期变化可参考已有研究' + C('R8') + '。</p>';
      return { ...event, html: event.html.replace('<h3>1　长期趋势</h3>', function (heading) { return note + heading; }).replace('<h3>下一步建议</h3>', function (heading) { return context + heading; }) };
    }
    if (event.k !== 'review' || !event.final) return event;
    var finding = {
      id: releaseId, sev: 'mid', reviewKind: 'correction',
      title: '报告和配套图表的交付版本需同步',
      why: '报告完成修订后，单独交付的图表仍沿用上一批版本说明。',
      after: releaseAfter,
      evidenceTrail: [{
        title: '交付文件的版本说明', verdict: 'difference',
        summary: '报告、6 张图和 3 张表需要使用同一批交付版本。',
        differences: [{ label: '交付批次', before: releaseBefore, reference: '报告和配套图表使用同一批交付版本' }]
      }]
    };
    return {
      ...event,
      findings: [event.findings[0], finding].concat(event.findings.slice(1)),
      appliedRevisions: {
        ...event.appliedRevisions,
        [releaseId]: {
          text: '已同步报告、6 张图和 3 张表的交付版本说明。',
          artifactIds: ['report', 'prisma', 'series', 'hov', 'grid', 'scatter', 'forest', 'datatb', 'littb', 'eventtb']
        }
      }
    };
  });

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

  /* 纯问答示例：只返回正文，不生成工具、执行步骤、评审或产物事件。
     与其他演示一致，Markdown 的排版结果使用现有回答组件直接呈现。 */
  var inkstoneIntro = [
    { k: 'answer', html:
      '<h1>什么是书生·端砚？</h1>'
      + '<p><strong>书生·端砚是一位面向科研工作的 AI 助手。</strong>你可以和它讨论概念、梳理思路、阅读材料，也可以围绕一个课题持续整理资料、分析问题和撰写内容。</p>'
      + '<blockquote><p>从一个问题开始，把零散的想法，慢慢整理成可以继续推进的研究工作。</p></blockquote>'
      + '<h2>它可以帮你做什么？</h2>'
      + '<ul><li><strong>理解知识：</strong>解释专业概念、比较不同方法，用适合你的方式讲清楚。</li>'
      + '<li><strong>整理材料：</strong>提炼论文要点、归纳讨论记录，把长篇内容整理成清晰的结构。</li>'
      + '<li><strong>辅助分析：</strong>讨论研究假设、拆解分析步骤、编写和解释代码。</li>'
      + '<li><strong>组织表达：</strong>起草研究计划、润色段落、整理汇报提纲。</li></ul>'
      + '<h2>第一次使用，怎么开始？</h2>'
      + '<ol><li><strong>先说目标。</strong>你想理解一个概念，还是完成一份材料？</li>'
      + '<li><strong>补充必要背景。</strong>说明研究方向、已有信息和希望采用的表达方式。<ul><li>有材料时，可以上传文件，或用 <code class="md-c">@</code> 引用任务里的文件。</li><li>想使用特定能力时，可以用 <code class="md-c">/</code> 选择技能或连接器。</li></ul></li>'
      + '<li><strong>继续追问。</strong>可以直接说“举个例子”“再简短一些”或“换成适合汇报的表达”。</li></ol>'
      + '<h3>一个可以直接参考的提问</h3>'
      + code('提问示例', 'text', '请向一位刚入门的研究生解释什么是大语言模型。\n先用一句话概括，再列出三个关键概念，\n最后用一个日常生活中的例子帮助理解。\n要求：少用术语，控制在 500 字以内。')
      + '<h2>按什么方式组织你的工作？</h2>'
      + tb3(['你的需要', '可以这样开始'], [
        ['临时了解一个问题', '新建任务，直接提问并继续追问。'],
        ['持续推进同一个课题', '建立项目，把相关任务放在一起。'],
        ['围绕材料展开讨论', '上传文件，并说明希望提取、比较或改写的内容。']
      ], '', 2)
      + '<hr><h2>让回答更贴近你的预期</h2>'
      + '<p>不必一次写出完美的问题。先讲清楚<em>你现在最想解决什么</em>，再通过对话逐步补充。发送前，可以快速检查：</p>'
      + '<ul class="md-tasks"><li class="md-task is-done"><span class="md-box" role="img" aria-label="已完成"></span><span>说明要解决的问题或希望得到的结果</span></li>'
      + '<li class="md-task is-done"><span class="md-box" role="img" aria-label="已完成"></span><span>补充必要背景和参考材料</span></li>'
      + '<li class="md-task"><span class="md-box" role="img" aria-label="待完成"></span><span>补充篇幅、格式或面向的读者</span></li></ul>'
      + '<p>例如，把 <del>帮我写点东西</del> 改为：<strong>“帮我起草一份面向课题组的研究计划，包含目标、方法和时间安排。”</strong></p>'
    },
    { k: 'done' }
  ];

  /* 工具不够时：先简短回答，再推荐 1–3 个能完成任务的工具（技能 / 连接器 / 智能体），由用户决定是否安装 */
  var recommend = [
    { k: 'think', secs: 3, text: '要拿到可核查的理化性质，需要查询化合物数据库并做性质对比。当前没有安装能查询 PubChem 的技能或连接器，先给出常识性的参考值，再推荐需要的工具。' },
    { k: 'answer', html: '<p>按常见文献值，阿司匹林的分子量约 180.16，logP 约 1.2，有 1 个氢键供体、4 个氢键受体；布洛芬分子量约 206.28，logP 约 3.97，疏水性明显更强。</p><p>以上是常识性参考值，没有经过数据库核对，不能直接用于报告。要从 PubChem 取得带来源的数据并完成对比，需要下面的工具。安装后点「重新生成」，会按完整流程重新回答。</p>' },
    { k: 'recommend', items: [{ kind: 'skill', id: 161 }, { kind: 'scp', id: 8 }] },
    { k: 'done' }
  ];

  var followup = [
    { k: 'think', secs: 1, text: '收到追问。原型尚未接入模型，这里只演示追问的呈现方式。' },
    { k: 'answer', html: '<p>原型尚未接入模型，暂时无法回答这条追问。接入后，新的步骤和回答会沿用同样的呈现方式。</p>' },
    { k: 'done' }
  ];

  var interrupted = [
    { k: 'step', id: 'incident-literature', title: '检索相关文献' },
    { k: 'tool', ...T('mcp', 'incident-search', '学术文献检索', '南海海洋热浪', 17, 900, '找到 12 篇', '检索南海海洋热浪研究', '找到 12 篇相关研究，检索记录已保存。') },
    { k: 'endstep', id: 'incident-literature', sum: '找到 12 篇' },
    { k: 'step', id: 'incident-data', title: '获取海表温度数据' },
    { k: 'tool', ...T('mcp', 'incident-fetch', 'AtmSci-Tool', 'OISST v2.1 · 南海', 31, 1100, '', '获取逐日海表温度', '', { interruption: '运行服务暂时不可用。' }) }
  ];

  /* 长思考输出示例：模拟摘要逐段流式输出，穿插工具执行，观察长文本滚动与状态切换。 */
  var longThinkingPlanning = [
    '这是一段用于界面演示的模拟思考摘要。接下来围绕一个完整的科研问题持续整理分析计划，文本包含较长的自然段、短句、换行和少量技术字段，便于查看思考区在不同内容长度下的呈现。研究对象为南海海洋热浪，交付内容包括研究范围、资料清单、分析步骤、验证方法和报告结构。',
    '先整理研究目标。用户同时关心长期变化、季节差异和气候背景，需要分别定义对应的观测量。长期变化可以关注年热浪日数、事件频次、平均持续时间和累计强度，季节差异可以关注各月事件分布，气候背景则需要把局地温度变化与较大尺度的气候指数联系起来。每个目标都应在最终报告中对应一组图表和一段解释。',
    '研究范围需要同时记录空间边界和时间边界。南海不同海域的海岸线、陆架和开阔海背景存在差异，区域平均结果需要配合空间分布一起阅读。计划先采用统一边界建立基准分析，再按北部陆架、中央海盆和南部海域进行分区比较。每个分区保留独立的面积权重、有效格点数量和时间覆盖记录。',
    '时间序列准备采用逐日资料，年度指标与月份指标由同一份事件记录汇总。这样可以追溯某个年份的异常来自哪些事件，也能核对跨月事件如何分配到各个月份。日期字段统一转换为明确的日历类型，闰日的处理方式随配置一并保存，避免在气候态计算和事件识别阶段出现时间索引错位。',
    '资料清单先列出海表温度、海气热通量、近地面风场和气候指数四类。每份资料记录产品名称、版本、原始网格、时间分辨率、下载范围和可用时段。对于只覆盖部分年份的资料，需要给出与基准分析重叠的时间段。报告中的每项比较都使用实际共同覆盖的样本，并单独说明样本数量。',
    '文件读取阶段保留原始数据目录和处理后目录。原始文件用于回查，处理后文件保存统一后的变量名、单位和坐标。初步字段可以使用 time、latitude、longitude、sst 和 valid_mask，并为每个变量记录原始名称。目录清单同时保留数据获取时间、文件大小和校验值，便于重新执行时判断输入是否发生变化。',
    '温度单位需要在事件识别之前完成核对。资料可能使用摄氏度或开尔文，也可能通过缩放因子和偏移量编码。读取时先检查变量属性，再抽取几个日期和格点核对数值范围。单位转换结果写入处理记录，后续图表中的单位直接读取该记录，保持正文、坐标轴、数据表和图注使用相同表达。',
    '空间坐标需要统一经度范围、纬度排序和海陆掩膜。部分文件的经度从零开始，部分文件采用东西经表示，拼接前应先完成坐标映射。对于纬度从北到南排列的资料，选择区域时要核对切片方向。海陆掩膜在全部年份保持一致，并记录因缺测而暂时无效的海洋格点，方便解释区域平均中的样本变化。',
    '质量检查以可回查的统计表为基础。每个文件记录有效日期数、缺测比例、变量最小值和最大值，每个年度记录完整率。连续缺测和孤立缺测分别统计，因为它们对持续事件的影响不同。发现异常后先保留位置和日期索引，再决定采用剔除、补齐或保留并标记的方式，处理依据写入说明。',
    '气候态基准期需要固定，并在配置中明确起止年份。逐日季节循环由同一套有效样本计算，季节窗口的宽度和边界处理方式同时记录。阈值估计完成后，抽取冬季、夏季和季节转换阶段的曲线，查看阈值是否连续、是否与当地季节循环相符，再开展大范围事件识别。',
    '事件定义同时包含温度阈值、最短持续时间和短间断合并规则。每个参数都应有清晰含义，例如 threshold_percentile、minimum_duration_days 和 maximum_gap_days。基准方案先固定一套参数，再把敏感性分析作为独立任务执行。这样每个结果文件都能对应到一份完整配置，后续比较也能明确是哪项设置发生了变化。',
    '逐格点识别事件后，需要保存开始日期、结束日期、持续时间、平均强度、峰值强度和累计强度。每条事件带上格点位置或分区名称。跨年度事件按日分配到年度统计中，并保留原始事件编号。使用同一个事件编号，可以在年际变化图、月份分布图和事件详情表之间建立对应关系。',
    '年度指标的定义需要在统计前确认。热浪日数与事件频次分别描述受影响时间和发生次数，平均持续时间则反映事件长度。某年频次增加而总日数变化有限时，需要查看事件是否变得更短。报告计划同时展示这几种指标，先描述它们各自的变化，再讨论指标之间的联系。',
    '区域平均采用与网格面积相符的权重，并对每个日期的有效面积进行检查。纬度不同会影响规则经纬网格的实际面积，缺测格点也会改变平均值的有效覆盖范围。处理结果中保留有效面积占比，较低覆盖的日期在汇总表中标记，年度比较时可以同时查看包含和排除这些日期的结果。',
    '长期趋势部分先检查原始时间序列和残差结构，再确定估计与区间计算方式。线性趋势便于作为基准结果，分段拟合或平滑曲线可以用于观察变化是否集中在某些时期。报告中需要同时给出趋势单位、样本年份、估计区间和方法名称，使数值可以被重新计算和交叉核对。',
    '趋势显著性需要结合时间相关性考虑。年度指标可能存在相邻年份之间的关联，残差检查和重采样方案都应保留记录。可以比较常规回归区间、稳健区间和分块重采样区间，查看结论对不确定性估计方法的敏感程度。最终选用的方法应与序列长度、残差特征和研究问题相匹配。',
    '季节差异计划通过年与月份的二维分布进行展示。月份统计使用统一指标定义，颜色范围在各个分区保持一致，图注中说明单位和气候态基准。对于跨月事件，同时保存逐日归属和完整事件归属两种汇总方式，用于确认视觉上的月份集中是否受到边界分配规则影响。',
    '与 ENSO 的关系需要区分长期共同变化和年际协同变化。分析计划先记录原始序列关系，再对去趋势结果开展比较，滞后窗口使用预先约定的范围。每组分析都保存配对年份和有效样本数，避免因为缺测导致不同滞后窗口实际上使用了不同样本，却被放在同一张图中直接比较。',
    '解释相关关系时，需要结合局地环境背景。海气热通量、风场和季节背景可以帮助组织机制假设，但每项解释都需要对应到具体观测或文献依据。报告会区分直接计算得到的结果、与已有研究一致的解释和仍需验证的假设，并给出每项后续验证所需的变量与时间范围。',
    '资料整理的输出包括数据清单、事件定义配置、质量检查表和分析任务表。每项任务写明输入、处理方法、输出文件和验收方式。接下来将调用资料整理工具，把这些内容归并到同一份工作清单中，再根据清单检查分析链路的完整性。当前这些文字与工具结果均为界面演示内容。'
  ].join('\n');
  var longThinkingEvidence = [
    '资料清单已完成模拟整理，现在继续核对分析方案。工具执行后进入新一段思考，内容会重新从本轮摘要开始输出。接下来的检查重点是不同资料之间的可比性、分析方法与问题的对应关系，以及最终交付中需要明确写出的适用范围。每项检查都保留可以回到原始输入的索引。',
    '先核对资料的共同覆盖时段。趋势图可以使用较长的海表温度记录，而涉及热通量和风场的联合分析应使用这些变量共同覆盖的年份。报告中为两类分析分别列出起止年份，并在图注中直接标明。若某份资料的有效时段发生变化，相关图表和表格会同步更新样本数。',
    '再检查空间分辨率和重采样规则。区域平均与逐格点比较的需求不同，前者可以分别在原始网格上计算后再比较，后者需要选择共同目标网格。重采样方法、目标分辨率和海岸附近的有效掩膜一并保存。对于插值后新增的有效格点，需要在质量记录中保留其来源和处理方式。',
    '事件识别的抽样核对可以选择一个高温年份、一个接近常态的年份以及一个缺测较多的年份。每个样本绘制逐日温度、季节气候态和识别阈值，并标出事件起止日期。图上的事件范围与事件表逐条核对，持续时间计算也用日期差重新计算一次，以确认边界日期被完整计入。',
    '跨月和跨年事件需要专门检查。比如一段从十二月延续到下一年一月的事件，完整事件表保留一个事件编号，年度热浪日数则按具体日期分别累计。月份频次的统计规则写入配置，年度频次的统计也保留同样的定义说明，使阅读者可以理解事件次数与热浪日数之间的差别。',
    '区域平均中的有效面积记录可以与年度指标并排检查。如果某个时期的缺测集中在北部陆架，区域平均的变化可能同时受到样本覆盖变化影响。敏感性分析会选取各年共同有效的格点重新计算，并将结果与基准掩膜结果放在同一张对照表里，记录差异大小和对应年份。',
    '趋势分析的验证包括参数估计、残差诊断和样本敏感性。除了完整时段，还可以使用多个具有重叠范围的子时段检验方向是否稳定。每个子时段保持相同的指标定义和单位，样本长度单独列出。结论表述需要结合估计区间和敏感性结果，保留读者判断变化稳定性的依据。',
    '气候态基准期的选择也会影响事件数量。计划设置几个具有明确科学含义的基准期，并保持其他事件识别参数一致，再比较年度日数、频次和强度。图表中采用统一坐标范围，表格记录相对基准方案的差值。这样可以定位变化主要来自阈值定义，还是来自后续统计方法。',
    '滞后相关的比较需要预先确定季节窗口。全年平均指数、暖季指数和冷季指数可能对应不同研究问题，每种窗口都应与海洋热浪指标的时间定义一致。检验多个窗口时，保留完整的结果矩阵和分析数量，并在报告里说明筛选规则，使最终展示的关系具有完整的分析背景。',
    '回归设计中需要核对解释变量之间的相关程度。长期趋势、气候指数和局地热通量可能同时变化，加入多个变量后还应检查样本数量和参数稳定性。基准模型先保持简洁，扩展模型用于检验解释是否稳定。模型比较表记录变量组合、时间范围、区间估计和预测误差等必要信息。',
    '文献对比采用结构化记录。每篇研究整理研究区域、资料产品、事件阈值、基准期、分析时段和主要指标，再标明可直接比较的项目。对于范围或方法不同的结果，需要保留差异说明。综合表中的每个数值都连接到对应文献、图表位置和提取记录，方便后续人工复查。',
    '证据整理可以按具体论断建立对应关系。比如某个分区的热浪日数增加，需要对应趋势估计和空间分布；某个季节更集中，需要对应月份汇总；某种气候背景可能有关，需要对应去趋势分析和环境变量。每段结论都附带支持材料清单，让报告的组织顺序与证据结构保持一致。',
    '研究限制需要与具体结果相联系。资料分辨率会影响近岸事件识别，时间长度会影响趋势估计，变量覆盖会影响机制分析。报告中会逐项说明这些限制作用于哪一部分结果，并给出能够缩小不确定性的补充资料或验证任务。这样后续研究可以从已经整理出的工作清单继续推进。',
    '图表设计以可比较和可复核为目标。时间序列图保留观测点、拟合曲线和区间说明，空间图保留统一色标和掩膜，月份分布图保留完整的坐标刻度。每张图都有独立的数据文件和参数记录，图例、图注与正文中的名称使用同一份指标定义。长标题通过正文说明展开，图内保留必要信息。',
    '结果表需要同时照顾阅读与后续处理。用于报告的表格保留合理的小数位，机器可读的数据保留计算精度和明确字段名。字段定义说明单位、缺测表示和样本范围，排序方式也写入导出配置。原始计算结果与排版后的展示表通过共同的记录编号对应，方便发现差异后回查。',
    '准备执行第二个模拟工具步骤，对资料完整性和方案覆盖情况进行核对。验收内容包括每项研究目标都有对应分析、每个分析都有明确输入、每个图表都有可追溯的计算配置。检查结果会以待补充事项和已覆盖事项的形式返回，随后再把研究方案整理成可以交付的结构。'
  ].join('\n');
  var longThinkingSynthesis = [
    '模拟核对已完成，开始整理交付结构。当前已经包含资料准备、事件识别、长期变化、季节分布、气候关系和敏感性分析几个部分。接下来将各部分合并为一份连续的研究方案，先明确目标与输入，再给出执行顺序和验收标准。需要补充的资料会与对应任务放在一起。',
    '报告开头给出研究范围和指标定义，让读者先了解具体问题。区域边界、分析年份、气候态基准期和事件参数放在同一张配置表中。正文使用与配置表一致的名称，图表也从同一份配置读取单位。这样修改某项设定时，能够沿着配置、计算和展示三个环节同步检查。',
    '数据部分按资料来源组织，说明原始分辨率、共同覆盖时段和质量检查结果。处理步骤保留清晰的输入输出对应关系，包括坐标统一、单位转换、掩膜处理和日期核对。每个阶段形成一份简洁的检查记录，后续出现异常时可以定位到具体变量、日期或处理设置。',
    '方法部分按照实际执行顺序描述。先建立季节气候态和阈值，再识别逐格点事件，随后汇总分区与年度指标，最后进行趋势和气候关系分析。每个方法段落附上关键参数和验证方式。对于存在多种合理选择的环节，把基准方案与敏感性方案分别列清楚。',
    '结果部分计划由四类图表组成。时间序列用于观察长期变化，空间分布用于识别分区差异，月份分布用于展示季节结构，关系图用于讨论气候背景。每类图表旁边配一张必要的数值汇总表，估计值、区间、样本量和分析时段都能在正文附近找到。',
    '解释部分沿着观测结果和支持证据组织。对能够直接从计算得到的变化，明确给出指标和区间；对依赖环境变量与文献支持的解释，说明对应资料；对后续需要验证的机制，列出具体假设和验证条件。所有表达都与实际采用的资料范围和分析方法保持一致。',
    '复现材料按运行配置、分析脚本、环境说明和数据清单整理。配置文件保存区域、时间、事件阈值和统计选项，运行记录保存主要步骤的输入输出。机器可读结果使用固定字段名和明确单位，图表文件对应生成脚本。交付后可以从配置文件重新生成同一组演示结果。',
    '验收先检查完整性，再检查一致性。完整性关注研究目标是否都有对应结果和解释，一致性关注正文、图表、数值表和配置中的定义是否一致。抽样核对覆盖事件边界、年度汇总、趋势估计和来源对应关系。每项核对形成明确记录，发现差异后回到对应计算环节处理。',
    '最终回答会先概括可执行的方案，再列出资料需求和后续任务。正文保持适合继续讨论的篇幅，详细设置可以在后续任务中逐项确认。当前示例使用模拟摘要与模拟工具结果，主要用于查看大量思考文本持续输出、工具执行时折叠、后续思考重新展开以及最终回答出现时的整体交互效果。',
    '交付前再次核对问题与回答的对应关系。长期变化、季节差异和气候关系各有独立分析路径，资料不足的部分有明确补充项，图表和复现材料有清晰结构。现在开始输出整理后的研究方案，思考记录将随执行过程保留，便于在结束后展开查看较早的内容。'
  ].join('\n');
  var longThinking = [
    { k: 'think', secs: 42, text: longThinkingPlanning },
    { k: 'step', id: 'long-thinking-sources', title: '整理研究资料与分析范围' },
    { k: 'tool', ...T('skill', 'long-thinking-organize', '科研资料整理', '南海海洋热浪 · 数据与方法清单', 12, 2400, '资料清单已整理', '整理研究资料和分析任务', '已整理海表温度、热通量、风场与气候指数四类模拟资料，研究目标与分析任务已逐项对应。') },
    { k: 'endstep', id: 'long-thinking-sources', sum: '资料与任务已对应' },
    { k: 'think', secs: 34, text: longThinkingEvidence },
    { k: 'step', id: 'long-thinking-checks', title: '核对方案完整性与验证方法' },
    { k: 'tool', ...T('code', 'long-thinking-validate', '方案完整性检查', '资料覆盖 · 事件定义 · 图表与验收', 8, 2400, '核对完成', '核对研究目标、分析步骤与交付要求', '模拟检查已覆盖数据质量、事件边界、趋势估计、季节比较和来源对应关系，待补充资料已归入后续任务。') },
    { k: 'endstep', id: 'long-thinking-checks', sum: '验证方法已核对' },
    { k: 'think', secs: 24, text: longThinkingSynthesis },
    { k: 'answer', stream: true, html: '<h3>研究方案已整理</h3><p>建议按以下顺序推进南海海洋热浪的研究。</p><ol><li><strong>准备资料。</strong>核对海表温度、热通量、风场与气候指数的共同覆盖范围，记录单位、网格和缺测情况。</li><li><strong>识别事件。</strong>固定气候态基准期、阈值与持续时间参数，保存逐条事件记录。</li><li><strong>分析变化。</strong>分别整理长期趋势、空间差异、月份分布与去趋势后的气候关系。</li><li><strong>开展验证。</strong>比较不同基准期、有效掩膜和区间估计方式，保留敏感性分析结果。</li><li><strong>组织交付。</strong>形成配置表、分析脚本、图表、数据表和研究说明，并逐项核对来源。</li></ol><p>这是一份交互演示，思考摘要与工具结果均为模拟内容。</p>' },
    { k: 'done' }
  ];

  /* 两轮短思考后直接回答，分别使用 0.3 秒与 0.8 秒的模拟耗时。 */
  var shortThinking = [
    { k: 'think', secs: 0.3, text: '用训练表现与新样本表现的差异解释过拟合。' },
    { k: 'answer', html: '<p><strong>过拟合</strong>是模型过度适应训练数据中的细节和噪声，导致它在训练集上表现很好，在新数据上表现较差。</p><p class="ans-n">模拟思考耗时 0.3 秒，四舍五入为 0 秒。</p>' },
    { k: 'done' },
    { k: 'turn', text: '那怎么判断模型是否过拟合？', runAt: 'cloud' },
    { k: 'think', secs: 0.8, text: '对照训练集和验证集的表现，再说明独立验证、交叉验证和控制模型复杂度的做法。' },
    { k: 'answer', html: '<p>可以对比模型在<strong>训练集</strong>和<strong>验证集</strong>上的表现。如果训练误差持续下降，验证误差开始上升，通常说明出现了过拟合。</p><p>保留独立验证集、使用交叉验证，并适当控制模型复杂度，可以帮助识别和缓解这个问题。</p><p class="ans-n">模拟思考耗时 0.8 秒，四舍五入为 1 秒。</p>' },
    { k: 'done' }
  ];

  var multiRoundSources = [
    { k: 'answer', html: '<p><strong>海洋热浪</strong>通常指海温连续至少 5 天超过当地、当季的第 90 百分位阈值' + C('R2') + '。阈值按历日计算，便于比较不同海域和季节的异常暖事件。</p>'
      + '<p>以南海为例，已有研究用卫星海表温度统计了暖季热浪的频次、持续时间和强度' + C('R1') + '。</p>' },
    { k: 'done' },
    { k: 'turn', text: '如果要复现南海的事件识别，用什么海温数据？' },
    { k: 'answer', html: '<p>可以用 NOAA 的 <strong>OISST v2.1</strong>。它提供全球 0.25° 网格的逐日海表温度，适合在同一网格上统计热浪事件' + C('R6') + '。</p>'
      + '<p>先裁切南海区域，再为各网格计算逐日阈值，沿用上一轮的持续时间和温度阈值定义' + C('R2') + '。最终保留每次事件的开始日、结束日和持续天数。</p>' },
    { k: 'done' },
    { k: 'turn', text: '识别出事件以后，怎么追查一次冬季热浪的成因？' },
    { k: 'answer', html: '<p>先用 OISST 确定事件发生的时间和范围' + C('R6') + '，再用 ERA5 对比事件前后的风场与海表热通量' + C('R7') + '。</p>'
      + '<p>南海西北部的一项冬季个案研究还考察了上层环流和中尺度涡旋' + C('R4') + '。可以参考它的分析思路，把大气热交换与海洋热输运分别检验。</p>' },
    { k: 'done' },
    // 任务级列表可能同时包含有正文角标的来源和无法定位到回复的来源。
    { k: 'task_sources', ids: ['R2', 'R8'] }
  ];

  function demoInlineReferences(question, references) {
    return references.map(function (reference) {
      var start = question.indexOf(reference.name);
      if (start < 0) return reference;
      return Object.assign({}, reference, { inlineRefs: [{ start: start, end: start + reference.name.length, label: reference.name }] });
    });
  }
  var researchReferences = [
    { kind: 'agent', id: 'earth', name: '地球科学专家' },
    { kind: 'skill', id: 1042, name: 'statsmodels 统计建模' },
    { kind: 'scp', id: 35, name: 'AtmSci-Tool' }
  ];
  var researchQuestion = '请 ' + researchReferences[0].name + ' 使用 ' + researchReferences[1].name + ' 和 ' + researchReferences[2].name
    + ' 分析 1990–2023 年南海海洋热浪的长期变化，评估它与 ENSO 的关系，并和已发表结果对比，输出一份论文体报告。';
  var proteinReferences = [
    { kind: 'scp', id: 10, name: 'Origene-UniProt' },
    { kind: 'skill', id: 62, name: 'ESMFold 蛋白结构预测' }
  ];
  var proteinPrompt = '用 ' + proteinReferences[0].name + ' 获取人血红蛋白 α 链（HBA1）的序列，再用 ' + proteinReferences[1].name + ' 预测三维结构';
  var proteinQuestion = proteinPrompt + '，并在结构上标出血红素结合位点。';
  var proteinAllQuestion = proteinPrompt + '，取得血红素配体坐标，并给出结合位点附近的能量曲面。';

  var trendDemoScript = {
    name: 'fit_demo_trend.py', language: 'python', source: `import json
from math import sqrt
from pathlib import Path
from statistics import mean

# 模拟年度数据，仅用于演示工具调用
YEARS = list(range(2016, 2026))
HEATWAVE_DAYS = [15, 14, 17, 16, 19, 20, 18, 22, 23, 24]

def estimate_trend(years, days):
    mean_year = mean(years)
    mean_days = mean(days)
    offsets = [year - mean_year for year in years]
    sum_squares = sum(offset ** 2 for offset in offsets)
    cross_product = sum(
        offset * (value - mean_days)
        for offset, value in zip(offsets, days)
    )
    slope = cross_product / sum_squares
    residuals = [
        value - (mean_days + slope * offset)
        for offset, value in zip(offsets, days)
    ]
    return {
        "years": len(years),
        "trend_per_decade": round(slope * 10, 2),
        "rmse_days": round(sqrt(mean(r ** 2 for r in residuals)), 2),
    }

if __name__ == "__main__":
    summary = estimate_trend(YEARS, HEATWAVE_DAYS)
    output = Path("trend_summary.json")
    output.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(json.dumps(summary))`
  };
  var checkDemoScript = {
    name: 'check_trend.py', language: 'python', source: `import json
from pathlib import Path

summary = json.loads(Path("trend_summary.json").read_text())
assert summary["years"] == 10
assert summary["rmse_days"] >= 0
print("结果核对通过")`
  };
  var toolCodeDemo = [
    { k: 'think', secs: 2, text: '先核对模拟时间序列的覆盖范围，再拟合趋势并检查输出字段。' },
    { k: 'step', id: 'code-demo-step', title: '执行计算与处理数据' },
    { k: 'tool', ...T('skill', 'code-demo-input', '读取模拟样本', '2016–2025 年', 1, 450, '10 年 · 无缺失', '检查样本的时间范围和完整性', '每年 1 条记录，共 10 条。') },
    { k: 'tool', ...T('code', 'code-demo-fit', '科学计算', '一元线性趋势', 4, 4000, '10.67 天/十年', '估计年度热浪日数的变化趋势', '每十年增加 10.67 天，拟合的均方根误差为 1.08 天。', { code: trendDemoScript }) },
    { k: 'tool', ...T('code', 'code-demo-check', '核对计算结果', '样本量与误差', 1, 420, '核对通过', '核对趋势摘要的样本量和误差字段', '样本量为 10 年，误差字段有效。', { code: checkDemoScript }) },
    { k: 'endstep', id: 'code-demo-step', sum: '趋势与误差已核对' },
    { k: 'answer', html: '<p>用 10 年模拟数据拟合得到的趋势是<strong>每十年增加 10.67 天</strong>，均方根误差为 1.08 天。展开执行记录可查看拟合脚本和结果核对脚本。</p>' },
    { k: 'done' }
  ];
  var proteinSequence = 'MNKTIDQVRKGDRKSDLPVRRRPRRSAEETRRDILAKAEELFRERGFNAVAIADIASALNMSPANVFKHFSSKNALVDAIGFGQIGVFERQICPLDKSHAPLDRLRHLARNLMEQHHQDLNKNPYVFEMILMTAKQDMKCGDYYKSVIAKLLAEIIRDGVEAGLYIATDIPVLAETVLHALTSVIHPVLIAQEDIGNLATRCDQLVDLIDAGLRNPLAK';
  var proteinSequenceDemo = [
    { k: 'answer', html: g.MD.render([
      '下面是你提供的 **AmeR 氨基酸序列**。每组开头的数字标记该组的起始位点。',
      '',
      '```sequence',
      proteinSequence,
      '```'
    ].join('\n')) },
    { k: 'done' }
  ];

  g.CHAT_DEMO = {
    scenarios: { research: research, researchWithRevisionFiles: researchWithRevisionFiles, long: buildLong(), longThinking: longThinking, shortThinking: shortThinking, multiRoundSources: multiRoundSources, quick: quick, inkstoneIntro: inkstoneIntro, followup: followup, protein: protein, proteinAll: proteinAll, recommend: recommend, interrupted: interrupted, toolCode: toolCodeDemo, proteinSequence: proteinSequenceDemo },
    refs: REFS, arts: ARTS,
    seeds: [
      { id: 'demo-long-thinking', proj: '', title: '长思考输出示例', text: '围绕南海海洋热浪，整理一份覆盖长期变化、季节差异与 ENSO 关系的研究方案，说明资料准备、分析步骤和验证方法。这是长思考输出的交互示例。', mode: 'research', scenario: 'longThinking', live: true, startOnOpen: true, recentFirst: true },
      { id: 'demo-short-thinking', proj: '', title: '短思考直接回答示例', text: '什么是过拟合？请用一句话解释。', mode: 'quick', runAt: 'local', scenario: 'shortThinking', live: true, startOnOpen: true, recentFirst: true },
      { id: 'demo-tool-code', proj: '', title: '计算工具代码示例', text: '用 10 年模拟数据估计年度热浪日数的线性趋势，并核对样本量与拟合误差。', mode: 'research', scenario: 'toolCode', previewTool: 'code-demo-fit', recentFirst: true },
      { id: 'demo-protein-sequence', proj: '', title: '蛋白质序列正文示例', text: '请在正文里展示这段 AmeR 蛋白质序列，方便核对位点和复制。', mode: 'quick', scenario: 'proteinSequence', recentFirst: true },
      { id: 'demo-multi-round-sources', proj: '', title: '多轮参考来源示例', text: '什么是海洋热浪？以南海为例简单说明。', mode: 'quick', scenario: 'multiRoundSources', recentFirst: true },
      { id: 'demo-inkstone-intro', proj: '', title: '什么是书生·端砚', text: '什么是书生·端砚？它能帮我做什么，第一次使用应该怎么开始？', mode: 'quick', scenario: 'inkstoneIntro' },
      { id: 'demo-research', proj: '科学研究', title: '南海海洋热浪变化与驱动', text: researchQuestion, mode: 'research', att: demoInlineReferences(researchQuestion, researchReferences), scenario: 'research' },
      { id: 'demo-revision-files', proj: '科学研究', title: '多产物修订示例', text: researchQuestion, mode: 'research', att: demoInlineReferences(researchQuestion, researchReferences), scenario: 'researchWithRevisionFiles' },
      { id: 'demo-protein', proj: '生命科学-1', title: '血红蛋白 α 链结构预测', text: proteinQuestion, mode: 'research', att: demoInlineReferences(proteinQuestion, proteinReferences), scenario: 'protein' },
      { id: 'demo-allarts', proj: '生命科学-1', title: '血红蛋白结构与配体 · 多个产物', text: proteinAllQuestion, mode: 'research', att: demoInlineReferences(proteinAllQuestion, proteinReferences), scenario: 'proteinAll' },
      { id: 'demo-recommend', proj: '通用模板', title: '阿司匹林与布洛芬理化性质', text: '从 PubChem 查询阿司匹林的理化性质（分子量、logP、氢键供受体），并和布洛芬做对比。', mode: 'research', scenario: 'recommend' },
      { id: 'demo-long', proj: '通用模板', title: '长任务示例 · 40 步', text: '用一个约 40 步、带未完成步骤的任务，展示长任务的呈现方式。', mode: 'research', scenario: 'long', quota: 'low' },
      { id: 'demo-interrupted', proj: '通用模板', title: '系统中断示例', text: '收集南海海洋热浪的研究文献和海表温度数据，整理一份趋势分析。', mode: 'research', scenario: 'interrupted' }
    ]
  };
  if (g.registerSEIDemo) g.registerSEIDemo(g.CHAT_DEMO, T, tb3, demoInlineReferences);
  if (g.registerArtifactPreviewDemo) g.registerArtifactPreviewDemo(g.CHAT_DEMO, T, code, X);
})(window);
