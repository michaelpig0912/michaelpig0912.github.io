// 半導體這一路上的人：每站一段小場景
STORY.unit = '站';
const _cl = (v, a, b) => Math.max(a, Math.min(b, v));

// ── 第 1 站：Czochralski 沾錯鍋 ─────────────────────────
story({
  id: 'czochralski', st: 0, when: '1916．柏林', name: 'Jan Czochralski', zh: '柴可拉斯基', life: '1885–1953', role: '波蘭金屬學家',
  hook: '筆沾進了熔化的錫，拉出一條單晶',
  card: [
    '他在柏林 AEG 研究金屬結晶有多快。據他自己的說法，那天寫筆記寫到一半，筆沒沾進墨水瓶，而是沾進了旁邊正在冷卻的錫鍋。拿起來時，筆尖拖出一條細細的錫絲，後來證實整條是一顆單晶。',
    '他把這個意外改成量結晶速度的方法，1918 年發表。三十多年後，Bell Labs 的 Gordon Teal 拿它來長鍺單晶。今天每一根矽晶棒，還是用這個方法一邊轉一邊拉出來的。',
    '1928 年他回波蘭教書。二戰後他被指控和德國人合作，1945 年 12 月華沙理工大學在沒有證據、也沒讓他答辯的情況下把他除名，1953 年過世。2011 年有人在檔案館找到文件，證明他戰時其實在幫波蘭地下軍的情報單位做事，同年 6 月華沙理工才正式替他恢復名譽。',
  ],
  also: '1958–1959 年，奇異公司（GE）的 William Dash 發現先拉一段細頸，差排就會從側面跑掉，也就是你在第一站做的「縮頸」。',
  play(V) {
    const TS = 262, POT = 300, PW = 150;
    const S = { ph: 0, px: 520, py: 120, drag: 0, ox: 0, oy: 0, segs: [], ly: 0, lt: 0, v: 0, fall: null, zoom: 0 };
    V.say('1916 年，柏林 AEG 的實驗室。Czochralski 在量金屬結晶的速度，邊做邊寫筆記。右邊是墨水瓶，左邊是一小鍋剛熔化、正在冷卻的錫。<span class="hint">他想事情想得出神，筆伸錯了地方。把筆拖進錫鍋裡沾一下。</span>');
    V.down = (x, y) => { if (S.ph < 2 && Math.hypot(x - S.px, y - S.py) < 80) { S.drag = 1; S.ox = S.px - x; S.oy = S.py - y; S.ly = S.py; S.lt = performance.now(); } };
    V.up = () => { S.drag = 0; };
    V.move = (x, y) => {
      if (!S.drag || S.ph >= 2) return;
      const nx = x + S.ox, ny = Math.min(y + S.oy, TS + 10), now = performance.now(), dt = Math.max(10, now - S.lt) / 1000;
      if (S.ph === 0) {
        S.px = _cl(nx, 20, 620); S.py = _cl(ny, 20, TS + 10);
        if (Math.abs(S.px - POT) < PW / 2 - 14 && S.py > TS - 3) {
          S.ph = 1; S.segs = []; S.py = TS; S.ly = TS; S.lt = now; S.v = 0; beep(320, .08);
          V.say('筆尖碰到錫了。鍋裡的錫正好在凝固點附近，碰到冷的筆尖就開始結晶。<span class="hint">按住筆，慢慢往上拉。拉太快錫絲會斷。</span>');
        }
        return;
      }
      S.px += (_cl(nx, POT - 40, POT + 40) - S.px) * 0.2;
      const up = S.ly - ny;
      S.v = S.v * 0.5 + (up / dt) * 0.5; S.ly = ny; S.lt = now;
      if (ny < S.py) {
        if (S.v > 230) {
          S.fall = { y: S.py, segs: S.segs.slice(), vy: 0, x: S.px }; S.segs = []; S.ph = 0; S.drag = 0; S.py -= 6;
          beep(160, .15, 'sawtooth');
          V.say('拉太快，錫絲斷了。晶體長得沒有你拉得快，接不上就斷。<span class="hint">把筆再放回錫裡，這次慢一點。</span>');
          return;
        }
        const w = _cl(8 - S.v / 32, 2, 8);
        while (S.py > ny) { S.segs.push(w); S.py -= 2; }
        if (TS - S.py > 170) {
          S.ph = 2; S.drag = 0; beep(660, .1, 'triangle');
          V.say('拉出了一條十幾公分長的錫絲。粗細不太一樣：拉得快的地方比較細。<span class="hint">放大看看裡面的原子。</span>');
          V.btns([['放大看看', () => {
            S.zoom = 0.001;
            V.say('左邊是這條錫絲，原子全朝同一個方向排，整條是一顆晶體。右邊是一般冷卻凝固的錫塊，由很多方向不同的小晶粒拼成。<span class="hint">晶粒之間的交界會擋住電子。做電晶體一定要用單晶，這就是為什麼。</span>');
            V.btns([['看看他是誰', () => V.done(), { on: 1 }]]);
          }, { on: 1 }]]);
        }
      }
    };
    V.draw = (c, dt) => {
      S.v *= Math.pow(0.02, dt);
      V.rect(0, 0, 640, 360, '#241c16');
      V.rect(0, 300, 640, 60, '#3a2b20');
      // 筆記本
      c.save(); c.translate(500, 240); c.rotate(-0.06); V.rect(-70, -40, 150, 100, '#efe6cf');
      for (let i = 0; i < 6; i++) V.line([-60, -22 + i * 14, 70, -22 + i * 14], '#c9bb98', 1);
      V.txt('結晶速度  Sn', -58, -32, 11, '#4b3a26'); c.restore();
      // 墨水瓶
      V.rr(568, 140, 44, 46, 6, '#1b2430', '#4a5a6e', 1.5); V.rect(578, 128, 24, 14, '#2c3846'); V.txt('墨水', 590, 200, 12, '#b9ab90', 'center');
      // 錫鍋
      V.poly([POT - PW / 2, TS - 6, POT + PW / 2, TS - 6, POT + PW / 2 - 14, TS + 52, POT - PW / 2 + 14, TS + 52], '#55504a', '#77706a', 2);
      c.save(); const g = c.createLinearGradient(0, TS - 6, 0, TS + 6); g.addColorStop(0, '#e9edf0'); g.addColorStop(1, '#9aa2a8');
      c.beginPath(); c.ellipse(POT, TS, PW / 2 - 4, 8, 0, 0, Math.PI * 2); c.fillStyle = g; c.fill(); c.restore();
      V.txt('熔錫（約 232 °C）', POT, TS + 34, 12, '#d8d2c8', 'center');
      // 斷掉的錫絲往下掉
      if (S.fall) {
        S.fall.vy += 900 * dt; S.fall.y += S.fall.vy * dt;
        S.fall.segs.forEach((w, i) => V.rect(S.fall.x - w / 2, S.fall.y + i * 2, w, 2.2, '#c9ced2'));
        if (S.fall.y > TS) S.fall = null;
      }
      // 錫絲
      S.segs.forEach((w, i) => V.rect(S.px - w / 2, S.py + 8 + i * 2 - 8, w, 2.2, i % 9 ? '#cfd4d8' : '#b9bfc4'));
      if (S.ph === 1) { c.beginPath(); c.ellipse(S.px, TS - 1, 9, 3, 0, 0, Math.PI * 2); c.fillStyle = '#e9edf0'; c.fill(); }
      // 筆
      c.save(); c.translate(S.px, S.py); c.rotate(-0.5);
      V.poly([0, 0, -4, -16, 4, -16], '#c8a24a'); V.rr(-6, -110, 12, 96, 4, '#20262c', '#5b6670', 1); V.rect(-6, -60, 12, 5, '#c8a24a');
      c.restore();
      if (S.ph === 1) { V.txt(`拉速 ${S.v > 5 ? Math.round(S.v) : 0}`, 40, 30, 13, S.v > 180 ? '#ff8a65' : '#cfd8dc'); V.rect(40, 42, 160, 8, '#333'); V.rect(40, 42, _cl(S.v / 230, 0, 1) * 160, 8, S.v > 180 ? '#ff7043' : '#66bb6a'); V.txt('斷', 204, 46, 11, '#ff8a65'); }
      if (S.ph === 1 || S.ph === 2) V.txt(`長度 ${((TS - S.py) / 12).toFixed(1)} cm`, 40, 66, 13, '#cfd8dc');
      // 放大
      if (S.zoom) {
        S.zoom = Math.min(1, S.zoom + dt * 1.6); const k = S.zoom;
        c.globalAlpha = k; V.rect(0, 0, 640, 360, 'rgba(10,12,14,.82)');
        const lens = (cx, cy, single, lab) => {
          c.save(); c.beginPath(); c.arc(cx, cy, 120 * k, 0, Math.PI * 2); c.fillStyle = '#10161b'; c.fill(); c.clip();
          for (let gx = -8; gx <= 8; gx++) for (let gy = -8; gy <= 8; gy++) {
            let x = gx * 16, y = gy * 16, a = 0;
            if (!single) { const cell = (Math.floor((gx + 20) / 4) * 7 + Math.floor((gy + 20) / 3) * 13) % 5; a = (cell - 2) * 0.32; }
            const cs = Math.cos(a), sn = Math.sin(a);
            V.circ(cx + (x * cs - y * sn) + (single ? 0 : (gx % 4) * 1.5), cy + (x * sn + y * cs), 5.5, single ? '#9fc6d8' : '#c7b48a');
          }
          c.restore(); V.circ(cx, cy, 120 * k, null, '#e8e6e1', 2);
          V.txt(lab, cx, cy + 140, 15, '#f2efe8', 'center', true);
        };
        lens(170, 160, true, '錫絲：一顆單晶'); lens(470, 160, false, '一般錫塊：很多小晶粒');
        c.globalAlpha = 1;
      }
    };
  },
});

// ── 第 2 站：Teal 把電晶體丟進熱油 ───────────────────────
story({
  id: 'teal', st: 1, when: '1954．Dayton', name: 'Gordon Teal', zh: '', life: '1907–2003', role: '化學家，德州儀器研發主管',
  hook: '把電晶體丟進熱油，證明矽比鍺耐熱',
  card: [
    '1953 年 Teal 從 Bell Labs 跳槽到德州一家做地震探勘儀器起家的小公司，Texas Instruments。當時的電晶體都用鍺做，鍺容易純化，可是溫度一高就漏電，軍方的設備沒辦法用。',
    '1954 年 5 月，他在 Dayton 的研討會上聽前面幾位講者說，矽電晶體還要好幾年才做得出來。輪到他時，他從口袋拿出幾顆矽電晶體，說 TI 已經在生產了。接著他把唱機裡的鍺電晶體浸進熱油，音樂停了；換成矽電晶體，音樂照常播。TI 成了第一家賣矽電晶體的公司。',
  ],
  also: '矽後來能全面取代鍺，還靠它的氧化層。1955 年 Bell Labs 的 Carl Frosch 和 Lincoln Derick 做擴散實驗時，爐管裡意外帶進水氣，晶圓表面長出一層二氧化矽，他們發現這層氧化物能擋住雜質。鍺的氧化物會溶於水，做不到這件事。',
  play(V) {
    const BK = { x: 255, y: 190, w: 130, h: 120 };
    const P = [
      { x: 120, name: '鍺', hx: 200, hy: 260, tx: 200, ty: 260, rate: 1, ang: 0, inOil: 0, heat: 0, col: '#c9a14a' },
      { x: 520, name: '矽', hx: 440, hy: 260, tx: 440, ty: 260, rate: 1, ang: 0, inOil: 0, heat: 0, col: '#8fb3c9' },
    ];
    const S = { drag: null, ox: 0, oy: 0, mt: 0, k: 0, notes: [], ph: 0, siT: 0 };
    const mel = [392, 440, 494, 523, 494, 440, 392, 330, 349, 392, 440, 392];
    V.say('1954 年 5 月，Dayton 的電子學研討會。前面的講者說矽電晶體還很遙遠，輪到 Gordon Teal 上台，他從口袋裡掏出了幾顆矽電晶體。台上有兩台唱機，一台用鍺電晶體，一台用矽電晶體，中間是一杯熱油。<span class="hint">把兩顆電晶體拖進熱油裡，聽聽看哪一台還在唱。</span>');
    V.down = (x, y) => { for (const p of P) if (!p.inOil && Math.hypot(x - p.tx, y - p.ty) < 34) { S.drag = p; S.ox = p.tx - x; S.oy = p.ty - y; } };
    V.move = (x, y) => { if (S.drag) { S.drag.tx = _cl(x + S.ox, 20, 620); S.drag.ty = _cl(y + S.oy, 20, 340); } };
    V.up = () => {
      const p = S.drag; S.drag = null; if (!p) return;
      if (p.tx > BK.x && p.tx < BK.x + BK.w && p.ty > BK.y - 10 && p.ty < BK.y + BK.h) { p.inOil = 1; p.ty = BK.y + 60; p.tx = BK.x + (p === P[0] ? 40 : 90); beep(200, .1, 'triangle'); }
      else { p.tx = p.hx; p.ty = p.hy; }
    };
    V.draw = (c, dt) => {
      V.rect(0, 0, 640, 360, '#1f1d24'); V.rect(0, 318, 640, 42, '#2e2a33');
      for (const p of P) {
        if (p.inOil) p.heat += dt;
        if (p === P[0] && p.inOil) p.rate = Math.max(0, 1 - Math.max(0, p.heat - 0.5) / 1.4);
        p.ang += p.rate * dt * 3.2;
        // 唱機
        V.rr(p.x - 80, 60, 160, 110, 8, '#3b3340', '#5d5366', 2);
        V.circ(p.x - 10, 112, 44, '#111'); for (let r = 14; r < 44; r += 6) V.circ(p.x - 10, 112, r, null, '#262626', 1);
        V.circ(p.x - 10, 112, 13, p.col);
        V.line([p.x - 10, 112, p.x - 10 + Math.cos(p.ang) * 40, 112 + Math.sin(p.ang) * 40], 'rgba(255,255,255,.18)', 2);
        V.line([p.x + 55, 72, p.x + 48, 120, p.x + 20, 132], '#cfcfcf', 3);
        V.txt(p.name + '電晶體的唱機', p.x, 190, 14, '#e8e6e1', 'center', true);
        V.txt(p.rate > 0.05 ? '播放中' : '沒聲音了', p.x, 210, 13, p.rate > 0.05 ? '#9ccc65' : '#ff8a65', 'center');
        // 導線
        c.beginPath(); c.moveTo(p.x + (p === P[0] ? 60 : -60), 165); c.bezierCurveTo(p.x + (p === P[0] ? 100 : -100), 250, p.tx, p.ty + 40, p.tx, p.ty + 10); c.strokeStyle = '#7a7a7a'; c.lineWidth = 2; c.stroke();
      }
      // 熱油
      V.rect(BK.x, BK.y + 30, BK.w, BK.h - 30, 'rgba(214,150,40,.55)');
      for (let i = 0; i < 5; i++) { const bx = BK.x + 15 + ((i * 37 + V.t * 20) % (BK.w - 30)); V.circ(bx, BK.y + BK.h - ((V.t * 40 + i * 23) % 80), 3, 'rgba(255,220,150,.5)'); }
      V.line([BK.x, BK.y, BK.x, BK.y + BK.h, BK.x + BK.w, BK.y + BK.h, BK.x + BK.w, BK.y], '#d7e3ea', 3);
      V.txt('熱油', BK.x + BK.w / 2, BK.y + BK.h + 18, 13, '#f0c27a', 'center');
      for (let i = 0; i < 3; i++) { const sx = BK.x + 30 + i * 35; V.line([sx, BK.y - 4 - (V.t * 30 + i * 10) % 30, sx + 6, BK.y - 18 - (V.t * 30 + i * 10) % 30], 'rgba(255,255,255,.15)', 2); }
      // 電晶體
      for (const p of P) {
        V.line([p.tx - 6, p.ty + 8, p.tx - 6, p.ty + 22], '#bbb', 2); V.line([p.tx, p.ty + 8, p.tx, p.ty + 24], '#bbb', 2); V.line([p.tx + 6, p.ty + 8, p.tx + 6, p.ty + 22], '#bbb', 2);
        V.rr(p.tx - 11, p.ty - 12, 22, 22, 4, '#2b2b2b', p.col, 2); V.txt(p.name, p.tx, p.ty - 1, 12, p.col, 'center', true);
      }
      // 音符
      S.mt += dt;
      if (S.mt > 0.3) {
        S.mt = 0; S.k++;
        P.forEach((p, i) => { if (p.rate > 0.05) { beep(mel[S.k % mel.length] * (i ? 1.5 : 1) * (0.6 + 0.4 * p.rate), 0.11, 'triangle', 0.02 * p.rate + 0.005); S.notes.push({ x: p.x - 10 + (Math.random() - .5) * 40, y: 60, a: 1, col: p.col }); } });
      }
      S.notes = S.notes.filter(n => (n.y -= 30 * dt, n.a -= dt * 0.7) > 0);
      S.notes.forEach(n => { c.globalAlpha = n.a; V.txt('♪', n.x, n.y, 18, n.col, 'center'); }); c.globalAlpha = 1;
      // 劇情
      const ge = P[0], si = P[1];
      if (S.ph === 0 && ge.inOil && ge.rate < 0.05) { S.ph = 1; V.say('鍺電晶體一泡進熱油，漏電流暴增，那台唱機就停了。' + (si.inOil ? '' : '<span class="hint">再把矽電晶體也丟進去。</span>')); }
      if (si.inOil) S.siT += dt;
      if (S.ph === 1 && si.inOil && S.siT > 2.5) {
        S.ph = 2; V.say('矽電晶體在熱油裡照樣運作，音樂沒停。矽的能隙比鍺大，溫度升高時，被熱激發的電子少得多，所以比較耐熱。');
        V.btns([['看看他是誰', () => V.done(), { on: 1 }]]);
      }
      if (S.ph === 0 && si.inOil && !ge.inOil && S.siT > 2 && !S.told) { S.told = 1; V.say('矽的那台泡在熱油裡還在唱。<span class="hint">再把鍺的也丟進去比比看。</span>'); }
    };
  },
});

// ── 第 3 站：Lathrop 把顯微鏡倒過來 ─────────────────────
story({
  id: 'lathrop', st: 2, when: '1957．馬里蘭', name: 'Jay Lathrop', zh: '', life: '1927–2022', role: '物理學家，微影製程的發明人之一',
  hook: '把顯微鏡倒過來用，發明了光微影',
  card: [
    '1950 年代中，Jay Lathrop 和 James Nall 在美國陸軍的 Diamond Ordnance Fuze Laboratories 做砲彈引信用的電晶體。引信裡空間很小，需要又小又一致的電晶體，用手塗蠟當遮罩做不到。',
    'Lathrop 想到把顯微鏡的物鏡倒過來：本來是把小東西放大，倒過來就能把一張大圖案縮小，投影到塗了感光膠的半導體上，再把沒照到光的地方洗掉。1957 年他們把這個方法叫做 photolithography，用光來印刷。',
    '1959 年 Lathrop 去了德州儀器，在 Jack Kilby 手下工作，把這套方法帶進量產；Nall 則去了 Fairchild。今天的曝光機做的還是同一件事：把光罩上的圖案縮小 4 倍印到晶圓上。',
  ],
  also: 'Ernst Abbe 在 1873 年算出顯微鏡能分辨的極限，大約是波長除以 2NA，就是你在微影站碰到的那條限制。他後來把 Carl Zeiss 光學廠改成基金會擁有，1900 年就實行八小時工作制。現在 ASML 曝光機裡的鏡頭，仍然是 Zeiss 做的。',
  play(V) {
    const MY = 70, LY = 190, F = 30, U = LY - MY, VF = 1 / (1 / F - 1 / U), FY = LY + VF, M = VF / U;
    const S = { flip: 0, fa: 0, sy: 320, drag: 0, exp: 0, ph: 0 };
    const btns = () => {
      if (S.ph === 0) V.btns([['把物鏡倒過來裝', () => { S.ph = 1; S.flipT = 0; beep(500, .06); V.say('物鏡倒過來以後，光罩上的大圖案會被縮小投影到下面，而且上下顛倒。<span class="hint">上下拖動晶圓，找到圖案最清楚的位置。</span>'); btns(); }, { on: 1 }]]);
      else if (S.ph === 1) V.btns([['曝光', () => { S.ph = 2; S.exp = 0.001; beep(900, .2, 'sine'); }, { on: 1, dis: Math.abs(S.sy - FY) > 4 }]]);
      else V.btns([]);
    };
    V.say('1957 年，美國陸軍的引信實驗室。Lathrop 要在一小片半導體上做出很小的電晶體，手邊只有一台顯微鏡。顯微鏡的物鏡是用來把小東西放大的。<span class="hint">先把物鏡倒過來。</span>');
    btns();
    let lastOK = false;
    V.down = (x, y) => { if (S.ph === 1 && Math.abs(y - S.sy) < 30 && x > 150 && x < 330) S.drag = 1; };
    V.move = (x, y) => { if (S.drag) { S.sy = _cl(y, LY + 20, 340); const ok = Math.abs(S.sy - FY) <= 4; if (ok !== lastOK) { lastOK = ok; btns(); if (ok) beep(760, .05); } } };
    V.up = () => { S.drag = 0; };
    const T = (c, cx, cy, s) => { c.fillRect(cx - 40 * s, cy - 30 * s, 80 * s, 16 * s); c.fillRect(cx - 8 * s, cy - 14 * s, 16 * s, 50 * s); };
    V.draw = (c, dt) => {
      V.rect(0, 0, 640, 360, '#1b1f24');
      const cx = 240;
      if (S.ph >= 1) S.fa = Math.min(1, S.fa + dt * 2.5);
      // 燈
      V.circ(cx, 24, 10, '#fff6c8'); V.txt('光源', cx + 22, 24, 12, '#c9c3b0');
      // 光罩
      V.rect(cx - 70, MY - 24, 140, 44, '#cfd8dc'); c.fillStyle = '#1b1f24'; T(c, cx, MY - 3, 0.6);
      V.txt('光罩', cx - 80, MY - 8, 12, '#c9c3b0', 'right'); V.txt('（大圖案）', cx - 80, MY + 8, 12, '#c9c3b0', 'right');
      // 光線
      const blur = Math.abs(S.sy - FY);
      if (S.ph >= 1) {
        c.globalAlpha = 0.5;
        for (const sx of [-34, 34]) { const ix = cx - sx * M; const fr = (S.sy - LY) / VF; V.line([cx + sx, MY, cx + sx * 0.45, LY], '#ffe082', 1.5); V.line([cx + sx * 0.45, LY, cx + sx * 0.45 + (ix - cx - sx * 0.45) * fr, S.sy], '#ffe082', 1.5); }
        c.globalAlpha = 1;
      }
      // 物鏡
      c.save(); c.translate(cx, LY); c.rotate(Math.PI * S.fa);
      V.poly([-34, -26, 34, -26, 16, 22, -16, 22], '#7d868f', '#b0bac3', 2); V.rect(-16, 22, 32, 6, '#c4a23e'); V.rect(-38, -34, 76, 8, '#5b636b');
      c.restore();
      V.txt('顯微鏡物鏡', cx + 50, LY, 12, '#c9c3b0');
      // 晶圓台
      V.rect(cx - 90, S.sy, 180, 8, '#8e6fb0'); V.rect(cx - 90, S.sy + 8, 180, 10, '#555b63');
      V.txt(S.ph === 1 ? '⇕ 拖我' : '晶圓（塗了感光膠）', cx - 100, S.sy + 6, 12, '#d1c4e9', 'right');
      // 右側：晶圓上看到的圖案
      V.rr(400, 50, 210, 210, 8, '#2a2236', '#6a5a80', 2);
      V.txt('晶圓上的影像（放大顯示）', 505, 34, 13, '#e8e6e1', 'center', true);
      c.save(); c.beginPath(); c.rect(402, 52, 206, 206); c.clip();
      if (S.ph === 0) { V.txt('物鏡朝下會把影像放大', 505, 155, 13, '#9e9aa6', 'center'); }
      else {
        const b = blur * 0.55, s = 1.9 * (1 + (S.sy - FY) / 300);
        const n = b < 0.5 ? 1 : 12;
        c.fillStyle = S.exp ? `rgba(${Math.round(255 - 200 * Math.min(1, S.exp))},${Math.round(236 - 180 * Math.min(1, S.exp))},140,${n === 1 ? 1 : 0.14})` : `rgba(255,236,140,${n === 1 ? 1 : 0.14})`;
        for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; T(c, 505 + Math.cos(a) * b, 145 + Math.sin(a) * b, -s); }
      }
      c.restore();
      V.txt(S.ph === 0 ? '' : blur <= 4 ? '對焦了' : `離焦 ${Math.round(blur)}`, 505, 280, 13, blur <= 4 ? '#9ccc65' : '#ffb74d', 'center');
      if (S.ph === 1) V.txt(`縮小倍率 約 ${(1 / M).toFixed(1)} 倍`, 505, 300, 12, '#9e9aa6', 'center');
      if (S.exp) {
        S.exp += dt * 0.8;
        if (S.exp > 1.2 && S.ph === 2) {
          S.ph = 3;
          V.say('曝光完再顯影，照到光的感光膠被洗掉，剩下的就是縮小後的圖案，接著可以拿去蝕刻或鍍金屬。Lathrop 和 Nall 用這個方法做出的電晶體，尺寸只有手工做法的一小部分，而且每一顆都一樣。');
          V.btns([['看看他是誰', () => V.done(), { on: 1 }]]);
        }
      }
    };
  },
});

// ── 第 4 站：Bosch 製程，一刀一層膜 ───────────────────────
story({
  id: 'bosch', st: 3, when: '1990 年代初．斯圖加特', name: 'Franz Laermer & Andrea Urban', ini: 'LU', zh: '', life: '', role: 'Bosch 公司的研究員',
  hook: '蝕刻一下、鍍一層膜，輪流做，挖出又深又直的洞',
  card: [
    '1990 年代初，德國 Bosch 想用矽做微型感測器之類的微機電元件（MEMS），需要在矽上挖又深又直的溝。電漿裡的氟原子吃矽很快，但會往四面八方吃，挖深了，洞就變成一個碗。',
    'Franz Laermer 和 Andrea Urban 的辦法是輪流做兩件事：用 SF₆ 蝕刻幾秒，再用 C₄F₈ 鍍一層像鐵氟龍的保護膜。離子從正上方打下來，只把底部的膜打掉，側壁的膜留著。這樣一層一層往下，可以挖出幾百微米深的直井，側壁上會留下一圈圈小波紋。',
    '這個方法後來就叫 Bosch process。手機裡的麥克風、陀螺儀，還有把晶片疊起來用的矽穿孔（TSV），都靠它。',
  ],
  also: '1979 年，IBM 的 John Coburn 和 Harold Winters 做過一個實驗：只用氬離子轟擊，或只通 XeF₂ 氣體，矽都蝕刻得很慢；兩個一起上，速度快了好幾倍。離子只從上往下打，所以蝕刻也偏向往下走，這是反應式離子蝕刻能做出直壁的原因。',
  play(V) {
    const TOP = 80, L0 = 300, R0 = 340, DD = 15, GOAL = 225;
    let S;
    const reset = () => { S = { sc: [], prot: 0, D: 0, last: '', fx: [], fxc: '', fxT: 0, n: 0, ph: 0 }; };
    reset();
    const maxW = () => S.sc.reduce((m, s) => Math.max(m, s.w), 0);
    const act = k => {
      if (S.ph) return;
      S.fxT = 0.45; S.fxc = k;
      if (k === 'e') {
        for (let i = S.prot; i < S.sc.length; i++) S.sc[i].w += 6;
        S.sc.push({ d0: S.D, d1: S.D + DD, w: 6 }); S.D += DD; S.n++; beep(240, .08, 'sawtooth', 0.03);
        if (S.last === 'e') V.say('連續蝕刻兩次，中間沒鍍膜，上一段側壁又被往旁邊吃進去了。<span class="hint">每蝕刻一次就鍍一次膜。</span>');
        else V.say(`第 ${S.n} 刀。氟原子往下也往旁邊吃，挖出一個小碗。` + '<span class="hint">接著鍍保護膜。</span>');
      } else {
        S.prot = S.sc.length; beep(520, .06, 'sine', 0.03);
        V.say('C₄F₈ 在整個洞裡鍍上一層膜。下一次蝕刻時，離子從正上方打下來，只會打掉底部的膜。<span class="hint">再蝕刻。</span>');
      }
      S.last = k;
      if (S.D >= GOAL) {
        S.ph = 1; const w = maxW();
        V.say(w <= 8 ? `挖到底了，共 ${S.n} 刀。側壁幾乎是直的，只留下一圈圈小波紋，這就是 Bosch 製程的特徵。` : `挖到底了，但有幾段側壁被吃寬了（最寬多出 ${w} 格）。那是連續蝕刻、中間沒鍍膜的地方。可以重來一次，試試每刀都鍍膜。`);
        V.btns([['重來', () => { reset(); V.say('再挖一次。'); btns(); }], ['看看他們是誰', () => V.done(), { on: 1 }]]);
        return;
      }
      btns();
    };
    const btns = () => V.btns([['蝕刻（SF₆）', () => act('e'), { on: 1 }], ['鍍保護膜（C₄F₈）', () => act('p')]]);
    V.say('1990 年代初，Bosch 的研究室。要在矽上挖一口又深又直的井。電漿裡的氟會往四面八方吃矽，直接一路蝕刻下去，洞會變成碗。<span class="hint">用兩個按鈕輪流做，把洞挖到虛線。</span>');
    btns();
    V.draw = (c, dt) => {
      V.rect(0, 0, 640, 360, '#191c22');
      // 矽
      V.rect(120, TOP, 400, 360 - TOP, '#6f7c88');
      V.txt('矽', 140, 340, 14, '#d4dde4');
      // 洞
      const left = [], right = [];
      left.push(L0, TOP); right.push(R0, TOP);
      for (const s of S.sc) for (let t = 0; t <= 1.0001; t += 0.125) { const y = TOP + s.d0 + (s.d1 - s.d0) * t, b = s.w * Math.sin(Math.PI * t) + (s.w - 6) * 0.35; left.push(L0 - b, y); right.push(R0 + b, y); }
      const pts = left.slice();
      for (let i = right.length - 2; i >= 0; i -= 2) pts.push(right[i], right[i + 1]);
      if (S.sc.length) V.poly(pts, '#191c22');
      // 保護膜
      for (let i = 0; i < S.prot; i++) {
        const s = S.sc[i], L = [], R = [];
        for (let t = 0; t <= 1.0001; t += 0.125) { const y = TOP + s.d0 + (s.d1 - s.d0) * t, b = s.w * Math.sin(Math.PI * t) + (s.w - 6) * 0.35; L.push(L0 - b, y); R.push(R0 + b, y); }
        V.line(L, '#4dd0e1', 2); V.line(R, '#4dd0e1', 2);
      }
      // 光阻
      V.rect(120, TOP - 14, L0 - 120, 14, '#c0662b'); V.rect(R0, TOP - 14, 520 - R0, 14, '#c0662b');
      V.txt('光阻', 130, TOP - 26, 12, '#e8b58f');
      // 目標
      c.setLineDash([6, 5]); V.line([250, TOP + GOAL, 390, TOP + GOAL], '#ffd54f', 1.5); c.setLineDash([]);
      V.txt('目標深度', 396, TOP + GOAL, 12, '#ffd54f');
      // 電漿特效
      if (S.fxT > 0) {
        S.fxT -= dt;
        for (let i = 0; i < 26; i++) { const x = 240 + Math.random() * 160, y = 10 + Math.random() * (TOP + S.D - 10); V.circ(x, y, 2, S.fxc === 'e' ? '#b388ff' : '#4dd0e1'); }
        if (S.fxc === 'e') for (let i = 0; i < 6; i++) { const x = L0 + 4 + Math.random() * (R0 - L0 - 8); V.line([x, TOP - 40, x, TOP + S.D - 2], 'rgba(255,255,255,.35)', 1); }
      }
      V.txt(S.fxc === 'e' && S.fxT > 0 ? 'SF₆ 電漿：氟原子吃矽' : S.fxT > 0 ? 'C₄F₈ 電漿：到處鍍上一層膜' : '', 320, 30, 14, '#e8e6e1', 'center', true);
      V.txt(`深度 ${Math.round(S.D / GOAL * 100)}%`, 532, 100, 13, '#cfd8dc'); V.txt(`側壁最多被吃 ${maxW()}`, 532, 122, 13, maxW() > 8 ? '#ffb74d' : '#cfd8dc');
    };
  },
});

// ── 第 5 站：Ohl 用手電筒照裂痕 ─────────────────────────
story({
  id: 'ohl', st: 4, when: '1940．紐澤西', name: 'Russell Ohl', zh: '', life: '1898–1987', role: 'Bell Labs 工程師',
  hook: '用手電筒照一根有裂痕的矽棒，發現了 p–n 接面',
  card: [
    'Ohl 在 Bell Labs 研究用矽晶體當無線電和雷達的檢波器，需要很純的矽。1940 年 2 月，他拿到一根中間有裂痕的矽棒，發現只要光照到那道裂痕，接在兩端的電表就跳到大約半伏特。',
    'Ohl 和同事 Jack Scaff 後來查出原因：矽在熔煉冷卻時，雜質分到了兩邊。一邊多了會缺電子的雜質（像硼），另一邊多了會多出電子的雜質（像磷）。他們把照光時電位較高的一邊叫 p（positive），另一邊叫 n（negative）。這就是 p–n 接面，也是最早的矽太陽能電池。',
    '當年要靠雜質自己分開。現在是用離子佈植，把硼、磷、砷一顆顆打到想要的位置和深度，也就是你在第五站做的事。',
  ],
  also: '1954 年，William Shockley 申請了離子佈植的專利。他和 Bardeen、Brattain 因為發明電晶體拿到 1956 年的諾貝爾物理獎，同年在加州開了公司，卻因為管理方式讓八位員工集體出走。這八個人創辦了 Fairchild，後來又從那裡分出 Intel 等公司，矽谷就是這樣長出來的。',
  play(V) {
    const RY = 140, RH = 56, CR = 330;
    const S = { lx: 140, ly: 60, on: 0, v: 0, held: 0, ph: 0, pick: null };
    V.say('1940 年 2 月，Bell Labs 在紐澤西的實驗室。Ohl 拿到一根中間有裂痕的矽棒，兩端接著電表。<span class="hint">在畫面上移動手電筒，照照看矽棒的不同位置。</span>');
    V.move = (x, y) => { if (S.ph < 2) { S.lx = x; S.ly = y; S.on = 1; } };
    V.down = (x, y) => {
      if (S.ph !== 1) return;
      if (y > RY - 10 && y < RY + RH + 10 && x > 110 && x < 530) {
        const left = x < CR;
        if (left) { S.ph = 2; S.pick = 'L'; beep(880, .1, 'triangle'); V.say('對。紅線接左邊，指針往正的方向偏，代表照光時左邊帶正電。Ohl 把這一邊叫 p，另一邊叫 n。中間那條裂痕，其實就是兩種雜質交界的地方。'); V.btns([['看看他是誰', () => V.done(), { on: 1 }]]); }
        else { beep(200, .12, 'sawtooth'); V.say('再看一次：紅色的正極線接在哪一邊？指針往正的方向偏，代表那一邊的電位比較高。<span class="hint">點矽棒上帶正電的那一邊。</span>'); }
      }
    };
    V.draw = (c, dt) => {
      V.rect(0, 0, 640, 360, S.on ? '#0f1114' : '#15181c');
      // 矽棒
      const g = c.createLinearGradient(0, RY, 0, RY + RH); g.addColorStop(0, '#8e98a3'); g.addColorStop(0.5, '#5a636d'); g.addColorStop(1, '#3d444c');
      V.rr(110, RY, 420, RH, 26, g, '#9aa5b0', 1.5);
      V.line([CR - 4, RY + 2, CR + 3, RY + 14, CR - 2, RY + 28, CR + 4, RY + 42, CR, RY + RH - 2], '#1b1f23', 2);
      if (S.ph >= 2) { V.rr(112, RY + 2, CR - 114, RH - 4, 24, 'rgba(239,83,80,.25)'); V.rr(CR + 2, RY + 2, 526 - CR, RH - 4, 24, 'rgba(66,165,245,.25)'); V.txt('p', 220, RY + RH / 2, 28, '#ffcdd2', 'center', true); V.txt('n', 430, RY + RH / 2, 28, '#bbdefb', 'center', true); }
      // 導線與電表
      V.line([116, RY + RH / 2, 80, RY + RH / 2, 80, 300, 270, 300], '#e53935', 3);
      V.line([524, RY + RH / 2, 560, RY + RH / 2, 560, 300, 370, 300], '#212121', 4); V.line([524, RY + RH / 2, 560, RY + RH / 2, 560, 300, 370, 300], '#9e9e9e', 2);
      V.rr(260, 250, 120, 90, 8, '#e9e4d8', '#7d766a', 2);
      c.beginPath(); c.arc(320, 320, 50, Math.PI * 1.15, Math.PI * 1.85); c.strokeStyle = '#333'; c.lineWidth = 1.5; c.stroke();
      V.txt('0', 280, 288, 11, '#333', 'center'); V.txt('0.5 V', 356, 286, 11, '#333', 'center'); V.txt('+', 272, 260, 13, '#e53935', 'center', true);
      // 光照與電壓
      let hit = 0;
      if (S.on && S.ph < 2) {
        const R = 42;
        const rg = c.createRadialGradient(S.lx, S.ly, 4, S.lx, S.ly, R); rg.addColorStop(0, 'rgba(255,248,200,.75)'); rg.addColorStop(1, 'rgba(255,248,200,0)');
        V.circ(S.lx, S.ly, R, rg);
        if (S.ly > RY - R * .6 && S.ly < RY + RH + R * .6) hit = _cl(1 - Math.abs(S.lx - CR) / R, 0, 1);
        V.txt('🔦', S.lx + 30, S.ly - 30, 22, '#fff', 'center');
      }
      if (S.ph >= 2) hit = 0;
      S.v += ((hit * 0.5 + (Math.random() - .5) * 0.01) - S.v) * Math.min(1, dt * 6);
      const a = Math.PI * 1.2 + _cl(S.v / 0.55, 0, 1) * Math.PI * 0.6;
      V.line([320, 320, 320 + Math.cos(a) * 44, 320 + Math.sin(a) * 44], '#c62828', 2);
      V.txt(`${S.v.toFixed(2)} V`, 320, 332, 12, '#333', 'center');
      if (S.ph === 0) {
        if (S.v > 0.38) S.held += dt; else S.held = Math.max(0, S.held - dt);
        if (S.held > 0.9) {
          S.ph = 1; beep(660, .1, 'triangle');
          V.say('光照到裂痕，電表跳到快半伏特。照其他地方幾乎沒反應。矽棒自己變成了電池。<span class="hint">紅線是電表的正極。照光時，矽棒哪一邊帶正電？點那一邊。</span>');
        }
      }
    };
  },
});

// ── 第 6 站：大馬士革鑲嵌 → 銅製程 ───────────────────────
story({
  id: 'damascene', st: 5, when: '1997．紐約', name: 'IBM 銅製程團隊', ini: 'IBM', zh: '', life: '', role: '把晶片導線從鋁換成銅',
  hook: '借用古老的鑲嵌金工，把晶片導線換成銅',
  card: [
    '鑲嵌是一種很老的金工：先在鋼或銅上刻出花紋溝槽，把金銀線敲進去，再整面磨平，溝裡的金屬留下來就成了圖案。英文叫 damascene，名字來自敘利亞的大馬士革。',
    '1997 年 9 月，IBM 宣布把晶片裡的導線從鋁換成銅。銅導電比鋁好，卻很難用蝕刻做出細線，所以他們反過來做：先在絕緣層上挖溝，整片鍍滿銅，再把表面多出來的銅磨掉。做法跟鑲嵌一模一樣，所以也叫 damascene。',
    '能這樣做，是因為 IBM 從 1980 年代初就在研究化學機械研磨（CMP），Klaus Beyer 等人把研磨帶進了晶圓廠。研磨聽起來很髒，跟無塵室的想法正好相反，但它是唯一能把整片晶圓磨到奈米級平整的方法。',
  ],
  also: '研磨速率跟壓力乘上速度成正比，這條 Preston 方程式是 Frank W. Preston 在 1927 年研究玻璃研磨時提出的。他後來轉去研究鳥類和生態，1948 年發表的物種豐度分布論文，到今天還在生態學課本裡。',
  play(V) {
    const NX = 48, NY = 22, CS = 10, X0 = 80, Y0 = 60;
    const groove = new Uint8Array(NX * NY), ga = new Float32Array(NX * NY);
    const G = (x, y) => groove[y * NX + x] = 1;
    for (const r of [4, 11, 17]) for (let x = 5; x < 43; x++) G(x, r);
    for (const cx of [12, 24, 36]) for (let y = 4; y <= 17; y++) G(cx, y);
    for (let a = 0; a < 40; a++) { const t = a / 40 * Math.PI * 2; G(Math.round(24 + Math.cos(t) * 4), Math.round(11 + Math.sin(t) * 3.4)); }
    const S = { ph: 0, mx: -99, my: -99, px: 0, py: 0, fill: 0, over: 1, dish: 0 };
    const total = groove.reduce((a, b) => a + b, 0);
    V.say('先在鋼板上刻好溝槽，這是古老的大馬士革鑲嵌。<span class="hint">在鋼板上來回拖動，把金敲進溝裡。溝要全部填滿，外面多出來的沒關係。</span>');
    const stats = () => {
      let f = 0, ov = 0, gd = 0, n = 0;
      for (let i = 0; i < NX * NY; i++) { const g = groove[i]; if (g && ga[i] >= 0.98) f++; const o = ga[i] - g; if (o > 0.04) ov++; if (g) { gd += Math.min(1, ga[i]); n++; } }
      S.fill = f / total; S.over = ov; S.dish = 1 - gd / n;
    };
    V.move = (x, y, p) => {
      S.mx = x; S.my = y; if (!p) { S.px = x; S.py = y; return; }
      const dist = Math.hypot(x - S.px, y - S.py); S.px = x; S.py = y;
      const R = S.ph === 0 ? 26 : 30;
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
        const cx = X0 + i * CS + 5, cy = Y0 + j * CS + 5, d = Math.hypot(cx - x, cy - y); if (d > R) continue;
        const k = j * NX + i, w = 1 - d / R;
        if (S.ph === 0) ga[k] = Math.min(1.6, ga[k] + 0.09 * w * (1 + dist / 10));
        else if (S.ph === 1) {
          const rm = dist * 0.02 * w, o = ga[k] - groove[k];
          if (o > 0) ga[k] -= Math.min(o, rm) + Math.max(0, rm - o) * 0.06 * groove[k];
          else if (groove[k]) ga[k] = Math.max(0.72, ga[k] - rm * 0.06);
        }
      }
      stats();
      if (S.ph === 0 && S.fill > 0.995) {
        S.ph = 1; beep(660, .1, 'triangle');
        V.say('溝都填滿了，但整片表面也蓋滿了金。<span class="hint">換成研磨：來回拖動，把表面多出來的金磨掉，直到露出鋼板。</span>');
      } else if (S.ph === 1 && S.over < 6) {
        S.ph = 2; beep(880, .12, 'triangle');
        V.say(`磨平了，溝裡的金留下來成了圖案。溝裡的金被多磨掉 ${Math.round(S.dish * 100)}%：金比鋼軟，磨過頭就會凹下去，晶片上這叫碟形凹陷（dishing）。`);
        V.btns([['換成晶片來看', () => { S.ph = 3; V.say('晶片的導線也是這樣做的。在絕緣層上挖溝，整片鍍銅，再用 CMP 磨掉表面的銅。換掉的只有材料：鋼板換成二氧化矽，金換成銅。'); V.btns([['看看是誰做的', () => V.done(), { on: 1 }]]); }, { on: 1 }]]);
      }
    };
    V.draw = (c) => {
      V.rect(0, 0, 640, 360, '#1a1d21');
      const chip = S.ph === 3;
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
        const k = j * NX + i, g = groove[k], a = ga[k], o = a - g;
        let col;
        if (o > 0.04) { const l = _cl(o / 1.2, 0, 1); col = chip ? `rgb(${200 + l * 30 | 0},${110 + l * 30 | 0},${70 + l * 20 | 0})` : `rgb(${226 + l * 20 | 0},${180 + l * 30 | 0},${70 + l * 30 | 0})`; }
        else if (g) col = a > 0.92 ? (chip ? '#d0814f' : '#dcae3f') : a > 0.7 ? (chip ? '#a8653c' : '#b48a2e') : (chip ? '#3a2a24' : '#2b2f33');
        else col = chip ? '#c6ccd8' : ((i + j) % 2 ? '#737a82' : '#6d747c');
        V.rect(X0 + i * CS, Y0 + j * CS, CS, CS, col);
      }
      V.txt(chip ? '二氧化矽裡的銅導線（俯視）' : S.ph === 0 ? '鋼板與刻好的溝槽' : '研磨中', 320, 36, 15, '#e8e6e1', 'center', true);
      if (S.ph < 2 && S.mx > 0) V.circ(S.mx, S.my, S.ph === 0 ? 26 : 30, S.ph === 0 ? 'rgba(255,215,64,.15)' : 'rgba(200,220,255,.15)', S.ph === 0 ? '#ffd740' : '#b3c7ff', 1.5);
      V.txt(S.ph === 0 ? `溝槽填滿 ${Math.round(S.fill * 100)}%` : S.ph === 1 ? `表面還有金的格子：${S.over}` : '', 320, 300, 14, '#cfd8dc', 'center');
      // 剖面
      if (S.ph >= 2) {
        const y = 318; V.txt('剖面', 80, y + 14, 12, '#9e9e9e');
        V.rect(120, y, 400, 30, chip ? '#c6ccd8' : '#6d747c');
        for (const gx of [170, 250, 330, 410]) { V.rect(gx, y, 24, 20, chip ? '#d0814f' : '#dcae3f'); c.beginPath(); c.ellipse(gx + 12, y, 12, 3 + S.dish * 8, 0, 0, Math.PI); c.fillStyle = '#1a1d21'; c.fill(); }
      }
    };
  },
});

// ── 第 7 站：Moore 畫一條線 ─────────────────────────────
story({
  id: 'moore', st: 6, when: '1965．矽谷', name: 'Gordon Moore', zh: '摩爾', life: '1929–2023', role: '化學家，Intel 共同創辦人',
  hook: '用五個點畫了一條線，預測了半導體五十年',
  card: [
    '1965 年，《Electronics》雜誌請 Fairchild 的研發主管 Gordon Moore 預測未來十年的半導體。他手上只有幾個點：一顆晶片上的元件數，從 1959 年到 1965 年大約每年翻一倍。他直接把線延長到 1975 年，得出一顆晶片會有大約 65,000 個元件。',
    '那篇文章其實也在講成本。元件放太少，每個元件分攤的成本高；放太多，良率掉下來，成本又升高。中間有一個最便宜的點，而這個點每年都在往右移。',
    '1975 年他把預測改成每兩年翻一倍，Caltech 的 Carver Mead 把它叫做「摩爾定律」。1968 年 Moore 和 Robert Noyce 離開 Fairchild，創辦了 Intel。',
  ],
  also: '1959 年，Fairchild 的 Jean Hoerni 發明平面製程：用氧化層保護接面，所有東西都從晶圓正面一層層做上去。Robert Noyce 接著想到把鋁導線也蒸鍍在氧化層上，積體電路才能像印刷一樣大量生產。',
  play(V) {
    const GX = 90, GW = 420, GY = 40, GH = 260, Y0 = 1959, Y1 = 1975, LMAX = 17;
    const px = yr => GX + (yr - Y0) / (Y1 - Y0) * GW, py = l => GY + GH - l / LMAX * GH;
    const pts = [[1959, 0], [1962, 3], [1963, 4], [1964, 5], [1965, 6]];
    const S = { a: 2.2, b: 3.2, drag: null, ph: 0, okT: 0, N: 50 };
    const lv = yr => S.a + (S.b - S.a) * (yr - Y0) / 6;
    V.say('1965 年。雜誌請 Moore 預測十年後的晶片。他手上只有這幾個點：每顆晶片上的元件數（縱軸每一格是兩倍）。<span class="hint">拖動兩個圓點，讓直線穿過這些資料點，看看它在 1975 年落在哪裡。</span>');
    V.down = (x, y) => {
      if (S.ph === 2) return;
      if (Math.hypot(x - px(1959), y - py(S.a)) < 26) S.drag = 'a'; else if (Math.hypot(x - px(1965), y - py(S.b)) < 26) S.drag = 'b';
    };
    V.move = (x, y, p) => {
      if (S.ph === 2 && p) { S.N = Math.round(_cl(Math.pow(10, (x - 100) / 440 * 4), 1, 10000)); return; }
      if (!S.drag) return; const l = _cl((GY + GH - y) / GH * LMAX, 0, LMAX); S[S.drag] = l;
    };
    V.up = () => { S.drag = null; };
    V.draw = (c, dt) => {
      V.rect(0, 0, 640, 360, '#f4f1e8');
      if (S.ph < 2) {
        for (let l = 0; l <= LMAX; l++) V.line([GX, py(l), GX + GW, py(l)], l % 2 ? '#e2dccb' : '#d2cab4', 1);
        for (let yr = Y0; yr <= Y1; yr++) V.line([px(yr), GY, px(yr), GY + GH], '#e2dccb', 1);
        for (const l of [0, 4, 8, 12, 16]) V.txt(Math.pow(2, l).toLocaleString(), GX - 8, py(l), 11, '#6d6450', 'right');
        for (const yr of [1959, 1962, 1965, 1970, 1975]) V.txt(String(yr), px(yr), GY + GH + 14, 11, '#6d6450', 'center');
        V.txt('每顆晶片的元件數', GX, GY - 16, 12, '#6d6450');
        const l75 = lv(1975);
        V.line([px(1959), py(S.a), px(1975), py(l75)], '#c62828', 2);
        pts.forEach(([yr, l]) => V.circ(px(yr), py(l), 5, '#1a237e'));
        V.circ(px(1959), py(S.a), 9, 'rgba(198,40,40,.25)', '#c62828', 2); V.circ(px(1965), py(S.b), 9, 'rgba(198,40,40,.25)', '#c62828', 2);
        V.circ(px(1975), py(l75), 6, '#c62828');
        const n75 = Math.pow(2, l75);
        V.rr(522, 120, 110, 70, 6, '#fff', '#c9bfa5'); V.txt('1975 年', 577, 140, 13, '#6d6450', 'center'); V.txt(n75 >= 1e5 ? (n75 / 1e4).toFixed(0) + ' 萬' : Math.round(n75).toLocaleString(), 577, 168, 18, '#c62828', 'center', true);
        const err = pts.reduce((s, [yr, l]) => s + Math.abs(lv(yr) - l), 0) / pts.length;
        V.txt(`平均偏離 ${err.toFixed(2)} 格`, 577, 210, 12, err < 0.35 ? '#2e7d32' : '#6d6450', 'center');
        if (S.ph === 0) { if (err < 0.35 && !S.drag) S.okT += dt; else S.okT = 0; }
        if (S.ph === 0 && S.okT > 0.4) {
          S.ph = 1; beep(880, .1, 'triangle');
          V.say(`直線穿過了這些點：每年翻一倍。照這條線，1975 年一顆晶片會有大約 ${Math.round(Math.pow(2, lv(1975)) / 1000)} 千個元件。Moore 當年寫的就是 65,000。五個點延長十年，是很大膽的外插。`);
          V.btns([['他還畫了另一張圖', () => { S.ph = 2; V.say('同一篇文章裡還有這張圖：一顆晶片放幾個元件，平均每個元件最便宜？<span class="hint">在下面的軸上左右拖動，找到最低點。</span>'); V.btns([]); }, { on: 1 }]]);
        }
      } else {
        // 成本曲線
        const cost = n => (1 / n + 0.02) / Math.exp(-n / 600) * 100;
        const cx = n => 100 + Math.log10(n) / 4 * 440, cmax = cost(1), cy = v => 280 - Math.log10(v / cost(140)) / Math.log10(cmax / cost(140)) * 220;
        V.txt('每個元件的成本（相對）', 100, 30, 12, '#6d6450');
        const P = []; for (let e = 0; e <= 4.0001; e += 0.05) { const n = Math.pow(10, e); P.push(cx(n), _cl(cy(cost(n)), -50, 400)); }
        c.save(); c.beginPath(); c.rect(90, 44, 460, 256); c.clip(); V.line(P, '#1a237e', 2.5); c.restore();
        V.line([100, 300, 540, 300], '#6d6450', 1.5);
        for (const n of [1, 10, 100, 1000, 10000]) V.txt(n.toLocaleString(), cx(n), 316, 11, '#6d6450', 'center');
        V.txt('每顆晶片的元件數', 540, 336, 12, '#6d6450', 'right');
        const n = S.N, yv = _cl(cy(cost(n)), 40, 300);
        V.line([cx(n), 300, cx(n), yv], '#c62828', 1.5); V.circ(cx(n), yv, 7, '#c62828');
        V.circ(cx(n), 300, 9, '#fff', '#c62828', 2);
        const y = Math.exp(-n / 600);
        V.rr(470, 60, 160, 64, 6, '#fff', '#c9bfa5'); V.txt(`元件 ${n.toLocaleString()} 個`, 550, 78, 13, '#333', 'center'); V.txt(`良率約 ${Math.round(y * 100)}%`, 550, 104, 13, '#333', 'center');
        V.txt(n < 60 ? '太少：封裝和晶片本身的固定成本分攤不掉' : n > 400 ? '太多：良率掉太快，壞掉的晶片也要算錢' : '差不多在最便宜的區間', 320, 350, 13, '#c62828', 'center');
        if (!S.fin && n >= 100 && n <= 230) { S.fin = 1; beep(880, .1, 'triangle'); V.say('最便宜的點在中間：元件太少分攤不掉成本，太多則良率掉下來。製程越乾淨、缺陷越少，這個點就往右移，這就是你在第七站算良率的意義。'); V.btns([['看看他是誰', () => V.done(), { on: 1 }]]); }
      }
    };
  },
});

// ── 第 8 站：Kilby 的第一顆積體電路 ───────────────────────
story({
  id: 'kilby', st: 7, when: '1958．達拉斯', name: 'Jack Kilby', zh: '基爾比', life: '1923–2005', role: '德州儀器工程師',
  hook: '暑假沒人的實驗室裡，用金線接出第一顆積體電路',
  card: [
    '1958 年夏天，Kilby 剛進德州儀器，新人還沒有假可以放，同事都去度假了，只剩他一個人在實驗室。他想到：電阻、電容、電晶體其實都能用同一塊半導體做，不必各做各的再焊起來。',
    '9 月 12 日，他把一小片鍺上的電晶體和 RC 網路用細金線接起來，通電後示波器出現了正弦波。一週後他又做出一個放大器。這些元件之間的連線，還是靠技術員在顯微鏡下一條一條焊的金線。',
    '半年後，Fairchild 的 Robert Noyce 把導線直接做在晶片表面的氧化層上，積體電路才能大量生產。兩人後來都被當成積體電路的發明人。Kilby 在 2000 年得到諾貝爾物理獎，Noyce 已在 1990 年過世。',
    '晶片內部的金線後來不見了，可是晶片和外界之間還是得接線。打線接合到今天還在用；IBM 的覆晶和現在的 CoWoS，則是把金線換成錫球和中介層，也就是你在第八站做的事。',
  ],
  also: '1967 年，Kilby 和同事 Jerry Merryman、James Van Tassel 做出一台可以拿在手上的計算機原型，叫 Cal Tech，靠積體電路把整台機器縮到手掌大。',
  play(V) {
    const BX = 80, BY = 126, BW = 380, BH = 52;
    const P = {
      pw: [70, 52, '電源 +'], tc: [160, BY, '輸出'], tb: [102, BY, '輸入'],
      ri: [236, BY, 'RC 入口'], ro: [440, BY, 'RC 出口'], rg: [338, BY + BH, 'RC 接地'], gd: [338, 268, '地'],
    };
    const NEED = [['pw', 'tc'], ['tc', 'ri'], ['ro', 'tb'], ['rg', 'gd']];
    const key = (a, b) => [a, b].sort().join('-');
    const S = { w: [], drag: null, mx: 0, my: 0, ph: 0, amp: 0, t: 0, flat: 0, bad: 0 };
    V.say('1958 年 9 月，德州儀器的實驗室。玻璃片上黏著一小片鍺，左邊做了一顆電晶體，右邊一長條是電阻和電容（RC 網路）。元件都在同一塊鍺上，可是還沒接起來。<span class="hint">從一個金色焊點拖到另一個，拉一條金線。一共要四條。</span>');
    const hit = (x, y) => Object.keys(P).find(k => Math.hypot(x - P[k][0], y - P[k][1]) < 16);
    V.down = (x, y) => { if (S.ph) return; const k = hit(x, y); if (k) { S.drag = k; S.mx = x; S.my = y; } };
    V.move = (x, y) => { S.mx = x; S.my = y; };
    V.up = (x, y) => {
      if (!S.drag) return; const a = S.drag, b = hit(x, y); S.drag = null;
      if (!b || b === a) return;
      const kk = key(a, b);
      if (S.w.includes(kk)) return;
      if (NEED.some(n => key(...n) === kk)) {
        S.w.push(kk); beep(660 + S.w.length * 110, .08, 'triangle');
        if (S.w.length === NEED.length) { S.ph = 1; V.say('四條金線都焊上了。電晶體把訊號放大後送進 RC 網路，RC 網路讓訊號慢半拍，再送回電晶體的輸入。慢的量剛好時，訊號繞一圈回來就會自己越滾越大。<span class="hint">接上電源，看示波器。</span>'); V.btns([['接上電源', () => { S.ph = 2; beep(300, .15); }, { on: 1 }]]); }
        else V.say(`第 ${S.w.length} 條。技術員其實是在顯微鏡下用鑷子一條一條焊的，手一抖就要重來。<span class="hint">還差 ${NEED.length - S.w.length} 條。</span>`);
      } else {
        S.bad++; beep(160, .15, 'sawtooth');
        V.say(`${a === 'pw' || b === 'pw' ? '電源要先接到電晶體的輸出端，不是這裡。' : a === 'gd' || b === 'gd' ? '地線接 RC 網路的底部。' : '這兩點接起來，訊號會繞過該走的路。'}<span class="hint">想一下訊號怎麼走：電源 → 電晶體 → RC 網路 → 回到電晶體輸入。</span>`);
      }
    };
    const wire = (a, b, flat, col, lw) => {
      const [x1, y1] = P[a], [x2, y2] = P[b];
      if (flat) { V.line([x1, y1, x1, Math.min(y1, y2) - 6, x2, Math.min(y1, y2) - 6, x2, y2], col, lw); return; }
      const c = V.c; c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2, Math.min(y1, y2) - 40 - Math.abs(x1 - x2) * 0.15, x2, y2); c.strokeStyle = col; c.lineWidth = lw; c.stroke();
    };
    V.draw = (c, dt) => {
      S.t += dt;
      V.rect(0, 0, 640, 360, '#e9e6de');
      // 玻璃片與鍺片
      V.rr(56, 96, 430, 116, 6, 'rgba(200,225,235,.6)', '#9fb8c2');
      V.rr(BX, BY, BW, BH, 3, S.flat ? '#6e6680' : '#5d6168', '#3a3e44', 1.5);
      if (S.flat > 0) V.rr(BX, BY, BW, BH, 3, `rgba(120,90,200,${0.35 * S.flat})`);
      V.rr(96, BY + 8, 72, BH - 16, 3, '#787d85'); V.txt('電晶體', 132, BY + BH / 2, 12, '#f1f1f1', 'center', true);
      for (let x = 222; x < 450; x += 12) V.rect(x, BY + 10, 6, BH - 20, '#6e737b');
      V.txt('RC 網路（電阻＋接面電容）', 338, BY + BH / 2, 12, '#f1f1f1', 'center', true);
      V.txt(S.flat > 0.5 ? '矽' : '鍺', BX + BW - 14, BY + BH + 12, 12, '#555', 'center');
      // 外部接腳
      V.rr(P.pw[0] - 22, P.pw[1] - 30, 44, 18, 3, '#c62828'); V.txt('+', P.pw[0], P.pw[1] - 21, 14, '#fff', 'center', true);
      V.line([P.gd[0] - 22, P.gd[1] + 12, P.gd[0] + 22, P.gd[1] + 12], '#333', 2); V.line([P.gd[0] - 14, P.gd[1] + 18, P.gd[0] + 14, P.gd[1] + 18], '#333', 2); V.line([P.gd[0] - 6, P.gd[1] + 24, P.gd[0] + 6, P.gd[1] + 24], '#333', 2);
      // 導線
      S.w.forEach(k => { const [a, b] = k.split('-'); wire(a, b, S.flat > 0.5, S.flat > 0.5 ? '#c9ced4' : '#d4a72c', S.flat > 0.5 ? 3 : 1.6); });
      if (S.drag) { const [x, y] = P[S.drag]; V.line([x, y, S.mx, S.my], 'rgba(212,167,44,.7)', 1.5); }
      // 焊點
      Object.entries(P).forEach(([k, [x, y, n]]) => {
        const used = S.w.some(w => w.split('-').includes(k));
        V.circ(x, y, 7, used ? '#d4a72c' : '#f0c541', '#8a6a10', 1.5);
        if (!S.ph) V.txt(n, k === 'pw' ? x + 14 : x, k === 'gd' ? y + 40 : k === 'rg' ? y + 18 : k === 'pw' ? y + 0 : y - 16, 11, '#3d3a33', k === 'pw' ? 'left' : 'center');
      });
      // 示波器
      V.rr(500, 40, 128, 108, 6, '#2b2f33', '#111', 2); V.rr(508, 48, 112, 82, 3, '#0d2a1c');
      for (let i = 1; i < 4; i++) V.line([508 + i * 28, 48, 508 + i * 28, 130], 'rgba(80,200,120,.15)', 1);
      V.line([508, 89, 620, 89], 'rgba(80,200,120,.25)', 1);
      if (S.ph >= 2) S.amp = Math.min(1, S.amp + dt * 0.5);
      const pts = []; for (let i = 0; i <= 56; i++) { const x = 508 + i * 2; pts.push(x, 89 - Math.sin(i * 0.34 - S.t * 6) * 32 * S.amp * (0.2 + 0.8 * S.amp) + (Math.random() - 0.5) * 1.5); }
      V.line(pts, '#6dff9e', 1.6);
      V.txt('示波器', 564, 140, 11, '#ddd', 'center');
      if (S.ph === 2 && S.amp >= 1) {
        S.ph = 3; beep(880, .12, 'triangle');
        V.say('示波器上出現了正弦波。旁邊的人都湊過來看。電晶體、電阻、電容，全都做在同一塊鍺上，這是第一顆能動的積體電路。<span class="hint">不過金線還是一條一條手焊的。看看半年後 Noyce 怎麼處理。</span>');
        V.btns([['半年後，Noyce 的做法', () => { S.ph = 4; V.btns([]); }, { on: 1 }]]);
      }
      if (S.ph === 4) {
        S.flat = Math.min(1, S.flat + dt * 0.7);
        if (S.flat >= 1) {
          S.ph = 5; beep(990, .1, 'triangle');
          V.say('1959 年，Noyce 用 Hoerni 的平面製程：先在矽表面長一層氧化層（紫色那層），在要接線的地方開洞，再把鋁蒸鍍上去、蝕刻成導線。所有連線一次做完，不必再一條一條焊。今天晶片裡十幾層的金屬導線，就是從這裡來的。');
          V.btns([['看看他是誰', () => V.done(), { on: 1 }]]);
        }
      }
    };
  },
});
