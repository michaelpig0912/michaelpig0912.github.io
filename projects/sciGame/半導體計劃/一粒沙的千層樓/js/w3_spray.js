// 暖身 3：噴漆模板 → 微影（波長、數值孔徑、多重曝光）
G.stages[2].warm = {
  title: '用模板在牆上噴出條紋',
  hint: '在牆上按住拖曳來噴漆',
  intro: `<p>你接了一份噴漆的工作：把紙板模板擋在牆前面，噴出一排條紋。每一張工單的縫都比上一張細。</p>
  <p>條紋清不清楚，看兩件事：噴嘴多細（越細越貴），還有噴罐離牆多近（越近越集中）。</p>
  <p>噴完撕掉模板，條紋分得開才算數，糊成一片就重來。縫細到怎樣都噴不出來時，可以把模板拆成兩張，各噴一次。花的錢越少越好。</p>`,
  map: [
    ['模板', '光罩（mask）'],
    ['噴漆顆粒的粗細', '光的波長 λ：436 → 365 → 248 → 193 → 13.5 nm'],
    ['噴罐靠多近', '鏡頭的數值孔徑 NA，代表能收進多斜的光'],
    ['撕掉模板後牆上的線', '顯影後留在晶圓上的光阻圖形'],
    ['糊掉的條紋斷斷續續', '影像對比太低，光阻邊緣粗糙、線條斷裂'],
    ['兩張模板各噴一次', '雙重曝光 LELE：一張光罩拆成兩張'],
    ['越細的噴嘴越貴', '每換一代光源，曝光機價格就翻好幾倍'],
  ],
  limit: '噴漆會糊是因為漆霧散開。光會糊是因為繞射：光穿過很窄的縫會往外散，鏡頭收不到夠多散出去的光，細線就拼不回來。解析度公式 k₁·λ／NA 講的就是這件事。',
  init() {
    const L = newScene(0xd9d4cc); scene.fog = null;
    snapOrb({ x: 0, y: 0.2, z: 0, r: 10.5, th: 0.0, ph: 1.5, min: 7, max: 16 }); orbT.lock = 1;
    const PX = 64, WW = 8, WH = 4, CW = WW * PX, CH = WH * PX; // 牆面畫布
    mesh(new THREE.BoxGeometry(12, 0.3, 4), M(0x8a8178), 0, -2.3, 1);
    const cv = document.createElement('canvas'); cv.width = CW; cv.height = CH; const cx = cv.getContext('2d'); const img = cx.createImageData(CW, CH);
    const tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.sRGBEncoding;
    const wall = mesh(new THREE.PlaneGeometry(WW, WH), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95 }), 0, 0, 0);
    label('水泥牆', new THREE.Vector3(-3.4, 1.8, 0));
    // 模板（紙板，縫是透明的）
    const sv = document.createElement('canvas'); sv.width = CW; sv.height = CH; const sx = sv.getContext('2d');
    const stex = new THREE.CanvasTexture(sv); stex.encoding = THREE.sRGBEncoding;
    const board = mesh(new THREE.PlaneGeometry(WW, WH), new THREE.MeshStandardMaterial({ map: stex, transparent: true, alphaTest: 0.5, roughness: 0.9, side: THREE.DoubleSide }), 0, 0, 0.12);
    const boardLab = label('紙板模板', new THREE.Vector3(3.2, 1.75, 0.2));
    // 噴罐
    const can = new THREE.Group(); scene.add(can);
    mesh(new THREE.CylinderGeometry(0.28, 0.28, 1.1, 20), M(0xff5a1f, { metalness: 0.4, roughness: 0.35 }), 0, 0, 0, can).rotation.x = Math.PI / 2;
    const nozzle = mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.2, 10), M(0x222222), 0, 0, -0.65, can); nozzle.rotation.x = Math.PI / 2;
    const dropG = new THREE.SphereGeometry(1, 6, 4), dropM = new THREE.MeshBasicMaterial({ color: 0x1b2a6b });
    const drops = new THREE.InstancedMesh(dropG, dropM, 200); scene.add(drops); const drp = []; const o3 = new THREE.Object3D();
    const X0 = -3, X1 = 3, Y0 = -1.2, Y1 = 1.2; // 模板開孔區
    const NOZ = [['coarse', '粗噴罐', 1.0, 1, '1975'], ['fine', '細噴嘴', 0.6, 3, '1990'], ['air', '噴筆', 0.35, 8, '2002']];
    const EXTRA = 3; // 第二張模板＋對位的額外成本
    const ROUNDS = [{ p: 1.6, y: '1975' }, { p: 0.7, y: '1990' }, { p: 0.36, y: '2002' }, { p: 0.2, y: '2012' }];
    const contrastOf = (lam, NA, p) => { const sg = 0.2 * lam / NA; return Math.min(1, 1.27 * Math.exp(-2 * Math.PI * Math.PI * sg * sg / (p * p))); };
    const costOf = (n, two) => two ? 2 * n[3] + EXTRA : n[3];
    const minCost = p => { let b = 1e9; NOZ.forEach(n => [0, 1].forEach(two => { if (contrastOf(n[2], 0.9, two ? 2 * p : p) >= 0.3) b = Math.min(b, costOf(n, two)); })); return b; };
    let ri = 0, S; const res = [];
    side.innerHTML = `<div class="st">第 3 站暖身 · 巷口的牆</div><h2>噴漆模板</h2>
      <div class="task" id="wTask"></div>
      <div class="ctl"><label>噴嘴</label>${seg('wNoz', NOZ.map(n => [n[0], `${n[1]}<br><small>$${n[3]}</small>`]), 'coarse')}</div>
      ${sl('wNA', '離牆距離（越右越近）', 0.3, 0.9, 0.05, 0.5)}
      <div class="ctl"><label>模板</label>${seg('wTwo', [['0', '一張'], ['1', `拆成兩張<br><small>+$${EXTRA} 對位</small>`]], '0')}</div>
      ${readouts([['wCost', '這次花費'], ['wPass', '進度']])}
      <div class="ctl"><label>噴漆覆蓋</label><div class="meter"><i id="wCov"></i></div></div>
      <p style="font-size:14px;color:var(--mute)">設定好之後，直接在牆上按住拖曳噴漆。噴滿就會自動撕開模板。</p>`;
    let noz = NOZ[0], NA = 0.5, two = 0;
    bindSeg('wNoz', v => { noz = NOZ.find(n => n[0] === v); reset(); });
    bindSl('wNA', v => (v * 10).toFixed(1) + ' 步', v => { NA = v; reset(); });
    bindSeg('wTwo', v => { two = +v; reset(); });
    const prof = new Float32Array(CW), cov = new Float32Array(CW / 4 * CH / 4), paint = new Float32Array(CW * CH), keep = new Uint8Array(CW * CH);
    const noise = new Float32Array(CW * CH); for (let i = 0; i < noise.length; i++) noise[i] = Math.random();
    // 平滑雜訊（讓斷線看起來像真的）
    for (let k = 0; k < 2; k++) for (let i = CW + 1; i < noise.length - CW - 1; i++) noise[i] = (noise[i] * 2 + noise[i - 1] + noise[i + 1] + noise[i - CW] + noise[i + CW]) / 6;
    const inR = (x, y) => x >= X0 && x <= X1 && y >= Y0 && y <= Y1;
    function mask(x, pass) {
      if (x < X0 || x > X1) return 0;
      const p = ROUNDS[ri].p, u = x - X0;
      if (!two) return (u / p) % 1 < 0.5 ? 1 : 0;
      const q = (u / (2 * p)) % 1; return pass === 0 ? (q < 0.25 ? 1 : 0) : (q >= 0.5 && q < 0.75 ? 1 : 0);
    }
    function build(pass) {
      const sg = 0.2 * noz[2] / NA * PX, K = Math.ceil(sg * 3), w = []; let ws = 0;
      for (let k = -K; k <= K; k++) { const v = Math.exp(-k * k / (2 * sg * sg)); w.push(v); ws += v; }
      const m = new Float32Array(CW); for (let i = 0; i < CW; i++) m[i] = mask(i / PX - WW / 2 + 0.5 / PX, pass);
      for (let i = 0; i < CW; i++) { let s = 0; for (let k = -K; k <= K; k++) { const j = i + k; if (j >= 0 && j < CW) s += m[j] * w[k + K]; } prof[i] = s / ws; }
      // 模板圖
      sx.clearRect(0, 0, CW, CH); sx.fillStyle = '#b89a6c'; sx.fillRect(0, 0, CW, CH);
      sx.fillStyle = 'rgba(0,0,0,0.08)'; for (let i = 0; i < 40; i++) sx.fillRect(Math.random() * CW, Math.random() * CH, 30, 1);
      for (let i = 0; i < CW; i++) for (let j = Math.round((WH / 2 - Y1) * PX); j < Math.round((WH / 2 - Y0) * PX); j++) if (m[i]) sx.clearRect(i, j, 1, 1);
      stex.needsUpdate = true;
    }
    function reset() {
      if (!S || S.phase === 'reveal') return;
      S.pass = 0; S.phase = 'spray'; paint.fill(0); keep.fill(0); cov.fill(0); build(0);
      board.position.set(0, 0, 0.12); board.rotation.set(0, 0, 0); board.visible = true; boardLab.hidden = false;
      $('#wCov').style.width = '0%'; setT('wCost', '$' + costOf(noz, two)); setT('wPass', two ? '第 1 張模板' : '單張模板'); draw();
    }
    function setup() {
      const r = ROUNDS[ri];
      S = { phase: 'spray', pass: 0, fails: 0, spraying: false, at: null };
      $('#wTask').innerHTML = `${r.y} 年的工單（${ri + 1}/${ROUNDS.length}）：條紋間距 <b>${r.p} 公分</b>。用最便宜的方法噴出清楚的條紋。`;
      reset();
    }
    function draw() {
      const d = img.data;
      for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) {
        const k = j * CW + i, x = i / PX - WW / 2, y = WH / 2 - j / PX;
        let v = paint[k]; if (keep[k]) v = 1;
        const base = 205 + noise[k] * 30;
        d[k * 4] = base - v * (base - 30); d[k * 4 + 1] = base - v * (base - 45); d[k * 4 + 2] = base - v * (base - 115); d[k * 4 + 3] = 255;
      }
      cx.putImageData(img, 0, 0); tex.needsUpdate = true;
    }
    function spray(dt) {
      if (!S.at) return;
      const cxp = (S.at.x + WW / 2) * PX / 4, cyp = (WH / 2 - S.at.y) * PX / 4, R = 0.55 * PX / 4;
      for (let j = Math.max(0, Math.floor(cyp - 2.5 * R)); j < Math.min(CH / 4, cyp + 2.5 * R); j++)
        for (let i = Math.max(0, Math.floor(cxp - 2.5 * R)); i < Math.min(CW / 4, cxp + 2.5 * R); i++) {
          const q = j * CW / 4 + i; cov[q] = Math.min(1.1, cov[q] + 3.2 * dt * Math.exp(-((i - cxp) ** 2 + (j - cyp) ** 2) / (2 * R * R)));
        }
      for (let j = 0; j < CH; j++) for (let i = 0; i < CW; i++) {
        const x = i / PX - WW / 2, y = WH / 2 - j / PX; if (!inR(x, y)) continue;
        const c = Math.min(1, cov[(j >> 2) * CW / 4 + (i >> 2)]), k = j * CW + i;
        paint[k] = Math.max(paint[k], c * prof[i]);
      }
      // 覆蓋率
      let s = 0, n = 0; for (let j = Math.ceil((WH / 2 - Y1) * PX / 4); j < (WH / 2 - Y0) * PX / 4; j++) for (let i = Math.ceil((X0 + WW / 2) * PX / 4); i < (X1 + WW / 2) * PX / 4; i++) { s += Math.min(1, cov[j * CW / 4 + i]); n++; }
      const f = s / n; $('#wCov').style.width = (f * 100) + '%';
      draw();
      if (f > 0.93) passDone();
    }
    function passDone() {
      S.spraying = false;
      // 撕模板：只留下超過門檻的漆（加上一點隨機，對比低時就會斷斷續續）
      let pm = 0; for (let i = 0; i < CW; i++) pm = Math.max(pm, prof[i]);
      for (let k = 0; k < paint.length; k++) { if (paint[k] + (noise[k] - 0.5) * 0.55 * pm > 0.5 * pm && paint[k] > 0.05) keep[k] = 1; }
      paint.fill(0);
      if (two && S.pass === 0) { S.pass = 1; cov.fill(0); build(1); draw(); setT('wPass', '第 2 張模板'); toast('第一張完成，換第二張模板（錯開半格）'); beep(700, 0.08); return; }
      S.phase = 'reveal'; boardLab.hidden = true; S.peel = 0;
      const C = contrastOf(noz[2], NA, two ? 2 * ROUNDS[ri].p : ROUNDS[ri].p), ok = C >= 0.3;
      draw();
      laterRound(() => {
        const mc = minCost(ROUNDS[ri].p), cost = costOf(noz, two);
        if (ok) {
          const sc = (0.55 + 0.45 * mc / cost) * Math.pow(0.85, S.fails); res.push(sc);
          beep(880, 0.15); toast(cost === mc ? '條紋很清楚，花的錢也最少' : `條紋清楚。其實 $${mc} 就做得到`, 2600);
          laterRound(() => { ri++; if (ri < ROUNDS.length) setup(); else { const a = res.reduce((x, y) => x + y, 0) / ROUNDS.length; warmDone(a, `四張工單平均 ${Math.round(a * 100)} 分。最後那張一定要拆成兩張模板才噴得出來。`); } }, 2400);
        } else {
          S.fails++; beep(260, 0.25, 'sawtooth');
          toast(C < 0.1 ? '糊成一片，完全看不出條紋。噴嘴太粗或離太遠' : '條紋斷斷續續，對比不夠', 2600);
          laterRound(() => { S.phase = 'spray'; reset(); }, 2600);
        }
      }, 1100);
    }
    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -0.0);
    G.ptr = {
      down(e) { if (S.phase !== 'spray') return; S.spraying = true; S.at = rayPlane(e, plane); },
      move(e) { const p = rayPlane(e, plane); if (p) { S.at = p; } },
      up() { S.spraying = false; },
    };
    setup();
    this.update = (dt, t) => {
      const dz = 0.9 + (0.9 - NA) * 5;
      if (S.at) can.position.lerp(new THREE.Vector3(S.at.x + 0.6, S.at.y + 0.4, dz + 0.6), 1 - Math.exp(-dt * 14));
      can.rotation.y = 0.35; can.rotation.x = -0.25;
      if (S.spraying && S.phase === 'spray') {
        spray(dt);
        for (let k = 0; k < 6; k++) drp.push({ p: nozzle.getWorldPosition(new THREE.Vector3()), v: new THREE.Vector3(S.at.x, S.at.y, 0).sub(nozzle.getWorldPosition(new THREE.Vector3())).add(new THREE.Vector3(gauss() * 0.25, gauss() * 0.25, 0)).multiplyScalar(3), s: noz[2] * 0.06 });
      }
      while (drp.length > 200) drp.shift();
      drp.forEach((q, i) => { q.p.addScaledVector(q.v, dt); if (q.p.z < 0.15) q.p.z = 99; });
      for (let i = 0; i < 200; i++) { const q = drp[i]; if (q && q.p.z < 50) { o3.position.copy(q.p); o3.scale.setScalar(q.s); } else o3.scale.setScalar(0); o3.updateMatrix(); drops.setMatrixAt(i, o3.matrix); }
      drops.instanceMatrix.needsUpdate = true;
      if (S.phase === 'reveal' && board.visible) { S.peel += dt; board.position.set(S.peel * 3, S.peel * 2, 0.12 + S.peel * 4); board.rotation.z = -S.peel * 0.8; if (S.peel > 1.4) board.visible = false; }
    };
  },
};
