// 暖身 4：聖誕燈串，一顆燒掉整串暗 → 真空管的可靠度
G.stages[3].warm = {
  title: '撐住整晚的聖誕燈',
  real: '真空管電腦的可靠度問題',
  hint: '點暗掉的那一串，把壞燈泡換掉',
  intro: `<p>你負責廣場上的聖誕燈。這種舊式燈串是一顆接一顆串起來的，只要燒掉一顆，整串都會暗。</p>
  <p>看到暗掉的那一串就點它，換一顆燈泡要一點時間。第一晚燈串不多，第二晚老闆加了好幾倍。</p>
  <p>第二晚中間有兩次休息時間，你可以決定要不要關燈省電。</p>`,
  map: [
    ['燈泡', '真空管：燈絲要燒熱才能工作'],
    ['燒掉一顆，整串都暗', '壞一根管子，整台機器的結果就不可靠'],
    ['燈串一多就修不完', 'ENIAC 有一萬七千多根真空管'],
    ['開燈那一下最容易燒', '管子大多在開機、關機的冷熱變化時燒壞，所以 ENIAC 盡量不關機'],
    ['找出暗掉的那串、換燈泡', '維修員找出壞掉的管子換掉'],
  ],
  limit: '燈串暗了一眼就看得到。ENIAC 的管子壞了不一定看得出來，機器只是開始算錯，要靠測試程式去找。據 Eckert 回憶，後來大約兩天壞一根，15 分鐘內能找到。',
  init() {
    newScene(0x0f1a2b); scene.fog = null;
    snapOrb({ x: 0, y: 2.4, z: 0, r: 23, th: 0, ph: 1.38, min: 10, max: 30 }); orbT.lock = 1;
    mesh(new THREE.BoxGeometry(24, 0.3, 8), M(0x26323f, { roughness: 0.9 }), 0, -1, 0);
    const grp = new THREE.Group(); scene.add(grp);
    const bulbG = new THREE.SphereGeometry(0.15, 10, 8), wireM = new THREE.MeshBasicMaterial({ color: 0x2a3a2a });
    const hue = [0xff5252, 0xffd740, 0x69f0ae, 0x40c4ff, 0xff80ab];
    const NB = 20;
    const NIGHTS = [
      { k: 4, T: 25, lam: 1 / 420, breaks: [] },
      { k: 16, T: 30, lam: 1 / 420, breaks: [10, 20] },
    ];
    let ni = 0, S; const res = [];
    side.innerHTML = `<div class="st">第 4 章暖身 · 廣場</div><h2 id="wH"></h2>
      <div class="task" id="wTask"></div>
      <div class="ctl" id="wModeC"><label>休息時間</label>${seg('wMode', [['off', '關燈省電'], ['on', '一直開著']], 'off')}</div>
      ${readouts([['wLit', '現在亮著'], ['wUp', '平均亮著的比例'], ['wFix', '換掉的燈泡'], ['wT', '剩下時間']])}
      <button class="go" id="wGo">開燈</button>`;
    let mode = 'off'; bindSeg('wMode', v => { mode = v; });
    function setup() {
      const N = NIGHTS[ni];
      grp.clear(); pickables.length = 0;
      S = { N, strs: [], t: 0, tt: 0, ph: 'ready', up: 0, fix: 0, rep: null, power: 0, nextBreak: 0 };
      const cols = N.k > 4 ? 4 : 2, rows = Math.ceil(N.k / cols), W = 16 / cols, H = 6 / rows;
      for (let s = 0; s < N.k; s++) {
        const cx = (s % cols - (cols - 1) / 2) * W, cy = 4.5 - Math.floor(s / cols) * H;
        const g = new THREE.Group(); g.position.set(cx, cy, 0); grp.add(g);
        const bulbs = [];
        for (let i = 0; i < NB; i++) {
          const u = i / (NB - 1), x = (u - 0.5) * (W - 0.8), y = -Math.sin(u * Math.PI) * 0.6;
          const m = new THREE.Mesh(bulbG, new THREE.MeshBasicMaterial({ color: 0x333333 })); m.userData.hue = hue[(i + s) % hue.length];
          m.position.set(x, y, 0); g.add(m); bulbs.push({ m, dead: 0 });
          if (i) { const p = bulbs[i - 1].m.position; const w = new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(x - p.x, y - p.y), 0.03, 0.03), wireM); w.position.set((x + p.x) / 2, (y + p.y) / 2 + 0.05, -0.02); w.rotation.z = Math.atan2(y - p.y, x - p.x); g.add(w); }
        }
        const hit = new THREE.Mesh(new THREE.BoxGeometry(W - 0.4, 1.4, 0.6), new THREE.MeshBasicMaterial({ visible: false })); hit.position.y = -0.3; g.add(hit);
        const st = { g, bulbs, hit }; S.strs.push(st);
        hit.userData.pick = () => repair(st);
        pickables.push(hit);
      }
      $('#wH').textContent = ni === 0 ? '第一晚' : '第二晚：燈串變成四倍';
      $('#wTask').innerHTML = ni === 0 ? `${N.k} 串燈，每串 ${NB} 顆，撐 ${N.T} 秒。` : `${N.k} 串燈，一共 ${N.k * NB} 顆。${N.T} 秒中間有兩次休息。先選休息時要不要關燈，再按「開燈」。`;
      $('#wModeC').style.display = N.breaks.length ? '' : 'none';
      $('#wMode').querySelectorAll('button').forEach(b => b.disabled = false);
      $('#wGo').disabled = false; $('#wGo').textContent = '開燈';
      setT('wFix', '0'); setT('wUp', '–'); setT('wT', N.T + ' 秒'); paint();
    }
    const dark = st => st.bulbs.some(b => b.dead);
    function powerOn(surge) {
      S.power = 1;
      if (surge) S.strs.forEach(st => st.bulbs.forEach(b => { if (Math.random() < 0.012) b.dead = 1; }));
      paint(); beep(500, 0.08);
    }
    function repair(st) {
      if (S.ph !== 'run' || S.rep || !dark(st)) return;
      S.rep = { st, t: 0 }; beep(800, 0.05);
    }
    function paint() {
      let lit = 0;
      S.strs.forEach(st => {
        const off = !S.power || dark(st); if (!off) lit++;
        st.bulbs.forEach((b, i) => { b.m.material.color.setHex(b.dead ? 0x111111 : off ? 0x3a3f46 : b.m.userData.hue); b.m.scale.setScalar(b.dead && S.rep && S.rep.st === st ? 1.6 : 1); });
      });
      const states = S.strs.map(st=>S.rep?.st===st?'維修':!S.power?'關':dark(st)?'暗':'亮');
      const key=states.join();
      if(S.indicators!==key){
        S.indicators=key;
        touchPanel('#wGo','lights','點暗掉的燈串換燈泡',states.length>4?4:2,
          states.map((state,i)=>[(i+1)+' '+state,S.power?()=>repair(S.strs[i]):null,
            state==='亮'?'lit':state==='暗'?'dark':'','第 '+(i+1)+' 串，'+state]),true);
      }
      setT('wLit', `${lit} / ${S.strs.length} 串`);
      return lit;
    }
    $('#wGo').onclick = () => {
      if (S.ph !== 'ready') return; S.ph = 'run'; $('#wGo').disabled = true;
      $('#wMode').querySelectorAll('button').forEach(b => b.disabled = true);
      powerOn(true);
    };
    function end() {
      S.ph = 'done'; const N = S.N, up = S.up / Math.max(0.01, S.tt);
      res.push(up);
      toast(ni === 0 ? `平均有 ${Math.round(up * 100)}% 的燈亮著。` : mode === 'off' ? `平均 ${Math.round(up * 100)}%。每次重新開燈，總有幾顆燈泡在那一下燒掉。` : `平均 ${Math.round(up * 100)}%。一直開著，少了開燈那一下的衝擊。`, 3200);
      ni++; laterRound(() => ni < NIGHTS.length ? setup() : warmDone(res[0] * 0.4 + res[1] * 0.6, '燈泡越多，平均每秒燒掉的就越多，一個人修不完。開燈那一下最容易燒，所以休息時與其關燈，不如一直開著。'), 3200);
    }
    setup();
    this.update = (dt) => {
      if (S.ph !== 'run') return;
      const N = S.N; S.t += dt;
      // 休息時間
      const br = N.breaks[S.nextBreak];
      if (br != null && S.t >= br) {
        if (!S.inBreak) { S.inBreak = 1; S.bt = 0; if (mode === 'off') { S.power = 0; toast('休息時間，關燈', 1200); } else toast('休息時間，燈繼續開著', 1200); }
        S.bt += dt;
        if (S.bt > 1.5) { S.inBreak = 0; S.nextBreak++; if (mode === 'off') powerOn(true); }
      }
      if (S.power) S.strs.forEach(st => st.bulbs.forEach(b => { if (!b.dead && Math.random() < N.lam * dt) { b.dead = 1; beep(200, 0.04, 'square', 0.02); } }));
      if (S.rep) {
        S.rep.t += dt;
        if (S.rep.t > 1.2) { S.rep.st.bulbs.forEach(b => { if (b.dead) { b.dead = 0; S.fix++; } }); S.rep = null; setT('wFix', S.fix); beep(1000, 0.06, 'triangle'); }
      }
      const lit = paint();
      if (!S.inBreak) { S.up += dt * lit / N.k; S.tt = (S.tt || 0) + dt; }
      setT('wUp', Math.round(S.up / Math.max(0.01, S.tt || 0) * 100) + '%'); setT('wT', Math.max(0, N.T - S.t).toFixed(0) + ' 秒');
      if (S.t >= N.T) end();
    };
  },
};
