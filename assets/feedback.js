/* feedback.js — 意见反馈弹窗
   打开时先把当前窗口「拍」下来作为第一张截图（克隆当前界面，缩小显示；点开可放大查看），
   用户描述问题、可以再补几张图；默认勾选上传日志，日志时间默认取最近一小时；联系方式选填。
   从任务里打开时，带上这个任务的名称和 ID，方便排查。 */
(function (g) {
  'use strict';
  var S = g.SHELL, icon = S.icon, esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var MAX_IMG = 6, MAX_TXT = 2000, wrap = null, st = null;

  /* ---------- 截图：克隆整个窗口，保留各区域的滚动位置 ---------- */
  function snap() {
    var src = document.querySelector('.shell'); if (!src) return null;
    var c = src.cloneNode(true), all = src.querySelectorAll('*'), cl = c.querySelectorAll('*'), scrolls = [];
    for (var i = 0; i < all.length; i++) if (all[i].scrollTop || all[i].scrollLeft) scrolls.push([i, all[i].scrollTop, all[i].scrollLeft]);
    [].forEach.call(c.querySelectorAll('textarea,input,button,a'), function (x) { x.setAttribute('tabindex', '-1'); });
    return { el: c, scrolls: scrolls, w: innerWidth, h: innerHeight, cls: document.documentElement.className };
  }
  /* 把截图画进一个容器：按容器宽度缩放；放进页面后再恢复滚动位置 */
  function paint(box, shot) {
    var c = shot.el.cloneNode(true), sc = box.clientWidth / shot.w;
    var stage = document.createElement('div'); stage.className = 'fb-stage'; stage.setAttribute('aria-hidden', 'true'); stage.inert = true;
    stage.style.width = shot.w + 'px'; stage.style.height = shot.h + 'px'; stage.style.transform = 'scale(' + sc + ')';
    c.style.height = shot.h + 'px'; stage.appendChild(c); box.innerHTML = ''; box.appendChild(stage); box.style.height = Math.round(shot.h * sc) + 'px';
    var cl = c.querySelectorAll('*'); shot.scrolls.forEach(function (s) { var x = cl[s[0]]; if (x) { x.scrollTop = s[1]; x.scrollLeft = s[2]; } });
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function local(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }

  function html() {
    var now = new Date(), from = new Date(now.getTime() - 3600e3);
    var incident = st.interruption;
    var title = incident ? '上报任务中断' : '意见反馈';
    var subtitle = incident ? '已附上任务信息。请补充中断前的操作或看到的提示。' : '遇到问题或有建议，都可以告诉我们。已自动附上当前页面的截图。';
    var placeholder = incident ? '例如，任务运行到哪一步，页面显示了什么' : '请描述你遇到的问题：在哪一步、看到了什么、希望是什么样';
    var ctx = '';
    if (st.task) {
      var subject = st.reply ? '第 ' + st.reply.number + ' 轮回复 · ' + st.task.title : '反馈任务：' + st.task.title;
      var reference = st.reply ? st.task.id + ' · ' + st.reply.id : st.task.id;
      ctx = '<p class="fb-ctx" title="' + esc(reference) + '">' + icon(st.reply ? 'flag' : 'msg') + '<span>' + esc(subject) + '</span></p>';
    }
    if (incident) ctx += '<p class="fb-incident">' + esc(incident.reason) + (incident.action ? '中断时正在' + esc(incident.action) + '。' : '') + '</p>';
    return '<div class="st-scrim" data-fb-close></div><div class="st-dlg fb-dlg" role="dialog" aria-modal="true" aria-labelledby="fb-title" aria-describedby="fb-sub">'
      + '<div class="np-h"><div><h2 id="fb-title">' + title + '</h2><p id="fb-sub">' + subtitle + '</p>' + ctx + '</div><button type="button" class="st-x" data-fb-close aria-label="关闭">' + icon('close') + '</button></div>'
      + '<div class="np-b fb-b">'
      + '<div class="fb-box"><div class="fb-imgs"></div>'
      + '<label class="sr-only" for="fb-txt">问题描述</label><textarea id="fb-txt" maxlength="' + MAX_TXT + '" rows="4" placeholder="' + placeholder + '"></textarea>'
      + '<div class="fb-bar"><button type="button" class="fb-add" data-fb-add>' + icon('image') + '<span>上传图片</span><em class="fb-n"></em></button><input type="file" accept="image/*" multiple hidden data-fb-file><span class="fb-cnt">0/' + MAX_TXT + '</span></div></div>'
      + '<label class="ui-chk fb-chk"><input type="checkbox" data-fb-log checked><i aria-hidden="true">' + icon('check') + '</i><span>上传日志，仅用于排查问题，可能包含对话记录、设备信息等数据。详情请查阅<a href="#" data-fb-privacy>隐私保护声明</a></span></label>'
      + '<div class="fb-time"><div><label class="np-l" for="fb-from">日志开始时间</label><div class="np-in"><input id="fb-from" type="datetime-local" value="' + local(from) + '"></div></div>'
      + '<div><label class="np-l" for="fb-to">日志结束时间</label><div class="np-in"><input id="fb-to" type="datetime-local" value="' + local(now) + '"></div></div></div>'
      + '<label class="np-l fb-l" for="fb-contact">联系方式<span>选填</span></label><div class="np-in"><input id="fb-contact" type="text" maxlength="80" placeholder="手机号、邮箱或其他联系方式，方便我们联系你" autocomplete="off"></div>'
      + '</div>'
      + '<div class="np-f fb-f"><button type="button" class="st-btn is-quiet" data-fb-clear>清空</button><span class="fb-sp"></span><button type="button" class="st-btn" data-fb-close>取消</button><button type="button" class="st-btn is-pri" data-fb-ok disabled>提交</button></div></div>'
      + '<div class="fb-lb" hidden data-fb-lbclose><div class="fb-lb-in"><div class="fb-lb-pic"></div><p class="fb-lb-cap"></p></div><button type="button" class="st-x fb-lb-x" data-fb-lbclose aria-label="关闭大图">' + icon('close') + '</button></div>';
  }
  function imgs() {
    var box = wrap.querySelector('.fb-imgs');
    box.innerHTML = st.imgs.map(function (m, i) {
      return '<div class="fb-th"><button type="button" class="fb-pic" data-fb-view="' + i + '" aria-label="查看大图：' + esc(m.name) + '">' + (m.shot ? '<span class="fb-shot"></span>' : '<img src="' + m.src + '" alt="">') + '<span class="fb-zoom" aria-hidden="true">' + icon('search') + '</span></button>'
        + (m.shot ? '<span class="fb-tag">当前页面</span>' : '') + '<button type="button" class="fb-rm" data-fb-rm="' + i + '" aria-label="移除 ' + esc(m.name) + '">' + icon('close') + '</button></div>';
    }).join('');
    st.imgs.forEach(function (m, i) { if (m.shot) paint(box.querySelectorAll('.fb-th')[i].querySelector('.fb-shot'), m.shot); });
    box.hidden = !st.imgs.length;
    wrap.querySelector('.fb-n').textContent = '（' + st.imgs.length + '/' + MAX_IMG + '）';
    wrap.querySelector('[data-fb-add]').disabled = st.imgs.length >= MAX_IMG;
  }
  function check() {
    var t = wrap.querySelector('#fb-txt').value;
    wrap.querySelector('.fb-cnt').textContent = t.length + '/' + MAX_TXT;
    wrap.querySelector('[data-fb-ok]').disabled = !t.trim();
  }
  function logSync() {
    var on = wrap.querySelector('[data-fb-log]').checked, t = wrap.querySelector('.fb-time');
    t.classList.toggle('is-off', !on); [].forEach.call(t.querySelectorAll('input'), function (x) { x.disabled = !on; });
  }
  function view(i) {
    var m = st.imgs[i], lb = wrap.querySelector('.fb-lb'), pic = lb.querySelector('.fb-lb-pic'); if (!m) return;
    lb.hidden = false;
    var w = Math.min(innerWidth - 96, 1100, m.shot ? (innerHeight - 130) * m.shot.w / m.shot.h : 1e9);
    if (m.shot) { pic.style.width = w + 'px'; paint(pic, m.shot); }
    else { pic.style.width = ''; pic.style.height = ''; pic.innerHTML = '<img src="' + m.src + '" alt="' + esc(m.name) + '">'; }
    lb.querySelector('.fb-lb-cap').textContent = m.shot ? '当前页面截图 · 只包含端砚窗口内的内容' : m.name;
    lb.querySelector('.fb-lb-x').focus();
  }
  function lbClose() { var lb = wrap.querySelector('.fb-lb'); if (lb.hidden) return false; lb.hidden = true; lb.querySelector('.fb-lb-pic').innerHTML = ''; return true; }

  function open(opt) {
    opt = opt || {};
    var shot = snap();   /* 先截图，再打开弹窗，截图里不会出现弹窗本身 */
    if (!wrap) {
      wrap = document.createElement('div'); wrap.className = 'st-wrap fb-wrap'; wrap.hidden = true; document.body.appendChild(wrap);
      wrap.addEventListener('click', onClick); wrap.addEventListener('input', onInput); wrap.addEventListener('change', onChange); wrap.addEventListener('keydown', onKey);
    }
    st = { task: opt.task || null, reply: opt.reply || null, interruption: opt.interruption || null, back: document.activeElement, imgs: shot ? [{ shot: shot, name: '当前页面截图' }] : [], busy: false };
    wrap.innerHTML = html(); wrap.hidden = false; imgs(); check(); logSync();
    setTimeout(function () { var t = wrap.querySelector('#fb-txt'); if (t) t.focus(); }, 30);
  }
  function close() { if (!wrap || wrap.hidden) return; wrap.hidden = true; wrap.innerHTML = ''; if (st.back && st.back.focus) st.back.focus(); }
  function toast(t) { if (g.MARKET) g.MARKET.toast(t); }

  function onClick(e) {
    var t = e.target, b;
    if (t.closest('[data-fb-lbclose]') && !t.closest('.fb-lb-pic')) { lbClose(); return; }
    if (t.closest('[data-fb-close]')) { close(); return; }
    if ((b = t.closest('[data-fb-view]'))) { view(+b.dataset.fbView); return; }
    if ((b = t.closest('[data-fb-rm]'))) { st.imgs.splice(+b.dataset.fbRm, 1); imgs(); return; }
    if (t.closest('[data-fb-add]')) { wrap.querySelector('[data-fb-file]').click(); return; }
    if (t.closest('[data-fb-privacy]')) { e.preventDefault(); toast('原型演示：打开隐私保护声明'); return; }
    if (t.closest('[data-fb-clear]')) {
      wrap.querySelector('#fb-txt').value = ''; wrap.querySelector('#fb-contact').value = '';
      st.imgs = st.imgs.filter(function (m) { return m.shot; }); imgs(); check(); wrap.querySelector('#fb-txt').focus(); return;
    }
    if ((b = t.closest('[data-fb-ok]')) && !b.disabled && !st.busy) {
      st.busy = true; b.disabled = true; b.textContent = '提交中…';
      var message = st.interruption ? '反馈提交演示完成' : '已收到你的反馈，谢谢！我们会尽快处理';
      setTimeout(function () { close(); toast(message); }, 700);
    }
  }
  function onInput(e) { if (e.target.id === 'fb-txt') check(); }
  function onChange(e) {
    var t = e.target;
    if (t.matches('[data-fb-log]')) { logSync(); return; }
    if (t.matches('[data-fb-file]')) {
      var files = [].slice.call(t.files || []).filter(function (f) { return /^image\//.test(f.type); }).slice(0, MAX_IMG - st.imgs.length);
      files.forEach(function (f) {
        var r = new FileReader(); r.onload = function () { if (st.imgs.length >= MAX_IMG) return; st.imgs.push({ src: r.result, name: f.name }); imgs(); }; r.readAsDataURL(f);
      });
      t.value = '';
    }
  }
  function onKey(e) {
    if (e.key === 'Escape') { e.stopPropagation(); if (!lbClose()) close(); }
  }
  /* 粘贴图片也能加进来 */
  document.addEventListener('paste', function (e) {
    if (!wrap || wrap.hidden || !e.clipboardData) return;
    [].forEach.call(e.clipboardData.items || [], function (it) {
      if (it.kind === 'file' && /^image\//.test(it.type) && st.imgs.length < MAX_IMG) { var f = it.getAsFile(), r = new FileReader(); r.onload = function () { st.imgs.push({ src: r.result, name: '粘贴的图片' }); imgs(); }; r.readAsDataURL(f); }
    });
  });

  g.FEEDBACK = { open: open, close: close };
})(window);
