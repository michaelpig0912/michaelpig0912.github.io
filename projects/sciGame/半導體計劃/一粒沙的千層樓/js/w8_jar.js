// 暖身 8：轉不開的果醬瓶，淋熱水 → 熱膨脹不匹配（CTE）、熱衝擊
G.stages[7].warm = {
  title: '轉不開的果醬瓶',
  hint: '按住按鈕淋熱水，再按「轉轉看」',
  intro: `<p>果醬瓶的蓋子卡死了，怎麼轉都轉不開。阿嬤說：拿熱水淋一下蓋子就好。</p>
  <p>金屬蓋薄，受熱快，熱膨脹係數也比玻璃大。蓋子一熱就往外撐開一點點，螺紋就鬆了。可是熱水淋到冰冷的玻璃上，玻璃可能會裂。</p>
  <p>一共三瓶，每瓶的蓋子和溫度都不一樣。轉失敗會扣分，弄破瓶子這瓶就沒分。</p>`,
  map: [
    ['金屬瓶蓋（熱膨脹係數大）', '有機封裝基板，約 17 ppm/K'],
    ['玻璃瓶（熱膨脹係數小）', '矽晶片，約 2.6 ppm/K'],
    ['卡住的螺紋', '把兩者接在一起的錫球'],
    ['淋熱水後蓋子撐開幾十微米', '溫度一變，兩種材料伸縮量不同，錫球被拉扯'],
    ['滾水沖冰玻璃會裂', '溫差太大太快，熱應力讓晶片或錫球裂開'],
  ],
  limit: '開瓶要的就是讓蓋子鬆開。晶片封裝剛好相反，每次開機關機都會這樣熱脹冷縮，錫球不能鬆也不能裂。所以要挑材料、填底膠，讓這幾十微米的差距不要全壓在錫球上。',
  init() {
    newScene(0xd9cdb8); scene.fog = null;
    snapOrb({ x: 0, y: 1.6, z: 0, r: 10, th: 0.35, ph: 1.2, min: 6, max: 16 }); orbT.lock = 1;
    mesh(new THREE.BoxGeometry(16, 0.3, 9), M(0xb08a5e, { roughness: 0.8 }), 0, -0.15, 0);
    const jar = mesh(new THREE.CylinderGeometry(1.25, 1.25, 2.6, 48, 1, true), new THREE.MeshStandardMaterial({ color: 0xcfe6ef, transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0.1, side: THREE.DoubleSide }), 0, 1.3, 0);
    const jam = mesh(new THREE.CylinderGeometry(1.15, 1.15, 2.1, 40), M(0x8e1b2a, { roughness: 0.35 }), 0, 1.08, 0);
    const lidM = M(0xc8ccd0, { metalness: 0.85, roughness: 0.3 });
    const lid = mesh(new THREE.CylinderGeometry(1.33, 1.33, 0.42, 48), lidM, 0, 2.78, 0);
    for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2; mesh(new THREE.BoxGeometry(0.05, 0.36, 0.06), lidM, Math.cos(a) * 1.34, 0, Math.sin(a) * 1.34, lid).rotation.y = -a; }
    label('瓶蓋', lid, [1.9, 0.3, 0]); label('玻璃瓶', jar, [-1.9, -0.3, 0]);
    const crack = new THREE.Group(); scene.add(crack); crack.visible = false;
    for (let i = 0; i < 7; i++) beam(new THREE.Vector3(Math.sin(i) * 0.3, 0.5 + i * 0.28, 1.27), new THREE.Vector3(Math.sin(i + 1) * 0.3 + 0.1, 0.78 + i * 0.28, 1.27), 0.015, new THREE.MeshBasicMaterial({ color: 0xffffff }), crack);
    // 水柱
    const drops = []; const dropM = new THREE.MeshStandardMaterial({ color: 0x9fd3f0, transparent: true, opacity: 0.7, roughness: 0.1 });
    for (let i = 0; i < 60; i++) { const d = mesh(new THREE.SphereGeometry(0.07, 8, 6), dropM, 0, -5, 0); drops.push({ m: d, life: 0 }); }
    const kettle = mesh(new THREE.CylinderGeometry(0.5, 0.7, 0.9, 24), M(0x2f3e46, { metalness: 0.5 }), 2.3, 4.4, 0);
    const steam = []; const stM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.25 });
    for (let i = 0; i < 14; i++) { const m = mesh(new THREE.SphereGeometry(0.18, 8, 6), stM, 0, -5, 0); steam.push({ m, life: Math.random() }); }
    const R_MM = 40, GAP = 20; // 瓶口半徑 mm、要鬆開需要的間隙 µm
    const JARS = [
      { tip: '鐵蓋草莓醬，放在室溫', lid: '鐵蓋', aL: 12, T: 22 },
      { tip: '鋁蓋蜂蜜，放在室溫', lid: '鋁蓋', aL: 23, T: 22 },
      { tip: '鐵蓋橘子醬，剛從冰箱拿出來', lid: '鐵蓋', aL: 12, T: 5 },
    ];
    const AG = 9; // 玻璃
    let ji = 0, S; const res = [];
    side.innerHTML = `<div class="st">第 8 站暖身 · 廚房</div><h2>開瓶</h2>
      <div class="task" id="wTask"></div>
      ${sl('wW', '熱水溫度', 40, 98, 1, 70, '°C')}
      <div class="ctl"><label>淋哪裡（按住）</label><div class="seg"><button id="wLid">淋瓶蓋</button><button id="wGlass">淋瓶身</button></div></div>
      ${readouts([['wTl', '瓶蓋溫度'], ['wTg', '玻璃溫度'], ['wGap', '蓋子撐開'], ['wNeed', '要鬆開需要']])}
      <button class="go" id="wGo">轉轉看</button>
      <div class="why">撐開量 ≈ 瓶口半徑 × (α蓋 × 蓋子升溫 − α玻璃 × 玻璃升溫)。玻璃也熱起來的話，它跟著脹大，間隙就沒了。</div>`;
    let water = 70; bindSl('wW', null, v => { water = v; });
    let pour = null;
    holdBtn('wLid', v => { pour = v ? 'lid' : pour === 'lid' ? null : pour; });
    holdBtn('wGlass', v => { pour = v ? 'glass' : pour === 'glass' ? null : pour; });
    const gap = () => R_MM * 1000 * (JARS[ji].aL * 1e-6 * (S.Tl - JARS[ji].T) - AG * 1e-6 * (S.Tg - JARS[ji].T));
    function setup() {
      const j = JARS[ji];
      S = { Tl: j.T, Tg: j.T, fail: 0, stress: 0, ph: 'play', spin: 0 };
      crack.visible = false; lid.position.y = 2.78; lid.rotation.y = 0; lid.visible = true;
      $('#wTask').innerHTML = `第 ${ji + 1} 瓶（${ji + 1}/${JARS.length}）：${j.tip}。${j.lid}的熱膨脹係數約 ${j.aL} ppm/K，玻璃約 ${AG}。`;
      setT('wNeed', GAP + ' µm'); $('#wGo').disabled = false;
    }
    $('#wGo').onclick = () => {
      if (S.ph !== 'play') return;
      if (gap() >= GAP) { S.ph = 'open'; S.spin = 0; beep(880, 0.15, 'triangle'); toast(`蓋子撐開了 ${gap().toFixed(0)} µm，轉開了！`, 2200); }
      else { S.fail++; beep(160, 0.2, 'sawtooth'); lid.rotation.y = 0.04; laterRound(() => lid.rotation.y = 0, 120); toast(gap() < 2 ? '紋風不動。' : `還差一點，現在只撐開 ${Math.max(0, gap()).toFixed(0)} µm。`, 1800); }
    };
    function next(sc, why) {
      res.push(sc);
      laterRound(() => { ji++; if (ji < JARS.length) setup(); else warmDone(res.reduce((a, b) => a + b, 0) / JARS.length, why); }, 2400);
    }
    setup();
    this.update = (dt, t) => {
      const j = JARS[ji];
      if (S.ph === 'play') {
        // 金屬蓋薄、導熱好：幾秒就跟上水溫；玻璃厚、導熱差：慢很多。熱也會從蓋子慢慢傳到瓶口
        if (pour === 'lid') { S.Tl += (water - S.Tl) * Math.min(1, dt / 1.2); S.Tg += (water - S.Tg) * Math.min(1, dt / 40); }
        if (pour === 'glass') {
          S.Tg += (water - S.Tg) * Math.min(1, dt / 7); S.Tl += (water - S.Tl) * Math.min(1, dt / 10);
          // 熱衝擊：水和玻璃溫差太大
          const dT = water - S.Tg; if (dT > 55) S.stress += (dT - 55) * dt * 0.06; else S.stress = Math.max(0, S.stress - dt * 0.3);
          if (S.stress > 1) { S.ph = 'crack'; crack.visible = true; beep(1400, 0.05, 'square'); laterRound(() => beep(900, 0.08, 'square'), 60); toast('啪！滾燙的水沖在冷玻璃上，瓶身裂了。', 2600); next(0, '金屬蓋薄、膨脹得多，熱水只淋蓋子就夠了。淋到玻璃，它也跟著脹大，間隙反而變小；冰過的玻璃碰到滾水還會裂。'); }
        }
        S.Tl += (22 - S.Tl) * dt / 25; S.Tg += (22 - S.Tg) * dt / 90;
        // 熱也會慢慢傳進玻璃
        S.Tg += (S.Tl - S.Tg) * dt / 60;
      }
      if (S.ph === 'open') {
        S.spin += dt; lid.rotation.y = S.spin * 4; lid.position.y = 2.78 + S.spin * 0.9;
        if (S.spin > 1.4) { S.ph = 'done'; lid.visible = false; next(clamp(1 - S.fail * 0.25, 0, 1), '金屬蓋薄、膨脹得多，熱水只淋蓋子就夠了。鋁蓋膨脹係數大，溫水就能開；冰過的玻璃碰到滾水會裂，要嘛用溫一點的水，要嘛只淋蓋子。'); }
      }
      const g = gap();
      setT('wTl', S.Tl.toFixed(0) + ' °C'); setT('wTg', S.Tg.toFixed(0) + ' °C'); setT('wGap', Math.max(0, g).toFixed(0) + ' µm');
      const ge = $('#wGap'); if (ge) ge.style.color = g >= GAP ? 'var(--ok)' : '';
      const hot = clamp((S.Tl - 20) / 70, 0, 1); lidM.color.setRGB(0.78 + hot * 0.2, 0.8 - hot * 0.15, 0.82 - hot * 0.3);
      lid.scale.set(1 + Math.max(0, g) / 400, 1, 1 + Math.max(0, g) / 400);
      // 水柱與蒸氣
      const tgt = pour === 'lid' ? [0.4, 3.05, 0.3] : pour === 'glass' ? [0.6, 1.9, 1.1] : null;
      kettle.rotation.z = tgt ? 0.7 : 0.2;
      drops.forEach((d, i) => {
        if (d.life <= 0) { if (tgt && Math.random() < dt * 60) { d.life = 1; d.m.position.set(1.8, 4.1, 0); d.v = [(tgt[0] - 1.8) / 0.35, (tgt[1] - 4.1) / 0.35, (tgt[2]) / 0.35]; } else { d.m.position.y = -5; return; } }
        d.life -= dt * 2.6; d.m.position.x += d.v[0] * dt; d.m.position.y += d.v[1] * dt; d.m.position.z += d.v[2] * dt;
        if (d.m.position.y < 0.05) d.life = 0;
      });
      steam.forEach(s => {
        s.life += dt * 0.5; if (s.life > 1) { s.life = 0; s.m.position.set((Math.random() - 0.5) * 2, 2.9, (Math.random() - 0.5) * 2); }
        s.m.visible = water > 60 && (pour || S.Tl > 45); s.m.position.y += dt * 0.8; s.m.scale.setScalar(0.5 + s.life);
      });
    };
  },
};
