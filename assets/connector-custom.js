/* 设置 › 自定义连接器：配置填写 / JSON 添加。只保存原型配置，不启动进程或连接服务。 */
(function (g) {
  'use strict';
  var icon = g.SHELL.icon, esc = g.MARKET.esc;
  var EXAMPLE = JSON.stringify({ mcpServers: { 'research-tools': { command: '/path/to/mcp-server', args: ['--workspace', '/path/to/project'], env: {} } } }, null, 2);
  function record(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  function textMap(value, label) {
    if (value == null) return {};
    if (!record(value) || Object.keys(value).some(function (k) { return !k.trim() || typeof value[k] !== 'string'; })) throw new Error(label + '须为名称和值都是字符串的对象');
    return value;
  }
  function normalize(name, data) {
    if (!record(data)) throw new Error('连接器配置须为 JSON 对象');
    if (typeof name !== 'string' || !name.trim()) throw new Error('请输入连接器名称');
    var type = data.type || (data.url ? 'streamable-http' : 'stdio');
    if (type === 'http' || type === 'streamableHttp') type = 'streamable-http';
    if (type !== 'stdio' && type !== 'streamable-http') throw new Error('类型仅支持 STDIO 或 Streamable HTTP');
    var result = { name: name.trim(), type: type };
    if (type === 'stdio') {
      if (typeof data.command !== 'string' || !data.command.trim()) throw new Error('请输入启动命令或本地可执行文件路径');
      if (data.args != null && (!Array.isArray(data.args) || data.args.some(function (v) { return typeof v !== 'string'; }))) throw new Error('参数须为字符串数组');
      result.command = data.command.trim(); result.args = data.args || []; result.env = textMap(data.env, '环境变量');
      if (Object.keys(result.env).some(function (k) { return !/^[A-Za-z_][A-Za-z0-9_]*$/.test(k); })) throw new Error('环境变量名只能包含字母、数字和下划线，且不能以数字开头');
    } else {
      try { var url = new URL(data.url); if (!/^https?:$/.test(url.protocol) || url.username || url.password) throw new Error(); }
      catch (err) { throw new Error('请输入有效的 HTTP 或 HTTPS 服务地址'); }
      result.url = url.href; result.headers = textMap(data.headers, '请求头');
      if (Object.keys(result.headers).some(function (k) { return !/^[!#$%&'*+.^_`|~0-9A-Za-z-]+$/.test(k) || /[\r\n]/.test(result.headers[k]); })) throw new Error('请求头名称或内容格式不正确');
      if (data.oauth != null) {
        if (!record(data.oauth)) throw new Error('OAuth 配置须为 JSON 对象');
        var oauth = {};
        ['clientId', 'clientSecret'].forEach(function (key) {
          if (data.oauth[key] != null && typeof data.oauth[key] !== 'string') throw new Error('OAuth ' + (key === 'clientId' ? 'Client ID' : 'Client Secret') + ' 须为字符串');
          var value = data.oauth[key] || ''; if (key === 'clientId') value = value.trim();
          if (value) oauth[key] = value;
        });
        if (Object.keys(oauth).length) result.oauth = oauth;
      }
    }
    return result;
  }
  function parse(json) {
    var value; try { value = JSON.parse(json); } catch (err) { throw new Error('JSON 格式不正确，请检查引号、逗号和括号'); }
    if (!record(value)) throw new Error('请填写 JSON 对象');
    if (Object.prototype.hasOwnProperty.call(value, 'mcpServers')) {
      if (!record(value.mcpServers) || !Object.keys(value.mcpServers).length) throw new Error('mcpServers 中至少需要一个连接器');
      return Object.keys(value.mcpServers).map(function (name) { try { return normalize(name, value.mcpServers[name]); } catch (err) { throw new Error(name + '：' + err.message); } });
    }
    return [normalize(value.name, value)];
  }
  function create(opts) {
    var F = { tab: 'form', name: '', type: 'stdio', command: '', url: '', clientId: '', clientSecret: '', args: [''], env: [{ key: '', value: '' }], headers: [{ key: '', value: '' }], json: '', showError: false, saveError: '' };
    function pairs(rows, label) {
      var value = Object.create(null);
      rows.forEach(function (r) { var key = r.key.trim(); if (!key && !r.value) return; if (!key) throw new Error('请填写' + label + '名称'); if (Object.prototype.hasOwnProperty.call(value, key) || (label === '请求头' && Object.keys(value).some(function (k) { return k.toLowerCase() === key.toLowerCase(); }))) throw new Error(label + '名称重复：' + key); value[key] = r.value; });
      return value;
    }
    function values() {
      var list = F.tab === 'json' ? parse(F.json) : [normalize(F.name, F.type === 'stdio' ? { type: F.type, command: F.command, args: F.args.filter(function (s) { return !!s.trim(); }), env: pairs(F.env, '环境变量') } : { type: F.type, url: F.url, oauth: { clientId: F.clientId, clientSecret: F.clientSecret }, headers: pairs(F.headers, '请求头') })];
      var used = opts.names().map(function (s) { return s.trim().toLowerCase(); });
      list.forEach(function (c) { if (used.indexOf(c.name.toLowerCase()) >= 0) throw new Error('已有同名连接器「' + c.name + '」，请修改名称'); used.push(c.name.toLowerCase()); }); return list;
    }
    function validation() { try { return { list: values(), error: '' }; } catch (err) { return { list: [], error: err.message }; } }
    function redraw(focus) { opts.render(); if (focus) { var el = document.querySelector(focus); if (el) el.focus(); } }
    function button(label, attr, cls) { return '<button type="button" class="st-btn' + (cls ? ' ' + cls : '') + '" ' + attr + '>' + label + '</button>'; }
    function field(key, title, placeholder) { return '<div class="ssh-f"><label class="np-l" for="cc-' + key + '">' + title + '<i aria-hidden="true">*</i></label><div class="np-in"><input id="cc-' + key + '" data-cc-field="' + key + '" value="' + esc(F[key]) + '" placeholder="' + esc(placeholder) + '" aria-required="true" autocomplete="off" spellcheck="false"></div></div>'; }
    function oauthField(key, title, placeholder) { return '<div class="ssh-f"><label class="np-l" for="cc-' + key + '">' + title + '<span>选填</span></label><div class="np-in"><input id="cc-' + key + '" data-cc-field="' + key + '" type="' + (key === 'clientSecret' ? 'password' : 'text') + '" value="' + esc(F[key]) + '" placeholder="' + esc(placeholder) + '" autocomplete="off" spellcheck="false"></div></div>'; }
    function rows(kind, title, add) {
      var isArg = kind === 'args';
      return '<div class="ssh-f cc-group"><div class="np-l" id="cc-' + kind + '-label">' + title + '<span>选填</span></div><div role="group" aria-labelledby="cc-' + kind + '-label">' + F[kind].map(function (r, i) {
        return '<div class="cc-row">' + (isArg ? '<div class="np-in"><input data-cc-arg="' + i + '" value="' + esc(r) + '" aria-label="参数 ' + (i + 1) + '" placeholder="请输入参数" spellcheck="false"></div>' : '<div class="np-in"><input data-cc-pair="' + kind + '" data-cc-index="' + i + '" data-cc-part="key" value="' + esc(r.key) + '" aria-label="' + title + ' ' + (i + 1) + ' 名称" placeholder="' + (kind === 'env' ? '请输入变量名称' : '例如：Authorization') + '" spellcheck="false"></div><div class="np-in"><input data-cc-pair="' + kind + '" data-cc-index="' + i + '" data-cc-part="value" value="' + esc(r.value) + '" aria-label="' + title + ' ' + (i + 1) + ' 值" placeholder="' + (kind === 'env' ? '请输入变量值' : '例如：Bearer YOUR_TOKEN') + '" autocomplete="off" spellcheck="false"></div>')
          + '<button type="button" class="cc-remove" data-cc-remove="' + kind + '" data-cc-index="' + i + '" aria-label="删除' + title + ' ' + (i + 1) + '">' + icon('trash') + '</button></div>';
      }).join('') + '</div>' + button(icon('plusS') + add, 'data-cc-add="' + kind + '"', 'is-quiet cc-add') + '</div>';
    }
    function form() {
      return field('name', '名称', '请输入连接器名称')
        + '<div class="ssh-f"><div class="np-l" id="cc-type-label">类型<i aria-hidden="true">*</i></div><div class="cc-types" role="radiogroup" aria-labelledby="cc-type-label">' + [['stdio', 'STDIO'], ['streamable-http', 'Streamable HTTP']].map(function (t) { return '<label><input type="radio" name="cc-type" data-cc-type value="' + t[0] + '"' + (F.type === t[0] ? ' checked' : '') + '>' + t[1] + '</label>'; }).join('') + '</div></div>'
        + (F.type === 'stdio' ? field('command', '命令', '请输入启动命令或本地可执行文件路径') + rows('args', '参数', '添加参数') + rows('env', '环境变量', '添加环境变量') : field('url', '服务地址', 'https://example.com/mcp') + oauthField('clientId', 'OAuth Client ID', '授权服务器不支持动态注册时填写（如 GitHub OAuth App）') + oauthField('clientSecret', 'OAuth Client Secret', '机密客户端在换取令牌时需要') + rows('headers', '请求头', '添加请求头'));
    }
    function jsonForm() { return '<div class="ssh-f"><div class="cc-json-head"><label class="np-l" for="cc-json">JSON 配置<i aria-hidden="true">*</i></label>' + button('填入示例', 'data-cc-example', 'is-quiet') + '</div><textarea id="cc-json" class="ssh-ta cc-json" data-cc-field="json" placeholder="' + esc(EXAMPLE) + '" aria-required="true" spellcheck="false">' + esc(F.json) + '</textarea><p class="ssh-hint">支持包含 name 的单个配置，或使用 mcpServers 批量添加；类型支持 STDIO 和 Streamable HTTP。OAuth 配置可通过 oauth 对象中的 clientId、clientSecret 填写。</p></div>'; }
    function html() {
      var v = validation();
      return '<div class="cc-page"><div class="theme-seg st-seg cc-tabs" role="tablist" aria-label="连接器添加方式">' + [['form', '填写配置'], ['json', '通过 JSON 添加']].map(function (t) { var on = F.tab === t[0]; return '<button type="button" role="tab" id="cc-tab-' + t[0] + '" data-cc-tab="' + t[0] + '" aria-selected="' + on + '" aria-controls="cc-panel" tabindex="' + (on ? '0' : '-1') + '"' + (on ? ' class="on"' : '') + '>' + t[1] + '</button>'; }).join('') + '</div>'
        + '<div role="tabpanel" id="cc-panel" aria-labelledby="cc-tab-' + F.tab + '">' + (F.tab === 'form' ? form() : jsonForm()) + '<p class="np-err cc-error" role="alert"' + (!(F.saveError || (F.showError && v.error)) ? ' hidden' : '') + '>' + esc(F.saveError || (F.showError ? v.error : '')) + '</p></div>'
        + '<div class="ssh-foot cc-foot"><span class="sp"></span>' + button('取消', 'data-cc-back') + '<button type="button" class="st-btn is-pri" data-cc-save' + (v.error ? ' disabled' : '') + '>添加' + (F.tab === 'json' && v.list.length > 1 ? ' ' + v.list.length + ' 个连接器' : '') + '</button></div></div>';
    }
    function update() {
      var v = validation(), save = document.querySelector('[data-cc-save]'), error = document.querySelector('.cc-error');
      if (save) { save.disabled = !!v.error; save.textContent = '添加' + (F.tab === 'json' && v.list.length > 1 ? ' ' + v.list.length + ' 个连接器' : ''); }
      if (error) { error.textContent = F.saveError || (F.showError ? v.error : ''); error.hidden = !error.textContent; }
    }
    function click(e) {
      var t = e.target.closest('[data-cc-back],[data-cc-tab],[data-cc-add],[data-cc-remove],[data-cc-example],[data-cc-save]'); if (!t) return false;
      if (t.hasAttribute('data-cc-back')) opts.back();
      else if (t.dataset.ccTab) { F.tab = t.dataset.ccTab; F.showError = false; F.saveError = ''; redraw('[data-cc-tab="' + F.tab + '"]'); }
      else if (t.dataset.ccAdd) { var k = t.dataset.ccAdd; F[k].push(k === 'args' ? '' : { key: '', value: '' }); redraw(k === 'args' ? '[data-cc-arg="' + (F.args.length - 1) + '"]' : '[data-cc-pair="' + k + '"][data-cc-index="' + (F[k].length - 1) + '"]'); }
      else if (t.dataset.ccRemove) { F[t.dataset.ccRemove].splice(+t.dataset.ccIndex, 1); redraw('[data-cc-add="' + t.dataset.ccRemove + '"]'); }
      else if (t.hasAttribute('data-cc-example')) { F.json = EXAMPLE; F.showError = false; redraw('#cc-json'); }
      else if (t.hasAttribute('data-cc-save')) { var v = validation(); if (v.error) { F.showError = true; update(); } else { try { opts.done(v.list); } catch (err) { F.saveError = '保存失败，请检查浏览器存储空间后重试。'; update(); } } }
      return true;
    }
    function input(e) {
      var t = e.target;
      if (t.dataset.ccField) F[t.dataset.ccField] = t.value;
      else if (t.hasAttribute('data-cc-arg')) F.args[+t.dataset.ccArg] = t.value;
      else if (t.dataset.ccPair) F[t.dataset.ccPair][+t.dataset.ccIndex][t.dataset.ccPart] = t.value;
      else return false;
      F.saveError = ''; if (F.tab === 'json') F.showError = !!F.json.trim(); update(); return true;
    }
    function change(e) {
      if (e.target.hasAttribute('data-cc-type')) { F.type = e.target.value; F.showError = false; redraw('[data-cc-type][value="' + F.type + '"]'); return true; }
      if (e.target.hasAttribute('data-cc-field') || e.target.hasAttribute('data-cc-arg') || e.target.hasAttribute('data-cc-pair')) { F.showError = true; update(); return true; }
      return false;
    }
    function keydown(e) {
      if (!e.target.hasAttribute('data-cc-tab') || ['ArrowLeft', 'ArrowRight', 'Home', 'End'].indexOf(e.key) < 0) return;
      e.preventDefault(); F.tab = e.key === 'Home' ? 'form' : e.key === 'End' ? 'json' : F.tab === 'form' ? 'json' : 'form'; F.showError = false; redraw('[data-cc-tab="' + F.tab + '"]');
    }
    return { html: html, click: click, input: input, change: change, keydown: keydown };
  }
  g.CONNECTOR_CUSTOM = { create: create, parse: parse };
})(window);
