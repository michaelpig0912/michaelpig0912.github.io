// 暖身 3：家裡的開關怎麼接 → 串聯是 AND、並聯是 OR、樓梯燈是 XOR
G.stages[2].warm = {
  title: '水電師傅的三張工單',
  real: 'Shannon 的開關電路',
  hint: '選接法，扳開關試試看，再按「就這樣裝」',
  intro: `<p>你是水電師傅，今天有三張工單。每張都有兩個開關和一個電器，你要決定電線怎麼接。</p>
  <p>可以先扳扳看開關，試試燈或電鈴會不會動。裝好以後，屋主會把所有開關組合都試一遍，有一種不對就要重裝。</p>`,
  map: [
    ['開關', '繼電器：用電流吸動的開關'],
    ['兩個開關接成一串（串聯）', 'AND：兩個都是 1，輸出才是 1'],
    ['兩個開關並排（並聯）', 'OR：任一個是 1，輸出就是 1'],
    ['樓梯燈：任一個開關扳一下，燈就換狀態', 'XOR：兩個不一樣，輸出才是 1'],
    ['屋主把每種開關組合都試一遍', '真值表'],
  ],
  limit: '家裡的開關要用手扳。繼電器是用電流吸動的，所以一個電路的輸出可以去扳下一個電路的開關，一層接一層就能做出加法器。Shannon 1937 年的論文，就是說這種電路可以用布林代數來設計和化簡。',
  init() {
    newScene(0xe6e1d6); scene.fog = null;
    snapOrb({ x: 0, y: 1.6, z: 0, r: innerWidth < 820 ? 27 : 18, th: 0, ph: 1.3, min: 8, max: 32 }); orbT.lock = 1;
    mesh(new THREE.BoxGeometry(16, 7, 0.3), M(0xf3efe6, { roughness: 0.9 }), 0, 2, -1);
    mesh(new THREE.BoxGeometry(16, 0.3, 6), M(0x9b7a5a, { roughness: 0.8 }), 0, -1.5, 1.8);
    const grp = new THREE.Group(); scene.add(grp);
    const JOBS = [
      { t: '門鈴', d: '前門和後門各有一個按鈕，按哪一個電鈴都要響', want: (a, b) => a | b, dev: 'bell', names: ['前門', '後門'] },
      { t: '保險箱', d: '老闆和會計各有一把鑰匙，兩把都轉開，鎖才會開（燈亮）', want: (a, b) => a & b, dev: 'lock', names: ['老闆的鑰匙', '會計的鑰匙'] },
      { t: '樓梯燈', d: '樓下和樓上各有一個開關。不管燈現在亮不亮，扳任何一個，燈都要換狀態', want: (a, b) => a ^ b, dev: 'lamp', names: ['樓下', '樓上'] },
    ];
    const WIRE = { ser: { n: '串成一串', f: (a, b) => a & b }, par: { n: '並排接', f: (a, b) => a | b }, xor: { n: '樓梯式（兩條交叉線）', f: (a, b) => a ^ b } };
    let ji = 0, S; const res = [];
    side.innerHTML = `<div class="st">第 3 章暖身 · 水電行</div><h2 id="wH"></h2>
      <div class="task" id="wTask"></div>
      <div class="ctl"><label>接法</label>${seg('wW', Object.entries(WIRE).map(([k, w]) => [k, w.n]), 'ser')}</div>
      <div class="ctl"><label>扳開關試試</label><div class="seg"><button id="wA"></button><button id="wB"></button></div></div>
      ${readouts([['wOut', '現在'], ['wFail', '重裝次數']])}
      <button class="go" id="wGo">就這樣裝</button>`;
    bindSeg('wW', v => { S.w = v; build(); });
    $('#wA').onclick = () => { S.a ^= 1; beep(S.a ? 700 : 450, 0.04, 'square', 0.03); paint(); };
    $('#wB').onclick = () => { S.b ^= 1; beep(S.b ? 700 : 450, 0.04, 'square', 0.03); paint(); };
    const V3 = (x, y) => new THREE.Vector3(x, y, -0.75);
    const wireM = () => new THREE.MeshStandardMaterial({ color: 0x6d6a64, emissive: 0x000000 });
    function bar(a, b, m) { const d = b.clone().sub(a), len = d.length(); const o = mesh(new THREE.BoxGeometry(len + 0.12, 0.12, 0.12), m, (a.x + b.x) / 2, (a.y + b.y) / 2, a.z, grp); o.rotation.z = Math.atan2(d.y, d.x); return o; }
    function swObj(x, y, name) {
      const plate = mesh(new THREE.BoxGeometry(0.9, 1.3, 0.12), M(0xffffff), x, y, -0.78, grp);
      const lever = mesh(new THREE.BoxGeometry(0.28, 0.5, 0.2), M(0xd9d4c7), 0, 0, 0.12, plate);
      label(name, plate, [0, -1, 0]); return lever;
    }
    function build() {
      grp.clear(); labels.length = 0; labelsEl.innerHTML = '';
      const J = JOBS[ji]; S.wm = [];
      const src = V3(-6.5, 2), dev = V3(6, 2);
      mesh(new THREE.BoxGeometry(0.9, 1.4, 0.3), M(0x2f3e46), src.x, src.y, -0.8, grp); label('電源', grp.children[0], [0, 1.1, 0]);
      const m1 = wireM(), m2 = wireM(); S.wm = [m1, m2];
      if (S.w === 'ser') {
        S.la = swObj(-2.2, 2, J.names[0]); S.lb = swObj(1.8, 2, J.names[1]);
        bar(src, V3(-2.6, 2), m1); bar(V3(-1.8, 2), V3(1.4, 2), m1); bar(V3(2.2, 2), dev, m1);
      } else if (S.w === 'par') {
        S.la = swObj(0, 3.6, J.names[0]); S.lb = swObj(0, 0.4, J.names[1]);
        bar(src, V3(-3, 2), m1); bar(V3(-3, 3.6), V3(-3, 0.4), m1); bar(V3(-3, 3.6), V3(-0.4, 3.6), m1); bar(V3(-3, 0.4), V3(-0.4, 0.4), m2);
        bar(V3(0.4, 3.6), V3(3, 3.6), m1); bar(V3(0.4, 0.4), V3(3, 0.4), m2); bar(V3(3, 3.6), V3(3, 0.4), m1); bar(V3(3, 2), dev, m1);
      } else {
        S.la = swObj(-3, 2, J.names[0]); S.lb = swObj(2.6, 2, J.names[1]);
        bar(src, V3(-3.4, 2), m1); bar(V3(-2.6, 2.3), V3(2.2, 2.3), m1); bar(V3(-2.6, 1.7), V3(2.2, 1.7), m2); bar(V3(3, 2), dev, m1);
      }
      const dm = J.dev === 'bell' ? M(0xc9a227, { metalness: 0.8 }) : J.dev === 'lock' ? M(0x5d646b, { metalness: 0.7 }) : M(0xfff3c4, { emissive: 0xffc23a, emissiveIntensity: 0 });
      S.dev = J.dev === 'bell' ? mesh(new THREE.SphereGeometry(0.7, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), dm, dev.x + 0.6, dev.y - 0.3, -0.7, grp)
        : J.dev === 'lock' ? mesh(new THREE.BoxGeometry(1.4, 1.6, 0.6), dm, dev.x + 0.6, dev.y, -0.6, grp)
        : mesh(new THREE.SphereGeometry(0.6, 24, 16), dm, dev.x + 0.6, dev.y, -0.5, grp);
      if (J.dev !== 'lamp') S.led = mesh(new THREE.SphereGeometry(0.18, 12, 8), M(0x331111, { emissive: 0xff3b30, emissiveIntensity: 0 }), dev.x + 0.6, dev.y + 1.1, -0.5, grp);
      label(J.t, S.dev, [0, -1.2, 0]);
      paint();
    }
    function paint() {
      const J = JOBS[ji], on = WIRE[S.w].f(S.a, S.b);
      S.la.rotation.x = S.a ? 0.5 : -0.5; S.lb.rotation.x = S.b ? 0.5 : -0.5;
      $('#wA').textContent = `${J.names[0]}：${S.a ? '開' : '關'}`; $('#wB').textContent = `${J.names[1]}：${S.b ? '開' : '關'}`;
      // 電流走的那條線亮起來
      const live = S.w === 'ser' ? [on, on] : S.w === 'par' ? [S.a | S.b, S.b] : [on, on];
      S.wm.forEach((m, k) => { m.emissive.setHex(live[k] ? 0xff8a2a : 0); m.emissiveIntensity = live[k] ? 1 : 0; });
      if (J.dev === 'lamp') S.dev.material.emissiveIntensity = on ? 2.2 : 0; else S.led.material.emissiveIntensity = on ? 2.2 : 0;
      setT('wOut', J.dev === 'bell' ? (on ? '鈴在響' : '安靜') : J.dev === 'lock' ? (on ? '鎖開了' : '鎖著') : (on ? '燈亮' : '燈暗'));
      S.ring = on && J.dev === 'bell';
    }
    function setup() {
      const J = JOBS[ji];
      S = { w: 'ser', a: 0, b: 0, fail: 0 };
      $('#wW').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.v === 'ser'));
      $('#wH').textContent = `工單 ${ji + 1}/${JOBS.length}：${J.t}`;
      $('#wTask').textContent = J.d + '。';
      setT('wFail', '0'); build();
    }
    $('#wGo').onclick = () => {
      if ($('#wGo').disabled) return;
      const J = JOBS[ji], f = WIRE[S.w].f;
      const bad = [[0, 0], [0, 1], [1, 0], [1, 1]].find(([a, b]) => f(a, b) !== J.want(a, b));
      if (bad) {
        S.fail++; setT('wFail', S.fail); beep(170, 0.25, 'sawtooth');
        const st = `${J.names[0]}${bad[0] ? '開' : '關'}、${J.names[1]}${bad[1] ? '開' : '關'}`;
        toast(`屋主試了「${st}」，結果${J.want(...bad) ? '應該要有反應卻沒有' : '不該有反應卻動了'}`, 3000); return;
      }
      beep(1100, 0.15, 'triangle'); toast('四種組合都對，收工', 1800);
      res.push(clamp(1 - S.fail * 0.3, 0.2, 1));
      Journey.advance($('#wGo'), () => ++ji < JOBS.length ? setup() : warmDone(res.reduce((a, b) => a + b, 0) / res.length, '兩個開關串在一起，要兩個都開電才過得去；並排接，任一個開就通；樓梯燈用兩條線交叉，兩個開關不一樣時才通。'), 1800);
    };
    setup();
    this.update = (dt, t) => { if (S.ring && S.dev) S.dev.rotation.z = Math.sin(t * 40) * 0.12; else if (S.dev) S.dev.rotation.z = 0; };
  },
};
