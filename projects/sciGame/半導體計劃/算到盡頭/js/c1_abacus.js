// 第 1 章：算盤——位值記數與進位
G.stages.push({
  name: '算盤', place: '算的起點', title: '用桿子上的珠子記十進位',
  intro: `<p>早在有電之前，人就在用工具幫忙算數。算盤厲害的地方是位值：同一顆珠子，放在不同的桿子上，就是 1、10、100 或 1000。</p>
  <p>這是一把日式算盤（soroban）。橫樑上面一顆天珠代表 5，下面四顆地珠各代表 1，撥到靠近橫樑的才算數。點珠子就能撥。</p>
  <p>加法加到某一桿超過 9，就要進位：這一桿減 10，左邊那桿加 1。三百多年後，第一批機械計算機最難做的也是進位。</p>`,
  hist: [
    ['前 2000', '巴比倫的六十進位', '美索不達米亞人用 60 進位的位值記數法，所以我們今天的一小時是 60 分鐘、一圈是 360 度。'],
    ['628', '「零」成為一個數', '印度數學家婆羅摩笈多（Brahmagupta）寫下零的運算規則。有了零，位值記數法才能寫出「空著的那一位」。'],
    ['1592', '《算法統宗》', '明代程大位出版的珠算書流傳到日本與朝鮮，算盤成為東亞商人幾百年來的計算機。'],
  ],
  init() {
    newScene(0xeef0f2);
    snapOrb({ x: 0, y: 0.9, z: 0, r: 13, th: 0, ph: 1.32, min: 6, max: 24 });
    const NR = 5, gap = 1.3, beamY = 1.0;
    const wood = M(0x5b3a22, { roughness: 0.7 }), beadMat = M(0x2b1a10, { roughness: 0.35, metalness: 0.1 }), hiMat = M(0xa5761c, { roughness: 0.3, metalness: 0.3 });
    const W = NR * gap + 0.8;
    mesh(new THREE.BoxGeometry(W, 0.3, 0.6), wood, 0, 3.3, 0); mesh(new THREE.BoxGeometry(W, 0.3, 0.6), wood, 0, -2.6, 0);
    mesh(new THREE.BoxGeometry(0.3, 6.2, 0.6), wood, -W / 2, 0.35, 0); mesh(new THREE.BoxGeometry(0.3, 6.2, 0.6), wood, W / 2, 0.35, 0);
    mesh(new THREE.BoxGeometry(W, 0.22, 0.5), M(0x3d2615), 0, beamY, 0);
    mesh(new THREE.BoxGeometry(14, 0.2, 8), M(0xd9dde1), 0, -2.95, 1.5);
    const prof = [[0.02, -0.3], [0.5, -0.03], [0.5, 0.03], [0.02, 0.3]].map(([x, y]) => new THREE.Vector2(x, y));
    const beadG = new THREE.LatheGeometry(prof, 32);
    const rods = [];
    for (let r = 0; r < NR; r++) {
      const x = (r - (NR - 1) / 2) * gap;
      mesh(new THREE.CylinderGeometry(0.05, 0.05, 5.9, 8), M(0xc9ccd0, { metalness: 0.7 }), x, 0.35, 0);
      const rod = { x, h: 0, e: 0, heaven: null, earth: [] };
      const mk = (fn) => { const b = new THREE.Mesh(beadG, beadMat.clone()); b.position.x = x; b.userData.pick = fn; scene.add(b); pickables.push(b); return b; };
      rod.heaven = mk(() => { rod.h = 1 - rod.h; moved(); });
      for (let k = 0; k < 4; k++) rod.earth.push(mk(() => { rod.e = rod.e > k ? k : k + 1; moved(); }));
      rod.lab = label('', new THREE.Vector3(x, -3.25, 0.4));
      rods.push(rod);
    }
    label('橫樑', new THREE.Vector3(W / 2 + 0.9, beamY, 0));
    label('天珠＝5', new THREE.Vector3(-W / 2 - 1.1, 2.4, 0)); label('地珠＝1', new THREE.Vector3(-W / 2 - 1.1, -0.8, 0));
    const place = ['萬', '千', '百', '十', '個'];
    rods.forEach((r, i) => label(place[i], new THREE.Vector3(r.x, 3.75, 0)));
    const val = () => rods.reduce((s, r) => s * 10 + r.h * 5 + r.e, 0);
    function setVal(v) { const ds = String(v).padStart(NR, '0').split('').map(Number); rods.forEach((r, i) => { r.h = ds[i] >= 5 ? 1 : 0; r.e = ds[i] % 5; }); }
    let moves = 0;
    function rodButtons() {
      const digit=r=>r.h*5+r.e;
      touchPanel('#abGo','rods','撥天珠、加減地珠',NR,[
        ...rods.map((r,i)=>[place[i]+'位\n'+digit(r),()=>r.heaven.userData.pick(),r.h?'selected':'',
          place[i]+'位目前 '+digit(r)+'，'+(r.h?'撥開':'撥入')+'天珠']),
        ...rods.map((r,i)=>['＋地',r.e<4?()=>r.earth[r.e].userData.pick():null,'',place[i]+'位加一顆地珠']),
        ...rods.map((r,i)=>['−地',r.e?()=>r.earth[r.e-1].userData.pick():null,'',place[i]+'位減一顆地珠'])
      ]);
    }
    function moved() { rodButtons(); moves++; beep(900 + Math.random() * 200, 0.03, 'triangle', 0.04); setT('abV', val()); setT('abM', moves); }
    const LV = [
      { t: '把 2026 撥上算盤', start: 0, goal: 2026, hint: '千位撥 2，十位撥 2，個位要 6＝一顆天珠（5）加一顆地珠。' },
      { t: '386 + 457', start: 386, goal: 843, hint: '從個位開始：6 + 7 = 13，個位留 3，往十位進 1。算盤上的口訣是「加 7 就是減 3 再進 1」。' },
      { t: '1971 − 1642', start: 1971, goal: 329, hint: '1642 年巴斯卡造出加法機，1971 年 Intel 4004 誕生，中間隔了幾年？個位 1 − 2 不夠減，要向十位借 1。' },
    ];
    let li = 0, wrong = 0; const res = [];
    function setup() {
      const L = LV[li]; setVal(L.start); moves = 0; wrong = 0;
      side.innerHTML = `<div class="st">第 1 章 · ${li + 1}/${LV.length}</div><h2>${L.t}</h2>
        <div class="task">${li === 0 ? '點擊珠子把它撥向橫樑。' : `算盤上已經撥好 <b>${L.start}</b>，請算出結果並留在算盤上。`}</div>
        ${readouts([['abV', '算盤上的數'], ['abM', '撥動次數']])}
        <button class="go" id="abGo">核對</button>
        <details style="margin-top:12px"><summary>提示</summary><p>${L.hint}</p></details>
        <div class="why">算盤比較像記憶體，它自己不會算，算的是撥珠子的人。最容易出錯的是記住要進位，下一章的機器就是要把這件事自動化。</div>`;
      rodButtons();setT('abV', val()); setT('abM', 0);
      $('#abGo').onclick = () => {
        if (val() === L.goal) { beep(1200, .12); res.push(Math.max(0.3, 1 - wrong * 0.25)); toast('答對了！'); Journey.advance($('#abGo'), () => ++li < LV.length ? setup() : end(), 900); }
        else { wrong++; beep(220, .2, 'square'); toast(`算盤上是 ${val()}，不對喔`); }
      };
    }
    setup();
    this.update = (dt) => {
      const k = 1 - Math.exp(-dt * 14);
      rods.forEach(r => {
        const hy = r.h ? beamY + 0.42 : beamY + 1.55; r.heaven.position.y = lerp(r.heaven.position.y || hy, hy, k);
        r.earth.forEach((b, j) => { const y = j < r.e ? beamY - 0.42 - j * 0.62 : beamY - 0.42 - (j + 1) * 0.62 - 0.55; b.position.y = lerp(b.position.y || y, y, k); });
        r.heaven.material = r.h ? hiMat : beadMat; r.earth.forEach((b, j) => b.material = j < r.e ? hiMat : beadMat);
        r.lab.el.textContent = r.h * 5 + r.e;
      });
    };
    const end = () => finish(res.reduce((a, b) => a + b, 0) / res.length, LV.map((l, i) => [l.t, res[i]]),
      `<p>位值記數讓「十個一」變成「一個十」。人在算盤上的每一步都是一條小規則，像「加 7 ＝ 減 3 再進 1」。規則寫得夠清楚，就能交給機器做。</p>
      <p>1617 年 Napier 發明了「納皮爾骨籌」，把乘法拆成查表和加法；1620 年代 Oughtred 做出計算尺，用對數把乘法變成長度相加。不過每一步還是要人自己動手。</p>`,
      [['1642', '巴斯卡的加法機', '19 歲的 Blaise Pascal 為了幫當稅務官的父親算帳，做出一台用齒輪自動進位的加法機：某個齒輪轉過 9，就會撥動旁邊的齒輪前進一格。']]);
  },
});
