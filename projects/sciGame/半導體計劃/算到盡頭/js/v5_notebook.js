// 暖身 5：照著筆記本做事，書籤夾在哪頁就做哪頁 → 儲存程式、程式計數器、跳躍
G.stages[4].warm = {
  title: '照著筆記本做事',
  real: '儲存程式電腦的擷取、執行',
  hint: '做完一頁，點下一頁要翻到哪裡',
  intro: `<p>桌上攤著一本筆記本，每一頁都有頁碼。有的頁寫著要做的事，有的頁只寫一個數字。旁邊有一個鍋子，裡面的數字會跟著變。</p>
  <p>書籤夾在哪一頁，你就照那一頁做。做完以後，你要決定書籤移到哪一頁：通常是下一頁，除非那一頁叫你翻到別的地方。</p>
  <p>點筆記本上的頁面來移動書籤。一共三份筆記，最後一份要特別小心。</p>`,
  map: [
    ['筆記本的每一頁', '記憶體的每一格，有編號（位址）'],
    ['書籤', '程式計數器 PC：記住下一個要做哪一格'],
    ['讀那一頁、照做、移書籤', '擷取、解碼、執行，一直重複'],
    ['「翻到第 1 頁」', '跳躍指令，迴圈就是這樣來的'],
    ['做法和數字寫在同一本，做法也能被抄改', '儲存程式：指令和資料放在同一個記憶體裡'],
  ],
  limit: '筆記本上寫的是中文，你一看就知道哪頁是做法、哪頁是數字。電腦的記憶體裡只有數字，同一個數字被當成指令還是資料，要看程式計數器有沒有指到它。',
  init() {
    newScene(0xd9cfbf); scene.fog = null;
    const MOB = innerWidth < 820;
    snapOrb(MOB ? { x: 0, y: 0, z: 1.6, r: 26, th: 0, ph: 0.3, min: 8, max: 34 } : { x: 1.3, y: 0, z: 0.6, r: 25, th: 0, ph: 0.42, min: 8, max: 30 }); orbT.lock = 1;
    mesh(new THREE.BoxGeometry(24, 0.3, 12), M(0x8a6240, { roughness: 0.85 }), 0, -0.3, 0);
    const grp = new THREE.Group(); scene.add(grp);
    const PROGS = [
      { t: '加三個數', pages: { 0: ['empty'], 1: ['add', 8], 2: ['add', 9], 3: ['add', 9], 4: ['stop'], 8: ['num', 4], 9: ['num', 5] } },
      { t: '一直加到 20 以上', pages: { 0: ['empty'], 1: ['add', 8], 2: ['iflt', 9, 1], 3: ['stop'], 8: ['num', 7], 9: ['num', 20] } },
      { t: '會改自己的筆記', pages: { 0: ['empty'], 1: ['add', 8], 2: ['copy', 9, 4], 3: ['add', 8], 4: ['goto', 1], 8: ['num', 5], 9: ['stop'] } },
    ];
    const txt = c => !c ? '' : c[0] === 'empty' ? '鍋子倒空' : c[0] === 'add' ? `把第 ${c[1]} 頁的數字加進鍋子` : c[0] === 'iflt' ? `如果鍋子比第 ${c[1]} 頁的數字小，翻到第 ${c[2]} 頁` : c[0] === 'copy' ? `把第 ${c[1]} 頁的內容抄到第 ${c[2]} 頁` : c[0] === 'goto' ? `翻到第 ${c[1]} 頁` : c[0] === 'stop' ? '停，把鍋子端出去' : String(c[1]);
    let pi = 0, S; const res = [];
    side.innerHTML = `<div class="st">第 5 章暖身 · 廚房</div><h2 id="wH"></h2>
      <div class="task" id="wTask"></div>
      <p style="margin:8px 0">書籤那頁寫著：<b id="wNow"></b></p>
      ${readouts([['wPot', '鍋子'], ['wBm', '書籤在'], ['wStep', '做了幾頁'], ['wErr', '翻錯']])}
      <button class="go" id="wGo">開始</button>
      <div class="why">書籤停在哪一頁，那一頁就會被執行。寫著數字的頁不是做法，書籤不該停在那裡。</div>`;
    const W = 3.6, H = 2.3;
    const pos = k => [((k % 4) - 1.5) * (W + 0.4), 0, (Math.floor(k / 4) - 1) * (H + 0.4)];
    function tex(k, c, hl) {
      return canvasTex(360, 230, (x, w, h) => {
        x.fillStyle = hl ? '#fff4c2' : '#fbfaf6'; x.fillRect(0, 0, w, h);
        x.strokeStyle = '#c9c2b4'; for (let y = 60; y < h; y += 34) { x.beginPath(); x.moveTo(12, y); x.lineTo(w - 12, y); x.stroke(); }
        x.fillStyle = '#a5761c'; x.font = '700 30px "IBM Plex Mono",monospace'; x.fillText(`第 ${k} 頁`, 16, 40);
        const t = txt(c); x.fillStyle = c && c[0] === 'num' ? '#2346d8' : '#16181b';
        x.font = c && c[0] === 'num' ? '700 84px "IBM Plex Mono",monospace' : '600 30px "Noto Sans TC",sans-serif';
        if (c && c[0] === 'num') { x.textAlign = 'center'; x.fillText(t, w / 2, 160); return; }
        let line = '', y = 92; for (const ch of t) { if (x.measureText(line + ch).width > w - 30) { x.fillText(line, 16, y); line = ''; y += 36; } line += ch; } x.fillText(line, 16, y);
      });
    }
    function setup() {
      const P = PROGS[pi];
      S = { P, mem: {}, pc: 0, pot: 0, steps: 0, err: 0, ph: 'ready', cards: [], busy: 0 };
      for (let k = 0; k < 12; k++) S.mem[k] = P.pages[k] ? [...P.pages[k]] : null;
      grp.clear(); pickables.length = 0; labels.length = 0; labelsEl.innerHTML = '';
      for (let k = 0; k < 12; k++) {
        const [x, , z] = pos(k);
        const m = mesh(new THREE.BoxGeometry(W, 0.06, H), new THREE.MeshStandardMaterial({ color: 0xffffff, map: tex(k, S.mem[k]), roughness: 0.9 }), x, 0, z, grp);
        m.userData.pick = () => click(k); pickables.push(m); S.cards.push(m);
      }
      S.bm = mesh(new THREE.BoxGeometry(0.5, 0.12, 1.6), M(0xc62828), 0, 0.12, 0, grp);
      S.potM = mesh(new THREE.CylinderGeometry(1.1, 0.9, 0.9, 28), M(0x4a4f55, { metalness: 0.7 }), MOB ? 0 : 9.4, 0.45, MOB ? 5.4 : 0, grp);
      S.potL = label('鍋子：0', S.potM, [0, 0.9, 0]);
      $('#wH').textContent = `第 ${pi + 1} 份（${pi + 1}/${PROGS.length}）：${P.t}`;
      $('#wTask').innerHTML = '書籤夾在第 0 頁。按「開始」執行第 0 頁，之後每次點你要把書籤移到的那一頁。';
      $('#wGo').disabled = false; $('#wGo').hidden=false; place(0); show();
    }
    function show() {
      setT('wPot', S.pot); setT('wBm', `第 ${S.pc} 頁`); setT('wStep', S.steps); setT('wErr', S.err);
      S.potL.el.textContent = '鍋子：' + S.pot;
      const active=S.ph==='run';
      $('#wGo').hidden=active;
      touchPanel('#wGo','pages','翻筆記本',2,Array.from({length:12},(_,k)=>[
        '第 '+k+' 頁'+(S.pc===k?' · 書籤':'')+'\n'+(txt(S.mem[k])||'空白'),
        active?()=>click(k):null,S.pc===k?'selected':''
      ]),true);
    }
    function place(k) { const nw = $('#wNow'); if (nw) nw.textContent = `第 ${k} 頁：「${txt(S.mem[k]) || '空白'}」`; const [x, , z] = pos(k); S.bm.position.set(x - W / 2 + 0.4, 0.12, z - H / 2 + 0.3); S.cards.forEach((c, i) => { c.material.map.dispose(); c.material.map = tex(i, S.mem[i], i === k); c.material.needsUpdate = true; }); }
    // 照書籤所在的那一頁做事，回傳正確的下一頁（停的話回傳 -1）
    function exec() {
      const c = S.mem[S.pc]; S.steps++;
      if (!c || c[0] === 'num') return { next: -2 };
      const n = v => (S.mem[v] && S.mem[v][0] === 'num') ? S.mem[v][1] : 0;
      if (c[0] === 'empty') S.pot = 0;
      if (c[0] === 'add') S.pot += n(c[1]);
      if (c[0] === 'copy') { S.mem[c[2]] = S.mem[c[1]] ? [...S.mem[c[1]]] : null; toast(`第 ${c[2]} 頁現在寫著「${txt(S.mem[c[2]])}」`, 2600); }
      if (c[0] === 'stop') return { next: -1 };
      if (c[0] === 'goto') return { next: c[1] };
      if (c[0] === 'iflt') return { next: S.pot < n(c[1]) ? c[2] : S.pc + 1 };
      return { next: S.pc + 1 };
    }
    function run() {
      const r = exec(); S.want = r.next; beep(700, 0.05, 'triangle'); place(S.pc); show();
      if (r.next === -1) {
        S.ph = 'done'; beep(1200, 0.15, 'triangle');
        const sc = clamp(1 - S.err * 0.2, 0.2, 1); res.push(sc);
        toast(`端出去了，鍋子裡是 ${S.pot}`, 2400); pi++;
        laterRound(() => pi < PROGS.length ? setup() : warmDone(res.reduce((a, b) => a + b, 0) / res.length, '你一直在做同一件事：看書籤、照那頁做、移書籤。翻到前面的頁就形成迴圈；第三份筆記還把「停」抄到第 4 頁，做法本身被改掉了。'), 2400);
      }
    }
    $('#wGo').onclick = () => { if (S.ph !== 'ready') return; S.ph = 'run'; $('#wGo').disabled = true; $('#wTask').innerHTML = '做完了這一頁。點下一步要翻到的那一頁。'; run(); };
    function click(k) {
      if (S.ph !== 'run') return;
      if (k !== S.want) {
        S.err++; show(); beep(170, 0.2, 'sawtooth');
        const c = S.mem[k];
        toast(c && c[0] === 'num' ? `第 ${k} 頁只是一個數字，不是做法` : S.mem[S.pc][0] === 'iflt' ? `鍋子是 ${S.pot}，先看條件成不成立` : '再看一次書籤那頁寫什麼', 2200);
        return;
      }
      S.pc = k; run();
    }
    setup();
    this.update = (dt, t) => { if (S && S.bm) S.bm.position.y = 0.12 + Math.abs(Math.sin(t * 3)) * 0.08; };
  },
};
