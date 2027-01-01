// 第 5 章：馮紐曼架構——儲存程式、擷取／解碼／執行
G.stages.push({
  name: '馮紐曼架構', place: '儲存程式', title: '把程式和資料放進同一塊記憶體',
  intro: `<p>1945 年，John von Neumann 在《EDVAC 報告書初稿》裡寫到（這個構想也來自 ENIAC 團隊的 Eckert 和 Mauchly）：指令和資料放在同一個記憶體裡，都是數字。要換程式，不用重新接線，把新的數字載進記憶體就好。</p>
  <p>CPU 一直在重複三件事：擷取（照程式計數器 PC 從記憶體拿下一個數字）、解碼（看這個數字是什麼指令）、執行。</p>
  <p>這台教學用電腦是照 1965 年 MIT 教授 Stuart Madnick 設計的「小人電腦」做的：記憶體 20 格、一個累加器 ACC，指令是三位數。你要寫組合語言讓它解題。</p>`,
  hist: [
    ['1936', '圖靈機', 'Alan Turing 提出一種抽象機器：一條紙帶加上一組規則，就能執行任何「可計算」的程序。通用圖靈機能模擬其他任何圖靈機，通用電腦的想法就是從這裡來的。'],
    ['1945', 'EDVAC 報告書', 'von Neumann 描述了把程式存在記憶體裡的電腦架構。現在幾乎所有電腦都還是這樣做的。'],
    ['1948', '曼徹斯特寶寶', '6 月 21 日，曼徹斯特大學的 Small-Scale Experimental Machine（Baby）成功執行了第一個儲存在電子記憶體裡的程式：找出一個數的最大真因數，跑了 52 分鐘。'],
  ],
  init() {
    newScene(0xeceef1);
    snapOrb({ x: 0, y: 0, z: -1.6, r: 15, th: 0, ph: 0.62, min: 6, max: 26 });
    const OPS = { ADD: 1, SUB: 2, STA: 3, LDA: 5, BRA: 6, BRZ: 7, BRP: 8 };
    const NM = 20;
    const dis = v => { if (v === 902) return 'OUT'; if (v === 0) return 'HLT'; const o = Math.floor(v / 100), a = v % 100; const n = Object.keys(OPS).find(k => OPS[k] === o); return n ? `${n} ${a}` : 'DAT'; };
    // 3D：記憶體格子
    const cells = [];
    for (let i = 0; i < NM; i++) {
      const c = document.createElement('canvas'); c.width = 256; c.height = 192;
      const tex = new THREE.CanvasTexture(c); tex.encoding = THREE.sRGBEncoding;
      const x = (i % 5 - 2) * 1.75, z = -6.2 + Math.floor(i / 5) * 1.75;
      const m = mesh(new THREE.BoxGeometry(1.6, 0.25, 1.6), [M(0xdde1e5), M(0xdde1e5), M(0xffffff, { map: tex }), M(0xdde1e5), M(0xdde1e5), M(0xdde1e5)], x, 0, z);
      cells.push({ c, tex, m, x, z });
    }
    label('記憶體（20 格）：程式與資料住在一起', new THREE.Vector3(0, 0.3, -7.3));
    const cpu = mesh(new THREE.BoxGeometry(4.2, 0.7, 2), M(0x2346d8, { metalness: 0.3, roughness: 0.4 }), 0, 0.2, 2.2);
    const cpuC = document.createElement('canvas'); cpuC.width = 512; cpuC.height = 256; const cpuTex = new THREE.CanvasTexture(cpuC); cpuTex.encoding = THREE.sRGBEncoding;
    const cpuTop = mesh(new THREE.PlaneGeometry(4, 1.9), new THREE.MeshBasicMaterial({ map: cpuTex }), 0, 0.56, 2.2); cpuTop.rotation.x = -Math.PI / 2;
    label('CPU：控制單元＋算術邏輯單元', cpu, [0, 0.4, 1.4]);
    mesh(new THREE.BoxGeometry(0.3, 0.06, 7), M(0xa5761c, { metalness: 0.8 }), 4.8, -0.05, -2.6);
    mesh(new THREE.BoxGeometry(5, 0.06, 0.3), M(0xa5761c, { metalness: 0.8 }), 2.4, -0.05, 0.9);
    label('匯流排', new THREE.Vector3(4.8, 0.1, -2.6));
    const pkt = mesh(new THREE.SphereGeometry(0.16, 16, 12), new THREE.MeshBasicMaterial({ color: 0xff5a1f }), 0, -9, 0);
    mesh(new THREE.BoxGeometry(14, 0.2, 14), M(0xd6dade), 0, -0.25, -1.5);

    const LV = [
      { t: '加法', d: '把 18 號和 19 號格子裡的數加起來，然後輸出（OUT）。', tests: [[25, 17], [40, 2]], f: (a, b) => [a + b], code: `; 18、19 號格子會放入題目的資料\n; 指令：LDA x 載入、ADD x 加、SUB x 減\n;       STA x 存入、OUT 輸出、HLT 停止\n\nLDA 18\n` },
      { t: '倒數', d: '19 號格子裡有一個正整數 n，依序輸出 n、n−1、…、1。', tests: [[0, 5], [0, 3]], f: (a, b) => Array.from({ length: b }, (_, i) => b - i), code: `; BRA x 無條件跳到 x\n; BRZ x 當 ACC = 0 時跳到 x\n; BRP x 當 ACC ≥ 0 時跳到 x\n; 可以用「名字:」當標籤，用 DAT 放常數\n\nloop: LDA 19\n      OUT\n      ; …接下來呢？\n      HLT\none:  DAT 1\n` },
      { t: '乘法（重複相加）', d: '輸出 18 號 × 19 號。這台電腦不會乘法，只能用迴圈一直加。', tests: [[6, 7], [3, 5], [9, 1]], f: (a, b) => [a * b], code: `; 提示：準備一個「累計」和一個「還剩幾次」\n; 每圈：累計 += 18 號，次數 −1，次數為 0 就跳出\n\nloop: LDA sum\n      ADD 18\n      STA sum\n      ; …\n      HLT\nsum:  DAT 0\none:  DAT 1\n` },
    ];
    let li = 0; const res = []; let S;
    function assemble(src) {
      const lines = src.split('\n').map(l => l.replace(/;.*$|\/\/.*$/, '').trim()).filter(Boolean);
      const lab = {}, items = [];
      for (const l of lines) {
        let m = l.match(/^([A-Za-z_]\w*)\s*:\s*(.*)$/), rest = l;
        if (m) { lab[m[1].toLowerCase()] = items.length; rest = m[2].trim(); if (!rest) continue; }
        items.push(rest);
      }
      if (items.length > 18) throw new Error(`程式有 ${items.length} 格，超過 18 格（18、19 號留給資料）`);
      const mem = new Array(NM).fill(0);
      items.forEach((it, i) => {
        const [opRaw, arg] = it.split(/\s+/); const op = opRaw.toUpperCase();
        const val = () => { if (arg === undefined) throw new Error(`第 ${i} 格「${it}」少了位址`); const k = arg.toLowerCase(); if (k in lab) return lab[k]; const n = parseInt(arg, 10); if (isNaN(n)) throw new Error(`找不到標籤「${arg}」`); return n; };
        if (op === 'OUT') mem[i] = 902; else if (op === 'HLT') mem[i] = 0;
        else if (op === 'DAT') mem[i] = arg === undefined ? 0 : val();
        else if (op in OPS) { const a = val(); if (a < 0 || a >= NM) throw new Error(`位址 ${a} 超出 0–19`); mem[i] = OPS[op] * 100 + a; }
        else throw new Error(`看不懂「${opRaw}」`);
      });
      return mem;
    }
    function machine(mem) { return { mem: mem.slice(), pc: 0, acc: 0, ir: 0, out: [], halt: false, steps: 0, err: null }; }
    function step(m) {
      if (m.halt) return null;
      if (m.pc >= NM) { m.halt = true; m.err = 'PC 跑出記憶體了'; return null; }
      const at = m.pc; m.ir = m.mem[m.pc]; m.pc++; m.steps++;
      const o = Math.floor(m.ir / 100), a = m.ir % 100; let use = null;
      if (m.ir === 902) m.out.push(m.acc);
      else if (m.ir === 0) m.halt = true;
      else if (o === 1) { m.acc += m.mem[a]; use = a; } else if (o === 2) { m.acc -= m.mem[a]; use = a; }
      else if (o === 3) { m.mem[a] = m.acc; use = a; } else if (o === 5) { m.acc = m.mem[a]; use = a; }
      else if (o === 6) m.pc = a; else if (o === 7) { if (m.acc === 0) m.pc = a; } else if (o === 8) { if (m.acc >= 0) m.pc = a; }
      else { m.halt = true; m.err = `第 ${at} 格的 ${m.ir} 不是合法指令（是不是跑進資料區了？）`; }
      return { at, use };
    }
    function runTest(mem, t) { const m = machine(mem); m.mem[18] = t[0]; m.mem[19] = t[1]; while (!m.halt && m.steps < 3000) step(m); if (m.steps >= 3000) m.err = '跑了 3000 步還沒停，可能是無窮迴圈'; return m; }
    function drawCell(i, hl) {
      const { c, tex } = cells[i], x = c.getContext('2d'), v = S.m ? S.m.mem[i] : 0;
      x.fillStyle = hl === 'pc' ? '#ffe1d3' : hl === 'use' ? '#dfe6ff' : i >= 18 ? '#fff6dd' : '#ffffff'; x.fillRect(0, 0, 256, 192);
      x.fillStyle = '#8a9097'; x.font = '500 34px "IBM Plex Mono",monospace'; x.textAlign = 'left'; x.fillText(String(i).padStart(2, '0'), 14, 42);
      x.fillStyle = '#16181b'; x.font = '700 64px "IBM Plex Mono",monospace'; x.textAlign = 'center'; x.fillText(String(v).padStart(3, '0'), 128, 118);
      x.fillStyle = '#2346d8'; x.font = '500 30px "IBM Plex Mono",monospace'; x.fillText(dis(v), 128, 168);
      tex.needsUpdate = true;
    }
    function drawCPU(phase) {
      const x = cpuC.getContext('2d'), m = S.m; x.fillStyle = '#1b2b78'; x.fillRect(0, 0, 512, 256);
      x.fillStyle = '#fff'; x.font = '600 34px "IBM Plex Mono",monospace';
      x.fillText(`PC  ${m ? m.pc : 0}`, 24, 56); x.fillText(`ACC ${m ? m.acc : 0}`, 24, 110); x.fillText(`IR  ${m ? String(m.ir).padStart(3, '0') : '000'}`, 24, 164);
      x.fillStyle = '#ffb38f'; x.fillText(phase || '', 24, 222); x.fillStyle = '#9fb3ff'; x.fillText(m && m.ir ? dis(m.ir) : '', 300, 164);
      cpuTex.needsUpdate = true;
    }
    function refreshAll(hl = {}) { for (let i = 0; i < NM; i++) drawCell(i, hl.pc === i ? 'pc' : hl.use === i ? 'use' : null); drawCPU(hl.phase); setT('vPC', S.m.pc); setT('vACC', S.m.acc); setT('vIR', String(S.m.ir).padStart(3, '0')); setT('vOUT', S.m.out.join(', ') || '—'); }
    function setup() {
      const L = LV[li];
      S = { m: machine(new Array(NM).fill(0)), anim: null, fails: 0 };
      side.innerHTML = `<div class="st">第 5 章 · ${li + 1}/${LV.length}</div><h2>${L.t}</h2>
        <div class="task">${L.d}<br><small>會用 ${L.tests.length} 組不同的資料測試你的程式。</small></div>
        <textarea id="vSrc" spellcheck="false" aria-label="組合語言程式">${L.code}</textarea>
        <div class="seg" style="margin-top:8px"><button id="vLoad">組譯並載入</button><button id="vStep">單步</button><button id="vRun">連續執行</button></div>
        ${sl('vSp', '動畫速度', 1, 12, 1, 4)}
        <div class="regs">${readouts([['vPC', 'PC'], ['vACC', 'ACC'], ['vIR', 'IR']]).replace('class="ro"', 'class="ro" style="grid-template-columns:repeat(3,minmax(0,1fr));grid-column:1/-1"')}</div>
        ${readouts([['vOUT', '輸出']]).replace('class="ro"', 'class="ro" style="grid-template-columns:1fr"')}
        <button class="go" id="vTest">提交：用所有測資檢查</button>
        <div class="why">看 3D 畫面，每一條指令都要先從記憶體搬到 CPU，執行時常常還要再跑一趟去讀寫資料。指令和資料走同一條匯流排，這就是「馮紐曼瓶頸」，現在的 CPU 用快取和管線化來減輕它。</div>`;
      bindSl('vSp', v => v + ' 步/秒', v => S.sp = v);
      const load = () => { try { const mem = assemble($('#vSrc').value); S.m = machine(mem); const t = L.tests[0]; S.m.mem[18] = t[0]; S.m.mem[19] = t[1]; S.anim = null; refreshAll({ pc: 0 }); toast(`已載入，測資：18 號 = ${t[0]}、19 號 = ${t[1]}`); return true; } catch (e) { toast('組譯錯誤：' + e.message, 3600); beep(200, .2, 'square'); return false; } };
      $('#vLoad').onclick = load;
      $('#vStep').onclick = () => { if (!S.loaded) S.loaded = load(); if (S.loaded) { S.running = false; doStep(); } };
      $('#vRun').onclick = () => { if (!S.loaded) S.loaded = load(); if (S.loaded) { S.running = !S.running; $('#vRun').textContent = S.running ? '暫停' : '連續執行'; } };
      $('#vSrc').addEventListener('input', () => { S.loaded = false; S.running = false; $('#vRun').textContent = '連續執行'; });
      $('#vTest').onclick = () => {
        let mem; try { mem = assemble($('#vSrc').value); } catch (e) { toast('組譯錯誤：' + e.message, 3600); return; }
        for (const t of L.tests) {
          const m = runTest(mem, t), want = L.f(t[0], t[1]);
          if (m.err || m.out.join() !== want.join()) { S.fails++; beep(200, .25, 'square'); toast(`測資 (${t[0]}, ${t[1]})：${m.err || `輸出 ${m.out.join(', ') || '（無）'}，應該是 ${want.join(', ')}`}`, 4200); return; }
        }
        beep(1200, .15); toast('測資全部通過'); res.push({ sc: Math.max(0.35, 1 - S.fails * 0.15), src: $('#vSrc').value }); Journey.advance($('#vTest'), () => ++li < LV.length ? setup() : end(), 1100);
      };
      S.loaded = false; refreshAll({});
    }
    function doStep() {
      if (S.m.halt) { toast(S.m.err || '程式已停止（HLT）'); S.running = false; $('#vRun').textContent = '連續執行'; return; }
      const pc = S.m.pc; const r = step(S.m);
      S.anim = { t: 0, from: cells[pc], use: r && r.use != null ? cells[r.use] : null };
      refreshAll({ pc, use: r ? r.use : null, phase: r && r.use != null ? '擷取 → 執行（讀寫記憶體）' : '擷取 → 執行' });
      beep(500 + (S.m.acc % 20) * 30, .03, 'square', .02);
    }
    setup();
    let acc = 0;
    const cpuPos = new THREE.Vector3(0, 0.4, 1.4);
    this.update = (dt) => {
      if (S.running) { acc += dt * (S.sp || 4); if (acc >= 1) { acc = 0; doStep(); } }
      if (S.anim) {
        S.anim.t += dt * Math.max(2, (S.sp || 4) * 1.6);
        const a = S.anim, k = a.t;
        const P = c => new THREE.Vector3(c.x, 0.4, c.z);
        if (k < 1) pkt.position.lerpVectors(P(a.from), cpuPos, k);
        else if (a.use && k < 2) pkt.position.lerpVectors(cpuPos, P(a.use), k - 1);
        else { pkt.position.y = -9; S.anim = null; }
      }
    };
    const end = () => finish(res.reduce((a, b) => a + b.sc, 0) / res.length, LV.map((l, i) => [l.t, res[i].sc]),
      `<p>你寫的乘法程式，在記憶體裡就是一串三位數，跟它要處理的資料看起來沒有差別。因為程式也是資料，才會有編譯器（用程式產生程式）、作業系統（把程式載進記憶體再執行），也才會有電腦病毒。</p>
      <p>從 1948 年的曼徹斯特寶寶到你手上的手機，CPU 做的事一直是擷取、解碼、執行，差在速度。Baby 每秒執行不到一千條指令，現在的處理器每秒超過千億條。</p>
      <p>這些指令最後都是靠開關在切 0 和 1。下一章看看那些開關怎麼從真空管，變成今天晶片裡上百億顆的電晶體。</p>`,
      [['1949', 'EDSAC', '劍橋大學的 Maurice Wilkes 造出 EDSAC，這是第一台提供日常計算服務的儲存程式電腦，還發展出子程式庫的概念。'],
       ['1971', '一顆晶片上的 CPU', 'Intel 4004 把整個 CPU 放進一顆晶片：4 位元、2,300 顆電晶體、時脈 740 kHz。']]);
  },
});
