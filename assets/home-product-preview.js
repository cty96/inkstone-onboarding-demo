/* 首页胶囊的产物示例：仅预览形态，不产生文件或发起任务。 */
(function () {
  'use strict';
  var root = document.getElementById('home-suggestions'), home = document.getElementById('taskview');
  if (!root || !home) return;
  var previews = {
    literature: {
      title: '研究进展简报', description: '串起研究脉络，用文献对照表比较方法与结论。',
      art: '<rect class="hsp-paper" x="22" y="8" width="220" height="116" rx="3"/><text class="hsp-heading" x="36" y="26">研究进展</text><path class="hsp-line" d="M36 34h100M36 40h174"/><text x="36" y="56">文献</text><text x="92" y="56">方法</text><text x="146" y="56">数据</text><text x="189" y="56">结论</text><path class="hsp-rule" d="M36 47h192M36 63h192M36 109h192"/><text x="36" y="77">研究 A</text><text x="36" y="90">研究 B</text><text x="36" y="103">研究 C</text><path class="hsp-line" d="M92 74h31M146 74h24M189 74h28M92 87h25M146 87h29M189 87h22M92 100h32M146 100h20M189 100h30"/>'
    },
    paper: {
      title: '结构化精读笔记', description: '提炼研究问题、方法、创新与局限，保留原文依据。',
      art: '<rect class="hsp-back-paper" x="40" y="13" width="190" height="112" rx="3"/><rect class="hsp-paper" x="30" y="7" width="190" height="116" rx="3"/><text class="hsp-heading" x="44" y="26">论文精读笔记</text><path class="hsp-rule" d="M44 33h161"/><text x="44" y="49">研究问题</text><path class="hsp-line" d="M44 56h145M44 62h112"/><text x="44" y="78">方法与结果</text><path class="hsp-line" d="M44 85h148M44 91h123"/><rect class="hsp-wash" x="40" y="99" width="170" height="17" rx="3"/><text x="46" y="111">创新与局限</text><path class="hsp-line" d="M103 107h95"/>'
    },
    data: {
      title: '数据检查摘要与探索图', description: '先检查缺失、重复与异常，再探索数据中的关系。',
      art: '<rect class="hsp-paper" x="15" y="8" width="234" height="116" rx="3"/><text class="hsp-heading" x="28" y="25">数据检查摘要</text><g class="hsp-wash"><rect x="28" y="34" width="61" height="25" rx="3"/><rect x="99" y="34" width="61" height="25" rx="3"/><rect x="170" y="34" width="65" height="25" rx="3"/></g><text x="37" y="50">缺失值</text><text x="108" y="50">重复记录</text><text x="179" y="50">潜在异常</text><g class="hsp-cells"><path d="M28 69h8v8h-8zM40 69h8v8h-8zM52 69h8v8h-8zM64 69h8v8h-8zM28 81h8v8h-8zM52 81h8v8h-8zM64 81h8v8h-8zM28 93h8v8h-8zM40 93h8v8h-8zM52 93h8v8h-8zM64 93h8v8h-8z"/></g><path class="hsp-missing" d="M40 81h8v8h-8z"/><path class="hsp-axis" d="M100 69v37h135"/><g class="hsp-cells"><circle cx="115" cy="96" r="3"/><circle cx="131" cy="91" r="3"/><circle cx="141" cy="88" r="3"/><circle cx="154" cy="92" r="3"/><circle cx="169" cy="81" r="3"/><circle cx="184" cy="77" r="3"/><circle cx="199" cy="79" r="3"/><circle cx="217" cy="69" r="3"/></g>'
    },
    figure: {
      title: '科研图与绘图代码', description: '生成清楚、可编辑的科研图，并附可复现的绘图代码。',
      art: '<rect class="hsp-paper" x="14" y="8" width="236" height="116" rx="3"/><text class="hsp-heading" x="27" y="26">分组比较</text><path class="hsp-grid" d="M35 50h112M35 69h112M35 88h112"/><path class="hsp-axis" d="M35 37v70h112"/><rect class="hsp-bar" x="48" y="73" width="20" height="34" rx="1"/><rect class="hsp-bar hsp-bar-light" x="84" y="51" width="20" height="56" rx="1"/><rect class="hsp-bar" x="120" y="61" width="20" height="46" rx="1"/><path class="hsp-axis" d="M58 66v14M53 66h10M94 44v14M89 44h10M130 54v14M125 54h10"/><text x="48" y="118">A</text><text x="84" y="118">B</text><text x="120" y="118">C</text><rect class="hsp-wash" x="163" y="38" width="72" height="69" rx="4"/><text x="172" y="54">绘图代码</text><path class="hsp-code" d="M172 65h43M178 73h45M178 81h32M172 89h40M172 97h28"/>'
    },
    writing: {
      title: '论文修订稿与修改说明', description: '润色表达与论证结构，逐项说明修改，保留原意和证据。',
      art: '<rect class="hsp-paper" x="22" y="8" width="220" height="116" rx="3"/><text class="hsp-heading" x="36" y="26">论文修订稿</text><path class="hsp-rule" d="M36 34h192"/><text x="36" y="49">表达与逻辑</text><path class="hsp-line" d="M36 58h178M36 67h154"/><rect class="hsp-wash" x="33" y="73" width="195" height="17" rx="3"/><path class="hsp-code" d="M39 81h112M160 81h59"/><text x="36" y="105">修改说明</text><path class="hsp-line" d="M88 102h131M36 114h150"/>'
    },
    design: {
      title: '研究方案与技术路线', description: '把研究想法拆成可执行步骤，明确数据、验证方法与风险。',
      art: '<rect class="hsp-paper" x="15" y="8" width="234" height="116" rx="3"/><text class="hsp-heading" x="28" y="26">研究方案</text><path class="hsp-rule" d="M28 34h207"/><g class="hsp-wash"><rect x="28" y="45" width="57" height="25" rx="4"/><rect x="103" y="45" width="57" height="25" rx="4"/><rect x="178" y="45" width="57" height="25" rx="4"/></g><text x="40" y="61">问题假设</text><text x="115" y="61">数据方法</text><text x="190" y="61">验证结果</text><path class="hsp-axis" d="M87 57h12m-4-3 4 3-4 3M162 57h12m-4-3 4 3-4 3"/><text x="28" y="88">关键步骤与预期产物</text><path class="hsp-line" d="M28 96h180M28 104h144"/><text x="28" y="117">风险与待确认事项</text>'
    }
  };
  var tip = null, anchor = null, showTimer = 0, hideTimer = 0, pointer = null, dismissed = null;
  function enabled(button) {
    return !!button && !!previews[button.dataset.hsGroup] && button.isConnected && !home.hidden && window.innerWidth > 760 && !root.classList.contains('is-idle');
  }
  function hide() {
    clearTimeout(showTimer); clearTimeout(hideTimer);
    if (anchor) anchor.removeAttribute('aria-describedby');
    if (tip) tip.hidden = true;
    anchor = null;
  }
  function position() {
    if (!enabled(anchor)) { hide(); return; }
    var r = anchor.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight, gap = 10;
    var left = Math.max(12, Math.min(innerWidth - w - 12, r.left + r.width / 2 - w / 2)), top = r.bottom + gap;
    var blockedBelow = Array.from(home.querySelectorAll('.promo:not([hidden]), .nps-demo:not([hidden])')).some(function (el) {
      var b = el.getBoundingClientRect();
      return getComputedStyle(el).visibility !== 'hidden' && b.height > 0 && left < b.right && left + w > b.left && top < b.bottom && top + h > b.top;
    });
    if (top + h > innerHeight - 12 || blockedBelow) top = r.top - h - gap;
    tip.style.left = left + 'px'; tip.style.top = Math.max(12, top) + 'px';
  }
  function queue(button) {
    if (!enabled(button) || dismissed === button) return;
    clearTimeout(hideTimer);
    if (anchor === button && tip && !tip.hidden) return;
    hide(); anchor = button;
    showTimer = setTimeout(function () {
      if (!enabled(button) || anchor !== button || !(pointer === button || button.matches(':focus-visible'))) { hide(); return; }
      var preview = previews[button.dataset.hsGroup];
      if (!tip) {
        tip = document.createElement('aside'); tip.id = 'home-product-preview'; tip.className = 'hs-product-preview'; tip.setAttribute('role', 'tooltip'); tip.setAttribute('aria-label', '产物示例预览'); document.body.appendChild(tip);
        tip.addEventListener('pointerenter', function () { clearTimeout(hideTimer); });
        tip.addEventListener('pointerleave', leave);
      }
      tip.innerHTML = '<div class="hsp-surface"><span class="hsp-label">产物示例</span><svg class="hsp-figure" viewBox="0 0 264 132" aria-hidden="true">' + preview.art + '</svg><b class="hsp-title">' + preview.title + '</b><p>' + preview.description + '</p></div>';
      tip.hidden = false; position(); button.setAttribute('aria-describedby', tip.id);
    }, 300);
  }
  function leave() {
    if (anchor && anchor.matches(':focus-visible')) return;
    clearTimeout(showTimer); clearTimeout(hideTimer);
    hideTimer = setTimeout(function () { if (!anchor || !anchor.matches(':focus-visible')) hide(); }, 120);
  }
  root.addEventListener('pointerover', function (e) {
    if (e.pointerType !== 'mouse' || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var button = e.target.closest('[data-hs-group]');
    if (!button || button.contains(e.relatedTarget)) return;
    pointer = button; dismissed = null; queue(button);
  });
  root.addEventListener('pointerout', function (e) {
    var button = e.target.closest('[data-hs-group]');
    if (!button || button.contains(e.relatedTarget)) return;
    pointer = null; dismissed = null; leave();
  });
  root.addEventListener('focusin', function (e) {
    var button = e.target.closest('[data-hs-group]');
    if (button && button.matches(':focus-visible')) { dismissed = null; queue(button); }
  });
  document.addEventListener('focusin', function (e) { if (anchor && !anchor.contains(e.target) && !(tip && tip.contains(e.target))) { dismissed = null; hide(); } });
  document.addEventListener('pointerdown', hide, true);
  document.addEventListener('input', function (e) { if (e.target.id === 'ta') hide(); }, true);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && anchor) { dismissed = anchor; hide(); e.preventDefault(); e.stopPropagation(); }
  }, true);
  root.addEventListener('click', hide, true);
  document.addEventListener('scroll', function (e) { if (!tip || !tip.contains(e.target)) hide(); }, true);
  window.addEventListener('resize', hide);
  window.addEventListener('hashchange', hide);
  window.addEventListener('popstate', hide);
  new MutationObserver(function () { if (anchor && !enabled(anchor)) hide(); }).observe(root, { childList: true, attributes: true, attributeFilter: ['class'] });
  new MutationObserver(function () { if (home.hidden) hide(); }).observe(home, { attributes: true, attributeFilter: ['hidden'] });
})();
