// 第 3 站：微影（Abbe 繞射成像、k1、DOF、多重曝光）
G.stages.push({
  name: '微影', place: '黃光室', title: '讓繞射光進得了鏡頭',
  intro: `<p>微影的步驟是：晶圓塗光阻、軟烤，把光罩上的圖案縮小 4 倍投影上去，曝後烤，再顯影。黃光室的燈是黃的，因為光阻只對藍光和紫外光有反應。</p>
  <p>光穿過光罩上週期 p 的線條，會分成好幾道光（0 級、±1 級……），偏折角滿足 sin θ = mλ/p，鏡頭只收得到 sin θ ≤ NA 的那幾道。只有 0 級進得去的話，晶圓上就是一片均勻的亮，什麼圖案都印不出來。</p>
  <p>關卡從 1976 年開始，一路到現在。每個年代能用的光源和技術不一樣，挑一組印得出來、又最便宜的，最後再對焦曝光。</p>`,
  hist: [
    ['1957', '「光微影」這個詞誕生', 'Jay Lathrop 與 James Nall 在美國陸軍實驗室，用顯微鏡反過來把圖案縮小曝在光阻上，並申請專利。'],
    ['1978', '第一台商用步進機', 'GCA 推出 DSW 4800：一次只曝一小塊，再「步進」到下一格。這種做法沿用至今，後來演進成邊掃描邊曝光的掃描機。'],
    ['1982', '化學放大光阻', 'IBM 的伊藤洋、Grant Willson 與 Jean Fréchet 發明了化學放大光阻：一個光子產生的酸能催化上百次反應，深紫外光微影才變得可行。'],
  ],
  init() {
    newScene(0xe9c66b);
    scene.fog = new THREE.Fog(0xe9c66b, 26, 60);
    snapOrb({ x: 0, y: 4.2, z: 0.6, r: 23, th: 0.7, ph: 1.3, min: 8, max: 36 });
    const TOOLS = [
      { id: 'g', n: 'g-line', d: '汞燈 436 nm', lam: 436, na: [0.2, 0.45], y: 1975, c: 1, col: 0x6b6bff },
      { id: 'i', n: 'i-line', d: '汞燈 365 nm', lam: 365, na: [0.4, 0.65], y: 1990, c: 2, col: 0x9a4bff },
      { id: 'krf', n: 'KrF', d: '準分子 248 nm', lam: 248, na: [0.5, 0.8], y: 1996, c: 4, col: 0xc04bea },
      { id: 'arf', n: 'ArF 乾式', d: '193 nm', lam: 193, na: [0.6, 0.93], y: 2001, c: 7, col: 0xe24bc8 },
      { id: 'arfi', n: 'ArF 浸潤', d: '193 nm＋水', lam: 193, na: [0.85, 1.35], y: 2007, c: 10, col: 0xe24bc8 },
      { id: 'euv', n: 'EUV', d: '13.5 nm', lam: 13.5, na: [0.33, 0.33], y: 2019, c: 28, col: 0xff4f8a },
      { id: 'hna', n: 'High-NA EUV', d: '13.5 nm', lam: 13.5, na: [0.55, 0.55], y: 2025, c: 45, col: 0xff4f8a },
    ];
    const PATS = [{ id: 'single', n: '單次曝光', k: 1, f: 1, y: 0, ex: 1 }, { id: 'lele', n: '雙重曝光 LELE', k: 2, f: 2.5, y: 2012, ex: 2 }, { id: 'saqp', n: '四重 SAQP', k: 4, f: 4.2, y: 2016, ex: 1 }];
    const ROUNDS = [
      { y: 1976, node: '3 µm', p: 6000, k1: 0.8, note: '投影式曝光正在取代接觸式曝光。Perkin-Elmer 的 Micralign（1973）用反射鏡投影整片光罩，光罩不再碰到晶圓，壽命大增。' },
      { y: 1997, node: '0.25 µm', p: 500, k1: 0.5, note: '這一代開始用 KrF 準分子雷射，搭配化學放大光阻進入量產。看看舊的汞燈還撐不撐得住。' },
      { y: 2009, node: '40 nm', p: 100, k1: 0.3, note: '乾式 ArF 的 NA 已經逼近 1。林本堅（台積電）主張在鏡頭和晶圓之間加一層水（n = 1.44），讓 NA 可以超過 1。' },
      { y: 2014, node: '16/14 nm', p: 64, k1: 0.28, note: 'EUV 還沒準備好。一次曝光印不出來的話，就把圖案拆成兩張光罩，曝兩次。' },
      { y: 2020, node: '5 nm', p: 30, k1: 0.27, note: 'ASML 的 EUV 在 2019 年進入量產：用雷射打碎錫滴產生電漿，放出 13.5 nm 的光，全程走反射鏡。' },
      { y: 2026, node: '2 nm 之後', p: 18, k1: 0.27, note: 'High-NA EUV（NA 0.55）：第一台 EXE:5000 在 2023 年底交給 Intel，一台售價約 3.5 億歐元。' },
    ];
    const a = m => m === 0 ? 0.5 : Math.sin(Math.PI * m / 2) / (Math.PI * m); // 50% 線寬光柵的繞射振幅
    function image(lam, NA, pe, oai, N = 160) {
      const s = oai ? Math.min(lam / (2 * pe), 0.92 * NA) : 0;
      const poles = oai ? [s, -s] : [0];
      const I = new Float32Array(N); const orders = [];
      for (const q of poles) {
        const ms = []; for (let m = -9; m <= 9; m++) { const u = m * lam / pe + q; orders.push({ m, u, ok: Math.abs(u) <= NA + 1e-9, q }); if (Math.abs(u) <= NA + 1e-9 && a(m) !== 0) ms.push(m); }
        for (let i = 0; i < N; i++) { const x = 3 * i / (N - 1); let re = 0, im = 0; for (const m of ms) { re += a(m) * Math.cos(2 * Math.PI * m * x); im += a(m) * Math.sin(2 * Math.PI * m * x); } I[i] += (re * re + im * im) / poles.length; }
      }
      let mx = 0, mn = 9; for (const v of I) { mx = Math.max(mx, v); mn = Math.min(mn, v); }
      return { I, mx, mn, C: (mx - mn) / (mx + mn), orders, s };
    }
    function judge(r, tool, NA, oai, pat) {
      const pe = r.p * pat.k, img = image(tool.lam, NA, pe, oai), k1 = (pe / 2) * NA / tool.lam;
      const dof = 0.5 * tool.lam / (NA * NA);
      return { pe, img, k1, dof, ok: img.C >= 0.3 && k1 >= r.k1 - 1e-6, cost: tool.c * pat.f };
    }
    function minCost(r) {
      let best = 1e9;
      for (const t of TOOLS) if (t.y <= r.y) for (const p of PATS) if (p.y <= r.y) for (const o of [false, r.y >= 1992]) for (let na = t.na[0]; na <= t.na[1] + 1e-9; na += 0.01) { const j = judge(r, t, na, o, p); if (j.ok) { best = Math.min(best, j.cost); break; } }
      return best;
    }

    // 3D 機台
    const frame = new THREE.Group(); scene.add(frame);
    const steel = M(0xe8eaec, { metalness: 0.5, roughness: 0.35 });
    [[-4.2, -3], [4.2, -3], [-4.2, 3], [4.2, 3]].forEach(([x, z]) => mesh(new THREE.BoxGeometry(0.3, 10, 0.3), steel, x, 4.5, z, frame));
    mesh(new THREE.BoxGeometry(9, 0.5, 6.4), M(0x50565d, { metalness: 0.6 }), 0, -0.6, 0, frame);
    const srcMat = M(0x222222, { emissive: 0x9a4bff, emissiveIntensity: 1.5 });
    const src = mesh(new THREE.BoxGeometry(2.4, 0.9, 1.6), srcMat, 0, 9.3, 0);
    const srcLab = label('光源', src, [1.9, 0.3, 0]);
    const reticle = mesh(new THREE.BoxGeometry(3.2, 0.08, 3.2), M(0xffffff, {
      map: canvasTex(256, 256, (x, w, h) => { x.fillStyle = '#d9eef5'; x.fillRect(0, 0, w, h); x.fillStyle = '#2c3036'; for (let i = 0; i < 16; i++) x.fillRect(i * w / 16, 24, w / 32, h - 48); }), transparent: true, opacity: 0.92, roughness: 0.1,
    }), 0, 7.2, 0);
    label('光罩（4× 縮小）', reticle, [2.4, 0.2, 0]);
    const LY = 4, K = 1.9;
    const glass = mesh(new THREE.CylinderGeometry(3.1, 3.1, 0.5, 64), M(0xcfe9ff, { transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0 }), 0, LY, 0);
    mesh(new THREE.CylinderGeometry(3.35, 3.35, 2.8, 64, 1, true), M(0x9ea5ad, { metalness: 0.7, roughness: 0.3, side: THREE.DoubleSide, transparent: true, opacity: 0.35 }), 0, LY - 0.4, 0);
    let iris = null;
    const lensLab = label('投影鏡頭', glass, [3.6, 0.6, 0]);
    const water = mesh(new THREE.CylinderGeometry(1.6, 1.6, 0.35, 48), M(0x4aa3e0, { transparent: true, opacity: 0.45, roughness: 0.05 }), 0, 0.75, 0);
    const waterLab = label('浸潤水層', water, [2.2, 0, 0]);
    const wafer = mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.06, 64), M(0x8b8fb8, { metalness: 0.6, roughness: 0.2 }), 0, 0.3, 0);
    mesh(new THREE.BoxGeometry(6.4, 0.3, 6.4), M(0x2f3439, { metalness: 0.5 }), 0, 0.1, 0);
    label('晶圓（已塗光阻）', wafer, [-3.4, 0, -1.6]);
    const beams = new THREE.Group(); scene.add(beams);
    // 空間影像（aerial image）
    const NX = 160, img3 = new THREE.PlaneGeometry(4.4, 1.6, NX - 1, 1); img3.rotateX(-Math.PI / 2);
    img3.setAttribute('color', new THREE.BufferAttribute(new Float32Array(NX * 2 * 3), 3));
    const imgMesh = mesh(img3, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.5, metalness: 0 }), 0, 0.45, 2.9);
    const thr = mesh(new THREE.PlaneGeometry(4.6, 1.8), new THREE.MeshBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }), 0, 0.45, 2.9); thr.rotation.x = -Math.PI / 2;
    label('晶圓上的光強分布', imgMesh, [0, 1.4, 0.4]);
    label('光阻感光門檻', thr, [3.2, 0.1, 0]);

    let ri = 0, res = [], S;
    function setupRound() {
      const r = ROUNDS[ri];
      const avail = TOOLS.filter(t => t.y <= r.y);
      S = { r, tool: avail[0], NA: avail[0].na[0], oai: false, pat: PATS[0], fails: 0, miss: 0, phase: 'set', min: minCost(r) };
      side.innerHTML = `<div class="st">第 3 站 · 黃光室 · ${ri + 1}/${ROUNDS.length}</div><h2>${r.y} 年 · ${r.node}</h2>
        <div class="task">要印出週期 <b>${r.p >= 1000 ? (r.p / 1000) + ' µm' : r.p + ' nm'}</b> 的線條（線寬是一半）。這個年代的製程控制只撐得到 <b>k₁ ≥ ${r.k1}</b>。<br><small>${r.note}</small></div>
        <div class="ctl"><label>光源</label>${seg('lTool', TOOLS.map(t => [t.id, `${t.n}<br><small>${t.d}</small>`, t.y > r.y]), S.tool.id)}</div>
        ${sl('lNA', '數值孔徑 NA', S.tool.na[0], S.tool.na[1], 0.01, S.NA)}
        <div class="ctl"><label>照明方式</label>${seg('lIll', [['conv', '一般照明'], ['oai', '離軸照明（雙極）', r.y < 1992]], 'conv')}</div>
        <div class="ctl"><label>圖案分割</label>${seg('lPat', PATS.map(p => [p.id, p.n, p.y > r.y]), 'single')}</div>
        <canvas class="ch" id="lPupil" style="height:170px"></canvas>
        ${readouts([['lK1', 'k₁ = 半週期 × NA / λ'], ['lC', '影像對比'], ['lDOF', '焦深 DOF'], ['lCost', '每層成本']])}
        <div id="lFocus" style="display:none"><p style="margin:6px 0 0"><strong>對焦：</strong>白點進到綠色焦深窗時，按 <kbd>空白鍵</kbd> 或下方按鈕。NA 越大，窗越窄。</p><div id="focus"><div class="win"></div><div class="dot"></div></div></div>
        <button class="go" id="lGo">曝光</button>
        <div class="why">上方圓圈是鏡頭的光瞳，半徑等於 NA；點是各繞射級次的位置 mλ/p，實心的代表進了鏡頭。至少要兩道光（例如 0 級和 ±1 級）進來互相干涉，晶圓上才會出現明暗條紋。離軸照明把入射光斜打，讓 0 級和 −1 級對稱地落在光瞳裡，可印的週期因此縮小一半。</div>`;
      bindSeg('lTool', v => { S.tool = TOOLS.find(t => t.id === v); const n = $('#lNA'); n.min = S.tool.na[0]; n.max = S.tool.na[1]; n.value = S.tool.na[0]; n.disabled = S.tool.na[0] === S.tool.na[1]; n.dispatchEvent(new Event('input')); });
      bindSl('lNA', v => v.toFixed(2), v => { S.NA = v; refresh(); });
      bindSeg('lIll', v => { S.oai = v === 'oai'; refresh(); });
      bindSeg('lPat', v => { S.pat = PATS.find(p => p.id === v); refresh(); });
      $('#lGo').onclick = expose;
      G.key = (e, d) => { if (d && e.code === 'Space') { e.preventDefault(); $('#lGo').click(); } };
      refresh();
    }
    function refresh() {
      const j = judge(S.r, S.tool, S.NA, S.oai, S.pat); S.j = j;
      setT('lK1', j.k1.toFixed(2)); setT('lC', (j.img.C * 100).toFixed(0) + ' %'); setT('lDOF', j.dof >= 1000 ? (j.dof / 1000).toFixed(1) + ' µm' : j.dof.toFixed(0) + ' nm'); setT('lCost', j.cost.toFixed(0));
      document.getElementById('lK1').style.color = j.k1 >= S.r.k1 ? '' : 'var(--bad)';
      document.getElementById('lC').style.color = j.img.C >= 0.3 ? 'var(--ok)' : 'var(--bad)';
      // 光源顏色
      srcMat.emissive.setHex(S.tool.col); srcLab.el.textContent = `${S.tool.n} 光源`;
      const euv = S.tool.lam < 20; lensLab.el.textContent = euv ? '反射式光學（示意為等效光瞳）' : '投影鏡頭';
      water.visible = S.tool.id === 'arfi'; waterLab.hidden = !water.visible;
      // 光圈
      if (iris) { iris.geometry.dispose(); scene.remove(iris); }
      iris = mesh(new THREE.RingGeometry(S.NA * K, 3.3, 64), M(0x1d2024, { side: THREE.DoubleSide, metalness: 0.4 }), 0, LY + 0.27, 0); iris.rotation.x = -Math.PI / 2;
      // 繞射光束
      beams.children.forEach(b => b.geometry.dispose()); beams.clear();
      const okMat = new THREE.MeshBasicMaterial({ color: S.tool.col, transparent: true, opacity: 0.85 }); okMat.userData.ok = 1;
      const noMat = new THREE.MeshBasicMaterial({ color: 0x5a3b3b, transparent: true, opacity: 0.4 });
      const top = new THREE.Vector3(0, 9, 0), mk = new THREE.Vector3(0, 7.2, 0), foc = new THREE.Vector3(0, 0.36, 0);
      const poles = S.oai ? [j.img.s, -j.img.s] : [0];
      poles.forEach(q => beam(new THREE.Vector3(-q * K * 0.9, 9, 0), mk, 0.05, okMat, beams));
      for (const o of j.img.orders) {
        if (Math.abs(o.m) > 5 || a(o.m) === 0) continue;
        const x = clamp(o.u * K, -4.2, 4.2), hit = new THREE.Vector3(x, LY + 0.27, 0);
        beam(mk, hit, o.m === 0 ? 0.05 : 0.035, o.ok ? okMat : noMat, beams);
        if (o.ok) beam(hit, foc, 0.03, okMat, beams);
      }
      // 空間影像
      const pos = img3.attributes.position, col = img3.attributes.color, I = j.img.I, mx = Math.max(j.img.mx, 0.3);
      const thrL = 0.5 * (j.img.mx + j.img.mn);
      for (let i = 0; i < NX; i++) for (let row = 0; row < 2; row++) {
        const k = row * NX + i, v = I[i] / mx; pos.setY(k, v * 1.1);
        const on = I[i] > thrL && j.img.C >= 0.3; col.setXYZ(k, on ? 1 : 0.35, on ? 0.55 : 0.32, on ? 0.2 : 0.42);
      }
      pos.needsUpdate = true; col.needsUpdate = true; img3.computeVertexNormals();
      thr.position.y = 0.45 + thrL / mx * 1.1;
      drawPupil(j);
    }
    function drawPupil(j) {
      const [x, w, h] = hidpi($('#lPupil')); x.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2 + 4, Rr = Math.min(h * 0.38, w * 0.2), sc = Rr / S.NA;
      x.fillStyle = '#fff4dc'; x.beginPath(); x.arc(cx, cy, Rr, 0, 7); x.fill(); x.strokeStyle = '#16181b'; x.lineWidth = 1.5; x.stroke();
      x.font = '12px "IBM Plex Mono",monospace'; x.fillStyle = '#5c636b'; x.fillText('光瞳 NA = ' + S.NA.toFixed(2), 6, 14);
      x.fillText(`每次曝光的週期 ${j.pe >= 1000 ? (j.pe / 1000).toFixed(1) + ' µm' : j.pe + ' nm'}`, 6, 30);
      const polesSeen = {};
      for (const o of j.img.orders) {
        if (a(o.m) === 0) continue; const px = cx + o.u * sc; if (px < -10 || px > w + 10) continue;
        const py = cy + (o.q > 0 ? -8 : o.q < 0 ? 8 : 0);
        x.beginPath(); x.arc(px, py, 6, 0, 7);
        if (o.ok) { x.fillStyle = o.q < 0 ? '#0f6e8c' : '#ff5a1f'; x.fill(); } else { x.strokeStyle = '#b7bcc2'; x.lineWidth = 1.5; x.stroke(); }
        if (Math.abs(o.m) <= 1 && !polesSeen[o.m + '' + o.q]) { polesSeen[o.m + '' + o.q] = 1; x.fillStyle = '#16181b'; x.fillText((o.m > 0 ? '+' : '') + o.m, px - 6, py + (o.q > 0 ? -12 : 22)); }
      }
    }
    // 對焦小遊戲
    let F = null;
    function expose() {
      if (S.phase === 'done') return;
      if (S.phase === 'focus') { if (Number.isFinite(F?.pos)) shoot(); return; }
      const j = S.j;
      if (j.img.C < 0.3) { S.fails++; beep(200, .25, 'square'); toast('只有 0 級光進到鏡頭：晶圓上一片均勻的亮光，圖案完全消失', 3200); return; }
      if (j.k1 < S.r.k1) { S.fails++; beep(200, .25, 'square'); toast(`k₁ = ${j.k1.toFixed(2)}，低於 ${S.r.y} 年製程能控制的 ${S.r.k1}，線寬變異太大`, 3200); return; }
      const w = clamp(0.08 + 0.12 * j.dof / (j.pe / 2), 0.09, 0.42);
      F = { w, t: rnd(0, 6), left: S.pat.ex, sp: 2.2 + ri * 0.35 };
      S.phase = 'focus'; $('#lFocus').style.display = ''; $('#lGo').textContent = `對焦並曝光（剩 ${F.left} 次）`;
      const win = $('#focus .win'); win.style.left = (50 - w * 50) + '%'; win.style.width = (w * 100) + '%';
      side.querySelectorAll('.seg button, input').forEach(b => b.disabled = true);
      $('#lFocus').scrollIntoView({ block: 'nearest' });
    }
    function shoot() {
      const p = F.pos;
      if (Math.abs(p) <= F.w) {
        F.left--; beep(990, .08); toast(F.left ? '曝光成功，換第二張光罩並對準' : '曝光完成'); flash = 1;
        if (!F.left) { S.phase = 'done'; $('#lGo').disabled = true; const sc = clamp(0.55 + 0.45 * S.min / S.j.cost - 0.12 * S.fails - 0.07 * S.miss, 0.1, 1); res.push({ sc, r: S.r, tool: S.tool, pat: S.pat, oai: S.oai, NA: S.NA, cost: S.j.cost, min: S.min }); laterRound(next, 1300); }
        else { F.pos = null; $('#lGo').textContent = `對焦並曝光（剩 ${F.left} 次）`; }
      } else { S.miss++; beep(180, .2, 'sawtooth'); toast('失焦！影像糊掉了，重新曝光'); }
    }
    function next() { ri++; if (ri < ROUNDS.length) setupRound(); else end(); }
    let flash = 0;
    setupRound();
    this.update = (dt, t) => {
      src.rotation.y += dt * 0.2;
      if (S.phase === 'focus' && F) {
        F.t += dt * F.sp; F.pos = Math.sin(F.t) * 0.78 + Math.sin(F.t * 2.7 + 1) * 0.2;
        const d = $('#focus .dot'); if (d) d.style.left = (50 + F.pos * 50) + '%';
        wafer.position.y = 0.3 + F.pos * 0.12; imgMesh.position.y = 0.45 + F.pos * 0.12;
      }
      flash = Math.max(0, flash - dt * 2);
      srcMat.emissiveIntensity = 1.3 + flash * 4 + Math.sin(t * 6) * 0.1;
      beams.children.forEach(b => b.material.opacity = b.material.userData.ok ? 0.6 + flash * 0.4 : 0.35);
    };
    const end = () => {
      const score = res.reduce((s, q) => s + q.sc, 0) / res.length;
      finish(score, res.map(q => [`${q.r.y} ${q.r.node}`, q.sc]),
        `<p>你的選擇：${res.map(q => `${q.r.y}：${q.tool.n} NA ${q.NA.toFixed(2)}${q.oai ? '＋離軸' : ''}${q.pat.k > 1 ? '＋' + q.pat.n : ''}（成本 ${q.cost.toFixed(0)}，最低可行 ${q.min.toFixed(0)}）`).join('；')}。</p>
        <p>解析度公式是 CD = k₁·λ/NA，所以能做的就三件事：換更短的波長 λ（436 → 365 → 248 → 193 → 13.5 nm）、加大 NA（浸潤式把 NA 推過 1）、壓低 k₁（離軸照明、相位移光罩、OPC、多重曝光）。副作用是焦深 DOF ∝ λ/NA² 跟著變淺，對焦和晶圓平坦度越來越難顧，後面要做 CMP，有一部分就是為了這個。</p>
        <p>現在線寬要求沒那麼高的圖層，還是用 i-line 和 KrF 在曝，因為便宜。</p>`,
        [['2006', '浸潤式微影量產', 'ASML 與 Nikon 推出 193 nm 浸潤式掃描機。林本堅的構想讓 193 nm 一路撐到 7 nm 世代。'],
         ['2019', 'EUV 進入量產', '台積電 N7+ 與三星 7LPP 首度在量產中使用 EUV。從研究到量產，花了將近 30 年。']]);
    };
  },
});
