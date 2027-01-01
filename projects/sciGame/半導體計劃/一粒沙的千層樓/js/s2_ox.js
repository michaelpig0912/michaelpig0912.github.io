// 第 2 站：熱氧化（Deal–Grove + 薄膜干涉顏色）
G.stages.push({
  name: '熱氧化', place: '爐管區', title: '看顏色，判斷氧化層有多厚',
  intro: `<p>矽放進 900–1200 °C 的爐管，表面會跟氧反應，長出一層二氧化矽（SiO₂），可以絕緣，也可以當遮罩。1960 年代矽能取代鍺，這層氧化層幫了很大的忙，鍺的氧化物碰到水會溶掉。</p>
  <p>這座爐子的膜厚量測儀壞了，只能看晶圓的顏色。白光在氧化層上下兩面各反射一次，兩道光疊起來，厚度不同顏色就不同。早年工程師的抽屜裡都放著一張比色卡。</p>
  <p>右邊有 Deal–Grove 模型算出來的曲線可以參考，不過爐溫校正有點偏，最後還是要看顏色。</p>`,
  hist: [
    ['1955', '意外長出的氧化層', '貝爾實驗室的 Carl Frosch 與 Lincoln Derick 在擴散爐裡意外長出一層 SiO₂，並發現它能擋住摻雜物。'],
    ['1959', 'MOSFET 誕生', 'Mohamed Atalla 證明熱氧化層能「鈍化」矽表面，接著和姜大元（Dawon Kahng）做出了第一個 MOS 場效電晶體。'],
    ['1965', 'Deal–Grove 模型', 'Bruce Deal 與 Andrew Grove（後來的 Intel 執行長）提出氧化層成長公式：x² + Ax = B(t + τ)。一開始是線性成長，之後變成拋物線。'],
  ],
  init() {
    newScene(0xdfe3e6);
    snapOrb({ x: 0.3, y: 0.6, z: 1.2, r: 19, th: 0.12, ph: 1.3, min: 7, max: 30 });
    const rounds = [
      { name: '閘極氧化層', target: 100, limit: 5, need: 'dry', year: '1975', why: '閘極氧化層要做電晶體的「開關介面」，越緻密、缺陷越少越好。' },
      { name: '場氧化層（LOCOS）', target: 450, limit: 3, need: 'wet', year: '1978', why: '場氧化層用來隔開相鄰的電晶體，需要很厚，品質要求較低。' },
    ];
    let ri = 0; const res = [];
    // 爐管
    const tubeMat = M(0xf7f2e8, { transparent: true, opacity: 0.32, roughness: 0.1, side: THREE.DoubleSide, emissive: 0xff5a10, emissiveIntensity: 0 });
    const tube = mesh(new THREE.CylinderGeometry(1.5, 1.5, 12, 48, 1, true), tubeMat, 0, 0, 0); tube.rotation.z = Math.PI / 2;
    label('石英爐管', tube, [4.5, 1.7, 0]);
    const jMat = M(0xc9cdd1, { metalness: 0.4, roughness: 0.4, side: THREE.DoubleSide });
    const jacket = mesh(new THREE.CylinderGeometry(2.3, 2.3, 9, 48, 1, true, Math.PI * 0.5, Math.PI * 1.1), jMat, 1.2, 0, 0); jacket.rotation.z = Math.PI / 2;
    const coils = [];
    for (let i = 0; i < 14; i++) { const c = mesh(new THREE.TorusGeometry(1.95, 0.06, 6, 40), M(0x331100, { emissive: 0xff4a10, emissiveIntensity: 0 }), -3.2 + i * 0.6 + 1.2, 0, 0); c.rotation.y = Math.PI / 2; coils.push(c); }
    label('加熱線圈', coils[10], [0, -2.2, 0]);
    mesh(new THREE.BoxGeometry(14, 0.3, 4), M(0x9aa1a8, { metalness: 0.5 }), 0, -2.6, 0);
    const gas = label('', new THREE.Vector3(6.4, 0.2, 0));
    // 晶舟與晶圓
    const boat = new THREE.Group(); scene.add(boat);
    mesh(new THREE.BoxGeometry(4.6, 0.12, 1.1), M(0xf4efe6, { roughness: 0.2 }), 0, -1.05, 0, boat);
    const wMats = [], wafers = [];
    for (let i = 0; i < 9; i++) { const mt = M(0xffffff, { metalness: 0.35, roughness: 0.18 }); wMats.push(mt); const w = mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.04, 48), mt, -2 + i * 0.5, 0, 0, boat); w.rotation.z = Math.PI / 2; wafers.push(w); }
    label('晶舟上的晶圓', wafers[4], [0, 1.4, 0]);
    // 監控片（放大示意）
    const stand = new THREE.Group(); stand.position.set(-1.5, 0.3, 4.2); scene.add(stand);
    const heroMat = M(0xffffff, { metalness: 0.35, roughness: 0.15, envMapIntensity: 1 });
    const hero = mesh(new THREE.CylinderGeometry(1.5, 1.5, 0.05, 64), heroMat, 0, 0, 0, stand); hero.rotation.x = Math.PI / 2 - 0.35;
    mesh(new THREE.BoxGeometry(0.15, 2.4, 0.15), M(0x6b7178, { metalness: 0.6 }), 0, -1.6, -0.3, stand);
    label('監控片（放大示意）', hero, [0, 1.9, 0]);
    const tgtMat = M(0xffffff, { metalness: 0.35, roughness: 0.15 });
    const tgt = mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.05, 48), tgtMat, 2.6, -0.2, 4.4); tgt.rotation.x = Math.PI / 2 - 0.35;
    const tgtLab = label('比色卡：目標顏色', tgt, [0, 1.1, 0]);
    const lamp = new THREE.SpotLight(0xffffff, 0.9, 20, 0.6, 0.6); lamp.position.set(0, 6, 9); lamp.target = hero; scene.add(lamp);

    let S;
    function setupRound() {
      const r = rounds[ri];
      S = { wet: false, T: 1000, t: 0, phase: 'setup', off: rnd(-14, 14), x: 0, speed: 1, boatX: -10 };
      boat.position.x = -10;
      const col = PHYS.filmLinear(r.target); tgtMat.color.setRGB(...col);
      side.innerHTML = `<div class="st">第 2 站 · 爐管區 · 批次 ${ri + 1}/${rounds.length}</div><h2>${r.name}</h2>
        <div class="task">${r.year} 年的工單：長出 <b>${r.target} nm</b> 的 SiO₂。這一班只剩 <b>${r.limit} 小時</b>爐管時間。${r.why}</div>
        <div class="ctl"><label>氣氛</label>${seg('oxAmb', [['dry', '乾氧 O₂<br><small>慢、緻密</small>'], ['wet', '濕氧 H₂O<br><small>快、較鬆</small>']], 'dry')}</div>
        ${sl('oxT', '爐溫設定', 900, 1200, 25, 1000)}
        <button class="go" id="oxGo">推入爐管</button>
        <button class="go alt" id="oxFast" style="display:none">快轉 ×4</button>
        ${readouts([['oxTime', '爐內時間'], ['oxLeft', '剩餘班表']])}
        <canvas class="ch" id="oxC"></canvas>
        <canvas class="ch" id="oxStrip" style="height:62px"></canvas>
        <div class="why">上圖是 Deal–Grove 預測曲線；下方色帶是用薄膜干涉從 0 算到 600 nm 的顏色。顏色會循環，厚度每多大約 190 nm，同樣的顏色又出現一次，所以要配合時間一起看。</div>`;
      bindSeg('oxAmb', v => { S.wet = v === 'wet'; draw(); });
      bindSl('oxT', v => v + ' °C', v => { S.T = v; draw && draw(); });
      $('#oxGo').onclick = () => {
        if (S.phase === 'setup') { S.phase = 'in'; $('#oxGo').textContent = '拉出來量厚度'; $('#oxFast').style.display = 'block'; $('#oxAmb').querySelectorAll('button').forEach(b => b.disabled = true); $('#oxT').disabled = true; beep(500, .1); toast(`升溫到 ${S.T} °C，通入${S.wet ? '水氣' : '乾燥氧氣'}`); }
        else if (S.phase === 'in') pull();
      };
      $('#oxFast').onclick = () => { S.speed = S.speed === 1 ? 4 : 1; $('#oxFast').textContent = S.speed === 1 ? '快轉 ×4' : '恢復 ×1'; };
      G.key = (e, d) => { if (d && e.code === 'Space') { e.preventDefault(); $('#oxGo').click(); } };
      drawStrip(); draw();
    }
    function model() { return PHYS.dg(S.wet, S.T); }
    function draw() {
      const c = $('#oxC'); if (!c) return; const r = rounds[ri];
      const o = plot(c, { x0: 0, x1: r.limit, y0: 0, y1: 600, yt: [[0, '0'], [200, '200'], [400, '400'], [600, '600']], xt: [[0, '0h'], [r.limit / 2, (r.limit / 2) + 'h'], [r.limit, r.limit + 'h']], xl: '預測厚度 nm' });
      const { x, X, Y } = o, m = model();
      x.strokeStyle = '#ff5a1f'; x.setLineDash([5, 4]); x.beginPath(); x.moveTo(X(0), Y(r.target)); x.lineTo(X(r.limit), Y(r.target)); x.stroke(); x.setLineDash([]);
      x.strokeStyle = '#0f6e8c'; x.lineWidth = 2; x.beginPath();
      for (let i = 0; i <= 80; i++) { const t = r.limit * i / 80, v = Math.min(m.x(t) * 1000, 650); i ? x.lineTo(X(t), Y(v)) : x.moveTo(X(t), Y(v)); } x.stroke();
      if (S.phase !== 'setup') { x.fillStyle = '#16181b'; x.fillRect(X(S.t) - 1, o.p.t, 2, o.h - o.p.t - o.p.b); }
    }
    function drawStrip() {
      const [x, w, h] = hidpi($('#oxStrip'));
      for (let i = 0; i < w; i++) { x.fillStyle = PHYS.filmCSS(i / w * 600); x.fillRect(i, 0, 1.5, h - 18); }
      x.fillStyle = '#5c636b'; x.font = '12px "IBM Plex Mono",monospace';
      [0, 100, 200, 300, 400, 500].forEach(v => x.fillText(v, v / 600 * w + 2, h - 4));
      const tx = rounds[ri].target / 600 * w; x.fillStyle = '#16181b'; x.beginPath(); x.moveTo(tx, h - 18); x.lineTo(tx - 6, h - 8); x.lineTo(tx + 6, h - 8); x.fill();
    }
    function pull() {
      S.phase = 'out'; beep(600, .1); $('#oxGo').disabled = true; $('#oxFast').style.display = 'none';
      const r = rounds[ri], xn = S.x * 1000, err = Math.abs(xn - r.target) / r.target;
      const acc = Math.exp(-err / 0.15);
      const qual = S.wet === (r.need === 'wet') ? 1 : r.need === 'dry' ? 0.45 : 1;
      res.push({ acc, qual, xn, r, wet: S.wet, T: S.T, t: S.t });
      toast(`橢圓偏光儀量測：${xn.toFixed(0)} nm（目標 ${r.target}）`, 3200);
      laterRound(() => { ri++; if (ri < rounds.length) { setupRound(); } else end(); }, 2600);
    }
    setupRound();
    let tt = 0;
    this.update = dt => {
      tt += dt;
      const r = rounds[ri] || rounds[rounds.length - 1];
      const inF = S.phase === 'in';
      S.boatX = lerp(S.boatX, inF ? 1.2 : -10, 1 - Math.exp(-dt * 2.5)); boat.position.x = S.boatX;
      const hot = inF ? (S.T - 800) / 400 : 0;
      tubeMat.emissiveIntensity = lerp(tubeMat.emissiveIntensity, hot * 0.6, dt * 2);
      coils.forEach(c => c.material.emissiveIntensity = tubeMat.emissiveIntensity * 2.4);
      gas.el.textContent = inF ? (S.wet ? 'H₂O 水氣 →' : 'O₂ 乾氧 →') : '待機'; gas.obj.set(-6.6, 0.3, 0);
      if (inF) {
        S.t += dt * S.speed / 15; // 1 秒 = 4 分鐘
        S.x = PHYS.dg(S.wet, S.T + S.off).x(S.t);
        if (S.t >= r.limit) { S.t = r.limit; toast('班表時間到，必須出爐'); pull(); }
        setT('oxTime', `${Math.floor(S.t)}h ${String(Math.floor(S.t % 1 * 60)).padStart(2, '0')}m`);
        setT('oxLeft', `${(r.limit - S.t).toFixed(2)} h`);
        draw();
      }
      const col = PHYS.filmLinear(S.x * 1000);
      heroMat.color.setRGB(...col); wMats.forEach(m => m.color.setRGB(...col));
      heroMat.emissive.setRGB(hot * 0.25, hot * 0.06, 0);
      stand.rotation.y = Math.sin(tt * 0.5) * 0.15;
    };
    const end = () => {
      const s = res.map(q => q.acc * q.qual), score = (s[0] + s[1]) / 2;
      const g = res[0], f = res[1];
      finish(score, [['閘極氧化厚度', g.acc], ['閘極氧化品質', g.qual], ['場氧化厚度', f.acc]],
        `<p>閘極氧化：${g.wet ? '濕氧' : '乾氧'} ${g.T} °C，長出 ${g.xn.toFixed(0)} nm。${g.wet ? '閘極不能用濕氧。水氣帶進來的氫會在介面留下缺陷和電荷陷阱，臨界電壓會飄，也比較容易崩潰。' : '乾氧長得慢，但膜很密、介面缺陷少，閘極要的就是這種。'}</p>
        <p>場氧化：${f.wet ? '濕氧' : '乾氧'} ${f.T} °C，${f.xn.toFixed(0)} nm。H₂O 在 SiO₂ 裡的溶解度比 O₂ 高得多，所以拋物線速率常數 B 大了一個數量級，厚的場氧化層幾乎都用濕氧。</p>
        <p>Deal–Grove 模型：氧化劑要先穿過已經長好的氧化層，才能在 Si/SiO₂ 介面反應。層很薄時由界面反應主導（x ≈ (B/A)t，線性）；變厚以後由擴散主導（x ≈ √(Bt)，拋物線）。</p>`,
        [['2007', '閘極氧化層薄到極限', '閘極 SiO₂ 一路薄到約 1.2 nm，只剩五層原子左右，量子穿隧漏電失控。Intel 在 45 nm 製程改用高介電常數的 HfO₂ 加金屬閘極（HKMG）。'],
         ['1990s', 'LOCOS 退場', '場氧化層兩端會長出「鳥嘴」，侵蝕到主動區。0.25 µm 之後改用淺溝槽隔離（STI）：先蝕刻出溝槽，再填入氧化物。']]);
    };
  },
});
