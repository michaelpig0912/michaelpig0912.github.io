// 計算史上的人：每章一段小場景
STORY.unit = '章';
const _cl = (v, a, b) => Math.max(a, Math.min(b, v));

// ── 第 1 章：算盤對電動計算機 ───────────────────────────
story({
  id: 'matsuzaki', st: 0, when: '1946．東京', name: '松崎喜義', zh: 'Kiyoshi Matsuzaki', life: '', role: '日本遞信省職員，算盤高手',
  hook: '用算盤跟美軍的電動計算機比賽，贏了四項',
  card: [
    '二戰剛結束，駐日美軍的《星條旗報》辦了一場比賽，想看看機器能把算盤甩開多遠。美軍派出二等兵 Thomas Nathan Wood，據說是駐日美軍裡最會用電動計算機的人；日本這邊是遞信省的松崎喜義。',
    '比加法、減法、乘法、除法和綜合題五項，算盤贏了四項，只輸了乘法。隔天《星條旗報》寫：機器時代昨天往後退了一步。',
    '算盤快，是因為熟練的人不用在腦子裡想數字，手指直接在珠子上做進位。你在第一章撥的就是這件事。',
  ],
  also: '明朝的程大位在 1592 年寫了《算法統宗》，把珠算的口訣和方法整理成書，後來傳到日本和朝鮮，是算盤普及最重要的一本書。',
  play(V) {
    const EV = [['加法', 'A'], ['減法', 'A'], ['乘法', 'W'], ['除法', 'A'], ['綜合題', 'A']];
    const S = { r: 0, run: 0, pa: 0, pw: 0, guess: '', res: [], ok: 0, t: 0, sa: 1, sw: 1 };
    const ask = () => V.btns([['我猜算盤贏', () => go('A'), { on: 1 }], ['我猜計算機贏', () => go('W')]]);
    const go = g => {
      S.guess = g; S.run = 1; S.pa = S.pw = 0; S.t = 0; V.btns([]);
      const win = EV[S.r][1];
      S.sa = win === 'A' ? 0.42 + Math.random() * 0.05 : 0.3; S.sw = win === 'W' ? 0.44 : 0.3 + Math.random() * 0.06;
      V.say(`第 ${S.r + 1} 項：${EV[S.r][0]}。開始！`);
    };
    V.say('1946 年 11 月 12 日，東京。駐日美軍的《星條旗報》辦了一場比賽：遞信省的松崎喜義打算盤，美軍二等兵 Thomas Wood 用電動計算機。總共比五項。<span class="hint">每一項開始前，先猜誰會贏。</span>');
    ask();
    V.draw = (c, dt) => {
      V.rect(0, 0, 640, 360, '#2a2622'); V.rect(0, 250, 640, 110, '#4a3a2c');
      // 松崎與算盤
      V.txt('松崎喜義', 160, 40, 16, '#f2e6d0', 'center', true); V.txt('算盤', 160, 62, 13, '#c9b99a', 'center');
      V.rr(60, 150, 200, 90, 6, '#6b3f22', '#3b2212', 4); V.rect(64, 174, 192, 3, '#3b2212');
      for (let k = 0; k < 13; k++) {
        const x = 74 + k * 14.5; V.line([x, 154, x, 236], '#3b2212', 1.5);
        const up = S.run && Math.sin(V.t * 22 + k * 1.7) > 0.3;
        V.rr(x - 6, up ? 158 : 164, 12, 8, 4, '#d9b27c');
        for (let j = 0; j < 4; j++) { const dn = S.run && Math.sin(V.t * 19 + k * 2.3 + j) > 0.6 && j === 0; V.rr(x - 6, (dn ? 180 : 190) + j * 11, 12, 8, 4, '#d9b27c'); }
      }
      // Wood 與計算機
      V.txt('Thomas Wood', 480, 40, 16, '#f2e6d0', 'center', true); V.txt('電動計算機', 480, 62, 13, '#c9b99a', 'center');
      V.rr(390, 140, 180, 100, 8, '#5d6a70', '#2f3a40', 3); V.rect(400, 148, 160, 16, '#1d2428');
      V.txt(S.run ? String(Math.floor(V.t * 7919) % 1000000).padStart(6, '0') : '000000', 480, 156, 12, '#9ccc65', 'center');
      for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const pr = S.run && ((Math.floor(V.t * 9) + i * 3 + j) % 7 === 0); V.rr(404 + i * 31, 172 + j * 16 + (pr ? 2 : 0), 24, 12, 3, pr ? '#e0e0e0' : '#cfd8dc'); }
      // 進度
      if (S.run) {
        S.t += dt; S.pa = Math.min(1, S.pa + dt * S.sa * (0.8 + 0.4 * Math.random())); S.pw = Math.min(1, S.pw + dt * S.sw * (0.8 + 0.4 * Math.random()));
        if (S.pa >= 1 || S.pw >= 1) {
          S.run = 0; const w = EV[S.r][1]; if (w === 'A') S.pa = 1; else S.pw = 1;
          const right = S.guess === w; if (right) S.ok++; S.res.push(w); beep(right ? 880 : 300, .12, 'triangle');
          S.r++;
          const who = w === 'A' ? '算盤' : '計算機';
          if (S.r < EV.length) { V.say(`${EV[S.r - 1][0]}：${who}贏。${right ? '你猜對了。' : '你猜錯了。'}<span class="hint">下一項是${EV[S.r][0]}，你猜誰贏？</span>`); ask(); }
          else {
            V.say(`比完了，算盤 4 比 1，只輸了乘法。你猜對 ${S.ok} 項。乘法題的位數一多，打算盤要一位一位乘再加；電動計算機按好數字，機器會自己連加和移位，所以這一項機器贏。`);
            V.btns([['看看他是誰', () => V.done(), { on: 1 }]]);
          }
        }
      }
      V.rect(60, 270, 200, 12, '#2a2622'); V.rect(60, 270, 200 * S.pa, 12, '#ffb74d');
      V.rect(380, 270, 200, 12, '#2a2622'); V.rect(380, 270, 200 * S.pw, 12, '#4fc3f7');
      // 計分板
      EV.forEach(([n], i) => {
        const x = 170 + i * 62, r = S.res[i];
        V.rr(x, 300, 56, 44, 5, r ? (r === 'A' ? '#8d5524' : '#2f5f75') : '#3a322b', '#6b5a48');
        V.txt(n, x + 28, 314, 12, '#f2e6d0', 'center'); V.txt(r ? (r === 'A' ? '算盤' : '計算機') : (i === S.r ? '…' : ''), x + 28, 332, 12, '#fff', 'center', true);
      });
    };
  },
});

// ── 第 2 章：Babbage 校對數表 ───────────────────────────
story({
  id: 'babbage', st: 1, when: '1821．倫敦', name: 'Charles Babbage', zh: '巴貝奇', life: '1791–1871', role: '數學家，差分機的設計者',
  hook: '校對數表校到受不了，決定造一台機器來算',
  card: [
    '1821 年，Babbage 和天文學家朋友 John Herschel 一起校對天文學會要用的數表。兩個人各算一份，再逐行比對，錯誤多到讓 Babbage 說：真希望這些計算是用蒸汽機算的。',
    '他注意到數表多半是多項式，而多項式算到某一階差分就變成常數，只要會加法就能一路往下算，這就是差分機。英國政府出了錢，但他和工匠 Joseph Clement 鬧翻，1833 年工程停擺，機器始終沒有完成。',
    '1991 年，倫敦科學博物館照他的設計圖做出二號差分機的計算部分，真的能動，算得也對。',
  ],
  also: 'Ada Lovelace 在 1843 年翻譯了一篇介紹 Babbage 分析機的文章，自己加上的註解比原文長了快三倍。註解 G 寫了一套讓機器算 Bernoulli 數的步驟。她還寫到，如果把音樂的規則交給機器，它也許能作出複雜的曲子。',
  play(V) {
    const f = n => n * n + n + 41;
    const shown = Array.from({ length: 15 }, (_, n) => f(n)); shown[7] = 79; shown[12] = 179;
    const bad = new Set([7, 12]);
    const S = { fixed: new Set(), miss: 0, flash: {}, ph: 0, pr: [], pt: 0, wheel: [41, 2, 2] };
    const X0 = 50, Y0 = 46, RH = 20;
    V.say('1821 年，Babbage 和 Herschel 在校對一張印好的數表。這張是 n² + n + 41 的值，抄寫和排版時混進了兩個錯。<span class="hint">右邊兩欄是相鄰兩列的差。二階差應該永遠是 2，找出哪兩列印錯，點那一列。</span>');
    V.down = (x, y) => {
      if (S.ph) return;
      const r = Math.floor((y - Y0 + RH / 2) / RH); if (r < 0 || r > 14 || x < X0 - 10 || x > 400) return;
      if (bad.has(r) && !S.fixed.has(r)) { S.fixed.add(r); shown[r] = f(r); beep(880, .08, 'triangle'); S.flash[r] = 1;
        if (S.fixed.size === 2) {
          S.ph = 1;
          V.say(`兩個錯都找到了${S.miss ? `（點錯 ${S.miss} 次）` : ''}。Babbage 就是在這種時候說：「真希望這些計算是用蒸汽機算的。」既然二階差是常數，只要反覆做加法就能算出整張表。<span class="hint">讓機器來印一張。</span>`);
          V.btns([['讓差分機印', () => { S.ph = 2; S.pr = []; S.wheel = [41, 2, 2]; S.pt = 0; V.btns([]); V.say('最右邊的輪子固定是 2。每轉一輪：第二排加上第三排，第一排加上第二排，然後把第一排印出來。'); }, { on: 1 }]]);
        } else V.say('找到一個。<span class="hint">還有一個。</span>');
      } else if (!S.fixed.has(r)) { S.miss++; S.flash[r] = -1; beep(200, .1, 'sawtooth'); }
    };
    V.draw = (c, dt) => {
      V.rect(0, 0, 640, 360, '#efe6cf');
      const cols = [['n', X0], ['n²+n+41', X0 + 90], ['一階差', X0 + 210], ['二階差', X0 + 310]];
      cols.forEach(([t, x]) => V.txt(t, x, 26, 13, '#5a4630', 'right', true));
      V.line([X0 - 30, 36, X0 + 330, 36], '#5a4630', 1);
      for (let r = 0; r < 15; r++) {
        const y = Y0 + r * RH;
        if (S.flash[r]) { V.rect(X0 - 34, y - RH / 2, 370, RH, S.flash[r] > 0 ? 'rgba(76,175,80,.25)' : 'rgba(229,57,53,.22)'); if (S.flash[r] < 0) { S.flash[r] += dt * 2; if (S.flash[r] >= 0) delete S.flash[r]; } }
        V.txt(String(r), X0, y, 14, '#3b2f20', 'right');
        V.txt(String(shown[r]), X0 + 90, y, 14, S.fixed.has(r) ? '#2e7d32' : '#3b2f20', 'right');
        if (r < 14) V.txt(String(shown[r + 1] - shown[r]), X0 + 210, y + RH / 2, 13, '#6d5a40', 'right');
        if (r < 13) { const d2 = shown[r + 2] - 2 * shown[r + 1] + shown[r]; V.txt(String(d2), X0 + 310, y + RH, 13, d2 === 2 ? '#6d5a40' : '#c62828', 'right', d2 !== 2); }
      }
      // 差分機
      const MX = 430;
      V.txt('差分機', MX + 95, 26, 14, '#3b2f20', 'center', true);
      S.wheel.forEach((v, i) => {
        const x = MX + 30 + i * 65;
        V.rr(x - 26, 44, 52, 130, 6, '#b08d57', '#6d5430', 2);
        const ang = S.ph === 2 ? V.t * (3 - i) : 0;
        for (let k = 0; k < 4; k++) { const yy = 62 + k * 30; V.circ(x, yy, 13, '#d9bf8c', '#6d5430', 1.5); V.line([x, yy, x + Math.cos(ang + k) * 11, yy + Math.sin(ang + k) * 11], '#6d5430', 1.5); }
        V.txt(String(v), x, 188, 15, '#3b2f20', 'center', true);
      });
      V.txt('值　一階差　二階差', MX + 95, 206, 11, '#6d5a40', 'center');
      // 紙條
      V.rect(MX + 10, 220, 180, 132, '#fffaf0', '#c9b99a');
      S.pr.slice(-6).forEach((v, i) => V.txt(String(v), MX + 100, 234 + i * 20, 14, '#1b1b1b', 'center'));
      if (S.ph === 2) {
        S.pt += dt;
        if (S.pt > 0.45) {
          S.pt = 0; S.pr.push(S.wheel[0]); beep(520 + S.pr.length * 20, .05, 'square', 0.02);
          S.wheel = [S.wheel[0] + S.wheel[1], S.wheel[1] + S.wheel[2], 2];
          if (S.pr.length >= 15) {
            S.ph = 3;
            V.say('十五個數字一個都沒錯，而且整個過程只用到加法。Babbage 想做的機器能處理到六階差、三十位數，還能直接把結果壓在模子上，連排版的錯都省掉。');
            V.btns([['看看他是誰', () => V.done(), { on: 1 }]]);
          }
        }
      }
    };
  },
});

// ── 第 3 章：Shannon 的機械老鼠 ─────────────────────────
story({
  id: 'shannon', st: 2, when: '1950．Bell Labs', name: 'Claude Shannon', zh: '夏農', life: '1916–2001', role: '數學家、電機工程師，資訊理論的創立者',
  hook: '做了一隻會走迷宮、會記路的機械老鼠',
  card: [
    '1937 年，21 歲的 Shannon 在 MIT 的碩士論文裡證明，繼電器開關電路可以照布林代數來設計和化簡。這篇論文常被稱為二十世紀最重要的碩士論文。',
    '1950 年他在 Bell Labs 做了這隻叫 Theseus 的老鼠。老鼠本身只是一塊帶磁鐵的木頭，迷宮底下有一台用磁鐵拖著它走的機構；記憶是迷宮底下的繼電器，每一格記住上次離開的方向。第一次靠試，第二次就直接走到。',
    '他也喜歡在 Bell Labs 的走廊上騎單輪車。他還做過一個盒子，打開開關，盒子就伸出一隻手把開關關掉。這個點子是 Marvin Minsky 想的，Shannon 把它做了出來。',
  ],
  also: 'George Boole 是鞋匠的兒子，沒念過大學，靠自學成了愛爾蘭 Cork 女王學院的第一位數學教授。1854 年他出版《思維規律的研究》，把邏輯寫成代數。他的女兒 Alicia 後來研究四維幾何，是她把「polytope」（多胞體）這個詞帶進英文。',
  play(V) {
    const N = 5, CS = 52, X0 = 190, Y0 = 44, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0], AR = ['↑', '→', '↓', '←'];
    // 固定的迷宮
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const wall = Array.from({ length: N * N }, () => [1, 1, 1, 1]);
    const vis = new Set([0]), st = [0];
    while (st.length) {
      const k = st[st.length - 1], x = k % N, y = (k / N) | 0;
      const ds = [0, 1, 2, 3].filter(d => { const nx = x + DX[d], ny = y + DY[d]; return nx >= 0 && ny >= 0 && nx < N && ny < N && !vis.has(ny * N + nx); });
      if (!ds.length) { st.pop(); continue; }
      const d = ds[Math.floor(rnd() * ds.length)], nk = (y + DY[d]) * N + x + DX[d];
      wall[k][d] = 0; wall[nk][(d + 2) % 4] = 0; vis.add(nk); st.push(nk);
    }
    const mem = new Array(N * N).fill(-1);
    const S = { pos: 0, goal: 24, plan: [], pt: 0, ph: 0, steps: 0, mx: 0, my: 0 };
    const explore = from => {
      const out = [], seen = new Set([from]); let k = from;
      const path = [from];
      while (k !== S.goal) {
        const x = k % N, y = (k / N) | 0;
        const d = [0, 1, 2, 3].find(d => !wall[k][d] && !seen.has((y + DY[d]) * N + x + DX[d]));
        if (d === undefined) { path.pop(); const p = path[path.length - 1]; out.push([p, -1]); k = p; continue; }
        const nk = (y + DY[d]) * N + x + DX[d]; out.push([nk, d, k]); seen.add(nk); path.push(nk); k = nk;
      }
      return out;
    };
    const recall = from => { const out = []; let k = from, g = 0; while (k !== S.goal && mem[k] >= 0 && g++ < 40) { const d = mem[k], nk = k + DX[d] + DY[d] * N; out.push([nk, d, k]); k = nk; } return [out, k]; };
    const run = mode => {
      S.pos = 0; S.steps = 0; V.btns([]);
      if (mode === 'learn') S.plan = explore(0);
      else { const [a, end] = recall(0); S.plan = end === S.goal ? a : a.concat([['MISS', 0]], explore(end).map(m => m)); }
      S.mode = mode;
    };
    V.say('1950 年，Bell Labs。Shannon 做了一隻機械老鼠 Theseus，放在 5×5 的迷宮裡。迷宮底下每一格有繼電器，可以記住老鼠上次從那一格往哪個方向走。<span class="hint">把老鼠放進去，看它第一次怎麼找乳酪。</span>');
    V.btns([['放老鼠', () => run('learn'), { on: 1 }]]);
    V.down = (x, y) => {
      if (S.ph !== 2) return;
      const i = Math.floor((x - X0) / CS), j = Math.floor((y - Y0) / CS); if (i < 0 || j < 0 || i >= N || j >= N) return;
      const k = j * N + i; if (k === 0 || k === S.goal) return;
      S.goal = k; S.ph = 3; beep(600, .06); V.say('乳酪換位置了，但老鼠的記憶還是舊的。<span class="hint">再放一次老鼠。</span>'); V.btns([['放老鼠', () => run('again'), { on: 1 }]]);
    };
    V.move = (x, y) => { S.mx = x; S.my = y; };
    V.draw = (c, dt) => {
      V.rect(0, 0, 640, 360, '#20241f');
      V.rect(X0 - 4, Y0 - 4, N * CS + 8, N * CS + 8, '#3e4a3a');
      for (let k = 0; k < N * N; k++) {
        const x = X0 + (k % N) * CS, y = Y0 + ((k / N) | 0) * CS;
        V.rect(x, y, CS, CS, '#cdd5c0');
        if (mem[k] >= 0 && k !== S.goal) V.txt(AR[mem[k]], x + CS / 2, y + CS / 2, 18, 'rgba(46,125,50,.45)', 'center', true);
        if (S.ph === 2 && S.mx > x && S.mx < x + CS && S.my > y && S.my < y + CS && k) V.rect(x, y, CS, CS, 'rgba(255,193,7,.3)');
      }
      for (let k = 0; k < N * N; k++) {
        const x = X0 + (k % N) * CS, y = Y0 + ((k / N) | 0) * CS, w = wall[k];
        if (w[0]) V.line([x, y, x + CS, y], '#2b3327', 4); if (w[1]) V.line([x + CS, y, x + CS, y + CS], '#2b3327', 4);
        if (w[2]) V.line([x, y + CS, x + CS, y + CS], '#2b3327', 4); if (w[3]) V.line([x, y, x, y + CS], '#2b3327', 4);
      }
      const gx = X0 + (S.goal % N) * CS + CS / 2, gy = Y0 + ((S.goal / N) | 0) * CS + CS / 2;
      V.poly([gx - 14, gy + 10, gx + 14, gy + 10, gx + 10, gy - 10], '#ffca28', '#c79100', 1.5);
      // 走一步
      if (S.plan.length) {
        S.pt += dt;
        const spd = S.mode === 'learn' || S.inEx ? 0.2 : 0.14;
        if (S.pt > spd) {
          S.pt = 0; const [nk, d, from] = S.plan.shift();
          if (nk === 'MISS') { S.inEx = 1; V.say('老鼠照記憶走到舊的位置，那裡沒有乳酪，只好重新開始找。'); }
          else { if (d >= 0) mem[from] = d; S.pos = nk; S.steps++; beep(d < 0 ? 240 : 420, .03, 'square', 0.015); }
          if (!S.plan.length) {
            S.inEx = 0; beep(880, .1, 'triangle');
            if (S.mode === 'learn') { S.ph = 1; V.say(`找到了，走了 ${S.steps} 步，撞了好幾次牆又退回來。綠色箭頭是繼電器記下的方向。<span class="hint">再放一次，看它記不記得。</span>`); V.btns([['再放一次', () => run('recall'), { on: 1 }]]); }
            else if (S.mode === 'recall') { S.ph = 2; V.say(`這次只走了 ${S.steps} 步，一路照著記憶走。<span class="hint">點迷宮裡的任一格，把乳酪移過去。</span>`); }
            else { S.ph = 4; V.say(`走了 ${S.steps} 步。它先走到舊位置，發現沒有，再從那裡開始找，記憶也跟著更新。整套「大腦」都是迷宮底下的繼電器，老鼠身上只有一塊磁鐵。`); V.btns([['看看他是誰', () => V.done(), { on: 1 }]]); }
          }
        }
      }
      const mx = X0 + (S.pos % N) * CS + CS / 2, my = Y0 + ((S.pos / N) | 0) * CS + CS / 2;
      V.circ(mx - 8, my - 9, 6, '#9e9e9e'); V.circ(mx + 8, my - 9, 6, '#9e9e9e'); V.circ(mx, my, 12, '#757575', '#424242', 1.5); V.circ(mx - 4, my - 2, 2, '#111'); V.circ(mx + 4, my - 2, 2, '#111');
      V.txt(`步數 ${S.steps}`, 520, 60, 14, '#e8e6e1');
      V.txt('起點', X0 - 10, Y0 + CS / 2, 12, '#cdd5c0', 'right');
    };
  },
});

// ── 第 4 章：ENIAC 的接線 ───────────────────────────────
story({
  id: 'eniac6', st: 3, ini: 'ENIAC', when: '1946．費城', name: 'ENIAC 的六位程式設計師', zh: '', life: '', role: 'Kay McNulty、Betty Jennings、Betty Snyder、Marlyn Wescoff、Fran Bilas、Ruth Lichterman',
  hook: '用電線替 ENIAC「寫程式」，卻沒被邀請去慶功宴',
  card: [
    'ENIAC 在 1945 年底完工，用了大約一萬八千根真空管。它沒有存程式的記憶體，要算一道題，就得用電線把各個單元接起來、再撥好上千個開關。',
    '負責想清楚怎麼接的是六位女性。她們原本是幫軍方手算彈道表的「計算員」，沒有操作手冊，就照著線路圖自己摸索出整台機器怎麼用。',
    '1946 年 2 月 ENIAC 公開展示，她們設定的彈道計算跑得很順，可是當晚的慶功晚宴沒有邀請她們。1980 年代，Kathy Kleiman 在舊照片裡看到她們，問起來，大家以為她們只是站在機器旁邊拍照的模特兒。她花了很多年找到本人，這六個名字才被記下來。',
  ],
  also: '比 ENIAC 早將近兩年，英國郵局工程師 Tommy Flowers 在 Bletchley Park 造了用大約 1,600 根真空管的 Colossus 破解德軍密碼。大家擔心真空管容易壞，他從電話交換機的經驗知道，真空管只要不常開關就很耐用。他還自己出錢買了部分零件。Colossus 直到 1970 年代都是機密。',
  play(V) {
    const NAMES = ['乘法器', '印表機', '啟動單元', '函數表', '累加器', '讀卡機'];
    const CHAIN = ['啟動單元', '讀卡機', '乘法器', '累加器', '印表機'];
    const PX = i => 22 + i * 102;
    const outJ = i => [PX(i) + 72, 236], inJ = i => [PX(i) + 22, 236];
    const S = { link: {}, drag: null, mx: 0, my: 0, run: null, lit: -1, ph: 0 };
    const idx = n => NAMES.indexOf(n);
    const btns = () => V.btns([['送出啟動脈衝', run, { on: 1 }], ['拆掉所有電線', () => { S.link = {}; S.run = null; S.lit = -1; }]]);
    V.say('1946 年初，費城。ENIAC 沒有可以存程式的記憶體，算什麼題目，就看單元之間怎麼接線。這一題是彈道的一小步：讀進速度，乘上時間，加進目前的位置，印出來。<span class="hint">從單元右下的「出」拖一條線到下一個單元左下的「入」。接好後送出啟動脈衝。</span>');
    const run = () => {
      if (S.ph === 2) return;
      const seq = [idx('啟動單元')]; let k = seq[0], g = 0;
      while (S.link[k] !== undefined && g++ < 8) { k = S.link[k]; seq.push(k); }
      S.run = { seq, i: 0, t: 0 }; beep(700, .05);
    };
    btns();
    V.down = (x, y) => { for (let i = 0; i < 6; i++) { const [ox, oy] = outJ(i); if (Math.hypot(x - ox, y - oy) < 16) { S.drag = i; delete S.link[i]; } } };
    V.move = (x, y) => { S.mx = x; S.my = y; };
    V.up = (x, y) => {
      if (S.drag === null) return;
      for (let i = 0; i < 6; i++) { const [ix, iy] = inJ(i); if (i !== S.drag && Math.hypot(x - ix, y - iy) < 20) { for (const k in S.link) if (S.link[k] === i) delete S.link[k]; S.link[S.drag] = i; beep(500, .04); } }
      S.drag = null;
    };
    const cable = (a, b, col) => { const c = V.c; c.beginPath(); c.moveTo(a[0], a[1]); const sag = 60 + Math.abs(a[0] - b[0]) * 0.15; c.bezierCurveTo(a[0], a[1] + sag, b[0], b[1] + sag, b[0], b[1]); c.strokeStyle = col; c.lineWidth = 3.5; c.lineCap = 'round'; c.stroke(); };
    V.draw = (c, dt) => {
      V.rect(0, 0, 640, 360, '#1b1d20');
      V.rr(150, 10, 340, 30, 5, '#2b2f35'); V.txt('讀進速度 → 乘上時間 → 加進位置 → 印出來', 320, 25, 13, '#e8e6e1', 'center');
      NAMES.forEach((n, i) => {
        const x = PX(i), lit = S.run && S.run.seq.slice(0, S.run.i + 1).includes(i);
        V.rr(x, 56, 94, 190, 4, '#2e2b26', '#55504a', 2);
        for (let r = 0; r < 6; r++) for (let q = 0; q < 5; q++) V.circ(x + 14 + q * 16, 96 + r * 16, 3, lit && ((r + q + Math.floor(V.t * 10)) % 3 === 0) ? '#ffb74d' : '#4a443c');
        V.txt(n, x + 47, 74, 13, '#f0e6d2', 'center', true);
        const [ix, iy] = inJ(i), [ox, oy] = outJ(i);
        V.circ(ix, iy, 8, '#111', '#aaa', 2); V.txt('入', ix, iy - 17, 11, '#aaa', 'center');
        V.circ(ox, oy, 8, '#111', '#ffb74d', 2); V.txt('出', ox, oy - 17, 11, '#ffb74d', 'center');
      });
      for (const k in S.link) cable(outJ(+k), inJ(S.link[k]), '#e0a030');
      if (S.drag !== null) cable(outJ(S.drag), [S.mx, S.my], '#ffd54f');
      if (S.run) {
        const R = S.run; R.t += dt;
        if (R.i < R.seq.length - 1) {
          const a = outJ(R.seq[R.i]), b = inJ(R.seq[R.i + 1]), u = Math.min(1, R.t / 0.6);
          const sag = 60 + Math.abs(a[0] - b[0]) * 0.15, m = 1 - u;
          const px = m * m * m * a[0] + 3 * m * m * u * a[0] + 3 * m * u * u * b[0] + u * u * u * b[0];
          const py = m * m * m * a[1] + 3 * m * m * u * (a[1] + sag) + 3 * m * u * u * (b[1] + sag) + u * u * u * b[1];
          V.circ(px, py, 6, '#fff59d');
          if (u >= 1) { R.i++; R.t = 0; beep(500 + R.i * 80, .05, 'square', 0.02); }
        } else if (!R.end) {
          R.end = 1;
          const got = R.seq.map(i => NAMES[i]);
          const ok = got.length === CHAIN.length && got.every((n, i) => n === CHAIN[i]);
          if (ok) {
            S.ph = 2; beep(880, .15, 'triangle');
            V.say('印表機印出了新的位置。真正的彈道計算要重複這一步幾千次，還要接上更多單元。換一道題，就得把整面牆的線拔掉重接，有時要花好幾天。');
            V.btns([['看看她們是誰', () => V.done(), { on: 1 }]]);
          } else {
            const at = got[got.length - 1], need = CHAIN[got.length] || '';
            V.say(`脈衝走到${at}就停了。${got.length < CHAIN.length ? `下一步應該接到${need}。` : ''}${got.some((n, i) => n !== CHAIN[i]) ? '順序有地方不對。' : ''}<span class="hint">改好線，再送一次脈衝。</span>`);
            S.run = null;
          }
        }
      }
    };
  },
});

// ── 第 5 章：Hopper 與那隻蛾 ────────────────────────────
story({
  id: 'hopper', st: 4, when: '1947．哈佛', name: 'Grace Hopper', zh: '', life: '1906–1992', role: '電腦科學家、美國海軍少將，編譯器的先驅',
  hook: '在繼電器裡找到一隻蛾，把它貼進工作日誌',
  card: [
    '1947 年 9 月 9 日，哈佛的 Mark II 計算機出錯。操作員一路查，在 F 面板第 70 號繼電器裡找到一隻卡住的蛾。他們把蛾用膠帶貼進工作日誌，旁邊寫：First actual case of bug being found（第一次真的找到 bug）。',
    '工程師早就把故障叫 bug，這次是真的蟲，所以大家覺得好笑。Hopper 很愛講這個故事，這頁日誌現在收藏在美國國家歷史博物館。',
    '她更重要的工作是編譯器。1952 年她做出 A-0 系統，讓電腦自己把寫好的副程式組合成機器碼。她後來回憶，自己有一個能跑的編譯器卻沒人肯用，因為大家認為電腦只會做算術。之後她的 FLOW-MATIC 讓程式可以用接近英文的字來寫，成了 COBOL 的基礎，而 COBOL 到現在還在不少銀行系統裡跑。她演講時常發一段 30 公分的電線給聽眾，說這是光在一奈秒裡走的距離。',
  ],
  also: '1945 年，John von Neumann 寫了一份 EDVAC 報告草稿，描述把程式和資料一起放在記憶體裡的設計。草稿只署了他的名字就被傳開，讓 ENIAC 的設計者 Eckert 和 Mauchly 很不滿，這個架構後來就被叫做馮紐曼架構。',
  play(V) {
    const BAD = 70, X0 = 30, Y0 = 56, CW = 40, CH = 30;
    const S = { st: {}, probes: 0, ph: 0, moth: null, drag: 0, log: '', lt: 0 };
    const LOG = '1545 Relay #70\n     Panel F\n     (moth) in relay.\n     First actual case\n     of bug being found.';
    V.say('1947 年 9 月 9 日，哈佛。Mark II 算出來的結果不對。訊號依序經過 1 到 80 號繼電器，其中某一個卡住了。<span class="hint">點一個繼電器量量看訊號有沒有到。用最少次數找出壞掉的那一個。</span>');
    V.down = (x, y) => {
      if (S.ph === 0) {
        const i = Math.floor((x - X0) / CW), j = Math.floor((y - Y0) / CH); if (i < 0 || j < 0 || i > 9 || j > 7) return;
        const n = j * 10 + i + 1; if (S.st[n]) return;
        S.probes++; S.st[n] = n < BAD ? 'ok' : 'no'; beep(n < BAD ? 700 : 260, .05);
        if (S.st[BAD - 1] === 'ok' && S.st[BAD] === 'no') {
          S.ph = 1;
          V.say(`量了 ${S.probes} 次。69 號有訊號，70 號沒有，問題就在 70 號。每量一次都把範圍砍一半，80 個繼電器最多量 7 次就能找到。<span class="hint">打開 70 號。</span>`);
          V.btns([['打開 70 號繼電器', () => { S.ph = 2; S.moth = { x: X0 + 9 * CW + 20, y: Y0 + 6 * CH + 15 }; V.btns([]); V.say('裡面卡著一隻蛾。<span class="hint">把蛾拖到右邊的工作日誌上貼起來。</span>'); beep(500, .1); }, { on: 1 }]]);
        } else if (S.probes > 0) V.say(`${n} 號${n < BAD ? '有訊號，壞的在後面' : '沒訊號，壞的在這裡或前面'}。量了 ${S.probes} 次。<span class="hint">繼續量，直到找出相鄰的「有」和「沒有」。</span>`);
      } else if (S.ph === 2 && S.moth && Math.hypot(x - S.moth.x, y - S.moth.y) < 30) S.drag = 1;
    };
    V.move = (x, y) => { if (S.drag) { S.moth.x = x; S.moth.y = y; } };
    V.up = () => {
      if (!S.drag) return; S.drag = 0;
      if (S.moth.x > 450 && S.moth.y > 60 && S.moth.y < 200) { S.ph = 3; S.moth.x = 540; S.moth.y = 110; beep(880, .1, 'triangle'); V.say('日誌上的這一行，讓「debug」成了很多人最熟悉的電腦故事。'); }
    };
    const moth = (x, y, s = 1) => { const c = V.c; c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#8d7b62'; c.beginPath(); c.ellipse(-10, -3, 12, 8, -0.4, 0, 7); c.ellipse(10, -3, 12, 8, 0.4, 0, 7); c.fill(); c.fillStyle = '#5d4e3a'; c.beginPath(); c.ellipse(0, 0, 3, 10, 0, 0, 7); c.fill(); c.restore(); };
    V.draw = (c, dt) => {
      V.rect(0, 0, 640, 360, '#22252a');
      V.txt('Mark II　F 面板', X0, 34, 14, '#e8e6e1', 'left', true);
      for (let n = 1; n <= 80; n++) {
        const i = (n - 1) % 10, j = ((n - 1) / 10) | 0, x = X0 + i * CW, y = Y0 + j * CH, s = S.st[n];
        V.rr(x + 3, y + 3, CW - 6, CH - 6, 3, s === 'ok' ? '#2e7d32' : s === 'no' ? '#8e2b2b' : '#3a3f46', n === BAD && S.ph >= 2 ? '#ffca28' : '#555b63', 1);
        V.txt(String(n), x + CW / 2, y + CH / 2, 11, '#e0e0e0', 'center');
      }
      V.txt(`量測次數 ${S.probes}`, X0, 312, 13, '#cfd8dc');
      // 日誌
      V.rr(460, 50, 170, 200, 4, '#f4efe1', '#b9ae92');
      V.txt('9/9  工作日誌', 545, 66, 12, '#5a4a30', 'center', true);
      for (let i = 0; i < 9; i++) V.line([470, 80 + i * 18, 620, 80 + i * 18], '#e0d6bd', 1);
      if (S.ph >= 3) {
        V.rect(510, 98, 60, 24, 'rgba(255,255,240,.7)');
        S.lt += dt; const n = Math.min(LOG.length, Math.floor(S.lt * 24));
        LOG.slice(0, n).split('\n').forEach((l, i) => { V.c.font = '10.5px "IBM Plex Mono",ui-monospace,monospace'; V.c.fillStyle = '#2a3a8a'; V.c.textAlign = 'left'; V.c.fillText(l, 468, 144 + i * 17); });
        if (n >= LOG.length && S.ph === 3) { S.ph = 4; V.btns([['看看她是誰', () => V.done(), { on: 1 }]]); }
      }
      if (S.moth) moth(S.moth.x, S.moth.y, S.ph >= 3 ? 0.9 : 1.2);
      if (S.ph === 2 && !S.drag) V.circ(S.moth.x, S.moth.y, 24 + Math.sin(V.t * 5) * 3, null, '#ffca28', 1.5);
    };
  },
});

// ── 第 6 章：Bardeen 與 Brattain 的金箔楔子 ─────────────────
story({
  id: 'bardeen', st: 5, ini: 'BB', when: '1947．紐澤西', name: 'John Bardeen & Walter Brattain', zh: '', life: '', role: 'Bell Labs 物理學家，做出第一顆電晶體',
  hook: '在塑膠楔子上包金箔、劃一刀，做出第一顆電晶體',
  card: [
    '1945 年起，Bell Labs 的固態物理小組想做一個能取代真空管的固體放大器。理論家 Bardeen 和實驗家 Brattain 一起試了兩年，發現半導體表面的電子一直在搗亂。',
    '1947 年 12 月，Brattain 在塑膠楔子上包一層金箔，用刮鬍刀在尖端劃開，讓兩個觸點只隔大約一張紙的厚度，再用彈簧把它壓在鍺上。12 月 16 日他們看到了放大，12 月 23 日向主管示範：對著麥克風講話，耳機裡的聲音變大了。',
    '組長 William Shockley 沒有參與這次實驗，有點不甘心，幾週後想出了更好做的接面電晶體。三人共享 1956 年諾貝爾物理獎。Bardeen 後來又因為超導理論在 1972 年再得一次，是唯一兩次得到物理獎的人。',
  ],
  also: '1963 年，Fairchild 的 Frank Wanlass 把 P 型和 N 型 MOS 電晶體配成一對，做出待機幾乎不耗電的 CMOS。Fairchild 當時沒有積極發展，反而是 RCA 先做成產品。現在幾乎所有數位晶片都是 CMOS。',
  play(V) {
    const GX = 150, GW = 260, GT = 250, TIPX = 280;
    const S = { ph: 0, tipY: 120, drag: null, cutL: 0, gap: 0.05, t: 0, far: 0, rx: 470, ry: 60 };
    const gain = () => S.ph >= 2 ? 1 + 30 * Math.exp(-Math.max(0, S.gap - 0.04) / 0.05) : 1;
    const KX0 = 450, KX1 = 620, KY = 322, gx = g => KX0 + (Math.log10(g) - Math.log10(0.03)) / (Math.log10(1) - Math.log10(0.03)) * (KX1 - KX0);
    V.say('1947 年 12 月，Bell Labs。Brattain 想讓兩個金屬觸點在鍺的表面靠得非常近，可是沒有工具能把兩根針放得那麼近。他的辦法是在塑膠三角楔上包一層金箔。<span class="hint">拿右上角的刮鬍刀，沿著楔子的尖端從左劃到右。</span>');
    V.down = (x, y) => {
      if (S.ph === 0 && Math.hypot(x - S.rx, y - S.ry) < 40) S.drag = 'razor';
      else if (S.ph === 1 && Math.abs(x - TIPX) < 60 && y > S.tipY - 80 && y < S.tipY + 10) { S.drag = 'wedge'; S.oy = S.tipY - y; }
      else if (S.ph >= 2 && S.ph < 5 && Math.abs(y - KY) < 22 && x > KX0 - 15 && x < KX1 + 15) S.drag = 'knob';
    };
    V.up = () => { S.drag = null; };
    V.move = (x, y) => {
      if (S.drag === 'razor') {
        S.rx = x; S.ry = y;
        if (Math.abs(y - S.tipY) < 16) { if (x < TIPX - 20) S.cutL = 1; if (S.cutL && x > TIPX + 20) { S.ph = 1; S.drag = null; beep(1200, .05, 'square'); V.say('金箔在尖端被劃開，變成兩片，中間只隔大約一張紙的厚度。兩片各接一條線，就是兩個靠得非常近的觸點。<span class="hint">把楔子往下拉，用彈簧壓在鍺塊上。</span>'); } }
        else if (Math.abs(y - S.tipY) > 40) S.cutL = 0;
      } else if (S.drag === 'wedge') {
        S.tipY = _cl(y + S.oy, 120, GT);
        if (S.tipY >= GT - 1 && S.ph === 1) { S.ph = 2; S.drag = null; beep(300, .1); V.say('觸點壓上鍺了。左邊的觸點送進一個小訊號，右邊的觸點接到輸出。看右邊的示波器：輸出比輸入大很多。<span class="hint">下面的滑桿可以改變兩個觸點的距離。把它們拉開看看。</span>'); }
      } else if (S.drag === 'knob') {
        const r = _cl((x - KX0) / (KX1 - KX0), 0, 1); S.gap = Math.pow(10, Math.log10(0.03) + r * (Math.log10(1) - Math.log10(0.03)));
      }
    };
    V.draw = (c, dt) => {
      S.t += dt;
      V.rect(0, 0, 640, 360, '#ece8df');
      // 底座與鍺
      V.rect(GX - 20, GT + 46, GW + 40, 12, '#9aa0a6'); V.txt('底座電極（接地）', GX + GW / 2, GT + 70, 11, '#555', 'center');
      V.rr(GX, GT, GW, 46, 3, '#5c6066', '#33363a', 1.5); V.txt('鍺', GX + 20, GT + 23, 14, '#e8e8e8', 'center', true);
      // 彈簧
      const top = 30, sy = S.tipY - 70;
      const sp = []; for (let i = 0; i <= 12; i++) sp.push(TIPX + (i % 2 ? 12 : -12) * (i && i < 12 ? 1 : 0), top + (sy - top) * i / 12);
      V.line(sp, '#7a7f86', 2); V.rect(TIPX - 40, top - 10, 80, 10, '#6b7077');
      // 楔子：塑膠三角形，兩邊包金箔
      const gp = S.ph >= 1 ? Math.max(2, _cl(S.gap / 0.05 * 3, 2, 60)) : 0;
      V.poly([TIPX - 34, sy, TIPX + 34, sy, TIPX, S.tipY], 'rgba(230,220,190,.9)', '#a59c86');
      V.line([TIPX - 36, sy, TIPX - gp / 2, S.tipY], '#d4a72c', 4); V.line([TIPX + 36, sy, TIPX + gp / 2, S.tipY], '#d4a72c', 4);
      if (S.ph === 0) V.line([TIPX - 36, sy, TIPX, S.tipY, TIPX + 36, sy], '#d4a72c', 4);
      if (S.ph >= 2) {
        // 接觸點與導線
        V.line([TIPX - 30, sy + 10, 120, sy + 10, 120, 210], '#c62828', 2); V.txt('輸入', 92, 214, 12, '#c62828', 'center');
        V.line([TIPX + 30, sy + 10, 440, sy + 10, 440, 120], '#1a5fb4', 2); V.txt('輸出', 440, 108, 12, '#1a5fb4', 'center');
      }
      // 刮鬍刀
      if (S.ph === 0) { V.rr(S.rx - 26, S.ry - 9, 52, 18, 2, '#d8dde2', '#7a8087'); V.line([S.rx - 26, S.ry + 9, S.rx + 26, S.ry + 9], '#f5f7f8', 2); V.txt('刮鬍刀', S.rx, S.ry - 18, 11, '#555', 'center'); }
      // 示波器
      V.rr(460, 130, 168, 140, 6, '#2b2f33', '#111', 2); V.rr(468, 138, 152, 108, 3, '#0d2a1c');
      const G = gain(), amp = S.ph >= 2 ? 1 : 0;
      const tr = (yc, a, col) => { const p = []; for (let i = 0; i <= 50; i++) p.push(468 + i * 3.04, yc - Math.sin(i * 0.4 - S.t * 5) * a + (Math.random() - .5) * 0.8); V.line(p, col, 1.5); };
      tr(168, 3 * amp, '#ff8a80'); tr(214, Math.min(26, 3 * G * 0.85) * amp, '#80d8ff');
      V.txt('輸入', 476, 150, 10, '#ff8a80'); V.txt('輸出', 476, 196, 10, '#80d8ff');
      V.txt(S.ph >= 2 ? `放大 ×${G.toFixed(G < 10 ? 1 : 0)}` : '示波器', 544, 260, 12, '#ddd', 'center');
      // 距離滑桿
      if (S.ph >= 2) {
        V.line([KX0, KY, KX1, KY], '#8a8478', 3); V.circ(gx(S.gap), KY, 10, '#fff', '#5d564a', 2);
        V.txt(`觸點距離 ${S.gap < 0.1 ? (S.gap * 1000).toFixed(0) + ' µm' : S.gap.toFixed(2) + ' mm'}`, (KX0 + KX1) / 2, KY - 20, 12, '#3d3a33', 'center');
        V.txt('近', KX0, KY + 18, 11, '#6d6450', 'center'); V.txt('遠', KX1, KY + 18, 11, '#6d6450', 'center');
      }
      if (S.ph === 2 && S.gap > 0.3) { S.ph = 3; beep(220, .12); V.say('距離一拉開，放大就不見了，輸出跟輸入差不多大。從輸入觸點注入的電荷，要在鍺的表面附近跑到輸出觸點才有作用，走太遠就散掉了。之前他們試過兩根分開的針，距離總是太遠。<span class="hint">把觸點再靠回去，讓放大超過 20 倍。</span>'); }
      if (S.ph === 3 && G > 20) {
        S.ph = 5; beep(880, .12, 'triangle');
        V.say('12 月 16 日，他們第一次看到明顯的放大。一週後的 12 月 23 日，他們把麥克風接到輸入、耳機接到輸出，請主管來聽：講話的聲音從耳機出來，變大了。');
        V.btns([['看看他們是誰', () => V.done(), { on: 1 }]]);
      }
    };
  },
});

// ── 第 7 章：Feynman 算不完的數字 ───────────────────────
story({
  id: 'feynman', st: 6, when: '1981．MIT', name: 'Richard Feynman', zh: '費曼', life: '1918–1988', role: '物理學家，1965 年諾貝爾物理獎',
  hook: '指出傳統電腦模擬不了量子世界，不如用量子來算',
  card: [
    '1981 年 5 月，Feynman 在 MIT 的一場研討會上說：要在電腦上模擬量子系統，粒子每多一個，需要記的數字就多一倍，傳統電腦很快就會不夠用。不如直接用遵守量子力學的東西來算。',
    '他在講稿最後說：「大自然不是古典的，該死。如果你想模擬大自然，最好用量子力學來做。而且天哪，這是個很棒的問題，因為它看起來一點也不簡單。」',
  ],
  also: '1994 年，Bell Labs 的 Peter Shor 找到用量子電腦快速分解質因數的方法，等於能破解 RSA 加密，研究量子電腦的人一下子多了很多。兩年後，同樣在 Bell Labs 的 Lov Grover 提出量子搜尋演算法，就是你在第六章跑的那一個。',
  play(V) {
    const S = { n: 4, ph: 0, drag: 0, q: 0 };
    const MARK = [[3, '1 KB'], [9, '1 GB'], [11.4, '一支 256 GB 的手機'], [23, '全世界所有的資料（約 10²³ 位元組）'], [50, '地球上所有的原子（約 10⁵⁰ 個）']];
    const bytesLog = n => Math.log10(16) + n * Math.LOG10E * Math.LN2;
    const fmt = l => l < 3 ? Math.round(Math.pow(10, l)) + ' 位元組' : l < 6 ? (Math.pow(10, l - 3)).toFixed(1) + ' KB' : l < 9 ? (Math.pow(10, l - 6)).toFixed(1) + ' MB' : l < 12 ? (Math.pow(10, l - 9)).toFixed(1) + ' GB' : l < 15 ? (Math.pow(10, l - 12)).toFixed(1) + ' TB' : `10^${l.toFixed(0)} 位元組`;
    V.say('1981 年，MIT 的研討會。Feynman 問：電腦能不能模擬物理？用傳統電腦模擬 N 個量子粒子（每個粒子只有上、下兩種狀態），要記下 2ᴺ 個複數，每個 16 位元組。<span class="hint">拖動下面的滑桿，增加粒子數。</span>');
    const SX = n => 60 + n / 200 * 360;
    V.down = (x, y) => { if (y > 290) S.drag = 1; };
    V.move = (x, y) => { if (S.drag) S.n = Math.round(_cl((x - 60) / 360 * 200, 1, 200)); };
    V.up = () => { S.drag = 0; };
    V.draw = (c) => {
      V.rect(0, 0, 640, 360, '#14171c');
      const l = bytesLog(S.n);
      V.txt(`${S.n} 個粒子`, 60, 40, 22, '#fff', 'left', true);
      V.txt(`要記 2^${S.n} 個複數`, 60, 74, 15, '#b0bec5');
      V.txt(S.q ? '' : `需要 ${fmt(l)}`, 60, 108, 18, l > 23 ? '#ff8a65' : '#ffe082', 'left', true);
      // 對數柱
      const BX = 470, BY0 = 330, BY1 = 30, ly = v => BY0 - v / 62 * (BY0 - BY1);
      V.rect(BX, BY1, 34, BY0 - BY1, '#232a33');
      V.rect(BX, ly(l), 34, BY0 - ly(l), l > 50 ? '#e53935' : l > 23 ? '#ff7043' : '#ffca28');
      if (S.q) { const lq = Math.log10(S.n); V.rect(BX + 40, ly(lq), 24, BY0 - ly(lq), '#4fc3f7'); V.txt('量子位元', BX + 52, BY0 + 14, 11, '#4fc3f7', 'center'); }
      MARK.forEach(([v, t]) => { V.line([BX - 6, ly(v), BX + 40, ly(v)], '#78909c', 1); V.txt(t, BX - 10, ly(v), 11, '#b0bec5', 'right'); });
      V.txt('對數刻度', BX + 17, BY1 - 12, 11, '#78909c', 'center');
      // 滑桿
      V.line([60, 315, 420, 315], '#455a64', 6); V.circ(SX(S.n), 315, 11, '#ffca28', '#fff', 2);
      V.txt('1', 60, 340, 11, '#78909c', 'center'); V.txt('200', 420, 340, 11, '#78909c', 'center');
      if (S.q) { V.txt(`用 ${S.n} 個量子位元`, 60, 150, 18, '#4fc3f7', 'left', true); V.txt('就能直接「當成」這些粒子', 60, 178, 15, '#b0bec5'); }
      if (S.ph === 0 && l > 23) { S.ph = 1; V.say(`才 ${S.n} 個粒子，需要的記憶體就超過全世界所有的資料。<span class="hint">繼續往右拖。</span>`); }
      if (S.ph === 1 && l > 50) {
        S.ph = 2; beep(880, .12, 'triangle');
        V.say('大約 160 個粒子，就算把地球上每個原子都拿來當一個位元組也存不下。Feynman 的結論是：「大自然不是古典的，該死。如果你想模擬大自然，最好用量子力學來做。」');
        V.btns([['換成量子位元', () => { S.q = 1; V.say('量子電腦不需要把 2ᴺ 個數字寫下來。N 個量子位元本身就處在那 2ᴺ 個狀態的疊加裡，只要讓它照物理定律演化就好。難的地方在於，最後量測時只能讀出其中一個結果，所以需要像 Grover 那樣的演算法。'); V.btns([['看看他是誰', () => V.done(), { on: 1 }]]); }, { on: 1 }]]);
      }
    };
  },
});
