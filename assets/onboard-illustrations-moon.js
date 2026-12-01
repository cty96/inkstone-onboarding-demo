/* Moon variant illustrations adapted from the supplied c.html. */
(function(g){
'use strict';
      const DURATION = 2.1; // 动效总时长（秒）
      const PAPER = 'var(--art-paper)';
      const INK = 'var(--art-ink)';
      const DARK = 'var(--art-dark)';
      const TONE1 = 'var(--art-tone1)';
      const TONE2 = 'var(--art-tone2)';

      // 数学与缓动工具函数（临界阻尼 easeOutQuart，零卡通回弹）
      const clamp = (x) => Math.max(0, Math.min(1, x));
      const easeOutQuart = (x) => {
        const q = 1 - clamp(x);
        return 1 - q * q * q * q;
      };
      const easeInOutCubic = (x) => {
        const p = clamp(x);
        return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      };
      const progress = (t, start, dur) => easeOutQuart((t - start) / dur);
      const n = (x) => Number(x.toFixed(2));
      const pts = (arr) => arr.map((p) => `${n(p[0])},${n(p[1])}`).join(' ');
      const poly = (arr, fill, stroke = INK, extra = '') =>
        `<polygon points="${pts(arr)}" fill="${fill}" stroke="${stroke}" ${extra}/>`;

      // 标准等轴测投影：x 向右下，y 向左下，z 向上
      const COS30 = Math.cos(Math.PI / 6);
      const SIN30 = 0.5;
      function makeIso(ox, oy) {
        return (x, y, z) => [ox + (x - y) * COS30, oy + (x + y) * SIN30 - z];
      }

      // 绘制等轴测长方体（画家算法：顶面、左面、右面）
      function isoPrism(iso, x, y, z, dx, dy, dz, stroke = INK) {
        const p000 = iso(x, y, z);
        const p100 = iso(x + dx, y, z);
        const p110 = iso(x + dx, y + dy, z);
        const p010 = iso(x, y + dy, z);
        const p001 = iso(x, y, z + dz);
        const p101 = iso(x + dx, y, z + dz);
        const p111 = iso(x + dx, y + dy, z + dz);
        const p011 = iso(x, y + dy, z + dz);

        return (
          poly([p010, p110, p111, p011], TONE1, stroke) + // 左前面 (y+dy)
          poly([p100, p110, p111, p101], TONE2, stroke) + // 右前面 (x+dx)
          poly([p001, p101, p111, p011], PAPER, stroke)   // 顶面 (z+dz)
        );
      }

      // =========================================================================
      // 步骤 1 · 交代任务：3×3 等轴测柱阵交错升起
      // =========================================================================
      function renderTask(t) {
        const iso = makeIso(120, 114);
        const step = 17;
        const size = 12;
        // 3×3 建筑感交错高度矩阵
        const heights = [
          [26, 46, 32],
          [42, 68, 52],
          [22, 38, 28]
        ];
        let s = '';
        // 严格按画家算法由后向前 (i + j 从 0 到 4) 绘制
        for (let sum = 0; sum <= 4; sum++) {
          for (let i = 0; i < 3; i++) {
            const j = sum - i;
            if (j < 0 || j >= 3) continue;
            const delay = 0.08 + sum * 0.13 + (i % 2) * 0.04;
            const p = progress(t, delay, 0.78);
            const h = 4 + (heights[i][j] - 4) * p;
            const cx = (i - 1.5) * step + (step - size) / 2;
            const cy = (j - 1.5) * step + (step - size) / 2;
            const isPeak = i === 1 && j === 1;
            s += isoPrism(iso, cx, cy, 0, size, size, h, isPeak ? DARK : INK);
          }
        }
        return s;
      }

      // =========================================================================
      // 步骤 2 · 科研插件：缺角等轴测立方体与模块嵌合
      // =========================================================================
      function renderPlugins(t) {
        const iso = makeIso(114, 108);
        const S = 24; // 子立方体边长，主块为 2S = 48

        // 主块缺口：右上角 octant (x∈[S, 2S], y∈[0, S], z∈[S, 2S])
        // 1. 缺口内壁与底面（位于小模块后方）
        const notchWall = poly(
          [iso(S, 0, S), iso(S, S, S), iso(S, S, 2 * S), iso(S, 0, 2 * S)],
          TONE2,
          INK
        );
        const notchFloor = poly(
          [iso(S, 0, S), iso(2 * S, 0, S), iso(2 * S, S, S), iso(S, S, S)],
          PAPER,
          INK
        );

        // 2. 独立小模块：沿等轴测轴向右上方偏移，平滑滑入嵌合
        const glide = progress(t, 0.35, 1.15);
        const dist = 26 * (1 - glide);
        const mx = S + dist;
        const my = -dist * 0.25;
        const mz = S + dist * 0.45;
        const smallCube = isoPrism(iso, mx, my, mz, S, S, S, DARK);

        // 3. 主块其余可见外表面（位于小模块前方或外侧，保证完美 3D 遮挡）
        const mainLeft = poly(
          [iso(0, 2 * S, 0), iso(2 * S, 2 * S, 0), iso(2 * S, 2 * S, 2 * S), iso(0, 2 * S, 2 * S)],
          TONE1,
          INK
        );
        const mainRightL = poly(
          [
            iso(2 * S, 0, 0),
            iso(2 * S, 2 * S, 0),
            iso(2 * S, 2 * S, 2 * S),
            iso(2 * S, S, 2 * S),
            iso(2 * S, S, S),
            iso(2 * S, 0, S)
          ],
          TONE2,
          INK
        );
        const mainTopL = poly(
          [
            iso(0, 0, 2 * S),
            iso(S, 0, 2 * S),
            iso(S, S, 2 * S),
            iso(2 * S, S, 2 * S),
            iso(2 * S, 2 * S, 2 * S),
            iso(0, 2 * S, 2 * S)
          ],
          PAPER,
          INK
        );

        // 整体微幅入场沉降
        const entry = progress(t, 0.04, 0.55);
        const dy = 5 * (1 - entry);
        return `<g transform="translate(0 ${n(dy)})">${notchWall}${notchFloor}${smallCube}${mainLeft}${mainRightL}${mainTopL}</g>`;
      }

      // =========================================================================
      // 步骤 3 · 评审专家：5 片平行等轴测薄片 + 极简扫描框校准归位
      // =========================================================================
      function renderReview(t) {
        const iso = makeIso(120, 108);
        const count = 5;
        const gap = 16;
        const thick = 3.2;
        const width = 44;
        const height = 52;

        // 扫描框沿 x 轴从左向右平滑滑过 5 片薄片
        const scanU = easeInOutCubic((t - 0.18) / 1.48);
        const scanX = -46 + scanU * 96;
        const scanOpacity =
          t < 0.18 ? 0 :
          t < 0.36 ? (t - 0.18) / 0.18 :
          t > 1.56 ? clamp(1 - (t - 1.56) / 0.34) : 1;

        let s = '';
        const baseY = -width / 2;

        for (let i = 0; i < count; i++) {
          const x = (i - 2) * gap;
          // 第 2 片 (i=1) 与第 4 片 (i=3) 初始向上偏离 15px，扫描框经过时平稳校准归位
          let zOffset = 0;
          if (i === 1) {
            const fix = progress(t, 0.58, 0.52);
            zOffset = 15 * (1 - fix);
          } else if (i === 3) {
            const fix = progress(t, 0.98, 0.52);
            zOffset = 15 * (1 - fix);
          }
          const isAlignedTarget = (i === 1 || i === 3);
          const stroke = isAlignedTarget && zOffset < 0.5 ? DARK : INK;
          s += isoPrism(iso, x, baseY, zOffset, thick, width, height, stroke);
        }

        // 极简线框等轴测扫描框（略大于薄片轮廓）
        if (scanOpacity > 0.01) {
          const padY = 6;
          const padZ = 6;
          const framePts = [
            iso(scanX, baseY - padY, -padZ),
            iso(scanX, baseY + width + padY, -padZ),
            iso(scanX, baseY + width + padY, height + padZ),
            iso(scanX, baseY - padY, height + padZ)
          ];
          s += `<polygon points="${pts(framePts)}" fill="none" stroke="${DARK}" stroke-dasharray="3 3" opacity="${n(scanOpacity * 0.85)}"/>`;
        }

        return s;
      }

      // =========================================================================
      // 步骤 4 · 试一个问题：对称透视折页（每边仅保留 3 页，共 6 页）
      // =========================================================================
      function renderStart(t) {
        const cx = 120;
        const cy = 90;
        const outerHalfH = 54; // 外侧垂直边半高 (y = 36 .. 144)

        // 严格定义 3 对折页的最终展开几何参数（由内到外：Page 1 -> Page 2 -> Page 3）
        const pairs = [
          { dxOuter: 22, dxInner: 6,  innerHalfH: 40, fill: PAPER, delay: 0.14 }, // Page 1 (最内层)
          { dxOuter: 48, dxInner: 20, innerHalfH: 38, fill: TONE1, delay: 0.30 }, // Page 2 (中间层)
          { dxOuter: 78, dxInner: 44, innerHalfH: 36, fill: PAPER, delay: 0.46 }  // Page 3 (最外层)
        ];

        let s = '';

        // 严格由最外层 (Page 3) 向最内层 (Page 1) 绘制，保证内层清晰遮挡外层的内侧边缘
        for (let i = pairs.length - 1; i >= 0; i--) {
          const cfg = pairs[i];
          const p = progress(t, cfg.delay, 1.05);
          if (p <= 0.005) continue;

          // 随展开距离平滑渐显，避免 t=0 收拢态出现重叠粗边框
          const strokeOpacity = clamp((p - 0.02) / 0.18);
          const xOut = cfg.dxOuter * p;
          const xIn = cfg.dxInner * p;
          const inH = outerHalfH - (outerHalfH - cfg.innerHalfH) * p;
          const strokeColor = i === 0 ? DARK : INK;

          // 左侧透视梯形折页
          const leftPage = [
            [cx - xOut, cy - outerHalfH],
            [cx - xIn,  cy - inH],
            [cx - xIn,  cy + inH],
            [cx - xOut, cy + outerHalfH]
          ];
          // 右侧透视梯形折页
          const rightPage = [
            [cx + xOut, cy - outerHalfH],
            [cx + xIn,  cy - inH],
            [cx + xIn,  cy + inH],
            [cx + xOut, cy + outerHalfH]
          ];

          s += `<g opacity="${n(strokeOpacity)}">`
            + poly(leftPage, cfg.fill, strokeColor)
            + poly(rightPage, cfg.fill, strokeColor)
            + `</g>`;
        }

        // 居中唯一 1.25px 垂直中轴线（t=0 时唯一可见元素，绝无双线加粗）
        s += `<line x1="${cx}" y1="${cy - outerHalfH}" x2="${cx}" y2="${cy + outerHalfH}" stroke="${DARK}"/>`;

        return s;
      }

      // =========================================================================
      // 背景高斯羽化正交微点阵
      // =========================================================================
      function buildHalftoneDots() {
        const step = 6.2;
        const cx = 120, cy = 90, rx = 96, ry = 72;
        let dots = '';
        for (let y = 16; y <= 164; y += step) {
          for (let x = 22; x <= 218; x += step) {
            const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
            if (d >= 1) continue;
            const edge = 1 - d * d;
            const weight = Math.exp(-2.2 * d * d) * edge * edge;
            if (weight < 0.04) continue;
            const r = 0.22 + 0.56 * Math.pow(weight, 0.65);
            dots += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" opacity="${n(0.24 + 0.76 * weight)}"/>`;
          }
        }
        return dots;
      }
      const HALFTONE_DOTS = buildHalftoneDots();

      // =========================================================================

const renderers={task:renderTask,plugins:renderPlugins,review:renderReview,start:renderStart};
const normalize=name=>name==='try'?'start':name;
function renderArt(name,t){
  return '<g class="scene-dots" fill="'+INK+'" stroke="none" opacity="'+n(.24*easeOutQuart(t/.65))+'">'+HALFTONE_DOTS+'</g>'
    +'<g class="scene-fg" fill="none" stroke="'+INK+'" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round">'+renderers[name](t)+'</g>';
}
function markup(name){
  name=normalize(name);
  return '<div class="ob-function-art ob-moon-art"><svg class="ob-function-svg" data-ob-moon-illustration="'+name+'" viewBox="0 0 240 180" aria-hidden="true">'+renderArt(name,DURATION)+'</svg></div>';
}
function mount(root){
  const svg=root.querySelector('[data-ob-moon-illustration]');
  if(!svg)return ()=>{};
  const name=svg.dataset.obMoonIllustration;
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  let request=0,stopped=false,startAt=performance.now();
  function final(){svg.innerHTML=renderArt(name,DURATION);}
  function stop(){stopped=true;cancelAnimationFrame(request);reduced.removeEventListener('change',changed);}
  function changed(){if(reduced.matches){stop();final();}}
  if(reduced.matches){final();return stop;}
  reduced.addEventListener('change',changed);
  svg.innerHTML=renderArt(name,0);
  const fg=svg.querySelector('.scene-fg'),dots=svg.querySelector('.scene-dots');
  function tick(now){
    if(stopped||!svg.isConnected)return stop();
    const t=Math.min(DURATION,(now-startAt)/1000);
    fg.innerHTML=renderers[name](t);
    dots.setAttribute('opacity',n(.24*easeOutQuart(t/.65)));
    if(t<DURATION)request=requestAnimationFrame(tick);else stop();
  }
  request=requestAnimationFrame(tick);return stop;
}
g.ONBOARD_MOON_ILLUSTRATIONS={markup,mount};
})(window);
