// 引擎核心：渲染、視角、標籤、面板、流程
const $ = s => document.querySelector(s);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a = 0, b = 1) => a + Math.random() * (b - a);
const gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };

const G = { warm: {}, stages: [], i: -1, scores: [], details: [], seen: new Set(), cur: null, key: null };
G.best = [];
// 觸控裝置沒有滾輪，提示改成雙指縮放
const NAV_HINT = matchMedia('(pointer: coarse)').matches ? '拖曳旋轉視角，雙指縮放' : '拖曳旋轉視角，滾輪縮放';
const view = $('#view'), side = $('#side'), labelsEl = $('#labels');

const R = new THREE.WebGLRenderer({ antialias: true });
R.setPixelRatio(Math.min(devicePixelRatio, 2));
R.outputEncoding = THREE.sRGBEncoding;
R.toneMapping = THREE.ACESFilmicToneMapping;
R.toneMappingExposure = 1.05;
view.prepend(R.domElement);
$('#hint').textContent = NAV_HINT;
let scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(38, 1, 0.05, 400);
const orb = { x: 0, y: 0, z: 0, r: 12, th: 0.5, ph: 1.15, min: 3, max: 40, phMin: 0.15, phMax: 1.55, auto: 0 };
const orbT = { ...orb }; // 平滑目標
function setOrb(o) { Object.assign(orbT, o); }
function snapOrb(o) { Object.assign(orbT, o); Object.assign(orb, orbT); }
function applyOrb(dt) {
  const k = 1 - Math.exp(-dt * 4);
  for (const p of ['x', 'y', 'z', 'r']) orb[p] = lerp(orb[p], orbT[p], k);
  orb.th = lerp(orb.th, orbT.th, k); orb.ph = lerp(orb.ph, orbT.ph, k);
  if (orbT.auto) orbT.th += orbT.auto * dt;
  // A narrow viewport otherwise cuts off the leftmost and rightmost controls.
  const distance = orb.r * clamp(1.21 / cam.aspect, 1, 1.65);
  cam.position.set(orb.x + distance * Math.sin(orb.ph) * Math.sin(orb.th), orb.y + distance * Math.cos(orb.ph), orb.z + distance * Math.sin(orb.ph) * Math.cos(orb.th));
  cam.lookAt(orb.x, orb.y, orb.z);
}
{ // 拖曳與縮放
  let drag = null; const el = R.domElement; const pts = new Map(); let pinch = 0;
  el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); drag = [e.clientX, e.clientY]; });
  el.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, [e.clientX, e.clientY]);
    if (pts.size === 2) { const [a, b] = [...pts.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) orbT.r = clamp(orbT.r * pinch / d, orbT.min, orbT.max); pinch = d; return; }
    if (!drag) return; orbT.th -= (e.clientX - drag[0]) * 0.006; orbT.ph = clamp(orbT.ph - (e.clientY - drag[1]) * 0.005, orbT.phMin, orbT.phMax); drag = [e.clientX, e.clientY];
  });
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = 0; if (!pts.size) drag = null; };
  el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  el.addEventListener('wheel', e => { e.preventDefault(); orbT.r = clamp(orbT.r * (1 + e.deltaY * 0.001), orbT.min, orbT.max); }, { passive: false });
}
// Keep the scene in CSS units. A display move or browser zoom may change
// the physical buffer without changing the CSS width.
function sizeScene() {
  const w = view.clientWidth, h = view.clientHeight;
  if (!w || !h) return;
  const d = Math.min(window.devicePixelRatio || 1, 2);
  if (R.getPixelRatio() !== d) R.setPixelRatio(d);
  R.setSize(w, h);
  cam.aspect = w / h;
  cam.updateProjectionMatrix();
}
const resizeObs = new ResizeObserver(sizeScene);
resizeObs.observe(view);
window.addEventListener('resize', sizeScene);

// 場景
const labels = [];
function newScene(bg = 0xdfe2e4, fog = true) {
  scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) [].concat(o.material).forEach(m => { if (m.map) m.map.dispose(); m.dispose(); }); });
  scene = new THREE.Scene();
  scene.background = new THREE.Color(bg);
  if (fog) scene.fog = new THREE.Fog(bg, 30, 90);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x8a8f96, 0.85); scene.add(hemi);
  const sun = new THREE.DirectionalLight(0xffffff, 0.9); sun.position.set(6, 12, 8); scene.add(sun);
  const rim = new THREE.DirectionalLight(0xbfd8ff, 0.35); rim.position.set(-8, 4, -6); scene.add(rim);
  labels.length = 0; labelsEl.innerHTML = ''; if (typeof pickables !== 'undefined') pickables.length = 0;
  orbT.auto = 0;
  return { hemi, sun, rim };
}
const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.1, ...o });
function mesh(geo, mat, x = 0, y = 0, z = 0, parent = scene) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; }
function label(text, obj, off = [0, 0, 0]) {
  const el = document.createElement('span'); el.textContent = text; labelsEl.appendChild(el);
  const L = { el, obj, off: new THREE.Vector3(...off) }; labels.push(L); return L;
}
const _v = new THREE.Vector3();
function updLabels() { Journey.layoutLabels(labels,cam,_v); }
// 簡單光束：從 a 到 b 的細圓柱
function beam(a, b, rad, mat, parent = scene) {
  const d = new THREE.Vector3().subVectors(b, a), len = d.length();
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, len, 8, 1, true), mat);
  m.position.copy(a).addScaledVector(d, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  parent.add(m); return m;
}
// 畫布貼圖
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.encoding = THREE.sRGBEncoding; t.anisotropy = 4; return t; }

// 介面
let toastT = 0;
function toast(msg, ms = 2200) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms); }
let AC = null;
function beep(f = 660, d = 0.08, type = 'sine', vol = 0.05) {
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; g.gain.value = vol; g.gain.exponentialRampToValueAtTime(0.0001, AC.currentTime + d); o.connect(g).connect(AC.destination); o.start(); o.stop(AC.currentTime + d); } catch (e) { }
}
function sl(id, lab, min, max, step, val, unit = '') {
  return `<div class="ctl"><label for="${id}">${lab}<output id="${id}o"></output></label><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}" data-u="${unit}"></div>`;
}
function bindSl(id, fmt, cb) {
  const el = $('#' + id), o = $('#' + id + 'o');
  const f = () => { const v = +el.value; o.textContent = fmt ? fmt(v) : v + el.dataset.u; cb && cb(v); };
  el.addEventListener('input', f); f(); return el;
}
function seg(id, items, on) { return `<div class="seg" id="${id}">${items.map(([v, t, dis]) => `<button data-v="${v}" class="${v == on ? 'on' : ''}" ${dis ? 'disabled' : ''}>${t}</button>`).join('')}</div>`; }
function bindSeg(id, cb) {
  const el = $('#' + id);
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.disabled) return; el.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); beep(520, 0.04); cb(b.dataset.v); });
}
function readouts(items) { return `<div class="ro">${items.map(([id, t]) => `<div><small>${t}</small><b id="${id}">–</b></div>`).join('')}</div>`; }
const setT = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = v; };
function hidpi(c) {
  // Do not include the CSS border in the bitmap. Recheck each dimension
  // independently when the controls change height or the phone rotates.
  const rect = c.getBoundingClientRect(), style = getComputedStyle(c);
  const l = rect.left + parseFloat(style.borderLeftWidth);
  const t = rect.top + parseFloat(style.borderTopWidth);
  const r = rect.right - parseFloat(style.borderRightWidth);
  const b = rect.bottom - parseFloat(style.borderBottomWidth);
  const d = window.devicePixelRatio || 1;
  const W = Math.max(1, Math.round(r * d) - Math.round(l * d));
  const H = Math.max(1, Math.round(b * d) - Math.round(t * d));
  if (c.width !== W) c.width = W;
  if (c.height !== H) c.height = H;
  const ctx = c.getContext('2d'), width = Math.max(1,r-l), height = Math.max(1,b-t);
  ctx.setTransform(W / width, 0, 0, H / height, 0, 0);
  return [ctx, width, height];
}

// 對話卡
function modal(html, btns) {
  modal.last = [html, btns];
  const m = $('#modal'), c = $('#card');
  c.innerHTML = html + `<div class="seg" style="margin-top:18px">${btns.map((b, i) => `<button data-i="${i}" class="${b.main ? 'on' : ''}" style="flex:0 1 auto;padding:8px 22px">${b.t}</button>`).join('')}</div>`;
  m.classList.add('show'); c.scrollTop = 0;
  let handled=false;
  c.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { if(handled||!b.isConnected)return;handled=true;if(document.body.dataset.state==='intro')document.body.dataset.state='playing';beep(700, 0.05); m.classList.remove('show'); btns[+b.dataset.i].f && btns[+b.dataset.i].f(); });
  const first = c.querySelector('.on'); first && first.focus();
}
const histHTML = h => `<div class="hist">${h.map(([y, t, d]) => `<div><b>${y}</b><p style="margin:0"><strong>${t}</strong><span>${d}</span></p></div>`).join('')}</div>`;

// 流程
function drawRoute() {
  $('#route').innerHTML = G.stages.map((s, i) => `<div class="${i === G.i ? 'on' : G.scores[i] != null ? 'done' : ''}">${i + 1} ${s.name}${G.scores[i] != null ? `<b>${Math.round(G.scores[i] * 100)}</b>` : ''}</div>`).join('');
  const on = $('#route .on'); on && on.scrollIntoView({ inline: 'center', block: 'nearest' });
}
function startStage(i, skipWarm) {
  if(!G.stages[i])return;
  G.i = i; G.cur = null; G.key = null; drawRoute(); hideAna();
  const s = G.stages[i], w = s.warm;
  if (!w || skipWarm) return enterReal(i);
  Journey.begin(i,true);G.inWarm = true; w.init(); G.cur = w;
  $('#hint').textContent = w.hint || '';
  modal(`<div class="k">第 ${i + 1} 章 · 先玩生活版</div><h3>${w.title}</h3>${w.intro}<p class="tease">玩完會告訴你，這跟展廳裡的哪台機器有關。</p>`,
    Journey.practiceOnly ? [{t:'回到選關',f:()=>{Journey.head();Journey.choose()}},{t:'開始玩',main:1}]:    [{ t: '跳過，直接進展廳', f: () => enterReal(i) }, { t: '開始玩', main: 1 }]);
}
function warmDone(score, note) {
  if(!Journey.accept(true))return;
  const i = G.i, s = G.stages[i], w = s.warm; G.key = null;
  score = clamp(score, 0, 1); G.warm = G.warm || {}; G.warm[i] = Math.max(G.warm[i] || 0, score);
  persist();const saved=Journey.record(true,score);
  const st = score >= .85 ? 3 : score >= .55 ? 2 : score >= .25 ? 1 : 0;
  beep(st >= 2 ? 990 : 520, 0.2, 'triangle');
  modal(`<div class="k">第 ${i + 1} 章</div><div class="stars" aria-label="${st} 顆星">${'★'.repeat(st)}<i>${'★'.repeat(3 - st)}</i></div>
    ${saved}${note ? `<p class="note">${note}</p>` : ''}<h3>剛剛那個，就是${w.real || s.name}</h3>
    <table class="map"><thead><tr><th>你剛剛玩的</th><th>展廳裡的 ${s.name}</th></tr></thead><tbody>${w.map.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('')}</tbody></table>
    <p class="lim"><strong>不一樣的地方：</strong>${w.limit}</p>`,
    Journey.practiceOnly ? Journey.practiceBtns(i,true) : [{ t: '再玩一次', f: () => startStage(i) }, { t: '走進展廳', main: 1, f: () => enterReal(i) }]);
}
function enterReal(i) {
  Journey.begin(i,false);
  G.inWarm = false; G.cur = null; G.key = null; G.i = i; drawRoute();
  const s = G.stages[i];
  s.hist.forEach(h => G.seen.add(h)); typeof persist === 'function' && persist();
  $('#hint').textContent = NAV_HINT;
  s.init(); G.cur = s; showAna(s.warm);
  modal(`<div class="k">第 ${i + 1} 章 · ${s.place}</div><h3>${s.title}</h3>${Journey.practiceOnly?'<p>單關練習 · 本關可直接重試，旅程進度不變。</p>'+s.intro.replace('這片晶圓的 D₀ 是用你前六站的表現算出來的。','練習晶圓以前六站各 70 分估算。')+'<details><summary>歷史小卡</summary>'+histHTML(s.hist)+'</details>':s.intro+histHTML(s.hist)}`, [{ t: '走進展廳', main: 1 }]);
}
// 類比對照小卡
function showAna(w) {
  const a = $('#ana'); if (!w) return hideAna();
  a.innerHTML = `<button id="anaT" aria-expanded="true">類比對照 <span>收起</span></button><div>${w.map.map(([x, y]) => `<p><em>${x}</em>${y}</p>`).join('')}</div>`;
  a.className = 'show';
  $('#anaT').onclick = () => { const c = a.classList.toggle('mini'); $('#anaT').setAttribute('aria-expanded', !c); $('#anaT span').textContent = c ? '展開' : '收起'; };
  if (Journey.practiceOnly || innerWidth < 820) $('#anaT').click();
  clearTimeout(showAna.t); showAna.t = setTimeout(() => { if (a.classList.contains('show') && !a.classList.contains('mini') && !a.dataset.pinned) $('#anaT').click(); }, 12000);
  $('#anaT').addEventListener('click', e => { if (e.isTrusted) a.dataset.pinned = 1; });
}
function hideAna() { const a = $('#ana'); a.className = ''; delete a.dataset.pinned; clearTimeout(showAna.t); }
function holdBtn(id, cb) { const b = $('#' + id); const on = v => e => { e.preventDefault(); cb(v); b.classList.toggle('held', v); }; b.addEventListener('pointerdown', on(true)); ['pointerup', 'pointerleave', 'pointercancel'].forEach(k => b.addEventListener(k, on(false))); b.addEventListener('contextmenu', e => e.preventDefault()); }
function finish(score, rows, why, extraHist) {
  if(!Journey.accept(false))return;
  score = clamp(score, 0, 1);
  G.scores[G.i] = score; G.details[G.i] = rows; G.best = G.best || []; G.best[G.i] = Math.max(G.best[G.i] || 0, score); typeof persist === 'function' && persist(); drawRoute(); G.key = null;
  const saved=Journey.record(false,score);
  beep(score > 0.7 ? 880 : 440, 0.18, 'triangle');
  const s = G.stages[G.i], last = G.i === G.stages.length - 1;
  const grade = score >= .9 ? '一次就做對' : score >= .7 ? '算對了，多試了幾次' : score >= .45 ? '勉強算出來' : '還沒做好，可以再試一次';
  modal(`<div class="k">第 ${G.i + 1} 章結果 · ${s.name}</div><div class="score"><b>${Math.round(score * 100)}</b><span>${grade}</span></div>
    <div class="bars">${rows.map(([t, v]) => `<div><span>${t}</span><i style="width:${Math.round(clamp(v, 0, 1) * 100)}%"></i><em>${Math.round(clamp(v, 0, 1) * 100)}</em></div>`).join('')}</div>
    ${saved}<details><summary>看看原理和故事</summary><div class="why"><p><strong style="color:var(--ink)">背後的原理</strong></p>${why}</div>${extraHist ? histHTML(extraHist) : ''}${storyTease(G.i)}</details>`,
    Journey.practiceOnly ? [...Journey.practiceBtns(G.i,false),...storyBtn(G.i)] : [{ t: '重玩這章', f: () => startStage(G.i) }, ...storyBtn(G.i), { t: last ? '看最終結果' : '前往下一章', main: 1, f: () => last ? G.end() : startStage(G.i + 1) }]);
}
function showArchive() {
  const all = [...G.seen].sort((a, b) => parseInt(a[0]) - parseInt(b[0]));
  modal(`<div class="k">已解鎖 ${all.length} 則</div><h3>計算史年表</h3><p>每過一章，會把那個年代的歷史加進來。</p>${all.length ? histHTML(all) : '<p>還沒有紀錄。</p>'}`, [{ t: '關閉', main: 1 }]);
}
$('#btnHist').onclick = showArchive;
addEventListener('keydown', e => { if ($('#modal').classList.contains('show')) return; if (G.key) G.key(e, true); });
addEventListener('keyup', e => { if (G.key) G.key(e, false); });

// 2D 圖表工具
function plot(c, o) {
  const [x, w, h] = hidpi(c); const p = { l: 44, r: 10, t: 12, b: 24 };
  x.clearRect(0, 0, w, h); x.font = '12px "IBM Plex Mono",monospace'; x.fillStyle = '#5c636b'; x.strokeStyle = '#d3d7db'; x.lineWidth = 1;
  const X = v => p.l + (v - o.x0) / (o.x1 - o.x0) * (w - p.l - p.r);
  const Y = o.log ? v => h - p.b - (Math.log10(Math.max(v, 10 ** o.y0)) - o.y0) / (o.y1 - o.y0) * (h - p.t - p.b) : v => h - p.b - (v - o.y0) / (o.y1 - o.y0) * (h - p.t - p.b);
  x.beginPath(); x.moveTo(p.l, p.t); x.lineTo(p.l, h - p.b); x.lineTo(w - p.r, h - p.b); x.stroke();
  (o.yt || []).forEach(([v, t]) => { const y = o.log ? h - p.b - (v - o.y0) / (o.y1 - o.y0) * (h - p.t - p.b) : Y(v); x.fillText(t, 2, y + 4); });
  (o.xt || []).forEach(([v, t]) => x.fillText(t, X(v) - 8, h - 6));
  if (o.xl) { x.textAlign = 'right'; x.fillText(o.xl, w - p.r, h - p.b - 4); x.textAlign = 'left'; }
  return { x, X, Y, w, h, p };
}

// Accessible controls mirror the same objects and call the same interactions
// as ray-casting. Keep the buttons mounted when their labels change so that
// keyboard focus stays on the control currently being adjusted.
function touchPanel(anchor, key, title, columns, options, after=false) {
  const target = document.querySelector(anchor);
  if(!target) return;
  let panel = document.getElementById('touch-'+key);
  if(!panel){
    panel = document.createElement('details');
    panel.id = 'touch-'+key;
    panel.className = 'touch-panel';
    panel.open = matchMedia('(pointer:coarse), (max-width:820px)').matches;
    const summary = document.createElement('summary');
    summary.textContent = title;
    const buttons = document.createElement('div');
    buttons.className = 'touch-grid';
    panel.append(summary,buttons);
    if(after)target.after(panel);else target.before(panel);
  }
  const grid=panel.lastElementChild;
  if(grid.style.getPropertyValue('--n')!==String(columns))grid.style.setProperty('--n',columns);
  while(grid.childElementCount>options.length)grid.lastChild.remove();
  options.forEach(([text,click,style='',label],i)=>{
    let b=grid.children[i];
    if(!b){
      b=document.createElement('button');
      b.type='button';
      grid.append(b);
    }
    if(b.textContent!==text)b.textContent=text;
    if(b.className!==style)b.className=style;
    if(b.disabled!==!click)b.disabled=!click;
    if(label&&b.getAttribute('aria-label')!==label)b.setAttribute('aria-label',label);
    b.onclick=click;
  });
}

// 點擊拾取
const ray = new THREE.Raycaster(), _m = new THREE.Vector2();
let pickables = [], downAt = null;
R.domElement.addEventListener('pointerdown', e => downAt = [e.clientX, e.clientY]);
R.domElement.addEventListener('pointerup', e => {
  if (!downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return;
  const r = R.domElement.getBoundingClientRect();
  _m.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(_m, cam);
  const hit = ray.intersectObjects(pickables, true)[0];
  if (hit) { let o = hit.object; while (o && !o.userData.pick) o = o.parent; if (o) o.userData.pick(hit); }
});
R.domElement.addEventListener('pointermove', e => {
  if (e.buttons) return; const r = R.domElement.getBoundingClientRect();
  _m.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(_m, cam); R.domElement.style.cursor = ray.intersectObjects(pickables, true).length ? 'pointer' : 'grab';
});

function textTex(txt, o = {}) {
  const w = o.w || 256, h = o.h || 128;
  return canvasTex(w, h, (x) => { x.fillStyle = o.bg || '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = o.fg || '#16181b'; x.font = `${o.weight || 600} ${o.size || 72}px "IBM Plex Mono","Noto Sans TC",monospace`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, w / 2, h / 2 + 4); });
}
