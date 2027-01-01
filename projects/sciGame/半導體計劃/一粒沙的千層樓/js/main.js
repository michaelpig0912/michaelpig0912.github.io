// 標題、結局、主迴圈
function titleScene() {
  newScene(0x1b1e22); scene.fog = null;
  snapOrb({ x: 0, y: 1.2, z: 0, r: 14, th: 0.4, ph: 1.05, min: 6, max: 30, auto: 0.12 });
  const w = mesh(new THREE.CylinderGeometry(4.5, 4.5, 0.06, 96), M(0x9aa2b0, { metalness: 0.9, roughness: 0.18 }), 0, 0, 0);
  const a = 0.62, o = new THREE.Object3D(), list = [];
  for (let i = -8; i <= 8; i++) for (let j = -8; j <= 8; j++) { const x = i * a, z = j * a; if (Math.hypot(Math.abs(x) + a / 2, Math.abs(z) + a / 2) < 4.4) list.push([x, z]); }
  const dies = new THREE.InstancedMesh(new THREE.BoxGeometry(a * 0.92, 0.03, a * 0.92), M(0xffffff, { metalness: 0.5, roughness: 0.2 }), list.length);
  const col = new THREE.Color();
  list.forEach(([x, z], i) => { o.position.set(x, 0.05, z); o.updateMatrix(); dies.setMatrixAt(i, o.matrix); const d = 90 + 40 * Math.hypot(x, z) + 30 * Math.sin(x * 1.3); col.setRGB(...PHYS.filmLinear(d)); dies.setColorAt(i, col); });
  scene.add(dies);
  // 千層樓：中央晶粒上方的多層導線
  const tower = new THREE.Group(); scene.add(tower);
  const L = 14;
  for (let k = 0; k < L; k++) {
    const s = 0.55 + k * 0.03, h = 0.06 + k * 0.012;
    const slab = mesh(new THREE.BoxGeometry(s, h, s), M(k % 2 ? 0xc8783c : 0x7fb6d6, { transparent: true, opacity: k % 2 ? 0.95 : 0.45, metalness: k % 2 ? 0.7 : 0.1, roughness: 0.3 }), 0, 0.1 + k * 0.2, 0, tower);
    slab.userData.k = k;
  }
  const sand = [];
  for (let i = 0; i < 60; i++) sand.push(mesh(new THREE.IcosahedronGeometry(rnd(0.03, 0.08), 0), M(0xd8c39a, { roughness: 0.9 }), rnd(-6, 6), rnd(0, 8), rnd(-6, 6)));
  const glow = new THREE.PointLight(0xff8a3c, 1.2, 12); glow.position.set(0, 4, 0); scene.add(glow);
  G.cur = { update(dt, t) { sand.forEach((s, i) => { s.position.y -= dt * (0.4 + i % 5 * 0.1); s.rotation.x += dt; if (s.position.y < 0.1) s.position.y = 8; }); tower.children.forEach(s => s.position.y = 0.1 + s.userData.k * (0.2 + 0.02 * Math.sin(t * 0.8 + s.userData.k * 0.3))); } };
}
function title() {
  G.i = -1; G.key = null; drawRoute(); hideAna(); titleScene();
  side.innerHTML = `<div class="st">一張流程卡 · 八個站點</div><h2>從沙子到晶片</h2>
    <p>一顆手機晶片要經過上千道製程步驟，花上兩到三個月。這裡挑了最重要的八站，做成可以自己動手的版本。</p>
    <p>每一站會先玩一個生活裡的小遊戲，像拉麥芽糖、拍肥皂泡、噴漆、挖沙坑，玩完再告訴你它對應哪一道製程，然後才進機台。機台上的旋鈕都是照真的物理公式在算。</p>
    ${G.best.some(x => x != null) ? '<p style="margin:14px 0 0;font-size:13px;color:var(--mute)">最佳紀錄</p>' : ''}<div class="bars">${G.stages.map((s, i) => `<div><span>${i + 1}. ${s.name}</span><i style="width:${G.best[i] != null ? G.best[i] * 100 : 0}%"></i><em>${G.best[i] != null ? Math.round(G.best[i] * 100) : '–'}</em></div>`).join('')}</div>
    <button class="go" id="start">${G.scores.some(x => x != null) ? '再跑一批' : '拿起晶圓，開始'}</button>
    <p style="font-size:13px;color:var(--mute)">每站都會給分數，最後換算成良率。每過一站會遇到一位跟那一站有關的人，可以玩一段他的故事，收在右上角的「人物」。歷史事件收在「年表」。</p>`;
  Journey.titleTools();
  if (G.best.some(x => x != null) || G.warm.some(x=>x!=null) || STORY.met.size || G.seen.size) {
    const r = document.createElement('button'); r.textContent = '清除所有進度';
    r.style.cssText = 'background:none;border:0;padding:4px 0;color:var(--mute);text-decoration:underline;font-size:13px;min-height:32px';
    r.onclick = () => modal('<h3>清除所有進度？</h3><p>這款遊戲的旅程、練習、最佳分數、年表和人物冊都會清空，沒辦法復原。</p>', [{ t: '取消' }, { t: '清除', main: 1, f: resetProgress }]);
    side.appendChild(r);
  }
}
G.end = () => {
  if(Journey.practiceOnly || G.scores.length!==G.stages.length || !G.scores.every(Number.isFinite))return;
  document.body.dataset.state='report';
  G.i = G.stages.length; G.key = null; drawRoute(); hideAna();
  newScene(0x1b1e22); scene.fog = null;
  snapOrb({ x: 0, y: 0.2, z: 0, r: 13, th: 0.5, ph: 0.9, min: 5, max: 24, auto: 0.15 });
  const f = G.final || { D0: 0.3, Y: 0.5, goodN: 0, total: 0, prod: 0, opt: { n: '—' } };
  // 封裝好的晶片
  mesh(new THREE.BoxGeometry(4, 0.3, 4), M(0x1d4b3a, { roughness: 0.6 }), 0, 0, 0);
  for (let i = 0; i < 18; i++) for (let j = 0; j < 18; j++) mesh(new THREE.SphereGeometry(0.06, 8, 6), M(0xd8dde2, { metalness: 0.9, roughness: 0.2 }), -1.8 + i * 0.212, -0.18, -1.8 + j * 0.212);
  const die = mesh(new THREE.BoxGeometry(2, 0.12, 2), M(0xffffff, { metalness: 0.7, roughness: 0.15 }), 0, 0.22, 0);
  die.material.color.setRGB(...PHYS.filmLinear(110));
  const lid = mesh(new THREE.BoxGeometry(3.2, 0.06, 3.2), M(0xc6ccd2, { metalness: 0.9, roughness: 0.25, transparent: true, opacity: 0.35 }), 0, 0.5, 0);
  label('你的晶粒', die, [0, 0.5, 0]); label('封裝基板與錫球', new THREE.Vector3(1.8, -0.2, 2), [0, 0, 0]);
  G.cur = { update(dt, t) { lid.position.y = 0.6 + Math.sin(t) * 0.1; } };
  const avg = G.scores.reduce((a, b) => a + (b || 0), 0) / G.stages.length;
  side.innerHTML = `<div class="st">出貨</div><h2>這批完成了</h2>
    <div class="ro"><div><small>平均站點分數</small><b>${Math.round(avg * 100)}</b></div><div><small>缺陷密度 D₀</small><b>${f.D0.toFixed(3)}</b></div><div><small>針測良率</small><b>${(f.Y * 100).toFixed(1)}%</b></div><div><small>可賣產品</small><b>${Math.round(f.prod)}</b></div></div>
    <div class="bars">${G.stages.map((s, i) => `<div><span>${s.name}</span><i style="width:${(G.scores[i] || 0) * 100}%"></i><em>${Math.round((G.scores[i] || 0) * 100)}</em></div>`).join('')}</div>
    <button class="go" id="again">再跑一批</button><button class="go alt" id="arch">看年表（${G.seen.size} 則）</button>`;
  $('#again').onclick = Journey.head;
  $('#arch').onclick = showArchive;
  modal(`<div class="k">出貨報告</div><h3>${f.Y > 0.6 ? '這批良率不錯' : f.Y > 0.3 ? '能賣，但老闆在皺眉' : '這批大概要報廢一大半'}</h3>
    <p>你把一把沙子變成了 ${f.total} 顆晶粒，其中 ${f.goodN} 顆通過測試（${f.opt.n}）。${G.pkg ? (G.pkg.ok ? '封裝後也撐過了 1,000 次冷熱循環，可以出貨。' : '可惜封裝在冷熱循環裡沒撐住，這批要先回去改封裝。') : ''}真正的晶圓廠每個月要做幾萬片，每道製程還有幾十個參數要顧。</p>
    <p>1965 年 Gordon Moore 預測，晶片上的元件數每年會翻倍（1975 年修正為每兩年）。1971 年的 4004 有 2,300 顆電晶體，現在一顆晶片有上千億顆，中間幾十年，工程師大多是在你剛剛玩過的這幾站上慢慢往前推。</p>`,
    [{ t: '看年表', f: showArchive }, { t: `人物冊（${STORY.met.size}/${STORY.list.length}）`, f: showPeople }, { t: '好', main: 1 }]);
};

// 主迴圈
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const paused = (STORY.on || $('#modal').classList.contains('show')) && G.i >= 0 && G.i < G.stages.length;
  if (G.cur && G.cur.update && !paused) {
    try { G.cur.update(dt, now / 1000); } catch (e) { console.error(e); G.cur = null; toast('出了點錯：' + e.message, 5000); }
  }
  applyOrb(dt); updLabels(); R.render(scene, cam);
  requestAnimationFrame(loop);
}
$('#loading').remove();
title();
Journey.setup();
requestAnimationFrame(loop);
