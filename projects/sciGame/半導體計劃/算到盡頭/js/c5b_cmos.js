// 第 6 章：電晶體 → CMOS（P 型拉高、N 型拉低，任何輸入下只有一組導通）
G.stages.push({
  name: '電晶體', place: '矽的年代', title: '用兩種電晶體搭出不耗電的閘',
  intro: `<p>電晶體在 1947 年就做出來了，但最早的電晶體是一顆一顆的，用起來跟小一號的真空管差不多。真正讓電腦變得又小又省電的，是後來的 MOS 電晶體，和把兩種 MOS 配成一對的 CMOS。</p>
  <p>今天晶片裡用的是 MOS 電晶體，可以當成用電壓控制的開關。N 型在閘極是 1 時導通，P 型剛好相反，閘極是 0 時導通。1963 年 Frank Wanlass 和薩支唐把兩種配成一對：P 型負責把輸出接到電源（1），N 型負責把輸出接到地（0）。這就是 CMOS。</p>
  <p>點板子上的方塊，切換它是 P 型還是 N 型。後面兩關還要決定兩顆電晶體要串聯還是並聯。好的 CMOS 閘在任何輸入下，上下兩組剛好只有一組導通：不會短路，輸出也不會懸空。</p>`,
  hist: [
    ['1960', 'MOS 電晶體', 'Bell Labs 的 Mohamed Atalla 和姜大元（Dawon Kahng）做出 MOS 電晶體：矽上長一層薄薄的氧化層，上面放金屬閘極，用電壓控制底下的通道。它比較慢，但構造簡單、容易做小。'],
    ['1963', 'CMOS', 'Fairchild 的 Frank Wanlass 和薩支唐發表 CMOS。他們展示的反相器待機時只用幾奈瓦，同時代的電路要用到毫瓦。'],
  ],
  init() {
    newScene(0xe9ecee);
    snapOrb({ x: 0.2, y: 0, z: 0, r: innerWidth < 820 ? 22 : 15.5, th: 0, ph: 0.5, min: 6, max: 30 });
    const LV = [
      { t: '反相器 NOT', want: '輸入 1 輸出 0，輸入 0 輸出 1', ins: ['A'], f: A => 1 - A, top: ['A'], bot: ['A'], topo: 0,
        hint: 'P 型在閘極是 0 時導通，N 型在閘極是 1 時導通。上面那顆負責接電源，下面那顆負責接地。' },
      { t: 'NAND', want: 'A 和 B 都是 1 才輸出 0', ins: ['A', 'B'], f: (A, B) => 1 - (A & B), top: ['A', 'B'], bot: ['A', 'B'], topo: 1,
        hint: '輸出要接地只有一種情況：A、B 都是 1。所以下面兩顆要「都通才通」，那是串聯。上面只要任一顆通就要把輸出拉到 1，那是並聯。' },
      { t: 'NOR', want: 'A 和 B 都是 0 才輸出 1', ins: ['A', 'B'], f: (A, B) => 1 - (A | B), top: ['A', 'B'], bot: ['A', 'B'], topo: 1,
        hint: '跟 NAND 剛好對調：輸出要接電源只有 A、B 都是 0 的時候，上面兩顆要串聯；下面任一顆通就接地，要並聯。' },
    ];
    const grp = new THREE.Group(); scene.add(grp);
    mesh(new THREE.BoxGeometry(14, 0.2, 9), M(0x24452f, { roughness: 0.8 }), 0, -0.15, 0);
    const V3 = (x, y, h = 0.2) => new THREE.Vector3(x, h, -y);
    let li = 0, S; const res = [];
    const cP = '#f8bbd0', cN = '#bbd3fb';
    function clearGrp() { grp.traverse(o => { if (o.geometry) o.geometry.dispose(); }); grp.clear(); pickables.length = 0; labels.length = 0; labelsEl.innerHTML = ''; }
    function bar(a, b, mat, r = 0.09) {
      const d = b.clone().sub(a), len = d.length();
      const m = mesh(new THREE.BoxGeometry(len + r * 2, r * 1.4, r * 2), mat, (a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2, grp);
      m.rotation.y = -Math.atan2(d.z, d.x); return m;
    }
    // 拓樸：同一組兩顆電晶體的位置（串聯上下排，並聯左右排）
    function slotPos(side, k, n, ser) {
      const s = side === 'top' ? 1 : -1;
      if (n === 1) return [0, 1.6 * s];
      return ser ? [0, (k === 0 ? 2.3 : 0.95) * s] : [k === 0 ? -1 : 1, 1.6 * s];
    }
    function setup() {
      const L = LV[li];
      S = { L, inp: Object.fromEntries(L.ins.map(n => [n, 0])), type: { top: L.top.map(() => '?'), bot: L.bot.map(() => '?') }, ser: { top: false, bot: false }, tries: 0 };
      if (li === 0) S.ser = { top: true, bot: true };
      side.innerHTML = `<div class="st">第 6 章 · ${li + 1}/${LV.length}</div><h2>${L.t}</h2>
        <div class="task">${L.want}。點 3D 板子上的方塊切換 <b>P</b>／<b>N</b>${L.topo ? '，用下面的按鈕決定上下兩組是串聯還是並聯' : ''}。左邊的開關可以切換輸入。</div>
        ${L.topo ? `<div class="ctl"><label>上面（接電源）</label>${seg('tTop', [['ser', '串聯'], ['par', '並聯']], 'ser')}</div><div class="ctl"><label>下面（接地）</label>${seg('tBot', [['ser', '串聯'], ['par', '並聯']], 'ser')}</div>` : ''}
        <div class="ro"><div><small>現在的輸出</small><b id="cOut">–</b></div><div><small>電源到地的電流</small><b id="cI">–</b></div></div>
        <table class="tt" id="tt"></table>
        <button class="go" id="cGo">通電測試</button>
        <details style="margin-top:10px"><summary>提示</summary><p>${L.hint}</p></details>`;
      if (L.topo) {
        S.ser = { top: true, bot: true };
        bindSeg('tTop', v => { S.ser.top = v === 'ser'; build(); });
        bindSeg('tBot', v => { S.ser.bot = v === 'ser'; build(); });
      }
      $('#cGo').onclick = () => {
        const ok = table();
        if (ok) { beep(1200, .15); res.push(Math.max(0.35, 1 - S.tries * 0.2)); toast('每一列都對，而且沒有短路'); Journey.advance($('#cGo'), () => ++li < LV.length ? setup() : end(), 1000); }
        else { S.tries++; beep(200, .25, 'square'); toast('有幾列不對，看紅色的那幾列'); }
      };
      G.key = (e, d) => { if (d && e.code === 'Space') { e.preventDefault(); $('#cGo').click(); } };
      build();
    }
    const on = (ty, g) => ty === 'N' ? g === 1 : ty === 'P' ? g === 0 : false;
    function net(side, inp) {
      const L = S.L, tys = S.type[side], gs = L[side].map(n => inp[n]);
      const c = tys.map((ty, k) => on(ty, gs[k]));
      return c.length === 1 ? c[0] : S.ser[side] ? c.every(x => x) : c.some(x => x);
    }
    function outOf(inp) { const u = net('top', inp), d = net('bot', inp); return u && d ? 'S' : u ? 1 : d ? 0 : 'F'; }
    function build() {
      clearGrp(); const L = S.L;
      const railM = M(0xc62828, { metalness: 0.5 }), gndM = M(0x2b2f36, { metalness: 0.5 });
      bar(V3(-3, 3.3), V3(3, 3.3), railM, 0.14); bar(V3(-3, -3.3), V3(3, -3.3), gndM, 0.14);
      label('電源 VDD（1）', grp.children[0], [4.2, 0.3, 0]); label('地 GND（0）', grp.children[1], [4, 0.3, 0]);
      S.tr = []; S.wires = { top: [], bot: [] };
      for (const sd of ['top', 'bot']) {
        const n = L[sd].length, ser = S.ser[sd], s = sd === 'top' ? 1 : -1, rail = 3.3 * s;
        const wm = new THREE.MeshStandardMaterial({ color: 0x8a8f96, emissive: 0x000000, metalness: 0.6, roughness: 0.4 });
        S.wires[sd] = wm;
        const P = L[sd].map((_, k) => slotPos(sd, k, n, ser));
        if (n === 1 || ser) {
          const ys = [rail, ...P.map(p => p[1]), 0];
          for (let i = 0; i < ys.length - 1; i++) bar(V3(0, ys[i]), V3(0, ys[i + 1]), wm);
        } else {
          bar(V3(-1, rail), V3(-1, 0.25 * s), wm); bar(V3(1, rail), V3(1, 0.25 * s), wm); bar(V3(-1, 0.25 * s), V3(1, 0.25 * s), wm); bar(V3(0, 0.25 * s), V3(0, 0), wm);
        }
        P.forEach(([x, y], k) => {
          const ty = S.type[sd][k];
          const topM = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0x000000, roughness: 0.6 });
          topM.map = textTex(ty === '?' ? '?' : `${ty} · ${L[sd][k]}`, { bg: ty === 'P' ? cP : ty === 'N' ? cN : '#ffffff', fg: '#16181b', size: 64, w: 256, h: 144 });
          const sideM = new THREE.MeshStandardMaterial({ color: ty === 'P' ? 0xc2185b : ty === 'N' ? 0x1e4fb4 : 0x9aa0a6, roughness: 0.5 });
          const b = mesh(new THREE.BoxGeometry(1.5, 0.45, 0.85), [sideM, sideM, topM, sideM, sideM, sideM], x, 0.35, -y, grp);
          b.material = [sideM, sideM, topM, sideM, sideM, sideM]; b.userData.top = topM;
          b.userData.pick = () => { const order = ['?', 'P', 'N']; S.type[sd][k] = order[(order.indexOf(S.type[sd][k]) + 1) % 3]; beep(600, .04); build(); };
          pickables.push(b); S.tr.push({ b, sd, k });
        });
      }
      // 輸出節點、輸出燈、輸入開關
      mesh(new THREE.SphereGeometry(0.18, 16, 10), M(0xd8dde2, { metalness: 0.8 }), 0, 0.2, 0, grp);
      const om = new THREE.MeshStandardMaterial({ color: 0x8a8f96, emissive: 0x000000, metalness: 0.6 }); S.outW = om;
      bar(V3(0, 0), V3(4.4, 0), om);
      S.lamp = mesh(new THREE.SphereGeometry(0.5, 24, 16), M(0x444444, { emissive: 0xffc23a, emissiveIntensity: 0 }), 4.9, 0.5, 0, grp);
      label('輸出 Y', S.lamp, [0, 0.9, 0]);
      S.sw = {};
      L.ins.forEach((n, q) => {
        const y = L.ins.length === 1 ? 0 : q ? -1.3 : 1.3;
        const sw = mesh(new THREE.BoxGeometry(0.9, 0.4, 0.9), M(0x1d1f22), -5.2, 0.2, -y, grp);
        const lever = mesh(new THREE.BoxGeometry(0.18, 0.7, 0.18), M(0xd9dde1, { metalness: 0.7 }), 0, 0.4, 0, sw);
        sw.userData.pick = () => { S.inp[n] ^= 1; beep(S.inp[n] ? 700 : 400, .04, 'square', .03); paint(); };
        pickables.push(sw); S.sw[n] = lever; label(`輸入 ${n}`, sw, [0, 0.3, 0.9]);
      });
      paint();
    }
    function paint() {
      const L = S.L, inp = S.inp, u = net('top', inp), d = net('bot', inp), o = outOf(inp);
      touchPanel('#tt','chips','切換電晶體或輸入',2,[
        ...S.tr.map(({b,sd,k})=>{
          const v=S.type[sd][k];
          return [(sd==='top'?'上':'下')+'層 '+L[sd][k]+' · '+v,()=>b.userData.pick(),v==='N'?'blue':v==='P'?'pink':''];
        }),
        ...L.ins.map((n,i)=>['輸入 '+n+' · '+inp[n],()=>pickables[S.tr.length+i].userData.pick(),inp[n]?'lit':''])
      ]);
      const short = o === 'S';
      for (const sd of ['top', 'bot']) {
        const c = sd === 'top' ? u : d, wm = S.wires[sd];
        wm.color.setHex(short ? 0xff3b30 : c ? (sd === 'top' ? 0xff8a3c : 0x3d8bff) : 0x8a8f96); wm.emissive.setHex(short ? 0xff1a1a : c ? (sd === 'top' ? 0xff7a2a : 0x2a8cff) : 0x000000); wm.emissiveIntensity = c ? 0.9 : 0;
      }
      S.tr.forEach(({ b, sd, k }) => { const c = on(S.type[sd][k], inp[L[sd][k]]); const tm = b.userData.top; tm.emissive.setHex(short && c ? 0xff2a1a : c ? 0x2e7d32 : 0x000000); tm.emissiveIntensity = c ? (short ? 0.8 : 0.45) : 0; });
      S.outW.emissive.setHex(o === 1 ? 0xff7a2a : 0x000000); S.outW.emissiveIntensity = o === 1 ? 1.2 : 0;
      S.lamp.material.emissiveIntensity = o === 1 ? 2.2 : 0;
      S.lamp.material.color.setHex(short ? 0xc62828 : o === 'F' ? 0x7a6a9a : 0x444444);
      L.ins.forEach(n => S.sw[n].rotation.z = inp[n] ? -0.6 : 0.6);
      setT('cOut', o === 'S' ? '短路' : o === 'F' ? '懸空' : o);
      setT('cI', short ? '很大，會發燙' : '幾乎是 0');
      const ci = $('#cI'); if (ci) ci.style.color = short ? 'var(--bad)' : '';
      if (short && !S.warned) { S.warned = 1; toast('上下兩組同時導通，電源直接接到地，電晶體會燒起來', 2600); beep(140, .3, 'sawtooth'); }
      if (!short) S.warned = 0;
      table();
    }
    function table() {
      const L = S.L; let all = true; const n = L.ins.length, rows = [];
      for (let r = 0; r < 1 << n; r++) rows.push(L.ins.map((_, q) => (r >> (n - 1 - q)) & 1));
      $('#tt').innerHTML = `<tr>${L.ins.map(x => `<th>${x}</th>`).join('')}<th>Y<br><small>目標</small></th><th>Y<br><small>現在</small></th></tr>` +
        rows.map(r => {
          const inp = Object.fromEntries(L.ins.map((x, q) => [x, r[q]])), want = L.f(...r), got = outOf(inp), ok = got === want;
          if (!ok) all = false;
          return `<tr class="${ok ? 'ok' : 'no'}">${r.map(x => `<td>${x}</td>`).join('')}<td>${want}</td><td>${got === 'S' ? '短路' : got === 'F' ? '懸空' : got}</td></tr>`;
        }).join('');
      return all;
    }
    setup();
    this.update = (dt, t) => { if (S && S.lamp && outOf(S.inp) === 'S') S.lamp.position.y = 0.5 + Math.sin(t * 40) * 0.03; };
    const end = () => finish(res.reduce((a, b) => a + b, 0) / res.length, LV.map((l, i) => [l.t, res[i]]),
      `<p>你搭的三個閘，上下兩組永遠只有一組導通。輸出穩定的時候，電源和地之間沒有路可走，幾乎不耗電；只有切換的那一瞬間，要對導線和下一級的閘極充放電，才會用到電。</p>
      <p>早期的 MOS 晶片只用一種電晶體，上面放一個電阻當負載，輸出是 0 的時候電流就一直流。電晶體只有幾千顆時還無所謂，到了幾百萬顆，晶片會熱到受不了。1980 年代起 CMOS 成了主流。今天手機晶片裡有上百億顆電晶體，還能靠電池撐一整天，靠的就是這個上下對稱的設計。</p>
      <p>NAND 和 NOR 都只要四顆電晶體，再串起來就能做出上一章那種 CPU。不過有些問題，電晶體再小、速度再快也算不完，像是模擬分子的量子行為。下一章換一種位元。</p>`,
      [['1980s', 'CMOS 成為主流', '晶片上的電晶體越來越多，功耗成了大問題。CMOS 取代只用一種電晶體的 NMOS，成為數位晶片的標準做法。'],
       ['2011', '立體電晶體', 'Intel 宣布 22 nm 改用三閘極（FinFET）電晶體，讓閘極從三面包住通道，減少漏電，隔年量產。']]);
  },
});
