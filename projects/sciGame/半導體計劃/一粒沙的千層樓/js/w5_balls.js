// 暖身 5：把球丟進柱子陣列 → 離子佈植（質量、能量、通道效應、退火）
G.stages[4].warm = {
  title: '把球丟進柱子森林',
  hint: '調好球、力道和角度，按「丟一把」',
  intro: `<p>前面是一大片排得整整齊齊的柱子。把一把球丟進去，讓它們停在綠色那一段深度裡。</p>
  <p>球有輕有重。輕的撞到柱子只會偏一下，可以跑很遠；重的每撞一次都會慢很多。出手越用力，跑得越深。</p>
  <p>柱子是一列一列排的，正對著走道丟，會有幾顆一路沒撞到東西，滾到最裡面。丟完要搖一下桌子，球落進格子才算數，但搖太久球會散開。</p>`,
  map: [
    ['球', '摻雜離子：硼很輕、磷中等、砷很重'],
    ['出手力道', '離子加速能量（keV）'],
    ['整齊排列的柱子', '矽的晶格'],
    ['輕球偏一下就繼續跑，重球很快停下', '輕離子射程深，重離子射程淺而集中'],
    ['正對走道丟，球一路滾到底', '通道效應（channeling）'],
    ['斜著丟', '佈植時把晶圓傾斜約 7°'],
    ['搖桌子讓球落進格子', '退火，摻雜原子要坐進晶格的位置才會導電'],
    ['搖太久球就散開', '退火太久摻雜會擴散，接面變深'],
  ],
  limit: '真的離子一路上大多是被晶格裡的電子慢慢拖慢（電子阻滯），撞到原子核時會把矽原子撞離原位，所以佈植完的晶格是壞的。退火除了讓摻雜導電，也是在修晶格。',
  init() {
    const L = newScene(0xdde3e2); scene.fog = null;
    // Leave a margin around the complete 38 by 14 table, including the far row.
    snapOrb({ x: 10, y: 0, z: 0, r: 41.5, th: -1.0, ph: 0.85, min: 12, max: 58 });
    const NXc = 34, ZR = 6, rp = 0.24;
    mesh(new THREE.BoxGeometry(NXc + 4, 0.2, ZR * 2 + 2), M(0x3a5a48, { roughness: 0.9 }), NXc / 2, -0.1, 0);
    const pil = new THREE.InstancedMesh(new THREE.CylinderGeometry(rp, rp, 0.7, 12), M(0xd9dde0, { metalness: 0.3, roughness: 0.4 }), (NXc + 1) * (ZR * 2 + 1)); scene.add(pil);
    const o3 = new THREE.Object3D(); let n = 0;
    for (let i = 0; i <= NXc; i++) for (let k = -ZR; k <= ZR; k++) { o3.position.set(i, 0.35, k); o3.updateMatrix(); pil.setMatrixAt(n++, o3.matrix); }
    label('柱子陣列', new THREE.Vector3(NXc * 0.7, 0.8, -ZR));
    const band = mesh(new THREE.PlaneGeometry(1, ZR * 2 + 1), new THREE.MeshBasicMaterial({ color: 0x3ee08a, transparent: true, opacity: 0.35 }), 0, 0.02, 0); band.rotation.x = -Math.PI / 2;
    const bandLab = label('目標深度帶', band, [0, 0.4, ZR + 0.8]);
    const thrower = mesh(new THREE.BoxGeometry(0.6, 0.6, ZR * 2 + 1), M(0x16181b), -1.6, 0.3, 0);
    label('發射台', thrower, [0, 0.6, ZR + 0.8]);
    const arrow = mesh(new THREE.ConeGeometry(0.25, 1, 10), M(0xff5a1f), -0.6, 0.4, 0); arrow.rotation.z = -Math.PI / 2;
    const BALL = {
      B: { name: '乒乓球', rb: 0.07, loss: 0.04, mu: 0.35, col: 0xffffff, r: 0.16 },
      P: { name: '網球', rb: 0.11, loss: 0.10, mu: 0.45, col: 0xc8e632, r: 0.2 },
      As: { name: '保齡球', rb: 0.16, loss: 0.17, mu: 0.55, col: 0x2b2f6b, r: 0.26 },
    };
    const NB = 40;
    const bm = {}; Object.entries(BALL).forEach(([k, b]) => { bm[k] = new THREE.InstancedMesh(new THREE.SphereGeometry(b.r, 12, 8), M(b.col, { roughness: 0.4 }), NB); bm[k].count = 0; scene.add(bm[k]); });
    const ROUNDS = [
      { y: '1985', a: 9, b: 15, tip: '一個比較深的區域' },
      { y: '2005', a: 0.5, b: 2.5, tip: '一個非常淺、非常薄的區域' },
    ];
    let ri = 0, S; const res = [];
    side.innerHTML = `<div class="st">第 5 站暖身 · 遊樂場</div><h2>柱子森林</h2>
      <div class="task" id="wTask"></div>
      <div class="ctl"><label>球</label>${seg('wBall', Object.entries(BALL).map(([k, b]) => [k, `${b.name}<br><small>${k === 'B' ? '輕' : k === 'P' ? '中' : '重'}</small>`]), 'P')}</div>
      ${sl('wPow', '力道', 2, 7, 0.1, 4)}
      ${sl('wAng', '角度（0° = 正對走道）', 0, 10, 1, 0, '°')}
      <button class="go" id="wThrow">丟一把（${NB} 顆）</button>
      <canvas class="ch" id="wCh"></canvas>
      <div class="ctl"><label>搖桌子</label>${seg('wBake', [['0', '不搖'], ['0.35', '輕搖一下'], ['2', '用力搖很久']], '0.35')}</div>
      <button class="go alt" id="wSub" disabled>搖桌子並交卷</button>`;
    let ball = 'P', pow = 4, ang = 0, bake = 0.35;
    bindSeg('wBall', v => ball = v);
    bindSl('wPow', v => v.toFixed(1), v => pow = v);
    bindSl('wAng', null, v => { ang = v; arrow.rotation.y = -v * Math.PI / 180; });
    bindSeg('wBake', v => bake = +v);
    function setup() {
      const r = ROUNDS[ri];
      S = { balls: [], phase: 'aim', shook: 0 };
      Object.values(bm).forEach(m => m.count = 0);
      band.scale.x = r.b - r.a; band.position.x = (r.a + r.b) / 2;
      $('#wTask').innerHTML = `${r.y} 年（${ri + 1}/${ROUNDS.length}）：讓球停在 <b>${r.a}–${r.b}</b> 格深，也就是${r.tip}。`;
      $('#wSub').disabled = true; $('#wThrow').disabled = false; draw();
    }
    function step(b, dt) {
      const B = BALL[b.t]; const sp = Math.hypot(b.vx, b.vz); if (sp < 0.05) { b.stop = true; return; }
      b.x += b.vx * dt; b.z += b.vz * dt;
      const ns = Math.max(0, sp - B.mu * dt); b.vx *= ns / sp; b.vz *= ns / sp;
      const i = Math.round(b.x), k = Math.round(b.z), dx = b.x - i, dz = b.z - k, d = Math.hypot(dx, dz);
      if (i >= 0 && i <= NXc && d < rp + B.rb) {
        const id = i * 1000 + k;
        if (id !== b.last) {
          b.last = id; const nx = dx / d, nz = dz / d, s = Math.hypot(b.vx, b.vz), ux = b.vx / s, uz = b.vz / s, vn = ux * nx + uz * nz;
          if (vn < 0) {
            let ax = ux + 0.4 * (-2 * vn * nx), az = uz + 0.4 * (-2 * vn * nz);
            const a = (Math.random() - 0.5) * 0.35, c = Math.cos(a), sn = Math.sin(a);[ax, az] = [ax * c - az * sn, ax * sn + az * c];
            const l = Math.hypot(ax, az), s2 = s * (1 - B.loss); b.vx = ax / l * s2; b.vz = az / l * s2; b.hit = 0.15;
          }
        }
      } else if (d > rp + B.rb + 0.05) b.last = -1;
      if (Math.abs(b.z) > ZR + 0.4) b.vz *= -1;
      if ((b.x < -1.2 && b.vx < 0) || b.x > NXc + 1) b.stop = true;
    }
    $('#wThrow').onclick = () => {
      if (S.phase === 'shook') return;
      Object.values(bm).forEach(m => m.count = 0);
      S.balls = []; S.phase = 'fly'; $('#wThrow').disabled = true;
      for (let j = 0; j < NB; j++) {
        const th = ang * Math.PI / 180;
        S.balls.push({ t: ball, x: -0.8, z: Math.floor(rnd(-ZR, ZR)) + rnd(-0.5, 0.5), vx: pow * Math.cos(th), vz: pow * Math.sin(th), delay: j * 0.04, stop: false, last: -1, hit: 0 });
      }
      bm[ball].count = NB; beep(400, 0.1, 'triangle');
    };
    $('#wSub').onclick = () => {
      if (S.phase !== 'landed') return;
      S.phase = 'shook'; $('#wSub').disabled = true;
      const sig = bake;
      S.balls.forEach(b => { b.fx = (b.x > NXc || b.x < 0) ? b.x : clamp(Math.floor(b.x + gauss() * sig) + 0.5, 0.5, NXc + 2); b.fz = Math.floor(b.z) + 0.5; b.sx = b.x; b.sz = b.z; });
      S.shook = 0.001; beep(160, 0.6, 'sawtooth', 0.03);
    };
    function draw() {
      const r = ROUNDS[ri];
      const p = plot($('#wCh'), { x0: 0, x1: 24, y0: 0, y1: NB * 0.5, xt: [[0, '0'], [10, '10'], [20, '20']], xl: '深度（格）', yt: [[NB * 0.5, String(NB / 2)]] });
      const { x, X, Y } = p;
      x.fillStyle = 'rgba(62,224,138,.3)'; x.fillRect(X(r.a), Y(NB * 0.5), X(r.b) - X(r.a), Y(0) - Y(NB * 0.5));
      const h = new Array(25).fill(0); let over = 0;
      S.balls.forEach(b => { if (!b.stop) return; if (b.x > 24) over++; else if (b.x >= 0) h[Math.floor(b.x)]++; });
      x.fillStyle = '#0f6e8c'; h.forEach((v, i) => { if (v) x.fillRect(X(i) + 1, Y(v), X(i + 1) - X(i) - 2, Y(0) - Y(v)); });
      if (over) { x.fillStyle = '#c62828'; x.fillText(`${over} 顆穿過頭 →`, X(15), 24); }
    }
    function score() {
      const r = ROUNDS[ri]; let inb = 0; S.balls.forEach(b => { if (b.x >= r.a && b.x <= r.b) inb++; });
      const frac = inb / NB, act = bake > 0 ? 1 : 0.4;
      const sc = Math.min(1, frac / 0.6) * act; res.push(sc);
      toast(`${Math.round(frac * 100)}% 的球停在深度帶裡${bake ? '' : '，但沒搖桌子，球都沒落進格子'}`, 2600);
      beep(sc > 0.7 ? 880 : 330, 0.15);
      laterRound(() => { ri++; if (ri < ROUNDS.length) setup(); else { const a = res.reduce((x, y) => x + y, 0) / ROUNDS.length; warmDone(a, a > 0.7 ? '深的用輕球大力丟，淺的用重球輕輕丟，兩次都斜著丟，最後輕搖一下。' : '正對走道丟，會有球一路滾到底。淺的那一關要用重球、小力，輕搖就好。'); } }, 2800);
    }
    setup();
    this.update = (dt, t) => {
      if (S.phase === 'fly') {
        let all = true;
        S.balls.forEach(b => { if (b.delay > 0) { b.delay -= dt; all = false; return; } if (b.stop) return; all = false; for (let s = 0; s < 6; s++) { if (!b.stop) step(b, Math.min(0.02, 0.04 / Math.max(0.1, Math.hypot(b.vx, b.vz))) * 1); } b.hit = Math.max(0, b.hit - dt); });
        if (all) { S.phase = 'landed'; $('#wSub').disabled = false; $('#wThrow').disabled = false; }
        draw();
      }
      if (S.phase === 'shook' && S.shook) {
        S.shook += dt; const k = Math.min(1, S.shook / 1.2);
        S.balls.forEach(b => { b.x = lerp(b.sx, b.fx, k) + (k < 1 ? Math.sin(t * 40) * 0.08 * bake : 0); b.z = lerp(b.sz, b.fz, k); });
        if (k >= 1) { S.shook = 0; draw(); score(); }
      }
      const m = bm[S.balls[0] ? S.balls[0].t : ball];
      S.balls.forEach((b, i) => { o3.position.set(b.x, BALL[b.t].r + 0.02 + (b.hit > 0 ? 0.15 : 0), b.z); o3.scale.setScalar(b.delay > 0 ? 0 : 1); o3.updateMatrix(); m.setMatrixAt(i, o3.matrix); });
      m.instanceMatrix.needsUpdate = true;
    };
  },
};
