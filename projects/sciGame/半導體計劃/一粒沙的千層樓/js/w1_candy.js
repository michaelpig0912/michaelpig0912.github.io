// 暖身 1：用筷子拉麥芽糖 → 柴可拉斯基拉晶
G.stages[0].warm = {
  title: '用筷子拉一根麥芽糖',
  hint: '按住空白鍵或「拉快」按鈕',
  intro: `<p>廟口賣麥芽糖的老闆，會把筷子插進一鍋熱糖裡，往上一提，拉出一根金黃色的糖棒。</p>
  <p>拉得快，糖棒就細；拉得慢，就粗。鍋底的火會自己忽大忽小，火大的時候糖比較稀，拉出來也會細一點。</p>
  <p>畫面上有一個半透明的模子。先拉一段細細的頸，再慢慢放寬，最後拉成一根粗細一致的糖棒。拉太細的話，糖絲會斷。</p>`,
  map: [
    ['一鍋熱麥芽糖', '1414 °C 的矽熔湯'],
    ['筷子尖沾的那一點糖', '晶種，一小塊原子排得很整齊的單晶矽'],
    ['拉快變細、拉慢變粗', '拉速越快，晶棒直徑越小'],
    ['火變大，糖棒變細', '熔湯越熱，固液界面往上退，直徑變小'],
    ['先拉一段細頸', 'Dash 縮頸法，差排會從細頸的側面跑出去'],
    ['整根粗細一致', '直徑要均勻，切出來的晶圓才會一樣大'],
  ],
  limit: '拉出來的麥芽糖還是黏黏的，分子沒有固定的排列。矽是在固液交界一層一層結晶，原子照著晶種的排法接上去，所以整根晶棒是同一顆晶體。',
  init() {
    const L = newScene(0x241a14); scene.fog = null;
    L.hemi.intensity = 0.5;
    snapOrb({ x: 0, y: 2.6, z: 0, r: 12, th: 0.35, ph: 1.38, min: 7, max: 22 });
    // 爐子與鍋
    mesh(new THREE.CylinderGeometry(3.4, 3.6, 1.6, 48), M(0x3b3f44, { metalness: 0.5, roughness: 0.5 }), 0, -1.9, 0);
    const pot = mesh(new THREE.CylinderGeometry(2.6, 2.3, 1.6, 48, 1, true), M(0x8c6a4a, { metalness: 0.6, roughness: 0.35, side: THREE.DoubleSide }), 0, -0.5, 0);
    label('一鍋熱麥芽糖', pot, [2.6, 0.4, 0]);
    const syrupMat = M(0xa85a08, { emissive: 0x4a1a00, emissiveIntensity: 0.5, roughness: 0.12, metalness: 0.15 });
    const syrup = mesh(new THREE.CircleGeometry(2.5, 48), syrupMat, 0, 0.1, 0); syrup.rotation.x = -Math.PI / 2;
    const flames = [];
    for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; const f = mesh(new THREE.ConeGeometry(0.16, 0.6, 8), new THREE.MeshBasicMaterial({ color: 0x4aa8ff, transparent: true, opacity: 0.85 }), Math.cos(a) * 1.6, -1.25, Math.sin(a) * 1.6); flames.push(f); }
    label('爐火', flames[3], [0, -0.4, 0.6]);
    const fire = new THREE.PointLight(0xff9a40, 1.2, 9); fire.position.set(0, 1, 0); scene.add(fire);
    // 筷子
    const sticks = new THREE.Group(); scene.add(sticks);
    const stickMat = M(0xc9a26b, { roughness: 0.7 });
    [-0.07, 0.07].forEach(x => { const s = mesh(new THREE.CylinderGeometry(0.035, 0.05, 5, 8), stickMat, x, 2.5, 0, sticks); s.rotation.z = x * 0.6; });
    label('筷子', sticks.children[1], [0.5, 1.8, 0]);
    // 目標模子（Dash 頸 → 肩 → 等徑）
    const TOT = 5.2;
    const tgt = z => z < 0.9 ? 0.13 : z < 1.9 ? 0.13 + (0.62 - 0.13) * (1 - Math.cos((z - 0.9) / 1.0 * Math.PI)) / 2 : 0.62;
    const ghostPts = []; for (let k = 0; k <= 80; k++) { const z = k / 80 * TOT; ghostPts.push(new THREE.Vector2(tgt(z), z)); }
    const ghost = mesh(new THREE.LatheGeometry(ghostPts, 40), new THREE.MeshBasicMaterial({ color: 0x9fe0ff, wireframe: true, transparent: true, opacity: 0.22 }), 0, 0, 0);
    ghost.scale.y = -1; // 先拉出來的在上面：模子跟著糖棒往上走
    const candyMat = M(0xc9781a, { roughness: 0.15, metalness: 0.1, emissive: 0x3a1500, emissiveIntensity: 0.4, transparent: true, opacity: 0.95 });
    let candy = null;
    const S = { v: 0.4, r: 0.3, len: 0, prof: [[0, 0.3]], hold: false, t: 0, heat: 0, ok: 0, tot: 0, broke: false, done: false, rebuild: 0 };
    side.innerHTML = `<div class="st">第 1 站暖身 · 廟口</div><h2>拉麥芽糖</h2>
      <div class="task">讓糖棒貼著半透明的模子長：先細，再慢慢變粗，最後粗細一致。</div>
      <button class="go" id="wHold">按住：拉快（空白鍵）</button>
      <div class="ctl"><label>拉速<output id="wV"></output></label><div class="meter"><i id="wVb"></i></div></div>
      <div class="ctl"><label>火力（自己會變）<output id="wH"></output></label><div class="meter"><i id="wHb" style="background:#ff8a3c"></i></div></div>
      ${readouts([['wR', '糖棒粗細／模子'], ['wOk', '貼合程度']])}
      <canvas class="ch" id="wCh" style="height:170px"></canvas>
      <p style="font-size:14px;color:var(--mute)">放開就會慢下來。糖棒的粗細會慢半拍才變，要早一點動作。</p>`;
    holdBtn('wHold', v => S.hold = v);
    G.key = (e, d) => { if (e.code === 'Space') { e.preventDefault(); S.hold = d; $('#wHold').classList.toggle('held', d); } };
    const ch = $('#wCh');
    function draw() {
      const p = plot(ch, { x0: 0, x1: TOT, y0: 0, y1: 0.9, xt: [[0, '0'], [TOT, '長度']], yt: [[0.8, '粗'], [0.1, '細']] });
      const { x, X, Y } = p;
      x.strokeStyle = '#9fc9da'; x.lineWidth = 10; x.globalAlpha = 0.5; x.beginPath();
      for (let k = 0; k <= 80; k++) { const z = k / 80 * TOT; k ? x.lineTo(X(z), Y(tgt(z))) : x.moveTo(X(z), Y(tgt(z))); } x.stroke(); x.globalAlpha = 1;
      x.strokeStyle = '#e08a1a'; x.lineWidth = 2.5; x.beginPath();
      S.prof.forEach(([z, r], k) => k ? x.lineTo(X(z), Y(r)) : x.moveTo(X(z), Y(r))); x.stroke();
      x.fillStyle = '#16181b'; x.beginPath(); x.arc(X(S.len), Y(S.r), 4, 0, 7); x.fill();
    }
    function build() {
      if (candy) { scene.remove(candy); candy.geometry.dispose(); }
      // 糖棒：底部在液面，頂端跟著筷子
      const pts = [new THREE.Vector2(0.001, 0)];
      const n = S.prof.length;
      for (let k = n - 1; k >= 0; k -= Math.max(1, Math.floor(n / 90))) { const [z, r] = S.prof[k]; pts.push(new THREE.Vector2(Math.max(0.02, r), S.len - z)); }
      pts.push(new THREE.Vector2(0.06, S.len + 0.05), new THREE.Vector2(0.001, S.len + 0.08));
      candy = mesh(new THREE.LatheGeometry(pts, 32), candyMat, 0, 0.1, 0);
    }
    build();
    const end = (why) => {
      S.done = true; G.key = null;
      const fit = S.tot ? S.ok / S.tot : 0, neck = S.neckOK ? 1 : 0;
      const sc = S.broke ? fit * 0.3 : 0.25 * neck + 0.75 * fit;
      laterRound(() => warmDone(sc, why || `貼合程度 ${Math.round(fit * 100)}%${neck ? '，細頸也拉得夠細。' : '，不過開頭的細頸不夠細。'}`), 700);
    };
    this.update = (dt, t) => {
      if (S.done) return;
      S.t += dt;
      // 火力自己慢慢起伏（可預期的擾動）
      S.heat = 0.5 + 0.32 * Math.sin(S.t * 0.55) + 0.12 * Math.sin(S.t * 1.7 + 1);
      S.v = clamp(S.v + (S.hold ? 1.6 : -1.4) * dt, 0.25, 2.0);
      const req = clamp(1.02 - 0.5 * S.v - 0.32 * (S.heat - 0.5), 0.02, 1.0);
      S.r += (req - S.r) * (1 - Math.exp(-dt / 0.55));
      const dL = S.v * 0.32 * dt; S.len += dL;
      S.prof.push([S.len, S.r]);
      const g = tgt(S.len), err = Math.abs(S.r - g);
      if (S.len < 0.9) { if (S.r < 0.2) S.neckOK = true; }
      S.tot += dL; if (err < (S.len < 0.9 ? 0.09 : 0.07)) S.ok += dL;
      if (S.r < 0.045) { S.broke = true; beep(220, 0.3, 'sawtooth'); toast('拉太快，糖絲斷了'); build(); return end('糖絲拉太細，斷了。在真的長晶爐裡，直徑失控的晶棒整根都要報廢。'); }
      sticks.position.y = S.len - 0.15; ghost.position.y = S.len + 0.1;
      flames.forEach((f, i) => { f.scale.set(1, 0.5 + S.heat * 1.4 + 0.15 * Math.sin(t * 13 + i), 1); });
      fire.intensity = 0.6 + S.heat * 1.4;
      ghost.material.color.setHex(err < 0.07 ? 0x7dffb0 : 0xffc0a0);
      if ((S.rebuild += dt) > 0.06) { S.rebuild = 0; build(); }
      draw();
      setT('wV', S.v.toFixed(2)); $('#wVb').style.width = (S.v / 2 * 100) + '%';
      setT('wH', Math.round(S.heat * 100) + '%'); $('#wHb').style.width = (S.heat * 100) + '%';
      setT('wR', `${(S.r * 50).toFixed(0)} / ${(g * 50).toFixed(0)}`);
      setT('wOk', Math.round(S.ok / Math.max(1e-6, S.tot) * 100) + '%');
      if (S.len >= TOT) { beep(880, 0.15); end(); }
    };
  },
};
