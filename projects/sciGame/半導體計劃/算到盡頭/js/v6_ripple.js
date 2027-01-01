// 暖身 7：水池裡的兩根拍水棒 → 振幅疊加與干涉（量子計算靠的就是讓振幅相消或相長）
G.stages[6].warm = {
  title: '讓鴨子晃起來',
  real: '量子態的疊加和干涉',
  hint: '拖滑桿調整右邊那根棒子的節拍，再按「就這樣」',
  intro: `<p>水池後面有兩根拍水棒，用同樣的速度上下拍，各自打出一圈圈水波。池子裡浮著橡皮鴨。</p>
  <p>左邊那根固定不動，你可以調右邊那根晚多少拍。兩道波在某個地方碰到時，可能疊成更大的浪，也可能互相抵消。</p>
  <p>三關：讓鴨子晃到最大、讓鴨子完全不動、讓一隻不動而另一隻晃最大。</p>`,
  map: [
    ['水面的高低', '機率幅：可以是正的，也可以是負的'],
    ['兩道水波疊在一起', '疊加：振幅相加，而不是機率相加'],
    ['波峰遇到波谷，鴨子不動', '破壞性干涉：振幅互相抵消'],
    ['調節拍，讓指定的鴨子晃最大', 'Grover 演算法：讓正確答案的振幅越疊越大，其他答案互相抵消'],
    ['鴨子晃多大', '振幅大小；平方以後就是量到那個結果的機率'],
  ],
  limit: '水波是很多水分子一起動，隨時都看得到、量得到。量子位元一量測就只會得到一個結果，疊加也跟著消失，所以演算法要在量測之前，先用干涉把機率集中到答案上。兩顆量子位元的糾纏，在水波裡也找不到對應的東西。',
  init() {
    newScene(0x9fc4d6); scene.fog = null;
    snapOrb({ x: 0, y: 0, z: 0.5, r: 15, th: 0, ph: 0.85, min: 8, max: 24 }); orbT.lock = 1;
    mesh(new THREE.BoxGeometry(18, 1, 12), M(0x6d7f86, { roughness: 0.9 }), 0, -0.8, 0);
    const NX = 110, NZ = 70, PW = 16, PH = 10;
    const geo = new THREE.PlaneGeometry(PW, PH, NX, NZ); geo.rotateX(-Math.PI / 2);
    const water = mesh(geo, new THREE.MeshStandardMaterial({ color: 0x2f8fbf, roughness: 0.25, metalness: 0.1, flatShading: false }), 0, 0, 0);
    const SRC = [[-2.2, -4.6], [2.2, -4.6]], LAM = 1.5, K = 2 * Math.PI / LAM, OM = 4;
    const paddles = SRC.map(([x, z], i) => { const p = mesh(new THREE.BoxGeometry(0.3, 1.4, 0.3), M(i ? 0xe53935 : 0x5d646b), x, 0.6, z); return p; });
    label('固定', paddles[0], [0, 1.2, 0]); label('可以調', paddles[1], [0, 1.2, 0]);
    const duckM = M(0xffd400, { roughness: 0.5 });
    const mkDuck = () => { const g = new THREE.Group(); mesh(new THREE.SphereGeometry(0.4, 16, 12), duckM, 0, 0.2, 0, g); mesh(new THREE.SphereGeometry(0.25, 16, 12), duckM, 0.25, 0.6, 0, g); mesh(new THREE.ConeGeometry(0.1, 0.25, 8), M(0xff7a00), 0.52, 0.58, 0, g).rotation.z = -Math.PI / 2; scene.add(g); return g; };
    const LV = [
      { t: '讓鴨子晃到最大', ducks: [[3.1, 2.2]], score: a => a[0] },
      { t: '讓鴨子完全不動', ducks: [[3.1, 2.2]], score: a => 1 - a[0] },
      { t: '左邊那隻不動，右邊那隻晃最大', ducks: [[-3.4, 0.5], [2.2, 1.5]], score: a => 0.5 * (1 - a[0]) + 0.5 * a[1] },
    ];
    let li = 0, S; const res = [];
    const amp = (x, z, phi) => { let re = 0, im = 0; SRC.forEach(([sx, sz], i) => { const r = Math.hypot(x - sx, z - sz), a = 1 / Math.sqrt(r + 0.6), p = -K * r + (i ? phi : 0); re += a * Math.cos(p); im += a * Math.sin(p); }); return Math.hypot(re, im); };
    const amax = (x, z) => SRC.reduce((s, [sx, sz]) => s + 1 / Math.sqrt(Math.hypot(x - sx, z - sz) + 0.6), 0);
    side.innerHTML = `<div class="st">第 7 章暖身 · 水池</div><h2 id="wH"></h2>
      <div class="task" id="wTask"></div>
      ${sl('wP', '右邊那根晚多少拍', 0, 360, 1, 0, '°')}
      <div class="bars" id="wBars"></div>
      <button class="go" id="wGo">就這樣</button>
      <div class="why">每個點的浪，是兩道波在那裡的高度相加。從兩根棒子走到鴨子的距離不一樣，波到的時間就不一樣；你調的節拍，是在補這段差。</div>`;
    let phi = 0; bindSl('wP', v => v + '°', v => { phi = v * Math.PI / 180; });
    function setup() {
      const L = LV[li];
      if (S && S.ducks) S.ducks.forEach(d => scene.remove(d));
      S = { L, ducks: L.ducks.map(mkDuck) };
      S.ducks.forEach((d, i) => d.position.set(L.ducks[i][0], 0, L.ducks[i][1]));
      const start = li === 0 ? 200 : li === 1 ? 40 : 120; const el = $('#wP'); el.value = start; el.dispatchEvent(new Event('input'));
      // 用來把分數正規化：在所有節拍裡找最好的那個
      let best = 0; for (let d = 0; d < 360; d += 1) best = Math.max(best, L.score(rel(d * Math.PI / 180)));
      S.best = best;
      $('#wH').textContent = `第 ${li + 1} 關（${li + 1}/${LV.length}）`;
      $('#wTask').textContent = L.t + '。';
      $('#wBars').innerHTML = L.ducks.map((_, i) => `<div><span>${L.ducks.length > 1 ? (i ? '右邊鴨子' : '左邊鴨子') : '鴨子'}晃的幅度</span><i id="wB${i}" style="width:0"></i><em id="wE${i}">0</em></div>`).join('');
    }
    // 各隻鴨子的振幅，換算成 0（最小可能）到 1（最大可能）
    function rel(ph) { return S.L.ducks.map(([x, z]) => { const mx = amax(x, z), mn = Math.abs(SRC.map(([sx, sz]) => 1 / Math.sqrt(Math.hypot(x - sx, z - sz) + 0.6)).reduce((a, b) => a - b)); return clamp((amp(x, z, ph) - mn) / (mx - mn), 0, 1); }); }
    $('#wGo').onclick = () => {
      const sc = S.L.score(rel(phi)) / S.best; res.push(clamp(sc, 0, 1));
      beep(sc > 0.9 ? 1100 : 500, 0.15, 'triangle'); toast(sc > 0.9 ? '剛剛好' : sc > 0.6 ? '差一點' : '還差得遠', 1800);
      Journey.advance($('#wGo'), () => ++li < LV.length ? setup() : warmDone(res.reduce((a, b) => a + b, 0) / res.length, '兩道波在鴨子那裡同步時，浪疊得最高；差半拍時，一道的波峰剛好碰上另一道的波谷，鴨子幾乎不動。同一個節拍，可以讓一個地方相消、另一個地方相長。'), 1800);
    };
    setup();
    const pos = geo.attributes.position;
    this.update = (dt, t) => {
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), z = pos.getZ(i); let h = 0;
        SRC.forEach(([sx, sz], k) => { const r = Math.hypot(x - sx, z - sz); h += Math.cos(K * r - OM * t - (k ? phi : 0)) / Math.sqrt(r + 0.6); });
        pos.setY(i, h * 0.22);
      }
      pos.needsUpdate = true; geo.computeVertexNormals();
      paddles.forEach((p, k) => p.position.y = 0.6 + Math.cos(OM * t + (k ? -phi : 0)) * 0.25);
      const rr = rel(phi);
      S.ducks.forEach((d, i) => {
        const [x, z] = S.L.ducks[i]; let h = 0;
        SRC.forEach(([sx, sz], k) => { const r = Math.hypot(x - sx, z - sz); h += Math.cos(K * r - OM * t - (k ? phi : 0)) / Math.sqrt(r + 0.6); });
        d.position.y = h * 0.22; d.rotation.z = h * 0.15;
        const b = $('#wB' + i); if (b) { b.style.width = Math.round(rr[i] * 100) + '%'; setT('wE' + i, Math.round(rr[i] * 100)); }
      });
    };
  },
};
