(() => {
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;
/* 语言切换：onLang 注册的函数先执行一次，切换语言时再重新执行 */
const langHooks = []; const onLang = f => { langHooks.push(f); f(); };

/* 内部平台由服务器提供（/hub/）。直接双击本地 HTML 文件打开时没有服务器，改为指向线上内部平台 */
if (location.protocol === 'file:') $$('a.nav-hub, a[href="hub/"], a[href="/hub/"]').forEach(a => { a.href = 'https://labaroma.cn/hub/'; });

/* 页面标题与导航高亮 */
const pageTitle = () => { const b = document.body.dataset; return T((b.tz ? b.tz + ' | ' : '') + '芳香与健康实验室 · 北京工商大学', (b.te ? b.te + ' | ' : '') + 'Aroma and Health Sciences Laboratory, BTBU'); };
function setTitle(){ document.title = pageTitle(); }
setTitle();
$$('#navList a[data-p]').forEach(a => a.classList.toggle('active', a.dataset.p === document.body.dataset.page));
/* 空栏目隐藏 */
$$('[data-needs]').forEach(el => { if (!LAB[el.dataset.needs]?.length) el.remove(); });

/* 平滑滚动 */
let lenis = null;
if (!reduce && window.Lenis) { lenis = new Lenis({ lerp: .075, smoothWheel: true, wheelMultiplier: .9, touchMultiplier: 1.2 }); }
const nav = $('#nav'), menuBtn = $('#menuBtn'), totop = $('#totop');
function goTo(t, off = -70){ const y = typeof t === 'number' ? t : (document.querySelector(t)?.getBoundingClientRect().top ?? 0) + scrollY + off;
  lenis ? lenis.scrollTo(y, { duration: 1.6, easing: t => t === 1 ? 1 : 1 - Math.pow(2, -10 * t) }) : scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' }); }
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { const id = a.getAttribute('href'); if (id.length < 2) return; e.preventDefault(); nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded','false');
  if (id === '#top') return goTo(0); goTo(id); }));
totop.addEventListener('click', () => goTo(0));
menuBtn.addEventListener('click', () => { const o = nav.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', o); });

/* 进入视口淡入 */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .08 });
$$('.rise').forEach(el => io.observe(el));

/* 分段控件滑块 */
function placeThumb(seg){ const th = seg.querySelector('.thumb'), b = seg.querySelector('[aria-selected="true"]'); if (!th || !b) return; th.style.width = b.offsetWidth + 'px'; th.style.transform = `translateX(${b.offsetLeft}px)`; }

/* ---------- Hero ---------- */
const hero = $('#hero'), heroInner = $('#heroInner');
if (hero) { const sprig = $('#sprig');
sprig.querySelectorAll('.draw').forEach((p, i) => { p.style.setProperty('--len', p.getTotalLength()); p.style.animationDelay = (.2 + i * .25) + 's'; });
(function(){ const g = $('#buds'), pts = [];
  for (let i = 0; i < 26; i++) { const t = i / 25, y = 150 + t * 210, x = 160 + Math.sin(i * 1.9) * (6 + t * 6); pts.push([x - 9, y, 7 - t * 2], [x + 9, y + 6, 7 - t * 2]); }
  [[86,510],[222,452],[66,620],[220,610]].forEach(([x,y]) => { for (let k = 0; k < 6; k++) pts.push([x + (k % 2 ? 6 : -6), y - k * 10, 4.5]); });
  pts.forEach(([x,y,r], i) => { const e = document.createElementNS('http://www.w3.org/2000/svg','ellipse'); e.setAttribute('cx',x); e.setAttribute('cy',y); e.setAttribute('rx',r*.75); e.setAttribute('ry',r); e.setAttribute('class','bud'); e.style.animationDelay = (1.6 + i * .025) + 's'; g.appendChild(e); });
})();
(function(){
  const c = $('#scent'), ctx = c.getContext('2d'); let W, H, parts = [], on = true;
  const cols = ['197,185,240','217,207,255','255,179,107','242,138,46','181,139,216'];
  function size(){ const d = Math.min(devicePixelRatio || 1, 2); W = c.clientWidth; H = c.clientHeight; c.width = W*d; c.height = H*d; ctx.setTransform(d,0,0,d,0,0); }
  function origin(){ const r = sprig.getBoundingClientRect(), hr = c.getBoundingClientRect(); return { x: r.left - hr.left + r.width * .53, y: r.top - hr.top + r.height * .3 }; }
  function spawn(init){ const o = origin(); return { x: init ? Math.random()*W : o.x + (Math.random()-.5)*40, y: init ? Math.random()*H : o.y + (Math.random()-.5)*200, vx:(Math.random()-.5)*.25, vy:-.1-Math.random()*.28, r:.8+Math.random()*1.9, c: cols[Math.random()*cols.length|0], life:0, max:700+Math.random()*900 }; }
  size(); for (let i = 0; i < (innerWidth < 760 ? 60 : 120); i++) parts.push(spawn(true));
  addEventListener('resize', size);
  new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was && !reduce) requestAnimationFrame(tick); }).observe(c);
  function tick(){ if (!on) return; ctx.clearRect(0,0,W,H);
    for (let i = 0; i < parts.length; i++) { const p = parts[i];
      p.vx += (Math.random()-.5)*.04; p.vy += (Math.random()-.5)*.04 - .0015; p.vx *= .988; p.vy *= .988; p.x += p.vx; p.y += p.vy; p.life++;
      if (p.life > p.max || p.y < -20 || p.x < -20 || p.x > W + 20) { parts[i] = spawn(false); continue; }
      const a = Math.min(1, p.life/80) * Math.min(1, (p.max - p.life)/150);
      ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,6.283); ctx.fillStyle = `rgba(${p.c},${.7*a})`; ctx.fill();
      for (let j = i + 1; j < parts.length; j++) { const q = parts[j], ex = p.x-q.x, ey = p.y-q.y, e2 = ex*ex+ey*ey; if (e2 < 2200) { ctx.strokeStyle = `rgba(217,207,255,${(1-e2/2200)*.16*a})`; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(p.x,p.y); ctx.lineTo(q.x,q.y); ctx.stroke(); } }
    }
    requestAnimationFrame(tick); }
  if (!reduce) requestAnimationFrame(tick);
})();

}
/* ---------- 陈述句逐字点亮 ---------- */
const stEl = $('#statement'); let stChars = [];
if (stEl) {
stEl.dataset.zh = stEl.textContent.trim();
onLang(() => { const txt = T(stEl.dataset.zh, stEl.dataset.en), accent = new Set(); stEl.textContent = ''; const keys = T(['芳香植物','精油','实验','计算','人体','功能型精油配方'], ['aromatic plants','essential oils','experiments','computation','the body','functional essential-oil blends']);
  keys.forEach(k => { let i = -1; while ((i = txt.indexOf(k, i + 1)) >= 0) for (let j = 0; j < k.length; j++) accent.add(i + j); });
  [...txt].forEach((ch, i) => { const s = document.createElement('span'); s.textContent = ch; if (accent.has(i)) s.classList.add('acc'); stEl.appendChild(s); });
  stChars = [...stEl.children]; });

}
/* ---------- 研究方向：粒子变形叙事 ---------- */
if ($('#research')) {
const story = $('#research'), seg = $('#seg'), segBtns = [...seg.querySelectorAll('button')], sts = $$('.st'), bars = $$('.stage-bar b'), cap = $('#stageCap');
const NS = segBtns.length; /* 场景数 = 标签数（目前 3 个方向） */
const caps = () => T(['细胞屏障', '多导脑电波形', 'GC-MS 色谱曲线', '预测模型'], ['Cell barrier', 'Multichannel EEG', 'GC-MS chromatogram', 'Prediction model']);
const storyTop = () => story.getBoundingClientRect().top + scrollY;
const storyLen = () => story.offsetHeight - innerHeight;
/* 点击标签（或点击画面）才切换动画，页面滚动不再驱动它 */
function goStory(i){ i = (i + NS) % NS; storyF = i; setScene(i); bars.forEach((b, k) => b.style.transform = `scaleX(${k <= i ? 1 : 0})`); if (reduce) drawStory(); else if (!storyVis) requestAnimationFrame(storyLoop); }
segBtns.forEach((b, i) => b.addEventListener('click', () => goStory(i)));
$('.stage').addEventListener('click', () => goStory(scene + 1));
bars.forEach((b, k) => b.style.transform = `scaleX(${k === 0 ? 1 : 0})`);
let scene = 0;
onLang(() => { cap.textContent = caps()[scene]; });

const SC = (function(){
  const N = innerWidth < 760 ? 1500 : 2800, R = Math.random;
  const pick = () => R() < .5 ? -1 : 1;
  function leaf(){ const p = [], rot = -.42, c = Math.cos(rot), s = Math.sin(rot);
    const add = (x, y) => p.push([x*c - y*s, x*s + y*c]);
    const w = u => .5 * Math.pow(Math.sin(Math.PI * u), .8) * (1 - .25 * u), yy = u => -.86 + 1.62 * u;
    for (let i = 0; i < N*.32; i++) { const u = R(); add(pick()*w(u), yy(u)); }
    for (let i = 0; i < N*.1; i++) { const u = R(); add(.02*Math.sin(u*4), yy(u)); }
    for (let i = 0; i < N*.18; i++) { const k = R()*8|0, u0 = .1 + k*.095, t = R(), sd = pick(); add(sd*w(u0 + .07)*t*.95, lerp(yy(u0), yy(u0 + .07), t)); }
    for (let i = 0; i < N*.05; i++) { const t = R(); add(.015*t, .76 + .3*t); }
    while (p.length < N) { const u = R(); add((R()*2 - 1)*w(u)*.92, yy(u)); }
    return p; }
  function barrier(){ const p = [], rows = 4, cols = 5, W = 1.8, H = 1.05, cw = W / cols, ch = H / rows, x0 = -.9, y0 = -.32;
    const cells = []; for (let r = 0; r < rows; r++) for (let c = 0; c < cols + (r % 2); c++) { const cx = x0 + cw * (c + (r % 2 ? 0 : .5)), cy = y0 + ch * (r + .5); if (cx < -.92 || cx > .92) continue; cells.push([cx, cy]); }
    for (let i = 0; i < N*.75; i++) { const [cx, cy] = cells[R()*cells.length|0], a = R()*6.283; p.push([cx + Math.cos(a)*cw*.44, cy + Math.sin(a)*ch*.4]); }
    for (let i = 0; i < N*.14; i++) { const [cx, cy] = cells[R()*cells.length|0], a = R()*6.283, r = .035*Math.sqrt(R()); p.push([cx + Math.cos(a)*r, cy + Math.sin(a)*r]); }
    while (p.length < N) { const y = -.4 - Math.pow(R(), 2.2)*.5; p.push([(R()*2 - 1)*(.4 + .5*R()), y]); }
    return p; }
  function eeg(){ const p = [], ch = [-.6, -.2, .2, .6], fr = [[9,13,.11],[11,7,.09],[6,17,.1],[10,4,.12]];
    const sig = (k, x) => { const [a, b, amp] = fr[k]; return amp * (Math.sin(a * x * 3.1 + k) * .7 + Math.sin(b * x * 3.1 + 2*k) * .4 + Math.sin(23 * x + k*1.7) * .15); };
    for (let i = 0; i < N*.86; i++) { const k = R()*4|0, x = -.95 + 1.9*R(); p.push([x, ch[k] + sig(k, x)]); }
    while (p.length < N) { const k = R()*4|0; p.push([-.98 - R()*.04, ch[k] + (R() - .5)*.06]); }
    return p; }
  const peaks = [[-.62,.2,.018],[-.45,.34,.018],[-.2,.98,.02],[-.1,.25,.016],[.05,.32,.018],[.25,.88,.02],[.34,.24,.016],[.72,.3,.02]];
  const f = x => peaks.reduce((s, [c, h, w]) => s + h * Math.exp(-(((x - c) / w) ** 2)), 0);
  function chrom(){ const p = [], base = .55, k = 1.15, poly = [];
    for (let i = 0; i <= 1200; i++) { const x = -.95 + 1.9 * i / 1200; poly.push([x, base - f(x) * k]); }
    const cum = [0]; for (let i = 1; i < poly.length; i++) cum.push(cum[i-1] + Math.hypot(poly[i][0]-poly[i-1][0], poly[i][1]-poly[i-1][1]));
    const tot = cum[cum.length - 1];
    for (let i = 0; i < N*.58; i++) { const s = R()*tot; let lo = 0, hi = cum.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; cum[m] < s ? lo = m : hi = m; } p.push([poly[lo][0], poly[lo][1]]); }
    for (let i = 0; i < N*.14; i++) { const x = -.95 + 1.9*R(); p.push([x, base + .09]); }
    for (let i = 0; i < N*.03; i++) { p.push([-.95, base + .09 - R()*1.3]); }
    while (p.length < N) { const x = -.95 + 1.9*R(), fx = f(x); if (fx < .05) continue; p.push([x, base - fx*k*R()]); }
    return p; }
  function mol(){ const p = [], at = [], H6 = k => { const a = (-90 + 60*k)*Math.PI/180; return [Math.cos(a)*.3, Math.sin(a)*.3]; };
    for (let k = 0; k < 6; k++) at.push(H6(k)); at.push([0,-.6],[0,.6],[.26,.75],[-.26,.75]);
    const bonds = [[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[0,6],[3,7],[7,8],[7,9]];
    for (let i = 0; i < N*.34; i++) { const [x, y] = at[R()*at.length|0], a = R()*6.283, r = .075*Math.sqrt(R()); p.push([x + Math.cos(a)*r, y + Math.sin(a)*r]); }
    for (let i = 0; i < N*.2; i++) { const [a, b] = bonds[R()*bonds.length|0], t = R(); p.push([lerp(at[a][0], at[b][0], t), lerp(at[a][1], at[b][1], t)]); }
    while (p.length < N) { const cx = R()*2.2 - 1.1, cy = R()*2 - 1; if (Math.hypot(cx, cy*1.1) < .55) continue; for (let k = 0; k < 3 && p.length < N; k++) { const a = k*2.1 + R(); p.push([cx + Math.cos(a)*.03, cy + Math.sin(a)*.03]); } }
    return p; }
  function net(){ const p = [], L = [[-.85,4],[-.3,6],[.3,6],[.85,3]], nodes = L.map(([x, n]) => Array.from({length:n}, (_, i) => [x, -.7 + 1.4*(n === 1 ? .5 : i/(n-1))]));
    const edges = []; for (let l = 0; l < 3; l++) nodes[l].forEach(a => nodes[l+1].forEach(b => edges.push([a, b])));
    const all = nodes.flat();
    for (let i = 0; i < N*.42; i++) { const [x, y] = all[R()*all.length|0], a = R()*6.283, r = .06*Math.sqrt(R()); p.push([x + Math.cos(a)*r, y + Math.sin(a)*r]); }
    while (p.length < N) { const [a, b] = edges[R()*edges.length|0], t = R(); p.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]); }
    return p; }
  const sets = [barrier(), eeg(), chrom(), net()].slice(0, Math.max(2, NS)).map(s => s.slice(0, N).sort((a, b) => Math.atan2(a[1], a[0]) - Math.atan2(b[1], b[0])));
  const PAL = [[242,138,46],[255,194,138],[197,185,240],[217,207,255],[160,140,225]];
  const ci = Array.from({length:N}, () => { const r = R(); return r < .13 ? 0 : r < .21 ? 1 : r < .55 ? 2 : r < .82 ? 3 : 4; });
  const z = Array.from({length:N}, () => R() * R());                    /* 景深：多数粒子偏远、偏小 */
  const sz = z.map(v => .55 + (1 - v) * 1.6), al = z.map(v => .45 + (1 - v) * .5);
  const ph = Array.from({length:N}, () => R()*6.283), dl = Array.from({length:N}, () => R() * .22), cv = Array.from({length:N}, () => (R() - .5) * 2);
  /* 每种颜色预渲染一张柔光粒子贴图，绘制时只需 drawImage，粒子多也流畅 */
  const sprites = PAL.map(([r, g, b]) => { const c = document.createElement('canvas'), s = 64; c.width = c.height = s; const x = c.getContext('2d');
    const gr = x.createRadialGradient(s/2, s/2, 0, s/2, s/2, s/2);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.12, 'rgba(' + r + ',' + g + ',' + b + ',1)'); gr.addColorStop(.28, 'rgba(' + r + ',' + g + ',' + b + ',.4)'); gr.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ',0)');
    x.fillStyle = gr; x.fillRect(0, 0, s, s); return c; });
  return { N, sets, ci, z, sz, al, ph, dl, cv, sprites };
})();
const sc = $('#storyCanvas'), sctx = sc.getContext('2d'); let SW = 0, SH = 0, storyF = 0, storyVis = false, tNow = 0, shownF = 0, lastT = 0;
function sSize(){ const d = Math.min(devicePixelRatio || 1, 2); SW = sc.clientWidth; SH = sc.clientHeight; sc.width = SW*d; sc.height = SH*d; sctx.setTransform(d,0,0,d,0,0); }
sSize(); addEventListener('resize', sSize);
const easeIO = t => t < .5 ? 4*t*t*t : 1 - Math.pow(-2*t + 2, 3) / 2;
function drawStory(){
  /* 显示进度以指数缓动追随滚动进度：滚动再快，变形也是平滑滑过去 */
  const target = clamp(storyF, 0, NS - 1), dt = Math.min(64, Math.max(0, tNow - lastT)); lastT = tNow;
  shownF = reduce ? target : shownF + (target - shownF) * (1 - Math.exp(-dt / 300));
  if (Math.abs(target - shownF) < .0005) shownF = target;
  sctx.clearRect(0, 0, SW, SH); sctx.globalCompositeOperation = 'lighter';
  const f = shownF, i = Math.min(SC.sets.length - 2, Math.floor(f)), raw = f - i;
  const A = SC.sets[i], B = SC.sets[i + 1], S = Math.min(SW, SH) * .42, cx = SW / 2, cy = SH / 2 + 10;
  const flow = Math.sin(clamp((raw - .1) / .8, 0, 1) * Math.PI), time = tNow * .001;
  for (let k = 0; k < SC.N; k++) {
    /* 每个粒子错开出发时间，沿弯曲路径（二次贝塞尔）飞向目标形状 */
    const t = easeIO(clamp((raw - .12 - SC.dl[k]) / .55, 0, 1)), u = 1 - t;
    const ax = A[k][0], ay = A[k][1], bx = B[k][0], by = B[k][1];
    const mx = (ax + bx) / 2 - (by - ay) * .28 * SC.cv[k], my = (ay + by) / 2 + (bx - ax) * .28 * SC.cv[k];
    let x = u*u*ax + 2*u*t*mx + t*t*bx, y = u*u*ay + 2*u*t*my + t*t*by;
    if (!reduce) { const ph = SC.ph[k], amp = .004 + (1 - SC.z[k]) * .006 + flow * .03;
      x += Math.sin(time * 1.1 + ph) * amp + Math.sin(time * .37 + ph * 2.3) * amp * .6;
      y += Math.cos(time * 1.3 + ph * 1.3) * amp + Math.cos(time * .43 + ph * 1.7) * amp * .6; }
    const tw = reduce ? 1 : .8 + .2 * Math.sin(time * 2.2 + SC.ph[k] * 3), d = SC.sz[k] * 4.2 * (1 + flow * .12);
    sctx.globalAlpha = SC.al[k] * tw * (1 - flow * .18);
    sctx.drawImage(SC.sprites[SC.ci[k]], cx + x * S - d / 2, cy + y * S - d / 2, d, d);
  }
  sctx.globalAlpha = 1; sctx.globalCompositeOperation = 'source-over';
}
function storyLoop(ts){ tNow = ts || 0; drawStory(); if ((storyVis || Math.abs(storyF - shownF) > .001) && !reduce) requestAnimationFrame(storyLoop); }
new IntersectionObserver(([e]) => { const was = storyVis; storyVis = e.isIntersecting; if (storyVis && !was) requestAnimationFrame(storyLoop); }).observe(sc);
function setScene(n){
  if (n === scene) return; scene = n;
  sts.forEach((el, k) => el.classList.toggle('on', k === n));
  segBtns.forEach((b, k) => b.setAttribute('aria-selected', k === n)); placeThumb(seg); cap.textContent = caps()[n];
}
placeThumb(seg); addEventListener('resize', () => $$('.seg').forEach(placeThumb));

drawStory();
}
/* ---------- 统一滚动驱动 ---------- */
const scaleCards = $$('[data-scale]');
function onScroll(){
  const y = scrollY, vh = innerHeight;
  nav.classList.toggle('light', !hero || y > vh * .9);
  totop.classList.toggle('show', y > vh * 1.2);
  // Hero 收缩
  if (!reduce && hero) { const p = clamp(y / (vh * .5), 0, 1); hero.style.transform = `scale(${1 - p * .08})`; hero.style.borderRadius = `${p * 40}px`;
    heroInner.style.opacity = 1 - p * 1.1; heroInner.style.transform = `translateY(${p * -40}px)`; }
  // 陈述句
  if (stEl) { const r = stEl.getBoundingClientRect(), prog = clamp((vh * .82 - r.top) / (r.height + vh * .35), 0, 1), n = Math.round(prog * stChars.length);
  stChars.forEach((s, i) => s.classList.toggle('lit', i < n)); }

  // 卡片缩放
  if (!reduce) scaleCards.forEach(c => { const rr = c.getBoundingClientRect(), q = clamp((vh - rr.top) / (vh * .55), 0, 1); c.style.transform = `scale(${.94 + q * .06})`; });
  // 导航高亮
  $$('#navList a[href^="#"]').forEach(a => { const s = document.querySelector(a.getAttribute('href')); if (!s) return; const b = s.getBoundingClientRect(); a.classList.toggle('active', b.top < vh * .45 && b.bottom > vh * .45); });
}
if (lenis) { lenis.on('scroll', onScroll); const raf = t => { lenis.raf(t); requestAnimationFrame(raf); }; requestAnimationFrame(raf); }
else addEventListener('scroll', onScroll, { passive: true });
addEventListener('resize', onScroll); onScroll();

/* ---------- 分子数据 ---------- */
const H6 = k => { const a = (-90 + 60*k) * Math.PI / 180; return [Math.cos(a), Math.sin(a)]; };
const ring = [0,1,2,3,4,5].map(H6);
const MOLS = {
  linalool: { name:'芳樟醇', en:'Linalool', cas:'78-70-6', formula:'C<sub>10</sub>H<sub>18</sub>O', mw:'154.25', bp:'约 198 °C', cls:'无环单萜醇', note:'薰衣草精油的主要成分之一。',
    atoms:[[0,0],[.866,-.5],[1.732,0],[2.598,-.5],[3.464,0],[4.33,-.5],[5.196,0],[6.062,-.5],[5.196,1],[1.232,.866],[2.232,.866]],
    bonds:[[0,1,2],[1,2],[2,3],[3,4],[4,5],[5,6,2],[6,7],[6,8],[2,9],[2,10]], hetero:{10:'OH'} },
  limonene: { name:'柠檬烯', en:'Limonene', cas:'5989-27-5（D 型）', formula:'C<sub>10</sub>H<sub>16</sub>', mw:'136.24', bp:'约 176 °C', cls:'单环单萜烯', note:'柑橘类果皮精油的主成分。',
    atoms:[...ring,[0,-2],[0,2],[.866,2.5],[-.866,2.5]], bonds:[[0,1,2],[1,2],[2,3],[3,4],[4,5],[5,0],[0,6],[3,7],[7,8,2],[7,9]], hetero:{} },
  menthol: { name:'薄荷醇', en:'Menthol', cas:'2216-51-5（L 型）', formula:'C<sub>10</sub>H<sub>20</sub>O', mw:'156.27', bp:'约 212 °C', cls:'单环单萜醇', note:'可激活冷感受体 TRPM8，产生清凉感。',
    atoms:[...ring,[1.732,-1],[1.732,1],[2.598,.5],[1.732,2],[-1.732,-1]], bonds:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[1,6],[2,7],[7,8],[7,9],[5,10]], hetero:{6:'OH'} },
  eugenol: { name:'丁香酚', en:'Eugenol', cas:'97-53-0', formula:'C<sub>10</sub>H<sub>12</sub>O<sub>2</sub>', mw:'164.20', bp:'约 254 °C', cls:'苯丙素类', note:'丁香油的主成分，有较强的抗菌和抗氧化活性。',
    atoms:[...ring,[0,-2],[1.732,-1],[2.598,-.5],[0,2],[.866,2.5],[.866,3.5]], bonds:[[0,1],[1,2,2],[2,3],[3,4,2],[4,5],[5,0,2],[0,6],[1,7],[7,8],[3,9],[9,10],[10,11,2]], hetero:{6:'OH',7:'O'} },
};
const MOL_EN = { linalool: ['Acyclic monoterpene alcohol', 'One of the main components of lavender oil.', 'approx. 198 °C', '78-70-6'], limonene: ['Monocyclic monoterpene', 'Main component of citrus peel oils.', 'approx. 176 °C', '5989-27-5 (D-form)'], menthol: ['Monocyclic monoterpene alcohol', 'Activates the cold receptor TRPM8, which produces a cooling sensation.', 'approx. 212 °C', '2216-51-5 (L-form)'], eugenol: ['Phenylpropanoid', 'Main component of clove oil, with marked antibacterial and antioxidant activity.', 'approx. 254 °C', '97-53-0'] };
const MOL_IUPAC = { linalool: '3,7-Dimethylocta-1,6-dien-3-ol', limonene: '1-Methyl-4-(prop-1-en-2-yl)cyclohexene', menthol: '5-Methyl-2-(propan-2-yl)cyclohexan-1-ol', eugenol: '2-Methoxy-4-(prop-2-en-1-yl)phenol' };
const molF = (k, f) => { const i = ['cls', 'note', 'bp', 'cas'].indexOf(f); return window.EN && i >= 0 ? MOL_EN[k][i] : MOLS[k][f]; };
const molKeys = Object.keys(MOLS);
let showMol;
if ($('#molSeg')) (function(){
  const segEl = $('#molSeg'), svg = $('#molSvg'), info = $('#molInfo'); let cur = '';
  segEl.innerHTML = molKeys.map(k => `<button role="tab" data-k="${k}">${T(MOLS[k].name, MOLS[k].en)}</button>`).join('');
  segEl.querySelectorAll('button').forEach(b => b.onclick = () => showMol(b.dataset.k));
  showMol = function(key, force){
    if (key === cur && !force) return; const first = !cur || force; cur = key; const m = MOLS[key];
    segEl.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', b.dataset.k === key));
    const xs = m.atoms.map(p => p[0]), ys = m.atoms.map(p => p[1]);
    const cx = (Math.min(...xs)+Math.max(...xs))/2, cy = (Math.min(...ys)+Math.max(...ys))/2, S = Math.min(54, 250 / Math.max(Math.max(...xs)-Math.min(...xs), Math.max(...ys)-Math.min(...ys)));
    const pts = m.atoms.map(([x,y]) => [(x-cx)*S, (y-cy)*S]); let o = '';
    m.bonds.forEach(([a, b, ord], k) => { const [x1,y1] = pts[a], [x2,y2] = pts[b], st = `style="stroke-dasharray:200;stroke-dashoffset:200;transition:stroke-dashoffset .8s ${(k*.045).toFixed(2)}s cubic-bezier(.22,.8,.2,1)"`;
      o += `<line class="bond" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" ${st}/>`;
      if (ord === 2) { const dx = x2-x1, dy = y2-y1, L = Math.hypot(dx,dy); let nx = -dy/L*8, ny = dx/L*8; const mx = (x1+x2)/2, my = (y1+y2)/2; if ((mx+nx)**2+(my+ny)**2 > (mx-nx)**2+(my-ny)**2) { nx = -nx; ny = -ny; }
        o += `<line class="bond" x1="${x1+nx+dx*.14}" y1="${y1+ny+dy*.14}" x2="${x2+nx-dx*.14}" y2="${y2+ny-dy*.14}" ${st}/>`; } });
    Object.entries(m.hetero).forEach(([k, lab]) => { const [x,y] = pts[k]; o += `<g class="atom-o"><circle cx="${x}" cy="${y}" r="${lab.length > 1 ? 19 : 14}"/><text x="${x}" y="${y+6}" text-anchor="middle">${lab}</text></g>`; });
    svg.innerHTML = o; requestAnimationFrame(() => requestAnimationFrame(() => svg.querySelectorAll('.bond').forEach(l => l.style.strokeDashoffset = 0)));
    info.classList.add('out');
    setTimeout(() => { info.innerHTML = `<h4>${T(m.name, m.en)}</h4><span class="latin">${T(m.en, MOL_IUPAC[key])}</span><dl><dt>${T('类别', 'Class')}</dt><dd>${molF(key, 'cls')}</dd><dt>${T('分子式', 'Formula')}</dt><dd>${m.formula}</dd><dt>${T('分子量', 'Mol. weight')}</dt><dd>${m.mw}</dd><dt>${T('沸点', 'Boiling point')}</dt><dd>${molF(key, 'bp')}</dd><dt>CAS</dt><dd>${molF(key, 'cas')}</dd></dl><p>${molF(key, 'note')}${T('骨架式示意，未标注立体构型。', ' Skeletal formula; stereochemistry not shown.')}</p>`; info.classList.remove('out'); }, first ? 0 : 200);
  };
  showMol('linalool');
  langHooks.push(() => { segEl.querySelectorAll('button').forEach(b => b.textContent = T(MOLS[b.dataset.k].name, MOLS[b.dataset.k].en)); showMol(cur, true); });
})();
const jumpMol = k => { showMol(k); goTo('#card-mol', -90); };

/* ---------- GC-MS 示意谱图 ---------- */
if ($('#gcSvg')) (function(){
  const svg = $('#gcSvg'), read = $('#gcRead');
  const P = [[5.2,.2,'α-蒎烯'],[6.9,.34,'1,8-桉叶素'],[9.7,.95,'芳樟醇','linalool'],[10.6,.24,'樟脑'],[11.8,.3,'萜品烯-4-醇'],[13.3,.86,'乙酸芳樟酯'],[14.1,.22,'乙酸薰衣草酯'],[18.6,.28,'β-石竹烯']];
  const P_EN = ['α-Pinene','1,8-Cineole','Linalool','Camphor','Terpinen-4-ol','Linalyl acetate','Lavandulyl acetate','β-Caryophyllene'], pn = i => window.EN ? P_EN[i] : P[i][2];
  const X0 = 40, X1 = 585, Y0 = 228, HH = 180, T1 = 24, sig = .13;
  const xOf = t => X0 + (X1 - X0) * t / T1, tOf = x => (x - X0) / (X1 - X0) * T1;
  const sigF = t => P.reduce((s, [c, h]) => s + h * Math.exp(-(((t - c) / sig) ** 2) / 2), 0) + .012 + .006 * Math.sin(t * 3.1);
  let d = ''; for (let i = 0; i <= 900; i++) { const t = T1 * i / 900; d += (i ? 'L' : 'M') + xOf(t).toFixed(1) + ' ' + (Y0 - sigF(t) * HH).toFixed(1); }
  let ticks = ''; for (let t = 0; t <= T1; t += 4) ticks += `<line class="axis" x1="${xOf(t)}" y1="${Y0}" x2="${xOf(t)}" y2="${Y0 + 5}"/><text class="tick" x="${xOf(t)}" y="${Y0 + 19}" text-anchor="middle">${t}</text>`;
  const labels = P.map(([c, h, n, k], i) => `<text class="plabel${h < .5 ? " minor" : ""}" data-i="${i}" x="${xOf(c)}" y="${Y0 - h * HH - 10}">${pn(i)}</text>`).join('');
  svg.innerHTML = `<defs><linearGradient id="gcFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8B78D0" stop-opacity=".35"/><stop offset="1" stop-color="#F28A2E" stop-opacity=".04"/></linearGradient></defs>
    <path d="${d} L${X1} ${Y0} L${X0} ${Y0}Z" fill="url(#gcFill)"/><path class="trace" id="gcTrace" d="${d}"/>
    <line class="axis" x1="${X0}" y1="${Y0}" x2="${X1}" y2="${Y0}"/>${ticks}<text class="tick" x="${X1}" y="${Y0 + 36}" text-anchor="end" id="gcXl">${T('保留时间 / min', 'Retention time / min')}</text>
    ${labels}<line class="cursor" id="gcCur" x1="0" y1="20" x2="0" y2="${Y0}" opacity="0"/><circle id="gcDot" r="4.5" fill="#F28A2E" opacity="0"/>`;
  const trace = $('#gcTrace'), L = trace.getTotalLength(); trace.style.strokeDasharray = L; trace.style.strokeDashoffset = L;
  new IntersectionObserver(([e], ob) => { if (e.isIntersecting) { trace.style.transition = 'stroke-dashoffset 2.2s cubic-bezier(.22,.8,.2,1)'; trace.style.strokeDashoffset = 0; ob.disconnect(); } }, { threshold: .3 }).observe(svg);
  const cur = $('#gcCur'), dot = $('#gcDot'), labs = svg.querySelectorAll('.plabel');
  function at(clientX){
    const r = svg.getBoundingClientRect(), x = clamp((clientX - r.left) / r.width * 600, X0, X1), t = tOf(x), yv = Y0 - sigF(t) * HH;
    cur.setAttribute('x1', x); cur.setAttribute('x2', x); cur.setAttribute('opacity', 1); dot.setAttribute('cx', x); dot.setAttribute('cy', yv); dot.setAttribute('opacity', 1);
    let best = -1, bd = .45; P.forEach(([c], i) => { const dd = Math.abs(c - t); if (dd < bd) { bd = dd; best = i; } });
    labs.forEach((l, i) => l.classList.toggle('hot', i === best));
    let h = `<span class="pill">${T('保留时间', 'Retention time')} ${t.toFixed(2)} min</span>`;
    if (best >= 0) { const p = P[best]; h += `<span class="pill hl">${pn(best)}</span>` + (p[3] ? `<button data-k="${p[3]}">${T('查看分子结构', 'View structure')}</button>` : ''); }
    read.innerHTML = h; const b = read.querySelector('button'); if (b) b.onclick = () => jumpMol(b.dataset.k);
  }
  svg.addEventListener('pointermove', e => at(e.clientX));
  svg.addEventListener('pointerdown', e => at(e.clientX));
  svg.addEventListener('pointerleave', () => { cur.setAttribute('opacity', 0); dot.setAttribute('opacity', 0); });
  const read0 = read.innerHTML;
  langHooks.push(() => { labs.forEach((l, i) => { l.textContent = pn(i); l.classList.remove('hot'); }); $('#gcXl').textContent = T('保留时间 / min', 'Retention time / min'); read.innerHTML = read0; });
})();

/* ---------- 植物主成分 ---------- */
if ($('#plantSeg')) (function(){
  const PL = [
    { n:'薰衣草', latin:'Lavandula angustifolia', part:'花穗', c:[['芳樟醇',25,38,'linalool'],['乙酸芳樟酯',25,45]] },
    { n:'甜橙', latin:'Citrus sinensis', part:'果皮', c:[['柠檬烯',90,95,'limonene'],['月桂烯',1,4]] },
    { n:'椒样薄荷', latin:'Mentha × piperita', part:'全草', c:[['薄荷醇',30,50,'menthol'],['薄荷酮',15,30]] },
    { n:'丁香', latin:'Syzygium aromaticum', part:'花蕾', c:[['丁香酚',70,90,'eugenol'],['乙酸丁香酯',4,15],['β-石竹烯',2,10]] },
  ];
  const PL_EN = [['Lavender','flower spikes',['Linalool','Linalyl acetate']],['Sweet orange','peel',['Limonene','Myrcene']],['Peppermint','aerial parts',['Menthol','Menthone']],['Clove','flower buds',['Eugenol','Eugenyl acetate','β-Caryophyllene']]];
  const pN = i => window.EN ? PL_EN[i][0] : PL[i].n, pPart = i => window.EN ? PL_EN[i][1] : PL[i].part, pC = (i, j) => window.EN ? PL_EN[i][2][j] : PL[i].c[j][0];
  let curP = -1;
  const segEl = $('#plantSeg'), nm = $('#plantName'), ul = $('#bars');
  segEl.innerHTML = PL.map((p, i) => `<button role="tab" data-i="${i}">${pN(i)}</button>`).join('');
  ul.innerHTML = [0,1,2].map(() => `<li class="bar-row"><button></button><div class="track"><b style="left:0;width:0"></b></div><span class="v"></span></li>`).join('');
  const rows = [...ul.children];
  function show(i){
    const p = PL[i]; curP = i; segEl.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-selected', k === i));
    nm.innerHTML = T(`${p.n}精油，取自${p.part}`, `${pN(i)} oil, from the ${pPart(i)}`) + `<span class="latin">${p.latin}</span>`;
    rows.forEach((r, k) => { const c = p.c[k], b = r.querySelector('button'), bar = r.querySelector('b'), v = r.querySelector('.v');
      r.style.visibility = c ? 'visible' : 'hidden'; if (!c) { bar.style.width = 0; return; }
      b.textContent = pC(i, k); b.disabled = !c[3]; b.onclick = c[3] ? () => jumpMol(c[3]) : null; b.title = c[3] ? T('查看分子结构', 'View structure') : '';
      bar.style.left = c[1] + '%'; bar.style.width = Math.max(1.5, c[2] - c[1]) + '%'; v.textContent = `${c[1]}–${c[2]}%`; });
  }
  segEl.querySelectorAll('button').forEach(b => b.onclick = () => show(+b.dataset.i));
  new IntersectionObserver(([e], ob) => { if (e.isIntersecting) { show(0); ob.disconnect(); } }, { threshold: .3 }).observe(ul);
  segEl.querySelector('button').setAttribute('aria-selected', true);
  langHooks.push(() => { segEl.querySelectorAll('button').forEach((b, i) => b.textContent = pN(i)); if (curP >= 0) show(curP); });
})();

/* ---------- 神经网络示意 ---------- */
if ($('#netSvg')) (function(){
  const s = $('#netSvg'), insF = () => T(['分子量','LogP','极性表面积','官能团指纹','拓扑指数'], ['Mol. weight','LogP','Polar surface','Group fingerprint','Topological index']), outsF = () => T(['花香','柑橘','薄荷','辛香','木质'], ['Floral','Citrus','Minty','Spicy','Woody']), ins = insF(), outs = outsF();
  const col = (n, x, t = 40, b = 380) => Array.from({length:n}, (_, i) => [x, t + (b - t) * i / (n - 1)]);
  const L0 = col(5,150), L1 = col(7,300), L2 = col(6,420,60,360), L3 = col(5,520); const E = []; let h = '';
  const edge = (a, b, la, lb) => { E.push({la, lb, w: Math.random()}); h += `<line class="edge" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`; };
  L0.forEach((a,i) => L1.forEach((b,j) => edge(a,b,`0-${i}`,`1-${j}`))); L1.forEach((a,i) => L2.forEach((b,j) => edge(a,b,`1-${i}`,`2-${j}`))); L2.forEach((a,i) => L3.forEach((b,j) => edge(a,b,`2-${i}`,`3-${j}`)));
  L0.forEach(([x,y],i) => h += `<circle cx="${x}" cy="${y}" r="9" fill="#fff" stroke="#4F3F95" stroke-width="1.4"/><text class="in-t" x="${x-16}" y="${y+5}" text-anchor="end">${ins[i]}</text>`);
  [L1,L2].forEach(Lx => Lx.forEach(([x,y]) => h += `<circle cx="${x}" cy="${y}" r="6.5" fill="#EEEAFB" stroke="#4F3F95" stroke-width="1"/>`));
  L3.forEach(([x,y],i) => h += `<g class="out-g" data-o="${i}" tabindex="0" role="button" aria-label="${outs[i]}"><circle class="n" cx="${x}" cy="${y}" r="11" fill="#8B78D0"/><text x="${x+20}" y="${y+5}">${outs[i]}</text></g>`);
  h += '<g id="pulses"></g>'; s.innerHTML = h; const lines = s.querySelectorAll('.edge');
  function hl(o){ s.querySelectorAll('.out-g').forEach(g => g.classList.toggle('on', +g.dataset.o === o)); lines.forEach(l => l.classList.remove('hot'));
    let fr = new Set([`3-${o}`]); for (let k = 3; k > 0; k--) { const nx = new Set(); fr.forEach(nd => E.map((e, i) => ({e, i})).filter(({e}) => e.lb === nd).sort((p, q) => q.e.w - p.e.w).slice(0, 2).forEach(({e, i}) => { lines[i].classList.add('hot'); nx.add(e.la); })); fr = nx; } }
  s.querySelectorAll('.out-g').forEach(g => { const f = () => hl(+g.dataset.o); g.addEventListener('click', f); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } }); });
  hl(0);
  langHooks.push(() => { const a = insF(), o = outsF(); s.querySelectorAll('.in-t').forEach((t, i) => t.textContent = a[i]); s.querySelectorAll('.out-g').forEach((g, i) => { g.setAttribute('aria-label', o[i]); g.querySelector('text').textContent = o[i]; }); });
  if (reduce) return;
  const pg = s.querySelector('#pulses'), pulses = []; let vis = false;
  new IntersectionObserver(([e]) => vis = e.isIntersecting).observe(s);
  setInterval(() => { if (!vis || document.hidden) return; const hot = [...lines].filter(l => l.classList.contains('hot')); if (!hot.length) return;
    const l = hot[Math.random()*hot.length|0], c = document.createElementNS('http://www.w3.org/2000/svg','circle'); c.setAttribute('r', 3.2); c.setAttribute('fill', '#F28A2E'); pg.appendChild(c);
    pulses.push({c, x1:+l.getAttribute('x1'), y1:+l.getAttribute('y1'), x2:+l.getAttribute('x2'), y2:+l.getAttribute('y2'), t:0}); }, 160);
  (function anim(){ for (let i = pulses.length - 1; i >= 0; i--) { const p = pulses[i]; p.t += .022; if (p.t >= 1) { p.c.remove(); pulses.splice(i, 1); continue; } p.c.setAttribute('cx', lerp(p.x1, p.x2, p.t)); p.c.setAttribute('cy', lerp(p.y1, p.y2, p.t)); p.c.setAttribute('opacity', Math.sin(p.t*Math.PI)); } requestAnimationFrame(anim); })();
})();

/* ---------- 多尺度模拟（示例：薰衣草精油中的芳樟醇）：乳液液滴 → 环糊精包合 → 受体结合 → 结合口袋 ---------- */
if ($('#scale')) (function(){
  const sec = $('#scale'), c = $('#scaleCanvas'), ctx = c.getContext('2d'), slider = $('#tSlider'), tOut = $('#tOut');
  const lvSeg = $('#lvSeg'), lvBtns = [...lvSeg.querySelectorAll('button')], lvs = $$('.lv'), hud = $('#mdHud'), sbarText = $('#sbarText');
  const Z = 10, R = Math.random, gauss = () => (R() + R() + R() - 1.5) * 1.15;
  let W = 0, H = 0, DPR = 1, A = 1.6, F = 0, Ft = 0, lvl = 0, vis = false, Tset = +slider.value, curS = 1;
  const therm = () => Math.sqrt(Tset / .45);
  function size(){ DPR = Math.min(devicePixelRatio || 1, 2); W = c.clientWidth || 1; H = c.clientHeight || 1; c.width = W * DPR; c.height = H * DPR; A = W / H; }
  size();
  /* 画布文字：在放大很多倍的坐标系里直接用极小字号绘制会出现字距错乱，改为换算成屏幕像素后再绘制 */
  const rawFill = ctx.fillText.bind(ctx);
  ctx.fillText = (t, x, y) => { const m = ctx.getTransform(), k = Math.hypot(m.a, m.b), mm = /(\d*\.?\d+(?:e-?\d+)?)px/.exec(ctx.font);
    if (!mm || k < 1.5) return rawFill(t, x, y);
    const f = ctx.font, p = m.transformPoint(new DOMPoint(x, y)); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.font = f.replace(mm[0], (parseFloat(mm[1]) * k).toFixed(2) + 'px'); rawFill(t, p.x, p.y); ctx.restore(); };
  const secTop = () => sec.getBoundingClientRect().top + scrollY, secLen = () => sec.offsetHeight - innerHeight;
  const rawOf = k => (k + .15) / 3.3;
  const jump = k => { k = clamp(k, 0, 3); Ft = k; setLevel(k); if (reduce) { F = Ft; render(0); } };
  lvBtns.forEach((b, k) => b.addEventListener('click', () => jump(k)));
  $('#zIn').onclick = () => jump(lvl + 1);
  $('#zOut').onclick = () => jump(lvl - 1);
  function cam(s, cx, cy){ const k = s * Math.min(W, H) / 2 * DPR; ctx.setTransform(k, 0, 0, k, DPR * W / 2 - cx * k, DPR * H / 2 - cy * k); curS = s; }
  const px = n => n / (curS * Math.min(W, H) / 2);
  const hexMol = (x, y, a, s, col) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); for (let k = 0; k < 6; k++) { const q = k / 6 * 6.283; ctx.lineTo(Math.cos(q) * s, Math.sin(q) * s); } ctx.closePath(); ctx.fillStyle = col || '#F7A04B'; ctx.fill(); ctx.restore(); };

  /* 层级一：乳液液滴 */
  const L1 = (() => {
    const T = { x: .18, y: -.06, r: .16 };
    const drops = Array.from({ length: 60 }, () => ({ x: (R() * 2 - 1) * 2.4, y: (R() * 2 - 1) * 1.25, r: .016 + Math.pow(R(), 2.4) * .1, vx: 0, vy: 0 }))
      .filter(d => Math.hypot(d.x - T.x, d.y - T.y) > T.r + d.r + .05);
    const drawDrop = (d, hi) => { const g = ctx.createRadialGradient(d.x - d.r * .35, d.y - d.r * .35, d.r * .05, d.x, d.y, d.r);
      g.addColorStop(0, '#FFE3C6'); g.addColorStop(.6, hi ? '#F7A04B' : 'rgba(242,138,46,.72)'); g.addColorStop(1, hi ? '#D9661A' : 'rgba(229,118,28,.5)');
      ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, 6.283); ctx.fillStyle = g; ctx.fill(); };
    return {
      target: [T.x + T.r * .8, T.y], bg: [[36, 30, 78], [16, 12, 36]],
      step(){ const k = .00035 * therm();
        drops.forEach(d => { const m = .05 / d.r; d.vx = d.vx * .94 + gauss() * k * m; d.vy = d.vy * .94 + gauss() * k * m; d.x += d.vx; d.y += d.vy;
          if (d.x > 2.6) d.x -= 5.2; if (d.x < -2.6) d.x += 5.2; if (d.y > 1.4) d.y -= 2.8; if (d.y < -1.4) d.y += 2.8; }); },
      draw(t){ drops.forEach(d => drawDrop(d, false)); drawDrop(T, true);
        ctx.beginPath(); ctx.arc(T.x, T.y, T.r + px(9) + Math.sin(t * .003) * px(3), 0, 6.283); ctx.strokeStyle = 'rgba(197,185,240,.85)'; ctx.lineWidth = px(1.6); ctx.stroke(); }
    };
  })();

  /* 层级二：油水界面、环糊精与蛋白 */
  const L2 = (() => {
    const oil = { x: -2.25, y: 0, r: 1.85 }, P = { x: .66, y: .1, r: .2 };
    const blob = Array.from({ length: 36 }, (_, i) => { const a = i / 36 * 6.283; return [Math.cos(a), Math.sin(a), .82 + R() * .3]; });
    const inside = Array.from({ length: 160 }, () => { const a = R() * 6.283, rr = Math.sqrt(R()) * oil.r * .97; return { x: oil.x + Math.cos(a) * rr, y: oil.y + Math.sin(a) * rr, a: R() * 6.283 }; }).filter(m => m.x > -2.6);
    const outside = (x, y, pad = .03) => Math.hypot(x - oil.x, y - oil.y) > oil.r + pad && Math.hypot(x - P.x, y - P.y) > P.r + pad;
    const spawnFree = () => { let x, y; do { x = -.35 + R() * 2.2; y = (R() * 2 - 1) * .95; } while (!outside(x, y, .06)); return { x, y, a: R() * 6.283, vx: 0, vy: 0 }; };
    const free = Array.from({ length: 18 }, spawnFree);
    const cds = Array.from({ length: 7 }, (_, i) => Object.assign(spawnFree(), { guest: i % 2 === 0 })).filter(m => Math.hypot(m.x - P.x, m.y - P.y) > .4);
    const water = Array.from({ length: 220 }, () => ({ x: -.5 + R() * 2.8, y: (R() * 2 - 1) * 1.15 }));
    function move(m, k, pad){ m.vx = m.vx * .93 + gauss() * k; m.vy = m.vy * .93 + gauss() * k; const nx = m.x + m.vx, ny = m.y + m.vy;
      if (outside(nx, ny, pad) && nx < 2.4 && Math.abs(ny) < 1.1) { m.x = nx; m.y = ny; } else { m.vx *= -1; m.vy *= -1; } }
    return {
      target: [P.x, P.y], bg: [[30, 24, 70], [14, 11, 34]],
      step(){ const k = .0005 * therm(); free.forEach(m => { move(m, k, .03); m.a += .02; }); cds.forEach(m => { move(m, k * .5, .1); m.a += .004; }); inside.forEach(m => m.a += .03);
        water.forEach(w => { w.x += gauss() * .0018 * therm(); w.y += gauss() * .0018 * therm(); }); },
      draw(t){
        ctx.fillStyle = 'rgba(170,200,255,.2)'; water.forEach(w => { if (!outside(w.x, w.y, 0)) return; ctx.beginPath(); ctx.arc(w.x, w.y, px(1.5), 0, 6.283); ctx.fill(); });
        const g = ctx.createRadialGradient(oil.x + .9, oil.y - .4, .2, oil.x, oil.y, oil.r); g.addColorStop(0, '#FFC88F'); g.addColorStop(.85, '#F28A2E'); g.addColorStop(1, '#D9661A');
        ctx.beginPath(); ctx.arc(oil.x, oil.y, oil.r, 0, 6.283); ctx.fillStyle = g; ctx.fill();
        inside.forEach(m => { ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(m.a); ctx.fillStyle = 'rgba(150,60,10,.3)'; ctx.fillRect(-.022, -.006, .044, .012); ctx.restore(); });
        ctx.fillStyle = '#C5B9F0'; for (let k = 0; k < 80; k++) { const a = -.9 + k / 79 * 1.8; ctx.beginPath(); ctx.arc(oil.x + Math.cos(a) * (oil.r + .012), oil.y + Math.sin(a) * (oil.r + .012), .013, 0, 6.283); ctx.fill(); }
        free.forEach(m => linIcon(m.x, m.y, m.a, .16));
        cds.forEach(m => { ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(m.a); ctx.beginPath(); ctx.ellipse(0, 0, .085, .055, 0, 0, 6.283); ctx.strokeStyle = 'rgba(197,185,240,.5)'; ctx.lineWidth = .02; ctx.stroke();
          ctx.fillStyle = '#B3A4EA'; for (let k = 0; k < 7; k++) { const q = k / 7 * 6.283; ctx.beginPath(); ctx.arc(Math.cos(q) * .085, Math.sin(q) * .055, .021, 0, 6.283); ctx.fill(); }
          if (m.guest) linIcon(0, 0, t * .002, .13); ctx.restore(); });
        const pts = blob.map(([cx0, sy, rr], i) => { const w = rr + Math.sin(t * .002 + i * 1.7) * .025; return [P.x + cx0 * P.r * w, P.y + sy * P.r * w]; });
        ctx.beginPath(); pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; i ? ctx.quadraticCurveTo(p[0], p[1], mx, my) : ctx.moveTo(mx, my); });
        ctx.closePath(); const pg = ctx.createRadialGradient(P.x - .06, P.y - .07, .02, P.x, P.y, P.r * 1.15); pg.addColorStop(0, '#E3DBFF'); pg.addColorStop(1, '#6A57BD'); ctx.fillStyle = pg; ctx.fill();
        ctx.beginPath(); ctx.arc(P.x, P.y, P.r * 1.12 + px(10) + Math.sin(t * .003) * px(3), 0, 6.283); ctx.strokeStyle = 'rgba(255,194,138,.85)'; ctx.lineWidth = px(1.6); ctx.stroke();
      }
    };
  })();

  /* 层级三：蛋白质与配体 */
  const L3 = (() => {
    const pocket = { x: .32, y: -.03, r: .15 };
    const blocked = (x, y) => Math.hypot(x - pocket.x, y - pocket.y) < pocket.r || (x > pocket.x && Math.abs(y - pocket.y) < .11);
    const beads = []; let p = [-.1, 0], dir = R() * 6.283, fails = 0, guard = 0;
    while (beads.length < 200 && guard++ < 40000) {
      dir += gauss() * .55; const np = [p[0] + Math.cos(dir) * .06, p[1] + Math.sin(dir) * .06];
      const bad = Math.hypot(np[0], np[1] * 1.08) > .62 || blocked(np[0], np[1]) || beads.some((b, i) => i < beads.length - 2 && Math.hypot(b[0] - np[0], b[1] - np[1]) < .052);
      if (bad) { dir += 1 + R(); if (++fails > 60 && beads.length) { p = beads[R() * beads.length | 0]; fails = 0; } continue; }
      beads.push(np); p = np; fails = 0;
    }
    const helices = []; { let run = [beads[0]]; for (let i = 1; i < beads.length; i++) { if (Math.hypot(beads[i][0] - beads[i-1][0], beads[i][1] - beads[i-1][1]) < .07) { run.push(beads[i]); if (run.length === 9) { if (helices.length < 6 && i % 3 === 0) helices.push(run); run = [beads[i]]; } } else run = [beads[i]]; } }
    const water = Array.from({ length: 170 }, () => ({ x: (R() * 2 - 1) * 2.2, y: (R() * 2 - 1) * 1.15 })).filter(w => Math.hypot(w.x, w.y) > .66);
    /* 分子对接动画：依次尝试若干候选构象并打分，最后保留最优构象。一个循环约 18 秒 */
    const CYC = 18000, BEST = { x: pocket.x, y: pocket.y, a: .35, sc: -6.8 };
    let poses = [], cycle = -1;
    function makePoses(){ const out = [];
      for (let i = 0; i < 4; i++) { const q = -1.2 + R() * 2.4 + (R() < .5 ? 0 : Math.PI), r = .7 + R() * .14; out.push({ x: Math.cos(q) * r, y: Math.sin(q) * r * .95, a: R() * 6.283, sc: -(2.9 + R() * 1.6) }); }
      for (let i = 0; i < 3; i++) { const q = R() * 6.283, r = .05 + R() * .08; out.push({ x: pocket.x + Math.cos(q) * r, y: pocket.y + Math.sin(q) * r, a: R() * 6.283, sc: -(5 + R() * 1.3) }); }
      return out.sort(() => R() - .5); }
    return {
      target: [pocket.x, pocket.y], bg: [[26, 22, 62], [12, 10, 30]],
      step(){ const th = therm(); water.forEach(w => { w.x += gauss() * .0012 * th; w.y += gauss() * .0012 * th; }); },
      draw(t){
        ctx.fillStyle = 'rgba(170,200,255,.22)'; water.forEach(w => { ctx.beginPath(); ctx.arc(w.x, w.y, px(1.6), 0, 6.283); ctx.fill(); });
        const n = beads.length;
        beads.forEach((b, i) => { const g = ctx.createRadialGradient(b[0] - .014, b[1] - .014, .004, b[0], b[1], .045);
          const h = 252 + 28 * i / n; g.addColorStop(0, `hsl(${h},70%,86%)`); g.addColorStop(1, `hsl(${h},45%,52%)`);
          ctx.beginPath(); ctx.arc(b[0], b[1], .045, 0, 6.283); ctx.fillStyle = g; ctx.fill(); });
        helices.forEach(seg => { if (seg.length < 3) return; ctx.beginPath();
          seg.forEach((b, i) => { const nb = seg[Math.min(i + 1, seg.length - 1)], pb = seg[Math.max(i - 1, 0)], tx = nb[0] - pb[0], ty = nb[1] - pb[1], L = Math.hypot(tx, ty) || 1, o = Math.sin(i * 1.9) * .028;
            const x = b[0] - ty / L * o, y = b[1] + tx / L * o; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
          ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,236,214,.92)'; ctx.lineWidth = .042; ctx.stroke(); ctx.strokeStyle = 'rgba(242,138,46,.7)'; ctx.lineWidth = .016; ctx.stroke(); });
        const c = Math.floor(t / CYC), u = t % CYC; if (c !== cycle) { cycle = c; poses = makePoses(); }
        const T0 = 1500, DT = 1400, TF = T0 + poses.length * DT, done = u > TF;
        ctx.beginPath(); ctx.arc(pocket.x, pocket.y, pocket.r * .8, 0, 6.283); ctx.setLineDash([px(4), px(5)]); ctx.strokeStyle = done ? 'rgba(255,194,138,.85)' : 'rgba(255,194,138,.4)'; ctx.lineWidth = px(1.4); ctx.stroke(); ctx.setLineDash([]);
        /* 候选构象 */
        let best = null; const fade = 1 - smooth(TF, TF + 1200, u);
        poses.forEach((p, i) => { const ts = T0 + i * DT; if (u < ts) return; if (!best || p.sc < best.sc) best = p;
          const fresh = 1 - smooth(ts + 500, ts + DT, u), al = (.28 + .62 * fresh) * fade * smooth(ts, ts + 350, u); if (al < .01) return;
          ctx.globalAlpha *= al; linIcon(p.x, p.y, p.a, .2, false); ctx.globalAlpha /= al;
          ctx.font = `600 ${px(12)}px "Noto Sans SC",sans-serif`; ctx.textAlign = 'center'; ctx.fillStyle = `rgba(255,226,196,${al})`; ctx.fillText(p.sc.toFixed(1), p.x, p.y - .1); });
        if (best && !done) { ctx.beginPath(); ctx.arc(best.x, best.y, .11, 0, 6.283); ctx.setLineDash([px(3), px(4)]); ctx.strokeStyle = 'rgba(255,194,138,.8)'; ctx.lineWidth = px(1.4); ctx.stroke(); ctx.setLineDash([]); }
        /* 最优构象 */
        const fa = smooth(TF, TF + 1400, u);
        if (fa > .01) { const near = beads.map(b => [Math.hypot(b[0] - BEST.x, b[1] - BEST.y), b]).sort((a, b) => a[0] - b[0]).slice(0, 3);
          ctx.globalAlpha *= fa;
          ctx.setLineDash([px(3), px(4)]); ctx.strokeStyle = 'rgba(160,230,255,.8)'; ctx.lineWidth = px(1.2); near.forEach(([, b]) => { ctx.beginPath(); ctx.moveTo(BEST.x, BEST.y); ctx.lineTo(b[0], b[1]); ctx.stroke(); }); ctx.setLineDash([]);
          const gl = ctx.createRadialGradient(BEST.x, BEST.y, 0, BEST.x, BEST.y, .14); gl.addColorStop(0, 'rgba(242,138,46,.5)'); gl.addColorStop(1, 'rgba(242,138,46,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(BEST.x, BEST.y, .14, 0, 6.283); ctx.fill();
          linIcon(BEST.x, BEST.y, BEST.a, .2, true);
          ctx.font = `700 ${px(13)}px "Noto Sans SC",sans-serif`; ctx.textAlign = 'center'; ctx.fillStyle = '#FFC890'; ctx.fillText(`${T('最优构象', 'Best pose')}  ${BEST.sc.toFixed(1)} kcal/mol`, BEST.x, BEST.y - .2);
          ctx.globalAlpha /= fa; }
        /* 进度说明 */
        const shown = poses.filter((p, i) => u >= T0 + i * DT).length;
        ctx.font = `600 ${px(13)}px "Noto Sans SC",sans-serif`; ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(214,206,250,.85)';
        ctx.fillText(done ? T('对接完成：保留打分最低的构象', 'Docking finished: best-scoring pose kept') : T(`分子对接：已评估 ${shown} / ${poses.length} 个候选构象`, `Docking: ${shown} of ${poses.length} candidate poses scored`), -A + px(22), -1 + px(34));
        ctx.font = `${px(11.5)}px "Noto Sans SC",sans-serif`; ctx.fillStyle = 'rgba(214,206,250,.55)'; ctx.fillText(T('数字为对接打分（kcal/mol），越低表示结合越有利', 'Numbers are docking scores (kcal/mol); lower is more favourable'), -A + px(22), -1 + px(54));
      }
    };
  })();

  /* 芳樟醇二维骨架（来自分子结构卡片的数据），局部坐标：质心为原点，羟基 O 指向 -x */
  const LIN = (() => { const m = MOLS.linalool, sc = .07, O = 10;
    const cx = m.atoms.reduce((s, a) => s + a[0], 0) / m.atoms.length, cy = m.atoms.reduce((s, a) => s + a[1], 0) / m.atoms.length;
    const raw = m.atoms.map(([x, y]) => [(x - cx) * sc, (y - cy) * sc]), q = Math.PI - Math.atan2(raw[O][1], raw[O][0]), c = Math.cos(q), s = Math.sin(q);
    const at = raw.map(([x, y]) => [x * c - y * s, x * s + y * c]);
    return { at, bonds: m.bonds, O, oL: Math.hypot(at[O][0], at[O][1]) }; })();
  /* 小尺度示意用的芳樟醇图标（层级二、三） */
  const linIcon = (x, y, a, k, glow) => { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(k, k);
    ctx.lineCap = 'round'; ctx.strokeStyle = '#FFE3C6'; ctx.lineWidth = .03;
    LIN.bonds.forEach(([i, j]) => { ctx.beginPath(); ctx.moveTo(...LIN.at[i]); ctx.lineTo(...LIN.at[j]); ctx.stroke(); });
    LIN.at.forEach(([px_, py_], i) => { ctx.beginPath(); ctx.arc(px_, py_, i === LIN.O ? .055 : .042, 0, 6.283); ctx.fillStyle = i === LIN.O ? '#FF6B6B' : (glow ? '#FFB366' : '#F7A04B'); ctx.fill(); });
    ctx.restore(); };

  /* 层级四：结合口袋中的芳樟醇（实时 Langevin 动力学，二维简化模型） */
  const L4 = (() => {
    const ANG = 17.6;                                   /* 1 个画面单位约等于 17.6 Å（C–C 键长 1.54 Å） */
    const C0 = [0, 0], PROT = { x: -.25, y: 0, r: 1.02 }, MOUTH = .19;
    const RES = [
      { n: 'Ser', a: 180, kind: 'ser' }, { n: 'Phe', a: 128, kind: 'ring' }, { n: 'Leu', a: 82, kind: 'leu' },
      { n: 'Tyr', a: 232, kind: 'tyr' }, { n: 'Val', a: 278, kind: 'val' }, { n: 'Asn', a: 45, kind: 'asn' }
    ].map(r => { const q = r.a * Math.PI / 180, ux = Math.cos(q), uy = Math.sin(q);
      return Object.assign(r, { ca: [C0[0] + ux * .5, C0[1] + uy * .5], tip: [C0[0] + ux * .31, C0[1] + uy * .31], ux, uy }); });
    const SER = RES[0].tip, d0 = .16;                    /* 理想氢键 O···O 距离约 2.8 Å */
    const B = [SER[0] + d0 + LIN.oL, SER[1]];            /* 结合构象下配体质心 */
    const P = { Eb: 5, Ehb: 3, bar: 1, D: .0004 };
    const L = { s: 0, y: 0, th: 0 }, V = { s: 0, y: 0, th: 0 }; let ps = 0, hist = [], bound = true;
    const wat = Array.from({ length: 46 }, () => { let x, y; do { x = (R() * 2 - 1) * 2.2; y = (R() * 2 - 1) * 1.2; } while (Math.hypot(x - PROT.x, y - PROT.y) < PROT.r + .04 && !(x > .1 && Math.abs(y) < MOUTH * .7)); return { x, y, a: R() * 6.283 }; });
    function geo(s, y, th){ const cx = B[0] + s, cy = B[1] + y, ox = cx - LIN.oL * Math.cos(th), oy = cy - LIN.oL * Math.sin(th); return { cx, cy, d: Math.hypot(ox - SER[0], oy - SER[1]) }; }
    function U(s, y, th){ const { d } = geo(s, y, th);
      const vdw = P.Eb * Math.exp(-((s / .08) ** 2)), hb = P.Ehb * Math.exp(-(((d - d0) / .05) ** 2));
      let u = -vdw - hb + P.bar * Math.exp(-(((s - .3) / .07) ** 2));
      if (d < .14) u += 3000 * (.14 - d) ** 2; if (s < -.03) u += 3000 * (s + .03) ** 2; if (s > .55) u += 2 * (s - .55);
      u += .5 * (s < .95 ? 300 : 20) * y * y + .5 * (s < .35 ? 6 : s < .95 ? 2 : .3) * th * th;
      return { u, vdw, hb, d }; }
    const kT = () => .001987 * (Tset / .45 * 310);
    const lim = (v, m) => Math.max(-m, Math.min(m, v));
    const gn = () => (R() + R() + R() + R() + R() + R() - 3) * Math.SQRT2;   /* 标准正态近似 */
    function integrate(){ const h = 1e-4, u0 = U(L.s, L.y, L.th).u, D = P.D, Dt = D * 40, k = kT();
      const fs = -(U(L.s + h, L.y, L.th).u - u0) / h, fy = -(U(L.s, L.y + h, L.th).u - u0) / h, ft = -(U(L.s, L.y, L.th + h).u - u0) / h;
      L.s += lim(D * fs, .02) + Math.sqrt(2 * D * k) * gn(); L.y += lim(D * fy, .02) + Math.sqrt(2 * D * k) * gn(); L.th += lim(Dt * ft, .2) + Math.sqrt(2 * Dt * k) * gn();
      if (L.s > 1.55) { L.s = 1.45; L.y = (R() - .5) * .5; L.th = (R() - .5) * 3; }
      ps += .02; }
    function reset(){ L.s = L.y = L.th = V.s = V.y = V.th = 0; ps = 0; hist = []; }
    $('#mdReset').addEventListener('click', reset);
    const chart = $('#hbChart'), cx2 = chart.getContext('2d');
    function drawChart(){ const w = chart.width, h = chart.height; cx2.clearRect(0, 0, w, h);
      const yOf = v => h - 4 - (Math.min(v, 12) - 2) / 10 * (h - 8);
      cx2.strokeStyle = 'rgba(160,230,255,.35)'; cx2.setLineDash([3, 3]); cx2.beginPath(); cx2.moveTo(0, yOf(3.5)); cx2.lineTo(w, yOf(3.5)); cx2.stroke(); cx2.setLineDash([]);
      cx2.fillStyle = 'rgba(160,230,255,.6)'; cx2.font = '10px sans-serif'; cx2.fillText('3.5 Å', 2, yOf(3.5) - 3);
      cx2.strokeStyle = '#FFB366'; cx2.lineWidth = 1.5; cx2.beginPath(); hist.forEach((v, i) => { const x = i / 199 * w; i ? cx2.lineTo(x, yOf(v)) : cx2.moveTo(x, yOf(v)); }); cx2.stroke(); }
    function atom(x, y, r, c1, c2){ const g = ctx.createRadialGradient(x - r * .35, y - r * .35, r * .1, x, y, r); g.addColorStop(0, c1); g.addColorStop(1, c2); ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fillStyle = g; ctx.fill(); }
    const C_ = ['#EEEAFF', '#9C8FD6'], O_ = ['#FFC2C2', '#E04848'], N_ = ['#C8DAFF', '#4F7BE0'];
    function stick(a, b, w){ ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineWidth = w; ctx.stroke(); }
    function residue(r, t){ const j = Math.sqrt(Tset / .45) * .004, jx = Math.sin(t * .0007 + r.a) * j, jy = Math.cos(t * .0009 + r.a) * j;
      const tip = [r.tip[0] + jx, r.tip[1] + jy], mid = [(r.ca[0] + tip[0]) / 2 - r.uy * .03, (r.ca[1] + tip[1]) / 2 + r.ux * .03];
      ctx.strokeStyle = 'rgba(214,206,250,.85)'; ctx.lineCap = 'round'; stick(r.ca, mid, .016); stick(mid, tip, .016);
      atom(r.ca[0], r.ca[1], .026, ...C_); atom(mid[0], mid[1], .022, ...C_);
      if (r.kind === 'ring' || r.kind === 'tyr') { const R0 = .055, cxr = tip[0] - r.ux * .02, cyr = tip[1] - r.uy * .02; ctx.beginPath();
        for (let k = 0; k <= 6; k++) { const q = k / 6 * 6.283 + r.a; ctx.lineTo(cxr + Math.cos(q) * R0, cyr + Math.sin(q) * R0); } ctx.lineWidth = .012; ctx.stroke();
        for (let k = 0; k < 6; k++) { const q = k / 6 * 6.283 + r.a; atom(cxr + Math.cos(q) * R0, cyr + Math.sin(q) * R0, .016, ...C_); }
        if (r.kind === 'tyr') { const ox = cxr - r.ux * .1, oy = cyr - r.uy * .1; stick([cxr - r.ux * R0, cyr - r.uy * R0], [ox, oy], .012); atom(ox, oy, .022, ...O_); } }
      else if (r.kind === 'ser') atom(tip[0], tip[1], .026, ...O_);
      else if (r.kind === 'asn') { atom(tip[0], tip[1], .022, ...C_); const o = [tip[0] - r.uy * .06, tip[1] + r.ux * .06], n = [tip[0] + r.uy * .06, tip[1] - r.ux * .06]; stick(tip, o, .012); stick(tip, n, .012); atom(o[0], o[1], .022, ...O_); atom(n[0], n[1], .022, ...N_); }
      else { atom(tip[0], tip[1], .022, ...C_); const b1 = [tip[0] - r.uy * .055 - r.ux * .03, tip[1] + r.ux * .055 - r.uy * .03], b2 = [tip[0] + r.uy * .055 - r.ux * .03, tip[1] - r.ux * .055 - r.uy * .03];
        stick(tip, b1, .012); stick(tip, b2, .012); atom(b1[0], b1[1], .019, ...C_); atom(b2[0], b2[1], .019, ...C_); }
      ctx.font = `600 ${px(12)}px "Noto Sans SC",sans-serif`; ctx.fillStyle = 'rgba(214,206,250,.75)'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(r.n, r.ca[0] + r.ux * .11, r.ca[1] + r.uy * .11); }
    return {
      target: [0, 0], bg: [[18, 14, 40], [9, 7, 22]],
      warm(n){ for (let k = 0; k < n; k++) integrate(); },
      step(){ integrate();
        const jump = Math.abs(V.s - L.s) > .5; V.s = jump ? L.s : V.s + (L.s - V.s) * .06; V.y = jump ? L.y : V.y + (L.y - V.y) * .06; V.th = jump ? L.th : V.th + (L.th - V.th) * .06;
        wat.forEach(w => { const th = Math.sqrt(Tset / .45); const nx = w.x + gauss() * .0009 * th, ny = w.y + gauss() * .0009 * th;
          if (Math.hypot(nx - PROT.x, ny - PROT.y) > PROT.r + .03 || (nx > .1 && Math.abs(ny) < MOUTH * .7)) { w.x = nx; w.y = ny; } w.a += gauss() * .015; });
        const st = U(L.s, L.y, L.th), dA = st.d * ANG; if ((ps * 50 | 0) % 3 === 0) { hist.push(dA); if (hist.length > 200) hist.shift(); }
        bound = L.s < .2;
        $('#hudTime').textContent = ps.toFixed(1); $('#hudD').textContent = dA > 9.9 ? '> 10' : dA.toFixed(1); $('#hudE').textContent = (-(st.vdw + st.hb)).toFixed(1);
        $('#hudSt').textContent = L.s < .2 ? (dA < 3.5 ? T('结合（氢键存在）', 'bound, H-bond formed') : T('结合（氢键断开）', 'bound, H-bond broken')) : L.s < .6 ? T('正在离开口袋', 'leaving the pocket') : T('游离在水中', 'free in water');
        drawChart(); },
      draw(t){
        /* 蛋白表面（带口袋和入口通道） */
        const pg = ctx.createRadialGradient(PROT.x - .3, PROT.y - .4, .1, PROT.x, PROT.y, PROT.r); pg.addColorStop(0, 'rgba(120,100,200,.55)'); pg.addColorStop(1, 'rgba(70,56,140,.5)');
        ctx.beginPath(); ctx.arc(PROT.x, PROT.y, PROT.r, 0, 6.283); ctx.fillStyle = pg; ctx.fill();
        ctx.fillStyle = '#120E28'; ctx.beginPath(); ctx.arc(C0[0], C0[1], .4, 0, 6.283); ctx.fill(); ctx.fillRect(0, -MOUTH, 1.2, MOUTH * 2);
        ctx.strokeStyle = 'rgba(197,185,240,.35)'; ctx.lineWidth = px(1.2); ctx.setLineDash([px(4), px(5)]); ctx.beginPath(); ctx.arc(C0[0], C0[1], .4, .5, 6.283 - .5); ctx.stroke(); ctx.setLineDash([]);
        ctx.font = `${px(12)}px "Noto Sans SC",sans-serif`; ctx.fillStyle = 'rgba(214,206,250,.55)'; ctx.textAlign = 'left'; ctx.fillText(T('受体蛋白', 'Receptor'), PROT.x - .55, PROT.y - .78); ctx.fillText(T('结合口袋', 'Binding pocket'), C0[0] - .2, C0[1] - .45);
        /* 水分子 */
        wat.forEach(w => { const hx = Math.cos(w.a) * .028, hy = Math.sin(w.a) * .028, h2x = Math.cos(w.a + 1.82) * .028, h2y = Math.sin(w.a + 1.82) * .028;
          ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.arc(w.x + hx, w.y + hy, .011, 0, 6.283); ctx.arc(w.x + h2x, w.y + h2y, .011, 0, 6.283); ctx.fill();
          ctx.fillStyle = 'rgba(255,120,120,.7)'; ctx.beginPath(); ctx.arc(w.x, w.y, .017, 0, 6.283); ctx.fill(); });
        RES.forEach(r => residue(r, t));
        /* 芳樟醇 */
        const g = geo(V.s, V.y, V.th), c = Math.cos(V.th), s = Math.sin(V.th), jit = Math.sqrt(Tset / .45) * .005;
        const pts = LIN.at.map(([x, y], i) => [g.cx + x * c - y * s + Math.sin(t * .0016 + i * 2.1) * jit, g.cy + x * s + y * c + Math.cos(t * .0019 + i * 1.7) * jit]);
        if (bound) { const gl = ctx.createRadialGradient(g.cx, g.cy, 0, g.cx, g.cy, .3); gl.addColorStop(0, 'rgba(242,138,46,.28)'); gl.addColorStop(1, 'rgba(242,138,46,0)'); ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(g.cx, g.cy, .3, 0, 6.283); ctx.fill(); }
        ctx.strokeStyle = '#FFE3C6'; ctx.lineCap = 'round';
        LIN.bonds.forEach(([i, j, o]) => { const a = pts[i], b = pts[j]; stick(a, b, .014);
          if (o === 2) { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = -dy / l * .022, ny = dx / l * .022; stick([a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], .008); } });
        pts.forEach((p, i) => atom(p[0], p[1], i === LIN.O ? .03 : .026, ...(i === LIN.O ? O_ : ['#FFE0BF', '#E5761C'])));
        const O = pts[LIN.O], dl = Math.hypot(SER[0] - O[0], SER[1] - O[1]) || 1, hx = O[0] + (SER[0] - O[0]) / dl * .045, hy = O[1] + (SER[1] - O[1]) / dl * .045; atom(hx, hy, .014, '#FFFFFF', '#C9C2E8');
        /* 氢键 */
        const dA = g.d * ANG;
        if (dA < 4.5) { ctx.strokeStyle = dA < 3.5 ? 'rgba(140,230,255,.95)' : 'rgba(140,230,255,.4)'; ctx.lineWidth = px(2); ctx.setLineDash([px(4), px(4)]);
          ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(SER[0], SER[1]); ctx.stroke(); ctx.setLineDash([]);
          ctx.font = `600 ${px(13)}px "Noto Sans SC",sans-serif`; ctx.fillStyle = 'rgba(160,236,255,.95)'; ctx.textAlign = 'center';
          ctx.fillText(`${T('氢键', 'H-bond')} ${dA.toFixed(1)} Å`, (O[0] + SER[0]) / 2, (O[1] + SER[1]) / 2 - .09); }
        ctx.font = `600 ${px(13)}px "Noto Sans SC",sans-serif`; ctx.fillStyle = '#FFC890'; ctx.textAlign = 'center'; ctx.fillText(T('芳樟醇', 'Linalool'), g.cx, g.cy + .2);
      }
    };
  })();

  const LV = [L1, L2, L3, L4], WID = [200e-6, 600e-9, 25e-9, 6e-9];
  const fmtLen = m => { const v = m >= 1e-6 ? [m * 1e6, 'μm'] : [m * 1e9, 'nm']; const n = v[0] >= 10 ? Math.round(v[0]) : Math.round(v[0] * 10) / 10; return `${T('约', '≈')} ${n} ${v[1]}`; };
  function render(t){
    const k = Math.min(2, Math.floor(F)), e = F - k, a = LV[k], b = LV[k + 1];
    const aA = 1 - smooth(.5, .9, e), aB = smooth(.38, .8, e);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    const mix = (i) => a.bg[i].map((v, j) => Math.round(lerp(v, b.bg[i][j], aB)));
    const g = ctx.createLinearGradient(0, 0, 0, c.height); g.addColorStop(0, `rgb(${mix(0)})`); g.addColorStop(1, `rgb(${mix(1)})`); ctx.fillStyle = g; ctx.fillRect(0, 0, c.width, c.height);
    const sA = Math.pow(Z, e), T = a.target, fac = (1 - Math.pow(Z, -e)) / (1 - 1 / Z), cA = [T[0] * fac, T[1] * fac];
    if (aA > .001) { if (!reduce) a.step(); ctx.globalAlpha = aA; cam(sA, cA[0], cA[1]); a.draw(t); }
    if (aB > .001) { if (!reduce) b.step(); const sB = Math.pow(Z, e - 1), ox = (T[0] - cA[0]) * sA, oy = (T[1] - cA[1]) * sA; ctx.globalAlpha = aB; cam(sB, -ox / sB, -oy / sB); b.draw(t); }
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    const v = ctx.createRadialGradient(c.width / 2, c.height / 2, Math.min(c.width, c.height) * .35, c.width / 2, c.height / 2, Math.max(c.width, c.height) * .75);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(5,3,15,.55)'); ctx.fillStyle = v; ctx.fillRect(0, 0, c.width, c.height);
    const w = Math.exp(lerp(Math.log(WID[k]), Math.log(WID[k + 1]), e)); sbarText.textContent = fmtLen(w * 80 / W);
    hud.classList.toggle('on', F > 2.6);
  }
  function setLevel(n){ if (n === lvl) return; lvl = n; lvs.forEach((el, i) => el.classList.toggle('on', i === n)); lvBtns.forEach((b, i) => b.setAttribute('aria-selected', i === n)); placeThumb(lvSeg); }
  function upd(){ const p = clamp((scrollY - secTop()) / secLen(), 0, 1), raw = clamp(p * 3.3 - .15, 0, 3), kk = Math.min(2, Math.floor(raw));
    Ft = kk + smooth(.15, .85, raw - kk); setLevel(Math.round(Ft)); if (reduce) { F = Ft; render(0); } }
  function loop(t){ if (!vis) return; F += (Ft - F) * .06; if (Math.abs(Ft - F) < .0005) F = Ft; render(t); requestAnimationFrame(loop); }
  addEventListener('resize', () => { size(); placeThumb(lvSeg); if (!vis || reduce) render(0); });
  slider.addEventListener('input', () => { Tset = +slider.value; const K = Math.round(Tset / .45 * 31) * 10; tOut.textContent = K + ' K' + (Math.abs(K - 310) < 6 ? T('（体温）', ' (body)') : ''); });
  $$('.chip-btn[data-t]').forEach(b => b.addEventListener('click', () => { slider.value = b.dataset.t; slider.dispatchEvent(new Event('input')); }));
  langHooks.push(() => slider.dispatchEvent(new Event('input')));
  langHooks.push(() => { sbarText.textContent = sbarText.textContent.replace(/^(约|≈) /, T('约 ', '≈ ')); });
  new IntersectionObserver(([e]) => { const was = vis; vis = e.isIntersecting && !reduce; if (vis && !was) requestAnimationFrame(loop); }, { threshold: .01 }).observe(c);
  if (reduce) L4.warm(1500);
  placeThumb(lvSeg); F = Ft; render(0);
})();


/* ---------- 数据栏目 ---------- */
if (LAB.news.length && $('#newsList')) onLang(() => $('#newsList').innerHTML = [...LAB.news].sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, +($('#newsList').dataset.limit || 50))
  .map(n => `<li class="rise in"><time>${esc(/^\d{4}$/.test(n.date) ? n.date + T(' 年', '') : n.date)}</time><div><div class="t">${n.link ? `<a href="${esc(n.link)}" target="_blank" rel="noopener">${esc(tr(n, 'title'))}</a>` : esc(tr(n, 'title'))}</div>${n.text ? `<p>${esc(tr(n, 'text'))}</p>` : ''}</div></li>`).join(''));
/* ---------- 插画封面：新闻与研究亮点（没有照片时使用；新闻条目填 img 字段即可换成真实照片） ---------- */
let artUid = 0;
function art(kind, seedStr){
  const id = 'ar' + (++artUid); let sd = 0; for (const ch of String(seedStr || kind)) sd = (sd * 31 + ch.charCodeAt(0)) % 2147483647; sd = sd || 7;
  const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, f = v => v.toFixed(1);
  const W = 600, H = 380; let bg, body = '';
  const glow = (cx, cy, r, c, o) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id}g${c})" opacity="${o}"/>`;
  const grad = (n, c) => `<radialGradient id="${id}g${n}"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
  let defs = grad(1, '#FFD9A8') + grad(2, '#C9BEF2') + grad(3, '#F6AE4E') + grad(4, '#FFFFFF');
  if (kind === 'lavender' || kind === 'molecule') {
    bg = ['#F6F1FF', '#E5DCFA'];
    body += glow(520, 330, 260, 1, .55) + glow(80, 40, 220, 4, .7);
    if (kind === 'lavender') {
      for (let k = 0; k < 9; k++) {
        const x0 = 70 + k * 58 + R() * 30, top = 60 + R() * 90, bend = (R() - .5) * 60, x1 = x0 + bend;
        body += `<path d="M${f(x0)} ${H + 10} Q${f(x0 + bend * .3)} ${f((H + top) / 2)} ${f(x1)} ${f(top)}" stroke="#7E9F86" stroke-width="2.2" fill="none" opacity=".7"/>`;
        for (let i = 0; i < 16; i++) { const t = i / 15, y = top + t * 120, x = x1 + (x0 - x1) * t * .25 + (i % 2 ? 7 : -7), rr = 7.5 - t * 2.5;
          const c = ['#6A57B6', '#8D7BD5', '#54439C', '#B9A8EC'][(i + k) % 4];
          body += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rr * .72)}" ry="${f(rr)}" transform="rotate(${i % 2 ? 24 : -24} ${f(x)} ${f(y)})" fill="${c}" opacity="${f(.75 + R() * .25)}"/>`; }
      }
      for (let i = 0; i < 26; i++) body += `<circle cx="${f(R() * W)}" cy="${f(R() * H * .6)}" r="${f(1.5 + R() * 3)}" fill="${R() < .5 ? '#F6AE4E' : '#8D7BD5'}" opacity="${f(.25 + R() * .4)}"/>`;
    } else {
      const hex = (cx, cy, r) => Array.from({ length: 6 }, (_, i) => { const a = Math.PI / 6 + i * Math.PI / 3; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
      for (let gx = 0; gx < 9; gx++) for (let gy = 0; gy < 6; gy++) { const p = hex(gx * 78 + (gy % 2) * 39, gy * 68, 40); body += `<path d="M${p.map(q => q.map(f).join(' ')).join('L')}Z" fill="none" stroke="#8D7BD5" stroke-width="1" opacity=".14"/>`; }
      const p = hex(250, 190, 62); body += `<path d="M${p.map(q => q.map(f).join(' ')).join('L')}Z" fill="#FFFFFF" fill-opacity=".55" stroke="#54439C" stroke-width="5" stroke-linejoin="round"/>`;
      const chain = [[p[0][0], p[0][1]], [p[0][0] + 54, p[0][1] - 31], [p[0][0] + 108, p[0][1]], [p[0][0] + 162, p[0][1] - 31], [p[0][0] + 216, p[0][1]]];
      body += `<path d="M${chain.map(q => q.map(f).join(' ')).join('L')}" fill="none" stroke="#54439C" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
      body += `<path d="M${f(p[3][0])} ${f(p[3][1])}l-54 31" stroke="#54439C" stroke-width="5" stroke-linecap="round"/><circle cx="${f(chain[2][0])}" cy="${f(chain[2][1] + 62)}" r="17" fill="#F0922F"/><path d="M${f(chain[2][0])} ${f(chain[2][1])}v45" stroke="#54439C" stroke-width="5"/>`;
      for (let i = 0; i < 14; i++) body += `<circle cx="${f(380 + R() * 220)}" cy="${f(R() * H)}" r="${f(2 + R() * 4)}" fill="#F6AE4E" opacity="${f(.3 + R() * .4)}"/>`;
    }
  } else if (kind === 'clove') {
    bg = ['#2A1C18', '#4B2F22'];
    body += glow(470, 90, 260, 3, .35) + glow(120, 330, 220, 1, .18);
    for (let k = 0; k < 3; k++) { const x = 90 + k * 150 + R() * 40, y = 210 + R() * 80, a = -18 + R() * 36;
      body += `<g transform="rotate(${f(a)} ${f(x)} ${f(y)})"><rect x="${f(x - 120)}" y="${f(y - 15)}" width="240" height="30" rx="15" fill="#9A5A32"/><rect x="${f(x - 120)}" y="${f(y - 15)}" width="240" height="9" rx="4.5" fill="#C07A47" opacity=".8"/><ellipse cx="${f(x + 120)}" cy="${f(y)}" rx="9" ry="15" fill="#6E3B1F"/><path d="M${f(x + 116)} ${f(y - 8)}q8 8 0 16" stroke="#C07A47" stroke-width="2" fill="none"/></g>`; }
    for (let k = 0; k < 16; k++) { const x = 30 + R() * 540, y = 40 + R() * 300, a = R() * 360, c = R() < .5 ? '#5A3220' : '#734228';
      body += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a)})"><path d="M0 0v34" stroke="${c}" stroke-width="5" stroke-linecap="round"/><circle cx="0" cy="-4" r="8" fill="${c}"/><circle cx="-8" cy="-2" r="4.5" fill="#8A5634"/><circle cx="8" cy="-2" r="4.5" fill="#8A5634"/><circle cx="0" cy="-11" r="4.5" fill="#8A5634"/></g>`; }
    for (let i = 0; i < 18; i++) body += `<circle cx="${f(R() * W)}" cy="${f(R() * H)}" r="${f(1 + R() * 2.5)}" fill="#FFCB86" opacity="${f(.2 + R() * .5)}"/>`;
  } else if (kind === 'rose') {
    bg = ['#FFF4F2', '#F8D9E2'];
    body += glow(480, 300, 260, 1, .5) + glow(120, 60, 240, 4, .8);
    const rose = (cx, cy, s) => { let o = ''; const cols = ['#C93D6E', '#DD5A86', '#EA7FA0', '#F3A6BD'];
      for (let ring = 3; ring >= 0; ring--) { const n = 5 + ring, rr = s * (.28 + ring * .24);
        for (let i = 0; i < n; i++) { const a = i / n * 360 + ring * 23; o += `<ellipse cx="${f(cx)}" cy="${f(cy - rr * .45)}" rx="${f(rr * .55)}" ry="${f(rr * .62)}" transform="rotate(${f(a)} ${f(cx)} ${f(cy)})" fill="${cols[3 - ring]}" opacity=".9"/>`; } }
      return o + `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(s * .16)}" fill="#B02C5D"/>`; };
    body += rose(200, 210, 120) + rose(420, 150, 80) + rose(470, 300, 60);
    for (let i = 0; i < 12; i++) { const x = R() * W, y = R() * H, a = R() * 360; body += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="13" ry="8" transform="rotate(${f(a)} ${f(x)} ${f(y)})" fill="#EA7FA0" opacity="${f(.35 + R() * .4)}"/>`; }
  } else if (kind === 'network') {
    bg = ['#1A1433', '#2E2463'];
    body += glow(150, 120, 260, 2, .35) + glow(480, 290, 240, 3, .3);
    const pts = []; for (let i = 0; i < 46; i++) { const a = R() * 6.283, r = Math.sqrt(R()); pts.push([300 + Math.cos(a) * r * 230, 190 + Math.sin(a) * r * 135]); }
    pts.forEach((p, i) => pts.slice(i + 1).forEach(q => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < 82) body += `<line x1="${f(p[0])}" y1="${f(p[1])}" x2="${f(q[0])}" y2="${f(q[1])}" stroke="#C9BEF2" stroke-width="1.2" opacity="${f(.55 - d / 200)}"/>`; }));
    pts.forEach((p, i) => { const hot = i % 7 === 0; body += `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${hot ? 7 : 3.5 + R() * 2.5}" fill="${hot ? '#F6AE4E' : '#C9BEF2'}"/>${hot ? `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="15" fill="none" stroke="#F6AE4E" opacity=".45"/>` : ''}`; });
  } else {
    bg = ['#54439C', '#8D7BD5'];
    body += glow(300, 190, 260, 3, .25) + glow(90, 330, 220, 4, .18);
    for (const side of [-1, 1]) for (let i = 0; i < 11; i++) { const t = i / 10, a = Math.PI * (.62 + t * .72), x = 300 + side * Math.cos(a) * -120, y = 205 + Math.sin(a) * 120, rot = side * (t * 130 - 30) + (side < 0 ? 180 : 0);
      body += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="11" ry="25" transform="rotate(${f(rot)} ${f(x)} ${f(y)})" fill="#F6C25A" opacity="${f(.8 + t * .2)}"/>`; }
    body += `<path d="M300 150l14 29 32 4-23 22 6 32-29-15-29 15 6-32-23-22 32-4z" fill="#FFE2A8"/>`;
    for (let i = 0; i < 20; i++) body += `<circle cx="${f(R() * W)}" cy="${f(R() * H)}" r="${f(1 + R() * 2.5)}" fill="#FFFFFF" opacity="${f(.2 + R() * .4)}"/>`;
  }
  defs += `<linearGradient id="${id}bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${bg[0]}"/><stop offset="1" stop-color="${bg[1]}"/></linearGradient>`;
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>${defs}</defs><rect width="${W}" height="${H}" fill="url(#${id}bg)"/>${body}</svg>`;
}
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const fmtDate = d => { const m = /^(\d{4})(?:-(\d{1,2}))?(?:-(\d{1,2}))?/.exec(String(d || '')); if (!m) return esc(d); const [, y, mo, da] = m;
  if (!mo) return y; if (!da) return T(`${y} 年 ${+mo} 月`, `${MONTHS[mo - 1]} ${y}`); return T(`${y} 年 ${+mo} 月 ${+da} 日`, `${+da} ${MONTHS[mo - 1]} ${y}`); };
const safeUrl = u => /^https:\/\//.test(u || '') ? u : '';

/* ---------- 新闻：杂志式版面（头条 + 卡片） ---------- */
if (LAB.news.length && $('#newsMag')) onLang(() => {
  const list = [...LAB.news].sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const cover = n => `<div class="mg-cover">${n.img ? `<img src="${esc(n.img)}" alt="" loading="lazy">` : art(n.art || 'lavender', n.date + n.title)}</div>`;
  const meta = n => `<div class="mg-meta"><time>${fmtDate(n.date)}</time>${n.cat ? `<span>${esc(tr(n, 'cat'))}</span>` : ''}</div>`;
  const head = n => { const t = esc(tr(n, 'headline') || tr(n, 'title')), u = safeUrl(n.link); return u ? `<a href="${esc(u)}" target="_blank" rel="noopener">${t}</a>` : t; };
  const pub = n => { const u = safeUrl(n.link); if (!n.journal) return ''; const inner = `${T('发表于', 'Published in')} <i>${esc(n.journal)}</i>`; return u ? `<a class="mg-pub" href="${esc(u)}" target="_blank" rel="noopener">${inner}<b aria-hidden="true">→</b></a>` : `<span class="mg-pub">${inner}</span>`; };
  const [first, ...rest] = list;
  $('#newsMag').innerHTML = `<article class="mg-feature">${cover(first)}<div class="mg-body">${meta(first)}<h3>${head(first)}</h3><p>${esc(tr(first, 'text'))}</p>${pub(first)}</div></article>`
    + (rest.length ? `<div class="mg-grid">${rest.map(n => `<article class="mg-card">${cover(n)}${meta(n)}<h3>${head(n)}</h3><p>${esc(tr(n, 'text'))}</p>${pub(n)}</article>`).join('')}</div>` : '');
});

/* ---------- 研究成果：顶部研究亮点 ---------- */
if ($('#pubHighlight')) onLang(() => {
  const F = LAB.featured, box = $('#pubHighlight'), p = F && LAB.papers.find(x => x.doi === F.doi);
  if (!p) { box.hidden = true; return; }
  const authors = esc(tr(p, 'authors')).replace(LAB.highlight, m => `<b>${m}</b>`);
  box.innerHTML = `<div class="hl-cover">${art(F.art || 'lavender', 'featured-' + p.doi)}</div><div class="hl-body"><span class="hl-tag">${T('研究亮点', 'Research highlight')}</span><h3>${esc(tr(p, 'title'))}</h3><p class="hl-sum">${esc(tr(F, 'summary'))}</p><div class="hl-meta"><span class="a">${authors}</span><span><i>${esc(p.journal)}</i>, ${esc(p.year)}</span></div><a class="btn btn-grad" href="https://doi.org/${esc(p.doi)}" target="_blank" rel="noopener">${T('阅读论文', 'Read the paper')} →</a></div>`;
});

if (LAB.facilities.length && $('#facGrid')) { const ICON = {
    still: '<path d="M6 26h20M10 26V14a6 6 0 0 1 12 0v12"/><path d="M22 14h4l2 4"/><path d="M14 18h4"/>',
    gcms: '<path d="M3 26h26"/><path d="M5 26 9 14l3 8 3-16 3 14 3-6 3 6 3-4 2 10"/>',
    flask: '<path d="M12 4h8M14 4v8L7 25a2 2 0 0 0 2 3h14a2 2 0 0 0 2-3l-7-13V4"/><path d="M10 20h12"/>',
    cell: '<circle cx="16" cy="16" r="11"/><circle cx="16" cy="16" r="4"/><circle cx="9" cy="11" r="1.2"/><circle cx="22" cy="21" r="1.2"/>',
    plate: '<rect x="4" y="8" width="24" height="16" rx="3"/><circle cx="10" cy="14" r="1.6"/><circle cx="16" cy="14" r="1.6"/><circle cx="22" cy="14" r="1.6"/><circle cx="10" cy="19" r="1.6"/><circle cx="16" cy="19" r="1.6"/><circle cx="22" cy="19" r="1.6"/>',
    dna: '<path d="M10 4c0 8 12 8 12 16s-12 8-12 8"/><path d="M22 4c0 8-12 8-12 16s12 8 12 8"/><path d="M12 9h8M12 23h8M14 16h4"/>',
    micro: '<path d="M10 28h14M17 28v-4"/><path d="M12 24a8 8 0 0 0 12-7"/><rect x="13" y="4" width="5" height="12" rx="1.5" transform="rotate(-20 15 10)"/>',
    eeg: '<path d="M16 5c-6 0-10 4-10 10 0 4 2 6 4 8v4h12v-4c2-2 4-4 4-8 0-6-4-10-10-10z"/><path d="M9 15h3l2-4 3 8 2-4h4"/>',
    nose: '<path d="M14 5c0 8-6 12-6 17a4 4 0 0 0 8 0"/><path d="M20 10c3 2 5 4 5 7M22 6c4 3 7 6 7 11"/>',
    server: '<rect x="5" y="5" width="22" height="8" rx="2"/><rect x="5" y="19" width="22" height="8" rx="2"/><circle cx="10" cy="9" r="1"/><circle cx="10" cy="23" r="1"/><path d="M16 13v6"/>',
    db: '<ellipse cx="16" cy="8" rx="10" ry="4"/><path d="M6 8v16c0 2.2 4.5 4 10 4s10-1.8 10-4V8"/><path d="M6 16c0 2.2 4.5 4 10 4s10-1.8 10-4"/>'
  };
  onLang(() => { const groups = {};
  LAB.facilities.forEach(f => (groups[tr(f, 'group') || T('其他', 'Other')] ||= []).push(f));
  $('#facGrid').innerHTML = Object.keys(groups).map((g, gi) => `<div class="fac-group"><h3 class="fac-gt"><i>${String(gi + 1).padStart(2, '0')}</i>${esc(g)}</h3><div class="fac-row">${groups[g].map(f =>
    `<div class="fac${gi % 2 ? ' o' : ''}">${f.img ? `<img src="${esc(f.img)}" alt="${esc(f.name)}" loading="lazy">` : `<span class="fac-ic"><svg viewBox="0 0 32 32">${ICON[f.icon] || ICON.flask}</svg></span>`}<h4>${esc(tr(f, 'name'))}</h4>${tr(f, 'model') ? `<div class="model${/待补充|to be added/.test(tr(f, 'model')) ? ' todo' : ''}">${esc(tr(f, 'model'))}</div>` : ''}${f.text ? `<p>${esc(tr(f, 'text'))}</p>` : ''}</div>`).join('')}</div></div>`).join(''); }); }
/* ---------- 首页：资源简版（按类别列出仪器名称） ---------- */
if ($('#homeFac')) onLang(() => {
  const groups = {};
  LAB.facilities.forEach(f => (groups[tr(f, 'group')] ||= []).push(tr(f, 'name')));
  $('#homeFac').innerHTML = Object.keys(groups).map((g, i) => `<a href="facilities.html"><i>${String(i + 1).padStart(2, '0')}</i><b>${esc(g)}</b><span>${groups[g].map(esc).join(T('、', ' · '))}</span></a>`).join('');
});
/* ---------- 首页：学生人数（占位名单不计入） ---------- */
if ($('#htStu')) onLang(() => {
  const real = m => !/^(学生|往届) \d+$/.test(m.name || '');
  const n = LAB.members.filter(real).length + LAB.alumni.filter(real).length;
  $('#htStu').textContent = n ? n + T(' 人', '') : T('整理中', 'Coming soon');
});
/* ---------- 首页：代表性论文（新锐 1 区 Top 期刊，取最新 3 篇） ---------- */
if ($('#featPapers')) onLang(() => {
  const mark = t => esc(t).replace(LAB.highlight, m => `<b>${m}</b>`);
  const list = LAB.papers.filter(p => p.top).sort((a, b) => b.year - a.year).slice(0, 3);
  $('#featPapers').innerHTML = list.map(e => `<li class="entry"><div class="yr-tag">${e.year}</div><div class="t">${esc(e.title)}</div><div class="a">${mark(e.authors)}</div><div class="j"><i>${esc(e.journal)}</i>${esc(e.rest || '')}<span class="rank top">${window.EN ? 'XinRui Q1 Top' : esc(e.rank)}</span>${e.doi ? `<a class="doi" href="https://doi.org/${esc(e.doi)}" target="_blank" rel="noopener">DOI</a>` : ''}</div></li>`).join('');
});
if ($('#outSeg')) (function(){
  const kindsF = () => [['papers', T('论文', 'Papers')], ['patents', T('专利', 'Patents')], ['projects', T('科研项目', 'Projects')]], kinds = kindsF(), segEl = $('#outSeg'), list = $('#outList');
  let cur = kinds.find(([k]) => LAB[k].length)?.[0] || 'papers';
  const mark = s => esc(s).replace(LAB.highlight, m => `<b>${m}</b>`);
  segEl.insertAdjacentHTML('beforeend', kinds.map(([k, n]) => `<button role="tab" data-k="${k}">${n}${LAB[k].length ? ` ${LAB[k].length}` : ''}</button>`).join(''));
  function fmt(k, e){
    if (k === 'papers') return `<div class="t">${esc(tr(e, 'title'))}</div><div class="a">${mark(tr(e, 'authors'))}</div><div class="j"><i>${esc(tr(e, 'journal'))}</i>${e.rest ? esc(e.rest) : ''}${window.EN && e.title_en ? ' (in Chinese)' : ''}${e.volume ? ', ' + esc(e.volume) : ''}${e.pages ? ', ' + esc(e.pages) : ''}${e.rank ? `<span class="rank${e.top ? ' top' : ''}">${esc(rankT(e.rank))}</span>` : ''}</div>${linkRow(e)}`;
    if (k === 'patents') return `<div class="t">${esc(tr(e, 'title'))}</div><div class="a">${mark(tr(e, 'authors'))}</div><div class="j">${T('发明专利', 'Chinese invention patent')} ${esc(e.number || '')}${e.date ? ` · ${T('授权公告日', 'granted')} ${esc(e.date)}` : ''}${e.pub ? ` · ${esc(e.pub)}` : ''}<span class="rank top">${T('已授权', 'Granted')}</span></div>`;
    return `<div class="t">${esc(e.title)}</div><div class="j">${esc(e.source || '')}${e.role ? '，' + esc(e.role) : ''}</div>`; }
  /* DOI 与链接：有 DOI 显示 DOI；没有 DOI 但有期刊页面显示原文链接；都没有时给出百度学术检索 */
  const linkRow = e => e.doi
    ? `<div class="lk"><a class="doi-link" href="https://doi.org/${esc(e.doi)}" target="_blank" rel="noopener"><b>DOI</b>${esc(e.doi)}<i>↗</i></a></div>`
    : e.link
      ? `<div class="lk"><a class="doi-link" href="${esc(e.link)}" target="_blank" rel="noopener"><b>${T('原文', 'Link')}</b>${esc(e.link.replace(/^https?:\/\//, ''))}<i>↗</i></a></div>`
      : `<div class="lk"><a class="doi-link muted" href="https://xueshu.baidu.com/s?wd=${encodeURIComponent(e.title)}" target="_blank" rel="noopener"><b>${T('检索', 'Search')}</b>${T('暂无 DOI，在百度学术中查找原文', 'No DOI; find this paper on Baidu Scholar')}<i>↗</i></a></div>`;
  const RANK = { '新锐1区Top': 'XinRui Q1 Top', '新锐2区Top': 'XinRui Q2 Top', '新锐2区': 'XinRui Q2', '新锐3区': 'XinRui Q3', '新锐4区': 'XinRui Q4', '新锐未收录': 'Not ranked', '北核+CSCD': 'PKU Core · CSCD', '北大核心': 'PKU Core', '科技核心': 'CSTPCD' };
  const rankT = r => window.EN ? (RANK[r] || r) : r;
  let showAll = false;
  function render(){
    segEl.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', b.dataset.k === cur)); placeThumb(segEl);
    const all = [...LAB[cur]].sort((a, b) => (b.year || 0) - (a.year || 0));
    const feat = cur === 'papers' ? all.filter(e => e.top).slice(0, 10) : [];
    const folded = feat.length && !showAll && feat.length < all.length;
    const items = folded ? feat : all;
    if (!items.length) { list.innerHTML = `<p class="empty">${T(kindsF().find(([k]) => k === cur)[1] + '列表整理中。', 'This list is being compiled.')}</p>`; return; }
    const by = {}; items.forEach(e => (by[e.year || T('其他', 'Other')] ||= []).push(e));
    list.innerHTML = Object.keys(by).sort((a, b) => b - a).map(y => `<div class="year-block"><div class="yr">${y}</div><ol class="entries">${by[y].map(e => `<li class="entry">${fmt(cur, e)}</li>`).join('')}</ol></div>`).join('')
      + (feat.length && feat.length < all.length ? `<div class="more"><button class="btn btn-soft" id="moreBtn">${folded ? T(`查看全部 ${all.length} 篇`, `Show all ${all.length}`) : T('收起', 'Show fewer')}</button></div>` : '');
    const mb = $('#moreBtn'); if (mb) mb.onclick = () => { showAll = !showAll; render(); if (!showAll) $('#out').scrollIntoView({ behavior: 'smooth' }); }; }
  segEl.querySelectorAll('button').forEach(b => b.onclick = () => { cur = b.dataset.k; showAll = false; render(); });
  render(); new IntersectionObserver(([e], ob) => { if (e.isIntersecting) { placeThumb(segEl); ob.disconnect(); } }).observe(segEl);
  langHooks.push(() => { const kk = kindsF(); segEl.querySelectorAll('button').forEach(b => { const [k, n] = kk.find(([x]) => x === b.dataset.k); b.textContent = n + (LAB[k].length ? ` ${LAB[k].length}` : ''); }); render(); });
})();
if ($('#curGrid')) (function(){
  const ph = m => /^(学生|往届) \d+$/.test(m.name || '');
  const av = m => `<div class="av${ph(m) ? ' ph' : ''}">${m.photo ? `<img src="${esc(m.photo)}" alt="${esc(nm(m))}" loading="lazy">` : esc(ph(m) ? m.no : (window.EN && m.name_en ? m.name_en.trim().charAt(0) : /[一-龥]/.test(m.name || '') ? m.name.slice(-1) : (m.name || '').trim().charAt(0)))}</div>`;
  const empty = t => `<div class="stu-empty"><b>${T('名单整理中', 'List in preparation')}</b><span>${t}</span></div>`;
  const nm = m => ph(m) ? T(m.name, (/^学生/.test(m.name) ? 'Student ' : 'Alumnus ') + m.no) : tr(m, 'name');
  const tp = m => m.topic === '信息待补充' ? T(m.topic, 'Details to be added') : tr(m, 'topic');
  /* 年份：数据里写 2024 或「2024 级」都可以，按语言显示 */
  const yr = (y, alum) => { const n = (String(y || '').match(/\d{4}/) || [])[0]; if (!n) return y ? String(y) : ''; return alum ? T(`${n} 届毕业生`, `Class of ${n}`) : T(`${n} 级`, `Entered ${n}`); };
  const DEG = { '博士': 'PhD', '硕士': "Master's", '学士': "Bachelor's", '本科': "Bachelor's" };
  const dg = d => d ? (window.EN ? (DEG[d] || d) : d) : '';
  const ROLE = { '博士后': 'Postdoctoral Researchers', '博士研究生': 'Doctoral Students', '硕士研究生': "Master's Students", '本科生': 'Undergraduates' };
  /* 往届学生：「2025 届硕士毕业生」/ "Class of 2025 (MS)"；degree 填 博士 / 硕士 / 学士（或本科） */
  const DEG_ZH = { '博士': '博士', '硕士': '硕士', '学士': '本科', '本科': '本科' }, DEG_AB = { '博士': 'Doctorate', '硕士': 'MS', '学士': 'BS', '本科': 'BS' };
  const alumLabel = m => { const n = (String(m.year || '').match(/\d{4}/) || [])[0], d = m.degree; if (!n) return d ? T((DEG_ZH[d] || d) + '毕业生', DEG_AB[d] || d) : ''; return T(n + ' 届' + (d ? DEG_ZH[d] || d : '') + '毕业生', 'Class of ' + n + (d ? ' (' + (DEG_AB[d] || d) + ')' : '')); };
  onLang(() => {
  /* 在读学生：按身份分组 */
  const order = ['博士后', '博士研究生', '硕士研究生', '本科生'], groups = {};
  LAB.members.forEach(m => (groups[m.role || ''] ||= []).push(m));
  const nCur = LAB.members.filter(m => !ph(m)).length; $('#curCount').textContent = nCur ? T(`${nCur} 人`, `${nCur}`) : (LAB.members.length ? T('信息收集中', 'being compiled') : '');
  $('#curGrid').innerHTML = LAB.members.length ? Object.keys(groups).sort((x, y) => (order.indexOf(x) + 1 || 99) - (order.indexOf(y) + 1 || 99)).map(r =>
    `<div class="stu-group">${r ? `<h4>${esc(window.EN ? (ROLE[r] || r) : r)}</h4>` : ''}<ul class="members">${groups[r].map(m => `<li class="member">${av(m)}<div><b>${esc(nm(m))}</b><span>${[yr(m.year), tp(m)].filter(Boolean).map(esc).join(' · ')}</span></div></li>`).join('')}</ul></div>`).join('')
    : empty(T('欢迎在读的博士、硕士和本科科研学生提供姓名、年级和研究课题。', 'Names, years and research topics of current students will be listed here.'));
  /* 往届学生：按届别从新到旧 */
  const al = [...LAB.alumni].sort((x, y) => String(y.year).localeCompare(String(x.year)) || String(x.no || '').localeCompare(String(y.no || '')));
  const nAl = al.filter(m => !ph(m)).length; $('#alumCount').textContent = nAl ? T(`${nAl} 人`, `${nAl}`) : (al.length ? T('信息收集中', 'being compiled') : '');
  $('#alumGrid').innerHTML = al.length ? `<ul class="members alum">${al.map(m => `<li class="member">${av(m)}<div><b>${esc(nm(m))}</b><span>${[alumLabel(m), tp(m)].filter(Boolean).map(esc).join(' · ')}</span>${m.now ? `<span class="now"><em class="now-k">${T('去向', 'Now')}</em>${esc(tr(m, 'now'))}</span>` : ''}</div></li>`).join('')}</ul>`
    : empty(T('历届毕业生的姓名、届别和毕业去向整理后将在这里展示。', 'Names, graduation years and current positions of former students will be listed here.'));
  });
})();
if (LAB.photos.length && $('#photoGrid')) { const g = $('#photoGrid'), lb = $('#lightbox');
  g.innerHTML = LAB.photos.map((p, i) => `<figure data-i="${i}"><img src="${esc(p.src)}" alt="${esc(p.caption)}" loading="lazy">${p.caption ? `<figcaption>${esc(p.caption)}</figcaption>` : ''}</figure>`).join('');
  g.querySelectorAll('figure').forEach(f => f.onclick = () => { const p = LAB.photos[+f.dataset.i]; lb.querySelector('img').src = p.src; lb.querySelector('p').textContent = p.caption || ''; lb.showModal(); });
  lb.addEventListener('click', () => lb.close()); }
langHooks.push(() => { const im = $('#portrait img'); if (im) im.alt = T('吴华', 'Hua Wu'); });
if ($('#portrait')) (function(){ const pi = LAB.pi; if (pi.photo) $('#portrait').innerHTML = `<img src="${esc(pi.photo)}" alt="${T('吴华', 'Hua Wu')}">`;
  onLang(() => $$('#piMeta [data-k]').forEach(dd => { const v = tr(pi, dd.dataset.k); if (!v) return; dd.classList.remove('todo');
    dd.innerHTML = dd.dataset.k === 'email' ? `<a href="mailto:${esc(v)}">${esc(v)}</a>` : dd.dataset.k === 'homepage' ? `<a href="${esc(v)}" target="_blank" rel="noopener">${esc(v)}</a>` : esc(v); })); })();

/* ---------- 语言切换：就地切换，不刷新页面（本地双击打开、预览窗口、服务器上都可用） ---------- */
function setLang(en){
  const secs = $$('main > section, main > div, footer'), anchor = secs.find(s => s.getBoundingClientRect().bottom > 90), off = anchor ? anchor.getBoundingClientRect().top : 0;
  window.EN = en; document.documentElement.lang = en ? 'en' : 'zh-CN';
  setTitle();
  try { localStorage.setItem('lab-lang', en ? 'en' : 'zh'); } catch (e) {}
  try { const u = new URL(location.href); if (/^(https?|file):$/.test(u.protocol) && (u.searchParams.has('lang') || /lang=/.test(u.hash))) { u.searchParams.delete('lang'); if (/lang=/.test(u.hash)) u.hash = ''; history.replaceState(null, '', u.toString()); } } catch (e) {}
  langHooks.forEach(f => { try { f(); } catch (e) { console.error(e); } });
  requestAnimationFrame(() => {
    $$('.seg').forEach(placeThumb);
    if (anchor) { const y = anchor.getBoundingClientRect().top + scrollY - off; if (lenis) { lenis.resize(); lenis.scrollTo(y, { immediate: true, force: true }); } else scrollTo(0, y); }
    onScroll(); });
}
$('#langBtn').addEventListener('click', () => setLang(!window.EN));
/* 列表项依次浮现 */
(function(){ if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const io2 = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io2.unobserve(e.target); } }), { threshold: .1, rootMargin: '0px 0px -6% 0px' });
  $$('.news-list li, .fac, .member, .dirs li, .stats li, .tl li, .co-list li, .ci-row, .join-card li').forEach(el => { const i = [...el.parentElement.children].indexOf(el) % 8; el.classList.remove('in'); el.classList.add('rise-s'); el.style.setProperty('--d', i * 80 + 'ms'); io2.observe(el); }); })();
})();
document.addEventListener('click', e => { const b = e.target.closest('.copy-btn'); if (!b) return; const t = b.innerHTML; navigator.clipboard?.writeText(b.dataset.copy).then(() => { b.textContent = T('已复制', 'Copied'); b.classList.add('ok'); setTimeout(() => { b.innerHTML = t; b.classList.remove('ok'); }, 1500); }); });
