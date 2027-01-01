// 暖身 6：水塔的進水閥和排水閥 → CMOS 的上拉、下拉網路
G.stages[5].warm = {
  title: '水塔的兩種閥門',
  real: 'CMOS 的上下兩組電晶體',
  hint: '點閥門切換種類，扳拉桿試試，再按「交給屋主」',
  intro: `<p>屋頂上有一個水塔。上面的閥門接自來水，打開就把水塔灌滿；下面的閥門接排水口，打開就把水放掉。水塔滿代表 1，空代表 0。</p>
  <p>閥門有兩種。<b>藍色</b>的拉桿扳上去就打開，<b>粉紅色</b>的拉桿扳上去反而關上。點閥門可以換種類。</p>
  <p>要小心兩件事：上下同時打開，自來水會直接流進排水口，水費一直跳；上下都關著，水位就卡在原地，沒人知道是滿還是空。</p>`,
  map: [
    ['自來水', '電源 VDD'],
    ['排水口', '地 GND'],
    ['水塔滿／空', '輸出 1／0'],
    ['藍色閥：拉桿上去就打開', 'N 型電晶體：閘極是 1 就導通'],
    ['粉紅閥：拉桿上去反而關上', 'P 型電晶體：閘極是 0 才導通'],
    ['上下同時開，水直接流掉', '短路電流，晶片發燙'],
    ['上下都關，水位卡住', '輸出懸空'],
  ],
  limit: '灌滿再放掉，那一整缸水就用掉了。CMOS 也是：輸出穩定時幾乎不耗電，可是每切換一次，都要把導線和下一級的閘極充電再放電，這是 CMOS 主要的耗電來源，所以時脈越快越耗電。另外電晶體切換只要幾十皮秒，水塔要等好幾分鐘。',
  init() {
    newScene(0xcfe0ea); scene.fog = null;
    snapOrb({ x: -1.5, y: 0, z: 0, r: 22, th: 0, ph: 1.4, min: 10, max: 30 }); orbT.lock = 1;
    mesh(new THREE.BoxGeometry(22, 0.3, 7), M(0x8f8a80, { roughness: 0.9 }), 0, -4.8, 0);
    const grp = new THREE.Group(); scene.add(grp);
    const ROUNDS = [
      { t: '一根拉桿', d: '拉桿 A 扳上去，水塔要放空；扳下來，水塔要灌滿。', ins: ['A'], f: A => 1 - A, n: 1 },
      { t: '兩根拉桿', d: 'A 和 B 都扳上去，水塔才放空；其他時候都要滿。上下各有兩個閥門，還要決定它們串在一起還是並排。', ins: ['A', 'B'], f: (A, B) => 1 - (A & B), n: 2 },
    ];
    let ri = 0, S; const res = [];
    side.innerHTML = `<div class="st">第 6 章暖身 · 屋頂</div><h2 id="wH"></h2>
      <div class="task" id="wTask"></div>
      <div id="wTopo"></div>
      <div class="ctl"><label>扳拉桿</label><div class="seg" id="wLv"></div></div>
      ${readouts([['wLvl', '水塔'], ['wBill', '流掉的自來水']])}
      <button class="go" id="wGo">交給屋主</button>`;
    const pipeM = M(0x9aa4ad, { metalness: 0.6, roughness: 0.4 });
    function bar(a, b, r = 0.16) { const d = b.clone().sub(a), len = d.length(); const o = mesh(new THREE.BoxGeometry(len + r * 2, r * 2, r * 2), pipeM, (a.x + b.x) / 2, (a.y + b.y) / 2, 0, grp); o.rotation.z = Math.atan2(d.y, d.x); return o; }
    const V = (x, y) => new THREE.Vector3(x, y, 0);
    function vpos(side, k, n, ser) { const s = side === 'top' ? 1 : -1; if (n === 1) return [-4, 2.4 * s]; return ser ? [-4, (k ? 1.6 : 3.2) * s] : [k ? -2.8 : -5.2, 2.4 * s]; }
    function build() {
      grp.clear(); pickables.length = 0; labels.length = 0; labelsEl.innerHTML = '';
      const R = S.R;
      bar(V(-8, 4.2), V(-4, 4.2), 0.25); label('自來水', grp.children[0], [-1.6, 0.5, 0]);
      bar(V(-4, -4.2), V(-8, -4.2), 0.25); label('排水口', grp.children[1], [-1.6, -0.5, 0]);
      S.valves = [];
      for (const sd of ['top', 'bot']) {
        const n = R.n, ser = S.ser[sd], s = sd === 'top' ? 1 : -1, P = [0, 1].slice(0, n).map(k => vpos(sd, k, n, ser));
        if (n === 1 || ser) { const ys = [4.2 * s, ...P.map(p => p[1]), 0]; for (let i = 0; i < ys.length - 1; i++) bar(V(-4, ys[i]), V(-4, ys[i + 1])); }
        else { bar(V(-4, 4.2 * s), V(-4, 3.6 * s)); bar(V(-5.2, 3.6 * s), V(-2.8, 3.6 * s)); bar(V(-5.2, 3.6 * s), V(-5.2, 1.2 * s)); bar(V(-2.8, 3.6 * s), V(-2.8, 1.2 * s)); bar(V(-5.2, 1.2 * s), V(-2.8, 1.2 * s)); bar(V(-4, 1.2 * s), V(-4, 0)); }
        P.forEach(([x, y], k) => {
          const ty = S.ty[sd][k];
          const w = mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.3, 24), M(ty === 'N' ? 0x1e63d6 : ty === 'P' ? 0xe04f8f : 0xb7bdc3, { metalness: 0.3 }), x, y, 0.3, grp);
          w.rotation.x = Math.PI / 2; w.userData.pick = () => { const o = ['?', 'N', 'P']; S.ty[sd][k] = o[(o.indexOf(S.ty[sd][k]) + 1) % 3]; beep(600, 0.04); build(); };
          pickables.push(w); label(`${ty === '?' ? '?' : ty === 'N' ? '藍' : '粉紅'}・${R.ins[k]}`, w, [1.2, 0, 0]);
          S.valves.push({ w, sd, k });
        });
      }
      bar(V(-4, 0), V(1.2, 0));
      mesh(new THREE.CylinderGeometry(1.6, 1.6, 4, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0xdfe8ee, transparent: true, opacity: 0.15, depthWrite: false, side: THREE.DoubleSide }), 3, 0, 0, grp);
      S.water = mesh(new THREE.CylinderGeometry(1.52, 1.52, 1, 32), M(0x1e6fd9, { roughness: 0.3 }), 3, 0, 0, grp);
      label('水塔', S.water, [0, 2.6, 0]);
      touchPanel('#wLv','valves','換閥門',S.R.n===1?2:S.R.n,S.valves.map(({w,sd,k})=>{
        const v=S.ty[sd][k];
        return [(sd==='top'?'上':'下')+'閥 '+R.ins[k]+' · '+(v==='?'?'？':v==='N'?'藍':'粉紅'),
          ()=>w.userData.pick(),v==='N'?'blue':v==='P'?'pink':''];
      }));
      paint();
    }
    const opn = (ty, g) => ty === 'N' ? g === 1 : ty === 'P' ? g === 0 : false;
    function net(sd, inp) { const R = S.R, c = S.ty[sd].map((ty, k) => opn(ty, inp[R.ins[k]])); return c.length === 1 ? c[0] : S.ser[sd] ? c.every(x => x) : c.some(x => x); }
    function outOf(inp) { const u = net('top', inp), d = net('bot', inp); return u && d ? 'S' : u ? 1 : d ? 0 : 'F'; }
    function paint() {
      S.valves.forEach(({ w, sd, k }) => { const o = opn(S.ty[sd][k], S.inp[S.R.ins[k]]); w.material.emissive.setHex(o ? 0x1b5e20 : 0); w.material.emissiveIntensity = o ? 0.6 : 0; });
      $('#wLv').innerHTML = S.R.ins.map(n => `<button data-n="${n}">拉桿 ${n}：${S.inp[n] ? '上' : '下'}</button>`).join('');
      $('#wLv').querySelectorAll('button').forEach(b => b.onclick = () => { S.inp[b.dataset.n] ^= 1; beep(S.inp[b.dataset.n] ? 700 : 450, 0.04, 'square', 0.03); paint(); });
    }
    function setup() {
      const R = ROUNDS[ri];
      S = { R, ty: { top: Array(R.n).fill('?'), bot: Array(R.n).fill('?') }, ser: { top: true, bot: true }, inp: Object.fromEntries(R.ins.map(n => [n, 0])), lvl: 0.5, bill: 0, fail: 0 };
      $('#wH').textContent = `第 ${ri + 1} 棟（${ri + 1}/${ROUNDS.length}）：${R.t}`;
      $('#wTask').textContent = R.d;
      $('#wTopo').innerHTML = R.n > 1 ? `<div class="ctl"><label>上面兩個閥</label>${seg('wTt', [['ser', '串在一起'], ['par', '並排']], 'ser')}</div><div class="ctl"><label>下面兩個閥</label>${seg('wTb', [['ser', '串在一起'], ['par', '並排']], 'ser')}</div>` : '';
      if (R.n > 1) { bindSeg('wTt', v => { S.ser.top = v === 'ser'; build(); }); bindSeg('wTb', v => { S.ser.bot = v === 'ser'; build(); }); }
      build();
    }
    $('#wGo').onclick = () => {
      const R = S.R, n = R.ins.length, rows = [];
      for (let r = 0; r < 1 << n; r++) rows.push(R.ins.map((_, q) => (r >> (n - 1 - q)) & 1));
      for (const r of rows) {
        const inp = Object.fromEntries(R.ins.map((x, q) => [x, r[q]])), o = outOf(inp), want = R.f(...r);
        if (o !== want) {
          S.fail++; beep(170, 0.25, 'sawtooth');
          const st = R.ins.map((x, q) => `${x}${r[q] ? '上' : '下'}`).join('、');
          toast(`屋主試了「${st}」：${o === 'S' ? '上下都開，自來水直接流掉' : o === 'F' ? '上下都關，水位卡住' : want ? '水塔應該要滿' : '水塔應該要空'}`, 3000); return;
        }
      }
      beep(1100, 0.15, 'triangle'); toast('每一種扳法都對，也沒有浪費水', 2000);
      res.push(clamp(1 - S.fail * 0.25, 0.2, 1)); Journey.advance($('#wGo'), () => ++ri < ROUNDS.length ? setup() : warmDone(res.reduce((a, b) => a + b, 0) / res.length, '上下各放一種相反的閥，不管拉桿怎麼扳，總是只有一邊打開：不會漏水，水位也不會卡住。兩根拉桿時，下面要串在一起（都上去才通），上面要並排（任一個下來就通）。'), 2000);
    };
    setup();
    this.update = (dt) => {
      if (!S || !S.water) return;
      const u = net('top', S.inp), d = net('bot', S.inp);
      S.lvl = clamp(S.lvl + dt * ((u ? 0.8 : 0) - (d ? 0.8 : 0)), 0, 1);
      if (u && d) { S.lvl += (0.5 - S.lvl) * dt; S.bill += dt * 12; }
      S.water.scale.y = Math.max(0.02, S.lvl * 3.8); S.water.position.y = -1.9 + S.lvl * 3.8 / 2;
      setT('wLvl', u && d ? '水一直流掉' : !u && !d ? `卡在 ${Math.round(S.lvl * 100)}%` : `${Math.round(S.lvl * 100)}%`);
      setT('wBill', S.bill.toFixed(0) + ' 公升'); const e = $('#wBill'); if (e) e.style.color = u && d ? 'var(--bad)' : '';
    };
  },
};
