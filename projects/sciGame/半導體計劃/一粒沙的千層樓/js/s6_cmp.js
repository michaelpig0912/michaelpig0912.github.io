// 第 6 站：銅鑲嵌與化學機械研磨（Preston 方程、碟形凹陷、侵蝕、終點偵測）
G.stages.push({
  name: '銅製程 CMP', place: '研磨區', title: '磨掉多餘的銅，剛好停在介電層上',
  intro: `<p>電晶體上面還要蓋十幾層金屬導線。銅很難用電漿蝕刻（氯化銅不會揮發），所以 IBM 改用鑲嵌法（damascene）：先在介電層刻好溝槽，整片鍍上銅，再把溝槽外面多出來的銅磨掉。</p>
  <p>化學機械研磨（CMP）大致照 Preston 方程式走：移除速率 = Kp × 壓力 × 相對速度。磨墊是軟的，碰到寬溝槽會往下陷，把溝槽裡的銅也磨掉一些，這叫碟形凹陷（dishing）。細線很密的地方，介電層會跟著被磨薄，這叫侵蝕（erosion）。磨不夠又會留下殘銅，讓相鄰的導線短路。</p>
  <p>終點看研磨馬達的電流。銅和磨墊之間摩擦力比較大，銅磨穿以後，電流會往下掉。</p>`,
  hist: [
    ['1927', 'Preston 方程式', 'F. W. Preston 研究玻璃拋光時，歸納出移除速率和壓力、速度成正比。這條經驗式到今天還是 CMP 的基礎。'],
    ['1980s', 'IBM 發明 CMP', 'IBM 把拋光矽晶圓的技術拿來磨平多層導線之間的介電層，解決微影焦深越來越淺的問題。'],
    ['1997', '銅導線登場', 'IBM 宣布能量產銅導線晶片，隔年開始出貨。銅的電阻率比鋁低約 40%，也更耐電遷移。從此鑲嵌法加 CMP 成了標準流程。'],
  ],
  init() {
    newScene(0xe2e5e7);
    snapOrb({ x: 0, y: 0, z: 0, r: 16, th: 0.3, ph: 0.95, min: 6, max: 26 });
    // 機台
    const padTex = canvasTex(512, 512, (x, w, h) => { x.fillStyle = '#d9d4c8'; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(60,55,45,.35)'; x.lineWidth = 2; for (let r = 12; r < 256; r += 10) { x.beginPath(); x.arc(256, 256, r, 0, 7); x.stroke(); } });
    const platen = new THREE.Group(); scene.add(platen);
    mesh(new THREE.CylinderGeometry(4.2, 4.2, 0.4, 72), M(0x7d858d, { metalness: 0.7, roughness: 0.3 }), 0, -0.25, 0, platen);
    const pad = mesh(new THREE.CylinderGeometry(4.1, 4.1, 0.06, 72), [M(0xd9d4c8), M(0xd9d4c8, { map: padTex, roughness: 0.9 }), M(0xd9d4c8)], 0, 0, 0, platen);
    label('研磨墊（旋轉平台）', pad, [-3.2, 0.3, 2.4]);
    mesh(new THREE.BoxGeometry(10, 1, 10), M(0x4a5056, { metalness: 0.4 }), 0, -1, 0);
    const head = new THREE.Group(); scene.add(head);
    mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.5, 48), M(0x2f6f8f, { metalness: 0.5, roughness: 0.35 }), 0, 0.3, 0, head);
    mesh(new THREE.CylinderGeometry(0.25, 0.25, 3, 16), M(0xb8bfc6, { metalness: 0.8 }), 0, 2, 0, head);
    mesh(new THREE.BoxGeometry(0.3, 0.12, 0.3), M(0xffffff), 1.2, 0.6, 0, head);
    label('研磨頭（晶圓朝下壓著）', head, [0, 1.6, 0]);
    const arm = mesh(new THREE.BoxGeometry(3.2, 0.15, 0.25), M(0xdadfe3, { metalness: 0.4 }), -2.2, 1.6, -2.2); arm.rotation.y = -0.6;
    label('研磨液（含奈米磨粒）', arm, [-1.4, 0.5, 0]);
    const drops = []; for (let i = 0; i < 14; i++) drops.push(mesh(new THREE.SphereGeometry(0.06, 8, 6), M(0xf4f6f8, { transparent: true, opacity: 0.85 }), -0.9, rnd(0, 1.5), -1.4));

    // 剖面模擬（µm）
    const N = 480, Lx = 12, dx = Lx / N;
    let d, c, trench, region, S;
    function initProfile() {
      d = new Float32Array(N); c = new Float32Array(N); trench = new Uint8Array(N); region = new Uint8Array(N);
      for (let i = 0; i < N; i++) {
        const x = i * dx; let tr = false, rg = 0;
        if (x >= 1 && x < 4) { tr = true; rg = 1; }
        else if (x >= 5.2 && x < 9.2) { rg = 2; tr = Math.floor((x - 5.2) / 0.2) % 2 === 0; }
        else if (x >= 10.2 && x < 10.8) { tr = true; rg = 3; }
        trench[i] = tr ? 1 : 0; region[i] = rg; d[i] = tr ? -0.3 : 0;
      }
      for (let i = 0; i < N; i++) { // 電鍍後的銅表面：寬溝槽上會凹，密集細線上方因超填（superfill）微凸
        let top = 0.6; const x = i * dx;
        if (x >= 1.25 && x < 3.75) top = 0.45; else if (x >= 1 && x < 4) top = 0.45 + 0.15 * Math.min(Math.abs(x - 1), Math.abs(x - 4)) / 0.25;
        if (region[i] === 2) top += 0.07;
        c[i] = top + rnd(-0.004, 0.004);
      }
    }
    const sm = new Float32Array(N), p = new Float32Array(N);
    function step(dt) {
      const z = i => Math.max(c[i], d[i]);
      const Wn = 200; let acc = 0; const pre = new Float32Array(N + 1);
      for (let i = 0; i < N; i++) { acc += z(i); pre[i + 1] = acc; }
      for (let i = 0; i < N; i++) { const a = Math.max(0, i - Wn / 2), b = Math.min(N, i + Wn / 2); sm[i] = (pre[b] - pre[a]) / (b - a); }
      const alpha = 4 - 0.4 * S.P;
      let mean = 0; for (let i = 0; i < N; i++) { p[i] = Math.max(0, 1 + alpha * (z(i) - sm[i]) / 0.1); mean += p[i]; } mean /= N;
      const V = S.rpm / 60, kcu = 0.0165, kd = kcu / 28;
      for (let i = 0; i < N; i++) {
        const pi = S.P * p[i] / mean;
        if (c[i] > d[i] + 1e-4) { c[i] -= kcu * pi * V * dt; if (c[i] < d[i]) c[i] = d[i] - 1e-5; }
        else { d[i] -= kd * pi * V * dt; c[i] = Math.min(c[i], d[i] - 1e-5); }
      }
    }
    function cuFrac() { let n = 0; for (let i = 0; i < N; i++) if (c[i] > d[i] + 1e-4) n++; return n / N; }
    function setup() {
      initProfile();
      S = { P: 3, rpm: 70, run: false, done: false, t: 0, sig: [], scr: 0 };
      side.innerHTML = `<div class="st">第 6 站 · 研磨區</div><h2>2003 年 · 第一層銅導線</h2>
        <div class="task">把溝槽外多餘的銅磨乾淨（<b>不能留殘銅</b>），同時讓寬導線的碟形凹陷 <b>&lt; 30 nm</b>、密集區的介電層侵蝕越少越好。</div>
        ${sl('cP', '下壓力', 1, 6, 0.1, S.P)}
        ${sl('cV', '平台轉速', 30, 120, 1, S.rpm)}
        <canvas class="ch" id="cX" style="height:170px"></canvas>
        ${readouts([['cDish', '寬線碟形凹陷'], ['cEro', '密集區侵蝕'], ['cRes', '場區殘銅'], ['cT', '研磨時間 s']])}
        <canvas class="ch" id="cC" style="height:120px"></canvas>
        <button class="go" id="cGo">開始研磨</button>
        <div class="why">上圖是放大的剖面（垂直方向放大）：左邊是一條 3 µm 的寬導線，中間是 0.1 µm 線寬的密集陣列，右邊是 0.6 µm 的導線。下圖是馬達電流。壓力越大磨得越快，但磨墊越容易壓進寬溝槽，超過 4 psi 還會刮傷晶圓。</div>`;
      bindSl('cP', v => v.toFixed(1) + ' psi', v => S.P = v);
      bindSl('cV', v => v + ' rpm', v => S.rpm = v);
      $('#cGo').onclick = () => { if (!S.run && !S.done) { S.run = true; $('#cGo').textContent = '停止研磨'; beep(260, .2, 'sawtooth'); } else if (S.run) stop(); };
      G.key = (e, dn) => { if (dn && e.code === 'Space') { e.preventDefault(); $('#cGo').click(); } };
      drawX();
    }
    function metrics() {
      let fd = 0, fn = 0, wc = 0, wn = 0, er = 0, en = 0, rs = 0, rn = 0, nc = 0, nn = 0;
      for (let i = 0; i < N; i++) {
        const x = i * dx;
        if ((x > 4.3 && x < 5) || (x > 0.2 && x < 0.8)) { fd += d[i]; fn++; }
        if (x > 2 && x < 3) { wc += c[i]; wn++; }
        if (region[i] === 2 && !trench[i]) { er += d[i]; en++; }
        if (!trench[i]) { rn++; if (c[i] > d[i] + 0.003) rs++; }
        if (region[i] === 2 && trench[i]) { nc += c[i] + 0.3; nn++; }
      }
      const field = fd / fn;
      return { dish: Math.max(0, field - wc / wn), ero: Math.max(0, -er / en), res: rs / rn, field, cuThick: nc / nn };
    }
    function stop() {
      S.run = false; S.done = true; beep(600, .1);
      const m = metrics();
      const short = m.res > 0.01;
      const sRes = Math.exp(-m.res * 25), sDish = Math.exp(-Math.max(0, m.dish - 0.03) / 0.04), sEro = Math.exp(-m.ero / 0.05), sScr = Math.exp(-S.scr * 0.25);
      const lost = m.cuThick < 0.12;
      const score = lost ? 0.15 : 0.4 * sRes + 0.25 * sDish + 0.2 * sEro + 0.15 * sScr;
      toast(short ? '還有殘銅，相鄰導線會短路' : lost ? '磨過頭了，細導線的銅快被磨光' : `完成：凹陷 ${(m.dish * 1000).toFixed(0)} nm、侵蝕 ${(m.ero * 1000).toFixed(0)} nm`, 3000);
      laterRound(() => finish(score, [['無殘銅', sRes], ['寬線凹陷', sDish], ['密集區侵蝕', sEro], ['無刮傷', sScr]],
        `<p>研磨 ${S.t.toFixed(1)} 秒，下壓力 ${S.P.toFixed(1)} psi、轉速 ${S.rpm} rpm。碟形凹陷 ${(m.dish * 1000).toFixed(0)} nm，侵蝕 ${(m.ero * 1000).toFixed(0)} nm，細導線剩下 ${(m.cuThick * 1000).toFixed(0)} nm 厚的銅（原本 300 nm）。${S.scr ? `壓力過大，造成 ${S.scr} 道刮傷。` : ''}</p>
        <p>磨墊是有彈性的：圖案比磨墊能「跨過」的距離（平坦化長度，約幾 µm 到幾 mm）還寬的話，磨墊就會壓進去。所以設計規則會要求金屬密度要均勻，空曠的地方要補上不接電的假圖案（dummy fill），讓研磨更平均。</p>
        <p>要磨得這麼平，是因為先進微影的焦深只剩一百奈米上下，表面高低差一大，曝光就會失焦。</p>`,
        [['2000s', 'low-k 介電層', '導線之間的電容會拖慢訊號，所以介電層從 SiO₂（k≈4）換成摻碳、多孔的 low-k 材料。但它軟又脆，CMP 的壓力必須跟著降低。']]), 2400);
    }
    function drawX() {
      const cv = $('#cX'); if (!cv) return; const [x, w, h] = hidpi(cv);
      x.clearRect(0, 0, w, h);
      const top = 22, sy = (h - 34) / 1.05, Y = v => top + (0.7 - v) * sy, X = i => i / N * w;
      x.fillStyle = '#5a6b7a'; x.beginPath(); x.moveTo(0, h);
      for (let i = 0; i < N; i++) x.lineTo(X(i), Y(d[i] > -0.29 && !trench[i] ? d[i] : -0.3)); x.lineTo(w, h); x.fill();
      x.fillStyle = '#c8783c';
      for (let i = 0; i < N; i++) { const bot = trench[i] ? -0.3 : d[i]; if (c[i] > bot + 1e-4) { x.fillRect(X(i), Y(c[i]), w / N + 0.6, Y(bot) - Y(c[i])); } }
      // 介電層場區 (非溝槽) 頂部
      x.fillStyle = '#5a6b7a'; for (let i = 0; i < N; i++) if (!trench[i]) x.fillRect(X(i), Y(d[i]), w / N + 0.6, Y(-0.3) - Y(d[i]));
      x.fillStyle = '#c8783c'; for (let i = 0; i < N; i++) if (!trench[i] && c[i] > d[i] + 1e-4) x.fillRect(X(i), Y(c[i]), w / N + 0.6, Y(d[i]) - Y(c[i]));
      x.strokeStyle = 'rgba(22,24,27,.35)'; x.setLineDash([3, 3]); x.beginPath(); x.moveTo(0, Y(0)); x.lineTo(w, Y(0)); x.stroke(); x.setLineDash([]);
      x.font = '12px "Noto Sans TC",sans-serif'; x.fillStyle = '#16181b';
      x.fillText('寬導線 3 µm', X(80), 14); x.fillText('密集細線', X(250), 14); x.fillText('0.6 µm', X(408), 14);
      x.fillStyle = '#c8783c'; x.fillText('■ 銅', w - 92, h - 6); x.fillStyle = '#5a6b7a'; x.fillText('■ 介電層', w - 52, h - 6);
    }
    function drawSig() {
      const cv = $('#cC'); if (!cv) return;
      const o = plot(cv, { x0: 0, x1: Math.max(20, S.t + 2), y0: 0.8, y1: 1.6, yt: [[1, '1.0'], [1.5, '1.5']], xl: '馬達電流 vs 秒' });
      const { x, X, Y } = o; x.strokeStyle = '#ff5a1f'; x.lineWidth = 2; x.beginPath(); S.sig.forEach(([t, v], i) => i ? x.lineTo(X(t), Y(v)) : x.moveTo(X(t), Y(v))); x.stroke();
    }
    setup();
    let ang = 0, sw = 0;
    this.update = (dt, t) => {
      const spin = S.run ? S.rpm / 60 * Math.PI * 2 * 0.25 : 0.05;
      platen.rotation.y += dt * spin; ang += dt * (S.run ? 2.2 : 0.2); sw += dt * (S.run ? 1 : 0);
      head.position.set(1.7 + Math.sin(sw * 1.3) * 0.5, S.run ? 0.05 : 0.6, 0.4); head.rotation.y = ang;
      drops.forEach((dp, i) => { dp.position.y -= dt * 2.5; if (dp.position.y < 0) dp.position.y = 1.5 + i * 0.1; dp.visible = S.run; });
      if (S.run) {
        const sub = 4; for (let k = 0; k < sub; k++) step(dt / sub);
        S.t += dt;
        if (S.P > 4 && Math.random() < dt * (S.P - 4) * 0.8) { S.scr++; toast('刮傷了，壓力太大，磨粒在晶圓上拖出一道痕'); beep(150, .15, 'square'); }
        S.sig.push([S.t, 1 + 0.5 * cuFrac() * (0.9 + S.P / 30) + gauss() * 0.012]);
        const m = metrics(); setT('cDish', (m.dish * 1000).toFixed(0) + ' nm'); setT('cEro', (m.ero * 1000).toFixed(0) + ' nm'); setT('cRes', (m.res * 100).toFixed(0) + ' %'); setT('cT', S.t.toFixed(1));
        if (m.cuThick < 0.05) stop();
        drawX(); drawSig();
      }
    };
  },
});
