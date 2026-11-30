(function(g){
'use strict';
const bg='var(--ob-art-paper)', ink='var(--ob-art-ink)', dark='var(--ob-art-dark)';
const tone1='var(--ob-art-tone1,#f2f1ed)', tone2='var(--ob-art-tone2,#e4e2da)';
const clamp=x=>Math.max(0,Math.min(1,x));
const ease=x=>1-Math.pow(1-clamp(x),3);
const phase=(t,a,b)=>ease((t-a)/(b-a));
const num=x=>Number(x.toFixed(2));
const opacity=(art,p)=>p<=.001?'':`<g opacity="${num(clamp(p))}">${art}</g>`;
const circle=(x,y,r,attrs='')=>`<circle cx="${num(x)}" cy="${num(y)}" r="${num(r)}" ${attrs}/>`;
function line(points,p=1,attrs=''){
  p=clamp(p);if(p<=.001)return '';
  const lengths=points.slice(1).map((v,i)=>Math.hypot(v[0]-points[i][0],v[1]-points[i][1]));
  let remain=lengths.reduce((a,b)=>a+b,0)*p;
  const output=[points[0]];
  for(let i=0;i<lengths.length;i++){
    if(remain>=lengths[i]){output.push(points[i+1]);remain-=lengths[i];}
    else{const k=lengths[i]?remain/lengths[i]:0;output.push([points[i][0]+(points[i+1][0]-points[i][0])*k,points[i][1]+(points[i+1][1]-points[i][1])*k]);break;}
  }
  return `<path d="${output.map((v,i)=>(i?'L':'M')+v.map(num).join(' ')).join('')}" ${attrs}/>`;
}
function pointAlong(points,p){
  p=clamp(p);
  const lengths=points.slice(1).map((v,i)=>Math.hypot(v[0]-points[i][0],v[1]-points[i][1]));
  const total=lengths.reduce((a,b)=>a+b,0);
  let remain=total*p;
  for(let i=0;i<lengths.length;i++){
    if(remain<=lengths[i]||i===lengths.length-1){
      const k=lengths[i]?remain/lengths[i]:0;
      return [points[i][0]+(points[i+1][0]-points[i][0])*k,points[i][1]+(points[i+1][1]-points[i][1])*k];
    }
    remain-=lengths[i];
  }
  return points[points.length-1];
}
function curve(a,b,c,d){
  return Array.from({length:33},(_,i)=>{const t=i/32,q=1-t;return [0,1].map(k=>q*q*q*a[k]+3*q*q*t*b[k]+3*q*t*t*c[k]+t*t*t*d[k]);});
}
function arrive(t,a,d=.64){
  const raw=(t-a)/d;
  if(raw<=0)return 0;
  if(raw>=1)return 1;
  const q=1-raw;
  return 1-q*q*q*q;
}
function pulse(t,a,d=.48){const p=(t-a)/d;return p>0&&p<1?Math.sin(p*Math.PI)*Math.sin(p*Math.PI):0;}
function pose(art,cx,cy,dx=0,dy=0,angle=0,scale=1){
  return `<g transform="translate(${num(dx)} ${num(dy)}) translate(${num(cx)} ${num(cy)}) rotate(${num(angle)}) scale(${num(scale)}) translate(${num(-cx)} ${num(-cy)})">${art}</g>`;
}

// 1. Task: Research brief on the left -> structured deliverables (plot, data, report slips) on the right
function task(t){
  const qDoc=arrive(t,.08,.62);
  const docShadow=`<path d="M27 146V36h64l14 14v96Z" fill="${tone2}" stroke="none"/>`;
  const doc=`<path d="M22 141V31h64l14 14v96Z" fill="${bg}"/>`
    +`<path d="M86 31v14h14Z" fill="${tone2}"/>`
    +`<rect x="33" y="54" width="46" height="9" rx="1.5" fill="${tone1}" stroke="none"/>`
    +`<path d="M35 58.5h36M35 74h48M35 86h38"/>`
    +`<rect x="35" y="100" width="52" height="27" rx="3" fill="${tone1}"/>`
    +`<path d="M42 120l10-9 9 5 11-11 8 4"/>`;
  let s=pose(docShadow+doc,61,86,-6*(1-qDoc),4*(1-qDoc),-1.5*(1-qDoc));

  const hub=[120,86];
  const stemP=arrive(t,.32,.36);
  s+=line([[100,86],hub],stemP);

  const slips=[
    {y:28,  x:144, fill:bg,    icon:'<path d="M154 45h22M154 53h16"/>'},
    {y:70,  x:150, fill:tone1, icon:'<path d="M160 93l8-7 6 4 9-9"/>'},
    {y:112, x:144, fill:bg,    icon:'<path d="M154 126h18M154 134h26"/>'}
  ];
  slips.forEach((sl,i)=>{
    const a=.48+i*.18;
    const wireP=arrive(t,a,.42);
    const q=arrive(t,a+.14,.56);
    const midY=sl.y+18;
    const pts=i===1?[hub,[sl.x,midY]]:curve(hub,[134,86],[sl.x-14,midY],[sl.x,midY]);
    s+=opacity(line(pts,wireP),phase(t,a-.04,a+.14));
    const dx=10*(1-q);
    const slipArt=`<rect x="${sl.x+3}" y="${sl.y+3}" width="66" height="36" rx="5" fill="${tone1}" stroke="none"/>`
      +`<rect x="${sl.x}" y="${sl.y}" width="66" height="36" rx="5" fill="${sl.fill}"${i===1?` stroke="${dark}"`:''}/>`
      +sl.icon
      +circle(sl.x+54,sl.y+18,2.2,`fill="${i===1?dark:ink}" stroke="none"`);
    s+=opacity(pose(slipArt,sl.x+33,midY,dx,0),phase(t,a+.10,a+.34));
  });
  s+=opacity(circle(hub[0],hub[1],2.8,`fill="${dark}" stroke="none"`),phase(t,.38,.56));
  return s;
}

// 2. Plugins: Asymmetric modular lab bench — overlapping domain instrument cards docking into a workspace tray
function plugins(t){
  const qBase=arrive(t,.06,.56);
  const tray=`<rect x="46" y="42" width="148" height="106" rx="10" fill="${tone2}" stroke="none"/>`
    +`<rect x="42" y="38" width="148" height="106" rx="10" fill="${tone1}"/>`
    +`<path d="M56 54h24"/>`
    +circle(176,54,2.2,`fill="${ink}" stroke="none"`);
  let s=opacity(pose(tray,116,91,0,5*(1-qBase)),phase(t,.04,.30));

  const q1=arrive(t,.26,.62);
  const c1=`<rect x="25" y="25" width="78" height="62" rx="7" fill="${tone2}" stroke="none"/>`
    +`<rect x="22" y="22" width="78" height="62" rx="7" fill="${bg}"/>`
    +`<path d="M44 48l16-10 14 12-16 14Z"/>`
    +circle(44,48,3.6,`fill="${bg}"`)+circle(60,38,3.6,`fill="${tone1}"`)
    +circle(74,50,3.6,`fill="${bg}"`)+circle(58,64,3.6,`fill="${tone2}"`);
  s+=opacity(pose(c1,61,53,-10*(1-q1),-8*(1-q1),-2.5*(1-q1)),phase(t,.22,.46));

  const q2=arrive(t,.44,.62);
  const c2=`<rect x="33" y="99" width="84" height="60" rx="7" fill="${tone2}" stroke="none"/>`
    +`<rect x="30" y="96" width="84" height="60" rx="7" fill="${bg}"/>`
    +`<path d="M44 140h56M44 114v26"/>`
    +`<rect x="52" y="128" width="8" height="12" fill="${tone1}"/>`
    +`<rect x="66" y="120" width="8" height="20" fill="${tone2}"/>`
    +`<rect x="80" y="114" width="8" height="26" fill="${tone1}"/>`;
  s+=opacity(pose(c2,72,126,-8*(1-q2),10*(1-q2),2*(1-q2)),phase(t,.40,.64));

  const q3=arrive(t,.64,.66);
  const c3=`<rect x="129" y="55" width="88" height="86" rx="8" fill="${tone2}" stroke="none"/>`
    +`<rect x="126" y="52" width="88" height="86" rx="8" fill="${bg}" stroke="${dark}"/>`
    +`<rect x="136" y="64" width="68" height="16" rx="3" fill="${tone1}" stroke="none"/>`
    +`<path d="M144 72h30M142 94l-6 6 6 6m16-12 6 6-6 6m-5-14-5 16"/>`
    +`<path d="M140 124h46"/>`;
  s+=opacity(pose(c3,170,95,12*(1-q3),-4*(1-q3),1.8*(1-q3)),phase(t,.60,.86));

  return s;
}

// 3. Trace: Result Figure -> Method Script -> Raw Data Table, linked via clean outer-margin elbow line
function trace(t){
  const q1=arrive(t,.08,.60), q2=arrive(t,.26,.60), q3=arrive(t,.44,.60);

  // Bottom-left (recessed): Raw Data Table
  const dataCard=`<rect x="27" y="103" width="96" height="58" rx="6" fill="${tone2}" stroke="none"/>`
    +`<rect x="24" y="100" width="96" height="58" rx="6" fill="${tone2}"/>`
    +`<path d="M24 116h96M24 134h96M56 100v58M88 100v58"/>`
    +`<rect x="56" y="116" width="32" height="18" fill="${bg}" stroke="none"/>`
    +`<path d="M56 116h32v18H56Z"/>`;
  let s=opacity(pose(dataCard,72,129,-6*(1-q1),8*(1-q1)),phase(t,.06,.30));

  // Middle: Code / Calculation Method slip
  const codeCard=`<rect x="75" y="63" width="96" height="52" rx="6" fill="${tone2}" stroke="none"/>`
    +`<rect x="72" y="60" width="96" height="52" rx="6" fill="${tone1}"/>`
    +`<path d="M85 76h24M93 87h42M85 98h30"/>`;
  s+=opacity(pose(codeCard,120,86,0,6*(1-q2)),phase(t,.24,.48));

  // Top-right (foreground): Result Figure card
  const figCard=`<rect x="119" y="21" width="98" height="64" rx="6" fill="${tone2}" stroke="none"/>`
    +`<rect x="116" y="18" width="98" height="64" rx="6" fill="${bg}" stroke="${dark}"/>`
    +`<path d="M130 68h70M130 32v36"/>`
    +`<path d="M136 60c10-2 14-20 26-20s16 14 32 4"/>`
    +circle(162,40,3.2,`fill="${bg}" stroke="${dark}"`);
  s+=opacity(pose(figCard,165,50,6*(1-q3),-6*(1-q3)),phase(t,.42,.66));

  // Outer-margin rounded elbow line in the upper-left negative space
  const corner=curve([58,42],[52,42],[52,42],[52,48]);
  const mainTrack=[[116,42],[58,42],...corner.slice(1),[52,100]];
  const trackP=arrive(t,.82,.72);
  const branchP=arrive(t,1.18,.34);

  s+=line(mainTrack,trackP,`stroke="${dark}"`);
  s+=line([[52,82],[72,82]],branchP,`stroke="${dark}"`);

  // Clean anchor pins on each card's outer border
  s+=opacity(circle(116,42,2.8,`fill="${bg}" stroke="${dark}"`),phase(t,.76,.92));
  s+=opacity(circle(72,82,2.8,`fill="${bg}" stroke="${dark}"`),phase(t,1.38,1.56));
  s+=opacity(circle(52,100,2.8,`fill="${bg}" stroke="${dark}"`),phase(t,1.44,1.62));

  // Subtle traveling dot along the outer margin track
  if(t>=.84){
    const cur=pointAlong(mainTrack,clamp((t-.84)/.86));
    s+=circle(cur[0],cur[1],2.8,`fill="${dark}" stroke="none"`);
  }
  return s;
}

// 4. Review: Peer-review manuscript page + highlighted passage + margin revision note
function review(t){
  const qDoc=arrive(t,.08,.58);
  const backPage=`<rect x="26" y="26" width="94" height="122" rx="4" fill="${tone2}"/>`;
  const frontPage=`<rect x="38" y="34" width="96" height="122" rx="4" fill="${bg}"/>`
    +`<path d="M52 54h54M52 68h64"/>`
    +`<rect x="48" y="79" width="74" height="14" rx="2" fill="${tone1}" stroke="none"/>`
    +`<path d="M52 86h58" stroke="${dark}"/>`
    +`<path d="M52 104h60M52 118h46M52 132h34"/>`;
  let s=pose(backPage+frontPage,82,92,-5*(1-qDoc),4*(1-qDoc));

  const leadP=arrive(t,.52,.38);
  s+=line([[122,86],[150,86]],leadP,`stroke="${dark}"`);
  s+=opacity(circle(122,86,2.6,`fill="${dark}" stroke="none"`),phase(t,.46,.62));

  const qNote=arrive(t,.68,.58);
  const acceptP=arrive(t,1.28,.40);
  const bump=pulse(t,1.32,.36);
  const noteCard=`<rect x="153" y="61" width="66" height="66" rx="7" fill="${tone2}" stroke="none"/>`
    +`<rect x="150" y="58" width="66" height="66" rx="7" fill="${tone1}" stroke="${dark}"/>`
    +`<path d="M161 74h34M161 85h42M161 96h24"/>`
    +circle(200,108,9,`fill="${bg}" stroke="${dark}"`)
    +line([[195.5,108],[199,111.5],[205,104.5]],acceptP,`stroke="${dark}"`);
  s+=opacity(pose(noteCard,183,91,10*(1-qNote),-1.5*bump),phase(t,.64,.90));
  return s;
}

// 5. Start: Staggered prompt slips feeding into a clean workspace input bar + crisp small cursor
function start(t){
  const entry=arrive(t,.08,.56);
  const press=pulse(t,1.08,.26);
  const filled=phase(t,1.16,1.46);
  const cardY=-2.5*press;

  let s='';
  const cards=[
    {x:26, y:24, w:156, len:92, active:false},
    {x:42, y:62, w:162, len:84, active:true}
  ];
  cards.forEach((c,i)=>{
    const offY=c.active?cardY:-3*(1-entry);
    let art=`<rect x="${c.x+3}" y="${c.y+3}" width="${c.w}" height="28" rx="6" fill="${tone2}" stroke="none"/>`
      +`<rect x="${c.x}" y="${c.y}" width="${c.w}" height="28" rx="6" fill="${c.active?tone1:bg}"${c.active?` stroke="${dark}"`:''}/>`;
    if(c.active)art+=opacity(`<rect x="${c.x}" y="${c.y}" width="${c.w}" height="28" rx="6" fill="${tone2}" stroke="none"/>`,press*.75);
    art+=`<path d="M${c.x+14} ${c.y+14}h${c.len}"/>`;
    s+=pose(art,c.x+c.w/2,c.y+14,0,offY);
  });

  const qBar=arrive(t,.22,.56);
  const bar=`<rect x="25" y="115" width="190" height="40" rx="9" fill="${tone2}" stroke="none"/>`
    +`<rect x="22" y="112" width="190" height="40" rx="9" fill="${bg}" stroke="${dark}"/>`
    +opacity(`<path d="M36 132h96" stroke="${dark}"/>`,filled)
    +opacity(`<path d="M36 132h42" opacity=".35"/>`,1-filled)
    +circle(194,132,10,`fill="${filled>.3?tone1:bg}"`)
    +`<path d="M194 136v-8m-3.5 3.5 3.5-3.5 3.5 3.5" stroke="${dark}"/>`;
  s+=pose(bar,117,132,0,5*(1-qBar));

  const qCur=arrive(t,.32,.72);
  const dx=26*(1-qCur), dy=20*(1-qCur)+cardY;
  const cursor=`<path d="m176 78 16 9-6.8 2 4 8-3.6 1.8-4-8-5 5Z" fill="${bg}" stroke="${dark}"/>`;
  s+=opacity(pose(cursor,176,78,dx,dy,6*(1-qCur),1-.06*press),phase(t,.22,.42));
  return s;
}

// Soft feathered orthogonal halftone ground
const groundSets={
  task:[[86,88,82,68],[164,96,64,64]],
  plugins:[[118,92,98,78]],
  trace:[[118,90,98,78]],
  review:[[96,90,82,70],[170,92,58,56]],
  start:[[116,92,96,76]]
};
const dotFields={};
function halftoneDots(name){
  if(dotFields[name])return dotFields[name];
  const regions=groundSets[name]||[],step=5.2;
  let dots='';
  for(let y=12;y<=168;y+=step)for(let x=14;x<=226;x+=step){
    let weight=0;
    for(const [cx,cy,rx,ry] of regions){
      const d=Math.hypot((x-cx)/rx,(y-cy)/ry);
      if(d>=1)continue;
      const edge=1-d*d;
      const fall=Math.exp(-2.1*d*d)*edge*edge;
      weight=Math.max(weight,fall);
    }
    if(weight<.035)continue;
    const radius=.22+.66*Math.pow(weight,.65);
    dots+='<circle cx="'+num(x)+'" cy="'+num(y)+'" r="'+num(radius)+'" opacity="'+num(.28+.72*weight)+'"/>';
  }
  dotFields[name]=dots;
  return dots;
}
function geometricGround(name,t){
  return '<g class="ob-halftone-ground" fill="'+ink+'" stroke="none" opacity="'+num(.3*phase(t,.10,.65))+'">'+halftoneDots(name)+'</g>';
}

const renderers={task,plugins,trace,review,start};
const normalize=name=>name==='try'?'start':name;
function renderArt(name,time){
  name=normalize(name);
  return geometricGround(name,time)+'<g data-ob-scene fill="none" stroke="'+ink+'" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">'+renderers[name](time)+'</g>';
}
function markup(name){
  return '<div class="ob-function-art"><svg class="ob-function-svg" data-ob-illustration="'+name+'" viewBox="0 0 240 180" aria-hidden="true">'+renderArt(name,2.4)+'</svg>'
    +'<button type="button" class="ob-art-replay" data-ob-art-replay aria-label="重播插图" title="重播插图"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10a8 8 0 1 1 1 8M4 4v6h6"/></svg></button></div>';
}
function mount(root){
  const svg=root.querySelector('[data-ob-illustration]');
  if(!svg)return function(){};
  const name=normalize(svg.dataset.obIllustration),reduced=matchMedia('(prefers-reduced-motion:reduce)');
  let request=0,stopped=false,startAt=performance.now();
  function final(){svg.innerHTML=renderArt(name,2.4);}
  function stop(){stopped=true;cancelAnimationFrame(request);reduced.removeEventListener('change',changed);}
  function changed(){if(reduced.matches){stop();final();}}
  if(reduced.matches){final();return stop;}
  reduced.addEventListener('change',changed);
  svg.innerHTML=renderArt(name,0);
  const foreground=svg.querySelector('[data-ob-scene]'),backdrop=svg.querySelector('.ob-halftone-ground');
  function tick(now){
    if(stopped||!svg.isConnected)return stop();
    const t=Math.min(2.4,(now-startAt)/1000);
    foreground.innerHTML=renderers[name](t);
    backdrop.setAttribute('opacity',num(.3*phase(t,.10,.65)));
    if(t<2.4)request=requestAnimationFrame(tick);else stop();
  }
  request=requestAnimationFrame(tick);
  return stop;
}
g.ONBOARD_ILLUSTRATIONS={markup:markup,mount:mount};
})(window);
