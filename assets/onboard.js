/* Plan B onboarding: welcome, task, plugins, review, first question. */
(function (g) {
  'use strict';
  var KEY = 'pm-onboard', S = g.SHELL, icon = S.icon;
  function $(id) { return document.getElementById(id); }
  function seen() { try { return localStorage.getItem(KEY) === '1'; } catch (e) { return true; } }
  function setSeen() { try { localStorage.setItem(KEY, '1'); } catch (e) {} }
  var HOME = [
    { pose: '04-flow', center: true, motion: 'welcome', title: '你好，我是书生·端砚',
      body: '<p>你负责专心想科学问题。查文献、跑数据、作图、写报告都交给我。花一分钟，带你看看怎么让我帮忙。</p>', next: '带我看看', skip: '先跳过' },
    { pose: '02-reading', target: '#cmp-box', place: 'top', motion: 'task', title: '像给研究伙伴交代任务',
      body: '<p>写清楚研究目标、已有数据和要求。我会分步骤、找工具研究，最后交给你报告、图表和数据文件。</p><ul class="ob-l"><li>' + icon('tPlus') + '附上数据、论文 PDF</li><li>' + icon('tShield') + '关键决定，我会先问你</li></ul>' },
    { pose: '03-observing', target: '.side a[data-nav="plugin"]', place: 'right', motion: 'plugins', title: '需要专业工具来科研插件',
      body: '<p>这里有覆盖通用科研、生物、化学材料、地球科学等领域的技能、连接器和智能体。</p><ul class="ob-l"><li>' + icon('plug') + '添加后，我会按需选用</li><li>' + icon('tSlash') + '输入 / 可以指定用哪个</li></ul>' },
    { pose: '03-observing', target: '#me-btn', place: 'right', motion: 'review', title: '让评审专家帮你把关',
      body: '<p>任务完成后，独立的评审专家会帮你检查方法、证据和结论，指出问题并修订。</p><p class="ob-tip">随时可以在 头像 › 设置 › 任务 里开关</p>' },
    { pose: '02-reading', target: '#home-suggestions .hs-chips', fallback: '#cmp-box', place: 'top', motion: 'try', title: '开始使用书生·端砚吧',
      body: '<p>选一种推荐任务并补充信息，也直接输入研究问题。</p>',
      fallbackBody: '<p>在输入框写下研究问题，也可以补充已有数据和希望得到的结果。</p>', next: '开始使用', dismissOnBackdrop: true }
  ];

  var RESEARCH = [
    { pose:'02-reading', motion:'task', target:'#chat-list .art-box:has(.art[data-id="seiBrief"])', place:'top', title:'在这里查看研究结果', body:'<p>点击卡片可查看研究报告和本次生成的图表、数据等文件。</p>' },
    { pose:'03-observing', motion:'review', target:'#chat-list .gt:has(> .gt-r > .gt-t[data-id="sei-final-gate"])', expandReview:true, place:'top', title:'需要核对时查看评审结果', body:'<p>点击可查看评审专家发现的问题，了解具体修订情况。</p>', next:'知道了' }
  ];
  var flow = HOME, pendingResearch = null;
  function target(s) {
    var el=s.target && document.querySelector(s.target);
    if ((!el || !el.getClientRects().length) && s.fallback) el=document.querySelector(s.fallback);
    return el && el.getClientRects().length ? el : null;
  }
  function revealTarget() {
    var el=target(flow[idx]);
    if(el && flow===RESEARCH){var stream=$('chat-stream'),r=el.getBoundingClientRect(),box=stream.getBoundingClientRect();stream.scrollTop+=r.top-box.top-(stream.clientHeight-r.height)/2;}
    place();
  }

  function illustrationApi() { return welcomeVariant === 'moon' ? g.ONBOARD_MOON_ILLUSTRATIONS : g.ONBOARD_ILLUSTRATIONS; }
  function sketchArt(name) { return illustrationApi().markup(name); }
  var stopIllustration = null;
  function playIllustration() {
    if (stopIllustration) stopIllustration();
    stopIllustration = illustrationApi().mount(root);
  }
  var root = null, idx = 0, back = null, demo = null, welcomeVariant = 'pixel';
  var WELCOME_VARIANTS = {
    pixel: { label: '像素版', file: 'welcome-sage-animated-v4.gif', width: 1280, height: 640 },
    moon: { label: '月面版', file: 'banner-motion.gif', width: 1138, height: 640 },
    video: { label: '视频版', file: 'banner-video-1130.mp4', width: 1260, height: 630, video: true }
  };
  function welcomeMedia(banner) {
    var attrs = ' class="ob-welcome-banner" src="assets/onboarding-welcome/' + banner.file + '?v=20261201" width="' + banner.width + '" height="' + banner.height + '"';
    return banner.video ? '<video' + attrs + ' autoplay muted loop playsinline preload="auto" aria-label="Sage Inkstone 欢迎视频"></video>' : '<img' + attrs + ' alt="Sage Inkstone — For better research">';
  }
  function build() {
    root = document.createElement('div'); root.className = 'ob'; root.hidden = true;
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'ob-t');
    root.innerHTML = '<div class="ob-mask" data-ob-mask></div><div class="ob-hole" aria-hidden="true"></div><div class="ob-card" tabindex="-1"></div><div class="ob-plan ob-plan-dock ob-welcome-variants" role="group" aria-label="欢迎页方案切换" hidden></div>';
    document.body.appendChild(root);
    root.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', function () { if (!root.hidden) revealTarget(); });
    $('chat-stream').addEventListener('scroll',function(){if(!root.hidden && flow===RESEARCH)place();});
    document.addEventListener('focusin',function(e){if(!root.hidden && !root.querySelector('.ob-card').contains(e.target) && !e.target.closest('.ob-welcome-variants'))root.querySelector('.ob-card').focus({preventScroll:true});});
  }
  function syncPreview() {
    root.classList.toggle('is-preview', !!demo);
    var dock = root.querySelector('.ob-welcome-variants');
    dock.hidden = !demo || flow !== HOME || idx !== 0;
    dock.innerHTML = Object.keys(WELCOME_VARIANTS).map(function (key) {
      return '<button type="button" data-ob-welcome-variant="' + key + '" aria-pressed="' + (welcomeVariant === key) + '">' + WELCOME_VARIANTS[key].label + '</button>';
    }).join('');
  }
  function card() {
    var s = flow[idx], last = idx === flow.length - 1;
    var anchoredSketch = true;
    var progress = '<span class="ob-dots" role="group" aria-label="引导步骤，共 ' + flow.length + ' 步">' + flow.map(function(x,i){return '<button type="button" class="ob-dot" data-ob-step="'+i+'" aria-label="第 '+(i+1)+' 步，'+g.MARKET.esc(x.title)+'"'+(i===idx?' aria-current="step"':'')+'><i'+(i===idx?' class="on"':'')+'></i></button>';}).join('')+'</span>';
    var copy = s;
    var primaryTarget = s.target && document.querySelector(s.target);
    var step = '<h2 id="ob-t">' + copy.title + '</h2>' + (s.fallbackBody && (!primaryTarget || !primaryTarget.getClientRects().length) ? s.fallbackBody : copy.body) + (s.ctl ? '<div class="ob-ctl">' + s.ctl() + '</div>' : '');
    if (anchoredSketch && flow === HOME && idx === 0) {
      var banner = WELCOME_VARIANTS[welcomeVariant];
      step = '<div class="ob-welcome-banner-layout"><div class="ob-welcome-banner-frame">' + welcomeMedia(banner) + '<button type="button" class="ob-welcome-close" data-ob-end aria-label="关闭新手引导" title="关闭">' + icon('close') + '</button></div><div class="ob-welcome-banner-copy">' + step + '</div></div>';
    } else if (anchoredSketch) {
      var art = sketchArt(s.motion);
      step = '<div class="ob-anchored-sketch">' + art + '<div class="ob-guide-copy">' + step + '</div></div>';
    }
    return '<div class="ob-b">' + step
      + '<div class="ob-f">' + progress
      + '<span class="ob-acts">' + (s.skip || !last ? '<button type="button" class="ob-q" data-ob-end>' + (s.skip || '跳过') + '</button>' : '')
      + '<button type="button" class="ob-p" data-ob-next>' + (s.next || '下一步') + '</button></span></div></div>';
  }
  function place() {
    var s = flow[idx], c = root.querySelector('.ob-card'), hole = root.querySelector('.ob-hole');
    var el = target(s);
    if(el){var box=el.getBoundingClientRect();if(!box.width||!box.height||box.bottom<=0||box.top>=innerHeight||box.right<=0||box.left>=innerWidth)el=null;}
    root.classList.add('is-plan-c');
    c.classList.toggle('is-d-examples', flow === HOME && idx === flow.length - 1);
    c.classList.toggle('is-center', !el); root.classList.toggle('has-hole', !!el);
    if (!el) { c.style.left = c.style.top = ''; return; }
    var r = el.getBoundingClientRect(), pad = 6;
    hole.style.left = (r.left - pad) + 'px'; hole.style.top = (r.top - pad) + 'px'; hole.style.width = (r.width + pad * 2) + 'px'; hole.style.height = (r.height + pad * 2) + 'px';
    var w = c.offsetWidth, h = c.offsetHeight, x, y;
    if (s.place === 'right') { x = r.right + 22; y = r.top + r.height / 2 - h / 2; }
    else { x = r.left + Math.min(r.width / 2, 120) - 60; y = r.top - h - 22; if (y < 12) y = r.bottom + 22; }
    c.style.left = Math.max(12, Math.min(innerWidth - w - 12, x)) + 'px'; c.style.top = Math.max(12, Math.min(innerHeight - h - (demo ? 76 : 12), y)) + 'px';
  }
  function show(i, focusStep) {
    if (stopIllustration) { stopIllustration(); stopIllustration = null; }
    idx = i; if (flow[idx].dismissOnBackdrop && g.TASK_SUGGESTIONS) g.TASK_SUGGESTIONS(); var c = root.querySelector('.ob-card');
    c.classList.remove('in');
    if(flow[idx].expandReview) target(flow[idx])?.querySelector('.gt-t[aria-expanded="false"]')?.click();
    if(S.hideTooltip) S.hideTooltip();
    c.innerHTML = card(); syncPreview();
    // Calculate final geometry before the overlay/card becomes visible.
    revealTarget(); void c.offsetWidth;
    c.classList.add('in');
    root.classList.remove('is-opening');
    playIllustration();
    (focusStep ? c.querySelector('.ob-dot[aria-current="step"]') : c).focus({preventScroll: true});
  }
  function open(guide, preview) {
    if(g.NPS_DEMO && g.NPS_DEMO.isOpen()) g.NPS_DEMO.close();
    if(!root)build();
    if(root && !root.hidden)end();
    flow=guide;demo=preview?{plan:'c'}:null;
    back=document.activeElement;root.classList.add('is-opening');root.hidden=false;
    document.documentElement.classList.add('ob-on');
    if(g.DOTFIELD && g.DOTFIELD.pause)g.DOTFIELD.pause();
    show(0);
  }
  function start(preview) {
    if(location.hash!=='#new' && g.onShellNav)g.onShellNav('task');
    open(HOME,preview===true);
  }
  function end() {
    var video = root && root.querySelector('video.ob-welcome-banner'); if (video) video.pause();
    if (stopIllustration) { stopIllustration(); stopIllustration = null; }
    if (flow === HOME) setSeen();
    if(S.hideTooltip) S.hideTooltip();
    demo = null; root.hidden = true; root.classList.remove('is-opening');
    document.documentElement.classList.remove('ob-on');
    if (g.DOTFIELD && g.DOTFIELD.resume) g.DOTFIELD.resume();
    var ta = $('ta'); if (ta && ta.getClientRects().length) ta.focus({preventScroll: true}); else if (back && back.isConnected && back.focus) back.focus({preventScroll: true});
  }
  function onClick(e) {
    var t;
    if (flow[idx].dismissOnBackdrop && e.target.matches('[data-ob-mask]')) { end(); return; }
    if (flow === HOME && idx === 0 && (t = e.target.closest('[data-ob-welcome-variant]'))) {
      var variant = t.dataset.obWelcomeVariant;
      if (WELCOME_VARIANTS[variant] && welcomeVariant !== variant) {
        welcomeVariant = variant;
        var image = root.querySelector('.ob-welcome-banner'), banner = WELCOME_VARIANTS[variant];
        if (image.tagName === 'VIDEO') image.pause();
        var media = document.createElement('div'); media.innerHTML = welcomeMedia(banner);
        image.replaceWith(media.firstElementChild);
        syncPreview(); place();
        root.querySelector('[data-ob-welcome-variant="' + variant + '"]').focus({preventScroll:true});
      }
      return;
    }
    if (e.target.closest('[data-ob-end]')) { end(); return; }
    var dot=e.target.closest('[data-ob-step]');if(dot){var step=Number(dot.dataset.obStep);if(step!==idx)show(step,true);return;}
    if (e.target.closest('[data-ob-next]')) { if (idx < flow.length - 1) show(idx + 1); else end(); return; }
  }

  function onKey(e) {
    if (!root || root.hidden) return;
    if (e.key === 'Escape') { e.stopPropagation(); end(); }
    else if (e.key === 'ArrowRight' && idx < flow.length - 1 && e.target.tagName !== 'BUTTON') show(idx + 1);
    else if (e.key === 'ArrowLeft' && idx > 0 && e.target.tagName !== 'BUTTON') show(idx - 1);
    else if (e.key === 'Tab') { var c = root.querySelector('.ob-card'), f = root.querySelectorAll('.ob-card button,.ob-welcome-variants:not([hidden]) button'); if (!f.length) return; if (e.shiftKey && (document.activeElement === f[0] || document.activeElement === c)) { e.preventDefault(); f[f.length - 1].focus({preventScroll: true}); } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus({preventScroll: true}); } }
  }

  function stopWaitingForResearch(){if(pendingResearch)pendingResearch.disconnect();pendingResearch=null;}
  function startResearch(){
    if(root && !root.hidden)return;
    if(!RESEARCH.every(target)){if(!pendingResearch){pendingResearch=new MutationObserver(startResearch);pendingResearch.observe($('chat-list'),{childList:true,subtree:true});}return;}
    stopWaitingForResearch();open(RESEARCH,false);
  }
  function onNavigate(view,id){
    var research=view==='chat' && id==='demo-sei-research' && document.documentElement.dataset.embed!=='1';
    var guide=research?RESEARCH:view==='task'?HOME:null;
    if(root && !root.hidden && flow!==guide)end();
    if(research)startResearch();else stopWaitingForResearch();
  }
  document.addEventListener('click',function(e){
    if(!e.isTrusted || e.defaultPrevented || e.button!==0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)return;
    if(g.CHAT.currentId()==='demo-sei-research' && e.target.closest('.side a[href="#chat/demo-sei-research"]'))onNavigate('chat','demo-sei-research');
  });
  g.ONBOARD = { start:start, onNavigate:onNavigate, close:function(){if(root && !root.hidden)end();}, reset:function(){try{localStorage.removeItem(KEY);}catch(e){}} };
  $('ob-demo').addEventListener('click',function(){start(true);});
  onNavigate('chat',g.CHAT.currentId());
  window.addEventListener('pageshow',function(e){if(e.persisted && g.CHAT.currentId()==='demo-sei-research')onNavigate('chat','demo-sei-research');});
  function canAutoStart(){return !seen() && (!location.hash || location.hash==='#new') && (!root || root.hidden) && !new URLSearchParams(location.search).has('nps') && (!g.NPS_DEMO || !g.NPS_DEMO.isOpen());}
  if(canAutoStart())setTimeout(function(){if(canAutoStart())start(true);},900);
})(window);
