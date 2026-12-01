/* 对话输入文件：Blob 存在 IndexedDB，消息仅保存引用；所有内容在本地预览。 */
(function (g) {
  'use strict';
  var M = g.MARKET, memory = new Map(), previews = new Map(), urls = [], opening;
  var TEXT_LIMIT = 512 * 1024;
  function database() {
    if (!opening) opening = new Promise(function (resolve, reject) {
      if (!g.indexedDB) { reject(new Error('无法使用本地文件存储')); return; }
      var req = indexedDB.open('inkstone-input-files', 1);
      req.onupgradeneeded = function () { req.result.createObjectStore('files'); };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
    return opening;
  }
  function put(file) {
    var key = 'upload-' + (g.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + '-' + Math.random().toString(36).slice(2));
    memory.set(key, file);
    database().then(function (db) { return new Promise(function (resolve, reject) { var tx = db.transaction('files', 'readwrite'); tx.objectStore('files').put(file, key); tx.oncomplete = resolve; tx.onabort = tx.onerror = function () { reject(tx.error); }; }); }).catch(function () { M.toast('文件已上传，但本地保存失败；本次打开期间仍可预览。'); });
    return key;
  }
  async function get(key) {
    if (!key) return null;
    if (memory.has(key)) return memory.get(key);
    var bundled = g.CHAT_DEMO && g.CHAT_DEMO.inputFiles;
    if (bundled && Object.prototype.hasOwnProperty.call(bundled, key)) {
      var meta = bundled[key], response = await fetch(meta.src);
      if (!response.ok) throw new Error('演示附件无法读取');
      var sample = new File([await response.blob()], meta.name, { type: meta.mime });
      memory.set(key, sample);
      return sample;
    }
    var db = await database(), file = await new Promise(function (resolve, reject) { var req = db.transaction('files').objectStore('files').get(key); req.onsuccess = function () { resolve(req.result || null); }; req.onerror = function () { reject(req.error); }; });
    if (file) memory.set(key, file); return file;
  }
  function identity(a) { return a.fileRef || a.id || a.name + ':' + (a.size || 0); }
  function ext(a) { return (a.ext || (a.name.match(/\.([^.]+)$/) || ['', ''])[1]).toLowerCase(); }
  function objectUrl(file, type) { var url = URL.createObjectURL(type ? new Blob([file], { type: type }) : file); urls.push(url); return url; }
  function notify(key) { document.dispatchEvent(new CustomEvent('pm-input-preview', { detail: { key: key } })); }
  function csv(text, separator) {
    var rows = [], row = [], value = '', quoted = false, cut = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (c === '"') { if (quoted && text[i + 1] === '"') { value += '"'; i++; } else quoted = !quoted; }
      else if (!quoted && c === separator) { row.push(value); value = ''; }
      else if (!quoted && (c === '\n' || c === '\r')) {
        if (c === '\r' && text[i + 1] === '\n') i++;
        row.push(value); rows.push(row); row = []; value = '';
        if (rows.length >= 201) { cut = i < text.length - 1; break; }
      } else value += c;
    }
    if (!cut && (value || row.length)) { row.push(value); rows.push(row); }
    return { rows: rows.slice(0, 201), cut: cut || rows.length > 201 };
  }
  function safeMarkdown(text, bundled) {
    var template = document.createElement('template'); template.innerHTML = g.MD.render(text);
    // 只有随原型发布、显式列出图片的文档样例可以显示完整的图表和媒体。
    var assets = bundled && bundled.markdownAssets;
    var blocked = 'script,style,iframe,object,embed,form,input,math' + (assets ? '' : ',button,svg');
    template.content.querySelectorAll(blocked).forEach(function (el) { el.remove(); });
    template.content.querySelectorAll('img').forEach(function (el) {
      var src = el.getAttribute('src');
      if (assets && assets.indexOf(src) >= 0) {
        el.src = new URL(src, new URL(bundled.src, document.baseURI)).href;
        return;
      }
      var label = document.createElement('span');
      label.className = 'input-image-note';
      label.textContent = '［图片：' + (el.getAttribute('alt') || '外部图片') + '］';
      el.replaceWith(label);
    });
    var dataAttrs = assets ? ['data-art', 'data-chart', 'data-i', 'data-md-copy', 'data-fn', 'data-n'] : ['data-fn', 'data-n'];
    template.content.querySelectorAll('*').forEach(function (el) {
      Array.from(el.attributes).forEach(function (a) {
        if (/^on/i.test(a.name) || /^(style|srcset)$/.test(a.name) || (a.name === 'src' && el.tagName !== 'IMG') || (a.name.indexOf('data-') === 0 && dataAttrs.indexOf(a.name) < 0)) el.removeAttribute(a.name);
      });
      if (el.tagName === 'A') {
        var href = el.getAttribute('href') || '';
        if (!/^(https?:\/\/|mailto:|#)/i.test(href)) el.removeAttribute('href');
        if (/^https?:\/\//i.test(href)) { el.setAttribute('target', '_blank'); el.setAttribute('rel', 'noopener noreferrer'); }
      }
    });
    return template.innerHTML;
  }
  function state(meta) {
    var key = identity(meta); if (previews.has(key)) return previews.get(key);
    var p = { status: 'loading' }; previews.set(key, p);
    get(meta.fileRef).then(async function (file) {
      if (!file) { p.status = 'missing'; return; }
      p.kind = ext(meta);
      var type = p.kind === 'pdf' ? 'application/pdf' : p.kind === 'svg' ? 'image/svg+xml' : null;
      p.url = objectUrl(file, type);
      if (/^(md|markdown|txt|csv|tsv|json|jsonl|yaml|yml|log|py|r|js|ts|css|html|htm|xml|svg|sh|sql|tex|ipynb|pdb|cif|mmcif|sdf|xyz)$/.test(p.kind) || /^text\//.test(file.type)) {
        p.text = await file.slice(0, TEXT_LIMIT).text(); p.cut = file.size > TEXT_LIMIT;
        if (/^(md|markdown)$/.test(p.kind)) p.markdown = safeMarkdown(p.text, g.CHAT_DEMO?.inputFiles?.[meta.fileRef]);
        if (/^(csv|tsv)$/.test(p.kind)) p.csv = csv(p.text, p.kind === 'tsv' ? '\t' : ',');
      }
      p.status = 'ready';
    }).catch(function () { p.status = 'error'; }).finally(function () { notify(key); });
    return p;
  }
  async function download(meta) { var file = await get(meta.fileRef); if (!file) { M.toast('文件内容尚未保留，请先选择原文件。'); return; } var a = document.createElement('a'); a.href = objectUrl(file); a.download = meta.name; a.click(); }
  /* 消息保持逐文件引用，界面按一次选择的文件夹分组；同名目录和同名文件互不覆盖。 */
  function groups(attachments, includeReferences) {
    var out = [], folders = new Map();
    (attachments || []).forEach(function (file, index) {
      if (file.kind !== 'upload' && !(includeReferences && file.kind === 'file')) return;
      var group = file.folderId && folders.get(file.folderId);
      if (!group) {
        group = { id: file.folderId || identity(file), folder: !!file.folderId, name: file.folderName || file.name, files: [], index: index, size: 0, pct: 100 };
        out.push(group); if (file.folderId) folders.set(file.folderId, group);
      }
      group.files.push(file); group.size += file.size || 0;
    });
    out.forEach(function (group) {
      group.pct = group.files.reduce(function (sum, file) { return sum + (file.pct == null ? 100 : file.pct); }, 0) / group.files.length;
    });
    return out;
  }
  function tree(group) {
    var root = { name: group.name, path: '', children: [] }, maps = new WeakMap(); maps.set(root, new Map());
    group.files.forEach(function (file) {
      var parts = (file.relativePath || file.name).split('/').filter(function (part) { return part && part !== '.' && part !== '..'; });
      if (parts[0] === group.name) parts.shift();
      if (!parts.length) parts.push(file.name);
      var parent = root, path = '';
      parts.forEach(function (name, i) {
        path += (path ? '/' : '') + name;
        if (i === parts.length - 1) { parent.children.push({ name: name, path: path, file: file }); return; }
        var siblings = maps.get(parent), node = siblings.get(name);
        if (!node) { node = { name: name, path: path, children: [] }; siblings.set(name, node); maps.set(node, new Map()); parent.children.push(node); }
        parent = node;
      });
    });
    function sort(node) { node.children.sort(function (a, b) { return Number(!!a.file) - Number(!!b.file) || a.name.localeCompare(b.name, 'zh-CN', { numeric: true }); }); node.children.forEach(function (child) { if (child.children) sort(child); }); }
    sort(root); return root;
  }
  function original(meta) {
    return new Promise(function (resolve) {
      var input = document.createElement('input'); input.type = 'file'; input.hidden = true; document.body.appendChild(input);
      input.addEventListener('change', function () { var file = input.files[0]; input.remove(); if (!file) { resolve(null); return; } if (file.name !== meta.name || (meta.size && file.size !== meta.size)) { M.toast('请选择同名且大小一致的原始文件。'); resolve(null); return; } resolve(put(file)); }, { once: true });
      input.addEventListener('cancel', function () { input.remove(); resolve(null); }, { once: true }); input.click();
    });
  }
  window.addEventListener('pagehide', function () { urls.forEach(function (url) { URL.revokeObjectURL(url); }); });
  g.INPUT_FILES = { thumbnail: function (meta) { var p = state(meta); return p.status === 'ready' ? p.url : ''; }, put: put, groups: groups, tree: tree, identity: identity, state: state, extension: ext, download: download, original: original, csv: csv, invalidate: function (key) { previews.delete(key); } };
})(window);
