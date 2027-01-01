// 第 5 站：離子佈植（投影射程、通道效應、退火擴散）
G.stages.push({
  name: '離子佈植', place: '佈植機', title: '把原子打進矽裡，深度剛剛好',
  intro: `<p>純矽幾乎不導電。摻進五價的磷或砷，會多出電子，變成 n 型；摻進三價的硼，會多出電洞，變成 p 型。</p>
  <p>佈植機先把摻雜氣體游離，用質量分析磁鐵挑出要的離子（越重越難轉彎），再加速到幾 keV 到幾百 keV 打進晶圓。能量決定平均深度（投影射程 Rp），劑量決定濃度，分布大致是一個高斯。</p>
  <p>有兩個地方容易出錯。矽是晶體，離子如果正對著晶格的走道射進去，會一路滑得很深，這叫通道效應，所以晶圓通常會斜 7° 左右。打完還要退火，把撞亂的晶格修好、讓摻雜原子活化，可是退火也會讓原子擴散，接面跟著變深。</p>`,
  hist: [
    ['1954', '蕭克利的專利', 'William Shockley 申請了用離子束摻雜半導體的專利，但當時的設備還不成熟。'],
    ['1970s', '佈植取代擴散爐', '離子佈植能精準控制劑量和深度，逐漸取代高溫擴散摻雜，先被用在調整 MOS 的臨界電壓。'],
    ['2000s', '尖峰退火', '為了做出只有幾十奈米深的接面，退火時間從爐管的 30 分鐘縮短到 RTA 的幾秒，再到不到一秒的尖峰退火，甚至毫秒級的雷射退火。'],
  ],
  init() {
    newScene(0xdde1e4);
    snapOrb({ x: -2.6, y: 1.2, z: -0.5, r: 19, th: 0.45, ph: 1.0, min: 7, max: 32 });
    const ROUNDS = [
      { y: 1985, name: 'NMOS 源極／汲極', node: '1 µm', xj: [250, 400], sub: 1e16, dmax: 600, note: '接面深度 250–400 nm，峰值濃度至少 10²⁰ cm⁻³，基板是 p 型（10¹⁶）。' },
      { y: 2005, name: '源極／汲極延伸區', node: '65 nm', xj: [15, 30], sub: 1e18, dmax: 80, note: '超淺接面：深度只能 15–30 nm，峰值濃度至少 10²⁰ cm⁻³，p 型井的濃度 10¹⁸。' },
    ];
    const ANN = [
      { id: 'none', n: '不退火', T: 0, t: 0 },
      { id: 'furn', n: '爐管 1000 °C<br><small>30 分鐘</small>', T: 1000, t: 1800 },
      { id: 'rta', n: 'RTA 1050 °C<br><small>10 秒</small>', T: 1050, t: 10 },
      { id: 'spike', n: '尖峰 1050 °C<br><small>約 1 秒</small>', T: 1050, t: 1 },
    ];
    let ri = 0; const res = [];
    // 束線
    const path = [];
    const src = mesh(new THREE.BoxGeometry(1.6, 1.4, 1.4), M(0x3e444b, { metalness: 0.6 }), -8.5, 1.2, -4);
    label('離子源', src, [0, 1.1, 0]);
    path.push(new THREE.Vector3(-8.5, 1.2, -3.3), new THREE.Vector3(-8.5, 1.2, -1.5));
    const Rm = 2; for (let i = 1; i <= 16; i++) { const a = Math.PI - i / 16 * Math.PI / 2; path.push(new THREE.Vector3(-6.5 + Rm * Math.cos(a), 1.2, -1.5 + Rm * Math.sin(a))); }
    path.push(new THREE.Vector3(-1.2, 1.2, 0.5), new THREE.Vector3(0, 1.2, 0.5));
    const mag = mesh(new THREE.TorusGeometry(Rm, 0.42, 12, 40, Math.PI / 2), M(0xc2412d, { metalness: 0.3 }), -6.5, 1.2, -1.5); mag.rotation.x = -Math.PI / 2; mag.rotation.z = Math.PI / 2;
    // TorusGeometry 的弧從 +x 開始，旋轉後對齊
    mag.rotation.set(Math.PI / 2, 0, Math.PI / 2);
    label('質量分析磁鐵', mag, [-1.2, 1.2, 1.4]);
    const acc = mesh(new THREE.CylinderGeometry(0.5, 0.5, 4.2, 24), M(0xd8dbde, { metalness: 0.5, roughness: 0.3 }), -2.9, 1.2, 0.5); acc.rotation.z = Math.PI / 2;
    for (let i = 0; i < 7; i++) { const r = mesh(new THREE.TorusGeometry(0.55, 0.06, 6, 24), M(0x8a9097, { metalness: 0.7 }), -4.6 + i * 0.6, 1.2, 0.5); r.rotation.y = Math.PI / 2; }
    label('加速管', acc, [0, 0.9, 0]);
    // 矽塊（剖面）：表面在 x=0，深度往 +x
    const DL = 3.6;
    const blockMat = M(0x8c949c, { transparent: true, opacity: 0.38, metalness: 0.2, roughness: 0.3, depthWrite: false });
    const block = mesh(new THREE.BoxGeometry(DL, 2.6, 2.6), blockMat, DL / 2, 1.2, 0.5);
    mesh(new THREE.BoxGeometry(0.02, 2.6, 2.6), M(0x5b6670, { transparent: true, opacity: 0.6 }), 0, 1.2, 0.5);
    label('矽晶圓（剖面，往右越深）', block, [0, 1.7, 0]);
    const depthLab = label('', new THREE.Vector3(DL, -0.3, 1.8));
    const jPlane = mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ color: 0xff5a1f, transparent: true, opacity: 0.3, side: THREE.DoubleSide, depthWrite: false }), 0, 1.2, 0.5); jPlane.rotation.y = Math.PI / 2; jPlane.visible = false;
    const jLab = label('接面 xj', jPlane, [0, 1.5, 0]); jLab.hidden = true;
    const tgtPl = [0, 1].map(() => { const p = mesh(new THREE.PlaneGeometry(2.6, 2.6), new THREE.MeshBasicMaterial({ color: 0x1d8a4e, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }), 0, 1.2, 0.5); p.rotation.y = Math.PI / 2; return p; });
    const NP = 90, parts = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffffff }), NP); scene.add(parts);
    const pp = []; for (let i = 0; i < NP; i++) pp.push({ s: -1, bad: false });
    const ND = 1500, dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff }), ND); scene.add(dots); dots.count = 0;
    const dd = []; const dm = new THREE.Object3D();
    const segLen = []; let total = 0; for (let i = 1; i < path.length; i++) { const l = path[i].distanceTo(path[i - 1]); segLen.push(l); total += l; }
    const at = (s, out) => { let i = 0; while (i < segLen.length - 1 && s > segLen[i]) { s -= segLen[i]; i++; } return out.lerpVectors(path[i], path[i + 1], clamp(s / segLen[i], 0, 1)); };
    const COL = { B: 0x2f7de1, P: 0xff8a1f, As: 0x2bb673 };

    let S;
    function prof(st, annealed) {
      const ion = PHYS.ION[st.sp], Rp = ion.Rp(st.E), s0 = ion.dR(Rp), Q = 10 ** st.dose;
      const a = ANN.find(x => x.id === st.ann);
      const Dt = a.T ? PHYS.Dif(ion, a.T) * a.t : 0;
      const s = annealed ? Math.sqrt(s0 * s0 + 2 * Dt * 1e14) : s0; // nm²
      const Lc = 0.8 * Rp + 15, tf = st.tilt ? 0.0003 : 0.06;
      const N = x => { const g = (1 - tf) * Q / (Math.sqrt(2 * Math.PI) * s * 1e-7) * Math.exp(-((x - Rp) ** 2) / (2 * s * s)); const tl = x > Rp ? tf * Q / (Lc * 1e-7) * Math.exp(-(x - Rp) / (annealed ? Lc + 0.3 * s : Lc)) : 0; return g + tl; };
      let pk = 0; for (let x = 0; x <= 2000; x += 0.5) pk = Math.max(pk, N(x));
      let xj = null; for (let x = Rp; x <= 3000; x += 0.25) if (N(x) < S.r.sub) { xj = x; break; }
      return { N, Rp, s, pk, xj, s0, Lc, tf };
    }
    function setup() {
      const r = ROUNDS[ri];
      S = { r, sp: 'B', E: 30, dose: 14, tilt: 1, ann: 'furn', phase: 'set', t: 0 };
      side.innerHTML = `<div class="st">第 5 站 · 佈植機 · ${ri + 1}/${ROUNDS.length}</div><h2>${r.y} 年 · ${r.name}</h2>
        <div class="task">${r.node} 世代的 NMOS 電晶體：${r.note}</div>
        <div class="ctl"><label>離子種類</label>${seg('iSp', Object.entries(PHYS.ION).map(([k, v]) => [k, `${v.name}<br><small>${v.type} 型 · ${v.m} amu</small>`]), S.sp)}</div>
        ${sl('iE', '加速能量', 1, 120, 0.5, S.E)}
        ${sl('iD', '劑量', 13, 16, 0.05, S.dose)}
        <div class="ctl"><label>晶圓傾角</label>${seg('iTl', [['0', '0°（正對晶格）'], ['1', '7°（標準）']], '1')}</div>
        <div class="ctl"><label>退火</label>${seg('iAn', ANN.map(a => [a.id, a.n]), S.ann)}</div>
        <canvas class="ch" id="iC" style="height:180px"></canvas>
        ${readouts([['iRp', '投影射程 Rp'], ['iXj', '退火後接面深度'], ['iPk', '峰值濃度 cm⁻³'], ['iTy', '導電型']])}
        <button class="go" id="iGo">開始佈植</button>
        <div class="why">虛線是剛打進去的分布，實線是退火後的分布。擴散長度約為 √(Dt)，其中擴散係數 D 隨溫度呈指數上升：爐管退火 30 分鐘能推出幾十奈米，尖峰退火只推幾奈米。綠色區間是目標接面深度。</div>`;
      bindSeg('iSp', v => { S.sp = v; upd(); });
      bindSl('iE', v => v + ' keV', v => { S.E = v; upd(); });
      bindSl('iD', v => `${(10 ** (v % 1)).toFixed(1)}×10^${Math.floor(v)} cm⁻²`, v => { S.dose = v; upd(); });
      bindSeg('iTl', v => { S.tilt = +v; upd(); });
      bindSeg('iAn', v => { S.ann = v; upd(); });
      $('#iGo').onclick = run;
      G.key = (e, d) => { if (d && e.code === 'Space') { e.preventDefault(); $('#iGo').click(); } };
      dots.count = 0; dd.length = 0; jPlane.visible = false; jLab.hidden = true;
      depthLab.el.textContent = `深度 ${r.dmax} nm`;
      const sc = DL / r.dmax; tgtPl[0].position.x = r.xj[0] * sc; tgtPl[1].position.x = r.xj[1] * sc;
      upd();
    }
    function upd() {
      const r = S.r, a = prof(S, false), b = prof(S, true), ion = PHYS.ION[S.sp];
      const okType = ion.type === 'n';
      setT('iRp', a.Rp.toFixed(1) + ' nm'); setT('iXj', S.ann === 'none' ? '未活化' : !okType ? '無 pn 接面' : b.xj ? b.xj.toFixed(0) + ' nm' : '—');
      setT('iPk', b.pk.toExponential(1)); setT('iTy', ion.type + ' 型');
      document.getElementById('iTy').style.color = okType ? 'var(--ok)' : 'var(--bad)';
      const xjOK = b.xj && b.xj >= r.xj[0] && b.xj <= r.xj[1] && okType && S.ann !== 'none';
      document.getElementById('iXj').style.color = xjOK ? 'var(--ok)' : 'var(--bad)';
      const o = plot($('#iC'), { x0: 0, x1: r.dmax, y0: 15, y1: 22, log: true, yt: [[15, '1e15'], [18, '1e18'], [21, '1e21']], xt: [[0, '0'], [r.dmax / 2, r.dmax / 2 + ''], [r.dmax, r.dmax + 'nm']], xl: '濃度 vs 深度' });
      const { x, X, Y } = o;
      x.fillStyle = 'rgba(29,138,78,.14)'; x.fillRect(X(r.xj[0]), o.p.t, X(r.xj[1]) - X(r.xj[0]), o.h - o.p.t - o.p.b);
      x.strokeStyle = '#8a9097'; x.setLineDash([2, 3]); x.beginPath(); x.moveTo(X(0), Y(r.sub)); x.lineTo(X(r.dmax), Y(r.sub)); x.stroke();
      x.fillStyle = '#5c636b'; x.fillText('基板', X(r.dmax) - 32, Y(r.sub) - 4);
      const col = '#' + COL[S.sp].toString(16).padStart(6, '0');
      const line = (p, dash) => { x.strokeStyle = col; x.lineWidth = 2; x.setLineDash(dash); x.beginPath(); for (let i = 0; i <= 200; i++) { const d = r.dmax * i / 200, v = p.N(d); i ? x.lineTo(X(d), Y(v)) : x.moveTo(X(d), Y(v)); } x.stroke(); x.setLineDash([]); };
      line(a, [5, 4]); if (S.ann !== 'none') line(b, []);
      S.pa = a; S.pb = b;
    }
    function run() {
      if (S.phase !== 'set') return;
      S.phase = 'imp'; S.t = 0; beep(300, .3, 'sawtooth'); side.querySelectorAll('.seg button, input').forEach(b => b.disabled = true); $('#iGo').disabled = true;
      parts.material.color.setHex(COL[S.sp]); dots.material.color.setHex(COL[S.sp]);
      pp.forEach((p, i) => { p.s = -i * total / NP; p.bad = Math.random() < 0.22; });
    }
    function sampleDepth(p) {
      if (Math.random() < p.tf) return p.Rp + -Math.log(1 - Math.random()) * p.Lc;
      return Math.max(0.3, p.Rp + gauss() * p.s0);
    }
    function evaluate() {
      const r = S.r, b = S.pb, ion = PHYS.ION[S.sp];
      const typeOK = ion.type === 'n', act = S.ann !== 'none';
      let fit = 0;
      if (typeOK && b.xj) { const [lo, hi] = r.xj; fit = b.xj >= lo && b.xj <= hi ? 1 : Math.exp(-(b.xj < lo ? lo - b.xj : b.xj - hi) / (0.3 * (hi - lo))); }
      const dose = b.pk >= 1e20 ? 1 : Math.sqrt(b.pk / 1e20);
      const sc = typeOK ? (act ? fit * 0.7 + dose * 0.3 : 0.08) : 0.03;
      res.push({ sc, fit, dose, typeOK, act, xj: b.xj, st: { ...S }, ch: S.tilt === 0 });
      const msg = !typeOK ? '硼是 p 型，打進 p 型基板做不出 pn 接面' : !act ? '沒退火，摻雜原子卡在晶格縫隙裡，晶格也被撞亂了，幾乎不導電' : `接面深度 ${b.xj.toFixed(0)} nm（目標 ${r.xj[0]}–${r.xj[1]}）`;
      toast(msg, 3400);
      laterRound(() => { ri++; if (ri < ROUNDS.length) setup(); else end(); }, 3000);
    }
    setup();
    const tmp = new THREE.Vector3();
    this.update = (dt, t) => {
      const sc = DL / S.r.dmax;
      parts.visible = S.phase === 'imp';
      if (S.phase === 'imp') {
        S.t += dt;
        pp.forEach((p, i) => {
          p.s += dt * 9;
          if (p.s < 0) { dm.position.set(-99, 0, 0); }
          else {
            const magEnd = segLen[0] + 0.2;
            if (p.bad && p.s > magEnd) { const k = p.s - magEnd; at(magEnd, tmp); tmp.z += k; if (k > 1.4) { p.s = -rnd(0, 2); p.bad = Math.random() < 0.22; } dm.position.copy(tmp); }
            else if (p.s >= total) {
              if (dots.count < ND && S.t < 4) { const d = sampleDepth(S.pa); dd.push({ d, y: 1.2 + rnd(-1.15, 1.15), z: 0.5 + rnd(-1.15, 1.15), d2: d }); dots.count = dd.length; }
              p.s = -rnd(0, 1.5); p.bad = Math.random() < 0.22; dm.position.set(-99, 0, 0);
            } else { at(p.s, tmp); dm.position.copy(tmp); }
          }
          dm.updateMatrix(); parts.setMatrixAt(i, dm.matrix);
        });
        parts.instanceMatrix.needsUpdate = true;
        if (S.t > 4.6) {
          S.phase = 'ann'; S.t = 0;
          const b = S.pb, extra = Math.sqrt(Math.max(0, b.s * b.s - S.pa.s0 * S.pa.s0));
          dd.forEach(q => q.d2 = S.ann === 'none' ? q.d : Math.max(0.3, q.d + gauss() * extra));
          if (S.ann !== 'none') { toast('退火中…晶格修復，摻雜原子開始擴散'); beep(200, .4); }
        }
      }
      if (S.phase === 'ann') {
        S.t += dt; const k = clamp(S.t / 1.6, 0, 1);
        block.material.emissive = block.material.emissive || new THREE.Color(); blockMat.emissive.setRGB(0.8 * Math.sin(k * Math.PI), 0.25 * Math.sin(k * Math.PI), 0);
        if (S.t > 1.8) { S.phase = 'eval'; const b = S.pb; if (b.xj && PHYS.ION[S.sp].type === 'n' && S.ann !== 'none') { jPlane.visible = true; jPlane.position.x = Math.min(b.xj * sc, DL); jLab.hidden = false; } evaluate(); }
      }
      if (dd.length) {
        const k = S.phase === 'ann' ? clamp(S.t / 1.6, 0, 1) : S.phase === 'eval' ? 1 : 0;
        dd.forEach((q, i) => { dm.position.set(Math.min(lerp(q.d, q.d2, k) * sc, DL * 1.6), q.y, q.z); dm.updateMatrix(); dots.setMatrixAt(i, dm.matrix); });
        dots.instanceMatrix.needsUpdate = true;
      }
    };
    const end = () => {
      const [A, B] = res;
      finish((A.sc + B.sc) / 2, [['1985 接面深度', A.fit], ['1985 濃度與活化', A.act && A.typeOK ? A.dose : 0], ['2005 超淺接面', B.fit], ['2005 濃度與活化', B.act && B.typeOK ? B.dose : 0]],
        `<p>2005 年你用了 ${PHYS.ION[B.st.sp].name}、${B.st.E} keV、${ANN.find(a => a.id === B.st.ann).n.replace(/<.*?>/g, ' ')}。${B.ch || A.ch ? '有一次你用 0° 正對晶格，一部分離子順著通道滑得很深，拖出一條長尾巴，接面被拉深了。' : '傾斜 7° 讓晶格看起來像亂排的原子，壓住了通道效應。'}</p>
        <p>砷的質量是 75，比磷的 31 重得多，同樣的能量打得比較淺，分布也比較窄，所以超淺接面多半用砷。硼最輕，常改用 BF₂⁺ 分子離子，等效能量才能降下來。</p>
        <p>接面深度 xj 是摻雜濃度降到等於基板濃度的位置。電晶體越小，xj 就要越淺，否則源極和汲極的空乏區會在通道底下碰在一起（短通道效應）。所以每一代能用的熱預算（溫度 × 時間）都比上一代少。</p>`,
        [['1940', 'pn 接面的發現', '貝爾實驗室的 Russell Ohl 發現一根有裂縫的矽棒照光就會產生電壓：裂縫兩側的雜質不同，意外形成了第一個 pn 接面。']]);
    };
  },
});
