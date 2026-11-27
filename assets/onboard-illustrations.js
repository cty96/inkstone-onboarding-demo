(function(g){
'use strict';
const bg='var(--ob-art-paper)', ink='var(--ob-art-ink)', dark='var(--ob-art-dark)';
const clamp=(x)=>Math.max(0,Math.min(1,x));
const ease=x=>1-Math.pow(1-clamp(x),3);
const phase=(t,a,b)=>ease((t-a)/(b-a));
const transient=(t,a,b)=>phase(t,a,a+.2)*(1-phase(t,b,b+.3));
const num=x=>Number(x.toFixed(3));
const opacity=(art,p)=>`<g opacity="${num(p)}">${art}</g>`;
const circle=(x,y,r,attrs='')=>`<circle cx="${x}" cy="${y}" r="${r}" ${attrs}/>`;
function line(points,p=1,attrs='') {
  p=clamp(p);if(!p)return '';
  const lengths=points.slice(1).map((v,i)=>Math.hypot(v[0]-points[i][0],v[1]-points[i][1]));
  let remain=lengths.reduce((a,b)=>a+b,0)*p;
  const output=[points[0]];
  for(let i=0;i<lengths.length;i++) {
    if(remain>=lengths[i]){output.push(points[i+1]);remain-=lengths[i];}
    else{const k=remain/lengths[i];output.push([points[i][0]+(points[i+1][0]-points[i][0])*k,points[i][1]+(points[i+1][1]-points[i][1])*k]);break;}
  }
  return `<path d="${output.map((v,i)=>(i?'L':'M')+v.map(num).join(' ')).join('')}" ${attrs}/>`;
}
function curve(a,b,c,d) {
  return Array.from({length:33},(_,i)=>{const t=i/32,q=1-t;return [0,1].map(k=>q*q*q*a[k]+3*q*q*t*b[k]+3*q*t*t*c[k]+t*t*t*d[k]);});
}
function circleEndpoints(a,ar,b,br) {
 const dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);
 return [[a[0]+dx*ar/len,a[1]+dy*ar/len],[b[0]-dx*br/len,b[1]-dy*br/len]];
}
const toolPositions=[[60,45],[180,45],[60,143],[180,143]];
const toolSymbols=[
 '<path d="M49 54V35h22v19M49 40h22M55 45h10M55 49h7"/>',
 [[173,41],[186,37],[178,53]].map((p,i,a)=>line(circleEndpoints(p,3.7,a[(i+1)%3],3.7))).join('')+[[173,41],[186,37],[178,53]].map(p=>circle(...p,3.7)).join(''),
 '<path d="M49 133v20h23M55 148v-7m7 7v-12m7 12v-16"/>',
 '<path d="m174 136-7 7 7 7m12-14 7 7-7 7m-4-18-5 22"/>'
];
function task(t) {
 let s='<path d="M42 144V34h62l14 14v96Z M104 34v14h14"/>';
 [[56,64,100],[56,77,91],[56,90,81]].forEach(([x,y,end],i)=>{s+=line([[x,y],[end,y]],phase(t,.15+i*.18,.45+i*.18));});
 s+=opacity(line([[118,97],[138,97]]),.18)+line([[118,97],[138,97]],phase(t,.6,.9));
 const branches=[curve([138,97],[155,97],[147,54],[166,54]),[[138,97],[166,97]],curve([138,97],[155,97],[147,140],[166,140])];
 branches.forEach((pts,i)=>{
  const start=.85+i*.52,p=phase(t,start,start+.4),y=[54,97,140][i],node=phase(t,start+.2,start+.45);
  s+=opacity(line(pts),.16)+line(pts,p);
  s+=opacity(circle(180,y,14),.22+.78*node);
  s+=opacity(`<text x="180" y="${y+4}" fill="${ink}" stroke="none" font-family="Arial,sans-serif" font-size="12" text-anchor="middle">${i+1}</text>`,node);
 });
 return s+opacity(circle(138,97,2.6,`fill="${dark}" stroke="none"`),phase(t,.6,.9));
}
function plugins(t) {
 let s=circle(120,94,28)+'<path d="m108 87 12-7 12 7v14l-12 7-12-7Z M108 87l12 7 12-7M120 94v14"/>';
 toolPositions.forEach((pos,i)=>{
  const a=.4+i*.48,p=phase(t,a,a+.38),node=phase(t,a+.18,a+.42),points=circleEndpoints([120,94],28,pos,23);
  s+=opacity(line(points),.16)+line(points,p);
  s+=opacity(circle(...pos,23)+toolSymbols[i],.25+.75*node);
 });
 return s;
}
function trace(t) {
 let s='<path d="m46 55 83-30 65 29-83 31ZM46 90l83-30 65 29-83 31ZM46 125l83-30 65 29-83 31Z"/>';
 s+=opacity(line([[120,55],[120,125]]),.16);
 s+=line([[120,55],[120,90]],phase(t,.65,1.25),`stroke="${dark}"`)+line([[120,90],[120,125]],phase(t,1.45,2.05),`stroke="${dark}"`);
 s+=circle(120,55,4.2,`fill="${bg}"`)+circle(120,90,4.2,`fill="${bg}"`);
 s+=opacity(circle(120,55,3.5,`fill="${dark}" stroke="none"`),transient(t,.3,.65));
 s+=opacity(circle(120,90,3.5,`fill="${dark}" stroke="none"`),transient(t,1.15,1.45));
 s+=circle(120,125,4.2,`fill="${bg}"`);
 if(t>.65&&t<2.1){const q=t<1.35?phase(t,.65,1.25):phase(t,1.45,2.05);const y=t<1.35?55+35*q:90+35*q;s+=circle(120,num(y),2.8,`fill="${dark}" stroke="none"`);}
 s+=opacity(circle(120,125,4.2,`fill="${dark}" stroke="none"`),phase(t,1.95,2.2));
 return s;
}
function review(t) {
 let s='<path d="M58 137H42V28h82v18M66 157V49h82v37M66 157h82v-11"/>';
 [53,42,33,28,24].forEach((len,i)=>{const y=68+i*13;s+=opacity(line([[80,y],[80+len,y]]),.2)+line([[80,y],[80+len,y]],phase(t,.15+i*.22,.4+i*.22));});
 const scan=transient(t,.5,1.5),y=68+55*phase(t,.5,1.5);
 s+=opacity(line([[78,y],[135,y]],1,'stroke="var(--ob-art-muted)" stroke-width=".8"'),scan*.5);
 s+=circle(158,116,29)+'<path d="m179 137 20 20"/>';
 s+=line([[145,115],[154,124],[172,105]],phase(t,1.75,2.2));
 s+=opacity(circle(154,124,2.3,`fill="${dark}" stroke="none"`),phase(t,2.05,2.3));
 return s;
}
function start(t) {
 let s='<rect x="40" y="31" width="130" height="30" rx="5"/><rect x="40" y="119" width="130" height="30" rx="5"/>';
 const click=transient(t,1.4,2);
 s+=`<rect x="40" y="75" width="130" height="30" rx="5" stroke="${dark}"/>`;
 s+=opacity('<rect x="40" y="75" width="130" height="30" rx="5" fill="var(--ob-art-soft)" stroke="none"/>',click*.6);
 s+='<path d="M54 46h88M54 90h71M54 134h80"/>';
 const arrival=phase(t,.35,1.35),shift=1-arrival,press=transient(t,1.4,1.53),scale=1-press*.045;
 const cursor='<path d="m144 87 36 19-14 4 9 18-8 4-9-18-10 10Z" fill="'+bg+'" stroke="'+dark+'"/>';
 const ring=clamp((t-1.45)/.65);
 if(ring>0&&ring<1)s+=opacity(circle(144,87,num(5+10*ring),'stroke="var(--ob-art-muted)" stroke-width=".9"'),(1-ring)*.7);
 s+=opacity(`<g transform="translate(${num(24*shift)} ${num(22*shift)}) translate(144 87) scale(${num(scale)}) translate(-144 -87)">${cursor}</g>`,phase(t,.2,.45));
 return s;
}

const renderers={task,plugins,trace,review,start};
const normalize=name=>name==='try'?'start':name;
function renderArt(name,time){
  return '<g fill="none" stroke="'+ink+'" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">'+renderers[normalize(name)](time)+'</g>';
}
function markup(name){
  return '<div class="ob-function-art"><svg class="ob-function-svg" data-ob-illustration="'+name+'" viewBox="0 0 240 180" aria-hidden="true">'+renderArt(name,3)+'</svg>'
    +'<button type="button" class="ob-art-replay" data-ob-art-replay aria-label="重播插图" title="重播插图"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10a8 8 0 1 1 1 8M4 4v6h6"/></svg></button></div>';
}
function mount(root){
  const svg=root.querySelector('[data-ob-illustration]');
  if(!svg)return function(){};
  const name=svg.dataset.obIllustration, reduced=matchMedia('(prefers-reduced-motion:reduce)');
  let request=0,stopped=false,startAt=performance.now(),last=-100;
  function final(){svg.innerHTML=renderArt(name,3);}
  function stop(){stopped=true;cancelAnimationFrame(request);reduced.removeEventListener('change',changed);}
  function changed(){if(reduced.matches){stop();final();}}
  if(reduced.matches){final();return stop;}
  reduced.addEventListener('change',changed);
  svg.innerHTML=renderArt(name,0);
  function tick(now){
    if(stopped||!svg.isConnected)return stop();
    const t=Math.min(3,(now-startAt)/1000);
    if(now-last>=1000/30||t===3){svg.innerHTML=renderArt(name,t);last=now;}
    if(t<3)request=requestAnimationFrame(tick);else stop();
  }
  request=requestAnimationFrame(tick);
  return stop;
}
g.ONBOARD_ILLUSTRATIONS={markup:markup,mount:mount};

})(window);
