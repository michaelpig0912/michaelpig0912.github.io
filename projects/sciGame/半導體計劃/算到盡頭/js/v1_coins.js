// 暖身 1：夜市錢箱，每格最多放 9 個 → 位值與進位
G.stages[0].warm = {
  title: '夜市攤子的錢箱',
  real: '算盤上的位值和進位',
  hint: '按右邊的按鈕放錢、換錢，再關上抽屜',
  intro: `<p>你在夜市顧攤。錢箱的抽屜有三格：1 元、10 元、100 元，每一格最多只放得下 9 個，第 10 個放進去抽屜就關不起來。</p>
  <p>所以收錢時，某一格滿了 10 個，就要拿這 10 個去換一個大一號的，放到左邊那格。</p>
  <p>一共三位客人。把錢收好、關上抽屜，錢要對，抽屜也要關得起來。</p>`,
  map: [
    ['錢箱的三個格子', '算盤的三根桿子（檔）'],
    ['1 元、10 元、100 元', '個位、十位、百位'],
    ['每格最多 9 個', '每根桿子只能表示 0 到 9'],
    ['10 個 1 元換 1 個 10 元', '進位：這一桿減 10，左邊那桿加 1'],
    ['199 加 1，一路換到 100 元那格', '連續進位：後來的機械計算機最難做的就是這個'],
  ],
  limit: '硬幣自己有面額，10 元硬幣放錯格還是 10 元。算盤的珠子全都一樣，放在哪一根桿子上才決定它值多少，這就是位值。另外算盤上面還有一顆天珠代表 5，所以每根桿子只要五顆珠子。',
  init() {
    newScene(0x3a2f28); scene.fog = null;
    snapOrb({ x: 0, y: 0, z: 0.6, r: 14.5, th: 0, ph: 0.7, min: 6, max: 22 }); orbT.lock = 1;
    mesh(new THREE.BoxGeometry(14, 0.3, 9), M(0x8a5a36, { roughness: 0.8 }), 0, -0.5, 0);
    const box = M(0x2e3236, { metalness: 0.5, roughness: 0.5 });
    mesh(new THREE.BoxGeometry(9, 0.2, 4), box, 0, -0.3, 0);
    for (const x of [-4.5, -1.5, 1.5, 4.5]) mesh(new THREE.BoxGeometry(0.15, 0.9, 4), box, x, 0.15, 0);
    for (const z of [-2, 2]) mesh(new THREE.BoxGeometry(9.15, 0.9, 0.15), box, 0, 0.15, z);
    const SL = [{ v: 100, x: -3, n: '100 元' }, { v: 10, x: 0, n: '10 元' }, { v: 1, x: 3, n: '1 元' }];
    const coinG = { 1: new THREE.CylinderGeometry(0.42, 0.42, 0.12, 28), 10: new THREE.CylinderGeometry(0.55, 0.55, 0.14, 28), 100: new THREE.BoxGeometry(2.4, 0.04, 1.2) };
    const coinM = { 1: M(0xc9ccd0, { metalness: 0.9, roughness: 0.3 }), 10: M(0xd8b35a, { metalness: 0.9, roughness: 0.3 }), 100: M(0xd9534f, { roughness: 0.8 }) };
    const piles = {};
    SL.forEach(s => { const g = new THREE.Group(); g.position.x = s.x; scene.add(g); piles[s.v] = g; label(s.n, g, [0, 0.3, 2.6]); });
    const ROUNDS = [
      { start: 46, pay: 8, who: '買一杯 8 元的紅茶' },
      { start: 58, pay: 65, who: '買了一份 65 元的蚵仔煎' },
      { start: 199, pay: 1, who: '只差 1 元，客人把零錢給你' },
    ];
    let ri = 0, S; const res = [];
    side.innerHTML = `<div class="st">第 1 章暖身 · 夜市</div><h2>收錢</h2>
      <div class="task" id="wTask"></div>
      <div class="ctl"><label>放一個進去</label>${seg('wAdd', SL.map(s => [s.v, '+ ' + s.n]), '')}</div>
      <div class="ctl"><label>某一格滿 10 個時</label>${seg('wEx', SL.slice(1).map(s => [s.v, `${s.n} 換大一號`]), '')}</div>
      <div class="ctl"><label>放錯了</label>${seg('wSub', SL.map(s => [s.v, '− ' + s.n]), '')}</div>
      ${readouts([['wC100', '100 元格'], ['wC10', '10 元格'], ['wC1', '1 元格'], ['wTot', '抽屜裡共']])}
      <button class="go" id="wGo">關上抽屜</button>`;
    const btnOff = id => $('#' + id).querySelectorAll('button').forEach(b => b.classList.remove('on'));
    bindSeg('wAdd', v => { S.c[v]++; S.moves++; beep(900 + (+v) * 2, 0.05, 'triangle'); draw(); btnOff('wAdd'); });
    bindSeg('wSub', v => { if (S.c[v] > 0) { S.c[v]--; S.moves++; draw(); } btnOff('wSub'); });
    bindSeg('wEx', v => {
      v = +v; btnOff('wEx');
      if (S.c[v] < 10) { toast(`${v} 元那格還不到 10 個，不能換`); beep(200, 0.1, 'sawtooth'); return; }
      if (v === 100) return;
      S.c[v] -= 10; S.c[v * 10]++; S.moves++; beep(1300, 0.08, 'triangle'); toast(`10 個 ${v} 元換成 1 個 ${v * 10} 元`); draw();
    });
    function setup() {
      const r = ROUNDS[ri];
      S = { c: { 100: Math.floor(r.start / 100), 10: Math.floor(r.start / 10) % 10, 1: r.start % 10 }, fail: 0, moves: 0, t: 0 };
      $('#wTask').innerHTML = `第 ${ri + 1} 位客人（${ri + 1}/${ROUNDS.length}）：${r.who}。抽屜裡原本有 <b>${r.start} 元</b>，收進 <b>${r.pay} 元</b>以後應該要有 <b>${r.start + r.pay} 元</b>。`;
      draw();
    }
    function draw() {
      for (const s of SL) {
        const g = piles[s.v]; g.clear(); const n = S.c[s.v];
        for (let k = 0; k < n; k++) {
          const over = k >= 9;
          const m = new THREE.Mesh(coinG[s.v], coinM[s.v]);
          if (s.v === 100) m.position.set(over ? 1.6 + (k - 9) * 0.3 : 0, -0.15 + k * 0.05 + (over ? 0.8 : 0), over ? -2.6 : 0);
          else m.position.set(over ? (k - 9) * 0.5 - 0.5 : (k % 3 - 1) * 1.0, -0.12 + Math.floor((over ? 0 : k) / 3) * 0.16 + (over ? 0.9 : 0), over ? -2.7 - (k - 9) * 0.1 : Math.floor(k / 3) * 0.05);
          if (over) m.rotation.z = 0.4;
          g.add(m);
        }
        setT('wC' + s.v, n + ' 個'); const e = $('#wC' + s.v); if (e) e.style.color = n > 9 ? 'var(--bad)' : '';
      }
      setT('wTot', (S.c[100] * 100 + S.c[10] * 10 + S.c[1]) + ' 元');
    }
    $('#wGo').onclick = () => {
      const r = ROUNDS[ri], tot = S.c[100] * 100 + S.c[10] * 10 + S.c[1];
      const over = SL.find(s => S.c[s.v] > 9);
      if (over) { S.fail++; beep(160, 0.25, 'sawtooth'); toast(`${over.n}那格有 ${S.c[over.v]} 個，抽屜關不起來`, 2400); return; }
      if (tot !== r.start + r.pay) { S.fail++; beep(160, 0.25, 'sawtooth'); toast(`抽屜裡是 ${tot} 元，應該要有 ${r.start + r.pay} 元`, 2400); return; }
      beep(1200, 0.15, 'triangle'); toast(r.start === 199 ? '1 元格滿了換 10 元，10 元格又滿了換 100 元，一路進位' : '收好了', 2400);
      res.push(clamp(1 - S.fail * 0.25 - Math.max(0, S.t - 40) / 80, 0.2, 1));
      Journey.advance($('#wGo'), () => ++ri < ROUNDS.length ? setup() : warmDone(res.reduce((a, b) => a + b, 0) / res.length, '每一格滿 10 個就換一個大一號的，放到左邊那格。199 加 1 要連換兩次，這就是連續進位。'), 1600);
    };
    setup();
    this.update = (dt) => { S.t += dt; };
  },
};
