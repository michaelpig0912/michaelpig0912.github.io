// 第 2 章：巴貝奇差分機——有限差分法，只用加法算多項式
G.stages.push({
  name: '差分機', place: '齒輪的年代', title: '只用加法排出平方表',
  intro: `<p>19 世紀的航海表、天文表和對數表，都是一群叫「computer」（計算員）的人手算出來的，錯誤很多。Charles Babbage 想用蒸汽和齒輪來做這件事。</p>
  <p>他用的方法叫有限差分。n 次多項式連續做 n 次「相鄰兩數相減」，差就會變成常數。反過來，從那個常數一路往回加，就能把整張表算出來，完全用不到乘法。</p>
  <p>例如 n²：0, 1, 4, 9, 16…<br>一階差：1, 3, 5, 7…<br>二階差：2, 2, 2…，到這裡就固定不變了</p>
  <p>曲柄每轉一圈，機器就做一次 D₀ += D₁、D₁ += D₂、D₂ += D₃，再把 D₀ 印出來。你要做的是設好每一欄的初始值。</p>`,
  hist: [
    ['1822', '差分機原型', 'Babbage 向天文學會（1831 年後改稱皇家天文學會）發表了一台小型差分機模型，隔年獲得政府資助。但這個計畫在 1833 年因經費與工匠糾紛停擺。'],
    ['1843', 'Ada Lovelace 的註記', 'Ada Lovelace 為 Babbage 構想中的「分析機」寫下計算伯努利數的步驟，被視為第一個電腦程式。她還指出，這種機器能處理的不只是數字。'],
    ['1991', '差分機二號終於造好', '倫敦科學博物館照著 Babbage 1849 年的設計圖，用當時做得到的精度造出差分機二號，機器可以正常運作，證明 Babbage 的設計沒問題。'],
  ],
  init() {
    newScene(0xeceae6);
    snapOrb({ x: 1.4, y: 1.8, z: 0, r: 19, th: 0.2, ph: 1.3, min: 7, max: 30 });
    const brass = M(0xb88a2c, { metalness: 0.85, roughness: 0.3 }), iron = M(0x3b3f44, { metalness: 0.6, roughness: 0.5 });
    const digitTex = canvasTex(1024, 128, (x, w, h) => { x.fillStyle = '#d9b45a'; x.fillRect(0, 0, w, h); x.fillStyle = '#2a1d08'; x.font = '700 84px "IBM Plex Mono",monospace'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 0; i < 10; i++) x.fillText(i, (i + 0.5) * w / 10, h / 2 + 4); });
    const wheelMat = M(0xffffff, { map: digitTex, metalness: 0.6, roughness: 0.35 });
    const NC = 4, ND = 4, cols = [];
    mesh(new THREE.BoxGeometry(11, 0.35, 3), iron, 0.6, -1.0, 0); mesh(new THREE.BoxGeometry(11, 0.25, 3), iron, 0.6, 5.0, 0);
    for (let c = 0; c < NC; c++) {
      const x = -3.6 + c * 2.4, col = { v: 0, wheels: [], ang: [] };
      mesh(new THREE.CylinderGeometry(0.08, 0.08, 6, 8), brass, x, 2, 0);
      for (let d = 0; d < ND; d++) {
        const wl = mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.9, 40), [wheelMat, brass, brass], x, 4.1 - d * 1.15, 0);
        col.wheels.push(wl); col.ang.push(0);
      }
      col.lab = label(c === 0 ? 'D₀ 結果' : `D${'₁₂₃'[c - 1]} ${c}階差`, new THREE.Vector3(x, 5.6, 0));
      cols.push(col);
    }
    ['千', '百', '十', '個'].forEach((t, d) => label(t, new THREE.Vector3(-4.9, 4.1 - d * 1.15, 0)));
    const crank = new THREE.Group(); crank.position.set(6.2, 2, 0); scene.add(crank);
    mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.6, 12), iron, 0, 0, 0, crank).rotation.z = Math.PI / 2;
    const arm = mesh(new THREE.BoxGeometry(0.15, 1.6, 0.15), brass, 0.8, 0.8, 0, crank);
    mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.7, 12), M(0x5b3a22), 0.8, 1.6, 0.35, crank).rotation.x = Math.PI / 2;
    crank.userData.pick = () => turn(); pickables.push(crank);
    label('曲柄（點我轉一圈）', crank, [0.6, 2.3, 0]);
    // 印出的紙條
    const paper = mesh(new THREE.PlaneGeometry(2.2, 4), M(0xfbfaf6, { side: THREE.DoubleSide }), 6.6, -1.2, 1.2); paper.rotation.x = -1.2;
    const paperLab = label('', paper, [0, 0.5, 0]);

    const LV = [
      { t: '平方表 n²', f: n => n * n, cols: 3, hint: '0, 1, 4, 9 → 一階差 1, 3, 5 → 二階差 2, 2。所以 D₀=0、D₁=1、D₂=2。（D₁ 是「第一個」一階差。）' },
      { t: '歐拉的質數多項式 n² + n + 41', f: n => n * n + n + 41, cols: 3, hint: '先寫出前三個值：41, 43, 47。算出一階差與二階差。（這個式子在 n = 0 到 39 時都會產生質數，Babbage 本人就很喜歡拿它來展示。）' },
      { t: '立方表 n³', f: n => n ** 3, cols: 4, hint: '0, 1, 8, 27, 64 → 一階差 1, 7, 19, 37 → 二階差 6, 12, 18 → 三階差 6。三次多項式要用到 D₃。' },
    ];
    let li = 0; const res = []; let S;
    function setup() {
      const L = LV[li];
      S = { vals: [0, 0, 0, 0], printed: [], wrong: 0, busy: 0 };
      const target = Array.from({ length: 6 }, (_, n) => L.f(n));
      side.innerHTML = `<div class="st">第 2 章 · ${li + 1}/${LV.length}</div><h2>${L.t}</h2>
        <div class="task">讓機器依序印出：<b>${target.join('、')}</b></div>
        ${[0, 1, 2, 3].map(c => `<div class="ctl" style="${c >= L.cols ? 'opacity:.4' : ''}"><label for="dv${c}">${c === 0 ? 'D₀ 初始值（第一個要印的數）' : `D${'₁₂₃'[c - 1]}（${c} 階差的初始值）`}</label><input type="number" id="dv${c}" min="0" max="9999" value="0" style="width:100%;min-height:44px;font:18px 'IBM Plex Mono',monospace;padding:4px 10px;border:1px solid var(--line);border-radius:5px" ${c >= L.cols ? 'disabled' : ''}></div>`).join('')}
        <button class="go alt" id="dSet">把數字撥上齒輪</button>
        <button class="go" id="dRun">轉曲柄 6 次並印出</button>
        <pre class="asm" id="dOut" style="min-height:60px">（還沒印）</pre>
        <details><summary>提示</summary><p>${L.hint}</p></details>
        <div class="why">機器只會加法，要算什麼全看初始值怎麼設。後來寫程式也差不多，人負責把問題拆成機器會做的步驟。</div>`;
      const read = () => { for (let c = 0; c < 4; c++) S.vals[c] = c < L.cols ? clamp(Math.round(+$('#dv' + c).value || 0), 0, 9999) : 0; };
      $('#dSet').onclick = () => { if (S.busy) return; read(); S.printed = []; beep(500, .08); show(); };
      $('#dRun').onclick = async () => {
        if (S.busy) return; read(); S.printed = []; show();
        for (let k = 0; k < 6; k++) { S.printed.push(S.vals[0]); show(); await turnAnim(); }
        const ok = S.printed.length === target.length && S.printed.every((v, i) => v === target[i]);
        if (ok) { beep(1200, .15); res.push(Math.max(0.35, 1 - S.wrong * 0.2)); toast('整張表都對了'); Journey.advance($('#dRun'), () => ++li < LV.length ? setup() : end(), 1200); }
        else { S.wrong++; beep(200, .25, 'square'); toast('印出來的表不對，檢查一下差分'); }
      };
      G.key = null; show();
    }
    function show() {
      $('#dOut') && ($('#dOut').textContent = S.printed.length ? S.printed.map((v, i) => `n=${i}  ${v}`).join('\n') : '（還沒印）');
      paperLab.el.textContent = S.printed.slice(-3).join('  ') || '紙條';
    }
    function step() { const v = S.vals; v[0] = (v[0] + v[1]) % 10000; v[1] = (v[1] + v[2]) % 10000; v[2] = (v[2] + v[3]) % 10000; }
    let crankA = 0, crankT = 0;
    function turnAnim() { return new Promise(r => { S.busy = 1; crankT += Math.PI * 2; beep(160, .25, 'sawtooth', 0.03); laterRound(() => { step(); show(); laterRound(() => { S.busy = 0; r(); }, 280); }, 420); }); }
    async function turn() { if (S.busy) return; await turnAnim(); S.printed.push(S.vals[0]); show(); }
    setup();
    this.update = (dt) => {
      crankA = lerp(crankA, crankT, 1 - Math.exp(-dt * 6)); crank.rotation.x = crankA;
      cols.forEach((col, c) => {
        const s = String(S.vals[c]).padStart(4, '0');
        col.wheels.forEach((w, d) => {
          const dg = +s[d], tgt = -2 * Math.PI * (dg + 0.5) / 10;
          let cur = col.ang[d]; let diff = tgt - cur; diff = ((diff % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI) - Math.PI;
          col.ang[d] = cur + diff * (1 - Math.exp(-dt * 8)); w.rotation.y = col.ang[d];
        });
      });
    };
    const end = () => finish(res.reduce((a, b) => a + b, 0) / res.length, LV.map((l, i) => [l.t, res[i]]),
      `<p>任何多項式都能用差分機算，而對數、三角函數這類函數，可以先用多項式分段逼近，所以這台只會加法的機器，能印出整本數學用表。Babbage 還讓機器直接壓出鉛字印版，省掉人工抄寫出錯。</p>
      <p>但差分機只能做一件事。Babbage 後來設計的分析機有「倉庫」（記憶體）和「工廠」（運算單元），用打孔卡片輸入指令，還能看結果決定下一步（條件分支），差不多就是一台通用電腦。只是要等一百年後，才有人用電把類似的東西造出來。</p>`,
      [['1804', '雅卡爾提花機', 'Joseph Marie Jacquard 的織布機用打孔卡片控制花紋。Babbage 把這個點子借去給分析機輸入程式，打孔卡後來一路用到 1970 年代。']]);
  },
});
