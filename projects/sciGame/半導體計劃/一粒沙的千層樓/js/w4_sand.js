// 暖身 4：挖沙坑 → 蝕刻（等向 vs 非等向、選擇比、終點偵測）
G.stages[3].warm = {
  title: '從木板的縫挖穿紅沙層',
  hint: '選工具後按住「開挖」或空白鍵',
  intro: `<p>沙坑上蓋著一塊木板，木板中間開了一道縫。木板下面是一層紅沙，紅沙下面是黏土。</p>
  <p>你要把縫正下方的紅沙挖掉，挖到黏土就停。坑最好跟縫一樣寬，別往木板底下掏空，也別把黏土挖壞。</p>
  <p>手上有兩樣工具。水管的水會往四面八方沖；噴砂槍只往正下方打，但木板和黏土也會被它磨掉一點。</p>`,
  map: [
    ['木板上的縫', '光阻圖形，蝕刻時的遮罩'],
    ['紅沙層', '要蝕刻掉的薄膜：SiO₂ 或多晶矽'],
    ['黏土地', '底下不能傷到的層，例如薄薄的閘極氧化層'],
    ['水管：往四面八方沖', '濕式蝕刻：等向性，會往遮罩底下咬（底切）'],
    ['噴砂：只往正下方打', '電漿蝕刻：電場把離子往下加速，非等向性'],
    ['噴砂也磨木板、磨黏土', '選擇比：吃目標層與吃其他層的速度比'],
    ['砂花顏色變了就停手', '光學放射光譜（OES）終點偵測'],
  ],
  limit: '電漿蝕刻不是只靠離子硬打。電漿裡的自由基會跟材料起化學反應，離子主要是讓往下的方向吃得比較快。因為有化學反應在挑材料，實際的選擇比比噴砂高很多。',
  init() {
    const L = newScene(0xcfd8de); scene.fog = null;
    snapOrb({ x: 0, y: 0.2, z: 0, r: 23, th: 0.22, ph: 1.4, min: 10, max: 32 });
    const NX = 64, NY = 30, CS = 0.2, DZ = 2.4;
    const ox = -NX * CS / 2, oy = 3; // 左上角
    const MAT = { air: 0, wood: 1, sand: 2, clay: 3 };
    const COL = { 1: new THREE.Color(0x7a4a1c), 2: new THREE.Color(0xa82a14), 3: new THREE.Color(0x5e5040) };
    const box = new THREE.InstancedMesh(new THREE.BoxGeometry(CS * 0.98, CS * 0.98, DZ), M(0xffffff, { roughness: 0.95 }), NX * NY); scene.add(box);
    const o3 = new THREE.Object3D(), c = new THREE.Color();
    mesh(new THREE.BoxGeometry(NX * CS + 0.6, 0.3, DZ + 0.6), M(0x6b6158), 0, oy - NY * CS - 0.15, 0);
    // 粒子
    const PN = 260, pm = new THREE.InstancedMesh(new THREE.SphereGeometry(0.06, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff }), PN); scene.add(pm);
    const P = []; for (let i = 0; i < PN; i++) pm.setColorAt(i, new THREE.Color(0xffffff));
    const ROUNDS = [
      { y: '1974', w: 22, sand: 8, tip: '這道縫很寬。' },
      { y: '1995', w: 4, sand: 11, tip: '這道縫只有前一道的五分之一寬，紅沙卻更厚。' },
    ];
    let ri = 0, S, grid, dmg; const res = [], msgs = [];
    const lab1 = label('木板（遮罩）', new THREE.Vector3(ox + 1.2, oy + 0.4, DZ / 2));
    const lab2 = label('紅沙', new THREE.Vector3(ox + 0.8, oy - 1.4, DZ / 2));
    const lab3 = label('黏土地', new THREE.Vector3(ox + 1, oy - 5, DZ / 2));
    side.innerHTML = `<div class="st">第 4 站暖身 · 海灘</div><h2>挖沙坑</h2>
      <div class="task" id="wTask"></div>
      <div class="ctl"><label>工具</label>${seg('wTool', [['water', '水管<br><small>四面八方沖</small>'], ['blast', '噴砂槍<br><small>只往下打</small>']], 'water')}</div>
      <button class="go" id="wHold">按住開挖（空白鍵）</button>
      ${readouts([['wDepth', '挖穿的寬度'], ['wUnder', '木板底下掏空'], ['wClay', '黏土被挖'], ['wSpark', '砂花顏色']])}
      <button class="go alt" id="wDone">收工驗收</button>`;
    let tool = 'water', hold = false;
    bindSeg('wTool', v => tool = v);
    holdBtn('wHold', v => hold = v);
    G.key = (e, d) => { if (e.code === 'Space') { e.preventDefault(); hold = d; $('#wHold').classList.toggle('held', d); } };
    $('#wDone').onclick = () => judge();
    const at = (i, j) => (i < 0 || i >= NX || j < 0 || j >= NY) ? -1 : grid[j * NX + i];
    function setup() {
      const r = ROUNDS[ri]; grid = new Uint8Array(NX * NY); dmg = new Float32Array(NX * NY);
      const a = Math.floor((NX - r.w) / 2);
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
        let m = j < 3 ? MAT.wood : j < 3 + r.sand ? MAT.sand : MAT.clay;
        if (j < 3 && i >= a && i < a + r.w) m = MAT.air;
        grid[j * NX + i] = m;
      }
      S = { a, b: a + r.w, r, clayHit: 0, judged: false, spark: 0 };
      $('#wTask').innerHTML = `${r.y} 年（${ri + 1}/${ROUNDS.length}）：${r.tip}挖穿縫下的紅沙，挖到黏土就停。`;
      lab2.obj.set(ox + 0.8, oy - (3 + r.sand / 2) * CS, DZ / 2);
      refresh(); stats();
    }
    function refresh() {
      for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
        const k = j * NX + i, m = grid[k];
        o3.position.set(ox + (i + 0.5) * CS, oy - (j + 0.5) * CS, 0); o3.scale.setScalar(m ? 1 : 0); o3.updateMatrix(); box.setMatrixAt(k, o3.matrix);
        if (m) { c.copy(COL[m]); c.offsetHSL(0, 0, ((i * 7 + j * 13) % 5) * 0.012); box.setColorAt(k, c); }
      }
      box.instanceMatrix.needsUpdate = true; if (box.instanceColor) box.instanceColor.needsUpdate = true;
    }
    // 與外界連通的空氣（從縫口灌進來的範圍）
    function reach() {
      const seen = new Uint8Array(NX * NY), q = [];
      for (let i = S.a; i < S.b; i++) { seen[i] = 1; q.push(i); }
      while (q.length) { const k = q.pop(), i = k % NX, j = (k / NX) | 0; [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([di, dj]) => { const a = i + di, b = j + dj; if (a < 0 || a >= NX || b < 0 || b >= NY) return; const kk = b * NX + a; if (!seen[kk] && grid[kk] === 0) { seen[kk] = 1; q.push(kk); } }); }
      return seen;
    }
    function water(dt) {
      const seen = reach(), kill = [];
      for (let k = 0; k < NX * NY; k++) {
        const m = grid[k]; if (m !== MAT.sand && m !== MAT.clay) continue;
        const i = k % NX, j = (k / NX) | 0;
        if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([di, dj]) => { const a = i + di, b = j + dj; return a >= 0 && a < NX && b >= 0 && b < NY && seen[b * NX + a]; })) continue;
        const rate = m === MAT.sand ? 2.2 : 0.05; // 水對黏土幾乎無效：選擇比高
        if (Math.random() < rate * dt) kill.push(k);
      }
      kill.forEach(k => { if (grid[k] === MAT.clay) S.clayHit++; grid[k] = 0; });
      for (let n = 0; n < 4; n++) P.push({ x: ox + rnd(S.a, S.b) * CS, y: oy + 0.6, vx: gauss() * 1.5, vy: -2, life: 0.7, col: 0x4aa8ff, w: 1 });
      return kill.length;
    }
    function blast(dt) {
      let n = 0; S.bacc = (S.bacc || 0) + 55 * dt; const cnt = Math.floor(S.bacc); S.bacc -= cnt;
      for (let s = 0; s < cnt; s++) {
        S.col = ((S.col || 0) + 1 + (Math.random() < 0.3 ? 1 : 0)) % (S.b - S.a + 2); const i = S.a - 1 + S.col;
        // 一顆砂沿著直線往下，打到第一個實心格
        for (let j = 0; j < NY; j++) {
          const m = at(i, j); if (m <= 0) continue;
          // 每格要累積幾次撞擊才會被打掉：木板最硬，黏土次之（選擇比）
          const need = m === MAT.wood ? 12 : m === MAT.sand ? 2 : 3.5, kk = j * NX + i;
          dmg[kk] += 1;
          if (dmg[kk] >= need) { grid[kk] = 0; n++; if (m === MAT.clay) { S.clayHit++; S.spark = 1; } }
          if (m === MAT.clay) S.spark = Math.max(S.spark, 0.6);
          P.push({ x: ox + (i + 0.5) * CS, y: oy + 0.8, ty: oy - j * CS, vx: 0, vy: -14, life: 1, col: 0xffffff, w: 0 });
          break;
        }
      }
      return n;
    }
    function stats() {
      // 坑寬：紅沙層最底下那一排被挖掉的寬度；掏空：木板正下方被挖掉的格數
      const jb = 3 + S.r.sand - 1; let wb = 0; for (let i = 0; i < NX; i++) if (!grid[jb * NX + i]) wb++;
      let under = 0; for (let i = 0; i < NX; i++) if ((i < S.a || i >= S.b) && !grid[3 * NX + i]) under++;
      let clayD = 0; for (let i = S.a; i < S.b; i++) { let d = 0; for (let j = 3 + S.r.sand; j < NY && !grid[j * NX + i]; j++) d++; clayD = Math.max(clayD, d); }
      let woodLost = 0; for (let j = 0; j < 3; j++) for (let i = 0; i < NX; i++) if ((i < S.a || i >= S.b) && !grid[j * NX + i]) woodLost++;
      S.wb = wb; S.under = under; S.clayD = clayD; S.woodLost = woodLost;
      setT('wDepth', `${wb} / ${S.r.w} 格`); setT('wUnder', `${under} 格`); setT('wClay', `${clayD} 層`);
      return S;
    }
    function judge() {
      if (S.judged) return; S.judged = true; hold = false; stats();
      const clear = clamp(S.wb / S.r.w, 0, 1);
      const cd = Math.exp(-Math.max(0, S.under) / (S.r.w * 1.5));
      const dmg = Math.exp(-S.clayD / 2.5);
      const sc = clear < 0.6 ? clear * 0.4 : 0.45 * clear + 0.35 * cd + 0.2 * dmg;
      const msg = clear < 0.6 ? '紅沙還沒挖穿' : S.under > S.r.w ? '木板底下被掏空太多，坑比縫寬很多' : S.clayD > 3 ? '挖太深，黏土被挖壞了' : '坑挖得剛好';
      res.push(sc); msgs.push(`${S.r.y}：${msg}`);
      beep(sc > 0.7 ? 880 : 330, 0.15); toast(`${msg}（${Math.round(sc * 100)} 分）`, 2400);
      laterRound(() => { ri++; if (ri < ROUNDS.length) setup(); else { const a = res.reduce((x, y) => x + y, 0) / ROUNDS.length; warmDone(a, msgs.join('；') + '。' + (a > 0.8 ? '' : '寬縫用水沒關係，窄縫要用噴砂，看到砂花變褐色再多打一下就停。')); } }, 2500);
    }
    setup();
    let acc = 0;
    this.update = (dt, t) => {
      if (hold && !S.judged) {
        acc += dt; let n = 0;
        if (tool === 'water') n = water(dt); else n = blast(dt);
        if (acc > 0.05 || n) { refresh(); stats(); acc = 0; }
        beep(tool === 'water' ? 180 + Math.random() * 40 : 900 + Math.random() * 400, 0.03, 'sawtooth', 0.012);
      }
      S.spark = Math.max(0, S.spark - dt * 1.5);
      setT('wSpark', S.spark > 0.3 ? '褐色！碰到黏土' : tool === 'blast' && hold ? '紅色' : '–');
      let k = 0;
      for (let i = P.length - 1; i >= 0; i--) { const q = P[i]; q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.ty != null && q.y < q.ty) { q.y = q.ty; q.vy = 0; q.vx = gauss() * 2; q.col = S.spark > 0.3 ? 0x8a5a2a : 0xff6040; } if (q.life <= 0) P.splice(i, 1); }
      while (P.length > PN) P.shift();
      for (let i = 0; i < PN; i++) { const q = P[i]; if (q) { o3.position.set(q.x, q.y, DZ / 2 + 0.1); o3.scale.setScalar(1); pm.setColorAt(i, c.setHex(q.col)); } else o3.scale.setScalar(0); o3.updateMatrix(); pm.setMatrixAt(i, o3.matrix); }
      pm.instanceMatrix.needsUpdate = true; if (pm.instanceColor) pm.instanceColor.needsUpdate = true;
    };
  },
};
