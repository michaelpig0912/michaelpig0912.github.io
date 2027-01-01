// 第 7 章：量子電腦——疊加、糾纏、Grover 搜尋（雙量子位元的精確狀態向量模擬）
G.stages.push({
  name: '量子電腦', place: '算到盡頭', title: '用兩顆量子位元做疊加和糾纏',
  intro: `<p>1981 年 Richard Feynman 提到，用古典電腦模擬量子系統，需要的資源會隨粒子數指數成長。那乾脆直接用量子系統來算。</p>
  <p>量子位元可以處在 |0⟩ 和 |1⟩ 的疊加：α|0⟩ + β|1⟩，量測時得到 0 的機率是 |α|²。可以把它畫成 Bloch 球上的一根箭頭，北極是 |0⟩，南極是 |1⟩，赤道上是一半一半。</p>
  <p>兩個量子位元還能糾纏。整體的狀態很明確，但單獨看其中一顆，它沒有確定的方向，這時它的箭頭會縮進球心。</p>
  <p>下面的長條是四種結果（|q₀q₁⟩）的機率，顏色代表相位。用量子閘排出電路，完成每一關的要求。</p>`,
  hist: [
    ['1981', 'Feynman 的演講', '在 MIT 的「計算物理」研討會上，Feynman 說：「大自然不是古典的，該死的，要模擬它，最好用量子力學來做。」'],
    ['1985', '通用量子電腦', 'David Deutsch 描述了量子版的通用圖靈機，並提出第一個證明量子比古典快的演算法。'],
    ['1994', 'Shor 演算法', 'Peter Shor 證明量子電腦能有效率地分解大整數，這會威脅到 RSA 加密，之後投入量子計算的人和錢多了很多。'],
  ],
  init() {
    newScene(0xeff0f3);
    snapOrb({ x: 0, y: 1.6, z: 1, r: 16, th: 0, ph: 1.2, min: 6, max: 28 });
    // 稀釋冷凍機吊燈（背景）
    const gold = M(0xc9a227, { metalness: 0.95, roughness: 0.22 });
    const fr = new THREE.Group(); fr.position.set(0, 0, -5); scene.add(fr);
    [[2.2, 6.2], [1.9, 5.1], [1.6, 4.0], [1.3, 2.9], [1.0, 1.9]].forEach(([r, y]) => mesh(new THREE.CylinderGeometry(r, r, 0.12, 48), gold, 0, y, 0, fr));
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; mesh(new THREE.CylinderGeometry(0.05, 0.05, 4.3, 8), gold, Math.cos(a) * 1.0, 4.1, Math.sin(a) * 1.0, fr); }
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; const c = new THREE.CatmullRomCurve3([new THREE.Vector3(Math.cos(a) * 1.9, 5.1, Math.sin(a) * 1.9), new THREE.Vector3(Math.cos(a) * 1.4, 3.4, Math.sin(a) * 1.4), new THREE.Vector3(Math.cos(a) * 0.9, 1.9, Math.sin(a) * 0.9)]); mesh(new THREE.TubeGeometry(c, 20, 0.025, 6), M(0xd07a3a, { metalness: 0.9, roughness: 0.3 }), 0, 0, 0, fr); }
    label('稀釋冷凍機（約 10 mK，量子晶片在最底部）', fr, [0, 7, 0]);
    // Bloch 球
    const blochs = [0, 1].map(k => {
      const g = new THREE.Group(); g.position.set(k ? 2.8 : -2.8, 2.7, 0); scene.add(g);
      mesh(new THREE.SphereGeometry(1.3, 32, 20), new THREE.MeshStandardMaterial({ color: 0x9fb3ff, transparent: true, opacity: 0.12, depthWrite: false }), 0, 0, 0, g);
      const eq = mesh(new THREE.TorusGeometry(1.3, 0.012, 6, 64), M(0x8a9097), 0, 0, 0, g); eq.rotation.x = Math.PI / 2;
      const mer = mesh(new THREE.TorusGeometry(1.3, 0.01, 6, 64), M(0xb7bcc2), 0, 0, 0, g);
      beam(new THREE.Vector3(0, -1.45, 0), new THREE.Vector3(0, 1.45, 0), 0.01, M(0x8a9097), g);
      beam(new THREE.Vector3(-1.45, 0, 0), new THREE.Vector3(1.45, 0, 0), 0.01, M(0xb7bcc2), g);
      beam(new THREE.Vector3(0, 0, -1.45), new THREE.Vector3(0, 0, 1.45), 0.01, M(0xb7bcc2), g);
      const arrow = new THREE.Group(); g.add(arrow);
      const shaft = mesh(new THREE.CylinderGeometry(0.045, 0.045, 1, 12), M(0x2346d8, { emissive: 0x2346d8, emissiveIntensity: 0.3 }), 0, 0.5, 0, arrow);
      const head = mesh(new THREE.ConeGeometry(0.12, 0.28, 16), M(0x2346d8), 0, 1, 0, arrow);
      const dot = mesh(new THREE.SphereGeometry(0.1, 16, 12), M(0xff5a1f), 0, 0, 0, g);
      label(`q${'₀₁'[k]}`, g, [0, 1.95, 0]); label('|0⟩', g, [0, 1.6, 0.0]).el.style.background = 'rgba(35,70,216,.8)'; label('|1⟩', g, [0.35, -1.45, 0]).el.style.background = 'rgba(35,70,216,.8)';
      const note = label('', g, [0, -1.6, 1.4]);
      return { g, arrow, shaft, head, dot, note, cur: new THREE.Vector3(0, 1, 0) };
    });
    // 機率長條
    const bars = [0, 1, 2, 3].map(i => {
      const m = mesh(new THREE.BoxGeometry(0.7, 1, 0.7), M(0x2346d8), -2.1 + i * 1.4, 0, 4.2);
      label(['|00⟩', '|01⟩', '|10⟩', '|11⟩'][i], new THREE.Vector3(-2.1 + i * 1.4, -0.35, 4.9));
      const pl = label('', m, [0, 0.6, 0]); return { m, pl, h: 0.001 };
    });
    mesh(new THREE.BoxGeometry(14, 0.2, 12), M(0xdfe2e6), 0, -0.6, 0);

    // 狀態向量：索引 = q0*2 + q1；複數以 [re, im] 表示
    const s2 = Math.SQRT1_2;
    const one = q => q === 0 ? [2, 3] : [1, 3]; // 該位元為 1 的索引
    let psi;
    const reset = () => { psi = [[1, 0], [0, 0], [0, 0], [0, 0]]; };
    const bit = (i, q) => q === 0 ? (i >> 1) & 1 : i & 1;
    const flip = (i, q) => q === 0 ? i ^ 2 : i ^ 1;
    const G1 = {
      H: (a, b) => [[s2 * (a[0] + b[0]), s2 * (a[1] + b[1])], [s2 * (a[0] - b[0]), s2 * (a[1] - b[1])]],
      X: (a, b) => [b, a],
      Z: (a, b) => [a, [-b[0], -b[1]]],
      S: (a, b) => [a, [-b[1], b[0]]],
    };
    function apply1(g, q) { const n = psi.map(x => x.slice()); for (let i = 0; i < 4; i++) if (!bit(i, q)) { const j = flip(i, q); const [a, b] = G1[g](psi[i], psi[j]); n[i] = a; n[j] = b; } psi = n; }
    function cnot() { const n = psi.map(x => x.slice()); for (let i = 0; i < 4; i++) if (bit(i, 0)) n[i] = psi[flip(i, 1)]; psi = n; }
    function cz() { psi[3] = [-psi[3][0], -psi[3][1]]; }
    const GATES = {
      H0: { n: 'H q₀', f: () => apply1('H', 0) }, H1: { n: 'H q₁', f: () => apply1('H', 1) },
      X0: { n: 'X q₀', f: () => apply1('X', 0) }, X1: { n: 'X q₁', f: () => apply1('X', 1) },
      Z0: { n: 'Z q₀', f: () => apply1('Z', 0) }, Z1: { n: 'Z q₁', f: () => apply1('Z', 1) },
      CX: { n: 'CNOT q₀→q₁', f: cnot }, CZ: { n: 'CZ', f: cz }, OR: { n: '神諭 Oracle', f: cz },
    };
    const prob = () => psi.map(([r, i]) => r * r + i * i);
    function blochOf(q) {
      // 約化密度矩陣 ρ = Tr_other |ψ⟩⟨ψ|
      let r00 = 0, r11 = 0, re01 = 0, im01 = 0;
      for (let i = 0; i < 4; i++) if (!bit(i, q)) {
        const j = flip(i, q), a = psi[i], b = psi[j];
        r00 += a[0] ** 2 + a[1] ** 2; r11 += b[0] ** 2 + b[1] ** 2;
        re01 += a[0] * b[0] + a[1] * b[1]; im01 += a[1] * b[0] - a[0] * b[1]; // a·conj(b)
      }
      return new THREE.Vector3(2 * re01, r00 - r11, -2 * im01); // three.js：y 軸朝上 = z_Bloch
    }
    const LV = [
      { t: '疊加', d: '讓 q₀ 處於「0 和 1 機率各半」的狀態，q₁ 維持 |0⟩。', allow: ['H0', 'H1', 'X0', 'X1', 'Z0', 'Z1'], ok: () => { const p = prob(); return Math.abs(p[0] - 0.5) < 1e-6 && Math.abs(p[2] - 0.5) < 1e-6; }, best: 1, hint: 'Hadamard 閘（H）把 |0⟩ 轉到赤道上的 |+⟩。' },
      { t: '糾纏：貝爾態', d: '做出 (|00⟩ + |11⟩)/√2：量測時兩顆量子位元永遠一樣，但各自都是隨機的。', allow: ['H0', 'H1', 'X0', 'X1', 'Z0', 'Z1', 'CX'], ok: () => { const a = psi[0], d = psi[3]; return Math.abs(prob()[0] - 0.5) < 1e-6 && Math.abs(prob()[3] - 0.5) < 1e-6 && Math.abs(a[0] * d[0] + a[1] * d[1] - 0.5) < 1e-6; }, best: 2, hint: '先讓 q₀ 進入疊加，再用 CNOT：q₀ 是 1 時翻轉 q₁。' },
      { t: 'Grover 搜尋', d: '四個抽屜裡有一個藏了寶物，「神諭」會把它的相位翻轉。只能呼叫神諭一次，讓量測結果 100% 是 |11⟩。', allow: ['H0', 'H1', 'X0', 'X1', 'Z0', 'Z1', 'CX', 'CZ', 'OR'], ok: () => prob()[3] > 0.999, oracleMax: 1, best: 12, hint: '1）兩顆都做 H，得到均勻疊加。2）呼叫神諭。3）「對平均值反射」＝ H H、X X、CZ、X X、H H。' },
    ];
    let li = 0; const res = []; let S;
    function setup() {
      const L = LV[li]; reset();
      S = { circ: [], shots: null, wrong: 0 };
      side.innerHTML = `<div class="st">第 7 章 · ${li + 1}/${LV.length}</div><h2>${L.t}</h2>
        <div class="task">${L.d}</div>
        <div class="seg" id="qG">${L.allow.map(k => `<button data-k="${k}">${GATES[k].n}</button>`).join('')}</div>
        <pre class="asm" id="qC" style="min-height:44px;white-space:pre-wrap">|00⟩</pre>
        <div class="seg"><button id="qU">復原一步</button><button id="qR">清空</button><button id="qM">量測 100 次</button></div>
        <div id="qH"></div>
        <button class="go" id="qGo">提交電路</button>
        <details style="margin-top:10px"><summary>提示</summary><p>${L.hint}</p></details>
        <div class="why">量測會讓疊加「塌縮」成單一結果，所以量子演算法要做的，是讓錯誤答案的機率幅互相抵消、正確答案的互相疊加，跟波的干涉一樣。古典電腦在四個抽屜裡找寶物，平均要打開 2.25 次；Grover 演算法只要問一次。</div>`;
      $('#qG').onclick = e => { const b = e.target.closest('button'); if (!b) return; S.circ.push(b.dataset.k); beep(640, .04); rebuild(); };
      $('#qU').onclick = () => { S.circ.pop(); rebuild(); };
      $('#qR').onclick = () => { S.circ = []; rebuild(); };
      $('#qM').onclick = () => { const p = prob(), c = [0, 0, 0, 0]; for (let s = 0; s < 100; s++) { let r = Math.random(), k = 0; while (k < 3 && r > p[k]) { r -= p[k]; k++; } c[k]++; } S.shots = c; beep(300, .1, 'square'); hist(); };
      $('#qGo').onclick = () => {
        const nO = S.circ.filter(k => k === 'OR').length;
        if (L.oracleMax && nO !== L.oracleMax) { S.wrong++; beep(200, .25, 'square'); toast(nO ? '神諭只能呼叫一次' : '還沒呼叫神諭，沒辦法知道寶物在哪'); return; }
        if (L.ok()) { beep(1200, .15); const extra = Math.max(0, S.circ.length - L.best); res.push({ sc: Math.max(0.35, 1 - S.wrong * 0.2 - extra * 0.03), circ: S.circ.map(k => GATES[k].n).join(' → ') }); toast('電路正確！'); Journey.advance($('#qGo'), () => ++li < LV.length ? setup() : end(), 1100); }
        else { S.wrong++; beep(200, .25, 'square'); toast('狀態還不對，看看機率長條和 Bloch 球'); }
      };
      rebuild();
    }
    function rebuild() {
      reset(); S.circ.forEach(k => GATES[k].f()); S.shots = null;
      $('#qC').textContent = '|00⟩ → ' + (S.circ.map(k => GATES[k].n).join(' → ') || '（空）');
      hist();
    }
    function hist() {
      const p = prob();
      const fmt = ([r, i]) => { const m = Math.hypot(r, i); if (m < 1e-9) return '0'; const ph = Math.atan2(i, r); return `${m.toFixed(3)}${Math.abs(ph) > 1e-6 ? ` ∠${Math.round(ph * 180 / Math.PI)}°` : ''}`; };
      $('#qH').innerHTML = `<table class="tt"><tr><th>狀態</th><th>振幅</th><th>機率</th>${S.shots ? '<th>100 次量測</th>' : ''}</tr>${['00', '01', '10', '11'].map((s, i) => `<tr><td>|${s}⟩</td><td>${fmt(psi[i])}</td><td>${(p[i] * 100).toFixed(1)}%</td>${S.shots ? `<td>${S.shots[i]}</td>` : ''}</tr>`).join('')}</table>`;
    }
    setup();
    const up = new THREE.Vector3(0, 1, 0), col = new THREE.Color();
    this.update = (dt, t) => {
      blochs.forEach((b, q) => {
        const v = blochOf(q); b.cur.lerp(v, 1 - Math.exp(-dt * 6));
        const len = b.cur.length();
        b.arrow.visible = len > 0.05; b.dot.position.copy(b.cur).multiplyScalar(1.3);
        if (len > 0.05) { b.arrow.quaternion.setFromUnitVectors(up, b.cur.clone().normalize()); b.shaft.scale.y = len * 1.3 - 0.2; b.shaft.position.y = (len * 1.3 - 0.2) / 2; b.head.position.y = len * 1.3 - 0.1; }
        b.note.el.textContent = len < 0.05 ? '糾纏：自己沒有方向' : len < 0.97 ? `部分糾纏（長度 ${len.toFixed(2)}）` : 'P(1) = ' + ((1 - b.cur.y) / 2 * 100).toFixed(0) + '%';
      });
      bars.forEach((b, i) => {
        const [re, im] = psi[i], p = re * re + im * im; b.h = lerp(b.h, Math.max(p * 1.8, 0.001), 1 - Math.exp(-dt * 8));
        b.m.scale.y = b.h; b.m.position.y = -0.5 + b.h / 2;
        const ph = Math.atan2(im, re); col.setHSL((((ph / (2 * Math.PI)) + 1) % 1 + 0.62) % 1, 0.7, 0.5);
        if (Math.abs(ph) < 1e-6) col.setHex(0x2346d8); if (Math.abs(Math.abs(ph) - Math.PI) < 1e-6) col.setHex(0xff5a1f);
        b.m.material.color.copy(col); b.pl.el.textContent = (p * 100).toFixed(0) + '%';
      });
      fr.rotation.y += dt * 0.08;
    };
    const end = () => finish(res.reduce((a, b) => a + b.sc, 0) / res.length, LV.map((l, i) => [l.t, res[i].sc]),
      `<p>你的 Grover 電路：${res[2].circ}。寶物的位置從頭到尾沒有被讀出來。神諭只是把它的相位翻過來（長條變成橘色），後面的「對平均值反射」再把這個相位差變成機率差。</p>
      <p>量子電腦只在某些問題上比較快，像分解質因數、模擬分子、搜尋，其他事情不一定贏古典電腦。它最怕退相干，一點熱或雜訊，疊加就壞了。所以超導量子晶片要放在比外太空還冷的稀釋冷凍機裡，還要做量子錯誤更正，用很多個實體量子位元組成一個比較可靠的邏輯量子位元。</p>
      `,
      [['1996', 'Grover 演算法', 'Lov Grover 提出非結構化搜尋的量子演算法：N 個項目只需要約 √N 次查詢。'],
       ['2019', '量子優越性', 'Google 宣稱用 53 個量子位元的 Sycamore 處理器，在約 200 秒內完成一個特定的取樣任務，並估計最強的超級電腦需要上萬年（IBM 對這個估計提出異議）。'],
       ['2024', '低於錯誤更正門檻', 'Google 的 Willow 晶片展示了「編碼越大，邏輯錯誤率越低」的表面碼錯誤更正，這是做出容錯量子電腦前需要先達到的條件。']]);
  },
});
