// 第 1 站：柴可拉斯基法拉晶
G.stages.push({
  name: '拉晶', place: '長晶爐', title: '從熔湯裡拉出一根單晶',
  intro: `<p>沙子先在電弧爐裡還原成矽，再用西門子法純化到 11 個 9（99.999999999%）。這些多晶矽放進石英坩堝，加熱到 1414 °C 熔掉，再把一小塊單晶晶種沾進去，一邊轉一邊往上提。</p>
  <p>你能調的只有拉速和加熱功率。拉快一點，或熔湯熱一點，晶棒就會變細。</p>
  <p>一開始先拉一段直徑不到 8 mm 的細頸。晶種剛碰到熔湯時會被熱衝擊弄出差排，拉細頸就是讓這些差排從側面跑掉。之後放慢、降溫，讓晶棒長到 300 mm，再把直徑穩住。熔湯越拉越少，溫度也會慢慢飄。</p>`,
  hist: [
    ['1916', '柴可拉斯基的意外', '波蘭化學家 Jan Czochralski 把筆誤沾進熔融的錫裡，拉出了一條細長的單晶，這個方法後來以他命名。'],
    ['1950', '貝爾實驗室用它長鍺單晶', 'Gordon Teal 與 John Little 用柴氏法長出單晶鍺，證明單晶做出來的電晶體遠比多晶好。'],
    ['1959', 'Dash 縮頸法', 'William Dash 發現先拉出一段很細的晶頸，差排就會滑出晶體表面，從此能長出「零差排」的矽晶棒。'],
  ],
  init() {
    const L = newScene(0x17191c);
    L.hemi.intensity = 0.35; L.sun.intensity = 0.4;
    snapOrb({ x: 0, y: 3.2, z: 0, r: 20, th: -0.55, ph: 1.22, min: 8, max: 34 });
    const glow = new THREE.PointLight(0xff8a3c, 2.4, 14, 1.6); glow.position.set(0, 0.6, 0); scene.add(glow);
    // 爐體
    mesh(new THREE.CylinderGeometry(5.6, 5.6, 0.3, 64), M(0x3a3f45, { metalness: 0.6 }), 0, -2.6, 0);
    const shell = mesh(new THREE.CylinderGeometry(5.4, 5.4, 9, 64, 1, true, Math.PI * 0.15, Math.PI * 1.35), M(0x8d949b, { metalness: 0.7, roughness: 0.35, side: THREE.DoubleSide }), 0, 2, 0);
    label('爐體（剖開示意）', shell, [-4.6, 3.8, -2]);
    const sus = mesh(new THREE.CylinderGeometry(4.3, 3.9, 2.6, 64, 1, true), M(0x2b2d30, { roughness: 0.9, side: THREE.DoubleSide }), 0, -1.1, 0);
    mesh(new THREE.CircleGeometry(3.9, 64), M(0x2b2d30), 0, -2.39, 0).rotation.x = -Math.PI / 2;
    const cru = mesh(new THREE.CylinderGeometry(4.05, 3.7, 2.4, 64, 1, true), M(0xf2efe8, { transparent: true, opacity: 0.55, roughness: 0.15, side: THREE.DoubleSide }), 0, -1.0, 0);
    label('石英坩堝', cru, [-3.6, 0.6, 2]);
    label('石墨承載座', sus, [3.9, -1.2, 1.2]);
    const heaters = [];
    for (let i = 0; i < 4; i++) { const h = mesh(new THREE.TorusGeometry(4.7, 0.09, 8, 80), M(0x220a00, { emissive: 0xff4a10, emissiveIntensity: 1 }), 0, -2 + i * 0.6, 0); h.rotation.x = Math.PI / 2; heaters.push(h); }
    label('石墨加熱器', heaters[1], [4.7, 0, 0]);
    const meltMat = M(0xffb14a, { emissive: 0xff7a1a, emissiveIntensity: 1.25, roughness: 0.25 });
    const melt = mesh(new THREE.CircleGeometry(3.98, 64), meltMat, 0, 0, 0); melt.rotation.x = -Math.PI / 2;
    label('矽熔湯 1414 °C', melt, [-2.2, 0, -1.5]);
    const menMat = new THREE.MeshBasicMaterial({ color: 0xffe2a0 });
    const men = mesh(new THREE.TorusGeometry(0.1, 0.035, 8, 48), menMat, 0, 0.02, 0); men.rotation.x = Math.PI / 2;
    const rod = mesh(new THREE.CylinderGeometry(0.06, 0.06, 1, 12), M(0xb9c0c7, { metalness: 0.8, roughness: 0.3 }), 0, 0, 0);
    label('拉晶軸', rod, [0.4, 0, 0]);
    const ingMat = M(0x9aa3ad, { metalness: 0.85, roughness: 0.28, emissive: 0x3a1a00, emissiveIntensity: 0.5 });
    let ing = null;
    const ingLabel = label('單晶矽棒', new THREE.Vector3(), [0, 0, 0]); ingLabel.hidden = true;

    // 狀態
    const S = { v: 3.2, H: 70, T: 1426, r: 2.5, L: 0, phase: 'neck', disl: 100, drift: 0, prof: [[2.5, 0]], errs: [], hist: [], t: 0, done: false, broke: false, lastDr: 0, loss: 0 };
    const target = 150, neckLen = 110, bodyLen = 420;
    side.innerHTML = `<div class="st">第 1 站 · 長晶爐</div><h2>拉晶</h2>
      <div class="task" id="czTask"></div>
      ${sl('czV', '拉速', 0.3, 4, 0.01, S.v)}
      ${sl('czH', '加熱功率', 0, 100, 1, S.H)}
      <p style="font-size:13px;color:var(--mute)">鍵盤：<kbd>W</kbd><kbd>S</kbd> 調拉速，<kbd>A</kbd><kbd>D</kbd> 調加熱</p>
      ${readouts([['czD', '直徑 mm'], ['czT', '熔湯溫度 °C'], ['czL', '長度 mm'], ['czX', '殘留差排']])}
      <canvas class="ch" id="czC"></canvas>
      <div class="why">模型裡，晶棒半徑會慢慢往一個平衡值靠，拉速越快、熔湯越熱，這個值就越小。實際的爐子也是這樣：拉太快，固液界面放出的潛熱帶不走，結晶前緣就往中心縮。</div>`;
    const vEl = bindSl('czV', v => v.toFixed(2) + ' mm/min', v => S.v = v);
    const hEl = bindSl('czH', v => v + ' %', v => S.H = v);
    const keys = {};
    G.key = (e, d) => { keys[e.key.toLowerCase()] = d; };
    const chart = $('#czC');

    function task() {
      setT('czTask', ''); const t = $('#czTask');
      t.innerHTML = S.phase === 'neck' ? `<strong>步驟 1：縮頸</strong>　把直徑壓在 <b>8 mm 以下</b>，拉出 ${neckLen} mm 的細晶頸，讓差排排出。提示：拉速拉高、功率調高。`
        : S.phase === 'crown' ? `<strong>步驟 2：放肩</strong>　放慢拉速、降低功率，讓直徑長到 <b>300 mm</b>。要慢慢降，直徑一下子暴衝會失去單晶結構。`
        : S.phase === 'body' ? `<strong>步驟 3：等徑</strong>　把直徑穩在 <b>300 ± 6 mm</b>，拉完 ${bodyLen} mm。熔湯越來越少，溫度會慢慢往上飄。拉速大約 1.1–1.4 mm/min 附近，小幅微調就好（前 40 mm 是穩定期，不計分）。`
        : `<strong>步驟 4：收尾</strong>　自動把直徑縮成圓錐，避免熱衝擊讓差排回竄。`;
    }
    task();
    let rebuild = 0;
    this.update = dt => {
      if (S.done) return;
      if (keys.w) { S.v = clamp(S.v + dt * 0.8, 0.3, 4); vEl.value = S.v; vEl.dispatchEvent(new Event('input')); }
      if (keys.s) { S.v = clamp(S.v - dt * 0.8, 0.3, 4); vEl.value = S.v; vEl.dispatchEvent(new Event('input')); }
      if (keys.d) { S.H = clamp(S.H + dt * 25, 0, 100); hEl.value = Math.round(S.H); hEl.dispatchEvent(new Event('input')); }
      if (keys.a) { S.H = clamp(S.H - dt * 25, 0, 100); hEl.value = Math.round(S.H); hEl.dispatchEvent(new Event('input')); }
      S.t += dt;
      // 熔湯溫度：功率設定點 + 漂移（熔湯變少 → 同功率下過熱）
      const bodyFrac = S.phase === 'body' ? clamp((S.L - S.bodyStart) / bodyLen, 0, 1) : 0;
      S.drift += (gauss() * 0.9 - S.drift * 0.15) * dt;
      const Tset = 1414 + (S.H - 50) * 0.6 + bodyFrac * 5 + S.drift * 1.5 + Math.sin(S.t * 0.7) * 0.6;
      S.T += (Tset - S.T) * dt / 2.2;
      let req = 230 - 55 * S.v - 9 * (S.T - 1414);
      if (S.phase === 'tail') req = Math.max(0, S.r - 60 * dt * 3);
      req = clamp(req, 0.5, 230);
      const r0 = S.r;
      S.r += (req - S.r) * dt / (S.phase === 'tail' ? 0.4 : 2.0);
      const dr = (S.r - r0) / dt; // mm/s
      const dL = S.v * 6 * dt; // 遊戲時間：1 秒 = 6 分鐘
      S.L += dL;
      if (S.phase === 'neck') {
        if (S.r < 4) S.disl = Math.max(0, S.disl - dL * 0.95);
        if (S.L > neckLen && S.disl <= 8) { S.phase = 'crown'; toast('晶頸完成，差排已排除，開始放肩'); beep(880, .12); task(); }
        if (S.L > neckLen * 2.2) { S.phase = 'crown'; toast('晶頸太粗，差排沒排乾淨，只好照樣往下拉'); beep(300, .2); task(); }
      } else if (S.phase === 'crown') {
        if (dr > 30) { S.loss += dt; if (S.loss > 0.6) { S.disl = Math.min(100, S.disl + 15); S.loss = 0; toast('直徑衝太快，單晶結構垮了（loss of structure）'); beep(240, .2, 'square'); } }
        if (S.r >= target - 8) { S.phase = 'body'; S.bodyStart = S.L; toast('進入等徑段，穩住 300 mm'); beep(880, .12); task(); }
      } else if (S.phase === 'body') {
        if (S.L - S.bodyStart > 40) S.errs.push(Math.abs(S.r * 2 - target * 2));
        if (Math.abs(dr) > 16) { S.loss += dt; if (S.loss > 0.5) { S.disl = Math.min(100, S.disl + 20); S.loss = 0; toast('直徑劇烈變動，產生新的差排'); beep(240, .2, 'square'); } }
        if (S.L - S.bodyStart >= bodyLen) { S.phase = 'tail'; task(); toast('等徑完成，開始收尾'); }
      } else if (S.phase === 'tail' && S.r < 3) { S.done = true; laterRound(end, 900); }
      if (S.r > 25) S.grown = true;
      if (S.grown && S.phase !== 'tail' && S.r < 2.2) { S.done = true; S.broke = true; laterRound(end, 300); }
      const last = S.prof[S.prof.length - 1];
      if (S.L - last[1] > 2.5) S.prof.push([S.r, S.L]);
      if (S.hist.length === 0 || S.L - S.hist[S.hist.length - 1][0] > 2) S.hist.push([S.L, S.r * 2, S.phase]);
      // 3D 更新（1 單位 = 100 mm，長度縮放 1/1.4 以塞進爐內）
      const ls = 1 / 140;
      rebuild -= dt;
      if (rebuild <= 0) {
        rebuild = 0.08;
        const pts = [new THREE.Vector2(0.03, S.L * ls + 0.02)];
        for (const [r, l] of S.prof) pts.push(new THREE.Vector2(Math.max(r / 100, 0.02), (S.L - l) * ls));
        pts.push(new THREE.Vector2(Math.max(S.r / 100, 0.02), 0), new THREE.Vector2(0.001, 0));
        if (ing) { ing.geometry.dispose(); scene.remove(ing); }
        ing = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), ingMat); ingMat.side = THREE.DoubleSide; scene.add(ing);
        ingLabel.obj = new THREE.Vector3(S.r / 100 + 0.5, S.L * ls * 0.5, 0); ingLabel.hidden = S.r < 40;
      }
      if (ing) ing.rotation.y += dt * 0.8;
      const top = S.L * ls;
      rod.scale.y = Math.max(0.1, 8.5 - top); rod.position.y = top + rod.scale.y / 2;
      men.scale.setScalar(Math.max(S.r / 100, 0.03) / 0.1);
      orbT.y = clamp(top * 0.5 + 1.5, 1.5, 5);
      const hp = 0.5 + S.H / 100;
      heaters.forEach((h, i) => h.material.emissiveIntensity = hp * (1 + 0.08 * Math.sin(S.t * 3 + i)));
      meltMat.emissiveIntensity = 1 + (S.T - 1414) * 0.03 + Math.sin(S.t * 5) * 0.03;
      glow.intensity = 2 + hp;
      setT('czD', (S.r * 2).toFixed(1)); setT('czT', S.T.toFixed(1)); setT('czL', S.L.toFixed(0)); setT('czX', S.disl.toFixed(0) + ' %');
      drawChart();
    };
    function drawChart() {
      const o = plot(chart, { x0: 0, x1: Math.max(neckLen * 1.6 + bodyLen + 80, S.L + 20), y0: 0, y1: 360, yt: [[0, '0'], [150, '150'], [300, '300']], xl: '長度 mm → 直徑' });
      const { x, X, Y } = o;
      x.fillStyle = 'rgba(29,138,78,.15)'; x.fillRect(X(0), Y(312), X(o.w) , Y(288) - Y(312));
      x.fillStyle = 'rgba(15,110,140,.12)'; x.fillRect(X(0), Y(8), X(neckLen) - X(0), Y(0) - Y(8));
      x.strokeStyle = '#ff5a1f'; x.lineWidth = 2; x.beginPath();
      S.hist.forEach(([l, d], i) => i ? x.lineTo(X(l), Y(d)) : x.moveTo(X(l), Y(d))); x.stroke();
    }
    const end = () => {
      const neckOK = clamp(1 - S.disl / 100, 0, 1);
      const rms = S.errs.length ? Math.sqrt(S.errs.reduce((a, b) => a + b * b, 0) / S.errs.length) : 99;
      const unif = S.broke ? 0 : Math.exp(-rms / 25);
      const score = S.broke ? 0.15 : 0.4 * neckOK + 0.6 * unif;
      finish(score, [['零差排程度', neckOK], ['直徑均勻度', unif]],
        `<p>${S.broke ? '晶棒被拉得太細，和熔湯脫離了。' : `等徑段直徑的均方根誤差 ${rms.toFixed(1)} mm。`}實際的長晶爐會用紅外線相機盯著熔湯和晶棒交界的那圈亮環，自動調拉速和加熱器。</p>
        <p>差排是晶格裡一整排原子錯了位，電流會沿著它漏掉，所以這裡留下的差排，最後都會算進良率。拉好的晶棒接著用鑽石線鋸切成 775 µm 厚的晶圓，再研磨、拋光到幾乎沒有起伏。</p>`,
        [['1960s', '晶圓越做越大', '從 1 吋、2 吋一路長到 2001 年開始量產的 300 mm（12 吋）。直徑越大，每片能切出的晶片越多。']]);
    };
  },
});
