// 第 4 站：蝕刻（等向 vs 非等向、選擇比、OES 終點偵測）
G.stages.push({
  name: '蝕刻', place: '蝕刻區', title: '往下挖，不要往旁邊挖',
  intro: `<p>顯影完的光阻只是一層遮罩，圖案要靠蝕刻才會刻進底下的薄膜。</p>
  <p>濕式蝕刻（例如緩衝氫氟酸 BOE）便宜，選擇比也很高，可是它往每個方向吃得一樣快，往下挖多深，側面就挖多深，會鑽到光阻底下。電漿蝕刻用加速過的離子往下打，主要只往下吃。離子能量越高，側壁越直，但也越不挑材料，光阻和底層會一起被吃掉。</p>
  <p>蝕刻時看光學放射光譜（OES）。反應產物會發出特定波長的光，薄膜一蝕穿，這道光就變暗。訊號掉下來以後再多蝕一點（over-etch），然後停。</p>`,
  hist: [
    ['1960s', '濕式化學的年代', '早期晶片的線寬有好幾微米，用氫氟酸開窗口，側蝕一兩微米還可以接受。'],
    ['1970s', '反應式離子蝕刻', '電漿蝕刻與反應式離子蝕刻（RIE）進入量產。線寬逼近 1 µm 以後，只有非等向蝕刻才刻得出垂直的側壁。'],
    ['1980s', '用光判斷終點', 'OES 終點偵測普及：盯著 CO 或 SiF 等反應產物的發光波長，一旦薄膜蝕穿，光就變暗。'],
  ],
  init() {
    newScene(0xd8dde1);
    snapOrb({ x: 0, y: 0.6, z: 0, r: 15.5, th: 0.42, ph: 1.22, min: 5, max: 24 });
    const ROUNDS = [
      { y: 1974, name: '開接觸窗', film: 'SiO₂', under: '矽基板', W: 10, h: 0.5, hr: 1.2, under0: 0.05, unit: 'µm', fcol: 0x8fd0e8, wetSelU: 80, selU: b => 25 - 18 * b, note: '線寬 10 µm、氧化層 0.5 µm，蝕刻停在矽基板上。' },
      { y: 1995, name: '多晶矽閘極', film: '多晶矽', under: '10 nm 閘極氧化層', W: 0.35, h: 0.3, hr: 0.6, under0: 0.01, unit: 'µm', fcol: 0xb39a72, wetSelU: 30, selU: b => 40 - 30 * b, note: '線寬只有 0.35 µm，底下的閘極氧化層只有 10 nm，挖穿就報廢。' },
    ];
    let ri = 0; const res = [];
    const sub = mesh(new THREE.BoxGeometry(9, 1.2, 3), M(0x6c747d, { metalness: 0.45, roughness: 0.4 }), 0, -0.6, 0);
    label('基板', sub, [-4, 0, 1.6]);
    const goxMat = M(0x5b8fd6, { transparent: true, opacity: 0.85 });
    const gox = mesh(new THREE.BoxGeometry(9, 0.06, 3), goxMat, 0, 0.03, 0);
    let filmM = null, resM = [], subCut = null;
    const filmMat = M(0x8fd0e8, { transparent: true, opacity: 0.9, roughness: 0.35 });
    const resMat = M(0xc2412d, { roughness: 0.6 });
    const filmLab = label('', new THREE.Vector3(-3.7, 0.4, 1.6));
    const resLab = label('光阻', new THREE.Vector3(0, 1.6, 1.6));
    // 電漿與離子
    const plasma = mesh(new THREE.BoxGeometry(9, 2.4, 3), new THREE.MeshBasicMaterial({ color: 0x9b7bff, transparent: true, opacity: 0, depthWrite: false }), 0, 3.6, 0);
    const plasLab = label('', plasma, [0, 1.6, 0]);
    const NI = 160, ions = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff }), NI); scene.add(ions);
    const ion = []; for (let i = 0; i < NI; i++) ion.push({ x: rnd(-4.4, 4.4), y: rnd(0.5, 4.8), z: rnd(-1.4, 1.4), vx: 0 });
    const dm = new THREE.Object3D();

    let S;
    function setup() {
      const r = ROUNDS[ri];
      S = { r, wet: false, bias: 0.6, t: 0, run: false, done: false, sig: [], tc: 6 };
      gox.visible = ri === 1; filmMat.color.setHex(r.fcol); filmLab.el.textContent = r.film; filmLab.obj.set(-3.9, 0.45, 1.6);
      side.innerHTML = `<div class="st">第 4 站 · 蝕刻區 · ${ri + 1}/${ROUNDS.length}</div><h2>${r.y} 年 · ${r.name}</h2>
        <div class="task">${r.note}目標：線寬維持在光罩尺寸（${r.W} µm）附近，不能殘留，也不能挖壞${r.under}。</div>
        <div class="ctl"><label>蝕刻方式</label>${seg('eM', [['wet', '濕式蝕刻<br><small>等向、高選擇比</small>'], ['dry', '電漿 RIE<br><small>非等向</small>']], 'dry')}</div>
        <div id="eBiasW">${sl('eB', '離子能量（偏壓）', 0, 1, 0.01, S.bias)}</div>
        ${readouts([['eA', '非等向性'], ['eSm', '對光阻選擇比'], ['eSu', '對底層選擇比'], ['eT', '蝕刻時間 s']])}
        <canvas class="ch" id="eC"></canvas>
        <button class="go" id="eGo">點燃電漿，開始蝕刻</button>
        <div class="why">上圖是 OES 訊號：薄膜還在被蝕刻時，反應產物的發光很強；晶圓各處陸續蝕穿以後，訊號會掉到底線。業界通常在訊號掉完後，再多蝕刻 10–30% 的時間，以清掉晶圓邊緣較厚的地方。</div>`;
      bindSeg('eM', v => { S.wet = v === 'wet'; $('#eBiasW').style.opacity = S.wet ? .35 : 1; $('#eB').disabled = S.wet; $('#eGo').textContent = S.wet ? '浸入蝕刻液' : '點燃電漿，開始蝕刻'; params(); });
      bindSl('eB', v => Math.round(v * 100) + ' %', v => { S.bias = v; params(); });
      $('#eGo').onclick = () => {
        if (!S.run && !S.done) { S.run = true; $('#eGo').textContent = '停止蝕刻'; side.querySelectorAll('.seg button, input').forEach(b => b.disabled = true); beep(400, .15, 'sawtooth'); }
        else if (S.run) stop();
      };
      G.key = (e, d) => { if (d && e.code === 'Space') { e.preventDefault(); $('#eGo').click(); } };
      params(); build();
    }
    function params() {
      const r = S.r, b = S.bias;
      if (S.wet) Object.assign(S, { A: 0, Rv: 1, Rl: 1, Sm: 1e9, Su: r.wetSelU });
      else { const A = 0.55 + 0.43 * b, Rv = 0.8 + 0.6 * b; Object.assign(S, { A, Rv, Rl: Rv * (1 - A), Sm: 12 - 8 * b, Su: r.selU(b) }); }
      setT('eA', Math.round(S.A * 100) + ' %'); setT('eSm', S.Sm > 1e6 ? '∞' : S.Sm.toFixed(1) + ' : 1'); setT('eSu', S.Su.toFixed(0) + ' : 1');
      S.tc = 6 / S.Rv;
    }
    // 幾何（單位：µm），x 方向三條線
    function geom() {
      const r = S.r, h = r.h, W = r.W, per = 2 * W, ext = 3 * per; // 3 個週期
      const sx = 8.6 / ext, sy = 0.8 / h; // 垂直放大
      const rate = h / 6; // 每秒 µm（Rv=1 時）
      const b = S.Rv * rate * S.t, a = S.Rl * rate * S.t;
      const openings = [];
      for (let k = 0; k < 3; k++) openings.push(-ext / 2 + per * k + W * 0.5 + W / 2); // 開口中心
      const depthAt = x => {
        let d = 0;
        for (const xo of openings) {
          const e1 = xo - W / 2, e2 = xo + W / 2;
          if (x >= e1 && x <= e2) d = Math.max(d, b);
          else { const dd = x < e1 ? e1 - x : x - e2; if (a > 1e-9 && dd < a) d = Math.max(d, b * Math.sqrt(1 - (dd / a) ** 2)); }
        }
        return Math.min(d, h);
      };
      return { h, W, ext, sx, sy, b, a, depthAt, openings, rate };
    }
    function build() {
      const g = geom(), N = 360;
      const sh = new THREE.Shape(); sh.moveTo(-g.ext / 2 * g.sx, 0);
      for (let i = 0; i <= N; i++) { const x = -g.ext / 2 + g.ext * i / N; sh.lineTo(x * g.sx, Math.max(0.002, (g.h - g.depthAt(x))) * g.sy); }
      sh.lineTo(g.ext / 2 * g.sx, 0); sh.lineTo(-g.ext / 2 * g.sx, 0);
      if (filmM) { filmM.geometry.dispose(); scene.remove(filmM); }
      filmM = mesh(new THREE.ExtrudeGeometry(sh, { depth: 3, bevelEnabled: false, curveSegments: 1 }), filmMat, 0, ri === 1 ? 0.06 : 0, -1.5);
      // 光阻
      resM.forEach(m => { m.geometry.dispose(); scene.remove(m); }); resM = [];
      const hr = Math.max(0, S.r.hr - (S.Sm > 1e6 ? 0 : S.Rv * g.rate * S.t / S.Sm));
      S.hrLeft = hr;
      const lineC = []; for (let k = -1; k < 3; k++) lineC.push(-g.W + 2 * g.W * k); // 光阻線中心
      for (const xc of lineC) {
        const x0 = Math.max(-g.ext / 2, xc - g.W / 2), x1 = Math.min(g.ext / 2, xc + g.W / 2); if (x1 <= x0 || hr <= 0) continue;
        const lifted = g.W - 2 * g.a <= 0 && g.b > 0;
        const m = mesh(new THREE.BoxGeometry((x1 - x0) * g.sx, hr * g.sy * 0.5, 3), resMat, (x0 + x1) / 2 * g.sx, (ri === 1 ? 0.06 : 0) + g.h * g.sy + hr * g.sy * 0.25 + (lifted ? 0.4 : 0), 0);
        if (lifted) m.rotation.z = 0.2; resM.push(m);
      }
      // 底層被挖的深度
      const du = Math.max(0, g.b - g.h) / S.Su;
      S.du = du;
      if (subCut) { subCut.forEach(m => { m.geometry.dispose(); scene.remove(m); }); }
      subCut = [];
      if (du > 0) for (const xo of g.openings) subCut.push(mesh(new THREE.BoxGeometry(g.W * g.sx * 0.98, Math.min(du / S.r.under0, 3) * 0.06 + 0.01, 3.02), M(0x2a2e33), xo * g.sx, ri === 1 ? 0.06 : 0, 0));
      resLab.obj.set(0, (ri === 1 ? 0.06 : 0) + g.h * g.sy + 0.7, 1.6);
      return g;
    }
    function frac(g) { return clamp((1.06 * g.h - g.b) / (0.12 * g.h), 0, 1); }
    function stop() {
      S.run = false; S.done = true; beep(600, .1);
      const g = build(), r = S.r;
      const resid = frac(g);
      const dBot = g.b > g.h ? g.a * Math.sqrt(Math.max(0, 1 - (g.h / g.b) ** 2)) : 0;
      const topCD = g.W - 2 * g.a, botCD = g.W - 2 * dBot;
      const lost = topCD <= 0.02 * g.W || S.hrLeft <= 0;
      const cdErr = Math.abs(botCD - g.W) / g.W;
      const cd = lost ? 0 : Math.exp(-cdErr / (r.W > 1 ? 0.22 : 0.12));
      const clear = 1 - resid;
      const punch = S.du > r.under0;
      const dmg = punch ? 0.1 : Math.exp(-(S.du / r.under0) * 1.2);
      const over = g.b / (1.06 * g.h) - 1;
      res.push({ cd, clear, dmg, lost, punch, botCD, over, wet: S.wet, bias: S.bias, r, resid });
      toast(lost ? '線條被掏空，光阻剝落了！' : punch ? `挖穿了${r.under}！` : resid > 0.02 ? '還有地方沒蝕穿，留下殘留' : `底部線寬 ${botCD.toFixed(r.W < 1 ? 3 : 2)} µm`, 3000);
      laterRound(() => { ri++; if (ri < ROUNDS.length) setup(); else end(); }, 2600);
    }
    setup();
    let rb = 0;
    this.update = (dt, t) => {
      const plasmaOn = S.run && !S.wet;
      plasma.material.opacity = lerp(plasma.material.opacity, plasmaOn ? 0.22 + Math.sin(t * 30) * 0.03 : S.run ? 0.3 : 0, dt * 6);
      plasma.material.color.setHex(S.wet ? 0x5fb6e8 : 0x9b7bff);
      plasLab.el.textContent = S.run ? (S.wet ? (ri ? 'HNO₃/HF 蝕刻液' : 'BOE 緩衝氫氟酸') : (ri ? 'Cl₂/HBr 電漿' : 'CF₄/CHF₃ 電漿')) : ''; plasLab.hidden = !S.run;
      ions.visible = plasmaOn;
      if (plasmaOn) {
        const spread = (1 - S.A) * 3;
        ion.forEach((p, i) => { p.y -= dt * (4 + S.bias * 6); p.x += p.vx * dt; if (p.y < 0.9) { p.y = rnd(4, 4.8); p.x = rnd(-4.4, 4.4); p.vx = rnd(-spread, spread); } dm.position.set(p.x, p.y, p.z); dm.updateMatrix(); ions.setMatrixAt(i, dm.matrix); });
        ions.instanceMatrix.needsUpdate = true;
      }
      if (S.run) {
        S.t += dt;
        rb -= dt; const g = rb <= 0 ? (rb = 0.07, build()) : geom();
        const f = frac(g);
        S.sig.push([S.t, 0.12 + 0.85 * f + gauss() * 0.02]);
        setT('eT', S.t.toFixed(1));
        if (S.t > S.tc * 3) stop();
      }
      drawSig();
    };
    function drawSig() {
      const c = $('#eC'); if (!c) return;
      const o = plot(c, { x0: 0, x1: Math.max(S.tc * 2, S.t + 1), y0: 0, y1: 1.1, yt: [[0, '0'], [1, '1.0']], xl: 'OES 訊號 vs 秒' });
      const { x, X, Y } = o;
      x.strokeStyle = '#ff5a1f'; x.lineWidth = 2; x.beginPath(); S.sig.forEach(([tt, v], i) => i ? x.lineTo(X(tt), Y(v)) : x.moveTo(X(tt), Y(v))); x.stroke();
    }
    const end = () => {
      const sc = res.map(q => q.lost ? 0.1 : q.cd * 0.45 + q.clear * 0.3 + q.dmg * 0.25);
      const [A, B] = res;
      finish((sc[0] + sc[1]) / 2, [['開窗：線寬', A.cd], ['開窗：蝕穿', A.clear], ['閘極：線寬', B.cd], ['閘極：保住氧化層', B.dmg]],
        `<p>1974 年你用了${A.wet ? '濕式蝕刻' : `電漿（偏壓 ${Math.round(A.bias * 100)}%）`}，1995 年用了${B.wet ? '濕式蝕刻' : `電漿（偏壓 ${Math.round(B.bias * 100)}%）`}，過蝕刻約 ${Math.round(B.over * 100)}%。${B.wet ? '0.35 µm 的線用濕式蝕刻，側蝕會從兩邊把線掏空。線寬小於膜厚的兩倍以後，等向蝕刻就做不出來了。' : ''}</p>
        <p>非等向性來自離子：電漿和晶圓之間的鞘層電場把正離子垂直往下加速，離子打到的底部會被活化（或濺鍍），側壁沒被打到，只有化學反應。偏壓提高，側壁更直，但物理轟擊不挑材料，選擇比會下降。所以實際的閘極蝕刻會分好幾步：先用高能量的主蝕刻，快到底時再切換成低偏壓、高選擇比的「軟著陸」。</p>`,
        [['2010s', '原子層蝕刻', '鰭式電晶體（FinFET）和 3D NAND 需要深寬比超過 50:1 的孔洞。原子層蝕刻（ALE）一次只移除一層原子，用自我限制的反應來控制深度。']]);
    };
  },
});
