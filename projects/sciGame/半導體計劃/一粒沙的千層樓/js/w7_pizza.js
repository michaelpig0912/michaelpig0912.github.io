// 暖身 7：切披薩，頭髮看不見 → 良率（缺陷密度、晶粒面積、晶圓邊緣、小晶片）
G.stages[6].warm = {
  title: '披薩上有看不見的頭髮',
  hint: '選切法，按「切！」',
  intro: `<p>你開了一家賣方形披薩的店。圓披薩烤好切成方塊賣，邊邊切不成方塊的就丟掉。</p>
  <p>麻煩的是廚房偶爾會掉頭髮進去，而且要切開才看得到。哪一塊有頭髮，那一塊就不能賣。</p>
  <p>每一盤會先告訴你這批麵團大概有幾根頭髮，你決定切大塊、中塊還是小塊。客人要的是一整份大塊，小塊可以拼成一份賣，但拼的要打折。</p>`,
  map: [
    ['圓披薩', '晶圓（300 mm）'],
    ['方形切片', '晶粒（die）'],
    ['邊緣切不成方塊的碎邊', '晶圓邊緣的浪費：晶粒越大浪費越多'],
    ['看不見的頭髮', '隨機缺陷，用缺陷密度 D₀（每平方公分幾個）描述'],
    ['切開才看得到', '晶圓針測（probe）：通電測過才知道哪顆壞'],
    ['大塊碰到一根頭髮就整塊報廢', '良率 Y = e^(−D₀·A)：面積越大，良率掉越快'],
    ['小塊拼起來賣但要打折', '小晶片（chiplet）＋先進封裝，需要額外成本'],
  ],
  limit: '真的缺陷不只是灰塵，前面每一站的誤差也算，像線寬不準、氧化層太薄、殘銅。所以這一站的良率，會受你前面六站的表現影響。',
  init() {
    const L = newScene(0x6b4a33); scene.fog = null;
    snapOrb({ x: 0, y: 0, z: 0.6, r: 21, th: 0, ph: 0.6, min: 9, max: 30 }); orbT.lock = 1;
    const RZ = 6;
    mesh(new THREE.BoxGeometry(19, 0.4, 16), M(0x9b6a42, { roughness: 0.8 }), 0, -0.4, 0);
    const tex = canvasTex(512, 512, (x, w, h) => {
      x.fillStyle = '#d99a4a'; x.beginPath(); x.arc(w / 2, h / 2, w / 2, 0, 7); x.fill();
      x.fillStyle = '#b8321e'; x.beginPath(); x.arc(w / 2, h / 2, w / 2 - 22, 0, 7); x.fill();
      for (let i = 0; i < 900; i++) { const a = Math.random() * 7, r = Math.sqrt(Math.random()) * (w / 2 - 30); x.fillStyle = `rgba(255,${220 + Math.random() * 30 | 0},150,${0.5 + Math.random() * 0.4})`; x.beginPath(); x.arc(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r, 6 + Math.random() * 10, 0, 7); x.fill(); }
      for (let i = 0; i < 22; i++) { const a = Math.random() * 7, r = Math.sqrt(Math.random()) * (w / 2 - 60); x.fillStyle = '#a3261a'; x.beginPath(); x.arc(w / 2 + Math.cos(a) * r, h / 2 + Math.sin(a) * r, 18, 0, 7); x.fill(); }
    });
    const pz = mesh(new THREE.CylinderGeometry(RZ, RZ, 0.25, 72), [M(0xc98a3e), M(0xffffff, { map: tex, roughness: 0.7 }), M(0xc98a3e)], 0, 0, 0);
    const grid = new THREE.Group(); scene.add(grid);
    const marks = new THREE.Group(); scene.add(marks);
    const hairs = new THREE.Group(); scene.add(hairs);
    const knife = mesh(new THREE.BoxGeometry(0.06, 0.9, 14), M(0xdfe3e6, { metalness: 0.9, roughness: 0.2 }), 0, 3, 0); knife.visible = false;
    const OPT = { big: { n: '大塊', w: 2, h: 2, v: 1.0 }, mid: { n: '中塊', w: 2, h: 1, v: 0.92 }, small: { n: '小塊', w: 1, h: 1, v: 0.8 } };
    // 完整落在圓內的方塊
    // 排法：試幾種格線位移，取放得最多塊的那一種（晶圓廠也會最佳化晶粒排列）
    function pieces(o) {
      if (o.cache) return o.cache;
      let best = [];
      for (const ox of [0, o.w / 2]) for (const oz of [0, o.h / 2]) {
        const out = [];
        for (let i = -9; i < 9; i++) for (let j = -9; j < 9; j++) {
          const x0 = i * o.w + ox, z0 = j * o.h + oz, x1 = x0 + o.w, z1 = z0 + o.h;
          if ([[x0, z0], [x1, z0], [x0, z1], [x1, z1]].every(([x, z]) => Math.hypot(x, z) <= RZ - 0.15)) out.push([x0, z0, x1, z1]);
        }
        if (out.length > best.length) best = out;
      }
      return (o.cache = best);
    }
    const area = Math.PI * (RZ - 0.15) ** 2;
    const expect = (o, N) => { const D = N / area, A = o.w * o.h; return pieces(o).length * A * o.v * Math.exp(-D * A); };
    const ROUNDS = [{ N: 2, tip: '很乾淨的廚房' }, { N: 7, tip: '有點忙亂的晚餐尖峰' }, { N: 32, tip: '學徒第一天上工' }];
    let ri = 0, S; const res = [];
    side.innerHTML = `<div class="st">第 7 站暖身 · 披薩店</div><h2>方形披薩</h2>
      <div class="task" id="wTask"></div>
      <div class="ctl"><label>切法</label>${seg('wCut', Object.entries(OPT).map(([k, o]) => [k, `${o.n}<br><small>${o.w}×${o.h}${o.v < 1 ? `，拼接打 ${Math.round(o.v * 100)} 折` : ''}</small>`]), 'big')}</div>
      ${readouts([['wPc', '切得出幾塊'], ['wEdge', '邊緣浪費']])}
      <button class="go" id="wGo">切！</button>
      ${readouts([['wEarn', '這盤賣得'], ['wBest', '這盤最好的切法']])}`;
    let opt = 'big';
    bindSeg('wCut', v => { opt = v; showGrid(); });
    function showGrid() {
      grid.clear(); const o = OPT[opt], ps = pieces(o);
      const m = new THREE.MeshBasicMaterial({ color: 0x16181b, transparent: true, opacity: 0.55 });
      ps.forEach(([x0, z0, x1, z1]) => { [[x0, z0, x1, z0], [x0, z1, x1, z1], [x0, z0, x0, z1], [x1, z0, x1, z1]].forEach(([a, b, c, d]) => { const g = mesh(new THREE.BoxGeometry(Math.abs(c - a) + 0.04, 0.02, Math.abs(d - b) + 0.04), m, (a + c) / 2, 0.14, (b + d) / 2, grid); }); });
      setT('wPc', `${ps.length} 塊`); setT('wEdge', Math.round((1 - ps.length * o.w * o.h / (Math.PI * RZ * RZ)) * 100) + '%');
    }
    function setup() {
      const r = ROUNDS[ri];
      S = { phase: 'choose', hair: [] };
      // 卜瓦松分布：實際根數會在平均值附近波動
      let N = 0; { const Lm = Math.exp(-r.N); let p = 1; do { N++; p *= Math.random(); } while (p > Lm); N--; }
      for (let i = 0; i < N; i++) { const a = Math.random() * 7, rr = Math.sqrt(Math.random()) * (RZ - 0.15); S.hair.push([Math.cos(a) * rr, Math.sin(a) * rr]); }
      marks.clear(); hairs.clear(); knife.visible = false; $('#wGo').disabled = false;
      $('#wTask').innerHTML = `第 ${ri + 1} 盤（${ri + 1}/${ROUNDS.length}）：${r.tip}，這批麵團平均每盤大約有 <b>${r.N} 根</b>頭髮。`;
      setT('wEarn', '–'); setT('wBest', '–');
      showGrid();
    }
    $('#wGo').onclick = () => {
      if (S.phase !== 'choose') return; S.phase = 'cut'; S.t = 0; $('#wGo').disabled = true; knife.visible = true; beep(300, 0.1);
    };
    function reveal() {
      const o = OPT[opt], ps = pieces(o), r = ROUNDS[ri];
      S.hair.forEach(([x, z]) => { const pts = []; const a = Math.random() * 7; for (let k = 0; k < 8; k++) pts.push(new THREE.Vector3(x + Math.cos(a) * k * 0.06 + Math.sin(k) * 0.05, 0.16, z + Math.sin(a) * k * 0.06 + Math.cos(k * 1.3) * 0.05)); hairs.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 16, 0.018, 4), new THREE.MeshBasicMaterial({ color: 0x111111 }))); });
      let good = 0;
      ps.forEach(([x0, z0, x1, z1]) => {
        const bad = S.hair.some(([x, z]) => x >= x0 && x < x1 && z >= z0 && z < z1); if (!bad) good++;
        const t = mesh(new THREE.PlaneGeometry(x1 - x0 - 0.1, z1 - z0 - 0.1), new THREE.MeshBasicMaterial({ color: bad ? 0xc62828 : 0x1d8a4e, transparent: true, opacity: 0.35 }), (x0 + x1) / 2, 0.15, (z0 + z1) / 2, marks); t.rotation.x = -Math.PI / 2;
      });
      const earn = good * o.w * o.h * o.v;
      const exp = expect(o, r.N), best = Math.max(...Object.values(OPT).map(q => expect(q, r.N)));
      const bestK = Object.keys(OPT).find(k => expect(OPT[k], r.N) === best);
      setT('wEarn', `${earn.toFixed(1)} 份`); setT('wBest', OPT[bestK].n);
      const sc = exp / best; res.push(sc);
      beep(sc > 0.95 ? 880 : 440, 0.15);
      toast(`${S.hair.length} 根頭髮，${ps.length - good} 塊不能賣。${bestK === opt ? '這個頭髮量，這樣切最划算' : `平均來說，切${OPT[bestK].n}會更划算`}`, 3200);
      laterRound(() => { ri++; if (ri < ROUNDS.length) setup(); else { const a = res.reduce((x, y) => x + y, 0) / ROUNDS.length; warmDone(a, '頭髮少就切大塊。頭髮一多，大塊幾乎每塊都會中，切小塊再拼起來反而賣得多。'); } }, 3600);
    }
    setup();
    this.update = (dt, t) => {
      if (S.phase === 'cut') {
        S.t += dt; const k = S.t / 1.4;
        knife.position.set(-RZ - 0.5 + k * (2 * RZ + 1), 0.5 + Math.abs(Math.sin(S.t * 18)) * 0.4, 0);
        if (Math.random() < dt * 20) beep(140 + Math.random() * 60, 0.03, 'sawtooth', 0.02);
        if (k >= 1) { knife.visible = false; S.phase = 'done'; reveal(); }
      }
      pz.rotation.y = 0;
    };
  },
};
