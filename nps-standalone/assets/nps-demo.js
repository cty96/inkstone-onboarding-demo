(() => {
  const overlay=document.createElement('div');overlay.className='nps-overlay';overlay.hidden=true;
  overlay.innerHTML='<section class="nps-card" role="dialog" aria-modal="false" aria-labelledby="nps-title"></section>';
  document.body.append(overlay);const card=overlay.firstElementChild;
  const toolbar=document.createElement('div');toolbar.className='nps-demo-tools';toolbar.innerHTML='<small>NPS 演示 · 不上传数据</small><button type="button" data-preview="form">问卷</button><button type="button" data-preview="success">提交反馈</button>';document.body.append(toolbar);
  let previousFocus=null;
  function open(){if(overlay.hidden)previousFocus=document.activeElement;if(window.ONBOARD?.close)window.ONBOARD.close();overlay.hidden=false;}
  function close(){overlay.hidden=true;(previousFocus?.isConnected?previousFocus:toolbar.querySelector('button')).focus();}
  function dismissButton(){card.querySelector('.nps-close').onclick=close;}
  function success(){open();card.innerHTML='<button class="nps-close" aria-label="关闭"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button><div class="nps-success"><span class="nps-success-art"><img src="assets/nps/sage-thanks.gif?v=b882b1d691" width="1280" height="640" alt="书生致谢"></span><h2 id="nps-title">反馈已提交</h2><p>感谢分享使用体验。</p></div>';dismissButton();card.querySelector('.nps-close').focus();}
  function form(){open();card.innerHTML=`<button class="nps-close" aria-label="关闭问卷"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button><h2 id="nps-title">你有多大可能向有类似科研需求的同事、同学<br>推荐端砚客户端？</h2><form><fieldset class="nps-scores" aria-label="推荐意愿，0 至 10 分">${Array.from({length:11},(_,i)=>`<label class="nps-score"><input type="radio" name="nps-score" value="${i}" aria-label="${i} 分"><span>${i}</span></label>`).join('')}</fieldset><div class="nps-labels"><span>0 · 完全不可能</span><span>10 · 非常可能</span></div><div class="nps-extra"><label class="nps-extra-toggle"><input type="checkbox" id="nps-extra-toggle" aria-controls="nps-reason" aria-expanded="false"><span>我要补充说明</span></label><textarea id="nps-reason" hidden aria-label="补充说明" placeholder="哪些体验影响了你的评分？"></textarea></div><div class="nps-footer"><button class="nps-text-btn" type="button">不再询问</button><button class="nps-primary" type="submit" disabled>提交反馈</button></div></form>`;dismissButton();card.querySelector('form').onchange=()=>{const checked=card.querySelector('#nps-extra-toggle').checked;card.querySelector('#nps-reason').hidden=!checked;card.querySelector('#nps-extra-toggle').setAttribute('aria-expanded',String(checked));card.querySelector('[type="submit"]').disabled=!card.querySelector('input[name="nps-score"]:checked')};card.querySelector('form').onsubmit=e=>{e.preventDefault();if(card.querySelector('input[name="nps-score"]:checked'))success()};card.querySelector('.nps-text-btn').onclick=close;card.querySelector('.nps-close').focus();}
  toolbar.onclick=e=>{const mode=e.target.dataset.preview;if(mode==='form')form();if(mode==='success')success()};
  overlay.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}});
  window.NPS_DEMO={open:form,success:success,close:close,isOpen:()=>!overlay.hidden};
  
  const mode=new URLSearchParams(location.search).get('nps');
  if(mode==='form')form();else if(mode==='success')success();
})();
