// 第 4 章：真空管的 ENIAC → 電晶體
G.stages.push({
  name: '真空管', place: '電子的年代', title: '一萬八千根會燒壞的燈泡',
  intro: `<p>真空管裡沒有會動的零件，用柵極電壓控制電子流就能當開關，切換只要微秒，比繼電器快上千倍。</p>
  <p>1945 年完成的 ENIAC 有 17,468 根真空管，重約 27 公噸，佔滿一整個房間，每秒能做 5,000 次加法。它的第一份工作是幫美國陸軍算火砲的彈道表。</p>
  <p>麻煩的是真空管會燒壞，壞一根整台就會算錯。這一章你是 ENIAC 的維修員，機器在算的時候，看到熄掉的管子就點它換掉，讓彈道在時間內算完。</p>`,
  hist: [
    ['1904', '真空二極體', 'John Ambrose Fleming 發明真空二極體；1906 年 Lee de Forest 加上柵極做出三極管，幾年後大家才發現它能放大訊號。'],
    ['1943', '巨人電腦', '英國布萊切利園的 Colossus 用約 1,600 到 2,400 根真空管破解德軍的 Lorenz 密碼，但戰後被列為機密長達數十年。'],
    ['1946', 'ENIAC 公開亮相', 'ENIAC 算出一顆砲彈的彈道只花了 20 秒，比砲彈在空中飛行的 30 秒還快。'],
  ],
  init() {
    newScene(0x23272c); scene.fog = new THREE.Fog(0x23272c, 20, 50);
    snapOrb({ x: 0, y: 2.2, z: 0, r: 15, th: 0.15, ph: 1.32, min: 7, max: 26 });
    const NX = 12, NY = 5, tubes = [];
    const panel = M(0x1a1c1f, { metalness: 0.4, roughness: 0.6 });
    mesh(new THREE.BoxGeometry(NX * 0.9 + 1, NY * 1.25 + 1, 0.4), panel, 0, 2.3, -0.6);
    const glassG = new THREE.CylinderGeometry(0.22, 0.22, 0.85, 16), domeG = new THREE.SphereGeometry(0.22, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) {
      const g = new THREE.Group(); g.position.set((i - (NX - 1) / 2) * 0.9, 0.3 + j * 1.25, 0); scene.add(g);
      const glassMat = M(0xdde6ee, { transparent: true, opacity: 0.35, roughness: 0.05 });
      mesh(glassG, glassMat, 0, 0, 0, g); mesh(domeG, glassMat, 0, 0.42, 0, g);
      const fil = mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.45, 8), M(0x331100, { emissive: 0xff7a22, emissiveIntensity: 1.6 }), 0, 0.05, 0, g);
      mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.18, 16), M(0x2a2a2a), 0, -0.5, 0, g);
      const t = { g, fil, dead: false, glass: glassMat };
      g.userData.pick = () => fix(t); pickables.push(g); tubes.push(t);
    }
    const lamp = new THREE.PointLight(0xff9a50, 1.2, 18); lamp.position.set(0, 3, 4); scene.add(lamp);
    label('ENIAC 的一個累加器面板（示意）', new THREE.Vector3(0, 7.2, 0));
    // 電晶體與 IC 展示（第二階段）
    const tr = new THREE.Group(); tr.position.set(0, 2.5, 2.2); tr.visible = false; scene.add(tr);
    mesh(new THREE.CylinderGeometry(0.4, 0.4, 0.55, 24), M(0x9aa1a8, { metalness: 0.9, roughness: 0.25 }), 0, 0, 0, tr);
    [-0.15, 0, 0.15].forEach(x => mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 6), M(0xd8dde2, { metalness: 0.9 }), x, -0.85, 0, tr));
    const trLab = label('', tr, [0, 1, 0]); trLab.hidden = true;

    let S;
    const cfg = { need: 100, limit: 45 };
    function setup() {
      S = { t: 0, prog: 0, run: false, done: false, fixed: 0, failed: 0, stall: 0, phase: 'eniac', rate: 0.35 };
      tubes.forEach(t => { t.dead = false; t.fil.material.emissiveIntensity = 1.6; t.glass.color.setHex(0xdde6ee); });
      side.innerHTML = `<div class="st">第 4 章 · ENIAC 維修班</div><h2>1946 年 · 算一條彈道</h2>
        <div class="task">在 <b>${cfg.limit} 秒</b>內把彈道表算完。有管子熄滅時，機器會停下來等你換好。<small>（時間經過大幅壓縮：真實的 ENIAC 一開始大約每天壞好幾根，經過改良後降到約兩天一根。）</small></div>
        ${readouts([['tP', '彈道進度'], ['tT', '剩餘時間'], ['tF', '已更換'], ['tS', '因故障停機']])}
        <button class="go" id="tGo">通電開機</button>
        <div class="why">真空管會壞，主要是燈絲燒斷：開機、關機時的溫度劇烈變化最傷燈絲，所以 ENIAC 的工程師乾脆盡量不關機，還把燈絲的電壓調低，延長壽命。</div>`;
      tubePanel();
      $('#tGo').onclick = () => { if (!S.run && !S.done) { S.run = true; $('#tGo').disabled = true; beep(120, .4, 'sawtooth'); } };
    }
    // A bank selector keeps all sixty tubes reachable without sixty tiny buttons.
    function tubePanel() {
      const key=(S.row??0)+'/'+tubes.map(t=>t.dead?'1':'0').join('')+S.run;
      if(key===S.panel)return;
      S.panel=key;
      S.row??=0;
      const bank=r=>Array.from({length:NX},(_,i)=>tubes[i*NY+NY-1-r]);
      touchPanel('#tGo','bank','選擇真空管列',5,
        Array.from({length:NY},(_,i)=>['第'+(i+1)+'列',()=>{S.row=i;tubePanel()},S.row===i?'selected':'',
          '第 '+(i+1)+' 列，'+(bank(i).some(t=>t.dead)?'有管子熄滅':'全亮')]),true);
      const buttons=$('#touch-bank .touch-grid').children;
      for(let i=0;i<NY;i++){
        const off=bank(i).some(t=>t.dead);
        buttons[i].textContent='第'+(i+1)+'列'+(off?' ▼':'');
        if(off&&S.row!==i)buttons[i].className='dark';
      }
      touchPanel('#touch-bank','tubes','點熄滅的真空管換新',4,
        bank(S.row).map((tube,i)=>[(i+1)+(tube.dead?' 暗':' 亮'),S.run?()=>{fix(tube);tubePanel()}:null,
          tube.dead?'dark':'lit','第 '+(S.row+1)+' 列第 '+(i+1)+' 支，'+(tube.dead?'熄滅':'亮')]),true);
    }
    function fix(t) {
      if (!S.run || !t.dead || S.phase !== 'eniac') return;
      t.dead = false; t.fil.material.emissiveIntensity = 1.6; t.glass.color.setHex(0xdde6ee); S.fixed++; beep(880, .05, 'triangle');
    }
    setup();
    this.update = (dt, now) => {
      tubes.forEach((t, i) => { if (!t.dead) t.fil.material.emissiveIntensity = 1.4 + Math.sin(now * 13 + i) * 0.12; });
      if (S.phase === 'tr') { tr.rotation.y += dt; return; }
      if (!S.run) return;
      S.t += dt;
      if (Math.random() < dt * (S.rate + S.t * 0.02)) {
        const alive = tubes.filter(t => !t.dead); const t = alive[Math.floor(Math.random() * alive.length)];
        if (t) { t.dead = true; t.fil.material.emissiveIntensity = 0; t.glass.color.setHex(0x6a6058); beep(90, .2, 'square', 0.04); }
      }
      // Count new failures in this tick too. A dark tube must pause the machine
      // even when the remaining computation would otherwise end this frame.
      tubePanel();
      if (tubes.some(t => t.dead)) S.stall += dt; else S.prog += dt * 3.4;
      setT('tP', Math.min(100, S.prog).toFixed(0) + ' %'); setT('tT', Math.max(0, cfg.limit - S.t).toFixed(1) + ' s'); setT('tF', S.fixed); setT('tS', S.stall.toFixed(1) + ' s');
      if (S.prog >= cfg.need || S.t >= cfg.limit) { S.run = false; S.done = true; tubePanel();phase2(S.prog >= cfg.need); }
    };
    function phase2(ok) {
      const sc = ok ? clamp(1 - Math.max(0, S.t - 32) / 26, 0.5, 1) : clamp(S.prog / cfg.need * 0.6, 0.1, 0.6);
      S.score = sc; S.ok = ok;
      toast(ok ? `算完了，花了 ${S.t.toFixed(1)} 秒` : '時間到，彈道還沒算完', 2600);
      laterRound(() => {
        S.phase = 'tr'; tr.visible = true; trLab.hidden = false; trLab.el.textContent = '一顆點接觸電晶體大小的開關';
        tubes.forEach(t => t.g.visible = false);
        snapOrb({ x: 0, y: 2.4, z: 2.2, r: 5, th: 0.4, ph: 1.2, min: 2, max: 20 });
        side.innerHTML = `<div class="st">第 4 章 · 1947 年 12 月</div><h2>電晶體登場</h2>
          <p>貝爾實驗室的 Bardeen、Brattain 與 Shockley 用一塊鍺晶體做出了電晶體。它做的事和真空管一樣（用小訊號控制大電流），但不需要燈絲、不必預熱、幾乎不會燒壞，而且可以做得非常小。</p>
          <div class="bars">
            <div><span>繼電器</span><i style="width:100%;background:#8a9097"></i><em>~10 ms</em></div>
            <div><span>真空管</span><i style="width:55%;background:#a5761c"></i><em>~1 µs</em></div>
            <div><span>早期電晶體</span><i style="width:35%"></i><em>~0.1 µs</em></div>
            <div><span>今日晶片</span><i style="width:6%"></i><em>~10 ps</em></div>
          </div>
          <p style="font-size:13px;color:var(--mute)">長條是開關切換時間的對數示意。</p>
          <p>1958 年 TI 的 Jack Kilby、1959 年 Fairchild 的 Robert Noyce，先後把多個電晶體做在同一塊半導體上，Noyce 的做法連導線也一起做在晶片表面，這就是積體電路。之後開關就不用一顆一顆焊，整片做出來就好。</p>
          <button class="go" id="tNext">繼續</button>`;
        $('#tNext').onclick = end;
      }, 2400);
    }
    const end = () => finish(S.score, [['彈道是否算完', S.ok ? 1 : S.prog / cfg.need], ['維修效率', S.score]],
      `<p>你換了 ${S.fixed} 根管子，機器因故障停了 ${S.stall.toFixed(1)} 秒。早期電腦很常壞，元件越多，總有一個會壞的機率就越高。</p>
      <p>另一個麻煩是，ENIAC 的程式是用電線和開關接出來的，換一個問題，就要好幾個人花上幾天重新拉線、撥開關。負責這件事的是六位女性程式設計師：Kay McNulty、Betty Jennings、Betty Snyder、Marlyn Wescoff、Fran Bilas 與 Ruth Lichterman。<br>下一章講的，就是怎麼不用重新接線就能換程式。</p>`,
      [['1947', '電晶體', 'Bardeen 和 Brattain 在 12 月做出點接觸電晶體，Shockley 隨後提出接面電晶體。三人因此獲得 1956 年諾貝爾物理獎。'],
       ['1959', '平面製程積體電路', 'Noyce 採用 Jean Hoerni 的平面製程，讓積體電路可以大量製造。另一款遊戲「一粒沙的千層樓」裡的產線，就是從這裡開始的。']]);
  },
});
