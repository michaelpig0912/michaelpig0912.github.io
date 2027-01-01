// 標題、結局、主迴圈
const ERAS = [['前 2000', '算盤'], ['1822', '差分機'], ['1937', '邏輯閘'], ['1945', '真空管'], ['1948', '儲存程式'], ['1963', 'CMOS'], ['1981', '量子']];
function titleScene() {
  newScene(0xeef0f2); scene.fog = null;
  snapOrb({ x: 0, y: 1, z: 0, r: 17, th: 0, ph: 1.15, min: 6, max: 30, auto: 0.1 });
  const objs = [];
  const mk = [
    g => { for (let i = 0; i < 4; i++) mesh(new THREE.LatheGeometry([[0.02, -0.18], [0.32, -0.02], [0.32, 0.02], [0.02, 0.18]].map(([x, y]) => new THREE.Vector2(x, y)), 24), M(i % 2 ? 0xa5761c : 0x2b1a10), 0, 0.2 + i * 0.36, 0, g); mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.8, 8), M(0xc9ccd0), 0, 0.75, 0, g); },
    g => { const w = mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.18, 24), M(0xb88a2c, { metalness: 0.85, roughness: 0.3 }), 0, 0.8, 0, g); w.rotation.x = Math.PI / 2; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; mesh(new THREE.BoxGeometry(0.14, 0.14, 0.18), M(0xb88a2c, { metalness: 0.85 }), Math.cos(a) * 0.68, 0.8 + Math.sin(a) * 0.68, 0, g); } },
    g => { mesh(new THREE.BoxGeometry(0.8, 0.9, 0.6), M(0x1d1f22), 0, 0.6, 0, g); mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.5, 16), M(0xb87333, { metalness: 0.8 }), 0, 1.3, 0, g); },
    g => { mesh(new THREE.CylinderGeometry(0.28, 0.28, 1.1, 16), M(0xdde6ee, { transparent: true, opacity: 0.4 }), 0, 0.8, 0, g); mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.6, 8), M(0x331100, { emissive: 0xff7a22, emissiveIntensity: 2 }), 0, 0.8, 0, g); },
    g => { mesh(new THREE.BoxGeometry(1, 0.12, 1), M(0x22262b), 0, 0.5, 0, g); mesh(new THREE.BoxGeometry(0.5, 0.06, 0.5), M(0x8fa3d8, { metalness: 0.8, roughness: 0.2 }), 0, 0.59, 0, g); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) mesh(new THREE.BoxGeometry(0.06, 0.04, 0.22), M(0xd8dde2, { metalness: 0.9 }), -0.38 + i * 0.15, 0.45, s * 0.58, g); },
    g => { mesh(new THREE.BoxGeometry(0.5, 0.6, 0.22), M(0x1d1f22), 0, 1.0, 0, g); for (const x of [-0.15, 0, 0.15]) mesh(new THREE.BoxGeometry(0.06, 0.7, 0.04), M(0xd8dde2, { metalness: 0.9 }), x, 0.45, 0, g); },
    g => { mesh(new THREE.SphereGeometry(0.6, 32, 20), new THREE.MeshStandardMaterial({ color: 0x9fb3ff, transparent: true, opacity: 0.25 }), 0, 0.9, 0, g); const a = new THREE.Group(); a.position.y = 0.9; a.rotation.z = -0.8; g.add(a); mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.6, 8), M(0x2346d8), 0, 0.3, 0, a); },
  ];
  ERAS.forEach(([y, n], i) => {
    const a = (i - (ERAS.length - 1) / 2) * 0.33, g = new THREE.Group(); g.position.set(Math.sin(a) * 7, -0.4, -Math.cos(a) * 7 + 5); scene.add(g);
    mesh(new THREE.CylinderGeometry(0.85, 0.95, 0.4, 32), M(0xffffff, { roughness: 0.5 }), 0, -0.2, 0, g);
    mk[i](g); objs.push(g); label(`${y}　${n}`, g, [0, -0.85, 0]);
  });
  mesh(new THREE.CylinderGeometry(12, 12, 0.2, 64), M(0xdfe2e6), 0, -0.8, 0);
  G.cur = { update(dt, t) { objs.forEach((g, i) => g.rotation.y = Math.sin(t * 0.6 + i) * 0.5); } };
}
function title() {
  G.i = -1; G.key = null; drawRoute(); hideAna(); titleScene();
  side.innerHTML = `<div class="st">七個展廳 · 四千年</div><h2>算到盡頭</h2>
    <p>這個展覽照年代排了七台機器，從算盤、差分機、繼電器邏輯、真空管、儲存程式電腦、CMOS 電晶體，到量子電腦。</p>
    <p>每一章會先玩一個生活裡的小遊戲，像夜市收錢、修聖誕燈、照筆記本做菜，玩完再告訴你它對應哪一台機器，然後才走進展廳自己操作。</p>
    ${G.best.some(x => x != null) ? '<p style="margin:14px 0 0;font-size:13px;color:var(--mute)">最佳紀錄</p>' : ''}<div class="bars">${G.stages.map((s, i) => `<div><span>${i + 1}. ${s.name}</span><i style="width:${G.best[i] != null ? G.best[i] * 100 : 0}%"></i><em>${G.best[i] != null ? Math.round(G.best[i] * 100) : '–'}</em></div>`).join('')}</div>
    <button class="go" id="start">${G.scores.some(x => x != null) ? '再走一次' : '走進第一個展廳'}</button>
    <p style="font-size:13px;color:var(--mute)">每一章結束會遇到一位跟那台機器有關的人，可以玩一段他們的故事，收在右上角的「人物」。歷史事件收在「年表」。拖曳畫面可以旋轉視角。</p>`;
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
  G.i = G.stages.length; G.key = null; drawRoute(); hideAna(); titleScene(); orbT.auto = 0.2;
  const avg = G.scores.reduce((a, b) => a + (b || 0), 0) / G.stages.length;
  side.innerHTML = `<div class="st">展覽結束</div><h2>你的計算史</h2>
    <div class="ro"><div><small>平均分數</small><b>${Math.round(avg * 100)}</b></div><div><small>解鎖年表</small><b>${G.seen.size} 則</b></div></div>
    <div class="bars">${G.stages.map((s, i) => `<div><span>${s.name}</span><i style="width:${(G.scores[i] || 0) * 100}%"></i><em>${Math.round((G.scores[i] || 0) * 100)}</em></div>`).join('')}</div>
    <button class="go" id="again">再走一次</button><button class="go alt" id="arch">看年表</button>`;
  $('#again').onclick = Journey.head;
  $('#arch').onclick = showArchive;
  modal(`<div class="k">展覽結束</div><h3>${avg > 0.85 ? '七台都順利算完' : avg > 0.6 ? '大部分都算出來了' : '有幾台還可以再試試'}</h3>
    <p>你撥過算盤、設定過差分機、用開關拼出加法器、搶修過 ENIAC、寫過組合語言、用電晶體搭過 CMOS 邏輯閘，最後讓兩顆量子位元糾纏在一起。</p>
    <p>用來算的東西一路從珠子換成齒輪、繼電器、真空管、電晶體，最後換成量子態。</p>`,
    [{ t: '看年表', f: showArchive }, { t: `人物冊（${STORY.met.size}/${STORY.list.length}）`, f: showPeople }, { t: '好', main: 1 }]);
};
let last = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const paused = (STORY.on || $('#modal').classList.contains('show')) && G.i >= 0 && G.i < G.stages.length;
  if (G.cur && G.cur.update && !paused) { try { G.cur.update(dt, now / 1000); } catch (e) { console.error(e); G.cur = null; toast('出了點錯：' + e.message, 5000); } }
  applyOrb(dt); updLabels(); R.render(scene, cam); requestAnimationFrame(loop);
}
$('#loading').remove();
title();
Journey.setup();
requestAnimationFrame(loop);
