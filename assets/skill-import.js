/* 设置 › 导入技能。其他应用使用原型数据，本地文件只在浏览器内读取。 */
(function (g) {
  'use strict';
  var icon = g.SHELL.icon, esc = g.MARKET.esc;
  var SOURCES = [
    ['agents', 'Agent Skills', '~/.agents/skills', 'brain', 'paper-search,systematic-review,citation-check,data-cleaning,statistical-analysis,experiment-design,figure-design,report-ui,research-tool-router,pdf,docx,xlsx,pptx,latex,python-analysis,r-analysis,protein-analysis,molecular-docking,materials-search,climate-data,literature-map,grant-writing,academic-translation,peer-review,research-plan,notebook,reference-manager,science-writing'],
    ['claude', 'Claude 技能', '~/.claude/skills', 'spark', 'report-ui,paper-deep-reading,frontend-design'],
    ['codex', 'Codex 技能', '~/.codex/skills', 'cmd', 'research-tool-router,code-review,test-runner,debugging,api-design,release-notes'],
    ['cursor', 'Cursor 技能', '~/.cursor/skills', 'cube', 'project-context']
  ];
  function sample() {
    return SOURCES.map(function (s) { return { id: s[0], name: s[1], path: s[2], ic: s[3], open: false, items: s[4].split(',').map(function (n, i) { return { key: s[0] + '-' + i, name: n, slug: n, desc: ({ 'paper-search': '检索论文并整理与研究问题相关的文献。', 'report-ui': '将研究数据与结论整理为带图表的 HTML 报告。', 'research-tool-router': '为科研任务选择技能和连接器，并在失败时提供替代方案。' })[n] || '使用 ' + n + ' 完成相关任务，按技能说明执行并交付结果。', source: s[1], selected: false }; }) }; });
  }
  function create(opts) {
    var F = { tab: 'local', review: false, local: [], sources: sample(), error: '', busy: false, version: 0 };
    function all() { return F.tab === 'local' ? F.local : F.sources.reduce(function (a, s) { return a.concat(s.items); }, []); }
    function picked() { return all().filter(function (x) { return x.selected; }); }
    function redraw(focus) { if (!opts.active(api)) return; opts.render(); if (focus) { var b = document.querySelector(focus); if (b) b.focus(); } }
    function control(text, attr, cls, disabled) { return '<button type="button" class="st-btn' + (cls ? ' ' + cls : '') + '" ' + attr + (disabled ? ' disabled' : '') + '>' + text + '</button>'; }
    function duplicate(x, list) {
      var norm = function (s) { return String(s || '').trim().toLowerCase(); }, n = norm(x.name);
      var M = g.MARKET, added = M.added();
      return M.SK.some(function (s) { return added[s.id] && (norm(s.zh) === n || norm(s.slug) === n); }) || list.some(function (s) { return s !== x && norm(s.name) === n; });
    }
    function valid() { var list = picked(); return list.length && list.every(function (x) { return x.name.trim() && (!duplicate(x, list) || x.keep === 'both'); }); }
    function foot(note, next, attr, disabled) { return '<div class="ssh-foot si-foot"><small aria-live="polite">' + note + '</small><span class="sp"></span>' + control('取消', 'data-si-back') + control(next, attr, 'is-pri', disabled) + '</div>'; }
    function tabs() { return '<div class="theme-seg st-seg si-tabs" role="tablist" aria-label="导入方式">' + [['local', '本地导入'], ['apps', '其他应用导入']].map(function (t) { var on = F.tab === t[0]; return '<button type="button" role="tab" id="si-tab-' + t[0] + '" data-si-tab="' + t[0] + '" aria-controls="si-panel" aria-selected="' + on + '" tabindex="' + (on ? '0' : '-1') + '"' + (on ? ' class="on"' : '') + '>' + t[1] + '</button>'; }).join('') + '</div>'; }
    function check(x) { return '<input type="checkbox" data-si-select="' + x.key + '" aria-label="选择 ' + esc(x.name) + '"' + (x.selected ? ' checked' : '') + '>'; }
    function local() {
      return '<div class="si-local"><button type="button" class="np-drop si-drop" data-si-files' + (F.busy ? ' disabled' : '') + '>' + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 17.5a4 4 0 0 1-.3-7.9A6 6 0 0 1 17.8 9a4.5 4.5 0 0 1 .2 8.5M12 21V12m-3.5 3.5L12 12l3.5 3.5"/></svg><b>' + (F.busy ? '正在读取技能…' : '点击或将文件、文件夹拖到此处') + '</b><small>支持 SKILL.md、.zip、.skill 格式</small></button>'
        + '<input type="file" data-si-file-input accept=".md,.zip,.skill" multiple hidden>'
        + '<p class="ssh-hint">压缩包或文件夹内须包含 SKILL.md，可一次导入多个技能。</p><p class="ssh-hint">建议在 SKILL.md 中用 YAML 填写名称和描述；缺少名称时使用文件夹名，缺少描述时仅支持手动调用。</p>'
        + (F.local.length ? '<div class="st-card si-files">' + F.local.map(function (x) { return '<label class="si-file">' + check(x) + '<span class="st-l"><b>' + esc(x.name) + '</b><small>' + esc(x.path) + '</small></span><span class="st-dim">' + (x.desc ? '可导入' : '缺少描述') + '</span></label>'; }).join('') + '</div>' : '') + '</div>';
    }
    function apps() {
      var list = all(), conflicts = new Set(list.filter(function (x) { return duplicate(x, list); }).map(function (x) { return x.name.toLowerCase(); })).size;
      return '<div class="si-summary"><span aria-live="polite">共 ' + list.length + ' 个技能<span class="si-summary-sub"> · 可批量导入 ' + list.length + ' 个' + (conflicts ? ' · 同名待处理 ' + conflicts + ' 组' : '') + '</span></span>' + control(F.busy ? '读取中…' : '重新读取', 'data-si-refresh', '', F.busy) + '</div>'
        + '<div class="si-sources">' + F.sources.map(function (s) {
          var n = s.items.filter(function (x) { return x.selected; }).length;
          return '<section class="si-source"><div class="si-source-head"><button type="button" class="si-source-toggle" data-si-source="' + s.id + '" aria-expanded="' + s.open + '" aria-controls="si-source-' + s.id + '"><span class="si-chevron">' + icon('tChev') + '</span>' + icon(s.ic) + '<span>' + s.name + '</span><small>' + s.path + '</small></button><span class="si-source-count">' + (n ? '已选 ' + n + ' / ' : '共 ') + s.items.length + ' 个</span>' + control(n === s.items.length ? '取消选择' : '导入', 'data-si-group="' + s.id + '"', 'is-quiet si-link') + '</div>'
            + (s.open ? '<div class="si-source-items" id="si-source-' + s.id + '">' + s.items.map(function (x) { return '<label class="si-app-skill">' + check(x) + '<span>' + esc(x.name) + '</span>' + (duplicate(x, list) ? '<em class="pm-src is-local">同名</em>' : '') + '</label>'; }).join('') + '</div>' : '') + '</section>';
        }).join('') + '</div><p class="ssh-hint si-demo">示例数据，用于预览其他应用的技能导入流程。</p>';
    }
    function review() {
      var list = picked();
      return '<div class="si-review-h"><div><h3>确认导入</h3><p class="ssh-hint">检查技能名称和描述，导入后可在“我的插件”中管理。</p></div>' + control('返回选择', 'data-si-edit', 'is-quiet') + '</div><div class="si-review-list">' + list.map(function (x) {
        var conflict = duplicate(x, list);
        return '<section class="si-review-item" data-si-review="' + x.key + '"><div class="si-review-title">' + icon('spark') + '<b>' + esc(x.name || '未命名技能') + '</b><small>' + esc(x.source || '本地导入') + '</small></div>'
          + '<label class="np-l" for="si-name-' + x.key + '">技能名称</label><div class="np-in"><input id="si-name-' + x.key + '" data-si-name="' + x.key + '" value="' + esc(x.name) + '" aria-required="true"></div>'
          + '<label class="np-l" for="si-desc-' + x.key + '">描述<span>选填</span></label><textarea class="ssh-ta" id="si-desc-' + x.key + '" data-si-desc="' + x.key + '" rows="2" placeholder="说明这个技能能做什么，帮助自动选择工具">' + esc(x.desc) + '</textarea>'
          + '<p class="ssh-hint si-manual"' + (x.desc.trim() ? ' hidden' : '') + '>未填写描述时，仅支持通过 / 手动调用。</p>'
          + conflictHtml(x, conflict) + '</section>';
      }).join('') + '</div>';
    }
    function html() {
      return '<div class="si-page">' + tabs() + '<div role="tabpanel" id="si-panel" aria-labelledby="si-tab-' + F.tab + '">' + (F.review ? review() : F.tab === 'local' ? local() : apps())
        + (F.error ? '<p class="np-err si-error" role="alert">' + esc(F.error) + '</p>' : '') + '</div>'
        + foot(F.review ? '将导入 ' + picked().length + ' 个技能' : picked().length ? '已选择 ' + picked().length + ' 个技能' : '请选择要导入的技能', F.review ? '导入' : '继续', F.review ? 'data-si-save' : 'data-si-next', F.busy || (F.review ? !valid() : !picked().length)) + '</div>';
    }
    function find(key) { return all().filter(function (x) { return x.key === key; })[0]; }
    function conflictHtml(x, conflict) { return '<div class="si-conflict"' + (conflict ? '' : ' hidden') + '>' + icon('tWarn') + '<span>存在同名技能</span><label class="st-sel"><select data-si-conflict="' + x.key + '" aria-label="' + esc(x.name) + ' 的同名处理方式"><option value="">选择处理方式</option><option value="both"' + (x.keep === 'both' ? ' selected' : '') + '>保留两者（自动重命名）</option><option value="skip">跳过此技能</option></select>' + icon('tCaret') + '</label></div>'; }
    function updateReview() {
      var list = picked();
      list.forEach(function (x) { var row = document.querySelector('[data-si-review="' + x.key + '"]'); if (!row) return; row.querySelector('.si-review-title b').textContent = x.name || '未命名技能'; row.querySelector('.si-conflict').hidden = !duplicate(x, list); row.querySelector('.si-manual').hidden = !!x.desc.trim(); var name = row.querySelector('[data-si-name]'); name.setAttribute('aria-invalid', !x.name.trim()); });
      var save = document.querySelector('[data-si-save]'); if (save) save.disabled = !valid();
    }
    function click(e) {
      var t = e.target.closest('[data-si-back],[data-si-tab],[data-si-files],[data-si-source],[data-si-group],[data-si-refresh],[data-si-edit],[data-si-next],[data-si-save]');
      if (!t) return false;
      if (t.hasAttribute('data-si-back')) { opts.back(); return true; }
      if (t.dataset.siTab) { F.tab = t.dataset.siTab; F.review = false; F.error = ''; redraw('[data-si-tab="' + F.tab + '"]'); }
      else if (t.hasAttribute('data-si-files')) { document.querySelector('[data-si-file-input]').click(); }
      else if (t.dataset.siSource) { var s = F.sources.filter(function (s) { return s.id === t.dataset.siSource; })[0]; s.open = !s.open; redraw('[data-si-source="' + s.id + '"]'); }
      else if (t.dataset.siGroup) { var group = F.sources.filter(function (s) { return s.id === t.dataset.siGroup; })[0], on = !group.items.every(function (x) { return x.selected; }); group.items.forEach(function (x) { x.selected = on; }); group.open = true; redraw('[data-si-group="' + group.id + '"]'); }
      else if (t.hasAttribute('data-si-refresh')) { F.busy = true; redraw(); setTimeout(function () { F.busy = false; redraw('[data-si-refresh]'); }, 650); }
      else if (t.hasAttribute('data-si-edit')) { F.review = false; F.error = ''; redraw('[data-si-next]'); }
      else if (t.hasAttribute('data-si-next')) { F.review = true; F.error = ''; redraw('.si-review-h button'); }
      else if (t.hasAttribute('data-si-save') && valid()) {
        var used = g.MARKET.SK.map(function (x) { return (x.zh || x.slug).toLowerCase(); }).concat(g.MARKET.SK.map(function (x) { return x.slug.toLowerCase(); }));
        var items = picked().map(function (x) { var name = x.name.trim(), base = name, i = 2; while (used.indexOf(name.toLowerCase()) >= 0) name = base + ' (' + i++ + ')'; used.push(name.toLowerCase()); return { name: name, slug: name, desc: x.desc.trim(), source: x.source || '本地导入' }; });
        try { opts.done(items); } catch (err) { F.error = '保存失败，本机存储空间可能不足。请减少导入数量后重试。'; redraw(); }
      }
      return true;
    }
    function input(e) {
      var key = e.target.dataset.siName || e.target.dataset.siDesc; if (!key) return false;
      var x = find(key); x[e.target.hasAttribute('data-si-name') ? 'name' : 'desc'] = e.target.value; updateReview(); return true;
    }
    function change(e) {
      var t = e.target;
      if (t.hasAttribute('data-si-file-input')) { readFiles(Array.from(t.files)); return true; }
      if (t.dataset.siSelect) { find(t.dataset.siSelect).selected = t.checked; redraw('[data-si-select="' + t.dataset.siSelect + '"]'); return true; }
      if (t.dataset.siConflict) { var x = find(t.dataset.siConflict); x.keep = t.value; if (t.value === 'skip') x.selected = false; redraw(); return true; }
      if (t.dataset.siName || t.dataset.siDesc) { updateReview(); return true; }
      return false;
    }
    function keydown(e) {
      var t = e.target.closest('[data-si-tab]'); if (!t || ['ArrowLeft', 'ArrowRight', 'Home', 'End'].indexOf(e.key) < 0) return;
      e.preventDefault(); F.tab = e.key === 'Home' ? 'local' : e.key === 'End' ? 'apps' : F.tab === 'local' ? 'apps' : 'local'; F.review = false; F.error = ''; redraw('[data-si-tab="' + F.tab + '"]');
    }
    async function readFiles(files) {
      if (!files.length || F.busy) return; var version = ++F.version;
      F.busy = true; F.error = ''; redraw();
      try {
        var docs = [], errors = [];
        for (var file of files) {
          var path = file.webkitRelativePath || file._skillPath || file.name;
          if (/\.(zip|skill)$/i.test(file.name)) { try { docs = docs.concat(await archive(file)); } catch (err) { errors.push(file.name + '：' + err.message); } }
          else if (/(^|\/)SKILL\.md$/i.test(path)) { if (file.size > 1048576) errors.push(path + '：SKILL.md 超过 1 MB'); else docs.push({ path: path, text: await file.text() }); }
        }
        docs.forEach(function (d, i) {
          var parts = d.path.split('/'), fallback = parts.length > 1 ? parts[parts.length - 2] : '未命名技能';
          var header = d.text.replace(/^\uFEFF/, '').match(/^---\s*\r?\n([\s\S]*?)\r?\n---(?:\s|$)/), text = header ? header[1] : '';
          function field(k) { var m = text.match(new RegExp('^' + k + ':[ \\t]*([^\\r\\n]*)(?:\\r?\\n((?:[ \\t]+[^\\r\\n]*\\r?\\n?)*))?', 'm')); if (!m) return ''; var v = m[1].trim(); if (/^[|>][-+]?$/.test(v)) return (m[2] || '').trim().replace(/\s*\r?\n\s*/g, ' '); return v.replace(/^(["'])([\s\S]*)\1$/, '$2'); }
          if (!d.text.trim()) { errors.push(d.path + '：文件内容为空'); return; }
          F.local.push({ key: 'local-' + version + '-' + i, name: field('name') || fallback, slug: field('name') || fallback, desc: field('description'), path: d.path, source: '本地导入', selected: true });
        });
        F.error = errors.join('；') || (!docs.length ? '未找到 SKILL.md，请选择技能文件，或包含 SKILL.md 的文件夹、压缩包。' : '');
      } catch (err) { F.error = '文件读取失败，请重新选择后重试。'; }
      finally { F.busy = false; redraw(); }
    }
    async function entryFiles(entry, prefix) {
      if (entry.isFile) return [await new Promise(function (resolve, reject) { entry.file(function (f) { f._skillPath = prefix + f.name; resolve(f); }, reject); })];
      var reader = entry.createReader(), list = [], batch;
      do { batch = await new Promise(function (resolve, reject) { reader.readEntries(resolve, reject); }); list = list.concat(batch); } while (batch.length);
      var result = []; for (var child of list) result = result.concat(await entryFiles(child, prefix + entry.name + '/')); return result;
    }
    async function drag(e) {
      if (!e.dataTransfer || Array.from(e.dataTransfer.types).indexOf('Files') < 0) return;
      e.preventDefault(); var drop = e.target.closest('[data-si-files]');
      if (drop) drop.classList.toggle('is-over', e.type === 'dragenter' || e.type === 'dragover');
      if (e.type !== 'drop' || !drop || F.busy) return;
      try { var entries = Array.from(e.dataTransfer.items).map(function (x) { return x.webkitGetAsEntry && x.webkitGetAsEntry(); }).filter(Boolean), files = Array.from(e.dataTransfer.files); if (entries.length) { files = []; for (var entry of entries) files = files.concat(await entryFiles(entry, '')); } await readFiles(files); }
      catch (err) { F.error = '文件夹读取失败，请重新拖入，或选择其中的 SKILL.md 文件。'; redraw(); }
    }
    var api = { html: html, click: click, change: change, input: input, drag: drag, keydown: keydown };
    return api;
  }
  /* 只提取 ZIP 中的 SKILL.md，不执行文件；支持存储和 Deflate 两种常见压缩方式。 */
  async function archive(file) {
    if (file.size > 20 * 1048576) throw new Error('压缩包超过 20 MB，请解压后拖入文件夹');
    var bytes = new Uint8Array(await file.arrayBuffer()), view = new DataView(bytes.buffer), end = -1;
    for (var i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) if (view.getUint32(i, true) === 0x06054b50) { end = i; break; }
    if (end < 0) throw new Error('无法识别 ZIP 格式，请解压后拖入文件夹');
    var offset = view.getUint32(end + 16, true), count = view.getUint16(end + 10, true), result = [];
    for (var n = 0; n < count; n++) {
      if (view.getUint32(offset, true) !== 0x02014b50) throw new Error('压缩包目录损坏');
      var flags = view.getUint16(offset + 8, true), method = view.getUint16(offset + 10, true), size = view.getUint32(offset + 20, true), expanded = view.getUint32(offset + 24, true), len = view.getUint16(offset + 28, true), extra = view.getUint16(offset + 30, true), comment = view.getUint16(offset + 32, true), local = view.getUint32(offset + 42, true);
      var path = new TextDecoder().decode(bytes.slice(offset + 46, offset + 46 + len)); offset += 46 + len + extra + comment;
      if (!/(^|\/)SKILL\.md$/i.test(path) || /(^|\/)__MACOSX\//.test(path)) continue;
      if (flags & 1 || expanded > 1048576 || result.length >= 100) throw new Error('技能文件过大、过多或已加密，请解压后拖入文件夹');
      if (view.getUint32(local, true) !== 0x04034b50) throw new Error('压缩包内容损坏');
      var start = local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true), data = bytes.slice(start, start + size);
      if (method === 8) {
        if (!g.DecompressionStream) throw new Error('当前浏览器不支持解压，请拖入解压后的文件夹');
        data = new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
      } else if (method !== 0) throw new Error('不支持此压缩方式，请解压后拖入文件夹');
      if (data.length !== expanded) throw new Error('压缩包内容不完整');
      result.push({ path: file.name + '/' + path, text: new TextDecoder().decode(data) });
    }
    if (!result.length) throw new Error('未找到 SKILL.md'); return result;
  }
  g.SKILL_IMPORT = { create: create };
})(window);
