// 第 8 站：覆晶封裝（回焊曲線、自我對位、熱膨脹不匹配與熱循環壽命）
G.stages.push({
  name: '封裝', place: '封裝廠', title: '把晶粒焊上基板，再撐過冷熱',
  intro: `<p>通過針測的晶粒切下來以後，要接到封裝基板上才能用。這一站用覆晶（flip chip）：晶粒正面長滿小錫球，翻過來對準基板上的焊墊，送進回焊爐一起加熱。</p>
  <p>錫銀銅焊錫在約 217°C 熔化。溫度曲線要分段：先慢慢升溫、在 150～200°C 待一陣子讓整片受熱均勻，再衝過熔點，維持一段時間讓錫潤濕焊墊，最後降溫。錫熔化時表面張力會把放歪的晶粒自己拉正。</p>
  <p>焊好之後還有第二關。晶片的熱膨脹係數大約 2.6 ppm/K，有機基板大約 17，每次開機關機兩邊伸縮不一樣，夾在中間的錫球會被反覆拉扯。</p>`,
  hist: [
    ['1957', '打線接合', 'Bell Labs 發表熱壓接合，用細金線把晶片接到外面的接腳。到今天仍是最常見的接法之一。'],
    ['1960s', 'IBM 的覆晶', 'IBM 在 1960 年代把焊錫凸塊做在晶片上，翻過來直接焊在基板上，後來叫 C4（controlled collapse chip connection）。錫熔化時「受控地塌下」，表面張力決定晶片停在多高。'],
    ['2006', '無鉛焊錫', '歐盟 RoHS 指令在 2006 年 7 月生效，電子產品大多改用錫銀銅焊錫。熔點從錫鉛的 183°C 升到約 217°C，回焊曲線整個往上移。'],
    ['2011', '矽中介層', 'Xilinx 開始出貨 Virtex-7 2000T 的樣品：四顆 FPGA 晶粒並排放在一片台積電做的矽中介層上，中間拉了一萬多條連線。台積電後來把這類做法叫 CoWoS，現在的 AI 加速器大多靠它把運算晶粒和 HBM 接在一起。'],
  ],
  init() {
    newScene(0x2a2d31); scene.fog = null;
    snapOrb({ x: 0, y: 0.3, z: 0, r: 12, th: 0.55, ph: 1.08, min: 5, max: 22 });
    // ── 數值模型 ──
    const TL = 217, TAU = 40, SPEED = 10, T0 = 25;
    const f = G.final && G.final.opt ? G.final.opt : { id: 'c2', n: '2 顆小晶片', A: 4, k: 2 };
    const side_mm = Math.sqrt(f.A * 100); // 晶粒邊長 mm
    // ── 3D：回焊爐裡的一顆覆晶 ──
    mesh(new THREE.BoxGeometry(14, 0.2, 9), M(0x3b4046, { metalness: 0.6, roughness: 0.5 }), 0, -0.55, 0);
    const heatM = new THREE.MeshStandardMaterial({ color: 0x40302a, emissive: 0xff5a1f, emissiveIntensity: 0, roughness: 0.6 });
    for (let i = -2; i <= 2; i++) { mesh(new THREE.CylinderGeometry(0.09, 0.09, 8.4, 12), heatM, i * 2.6, 5.2, 0).rotation.x = Math.PI / 2; mesh(new THREE.CylinderGeometry(0.09, 0.09, 8.4, 12), heatM, i * 2.6, -0.42, 0).rotation.x = Math.PI / 2; }
    const glow = new THREE.PointLight(0xff6a2a, 0, 14); glow.position.set(0, 3, 0); scene.add(glow);
    const sub = new THREE.Group(); scene.add(sub);
    const subM = mesh(new THREE.BoxGeometry(6, 0.32, 6), M(0x1f5a3d, { roughness: 0.7 }), 0, -0.16, 0, sub);
    label('有機基板', subM, [2.6, 0.3, 2.6]);
    const N = 9, P = 0.38, R = 0.13, H0 = 0.3; // 錫球格點、間距、半徑、高度（未熔）
    const padM = M(0xc9804a, { metalness: 0.8, roughness: 0.3 });
    const pads = new THREE.InstancedMesh(new THREE.BoxGeometry(0.2, 0.02, 0.2), padM, N * N); sub.add(pads);
    const o3 = new THREE.Object3D(), bumpsXY = [];
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = (i - (N - 1) / 2) * P, z = (j - (N - 1) / 2) * P; bumpsXY.push([x, z]); o3.position.set(x, 0.01, z); o3.updateMatrix(); pads.setMatrixAt(i * N + j, o3.matrix); }
    const chip = new THREE.Group(); scene.add(chip);
    const dieS = N * P + 0.2;
    const die = mesh(new THREE.BoxGeometry(dieS, 0.26, dieS), M(0x8d97a8, { metalness: 0.75, roughness: 0.22 }), 0, 0, 0, chip);
    label('晶粒（翻面）', die, [0, 0.45, 0]);
    const bumpM = M(0x9ea4aa, { metalness: 0.7, roughness: 0.45 });
    const bumps = new THREE.InstancedMesh(new THREE.SphereGeometry(R, 14, 10), bumpM, N * N); bumps.instanceMatrix.setUsage(THREE.DynamicDrawUsage); chip.add(bumps);
    const cOk = new THREE.Color(0xb9c0c6), cBad = new THREE.Color(0xe53935), cWarn = new THREE.Color(0xffb300);
    bumpsXY.forEach((_, k) => bumps.setColorAt(k, cOk));
    const uf = mesh(new THREE.BoxGeometry(dieS + 0.25, 0.3, dieS + 0.25), new THREE.MeshStandardMaterial({ color: 0xd8c79a, transparent: true, opacity: 0.55, roughness: 0.8 }), 0, 0.15, 0, sub); uf.visible = false;
    const ip = mesh(new THREE.BoxGeometry(dieS + 0.9, 0.18, dieS + 0.9), M(0x7d8794, { metalness: 0.7, roughness: 0.3 }), 0, 0.09, 0, sub); ip.visible = false;
    const OFF0 = { x: 0.24, z: -0.17, r: 0.1 };
    const S = { ph: 'ready', t: 0, T: T0, set: T0, off: { ...OFF0 }, h: 1, hist: [], maxRamp: 0, soak: 0, tal: 0, peak: T0, melt: 0, molten: 0, done: 0, pkg: 'uf', cyc: 0, fails: [] };
    function layBumps(shear) {
      const hh = H0 * S.h;
      bumpsXY.forEach(([x, z], k) => {
        o3.position.set(x, -0.13 - hh / 2, z); o3.rotation.set(0, 0, 0);
        o3.scale.set(1, hh / (2 * R), 1);
        if (shear) { o3.rotation.z = -shear * x; o3.rotation.x = shear * z; }
        o3.updateMatrix(); bumps.setMatrixAt(k, o3.matrix);
      });
      bumps.instanceMatrix.needsUpdate = true;
      chip.position.set(S.off.x, hh + 0.13, S.off.z); chip.rotation.y = S.off.r;
    }
    layBumps();
    // ── 面板一：回焊 ──
    function panelA() {
      side.innerHTML = `<div class="st">第 8 站 · 封裝廠</div><h2>回焊爐</h2>
        <div class="task">${Journey.practiceOnly?"練習材料是":"這批沿用第 7 站的"}<b>${f.n}</b>。${G.final?"針測得到 "+G.final.goodN+" 顆良品，來自同一批 "+G.final.total+" 顆晶粒。":""}晶粒放歪了一點，沒關係，錫熔化後會自己對正。用爐溫設定把板子的溫度帶過這條曲線：升溫不超過 <b>3°C/秒</b>，150～200°C 待 <b>60～120 秒</b>，超過 217°C 的時間 <b>60～150 秒</b>，最高溫 <b>235～250°C</b>，不要超過 260°C。</div>
        ${sl('rSet', '爐溫設定', 25, 300, 1, 25, '°C')}
        <canvas class="ch" id="rC"></canvas>
        ${readouts([['rT', '板子溫度'], ['rR', '升溫速度'], ['rS', '150～200°C 時間'], ['rL', '217°C 以上時間']])}
        <button class="go" id="rGo">送進回焊爐</button>
        <div class="why">板子溫度會慢慢追上爐溫，差越多追得越快。爐溫一下子調太高，升溫就會太猛：錫膏裡的助焊劑來不及揮發，會噴濺或在焊點裡留下氣孔。爐裡 1 秒 = 畫面上 0.1 秒。</div>`;
      bindSl('rSet', null, v => { S.set = v; });
      $('#rGo').onclick = () => {
        if (S.ph === 'ready') { S.ph = 'run'; $('#rGo').textContent = '提早出爐'; beep(400, 0.1); }
        else if (S.ph === 'run') endA();
      };
      G.key = (e, d) => { if (!d) return; const el = $('#rSet'); if (!el) return; if (e.code === 'ArrowUp' || e.code === 'ArrowRight') { el.value = +el.value + 5; el.dispatchEvent(new Event('input')); } if (e.code === 'ArrowDown' || e.code === 'ArrowLeft') { el.value = +el.value - 5; el.dispatchEvent(new Event('input')); } if (e.code === 'Space') { e.preventDefault(); $('#rGo').click(); } };
      chart();
    }
    function chart() {
      const c = $('#rC'); if (!c) return;
      const tx = Math.max(360, S.t + 30);
      const o = plot(c, { x0: 0, x1: tx, y0: 0, y1: 280, yt: [[0, '0'], [150, '150'], [217, '217'], [250, '250']], xt: [[0, '0'], [Math.round(tx / 2), Math.round(tx / 2) + 's'], [tx, Math.round(tx) + 's']], xl: '板溫 °C vs 秒' });
      const x = o.x;
      x.fillStyle = 'rgba(47,158,95,.13)'; x.fillRect(o.X(0), o.Y(200), o.X(tx) - o.X(0), o.Y(150) - o.Y(200));
      x.fillStyle = 'rgba(47,158,95,.22)'; x.fillRect(o.X(0), o.Y(250), o.X(tx) - o.X(0), o.Y(235) - o.Y(250));
      x.fillStyle = 'rgba(198,40,40,.15)'; x.fillRect(o.X(0), o.Y(280), o.X(tx) - o.X(0), o.Y(260) - o.Y(280));
      x.strokeStyle = '#c77700'; x.setLineDash([4, 4]); x.beginPath(); x.moveTo(o.X(0), o.Y(TL)); x.lineTo(o.X(tx), o.Y(TL)); x.stroke(); x.setLineDash([]);
      if (S.hist.length > 1) {
        x.strokeStyle = '#8a9099'; x.lineWidth = 1; x.beginPath(); S.hist.forEach(([t, , s], i) => i ? x.lineTo(o.X(t), o.Y(s)) : x.moveTo(o.X(t), o.Y(s))); x.stroke();
        x.strokeStyle = '#c62828'; x.lineWidth = 2.2; x.beginPath(); S.hist.forEach(([t, T], i) => i ? x.lineTo(o.X(t), o.Y(T)) : x.moveTo(o.X(t), o.Y(T))); x.stroke();
      }
    }
    // ── 面板二：基板與熱循環 ──
    const DA = { bare: 14.4, uf: 14.4, si: 14.4 }, UF = { bare: 1, uf: 30, si: 30 }, COST = { bare: 1, uf: 1.08, si: 1.5 };
    const PK = [['bare', '有機基板<br><small>不填底膠</small>'], ['uf', '有機基板＋底膠<br><small>成本 +8%</small>'], ['si', '矽中介層＋底膠<br><small>成本 +50%</small>']];
    const BH = 0.1; // 錫球高度 mm
    // 受力最大的那一圈錫球看到的有效邊長：矽中介層時是整片中介層
    const effSide = p => p === 'si' ? Math.sqrt(f.A * f.k * 100 * 1.3) : side_mm;
    const gam = (p, dnp) => DA[p] * 1e-6 * 165 * dnp / BH / UF[p];
    const life = g => g <= 0 ? 1e9 : 0.5 * Math.pow(g / 0.65, -1 / 0.442); // Coffin–Manson 類型
    const lifeCorner = p => life(gam(p, effSide(p) / Math.SQRT2));
    const bw = p => f.k > 1 && p !== 'si' ? 0.6 : 1;
    const valOf = p => (lifeCorner(p) >= 1000 ? 1 : 0.15) * bw(p) / COST[p];
    function panelB() {
      side.innerHTML = `<div class="st">第 8 站 · 封裝廠</div><h2>撐過冷熱</h2>
        <div class="task">${Journey.practiceOnly?"練習材料是":"這批在第 7 站選的是"}<b>${f.n}</b>，每顆晶粒邊長約 ${side_mm.toFixed(0)} mm。封裝要通過 −40～125°C 的冷熱循環，<b>1,000 次</b>內不能有錫球裂開。${f.k > 1 ? '小晶片之間要拉上千條很密的線，有機基板的線寬做不到那麼細，傳輸頻寬會打折。' : ''}選一種封裝方式。</div>
        <div class="ctl"><label>封裝方式</label>${seg('pP', PK, S.pkg)}</div>
        ${readouts([['pG', '角落錫球剪應變'], ['pN', '預估壽命（次）'], ['pB', '頻寬'], ['pC', '相對成本']])}
        <button class="go" id="pGo">開始冷熱循環</button>
        <div class="why">剪應變 γ ≈ Δα·ΔT·L / h：Δα 是兩種材料熱膨脹係數的差，ΔT 是溫差，L 是錫球離晶粒中心的距離，h 是錫球高度。離中心最遠的角落錫球被拉得最多，最先裂。底膠把晶粒和基板黏成一塊，應力由整片底膠分擔，錫球的應變可以降到幾十分之一。</div>`;
      bindSeg('pP', v => { S.pkg = v; showPkg(); });
      $('#pGo').onclick = () => { if (S.ph !== 'pick') return; S.ph = 'cycle'; S.cyc = 0; side.querySelectorAll('.seg button').forEach(b => b.disabled = true); $('#pGo').disabled = true; setupFails(); };
      G.key = (e, d) => { if (d && e.code === 'Space') { e.preventDefault(); $('#pGo').click(); } };
      showPkg();
    }
    function showPkg() {
      const p = S.pkg; uf.visible = p !== 'bare'; ip.visible = p === 'si';
      sub.position.y = p === 'si' ? -0.18 : 0;
      const g = gam(p, effSide(p) / Math.SQRT2), n = lifeCorner(p);
      setT('pG', (g * 100).toFixed(g < 0.1 ? 2 : 0) + ' %'); setT('pN', n > 1e6 ? '> 百萬' : Math.round(n).toLocaleString());
      setT('pB', bw(p) < 1 ? '打折' : '足夠'); setT('pC', '× ' + COST[p].toFixed(2));
    }
    function setupFails() {
      const p = S.pkg, half = (N - 1) / 2 * P, L = effSide(p) / 2;
      S.fails = bumpsXY.map(([x, z]) => {
        if (!S.melt) return 0;
        const dnp = Math.hypot(x, z) / half * L;
        const scat = Math.exp((Math.random() + Math.random() + Math.random() - 1.5) * 0.35);
        return life(gam(p, dnp)) * scat * (S.wet < 0.7 ? 0.4 + S.wet * 0.6 : 1) * (S.imcPen ? 0.7 : 1);
      });
      S.first = Math.min(...S.fails);
    }
    // ── 迴圈 ──
    let lastChart = 0;
    this.update = (dt, t) => {
      if (S.ph === 'run') {
        const steps = 10, h = dt * SPEED / steps;
        for (let i = 0; i < steps; i++) {
          const rate = (S.set - S.T) / TAU;
          S.T += rate * h; S.t += h;
          if (!S.melt && rate > 0) S.maxRamp = Math.max(S.maxRamp, rate);
          if (!S.melt && S.T >= 150 && S.T <= 200) S.soak += h;
          if (S.T >= TL) { S.tal += h; S.melt = 1; S.molten += h; }
          S.peak = Math.max(S.peak, S.T);
          // 熔化時表面張力把晶粒拉回焊墊上
          if (S.T >= TL) { const k = Math.exp(-h / 4); S.off.x *= k; S.off.z *= k; S.off.r *= k; }
        }
        S.h += ((S.T >= TL ? 0.74 : S.melt ? 0.74 : 1) - S.h) * Math.min(1, dt * 3);
        if (t - lastChart > 0.12) { S.hist.push([S.t, S.T, S.set]); lastChart = t; chart(); }
        setT('rT', S.T.toFixed(0) + ' °C'); setT('rR', ((S.set - S.T) / TAU).toFixed(1) + ' °C/s'); setT('rS', S.soak.toFixed(0) + ' s'); setT('rL', S.tal.toFixed(0) + ' s');
        const rr = $('#rR'); if (rr) rr.style.color = !S.melt && (S.set - S.T) / TAU > 3 ? 'var(--bad)' : '';
        heatM.emissiveIntensity = clamp((S.set - 25) / 275, 0, 1) * 1.6; glow.intensity = clamp((S.set - 25) / 275, 0, 1) * 1.4;
        const hot = clamp((S.T - 25) / 230, 0, 1); bumpM.color.setRGB(0.62 + hot * 0.3, 0.64 + hot * 0.25, 0.67 + hot * 0.2); bumpM.metalness = S.T >= TL ? 0.95 : 0.7; bumpM.roughness = S.T >= TL ? 0.12 : 0.45;
        layBumps();
        if ((S.melt && S.T < 150) || S.t > 720) endA();
      } else if (S.ph === 'cycle') {
        S.cyc += dt * (S.cyc < 1200 ? 320 : 900);
        const ph = Math.sin(t * 7); // 畫面上放慢顯示一冷一熱的伸縮
        const amp = (S.pkg === 'bare' ? 0.035 : 0.0016) * (S.pkg === 'si' ? 1.2 : 1);
        sub.scale.set(1 + ph * amp * 0.6, 1, 1 + ph * amp * 0.6);
        layBumps(ph * amp * 1.2);
        let changed = 0;
        S.fails.forEach((n, k) => { if (n <= S.cyc && !S.fails[k + 'd']) { S.fails[k + 'd'] = 1; bumps.setColorAt(k, cBad); changed = 1; } });
        if (changed) { bumps.instanceColor.needsUpdate = true; beep(220, 0.04, 'sawtooth', 0.03); }
        setT('pN', Math.round(S.cyc).toLocaleString() + ' 次');
        if (S.cyc >= 3000 || S.fails.filter((n, k) => S.fails[k + 'd']).length > 12) { S.ph = 'end'; sub.scale.set(1, 1, 1); layBumps(); laterRound(endB, 900); }
      } else if (S.ph === 'ready') {
        chip.position.y = H0 + 0.13 + Math.sin(t * 2) * 0.01;
      }
    };
    function endA() {
      if (S.ph !== 'run') return; S.ph = 'pick';
      heatM.emissiveIntensity = 0; glow.intensity = 0;
      const ramp = S.maxRamp <= 3 ? 1 : clamp(1 - (S.maxRamp - 3) / 3, 0, 1);
      const soak = S.soak >= 60 && S.soak <= 120 ? 1 : clamp(1 - (S.soak < 60 ? 60 - S.soak : S.soak - 120) / 60, 0, 1);
      S.wet = S.melt ? clamp(S.tal / 60, 0, 1) * clamp(0.4 + 0.6 * (S.peak - TL) / 18, 0, 1) : 0;
      let imc = 1 - clamp((S.tal - 150) / 90, 0, 1) * 0.6 - clamp((S.peak - 250) / 15, 0, 1) * 0.6;
      if (S.peak >= 260) imc = Math.min(imc, 0.2);
      S.imcPen = imc < 0.7; S.imc = clamp(imc, 0, 1);
      const offNow = Math.hypot(S.off.x, S.off.z) / Math.hypot(OFF0.x, OFF0.z);
      S.align = S.melt ? clamp(1 - offNow, 0, 1) : 0;
      S.rA = [['升溫與預熱', (ramp + soak) / 2], ['熔融與潤濕', S.wet], ['自我對位', S.align], ['介金屬與過熱', S.melt ? S.imc : 0]];
      // 焊點品質上色
      bumpsXY.forEach((_, k) => bumps.setColorAt(k, !S.melt ? cBad : S.wet < 0.7 || ramp < 0.6 ? (Math.random() < 0.3 ? cWarn : cOk) : cOk)); bumps.instanceColor.needsUpdate = true;
      bumpM.color.set(0xffffff);
      const msgs = [];
      if (!S.melt) msgs.push('板子一直沒到 217°C，錫球沒熔化，晶粒只是放在上面，電根本接不通。');
      else {
        if (S.maxRamp > 3) msgs.push(`升溫最快到 ${S.maxRamp.toFixed(1)}°C/秒，有些焊點裡留了氣孔（黃色）。`);
        if (S.soak < 60) msgs.push('預熱太短，板子各處溫度還不均勻就衝去熔化了。'); else if (S.soak > 120) msgs.push('預熱太久，助焊劑提早用完，焊墊表面又開始氧化。');
        if (S.wet < 0.7) msgs.push(S.tal < 60 ? `熔化只維持了 ${S.tal.toFixed(0)} 秒，錫還沒完全潤濕焊墊。` : `最高溫只有 ${S.peak.toFixed(0)}°C，錫的流動性不夠。`);
        if (S.peak >= 260) msgs.push(`最高溫衝到 ${S.peak.toFixed(0)}°C，基板和晶粒都可能受損。`); else if (S.tal > 150) msgs.push(`熔化維持了 ${S.tal.toFixed(0)} 秒，錫和銅之間的介金屬長得太厚，焊點變脆。`);
        if (S.align > 0.9) msgs.push('錫一熔化，晶粒就被表面張力拉回焊墊正上方，錫球也塌成固定高度。');
      }
      toast(msgs[0] || '曲線漂亮。', 3600); S.msgA = msgs;
      laterRound(() => { S.ph = 'pick'; panelB(); snapOrb({ x: 0, y: 0, z: 0, r: 9, th: 0.25, ph: 1.15, min: 5, max: 20 }); }, 1400);
      S.ph = 'wait';
    }
    function endB() {
      const p = S.pkg, n = S.melt ? S.first : 0;
      const lifeS = n >= 1000 ? 1 : n <= 1 ? 0 : clamp(Math.log(n) / Math.log(1000), 0, 1) * 0.6;
      const best = Math.max(...PK.map(([k]) => valOf(k)));
      const choice = valOf(p) / best;
      const rows = [...S.rA, ['熱循環壽命', lifeS], ['封裝方式', choice]];
      const score = S.rA.reduce((a, [, v]) => a + v, 0) / 4 * 0.5 + lifeS * 0.25 + choice * 0.25;
      G.pkg = { pkg: p, first: n, ok: n >= 1000 };
      const bestK = PK.find(([k]) => valOf(k) === best)[0];
      const name = { bare: '有機基板不填底膠', uf: '有機基板加底膠', si: '矽中介層加底膠' };
      finish(score, rows,
        `<p>${S.msgA.join('')}</p>
        <p>冷熱循環：${!S.melt ? '焊點本來就沒接上。' : n >= 3000 ? '跑完 3,000 次，一顆錫球都沒裂。' : `第 ${Math.round(n).toLocaleString()} 次循環，${n < 1000 ? '角落的錫球先裂開了，沒通過 1,000 次的考驗。' : '才有第一顆錫球裂開，通過了 1,000 次的考驗。'}`}
        不填底膠時，矽和有機基板差 14 ppm/K，一顆 ${side_mm.toFixed(0)} mm 的晶粒角落錫球每次要承受約 ${(gam('bare', side_mm / Math.SQRT2) * 100).toFixed(0)}% 的剪應變，撐不了幾次。底膠讓應變掉到原來的幾十分之一。</p>
        <p>${f.k > 1 ? `小晶片之間要很密的連線，所以雖然矽中介層貴，${name[bestK]}在這裡還是最划算。這就是 CoWoS 這類封裝存在的原因。矽中介層本身也比有機基板硬，可是它和基板之間一樣有熱膨脹的差，照樣要靠底膠。` : `單一大晶片不需要晶粒之間的密集連線，${name[bestK]}就夠了，多花錢上矽中介層換不到東西。`}</p>
        <p>錫球的「受控塌陷」就是 C4 名字的由來：錫熔化後表面張力撐住晶粒，高度由錫量和焊墊大小決定，順便把晶粒拉正。</p>`,
        [['2020s', '封裝決定一部分效能', 'AI 加速器把運算晶粒和多顆 HBM 放在同一片中介層上。中介層和封裝基板越做越大，翹曲和熱應力成了新的難題。']]);
    }
    panelA();
  },
});
