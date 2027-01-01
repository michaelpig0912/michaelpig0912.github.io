// 第 7 站：晶圓針測與良率（Poisson 良率模型、每片晶圓晶粒數、小晶片）
G.stages.push({
  name: '針測良率', place: '測試廠', title: '算出一片晶圓能賣幾顆',
  intro: `<p>前面每一站留下的缺陷，到這裡會反映在良率上。探針卡一顆一顆接觸晶圓上的晶粒（die），送訊號進去測，壞的打上記號。</p>
  <p>最簡單的良率模型是 Poisson：Y = e<sup>−D₀·A</sup>，D₀ 是每平方公分的致命缺陷數，A 是晶粒面積。晶粒越大，碰到缺陷的機會越高。</p>
  <p>這片晶圓的 D₀ 是用你前六站的表現算出來的。現在要決定：做一顆完整的大晶片，還是切成幾顆小晶片（chiplet），封裝時再拼起來。</p>`,
  hist: [
    ['1964', '良率模型', 'B. T. Murphy 發表晶片良率與缺陷密度、面積的關係，晶圓廠開始用數學管理良率。'],
    ['1971', 'Intel 4004', '第一顆商用微處理器：10 µm 製程、2,300 顆電晶體、12 mm²。'],
    ['2019', '小晶片走進主流', 'AMD 的 Zen 2 把 CPU 切成數顆 7 nm 小晶片，搭配一顆 12/14 nm 的 I/O 晶片。用小晶粒換良率，後來很多公司都跟進。'],
  ],
  init() {
    newScene(0xe4e6e8);
    snapOrb({ x: 0, y: 0, z: 0, r: 15, th: 0, ph: 0.62, min: 6, max: 24 });
    const names = G.stages.slice(0, 6).map(s => s.name);
    const sc = names.map((_, i) => G.scores[i] == null ? 0.7 : G.scores[i]);
    const contrib = sc.map(s => (1 - s) * 0.12);
    const D0 = 0.04 + contrib.reduce((a, b) => a + b, 0);
    const OPTS = [
      { id: 'mono', n: '單一大晶片', A: 8, k: 1, v: 1, d: '800 mm²' },
      { id: 'c2', n: '2 顆小晶片', A: 4, k: 2, v: 0.95, d: '每顆 400 mm²' },
      { id: 'c4', n: '4 顆小晶片', A: 2, k: 4, v: 0.88, d: '每顆 200 mm²' },
    ];
    const PKG = 0.97;
    const dpwF = A => { const a = A * 100, D = 300; return Math.floor(Math.PI * (D / 2) ** 2 / a - Math.PI * D / Math.sqrt(2 * a)); };
    const val = o => { const n = dpwF(o.A), Y = Math.exp(-D0 * o.A); return { n, Y, good: n * Y, prod: Math.floor(n * Y / o.k) * (o.k > 1 ? PKG : 1), value: Math.floor(n * Y / o.k) * (o.k > 1 ? PKG : 1) * o.v }; };
    const best = Math.max(...OPTS.map(o => val(o).value));
    // 3D：晶圓與晶粒
    const chuck = mesh(new THREE.CylinderGeometry(5.6, 5.6, 0.4, 72), M(0x5d646b, { metalness: 0.7, roughness: 0.3 }), 0, -0.25, 0);
    label('真空吸盤', chuck, [4.8, 0, 3]);
    const R0 = 5; // 300 mm → 5 單位
    mesh(new THREE.CylinderGeometry(R0, R0, 0.05, 96), M(0x9aa2b5, { metalness: 0.8, roughness: 0.2 }), 0, 0, 0);
    const probe = new THREE.Group(); scene.add(probe);
    mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.2, 32), M(0x1f6a52, { metalness: 0.3, transparent: true, opacity: 0.85 }), 0, 1.4, 0, probe);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; beam(new THREE.Vector3(Math.cos(a) * 0.5, 1.3, Math.sin(a) * 0.5), new THREE.Vector3(Math.cos(a) * 0.12, 0.08, Math.sin(a) * 0.12), 0.015, M(0xe8d08a, { metalness: 0.9 }), probe); }
    label('探針卡', probe, [0, 2, 0]);
    let dies = null, list = [];
    const cGood = new THREE.Color(0x2f9e5f), cBad = new THREE.Color(0xc62828), cUn = new THREE.Color(0xc4cad6);
    let S = { opt: OPTS[2], phase: 'set', k: 0 };
    function layout() {
      if (dies) { dies.geometry.dispose(); scene.remove(dies); }
      const a = Math.sqrt(S.opt.A * 100) / 300 * 2 * R0, g = a * 0.06; list = [];
      for (let ix = -20; ix <= 20; ix++) for (let iz = -20; iz <= 20; iz++) {
        const x = ix * a + a / 2, z = iz * a + a / 2;
        const far = Math.max(...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([u, v]) => Math.hypot(x + u * a / 2, z + v * a / 2)));
        if (far <= R0 * 0.985) list.push({ x, z, r: Math.hypot(x, z) / R0 });
      }
      list.sort((p, q) => p.z - q.z || (Math.round(p.z / a) % 2 ? q.x - p.x : p.x - q.x));
      dies = new THREE.InstancedMesh(new THREE.BoxGeometry(a - g, 0.04, a - g), M(0xffffff, { roughness: 0.4, metalness: 0.3 }), list.length);
      const o = new THREE.Object3D();
      const Y = Math.exp(-D0 * S.opt.A);
      list.forEach((p, i) => {
        o.position.set(p.x, 0.05, p.z); o.updateMatrix(); dies.setMatrixAt(i, o.matrix); dies.setColorAt(i, cUn);
        const edge = p.r > 0.8 ? 1.6 : 1; // 晶圓邊緣良率較低
        p.good = Math.random() < Math.pow(Y, edge);
      });
      // 讓總良率貼近期望值
      scene.add(dies); S.a = a;
    }
    function panel() {
      side.innerHTML = `<div class="st">第 7 站 · 測試廠</div><h2>針測與良率</h2>
        <div class="task">${Journey.practiceOnly?"練習晶圓（前六站各 70 分）":"本批晶圓"}缺陷密度 <b>D₀ = ${D0.toFixed(3)} /cm²</b>。要做一顆 800 mm² 的 AI 加速器，選一個切法，讓每片晶圓賣到最多錢。小晶片要多一道先進封裝（良率 97%），效能也會打一點折扣。</div>
        <div class="bars">${names.map((n, i) => `<div><span>${n}</span><i style="width:${Math.min(100, contrib[i] / 0.12 * 100)}%;background:var(--bad)"></i><em>${contrib[i].toFixed(3)}</em></div>`).join('')}</div>
        <p style="font-size:13px;color:var(--mute);margin-top:0">紅條是各站貢獻的缺陷密度（基線 0.04 再加上這些）</p>
        <div class="ctl"><label>產品切法</label>${seg('tO', OPTS.map(o => [o.id, `${o.n}<br><small>${o.d}</small>`]), S.opt.id)}</div>
        ${readouts([['tN', '每片晶粒數'], ['tY', '晶粒良率 e^(−D₀A)'], ['tG', '好晶粒'], ['tV', '可賣產品（價值）']])}
        <button class="go" id="tGo">開始針測</button>
        <div class="why">每片晶圓的晶粒數 ≈ πr²/A − πd/√(2A)，後面那項是邊緣切不滿、浪費掉的面積。晶粒越大，邊緣浪費越多，良率也越低，兩個效應疊在一起。</div>`;
      bindSeg('tO', v => { S.opt = OPTS.find(o => o.id === v); layout(); stats(); });
      $('#tGo').onclick = () => { if (S.phase !== 'set') return; S.phase = 'probe'; S.k = 0; S.acc = 0; side.querySelectorAll('.seg button').forEach(b => b.disabled = true); $('#tGo').disabled = true; };
      G.key = (e, d) => { if (d && e.code === 'Space') { e.preventDefault(); $('#tGo').click(); } };
      stats();
    }
    function stats() { const v = val(S.opt); setT('tN', dpwF(S.opt.A)); setT('tY', (v.Y * 100).toFixed(1) + ' %'); setT('tG', v.good.toFixed(0)); setT('tV', v.value.toFixed(1)); }
    layout(); panel();
    this.update = (dt) => {
      if (S.phase === 'probe') {
        S.acc += dt * Math.max(40, list.length / 4.5);
        while (S.acc >= 1 && S.k < list.length) {
          S.acc -= 1; const p = list[S.k]; dies.setColorAt(S.k, p.good ? cGood : cBad); probe.position.set(p.x, 0, p.z); S.k++;
          if (S.k % 6 === 0) beep(p.good ? 1200 : 300, 0.02, 'square', 0.02);
        }
        dies.instanceColor.needsUpdate = true;
        if (S.k >= list.length) { S.phase = 'done'; laterRound(end, 900); }
      } else probe.position.y = Math.sin(performance.now() / 500) * 0.1;
    };
    const end = () => {
      const goodN = list.filter(p => p.good).length, v = val(S.opt);
      const prod = Math.floor(goodN / S.opt.k) * (S.opt.k > 1 ? PKG : 1);
      G.final = { D0, opt: S.opt, goodN, total: list.length, prod, Y: goodN / list.length };
      const ratio = v.value / best;
      finish(ratio, [['切法的價值／最佳選擇', ratio], ['本片實測良率', goodN / list.length]],
        `<p>這片晶圓共 ${list.length} 顆晶粒，針測良品 ${goodN} 顆（${(goodN / list.length * 100).toFixed(1)}%），可以組成約 ${prod.toFixed(0)} 個產品。${OPTS.map(o => `${o.n}：期望價值 ${val(o).value.toFixed(1)}`).join('、')}。</p>
        <p>D₀ 越高，大晶片吃的虧越大：800 mm² 的晶粒在 D₀ = 0.1 時良率約 45%，D₀ = 0.3 時只剩約 9%。所以新製程剛量產的時候，通常先拿來做手機的小晶片，大型 GPU 要等 D₀ 降下來才划算。</p>
        <p>通過針測的晶粒會被切割、黏晶、打線或做覆晶凸塊，再封裝、做最終測試，最後才變成你手上的晶片。</p>`,
        [['2020s', '先進封裝越來越重要', 'CoWoS、SoIC 這類 2.5D／3D 封裝把多顆晶粒和高頻寬記憶體疊在一起。晶片的效能有一部分改由封裝來決定。']]);
    };
  },
});
