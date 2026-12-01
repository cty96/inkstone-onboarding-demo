/* 关联本地目录：保存用户选择的目录清单，文件内容复用输入文件的本地存储与预览。 */
(function (g) {
  'use strict';
  var records = new Map(), opening, names = {};
  try { names = JSON.parse(localStorage.getItem('pm-local-folder-names') || '{}') || {}; } catch (e) {}
  function database() {
    if (!opening) opening = new Promise(function (resolve, reject) {
      var request = indexedDB.open('inkstone-local-folders', 1);
      request.onupgradeneeded = function () { request.result.createObjectStore('folders'); };
      request.onsuccess = function () { resolve(request.result); };
      request.onerror = function () { reject(request.error); };
    });
    return opening;
  }
  function changed() { document.dispatchEvent(new CustomEvent('pm-local-files')); }
  function tree(files, folders) {
    var root = { name: '', path: '', children: [], dirs: new Map() };
    function directory(path) {
      var node = root, parts = path.split('/').filter(Boolean), current = [];
      parts.forEach(function (name) {
        current.push(name);
        if (!node.dirs.has(name)) { var child = { name: name, path: current.join('/'), children: [], dirs: new Map() }; node.dirs.set(name, child); node.children.push(child); }
        node = node.dirs.get(name);
      }); return node;
    }
    (folders || []).forEach(directory);
    files.forEach(function (file) { var parts = file.relativePath.split('/'); parts.pop(); directory(parts.join('/')).children.push({ name: file.name, path: file.relativePath, file: file }); });
    function sort(node) { node.children.sort(function (a, b) { return Number(!!a.file) - Number(!!b.file) || a.name.localeCompare(b.name, 'zh-CN', { numeric: true }); }); node.children.forEach(function (child) { if (!child.file) sort(child); }); delete node.dirs; }
    sort(root); return root.children;
  }
  function directory(ref) {
    if (records.has(ref)) return records.get(ref);
    var state = { status: 'loading' }; records.set(ref, state);
    database().then(function (db) { return new Promise(function (resolve, reject) { var request = db.transaction('folders').objectStore('folders').get(ref); request.onsuccess = function () { resolve(request.result); }; request.onerror = function () { reject(request.error); }; }); }).then(function (record) {
      if (!record) { state.status = 'missing'; return; }
      state.record = record; state.tree = tree(record.files, record.folders); state.status = 'ready';
    }).catch(function () { state.status = 'error'; }).finally(changed);
    return state;
  }
  async function store(name, files, folders, existing) {
    var ref = existing || 'local:' + (g.crypto && crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(36) + Math.random().toString(36).slice(2));
    var record = { name: name, at: Date.now(), folders: folders || [], files: files.map(function (item) {
      var file = item.file, path = item.path;
      return { kind: 'upload', name: file.name, relativePath: path, fileRef: g.INPUT_FILES.put(file), ext: (file.name.match(/\.([^.]+)$/) || ['', ''])[1].toLowerCase(), mime: file.type, size: file.size, uploadedAt: Date.now() };
    }) };
    var db = await database();
    await new Promise(function (resolve, reject) { var tx = db.transaction('folders', 'readwrite'); tx.objectStore('folders').put(record, ref); tx.oncomplete = resolve; tx.onabort = tx.onerror = function () { reject(tx.error); }; });
    names[ref] = name; try { localStorage.setItem('pm-local-folder-names', JSON.stringify(names)); } catch (e) {}
    records.set(ref, { status: 'ready', record: record, tree: tree(record.files, record.folders) }); changed(); return ref;
  }
  function choose(existing) {
    return new Promise(function (resolve, reject) {
      var picker = document.createElement('input'); picker.type = 'file'; picker.webkitdirectory = true; picker.setAttribute('webkitdirectory', ''); picker.setAttribute('directory', ''); picker.multiple = true; picker.hidden = true; document.body.appendChild(picker);
      picker.addEventListener('cancel', function () { picker.remove(); resolve(null); }, { once: true });
      picker.addEventListener('change', function () {
        var files = Array.from(picker.files || []); picker.remove(); if (!files.length) { resolve(null); return; }
        var name = (files[0].webkitRelativePath || files[0].name).split('/')[0];
        if (existing && name !== label(existing).split('/').pop()) { g.MARKET.toast('请选择原来关联的文件夹「' + label(existing).split('/').pop() + '」'); resolve(null); return; }
        store(name, files.map(function (file) { return { file: file, path: file.webkitRelativePath.split('/').slice(1).join('/') || file.name }; }), [], existing).then(resolve, reject);
      }, { once: true }); picker.click();
    });
  }
  async function fromEntry(entry) {
    var files = [], folders = [];
    async function walk(dir, prefix) {
      if (prefix) folders.push(prefix);
      var reader = dir.createReader(), batch;
      do {
        batch = await new Promise(function (resolve, reject) { reader.readEntries(resolve, reject); });
        for (var item of batch) { var path = prefix ? prefix + '/' + item.name : item.name; if (item.isDirectory) await walk(item, path); else if (item.isFile) { var file = await new Promise(function (resolve, reject) { item.file(resolve, reject); }); files.push({ file: file, path: path }); } }
      } while (batch.length);
    }
    await walk(entry, ''); return store(entry.name, files, folders);
  }
  function label(ref) { return names[ref] || ref; }
  g.LOCAL_FILES = { directory: directory, choose: choose, fromEntry: fromEntry, label: label, tree: tree };
})(window);
