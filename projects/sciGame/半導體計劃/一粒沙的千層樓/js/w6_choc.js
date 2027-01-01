// 暖身 6：刮平巧克力模具 → 化學機械研磨（CMP）
G.stages[5].warm = {
  title: '把巧克力模具刮平',
  hint: '在模具上按住左右拖曳刮刀',
  intro: `<p>巧克力倒進模具，一定會滿出來，把整片蓋住。你要用刮刀把上面多的刮掉，只留模槽裡的。</p>
  <p>在模具上按住，左右拖就是在刮。壓得越用力、刮得越快，刮掉越多。刮到模具的時候聲音會變。</p>
  <p>表面不能留巧克力，最寬那條槽的中間不能刮凹，也不能太用力把模具刮花。軟刮刀不容易刮花，但會陷進寬槽。</p>`,
  map: [
    ['模具上的凹槽', '介電層裡蝕刻好的導線溝槽'],
    ['倒滿、還溢出來的巧克力', '電鍍填滿溝槽、又蓋過頭的銅'],
    ['刮刀', '研磨墊＋研磨液'],
    ['壓力 × 刮動速度 = 刮掉的量', 'Preston 方程式：移除率 = k·P·v'],
    ['寬槽中間被刮凹', '碟形凹陷（dishing）'],
    ['密集小槽那一區整片變矮', '侵蝕（erosion）'],
    ['刮到模具聲音變了', '馬達電流改變，用來偵測研磨終點'],
    ['硬刮刀平、但容易刮傷', '硬研磨墊平坦化距離長，刮傷風險較高'],
  ],
  limit: 'CMP 不是只靠磨。研磨液會先把銅表面氧化成一層比較軟的東西，再讓奈米顆粒磨掉，所以前面有「化學」兩個字。也因為有化學反應，銅跟介電層被磨掉的速度可以差到上百倍。',
  init() {
    const L = newScene(0xf1e6da); scene.fog = null;
    snapOrb({ x: 0, y: -0.3, z: 0, r: 20, th: 0.15, ph: 1.3, min: 10, max: 28 }); orbT.lock = 1;
    const NX = 240, W = 12, dx = W / NX, VS = 3; // 垂直放大，看得到凹陷
    const kind = new Uint8Array(NX); // 0 平面 1 寬槽 2 密集槽 3 中槽
    for (let i = 0; i < NX; i++) { if (i >= 20 && i < 80) kind[i] = 1; else if (i >= 105 && i < 175 && ((i - 105) % 6) < 3) kind[i] = 2; else if (i >= 195 && i < 215) kind[i] = 3; }
    const mold = new Float32Array(NX), surf = new Float32Array(NX);
    const base = i => kind[i] ? -0.5 : 0;
    function reset() {
      for (let i = 0; i < NX; i++) mold[i] = base(i);
      for (let i = 0; i < NX; i++) { let s = 0, n = 0; for (let k = -14; k <= 14; k++) { const j = i + k; if (j >= 0 && j < NX) { s += base(j); n++; } } surf[i] = s / n * 0.7 + 0.42 + 0.01 * Math.sin(i * 0.7); }
    }
    reset();
    const o3 = new THREE.Object3D();
    const mM = new THREE.InstancedMesh(new THREE.BoxGeometry(dx, 1, 3), M(0xd7d1c8, { roughness: 0.5 }), NX); scene.add(mM);
    const cM = new THREE.InstancedMesh(new THREE.BoxGeometry(dx * 1.01, 1, 3), M(0x3a1a0c, { roughness: 0.3, metalness: 0.05 }), NX); scene.add(cM);
    const Y0 = -2.2;
    mesh(new THREE.BoxGeometry(W + 0.6, 0.3, 3.4), M(0x9b8f80), 0, Y0 - 0.15, 0);
    label('寬槽', new THREE.Vector3(-W / 2 + 50 * dx, Y0 + 2.4, 1.6));
    label('密集小槽', new THREE.Vector3(-W / 2 + 140 * dx, Y0 + 2.4, 1.6));
    label('中槽', new THREE.Vector3(-W / 2 + 205 * dx, Y0 + 2.4, 1.6));
    const scr = new THREE.Group(); scene.add(scr);
    const SW = 2.4;
    const blade = mesh(new THREE.BoxGeometry(SW, 0.12, 3.6), M(0x3d7fd8, { roughness: 0.4 }), 0, 0, 0, scr);
    mesh(new THREE.BoxGeometry(0.25, 2.2, 0.4), M(0xc9a26b), 0, 1.15, 0, scr).rotation.z = -0.3;
    const scratches = [];
    function draw() {
      for (let i = 0; i < NX; i++) {
        const x = -W / 2 + (i + 0.5) * dx, mt = Y0 + (mold[i] + 1) * VS, st = Y0 + (surf[i] + 1) * VS;
        o3.position.set(x, (Y0 + mt) / 2, 0); o3.scale.set(1, Math.max(0.001, mt - Y0), 1); o3.updateMatrix(); mM.setMatrixAt(i, o3.matrix);
        const th = Math.max(0.001, st - mt); o3.position.set(x, mt + th / 2, 0); o3.scale.set(1, th, 1); o3.updateMatrix(); cM.setMatrixAt(i, o3.matrix);
      }
      mM.instanceMatrix.needsUpdate = true; cM.instanceMatrix.needsUpdate = true;
    }
    side.innerHTML = `<div class="st">第 6 站暖身 · 甜點店</div><h2>刮巧克力</h2>
      <div class="task">把模具表面的巧克力刮乾淨，只留模槽裡的。表面看得到米白色就是乾淨了。</div>
      <div class="ctl"><label>刮刀</label>${seg('wBl', [['soft', '軟矽膠刮刀<br><small>不易刮傷，會陷進寬槽</small>'], ['hard', '硬塑膠刮刀<br><small>比較平，用力會刮傷</small>']], 'soft')}</div>
      ${sl('wP', '下壓力道', 0.2, 1, 0.05, 0.5)}
      ${readouts([['wRes', '表面殘留'], ['wDish', '寬槽凹陷'], ['wEro', '密集區變矮'], ['wScr', '刮痕']])}
      <div class="ctl"><label>刮刀阻力（聽聲音也可以）</label><div class="meter"><i id="wFr"></i></div></div>
      <button class="go" id="wDone">完成，給客人看</button>
      <button class="go alt" id="wReset">重新倒一盤</button>`;
    let blMode = 'soft', P = 0.5, nScr = 0, down = false, sx = 0, lastX = 0, vel = 0, done = false, snd = 0, fr = 0;
    bindSeg('wBl', v => blMode = v);
    bindSl('wP', v => v.toFixed(2), v => P = v);
    $('#wReset').onclick = () => { reset(); nScr = 0; scratches.forEach(s => scene.remove(s)); scratches.length = 0; draw(); stats(); };
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -1.5);
    G.ptr = {
      down(e) { const p = rayPlane(e, plane); if (p) { down = true; sx = lastX = clamp(p.x, -W / 2 - SW / 2 + 0.3, W / 2 + SW / 2 - 0.3); } },
      move(e, pressed) { if (!pressed) return; const p = rayPlane(e, plane); if (p) sx = clamp(p.x, -W / 2 - SW / 2 + 0.3, W / 2 + SW / 2 - 0.3); },
      up() { down = false; },
    };
    const metrics = () => {
      let res = 0, nf = 0, dish = 0, nd = 0, ero = 0, ne = 0;
      for (let i = 0; i < NX; i++) {
        if (kind[i] === 0) { nf++; if (surf[i] - mold[i] > 0.008) res++; }
        if (i >= 35 && i < 65) { dish += Math.max(0, -surf[i]); nd++; }
        if (kind[i] === 0 && i >= 105 && i < 175) { ero += -mold[i]; ne++; }
      }
      return { res: res / nf, dish: dish / nd, ero: ero / ne };
    };
    function stats() {
      const m = metrics();
      setT('wRes', Math.round(m.res * 100) + '%'); setT('wDish', (m.dish * 100).toFixed(0)); setT('wEro', (m.ero * 100).toFixed(0)); setT('wScr', nScr);
      return m;
    }
    $('#wDone').onclick = () => {
      if (done) return; done = true; const m = stats();
      const sRes = Math.pow(1 - m.res, 3), sDish = Math.exp(-m.dish / 0.1), sEro = Math.exp(-m.ero / 0.06), sScr = Math.exp(-nScr / 4);
      const sc = 0.45 * sRes + 0.25 * sDish + 0.15 * sEro + 0.15 * sScr;
      const why = m.res > 0.05 ? '表面還留著巧克力，客人看得出來。' : m.dish > 0.15 ? '表面乾淨了，可是寬槽中間被刮凹了一大塊。' : nScr > 4 ? '很平，但模具被刮傷了。' : '表面乾淨，寬槽也幾乎沒凹。';
      warmDone(sc, why);
    };
    draw(); stats();
    let acc = 0;
    this.update = (dt, t) => {
      // 刮刀直接跟著手走；這一幀掃過的範圍 [xa, xb]
      const xa = Math.min(lastX, sx), xb = Math.max(lastX, sx), path = xb - xa;
      vel = lerp(vel, path / Math.max(dt, 1e-3), 0.3); lastX = sx;
      scr.position.x = sx;
      const c0 = Math.round((sx - SW / 2 + W / 2) / dx), c1 = c0 + Math.round(SW / dx);
      let top = -9; for (let i = Math.max(0, c0); i < Math.min(NX, c1); i++) top = Math.max(top, surf[i]);
      scr.position.y = Y0 + (top + 1) * VS + 0.06 + (down ? 0 : 0.5);
      if (!down || done) { fr = lerp(fr, 0, 0.1); $('#wFr').style.width = fr * 100 + '%'; return; }
      // 軟刮刀平均範圍小（會貼著表面起伏），硬刮刀範圍大（只吃高點）
      const Wn = blMode === 'soft' ? 25 : 70, alpha = 14, kc = 0.06, km = kc / 30;
      let touch = 0;
      const lo = Math.max(0, Math.floor((xa - SW / 2 + W / 2) / dx)), hi = Math.min(NX, Math.ceil((xb + SW / 2 + W / 2) / dx));
      const f = [];
      for (let i = lo; i < hi; i++) {
        let s = 0, n = 0; for (let k = -Wn; k <= Wn; k += 2) { const j = clamp(i + k, 0, NX - 1); s += surf[j]; n++; }
        f.push(clamp(1 + alpha * (surf[i] - s / n), 0.12, 2.5));
      }
      // Preston：刮掉的量 = k × 壓力 × 刮刀在這一格上滑過的距離；高點分到的壓力多
      for (let i = lo; i < hi; i++) {
        const xc = -W / 2 + (i + 0.5) * dx, L = Math.max(0, Math.min(xb, xc + SW / 2) - Math.max(xa, xc - SW / 2));
        if (L <= 0) continue;
        const p = P * f[i - lo];
        let rem = p * L * kc;
        const ch = surf[i] - mold[i];
        if (ch > 0) { const r = Math.min(ch, rem); surf[i] -= r; rem -= r; }
        if (rem > 0 || ch <= 0.001) { mold[i] -= p * L * km; surf[i] = Math.min(surf[i], mold[i]); if (kind[i] === 0) touch++; }
      }
      fr = lerp(fr, clamp(0.25 + touch / 30, 0, 1), 0.2); $('#wFr').style.width = fr * 100 + '%';
      // 刮傷
      const thr = blMode === 'soft' ? 0.85 : 0.45;
      if (touch > 4 && P > thr && vel > 1 && Math.random() < dt * 3 * (P - thr) * 10) {
        nScr++; const sx2 = scr.position.x + rnd(-SW / 2, SW / 2);
        const s = mesh(new THREE.BoxGeometry(0.03, 0.02, rnd(1, 2.6)), new THREE.MeshBasicMaterial({ color: 0x5c636b }), sx2, Y0 + VS + 0.012, rnd(-0.5, 0.5)); s.rotation.y = rnd(-0.3, 0.3); scratches.push(s);
        beep(1800, 0.06, 'square', 0.03);
      }
      if (vel > 0.5 && (snd += dt) > 0.07) { snd = 0; beep(touch > 4 ? 760 + Math.random() * 200 : 220 + Math.random() * 60, 0.06, 'sawtooth', 0.015); }
      if ((acc += dt) > 0.04) { acc = 0; draw(); stats(); }
    };
  },
};
