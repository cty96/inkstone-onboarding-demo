/* settings.js — 设置弹窗
   左侧导航（系统 / 插件 / 远程计算 / 授权凭证 / 个人中心 / 关于我们），右侧按分组的设置卡片。
   视觉沿用现有组件：侧栏底色的导航、白底细边的分组卡片、行间细线、与主题切换同款的分段选择器、
   与输入框下拉同款的选择框；开关是新增的唯一控件。设置保存在本机（pm-settings）。 */
(function (g) {
  var S = g.SHELL, icon = S.icon, KEY = 'pm-settings';
  var DEF = { notify: false, lang: 'zh', font: 'md', homeSuggestions: true, model: '默认', appr: '替我审批', review: true, quickModel: '默认', web: true, runAt: 'local', askGpu: true, autoTool: true, autoUpdate: true };
  var st; try { st = Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { st = Object.assign({}, DEF); }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function toast(t) { if (g.MARKET) g.MARKET.toast(t); }

  /* 字号：按比例缩放整个界面（原型里用 zoom 演示） */
  var FONT = { md: 1, lg: 1.08, xl: 1.16 };
  function applyFont() { document.documentElement.style.zoom = FONT[st.font] === 1 ? '' : FONT[st.font]; }
  applyFont();

  var MODELS = ['默认', '书生-Agents-A1', '书生-A1.5', '书生-S2', '书生-Atria-Dawn-Preview', 'Qwen3.7-Plus', 'Kimi-K2'];
  var PAGES = [['sys', 'gear', '系统'], ['plug', 'plug', '插件'], ['compute', 'chip', '远程计算'], ['cred', 'key', '授权凭证'], ['me', 'user', '个人中心'], ['about', 'info', '关于我们']];
  var page = 'sys';

  /* ---------- 控件 ---------- */
  function row(title, note, ctl) { return '<div class="st-row"><div class="st-l"><b>' + title + '</b>' + (note ? '<small>' + note + '</small>' : '') + '</div><div class="st-c">' + ctl + '</div></div>'; }
  function group(title, rows) { return '<section class="st-g"><h3>' + title + '</h3><div class="st-card">' + rows.join('') + '</div></section>'; }
  function sel(k, opts) { return '<label class="st-sel"><select data-set="' + k + '">' + opts.map(function (o) { var v = Array.isArray(o) ? o[0] : o, t = Array.isArray(o) ? o[1] : o; return '<option value="' + esc(v) + '"' + (st[k] === v ? ' selected' : '') + '>' + esc(t) + '</option>'; }).join('') + '</select>' + icon('tCaret') + '</label>'; }
  function seg(k, opts) { return '<div class="theme-seg st-seg">' + opts.map(function (o) { var on = st[k] === o[0]; return '<button type="button" data-seg="' + k + '" data-v="' + o[0] + '" aria-pressed="' + on + '"' + (on ? ' class="on"' : '') + '>' + o[1] + '</button>'; }).join('') + '</div>'; }
  function sw(k, label) { return '<button type="button" class="st-sw' + (st[k] ? ' on' : '') + '" role="switch" aria-checked="' + !!st[k] + '"' + (label ? ' aria-label="' + esc(label) + '"' : '') + ' data-sw="' + k + '"><i></i></button>'; }
  function themeSeg() { return '<div class="theme-seg st-seg">' + [['light', 'sun', '明亮'], ['dark', 'moon', '暗黑'], ['system', 'monitor', '跟随系统']].map(function (x) { return '<button type="button" data-theme-set="' + x[0] + '" aria-pressed="false">' + icon(x[1]) + x[2] + '</button>'; }).join('') + '</div>'; }
  function btn(label, act, cls) { return '<button type="button" class="st-btn' + (cls ? ' ' + cls : '') + '" data-st-act="' + act + '">' + label + '</button>'; }

  /* ---------- 各页内容 ---------- */
  function body() {
    if (page === 'sys') return group('外观', [
        row('主题', '', themeSeg()),
        row('显示语言', '', sel('lang', [['zh', '简体中文'], ['en', 'English']])),
        row('字体大小', '整个界面按比例放大', seg('font', [['md', '默认'], ['lg', '大'], ['xl', '特大']])),
        row('首页推荐', '在新建任务页显示科研场景与示例问题，记住你的显示偏好', sw('homeSuggestions', '首页推荐'))])
      /* 首页不再区分研究任务和快速问答，两组合并成「任务」：只保留一个默认模型（联网搜索暂未提供，先不放） */
      + group('任务', [
        row('默认使用模型', '新建任务时预选的模型，可在输入框里临时切换', sel('model', MODELS)),
        row('默认权限', st.appr === '替我审批' ? '仅对检测到的风险操作请求批准' : '每个关键操作前先征求你的同意', sel('appr', ['替我审批', '每步确认'])),
        row('评审专家', '任务完成后用独立的评审模型检查过程、证据与结论', sw('review'))])
      + group('通知', [row('桌面通知', '端砚不在前台时，任务完成、失败或需要你处理会发送桌面通知', sw('notify'))])
      + '<p class="st-foot">没有收到通知？请在系统设置中确认已允许端砚发送通知。<button type="button" class="st-link" data-st-act="sysNotify">前往系统设置</button></p>'
      + group('存储', [
        '<div class="st-row st-stack"><div class="st-l"><b>系统缓存目录</b><span class="st-path">~/Library/Application Support/inkstone-desktop</span><small>存放对话记录、运行日志与临时文件，手动删除可能影响任务运行</small></div><div class="st-c"><span class="st-dim">1.6 GB</span>' + btn('清理缓存', 'clearCache', 'is-quiet') + '</div></div>',
        '<div class="st-row st-stack st-disk"><div class="st-dh"><b>磁盘占用</b><span>已用 384.1 GB / 共 460.4 GB</span></div>'
          + '<div class="st-bar" role="img" aria-label="系统缓存 1.6 GB，其他已用 382.4 GB，可用 76.4 GB"><i class="b1" style="width:' + (1.6 / 460.4 * 100).toFixed(2) + '%"></i><i class="b2" style="width:' + (382.4 / 460.4 * 100).toFixed(2) + '%"></i></div>'
          + '<div class="st-leg"><span><i class="b1"></i>系统缓存 <em>1.6 GB</em></span><span><i class="b2"></i>其他已用 <em>382.4 GB</em></span><span><i class="b3"></i>可用 <em>76.4 GB</em></span></div></div>',
        row('默认工作目录', '新建的项目与任务默认把文件放在这里，已有的目录不会移动', '<span class="st-path">~/Documents/inkstone</span>' + btn('更改', 'workDir'))]);
    if (page === 'plug') {
      if (skillImport) return skillImport.html();
      if (customConnector) return customConnector.html();
      return plugMine()
        + group('调用方式', [
          row('自动选择工具', '根据任务自动调用已添加的技能和连接器；关闭后只使用你在输入框里用 / 选择的工具', sw('autoTool')),
          row('推荐缺少的工具', '任务需要但尚未添加的工具，会在回答下方推荐', sw('recTool'))]);
    }
    if (page === 'compute' && sshF) return sshForm();
    if (page === 'compute' && sshDetail !== null) return sshDetailPage(hosts()[sshDetail]);
    if (page === 'compute') return sshList();
    if (page === 'cred') return credPage()
      + '<p class="st-foot">凭证只保存在本机，并在调用对应服务时使用。平台内置的连接器使用统一凭证，无需在这里添加。</p>';
    if (page === 'me') return '<div class="st-me"><span class="avatar xl" aria-hidden="true">研</span><div><b>研究员</b><small>ID 100245</small></div>' + btn('编辑资料', 'editMe') + '</div>'
      + group('账户', [
        row('墨点余额', '用于模型调用与云端计算', '<span class="st-val">9,962.6</span>' + btn('申请提额', 'requestQuota')),
        row('使用明细', '按任务查看墨点与机时消耗', btn('查看', 'usage'))])
      + group('安全', [row('退出登录', '', btn('退出', 'logout', 'is-danger'))]);
    /* 关于我们：沿用原来的版式（居中的 Logo 与版本 + 分组卡片 + 行右侧按钮），补上更新日志、了解端砚、帮助文档，按用途分组 */
    return '<div class="st-about"><span class="st-logo">' + (document.getElementById('planet') ? document.getElementById('planet').innerHTML : '') + '</span><b>书生·端砚</b><small>版本 0.9.4 · 2026 年 11 月</small></div>'
      + group('更新', [row('自动更新', '有新版本时在后台下载，下次启动生效', sw('autoUpdate')), row('检查更新', '当前已是最新版本', btn('检查', 'update')), row('更新日志', '每个版本的新功能与修复', btn('查看', 'changelog'))])
      + group('了解与帮助', [row('了解端砚', '产品介绍与使用场景', btn('前往官网', 'site')), row('帮助文档', '上手教程与常见问题', btn('查看', 'docs')), row('意见反馈', '告诉我们哪里好用、哪里不好用', btn('反馈', 'feedback'))])
      + group('协议与隐私', [row('用户协议', '', btn('查看', 'terms')), row('隐私政策', '', btn('查看', 'privacy'))]);
  }

  /* ---------- 插件 › 我的插件：可用项可启停和移除；暂不可用项保留并只允许移除 ---------- */
  var plugTab = 'skill', skillImport = null, customConnector = null;
  function importBack() { skillImport = null; render(); var b = root.querySelector('[data-st-act="importSkill"]'); if (b) b.focus(); }
  function connectorBack() { customConnector = null; plugTab = 'scp'; render(); var b = root.querySelector('[data-st-act="customConnector"]'); if (b) b.focus(); }
  function connectorOpen() {
    customConnector = g.CONNECTOR_CUSTOM.create({ render: render, back: connectorBack, names: function () { return plugItems().filter(function (x) { return x.kind === 'scp'; }).map(function (x) { return x.name; }); }, done: function (items) {
      var list = (st.customConnectors || []).concat(items.map(function (c, i) { return Object.assign({ id: Date.now().toString(36) + '-' + i + '-' + Math.random().toString(36).slice(2, 8) }, c); }));
      var next = Object.assign({}, st, { customConnectors: list }); localStorage.setItem(KEY, JSON.stringify(next)); st = next;
      connectorBack(); toast('已添加 ' + items.length + ' 个自定义连接器');
    } });
    render(); root.querySelector('#cc-name').focus();
  }
  var PK = [['skill', '技能'], ['scp', '连接器'], ['agent', '智能体']];
  function plugItems() {
    var M = g.MARKET; if (!M) return [];
    var added = M.added(), meta = M.addedMeta();
    return Object.keys(added).filter(function (k) { return !!added[k]; }).map(function (k) {
      var old = meta[k] || {}, id = k.slice(2);
      if (k.indexOf('c:') === 0) {
        var q = M.scpById[id];
        return { key: k, kind: 'scp', available: M.svcVisible(q), name: q ? q.title : old.name || '连接器 ' + id,
          desc: q ? M.SI[q.id] || q.domain : old.desc,
          ico: q ? M.scpIcon(q, true) : '<span class="mono sm svc-icon c2">' + icon('plug') + '</span>', src: '' };
      }
      if (k.indexOf('a:') === 0) {
        var a = M.agentById(id);
        if (a && a.builtInId) return null;
        return { key: k, kind: 'agent', available: M.agentVisible(a), name: a ? a.name : old.name || '智能体 ' + id,
          desc: a ? a.desc : old.desc,
          ico: '<span class="avatar2 ' + (a ? M.CLR[a.suite] : 'c2') + '">' + icon(a ? a.ic : 'brain') + '</span>', src: '' };
      }
      var sk = M.SK.find(function (x) { return String(x.id) === k; });
      return { key: k, kind: 'skill', available: M.skillAvailable(sk), name: (sk && (sk.zh || sk.slug)) || old.name || '技能 ' + k,
        desc: sk ? M.intro(sk) : old.desc,
        ico: '<span class="ico ' + (sk ? M.skillIconColor(sk) : 'c2') + '">' + icon((sk && M.ICO[M.sub(sk)]) || 'spark') + '</span>',
        src: sk ? sk.importSource || '' : old.src || '' };
    }).filter(Boolean).concat((st.customConnectors || []).map(function (c) { return { key: 'custom:' + c.id, kind: 'scp', available: true, name: c.name, desc: (c.type === 'stdio' ? 'STDIO · ' + c.command : 'Streamable HTTP · ' + c.url), ico: '<span class="mono sm svc-icon c2">' + icon('plug') + '</span>', src: '自定义' }; }));
  }
  function plugMine() {
    var all = plugItems(), off = st.plugOff || {}, on = all.filter(function (x) { return x.available && !off[x.key]; }).length;
    var list = all.filter(function (x) { return x.kind === plugTab; }).sort(function (a, b) { return Number(a.available) - Number(b.available); });
    var tabs = '<div class="theme-seg st-seg pm-tabs" role="tablist" aria-label="插件类型">' + PK.map(function (k) {
      var n = all.filter(function (x) { return x.kind === k[0]; }).length, cur = plugTab === k[0];
      return '<button type="button" role="tab" data-pm-tab="' + k[0] + '" aria-selected="' + cur + '"' + (cur ? ' class="on"' : '') + '>' + k[1] + '<em>' + n + '</em></button>'; }).join('') + '</div>';
    var acts = '<div class="pm-acts">' + (list.length ? btn('去插件页添加', 'goPlug') : '') + (plugTab === 'skill' ? btn('导入技能', 'importSkill') : '') + (plugTab === 'scp' ? btn('自定义连接器', 'customConnector') : '') + '</div>';
    var name = PK.filter(function (k) { return k[0] === plugTab; })[0][1];
    var rows = list.length ? list.map(function (x) {
      var dis = !!off[x.key], unavailable = !x.available;
      var desc = unavailable ? g.MARKET.retiredReason(x.key) || '该' + name + '当前暂不可用，可移除。' : x.desc;
      return '<div class="st-row pm-row' + (unavailable ? ' is-unavailable' : dis ? ' is-off' : '') + '"><span class="pm-ic">' + x.ico + '</span>'
        + '<div class="st-l"><b><span class="pm-n">' + esc(x.name) + '</span>'
        + (unavailable ? '<em class="pm-src is-unavailable" title="' + esc(desc) + '">暂不可用</em>' : (x.src ? '<em class="pm-src' + (x.src === '本地导入' ? ' is-local' : '') + '">' + esc(x.src) + '</em>' : '') + (dis ? '<em class="pm-src is-off">已停用</em>' : ''))
        + '</b><small class="pm-d" title="' + esc(desc) + '">' + esc(desc) + '</small></div>'
        + '<div class="st-c"><button type="button" class="st-btn is-quiet pm-rm" data-pm-rm="' + esc(x.key) + '" aria-label="移除 ' + esc(x.name) + '">移除</button>'
        + (unavailable ? '' : '<button type="button" class="st-sw' + (dis ? '' : ' on') + '" role="switch" aria-checked="' + !dis + '" aria-label="' + (dis ? '启用 ' : '停用 ') + esc(x.name) + '" data-pm-sw="' + esc(x.key) + '"><i></i></button>') + '</div></div>';
    }).join('') : '<div class="pm-empty"><b>还没有添加' + name + '</b><small>在插件页找到需要的' + name + '，添加后会出现在这里</small>' + btn('去插件页添加', 'goPlug') + '</div>';
    return '<section class="st-g"><div class="pm-h"><h3>我的插件</h3><small>' + (all.length ? '已添加 ' + all.length + ' 个，启用 ' + on + ' 个' : '还没有添加插件') + '</small></div>'
      + '<div class="pm-bar">' + tabs + acts + '</div><div class="st-card pm-card">' + rows + '</div></section>';
  }

  /* ---------- 授权凭证：点「添加」在当前行下方展开填写区，给出这个服务的获取指引和入口链接 ----------
     展开区沿用 SSH 表单的输入框（带显示 / 隐藏）、按钮和错误提示；同一时间只展开一行 */
  var CRED = [
    { k: 'ncbi', mono: 'NC', clr: 'c0', name: 'NCBI E-utilities', desc: '查询 PubMed 文献与 Gene、Protein 等生物医学数据库', use: '提高查询速率上限：每秒 3 次 → 10 次',
      guide: '登录 My NCBI，在“账号设置 › API Key Management”中创建并复制 Key。', links: [['My NCBI 账号设置', 'https://www.ncbi.nlm.nih.gov/account/settings/'], ['使用说明', 'https://www.ncbi.nlm.nih.gov/books/NBK25497/']],
      ph: '36 位字母与数字', re: /^[A-Za-z0-9]{20,}$/, bad: '格式不对：Key 只包含字母和数字，通常为 36 位' },
    { k: 'mp', mono: 'MP', clr: 'c1', name: 'Materials Project', desc: '查询晶体结构、能带与材料性质数据', use: '调用 Materials Project 接口必需',
      guide: '登录 Materials Project，在控制台（Dashboard）的 API Key 一栏复制。', links: [['Materials Project 控制台', 'https://next-gen.materialsproject.org/dashboard']],
      ph: '32 位字母与数字', re: /^[A-Za-z0-9]{16,}$/, bad: '格式不对：Key 只包含字母和数字，通常为 32 位' },
    { k: 'cds', mono: 'CD', clr: 'c5', name: 'Copernicus CDS', desc: '下载 ERA5 等气候与再分析数据', use: '下载 CDS 数据集必需',
      guide: '登录 Climate Data Store，在个人资料页复制 API Token；下载前还需在对应数据集页面接受使用许可。', links: [['CDS 个人资料', 'https://cds.climate.copernicus.eu/profile'], ['数据集许可', 'https://cds.climate.copernicus.eu/datasets']],
      ph: '形如 xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx', re: /^[A-Za-z0-9-]{20,}$/, bad: '格式不对：Token 只包含字母、数字和连字符' }
  ];
  var credOpen = null, credVal = '', credShow = false, credErr = '';
  function creds() { if (!st.creds) st.creds = { ncbi: { last: 'a3f9', at: '11 月 2 日' } }; return st.creds; }
  function credPage() {
    var C = creds();
    return '<section class="st-g"><h3>数据服务凭证</h3><div class="st-card">' + CRED.map(function (c) {
      var has = C[c.k], open = credOpen === c.k;
      var ctl = open ? '' : has ? '<span class="st-key">••••••••' + esc(has.last) + '</span>' + '<button type="button" class="st-btn is-quiet" data-cred-edit="' + c.k + '">更换</button><button type="button" class="st-btn is-quiet" data-cred-rm="' + c.k + '">移除</button>' : '<button type="button" class="st-btn" data-cred-add="' + c.k + '">添加</button>';
      var head = '<div class="st-row cred-row"><span class="mono sm ' + c.clr + ' cred-ic">' + c.mono + '</span><div class="st-l"><b>' + c.name + '</b><small>' + c.desc + (has ? ' · 已于 ' + has.at + '添加' : ' · 未添加') + '</small></div><div class="st-c">' + ctl + '</div></div>';
      if (!open) return head;
      var links = c.links.map(function (l) { return '<a class="cred-link" href="' + l[1] + '" target="_blank" rel="noopener noreferrer">' + l[0] + icon('ext') + '</a>'; }).join('');
      return '<div class="cred-open">' + head + '<div class="cred-b">'
        + '<div class="cred-guide"><p><b>' + c.use + '。</b>' + c.guide + '</p><div class="cred-links">' + links + '</div></div>'
        + '<label class="np-l" for="cred-in">API Key<i aria-hidden="true">*</i></label>'
        + '<div class="np-in' + (credErr ? ' is-err' : '') + '"><input id="cred-in" data-cred-in type="' + (credShow ? 'text' : 'password') + '" value="' + esc(credVal) + '" placeholder="' + esc(c.ph) + '" autocomplete="off" spellcheck="false" aria-required="true"' + (credErr ? ' aria-invalid="true" aria-describedby="cred-err"' : '') + '>'
        + '<button type="button" class="cred-eye" data-cred-eye aria-label="' + (credShow ? '隐藏' : '显示') + ' API Key" aria-pressed="' + credShow + '">' + icon(credShow ? 'eyeOff' : 'eye') + '</button></div>'
        + (credErr ? '<p class="np-err" id="cred-err" role="alert">' + credErr + '</p>' : '<p class="ssh-hint">只保存在本机钥匙串中，调用 ' + c.name + ' 时使用</p>')
        + '<div class="cred-foot"><button type="button" class="st-btn" data-cred-cancel>取消</button><button type="button" class="st-btn is-pri" data-cred-save="' + c.k + '">保存</button></div></div></div>';
    }).join('') + '</div></section>';
  }
  function credFocus() { var i = root.querySelector('#cred-in'); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }
  function credClick(t) {
    var a;
    if ((a = t.closest('[data-cred-add],[data-cred-edit]'))) { credOpen = a.dataset.credAdd || a.dataset.credEdit; credVal = ''; credShow = false; credErr = ''; render(); credFocus(); return true; }
    if (t.closest('[data-cred-cancel]')) { var k0 = credOpen; credOpen = null; credErr = ''; render(); var b0 = root.querySelector('[data-cred-add="' + k0 + '"],[data-cred-edit="' + k0 + '"]'); if (b0) b0.focus(); return true; }
    if (t.closest('[data-cred-eye]')) { credShow = !credShow; render(); credFocus(); return true; }
    if ((a = t.closest('[data-cred-save]'))) {
      var c = CRED.filter(function (x) { return x.k === a.dataset.credSave; })[0], v = credVal.trim();
      credErr = !v ? '请输入 API Key' : !c.re.test(v) ? c.bad : '';
      if (credErr) { render(); credFocus(); return true; }
      var d = new Date(); creds()[c.k] = { last: v.slice(-4), at: (d.getMonth() + 1) + ' 月 ' + d.getDate() + ' 日' }; save();
      credOpen = null; credVal = ''; render(); toast('已保存 ' + c.name + ' 的 API Key'); return true;
    }
    if ((a = t.closest('[data-cred-rm]'))) {
      if (!a.classList.contains('is-confirm')) { a.classList.add('is-confirm'); a.textContent = '确认移除'; clearTimeout(a._t); a._t = setTimeout(function () { a.classList.remove('is-confirm'); a.textContent = '移除'; }, 3000); return true; }
      var cc = CRED.filter(function (x) { return x.k === a.dataset.credRm; })[0]; delete creds()[cc.k]; save(); render(); toast('已移除 ' + cc.name + ' 的 API Key'); return true;
    }
    return false;
  }

  /* ---------- 远程计算 › SSH 主机 ---------- */
  var sshF = null, sshDetail = null, sshCfgOpen = false;
  var sshChecking = new WeakSet();
  var SSH_DIR = '~/.inkstone/tasks';
  var SSH_FIELDS = { dir: '工作目录', limit: '并发任务上限' };
  var SSH_PASSWORD_NOTE = '检测连接时再输入密码。密码仅临时保留在内存中，最长 8 小时；退出客户端或超时后需重新输入。';
  var SSH_PASSWORD_TTL = 8 * 60 * 60 * 1000;
  // 密码只存在当前页面运行时的 Map 中，不进入 settings、主机配置或浏览器存储。
  var sshPasswords = new Map(), sshPasswordDialog = null, sshPasswordRequest = null;
  function sshPasswordKey(h) { return JSON.stringify([String(h.host || '').trim(), String(h.user || '').trim(), String(h.port || '').trim()]); }
  function sshForgetPassword(h) {
    var key = sshPasswordKey(h), entry = sshPasswords.get(key);
    if (entry) { clearTimeout(entry.timer); entry.value = ''; sshPasswords.delete(key); }
  }
  function sshRememberPassword(h, value) {
    sshForgetPassword(h);
    var key = sshPasswordKey(h), entry = { value: value, expiresAt: Date.now() + SSH_PASSWORD_TTL };
    entry.timer = setTimeout(function () {
      if (sshPasswords.get(key) === entry) { entry.value = ''; sshPasswords.delete(key); }
    }, SSH_PASSWORD_TTL);
    sshPasswords.set(key, entry);
  }
  function sshCachedPassword(h) {
    var entry = sshPasswords.get(sshPasswordKey(h));
    if (!entry) return '';
    if (entry.expiresAt <= Date.now()) { sshForgetPassword(h); return ''; }
    return entry.value;
  }
  function sshClosePassword(restoreFocus) {
    var request = sshPasswordRequest; sshPasswordRequest = null;
    if (sshPasswordDialog) {
      var input = sshPasswordDialog.querySelector('input'); if (input) input.value = '';
      sshPasswordDialog.hidden = true; sshPasswordDialog.innerHTML = '';
    }
    if (restoreFocus && request && request.back && request.back.isConnected) request.back.focus({ preventScroll: true });
  }
  function sshRequestPassword(h, ready) {
    var cached = h.auth === 'pass' ? sshCachedPassword(h) : '';
    if (h.auth !== 'pass' || cached) { ready(cached); return; }
    sshClosePassword();
    if (!sshPasswordDialog) {
      sshPasswordDialog = document.createElement('div'); sshPasswordDialog.className = 'st-wrap ssh-password-wrap'; sshPasswordDialog.hidden = true;
      document.body.appendChild(sshPasswordDialog);
      sshPasswordDialog.addEventListener('click', function (event) {
        if (event.target.closest('[data-ssh-password-close]')) { sshClosePassword(true); return; }
        if (event.target.closest('[data-ssh-password-submit]')) sshSubmitPassword();
      });
      sshPasswordDialog.addEventListener('keydown', function (event) {
        if (event.key === 'Enter' && event.target.id === 'ssh-test-password') { event.preventDefault(); sshSubmitPassword(); }
        if (event.key === 'Tab') {
          var controls = sshPasswordDialog.querySelectorAll('button, input'), first = controls[0], last = controls[controls.length - 1];
          if (event.shiftKey && event.target === first) { event.preventDefault(); last.focus(); }
          else if (!event.shiftKey && event.target === last) { event.preventDefault(); first.focus(); }
        }
      });
      sshPasswordDialog.addEventListener('input', function () {
        var input = sshPasswordDialog.querySelector('input'), error = sshPasswordDialog.querySelector('#ssh-password-error');
        if (input) { input.removeAttribute('aria-invalid'); input.closest('.np-in').classList.remove('is-err'); }
        if (error) { error.hidden = true; error.textContent = ''; }
      });
    }
    sshPasswordRequest = { host: Object.assign({}, h), ready: ready, back: document.activeElement };
    sshPasswordDialog.innerHTML = '<div class="st-scrim" data-ssh-password-close></div><div class="st-dlg np-dlg ssh-password-dlg" role="dialog" aria-modal="true" aria-labelledby="ssh-password-title" aria-describedby="ssh-password-note">'
      + '<div class="np-h"><div><h2 id="ssh-password-title">输入 SSH 登录密码</h2><p>检测连接：' + esc(h.name || h.host) + '</p></div><button type="button" class="st-x" data-ssh-password-close aria-label="关闭密码输入">' + icon('close') + '</button></div>'
      + '<div class="ssh-password-body"><label class="np-l" for="ssh-test-password">登录密码<i aria-hidden="true">*</i></label><div class="np-in"><input id="ssh-test-password" type="password" placeholder="输入登录密码" autocomplete="off" aria-required="true" aria-describedby="ssh-password-note ssh-password-error"></div>'
      + '<p class="np-err" id="ssh-password-error" role="alert" hidden></p><p class="ssh-hint" id="ssh-password-note">' + SSH_PASSWORD_NOTE + '</p></div>'
      + '<div class="np-f"><button type="button" class="st-btn" data-ssh-password-close>取消</button><button type="button" class="st-btn is-pri" data-ssh-password-submit>开始检测</button></div></div>';
    sshPasswordDialog.hidden = false;
    sshPasswordDialog.querySelector('input').focus({ preventScroll: true });
  }
  function sshSubmitPassword() {
    var request = sshPasswordRequest; if (!request) return;
    var input = sshPasswordDialog.querySelector('input'), value = input.value;
    if (!value) {
      input.setAttribute('aria-invalid', 'true'); input.closest('.np-in').classList.add('is-err');
      var error = sshPasswordDialog.querySelector('#ssh-password-error'); error.textContent = '请输入登录密码'; error.hidden = false; input.focus(); return;
    }
    sshRememberPassword(request.host, value); input.value = ''; value = '';
    sshClosePassword(); request.ready(sshCachedPassword(request.host));
  }
  window.addEventListener('pagehide', function () {
    sshPasswords.forEach(function (entry) { clearTimeout(entry.timer); entry.value = ''; }); sshPasswords.clear(); sshClosePassword();
  });

  var SSH_CFG = [['gpu-cluster', '10.12.3.40', '训练集群'], ['lab-server', 'lab.example.edu', '实验室服务器'], ['hpc-login', 'hpc-login.example.org', '超算登录节点']];
  function hosts() { return st.ssh || []; }
  function sshBadge(h) {
    var ok = h.status === 'ok', busy = sshChecking.has(h);
    return '<em class="pm-src' + (ok && !busy ? ' is-ok' : '') + '">' + (busy ? '检测中…' : ok ? '已连接' : '未检测') + '</em>';
  }
  function sshAuth(h) { return h.auth === 'pass' ? '密码' : 'SSH 密钥'; }
  function sshTestBtn(h, i, detail) {
    return '<button type="button" class="st-btn' + (detail ? ' ssh-action' : ' is-quiet pm-rm') + '" data-ssh-test="' + i + '"' + (sshChecking.has(h) ? ' aria-disabled="true"' : '') + '>' + (detail ? icon('tReplay') + '重新检测' : '检测') + '</button>';
  }
  function sshRemoveBtn(i, detail) {
    return '<button type="button" class="st-btn is-quiet pm-rm' + (detail ? ' ssh-action ssh-remove' : '') + '" data-ssh-rm="' + i + '">' + (detail ? icon('trash') : '') + '移除</button>';
  }
  function sshList() {
    var list = hosts();
    var rows = list.length ? list.map(function (h, i) {
      return '<div class="st-row pm-row ssh-row"><button type="button" class="ssh-entry" data-ssh-detail="' + i + '" aria-label="查看 SSH 主机 ' + esc(h.name) + ' 的详情">'
        + '<span class="ssh-ic">' + icon('server') + '</span><span class="st-l"><b><span class="pm-n">' + esc(h.name) + '</span>' + sshBadge(h) + '</b><small class="pm-d">' + esc((h.user ? h.user + '@' : '') + h.host + (h.port && h.port !== '22' ? ':' + h.port : '')) + ' · ' + sshAuth(h) + ' · ' + esc(h.dir || SSH_DIR) + '</small></span>' + icon('tChev', 'ssh-entry-arrow') + '</button>'
        + '<div class="st-c">' + sshTestBtn(h, i, false) + '<button type="button" class="st-btn is-quiet pm-rm" data-ssh-edit="' + i + '">编辑</button>' + sshRemoveBtn(i, false) + '</div></div>';
    }).join('') : '<div class="pm-empty ssh-empty"><span class="ssh-eic">' + icon('server') + '</span><b>还没有 SSH 主机</b><small>添加实验室服务器或计算集群后，研究任务可以在上面运行代码和计算</small>' + '<button type="button" class="st-btn is-pri" data-ssh-new>' + icon('plusS') + '添加主机</button></div>';
    return '<section class="st-g"><div class="pm-h"><h3>SSH 主机</h3>' + (list.length ? '<button type="button" class="st-btn is-pri ssh-add" data-ssh-new>' + icon('plusS') + '添加</button>' : '') + '</div><div class="st-card pm-card ssh-list">' + rows + '</div></section>';
  }
  function sshValue(label, value, fallback, cls) {
    return '<div class="ssh-value' + (cls ? ' ' + cls : '') + '"><dt>' + label + '</dt><dd' + (value ? '' : ' class="is-empty"') + '>' + esc(value || fallback) + '</dd></div>';
  }
  function sshEditBtn(section, label) {
    return '<button type="button" class="st-btn is-quiet ssh-action" data-ssh-section="' + section + '" aria-label="编辑' + label + '">' + icon('pen') + '编辑</button>';
  }
  function sshDetailPage(h) {
    var env = h.environment || {};
    var checked = h.checkedAt ? new Date(h.checkedAt).toLocaleString('zh-CN', {
      year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
    }) : '暂无记录';
    return '<div class="ssh-detail"><div class="st-card ssh-summary"><span class="ssh-ic">' + icon('server') + '</span><div class="ssh-summary-text"><h3>' + esc(h.name) + '</h3>' + sshBadge(h)
      + (h.name !== h.host ? '<p>' + esc(h.host) + '</p>' : '') + '</div><div class="st-c">' + sshTestBtn(h, sshDetail, true) + sshRemoveBtn(sshDetail, true) + '</div></div>'
      + '<section class="st-g"><div class="ssh-section-head"><h3>计算环境</h3><span class="ssh-checked">最近检测 · ' + esc(checked) + '</span></div>'
      + '<dl class="st-card ssh-env">' + sshValue('操作系统', env.os, '未获取') + sshValue('CPU', env.cpu, '未获取') + sshValue('GPU', env.gpu, '未获取') + sshValue('内存', env.memory, '未获取') + '</dl></section>'
      + '<section class="st-g"><div class="ssh-section-head"><h3>连接信息</h3>' + sshEditBtn('connection', '连接信息') + '</div>'
      + '<dl class="st-card ssh-values">' + sshValue('连接主机', h.host, '', 'is-code') + sshValue('显示名称', h.name) + sshValue('Agent 使用说明', h.note, '未填写', 'is-note')
      + sshValue('认证方式', sshAuth(h)) + sshValue('用户名', h.user, '使用 SSH 配置', 'is-code') + sshValue('端口', h.port, '使用 SSH 配置', 'is-code')
      + (h.auth === 'pass' ? '' : sshValue('密钥文件', h.key, '使用 SSH 配置', 'is-code')) + '</dl></section>'
      + '<section class="st-g"><div class="ssh-section-head"><h3>任务配置</h3></div><div class="st-card ssh-task-settings"><div class="ssh-task-row"><dl>' + sshValue('工作目录', h.dir || SSH_DIR, '', 'is-code') + '</dl>' + sshEditBtn('dir', '工作目录') + '</div><div class="ssh-task-row"><dl>'
      + sshValue('并发任务上限', h.limit ? h.limit + ' 个任务' : '', '未设置') + '</dl>' + sshEditBtn('limit', '并发任务上限') + '</div></div></section></div>';
  }
  function fld(k, label, req, ph, hint, extra) {
    var e = sshF.err[k];
    return '<div class="ssh-f"><label class="np-l" for="ssh-' + k + '">' + label + (req ? '<i aria-hidden="true">*</i>' : '<span>选填</span>') + '</label>'
      + '<div class="ssh-line"><div class="np-in' + (e ? ' is-err' : '') + '"><input id="ssh-' + k + '" data-ssh="' + k + '" type="' + (k === 'pass' ? 'password' : 'text') + '" value="' + esc(sshF[k] || '') + '" placeholder="' + esc(ph) + '" autocomplete="off"' + (req ? ' aria-required="true"' : '') + (e ? ' aria-invalid="true"' : '') + '></div>' + (extra || '') + '</div>'
      + (e ? '<p class="np-err" role="alert">' + e + '</p>' : hint ? '<p class="ssh-hint">' + hint + '</p>' : '') + '</div>';
  }
  function sshForm() {
    var F = sshF;
    if (SSH_FIELDS[F.section]) {
      return '<div class="ssh-form">' + (F.section === 'dir'
        ? fld('dir', '远端工作目录', false, SSH_DIR, '留空时使用默认工作目录')
        : fld('limit', SSH_FIELDS.limit, false, '输入正整数', '允许这台主机同时运行的任务数'))
        + '<div class="ssh-foot"><span class="sp"></span><button type="button" class="st-btn" data-ssh-cancel>取消</button><button type="button" class="st-btn is-pri" data-ssh-save>保存</button></div></div>';
    }
    var cfg = '<div class="ssh-cfg"><button type="button" class="st-btn" data-ssh-cfg aria-haspopup="menu" aria-expanded="' + sshCfgOpen + '">从 ~/.ssh/config 选择' + icon('tCaret') + '</button>'
      + (sshCfgOpen ? '<div class="ssh-menu" role="menu">' + SSH_CFG.map(function (c) { return '<button type="button" class="me-i" role="menuitem" data-ssh-pick="' + c[0] + '">' + icon('server') + '<span>' + c[0] + '</span><em>' + c[1] + '</em></button>'; }).join('') + '</div>' : '') + '</div>';
    var test = F.test === 'busy' ? '<p class="ssh-test is-busy"><i></i>正在连接并检查远端工作目录…</p>' : F.test === 'ok' ? '<p class="ssh-test is-ok">' + icon('check') + '连接成功，远端工作目录 ' + esc(F.dir || SSH_DIR) + ' 已就绪</p>' : '';
    return '<div class="ssh-form">'
      + fld('host', '连接主机', true, '输入 IP、域名或 SSH 别名', '连接检测会创建并检查远端工作目录，默认使用 ~/.inkstone/tasks', cfg)
      + fld('name', '显示名称', true, '例如：训练集群', '只用于界面展示，不会改变 SSH 连接目标')
      + '<div class="ssh-f"><label class="np-l" for="ssh-note">Agent 使用说明<span>选填</span></label><textarea id="ssh-note" class="ssh-ta" data-ssh="note" rows="3" placeholder="例如：通过 sbatch 提交；可以用 conda；使用 GPU 分区和 lab 账户">' + esc(F.note || '') + '</textarea><p class="ssh-hint">告诉研究任务在这台主机上怎么运行：提交方式、能否安装软件、环境目录、分区、账户或模块等</p></div>'
      + '<div class="ssh-f"><div class="np-l">认证方式</div><div class="theme-seg st-seg" role="radiogroup" aria-label="认证方式">'
      + [['key', 'SSH 密钥'], ['pass', '密码']].map(function (o) { var on = F.auth === o[0]; return '<button type="button" role="radio" aria-checked="' + on + '" data-ssh-auth="' + o[0] + '"' + (on ? ' class="on"' : '') + '>' + o[1] + '</button>'; }).join('') + '</div>'
      + '<p class="ssh-hint">' + (F.auth === 'pass' ? SSH_PASSWORD_NOTE : '使用这台电脑上已配置好的 SSH 密钥认证，不会上传或保存私钥') + '</p></div>'
      + '<div class="ssh-f"><button type="button" class="ssh-adv" data-ssh-adv aria-expanded="' + !!F.adv + '">' + icon('tChev') + '高级连接设置<span>覆盖 ~/.ssh/config 中的同名配置</span></button>'
      + (F.adv ? '<div class="ssh-grid">' + fld('user', '用户名', false, '默认读取 ~/.ssh/config', '') + fld('port', '端口', false, '22', '') + (F.auth === 'key' ? fld('key', '私钥路径', false, '~/.ssh/id_ed25519', '') : '') + (F.section === 'connection' ? '' : fld('dir', '远端工作目录', false, SSH_DIR, '') + fld('limit', SSH_FIELDS.limit, false, '输入正整数', '')) + '</div>' : '') + '</div>'
      + test
      + '<div class="ssh-foot"><button type="button" class="st-btn" data-ssh-try>测试连接</button><span class="sp"></span><button type="button" class="st-btn" data-ssh-cancel>取消</button><button type="button" class="st-btn is-pri" data-ssh-save>' + (F.idx != null ? '保存' : '添加') + '</button></div></div>';
  }
  function sshFocus(selector) {
    var el = root.querySelector(selector);
    if (el) el.focus();
  }
  function sshOpen(i, section) {
    var h = i != null ? hosts()[i] : null;
    sshF = Object.assign({ host: '', name: '', note: '', auth: 'key', user: '', port: '', key: '', dir: '', limit: '' }, h, {
      err: {}, test: null, testedAt: null, idx: i, section: section,
      adv: !!(h && (h.user || h.port || h.key || (!section && (h.dir || h.limit))))
    });
    sshCfgOpen = false;
    render();
    sshFocus('#ssh-' + (SSH_FIELDS[section] ? section : 'host'));
  }
  function sshFormBack() {
    var i = sshF.idx, section = sshF.section;
    sshF = null; sshCfgOpen = false; render();
    sshFocus(section ? '[data-ssh-section="' + section + '"]' : i == null ? '[data-ssh-new]' : '[data-ssh-edit="' + i + '"]');
  }
  function sshUpdateTest(i) {
    var scroller = root.querySelector('.st-body');
    var top = scroller.scrollTop, focused = document.activeElement.dataset.sshTest === String(i);
    render();
    root.querySelector('.st-body').scrollTop = top;
    if (focused) root.querySelector('[data-ssh-test="' + i + '"]').focus({preventScroll: true});
  }
  function sshValidate() {
    var e = {}, section = sshF.section, limit = String(sshF.limit || '').trim();
    if (section !== 'connection' && section !== 'dir' && limit && (!/^\d+$/.test(limit) || !Number.isSafeInteger(+limit) || +limit < 1)) e.limit = '请输入大于 0 的整数';
    if (!SSH_FIELDS[section]) {
      if (!sshF.host.trim()) e.host = '请输入连接主机';
      if (!sshF.name.trim()) e.name = '请输入显示名称';
      if (!e.name && hosts().some(function (h, i) { return h.name === sshF.name.trim() && i !== sshF.idx; })) e.name = '已有同名主机，换一个名称';
    }
    sshF.err = e; return !Object.keys(e).length;
  }
  function sshClick(t) {
    var a;
    if (t.closest('[data-ssh-new]')) { sshOpen(null); return true; }
    if ((a = t.closest('[data-ssh-detail]'))) {
      sshDetail = +a.dataset.sshDetail; render(); sshFocus('[data-ssh-back]'); return true;
    }
    if ((a = t.closest('[data-ssh-section]'))) { sshOpen(sshDetail, a.dataset.sshSection); return true; }
    if ((a = t.closest('[data-ssh-edit]'))) { sshOpen(+a.dataset.sshEdit); return true; }
    if ((a = t.closest('[data-ssh-rm]'))) {
      if (!a.classList.contains('is-confirm')) {
        var content = a.innerHTML;
        a.classList.add('is-confirm'); a.textContent = '确认移除';
        setTimeout(function () { a.classList.remove('is-confirm'); a.innerHTML = content; }, 3000);
        return true;
      }
      var h = hosts().splice(+a.dataset.sshRm, 1)[0]; sshForgetPassword(h); sshDetail = null; save();
      toast('已移除「' + h.name + '」'); render(); sshFocus('[data-ssh-new]'); return true;
    }
    if ((a = t.closest('[data-ssh-test]'))) {
      var i = +a.dataset.sshTest, hh = hosts()[i];
      if (!hh || sshChecking.has(hh)) return true;
      sshRequestPassword(hh, function () {
        if (!hosts().includes(hh) || sshChecking.has(hh)) return;
        sshChecking.add(hh); sshUpdateTest(hosts().indexOf(hh));
        setTimeout(function () {
          sshChecking.delete(hh);
          if (!hosts().includes(hh)) return;
          hh.status = 'ok'; hh.checkedAt = Date.now(); save();
          if (!root.hidden && page === 'compute' && !sshF && (sshDetail === null || hosts()[sshDetail] === hh)) sshUpdateTest(hosts().indexOf(hh));
          toast('「' + hh.name + '」连接正常');
        }, 1100);
      });
      return true;
    }
    if (t.closest('[data-ssh-back],[data-ssh-cancel]')) {
      if (sshF) sshFormBack();
      else { var back = sshDetail; sshDetail = null; render(); sshFocus('[data-ssh-detail="' + back + '"]'); }
      return true;
    }
    if (t.closest('[data-ssh-cfg]')) { sshCfgOpen = !sshCfgOpen; render(); return true; }
    if ((a = t.closest('[data-ssh-pick]'))) { var c = SSH_CFG.filter(function (x) { return x[0] === a.dataset.sshPick; })[0]; sshF.host = c[0]; if (!sshF.name) sshF.name = c[2]; sshF.err = {}; sshF.test = null; sshCfgOpen = false; render(); return true; }
    if ((a = t.closest('[data-ssh-auth]'))) { if (sshF.auth !== a.dataset.sshAuth) sshF.test = null; sshF.auth = a.dataset.sshAuth; render(); return true; }
    if (t.closest('[data-ssh-adv]')) { sshF.adv = !sshF.adv; render(); return true; }
    if (t.closest('[data-ssh-try]')) {
      if (!sshF.host.trim()) { sshF.err = { host: '请先输入连接主机' }; render(); return true; }
      var form = sshF;
      sshRequestPassword(form, function () {
        if (sshF !== form || root.hidden || page !== 'compute') return;
        var testing = {}; form.test = 'busy'; form.testing = testing; render();
        setTimeout(function () { if (sshF === form && form.testing === testing && form.test === 'busy') { form.test = 'ok'; form.testedAt = Date.now(); render(); } }, 1200);
      });
      return true;
    }
    if (t.closest('[data-ssh-save]')) {
      if (!sshValidate()) { if (sshF.err.limit) sshF.adv = true; render(); sshFocus('.np-in.is-err input'); return true; }
      var F = sshF, list = hosts(), old = list[F.idx], o = Object.assign({}, old);
      if (!SSH_FIELDS[F.section]) Object.assign(o, {
        name: F.name.trim(), host: F.host.trim(), note: F.note, auth: F.auth, user: F.user, port: F.port, key: F.key
      });
      if (!F.section || F.section === 'dir') o.dir = F.dir.trim();
      if (!F.section || F.section === 'limit') o.limit = +F.limit || '';
      var connectionChanged = !old || ['host', 'auth', 'user', 'port', 'key', 'dir'].some(function (k) { return (old[k] || '') !== (o[k] || ''); });
      if (old && (old.auth !== o.auth || sshPasswordKey(old) !== sshPasswordKey(o))) sshForgetPassword(old);
      if (connectionChanged) { o.status = 'unchecked'; delete o.checkedAt; delete o.environment; }
      if (F.test === 'ok') { o.status = 'ok'; o.checkedAt = F.testedAt; }
      if (old) list[F.idx] = o; else list.push(o);
      st.ssh = list; save();
      toast((old ? '已保存「' : '已添加 SSH 主机「') + o.name + '」'); sshFormBack(); return true;
    }
    return false;
  }

  /* 设置里改了默认运行位置，同步输入框下方的「本机 / 云端」 */
  function syncRun() { if (g.TASK_RUN) g.TASK_RUN(st.runAt === 'cloud' ? '云端' : '本机'); }
  /* ---------- 弹窗 ---------- */
  var root = null;
  function render() {
    var title = PAGES.filter(function (p) { return p[0] === page; })[0][2];
    if (page === 'compute' && (sshF || sshDetail !== null)) {
      var back = sshF && sshDetail !== null ? 'SSH 主机详情' : '远程计算';
      var sub = sshF ? sshF.idx == null ? '添加 SSH 主机' : '编辑' + (SSH_FIELDS[sshF.section] || (sshF.section ? '连接信息' : ' SSH 主机')) : 'SSH 主机详情';
      title = '<button type="button" class="st-back" data-ssh-back aria-label="返回' + back + '">' + icon('back') + '</button>' + sub;
    }
    if (page === 'plug' && skillImport) title = '<button type="button" class="st-back" data-si-back aria-label="返回我的插件">' + icon('back') + '</button>导入技能';
    if (page === 'plug' && customConnector) title = '<button type="button" class="st-back" data-cc-back aria-label="返回我的连接器">' + icon('back') + '</button>自定义连接器';
    root.querySelector('.st-nav').innerHTML = '<div class="st-nh">设置</div>' + PAGES.map(function (p) { return '<button type="button" class="st-ni' + (p[0] === page ? ' on' : '') + '" data-page="' + p[0] + '"' + (p[0] === page ? ' aria-current="page"' : '') + '>' + icon(p[1]) + '<span>' + p[2] + '</span></button>'; }).join('');
    root.querySelector('.st-main').innerHTML = '<header class="st-h"><h2 id="st-title">' + title + '</h2><button type="button" class="st-x" data-st-close aria-label="关闭设置">' + icon('close') + '</button></header><div class="st-body' + (page === 'plug' && customConnector ? ' is-connector' : '') + '">' + body() + '</div>';
    if (S.syncTheme) S.syncTheme();
  }
  function open(p) {
    if (!root) {
      root = document.createElement('div'); root.className = 'st-wrap'; root.hidden = true;
      root.innerHTML = '<div class="st-scrim" data-st-close></div><div class="st-dlg" role="dialog" aria-modal="true" aria-labelledby="st-title" tabindex="-1"><nav class="st-nav" aria-label="设置分类"></nav><div class="st-main"></div></div>';
      document.body.appendChild(root);
      root.addEventListener('click', onClick); root.addEventListener('change', onChange); root.addEventListener('input', onInput);
      ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(function (name) { root.addEventListener(name, function (e) { if (page === 'plug' && skillImport) skillImport.drag(e); }); });
      root.addEventListener('keydown', function (e) { if (page === 'plug' && skillImport) skillImport.keydown(e); });
      root.addEventListener('keydown', function (e) { if (page === 'plug' && customConnector) customConnector.keydown(e); });
      root.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.hasAttribute('data-cred-in')) { e.preventDefault(); var cs = root.querySelector('[data-cred-save]'); if (cs) cs.click(); return; } if (e.key === 'Enter' && e.target.dataset && e.target.dataset.ssh && e.target.tagName === 'INPUT') { e.preventDefault(); var b = root.querySelector('[data-ssh-save]'); if (b) b.click(); } });
    }
    sshClosePassword(); page = p || 'sys'; sshF = null; sshDetail = null; sshCfgOpen = false; skillImport = null; customConnector = null; render(); root.hidden = false; document.documentElement.classList.add('st-open');
    root.querySelector('.st-dlg').focus();
  }
  function close() { sshClosePassword(); if (root) { root.hidden = true; document.documentElement.classList.remove('st-open'); } }
  function onClick(e) {
    var t;
    if (e.target.closest('[data-st-close]')) { close(); return; }
    if ((t = e.target.closest('[data-page]'))) { page = t.dataset.page; sshF = null; sshDetail = null; sshCfgOpen = false; skillImport = null; customConnector = null; credOpen = null; render(); return; }
    if (page === 'plug' && skillImport && skillImport.click(e)) return;
    if (page === 'plug' && customConnector && customConnector.click(e)) return;
    if (page === 'compute' && sshClick(e.target)) return;
    if (page === 'cred' && credClick(e.target)) return;
    if (sshCfgOpen && !e.target.closest('.ssh-cfg')) { sshCfgOpen = false; render(); }
    if ((t = e.target.closest('[data-sw]'))) { st[t.dataset.sw] = !st[t.dataset.sw]; save(); t.classList.toggle('on', st[t.dataset.sw]); t.setAttribute('aria-checked', st[t.dataset.sw]); if (t.dataset.sw === 'homeSuggestions' && g.TASK_SUGGESTIONS) g.TASK_SUGGESTIONS(); return; }
    if ((t = e.target.closest('[data-seg]'))) { st[t.dataset.seg] = t.dataset.v; save(); if (t.dataset.seg === 'font') applyFont(); if (t.dataset.seg === 'runAt') syncRun(); render(); return; }
    if ((t = e.target.closest('[data-pm-tab]'))) { plugTab = t.dataset.pmTab; render(); var tb = root.querySelector('[data-pm-tab="' + plugTab + '"]'); if (tb) tb.focus(); return; }
    if ((t = e.target.closest('[data-pm-sw]'))) { var off = st.plugOff = st.plugOff || {}, k = t.dataset.pmSw; if (!plugItems().some(function (x) { return x.key === k && x.available; })) return; if (off[k]) delete off[k]; else off[k] = true; save(); toast(off[k] ? '已停用' : '已启用'); render(); return; }
    if ((t = e.target.closest('[data-pm-rm]'))) {
      if (!t.classList.contains('is-confirm')) { t.classList.add('is-confirm'); t.textContent = '确认移除'; clearTimeout(t._t); t._t = setTimeout(function () { t.classList.remove('is-confirm'); t.textContent = '移除'; }, 3000); return; }
      var rk = t.dataset.pmRm; if (rk.indexOf('custom:') === 0) { st.customConnectors = (st.customConnectors || []).filter(function (c) { return 'custom:' + c.id !== rk; }); save(); toast('已移除自定义连接器'); } else if (g.MARKET) g.MARKET.toggleAdd(rk); if (st.plugOff) { delete st.plugOff[rk]; save(); } render(); return;
    }
    if ((t = e.target.closest('[data-st-act]'))) {
      var a = t.dataset.stAct;
      if (a === 'goPlug') { close(); location.hash = ''; if (g.onShellNav) g.onShellNav('plugin'); return; }
      if (a === 'logout') { close(); toast('原型演示：退出登录'); return; }
      if (a === 'feedback' && g.FEEDBACK) { g.FEEDBACK.open(); return; }
      if (a === 'customConnector') { connectorOpen(); return; }
      if (a === 'importSkill') { skillImport = g.SKILL_IMPORT.create({ render: render, back: importBack, active: function (s) { return page === 'plug' && skillImport === s && !root.hidden; }, done: function (items) { var n = g.MARKET.importSkills(items); plugTab = 'skill'; importBack(); toast('已导入 ' + n + ' 个技能'); } }); render(); root.querySelector('[data-si-tab="local"]').focus(); return; }
      toast({ sysNotify: '原型演示：打开系统通知设置', clearCache: '原型演示：清理缓存前会再次确认', workDir: '原型演示：选择新的工作目录', update: '当前已是最新版本（0.9.4）', site: '原型演示：在浏览器打开端砚官网', docs: '原型演示：在浏览器打开帮助文档', changelog: '原型演示：在浏览器打开更新日志', feedback: '原型演示：打开意见反馈', addKey: '原型演示：填写服务凭证', rmKey: '原型演示：移除凭证', requestQuota: '原型演示：打开墨点提额申请', upgrade: '原型演示：查看套餐', usage: '原型演示：打开使用明细', editMe: '原型演示：编辑资料', terms: '原型演示：打开用户协议', privacy: '原型演示：打开隐私政策', feedback: '原型演示：打开意见反馈' }[a] || '原型演示');
    }
  }
  function onInput(e) {
    if (page === 'plug' && skillImport && skillImport.input(e)) return;
    if (page === 'plug' && customConnector && customConnector.input(e)) return;
    if (e.target.hasAttribute && e.target.hasAttribute('data-cred-in')) { credVal = e.target.value; if (credErr) { credErr = ''; var w0 = e.target.closest('.np-in'); w0.classList.remove('is-err'); var er0 = root.querySelector('#cred-err'); if (er0) er0.outerHTML = ''; } return; }
    var k = e.target.dataset && e.target.dataset.ssh;
    if (!k || !sshF) return;
    sshF[k] = e.target.value;
    if (sshF.err[k]) {
      delete sshF.err[k];
      var w = e.target.closest('.np-in'); if (w) w.classList.remove('is-err');
      var er = e.target.closest('.ssh-f').querySelector('.np-err'); if (er) er.remove();
    }
    if (['host', 'dir', 'user', 'port', 'key'].includes(k)) {
      sshF.test = null;
      var result = root.querySelector('.ssh-test'); if (result) result.remove();
    }
  }
  function onChange(e) {
    if (page === 'plug' && skillImport && skillImport.change(e)) return;
    if (page === 'plug' && customConnector && customConnector.change(e)) return;
    var k = e.target.dataset.set; if (!k) return;
    st[k] = e.target.value; save();
    if (k === 'appr') { var at = document.getElementById('appr-t'); if (at) at.textContent = st.appr; render(); }
    if (k === 'lang' && st.lang === 'en') toast('原型暂只提供中文界面');
  }
  document.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; if (sshPasswordRequest) { e.preventDefault(); sshClosePassword(true); e.stopPropagation(); return; } if (root && !root.hidden) { close(); e.stopPropagation(); } }, true);
  if (DEF.recTool === undefined && st.recTool === undefined) st.recTool = true;
  g.SETTINGS = { open: open, close: close, get: function (k) { return st[k]; }, set: function (k, v) { st[k] = v; save(); } };
})(window);
