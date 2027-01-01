// 暖身 2：積木塔，猜下一座要幾塊 → 有限差分
G.stages[1].warm = {
  title: '積木塔猜猜看',
  real: '差分機用的有限差分',
  hint: '看塔和差，選下一座要幾塊',
  intro: `<p>桌上排著一列積木塔，每一座照同一個規則蓋。你要在時間內說出下一座要幾塊積木。</p>
  <p>直接數太慢了。看看相鄰兩座差幾塊，再看看「差」又差多少，也許有更快的辦法。</p>
  <p>一共五題，越後面越難，提示也會越來越少。</p>`,
  map: [
    ['每一座塔的積木數', '表上的一個數值，像 n² 在 n = 1, 2, 3… 的值'],
    ['相鄰兩座差幾塊', '一階差'],
    ['「差」又差多少', '二階差，再往下是三階差'],
    ['差到某一層就固定不變', 'n 次多項式做 n 次差，就會變成常數'],
    ['從固定的差一路往回加', '差分機只用加法，就能把整張表算出來'],
  ],
  limit: '你是看著差自己心算。差分機把每一階差放在一欄齒輪上，轉一圈曲柄，每一欄就加到左邊那欄，連進位都是齒輪自己完成。另外不是每種數列做差都會變成常數，像 1, 2, 4, 8… 這種每次翻倍的，差永遠跟原本長得一樣。',
  init() {
    newScene(0xe9e4da); scene.fog = null;
    snapOrb({ x: 0, y: 2.2, z: 0, r: 17, th: 0, ph: 1.2, min: 8, max: 26 }); orbT.lock = 1;
    mesh(new THREE.BoxGeometry(22, 0.3, 6), M(0xb08a5e, { roughness: 0.8 }), 0, -0.15, 0);
    const towers = new THREE.Group(); scene.add(towers);
    const cols = [0xe53935, 0x1e88e5, 0xfdd835, 0x43a047, 0x8e24aa, 0xfb8c00];
    const bg = new THREE.BoxGeometry(0.8, 0.22, 0.8);
    const mats = cols.map(c => M(c, { roughness: 0.5 }));
    const Q = [
      { seq: n => 2 * n + 1, k: 4, d: 2, tip: '先熱身' },
      { seq: n => n * n, k: 4, d: 2, tip: '平方數' },
      { seq: n => n * (n + 1) / 2, k: 5, d: 1, tip: '金字塔' },
      { seq: n => n * n + n + 1, k: 5, d: 0, tip: '不給差了' },
      { seq: n => n * n * n, k: 4, d: 0, tip: '最後一題：立方' },
    ];
    let qi = 0, S; const res = [];
    side.innerHTML = `<div class="st">第 2 章暖身 · 積木</div><h2>下一座要幾塊？</h2>
      <div class="task" id="wTask"></div>
      <table class="tt" id="wTab"></table>
      <div class="ctl"><label>下一座的積木數</label><div class="seg" id="wOpt"></div></div>
      ${readouts([['wTime', '剩下時間'], ['wScore', '答對']])}`;
    function build(vals, extra) {
      towers.clear(); labels.length = 0; labelsEl.innerHTML = '';
      const all = extra != null ? [...vals, extra] : vals, n = all.length, gap = Math.min(2.6, 20 / n);
      all.forEach((v, i) => {
        const x = (i - (n - 1) / 2) * gap, show = Math.min(v, 64);
        for (let b = 0; b < show; b++) {
          const m = new THREE.Mesh(bg, mats[(i + b) % mats.length]);
          const per = v > 16 ? 4 : 1, layer = Math.floor(b / per), slot = b % per;
          m.position.set(x + (per > 1 ? (slot % 2 - 0.5) * 0.82 : 0), 0.11 + layer * 0.23, per > 1 ? (Math.floor(slot / 2) - 0.5) * 0.82 : 0);
          if (i === n - 1 && extra != null) m.material = M(0xffffff, { transparent: true, opacity: 0.5 });
          towers.add(m);
        }
        const lab = new THREE.Object3D(); lab.position.set(x, 0, 1.4); towers.add(lab);
        label(i === n - 1 && extra == null ? '?' : String(v), lab, [0, -0.2, 0]);
      });
    }
    function setup() {
      const q = Q[qi], vals = []; for (let n = 1; n <= q.k; n++) vals.push(q.seq(n));
      const ans = q.seq(q.k + 1), d1 = vals.slice(1).map((v, i) => v - vals[i]), d2 = d1.slice(1).map((v, i) => v - d1[i]), d3 = d2.slice(1).map((v, i) => v - d2[i]);
      const wrong = new Set(); const near = [ans + (d1[d1.length - 1] - (ans - vals[vals.length - 1])), ans - 1, ans + 1, ans + 2, ans - 2, 2 * vals[vals.length - 1] - vals[vals.length - 2]];
      for (const w of near) if (w !== ans && w > 0 && wrong.size < 2) wrong.add(w);
      const opts = [ans, ...wrong].sort((a, b) => a - b);
      S = { q, ans, t: 12, done: 0 };
      $('#wTask').innerHTML = `第 ${qi + 1} 題（${qi + 1}/${Q.length}）：${q.tip}。`;
      const row = (n, a, off) => `<tr><th>${n}</th>${'<td></td>'.repeat(off)}${a.map(x => `<td>${x}</td>`).join('')}<td>?</td></tr>`;
      $('#wTab').innerHTML = row('塔', vals, 0) + (q.d >= 1 ? row('一階差', d1, 0) : '') + (q.d >= 2 ? row('二階差', d2, 0) : '');
      $('#wOpt').innerHTML = opts.map(o => `<button data-v="${o}">${o} 塊</button>`).join('');
      $('#wOpt').querySelectorAll('button').forEach(b => b.onclick = () => answer(+b.dataset.v, b));
      build(vals);
    }
    function answer(v, b) {
      if (S.done) return; S.done = 1;
      const ok = v === S.ans; b.classList.add(ok ? 'on' : 'held');
      res.push(ok ? 0.6 + 0.4 * clamp(S.t / 12, 0, 1) : 0);
      beep(ok ? 1100 : 180, 0.15, ok ? 'triangle' : 'sawtooth');
      const q = S.q, vals = []; for (let n = 1; n <= q.k; n++) vals.push(q.seq(n));
      const d1 = vals.slice(1).map((x, i) => x - vals[i]);
      toast(ok ? `對！最後一個差是 ${d1[d1.length - 1]}，下一個差是 ${S.ans - vals[vals.length - 1]}` : `答案是 ${S.ans}：上一座 ${vals[vals.length - 1]} 加上下一個差 ${S.ans - vals[vals.length - 1]}`, 2600);
      build(vals, S.ans);
      setT('wScore', res.filter(x => x > 0).length + ' / ' + res.length);
      laterRound(next, 2400);
    }
    function next() { qi++; if (qi < Q.length) setup(); else warmDone(res.reduce((a, b) => a + b, 0) / Q.length, '平方數的差是 3, 5, 7, 9…，差的差都是 2。立方要做到三階差才固定（都是 6）。只要知道這些差，下一個數用加法就能得到。'); }
    setup(); setT('wScore', '0 / 0');
    this.update = (dt) => {
      if (!S || S.done) return;
      S.t -= dt; setT('wTime', Math.max(0, S.t).toFixed(1) + ' 秒');
      if (S.t <= 0) { S.done = 1; res.push(0); beep(180, 0.2, 'sawtooth'); toast(`時間到，答案是 ${S.ans}`, 2200); laterRound(next, 2200); }
    };
  },
};
