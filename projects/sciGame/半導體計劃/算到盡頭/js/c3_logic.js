// 第 3 章：布林代數 → 開關電路 → 加法器
G.stages.push({
  name: '邏輯閘', place: '開關的年代', title: '用「是／否」拼出加法',
  intro: `<p>1854 年 George Boole 把邏輯寫成代數：真是 1、假是 0，再定義 AND（且）、OR（或）、NOT（非）。那時候沒人知道這能拿來做什麼。</p>
  <p>83 年後，21 歲的 Claude Shannon 在碩士論文裡寫到：開關串聯就是 AND，並聯就是 OR。所以繼電器電路可以算布林代數，二進位加法也只是一串布林運算。</p>
  <p>點左邊的輸入開關，可以切換 0 和 1；點中間的方塊，可以換成別種閘。把右邊的真值表全部弄成綠色就過關。</p>`,
  hist: [
    ['1854', '布林代數', 'George Boole 出版《思維規律的研究》，用代數符號處理邏輯推理。'],
    ['1937', 'Shannon 的碩士論文', 'Claude Shannon 在 MIT 的論文《繼電器與開關電路的符號分析》，把布林代數和電路設計連在一起。'],
    ['1937', '廚房裡的加法器', '貝爾實驗室的 George Stibitz 用兩個繼電器、手電筒燈泡和鐵罐，在廚房桌上拼出一個二進位加法器，人稱「K 模型」（Kitchen）。'],
  ],
  init() {
    newScene(0xe9ecee);
    snapOrb({ x: 0, y: 0, z: 0.3, r: 17.5, th: 0, ph: 0.6, min: 6, max: 28 });
    const F = {
      AND: (a, b) => a & b, OR: (a, b) => a | b, NAND: (a, b) => 1 - (a & b), NOR: (a, b) => 1 - (a | b), XOR: (a, b) => a ^ b,
    };
    const LV = [
      { t: '門鈴：任一顆按鈕都會響', ins: ['A', 'B'], gates: ['AND', 'OR'], slots: [{ i: ['A', 'B'], p: [0, 0] }], outs: [{ n: '鈴', s: 0, f: (A, B) => A | B }], pos: { A: [-4, 1.2], B: [-4, -1.2] }, op: [4, 0], hint: 'Shannon：並聯的兩個開關，只要有一個接通電流就會流過，這就是 OR。' },
      { t: '互斥或 XOR：只能一個', ins: ['A', 'B'], gates: ['AND', 'OR', 'NAND', 'NOR'], slots: [{ i: ['A', 'B'], p: [-1, 1.6] }, { i: ['A', 'B'], p: [-1, -1.6] }, { i: [0, 1], p: [2, 0] }], outs: [{ n: 'Y', s: 2, f: (A, B) => A ^ B }], pos: { A: [-4.5, 1.2], B: [-4.5, -1.2] }, op: [4.6, 0], hint: 'XOR ＝「至少一個」AND「不是兩個都」。哪個閘代表「不是兩個都是 1」？' },
      { t: '半加器：1 位元加法', ins: ['A', 'B'], gates: ['AND', 'OR', 'XOR', 'NAND'], slots: [{ i: ['A', 'B'], p: [0, 1.5] }, { i: ['A', 'B'], p: [0, -1.5] }], outs: [{ n: '和 S', s: 0, f: (A, B) => (A + B) & 1 }, { n: '進位 C', s: 1, f: (A, B) => (A + B) >> 1 }], pos: { A: [-4, 1.2], B: [-4, -1.2] }, op: [4, 0], hint: '二進位的 1 + 1 = 10：和是 0、進位是 1。看看「和」和「進位」各自的真值表像哪一種閘。' },
      { t: '全加器：加上前一位的進位', ins: ['A', 'B', 'Cin'], gates: ['AND', 'OR', 'XOR'], slots: [{ i: ['A', 'B'], p: [-2, 2] }, { i: [0, 'Cin'], p: [1.2, 2.4] }, { i: ['A', 'B'], p: [-2, -1.2] }, { i: [0, 'Cin'], p: [0.2, -0.2] }, { i: [2, 3], p: [2.6, -1.4] }], outs: [{ n: '和 S', s: 1, f: (A, B, C) => (A + B + C) & 1 }, { n: '進位 Cout', s: 4, f: (A, B, C) => (A + B + C) >> 1 }], pos: { A: [-5, 2.2], B: [-5, 0.4], Cin: [-5, -2.4] }, op: [5, 0], hint: '其實就是兩個半加器：先算 A+B，再把結果加上 Cin。只要任何一個半加器產生進位，就要往前進位。' },
    ];
    let li = 0; const res = []; let S;
    const grp = new THREE.Group(); scene.add(grp);
    mesh(new THREE.BoxGeometry(13, 0.2, 7.5), M(0x24452f, { roughness: 0.8 }), 0, -0.15, 0);
    function clearGrp() { grp.traverse(o => { if (o.geometry) o.geometry.dispose(); }); grp.clear(); pickables.length = 0; labels.length = 0; labelsEl.innerHTML = ''; }
    function setup() {
      clearGrp();
      const L = LV[li];
      S = { L, inp: Object.fromEntries(L.ins.map(n => [n, 0])), g: L.slots.map(() => L.gates[0]), tries: 0, objs: {} };
      const P = n => typeof n === 'number' ? new THREE.Vector3(L.slots[n].p[0], 0.4, -L.slots[n].p[1]) : new THREE.Vector3(L.pos[n][0], 0.4, -L.pos[n][1]);
      // 輸入開關
      for (const n of L.ins) {
        const sw = mesh(new THREE.BoxGeometry(0.9, 0.4, 0.9), M(0x1d1f22), ...P(n).toArray(), grp);
        const lever = mesh(new THREE.BoxGeometry(0.18, 0.7, 0.18), M(0xd9dde1, { metalness: 0.7 }), 0, 0.4, 0, sw);
        sw.userData.pick = () => { S.inp[n] ^= 1; beep(S.inp[n] ? 700 : 400, .04, 'square', .03); evalAll(); };
        pickables.push(sw); S.objs['in' + n] = { sw, lever };
        label(n, sw, [-0.9, 0.3, 0]);
      }
      // 閘
      L.slots.forEach((sl, k) => {
        // Only the upward-facing plane carries text. Side faces are plain.
        const edge=M(0xbfd9e8), top=M(0xffffff);
        const b = mesh(new THREE.BoxGeometry(1.7, 0.5, 1.1), [edge,edge,top,edge,edge,edge], ...P(k).toArray(), grp);
        b.userData.pick = () => { const gs = L.gates; S.g[k] = gs[(gs.indexOf(S.g[k]) + 1) % gs.length]; beep(600, .04); paint(k); evalAll(); };
        pickables.push(b); S.objs['g' + k] = b; paint(k);
      });
      // 輸出燈
      L.outs.forEach((o, j) => {
        const y = L.outs.length === 1 ? 0 : (j === 0 ? 1.4 : -1.4);
        const pos = new THREE.Vector3(L.op[0], 0.5, -y); o.pos = pos;
        const lamp = mesh(new THREE.SphereGeometry(0.42, 24, 16), M(0x444444, { emissive: 0xffc23a, emissiveIntensity: 0 }), pos.x, pos.y, pos.z, grp);
        S.objs['o' + j] = lamp; label(o.n, lamp, [0.9, 0.2, 0]);
      });
      // 導線
      S.wires = [];
      const wire = (a, b, src) => {
        const mid = new THREE.Vector3((a.x + b.x) / 2, 0.25, a.z), mid2 = new THREE.Vector3((a.x + b.x) / 2, 0.25, b.z);
        const curve = new THREE.CatmullRomCurve3([a.clone().setY(0.25), mid, mid2, b.clone().setY(0.25)], false, 'catmullrom', 0.1);
        const m = mesh(new THREE.TubeGeometry(curve, 30, 0.05, 6), M(0x777777, { emissive: 0xff7a2a, emissiveIntensity: 0 }), 0, 0, 0, grp);
        S.wires.push({ m, src });
      };
      L.slots.forEach((sl, k) => sl.i.forEach((src, q) => { const to = P(k).clone().add(new THREE.Vector3(-0.85, 0, q ? 0.3 : -0.3)); wire(P(src).clone().add(new THREE.Vector3(typeof src === 'number' ? 0.85 : 0.45, 0, 0)), to, src); }));
      L.outs.forEach(o => wire(P(o.s).clone().add(new THREE.Vector3(0.85, 0, 0)), o.pos.clone().add(new THREE.Vector3(-0.42, 0, 0)), o.s));
      const rows = []; const n = L.ins.length; for (let r = 0; r < 1 << n; r++) rows.push(L.ins.map((_, q) => (r >> (n - 1 - q)) & 1));
      S.rows = rows;
      side.innerHTML = `<div class="st">第 3 章 · ${li + 1}/${LV.length}</div><h2>${L.t}</h2>
        <div class="task">可用的閘：<b>${L.gates.join('、')}</b>。點擊 3D 板子上的白色方塊，可以切換它的種類。</div>
        <table class="tt" id="tt"></table>
        <button class="go" id="lgGo">通電測試</button>
        <details style="margin-top:10px"><summary>提示</summary><p>${L.hint}</p></details>
        <div class="why">${li < 2 ? 'NAND 被稱為「萬用閘」：只用 NAND，就能組出任何邏輯電路。今天的晶片裡，大部分邏輯最後都會化成 NAND 或 NOR 這類簡單的 CMOS 電路。' : '把四個全加器的進位一個接一個串起來，就成了 4 位元的漣波進位加法器。最高位要等進位從最低位一路傳過來才算得出，所以現代 CPU 會用「先行進位」電路，提前算出每一位的進位。'}</div>`;
      $('#lgGo').onclick = () => {
        const ok = table();
        if (ok) { beep(1200, .15); res.push(Math.max(0.35, 1 - S.tries * 0.2)); toast('真值表全對'); Journey.advance($('#lgGo'), () => ++li < LV.length ? setup() : end(), 1000); }
        else { S.tries++; beep(200, .25, 'square'); toast('有幾列不對，看紅色的那幾列'); }
      };
      evalAll();
    }
    function paint(k) {
      const mat = S.objs['g' + k].material[2]; if (mat.map) mat.map.dispose();
      mat.map = textTex(S.g[k], { bg: '#ffffff', fg: '#143cb5', size: S.g[k].length>3?82:98, weight:800, w: 256, h: 160 }); mat.needsUpdate = true;
    }
    function run(inp) {
      const L = S.L, v = [];
      const get = s => typeof s === 'number' ? v[s] : inp[s];
      L.slots.forEach((sl, k) => v[k] = F[S.g[k]](get(sl.i[0]), get(sl.i[1])));
      return { v, get };
    }
    function table() {
      const L = S.L; let all = true;
      const html = `<tr>${L.ins.map(n => `<th>${n}</th>`).join('')}${L.outs.map(o => `<th>${o.n}<br><small>目標</small></th><th>${o.n}<br><small>現在</small></th>`).join('')}</tr>` +
        S.rows.map(r => {
          const inp = Object.fromEntries(L.ins.map((n, q) => [n, r[q]])); const { v } = run(inp);
          let rowOk = true; const cells = L.outs.map(o => { const want = o.f(...r), got = v[o.s]; if (want !== got) rowOk = false; return `<td>${want}</td><td>${got}</td>`; }).join('');
          if (!rowOk) all = false;
          return `<tr class="${rowOk ? 'ok' : 'no'}">${r.map(x => `<td>${x}</td>`).join('')}${cells}</tr>`;
        }).join('');
      $('#tt').innerHTML = html; return all;
    }
    function evalAll() {
      const src=n=>typeof n==='number'?'閘'+(n+1):n;
      touchPanel('#tt','logic','切換邏輯閘或扳動開關',2,[
        ...S.L.slots.map((s,i)=>['閘'+(i+1)+' · '+S.g[i]+'\n'+s.i.map(src).join('、'),()=>S.objs['g'+i].userData.pick()]),
        ...S.L.ins.map(n=>['輸入 '+n+' · '+S.inp[n],()=>S.objs['in'+n].sw.userData.pick(),S.inp[n]?'lit':''])
      ]);
      const { v, get } = run(S.inp);
      S.wires.forEach(w => { const on = get(w.src); w.m.material.emissiveIntensity = on ? 1.6 : 0; w.m.material.color.setHex(on ? 0xffb070 : 0x777777); });
      S.L.outs.forEach((o, j) => S.objs['o' + j].material.emissiveIntensity = v[o.s] ? 2.2 : 0);
      S.L.ins.forEach(n => S.objs['in' + n].lever.rotation.z = S.inp[n] ? -0.6 : 0.6);
      table();
    }
    setup();
    this.update = () => { };
    const end = () => finish(res.reduce((a, b) => a + b, 0) / res.length, LV.map((l, i) => [l.t, res[i]]),
      `<p>你從一個 OR 閘做到了全加器。把 64 個全加器串起來，就是一台 64 位元電腦的加法器；減法可以用二補數變成加法，乘法則是移位加上加法。電腦裡的運算，最後都是這些開關在切 0 和 1。</p>
      <p>繼電器是用電磁鐵吸動金屬片的機械開關，切換一次要好幾毫秒，還會磨損。開關快，電腦才快，所以接下來大家開始找沒有機械零件的開關。</p>`,
      [['1941', 'Zuse Z3', '德國工程師 Konrad Zuse 用約 2,600 個繼電器打造 Z3，這是第一台可程式化、全自動運作的數位電腦，程式從打孔膠片讀入。'],
       ['1944', 'Harvard Mark I', 'Howard Aiken 與 IBM 打造的機電計算機長 15 公尺，每秒大約只能做 3 次加法。']]);
  },
});
