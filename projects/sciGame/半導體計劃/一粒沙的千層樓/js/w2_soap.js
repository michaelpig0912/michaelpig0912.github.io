// 暖身 2：肥皂膜的顏色 → 熱氧化層的干涉色
G.stages[1].warm = {
  title: '在對的顏色按下快門',
  hint: '空白鍵或點畫面拍照',
  intro: `<p>鐵圈浸一下肥皂水再拿起來，上面會有一片會變色的膜。膜裡的水一直往下流，膜越來越薄，顏色就一圈一圈從上往下換。</p>
  <p>你是攝影師，客戶要一張指定顏色的照片。等膜中央準星裡的顏色變成目標顏色，按下快門。</p>
  <p>同一種顏色會出現好幾次，越厚的那幾輪顏色越淡。右邊的色帶標出目標是第幾次出現的那個顏色。膜薄到變黑就會破。</p>`,
  map: [
    ['肥皂膜', '晶圓表面的 SiO₂ 氧化層'],
    ['膜一直變薄', '氧化層在爐裡一直長厚（方向相反，物理相同）'],
    ['顏色來自膜前後兩面的反射光互相干涉', '用的是同一個公式，折射率從 1.33 換成 1.46'],
    ['同一個顏色出現好幾輪', '比色卡上同色有多個厚度，要搭配爐管時間判斷是第幾輪'],
    ['準星中央的顏色', '工程師拿晶圓對著日光燈看顏色'],
    ['按快門的時機', '決定什麼時候把晶圓拉出爐管'],
  ],
  limit: '肥皂膜兩面都是空氣，薄到一個程度，兩道反射光會互相抵消，看起來是黑的。氧化層底下是矽，反射的相位條件不一樣，所以很薄的氧化層看起來是矽本身的銀灰色，不會變黑。',
  init() {
    const L = newScene(0x0f1317); scene.fog = null; L.hemi.intensity = 0.4;
    snapOrb({ x: 0, y: 0, z: 0, r: 9.5, th: 0.12, ph: 1.5, min: 6, max: 16 }); orbT.lock = 1;
    const ring = mesh(new THREE.TorusGeometry(2.6, 0.08, 12, 80), M(0xb8bec6, { metalness: 0.9, roughness: 0.25 }), 0, 0, 0);
    mesh(new THREE.CylinderGeometry(0.07, 0.07, 3, 10), M(0xb8bec6, { metalness: 0.9, roughness: 0.25 }), 0, -4.1, 0);
    label('鐵圈上的肥皂膜', ring, [2.6, 2.4, 0]);
    const N = 128, cv = document.createElement('canvas'); cv.width = cv.height = N; const cx = cv.getContext('2d'); const img = cx.createImageData(N, N);
    const tex = new THREE.CanvasTexture(cv); tex.encoding = THREE.sRGBEncoding;
    const film = mesh(new THREE.CircleGeometry(2.55, 64), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.96, side: THREE.DoubleSide }), 0, 0, 0);
    const cross = mesh(new THREE.RingGeometry(0.22, 0.27, 40), new THREE.MeshBasicMaterial({ color: 0xffffff }), 0, 0, 0.02);
    // 顏色查表：0–1200 nm
    const LUT = []; for (let d = 0; d <= 1200; d += 5) LUT.push(PHYS.soap(d).map(v => Math.round(PHYS.enc(v) * 255)));
    const col = d => LUT[clamp(Math.round(d / 5), 0, LUT.length - 1)];
    const rounds = [
      { d: 325, tip: '金黃色' }, { d: 250, tip: '天藍色' }, { d: 200, tip: '深紫色' },
    ];
    let ri = 0, S; const res = [];
    side.innerHTML = `<div class="st">第 2 站暖身 · 攝影棚</div><h2>肥皂膜攝影</h2>
      <div class="task" id="wTask"></div>
      <div class="sw"><div id="wTg">目標</div><div id="wNow">準星現在</div></div>
      <p style="font-size:14px;color:var(--mute);margin-bottom:2px">膜的顏色順序（左邊厚 → 右邊薄，時間往右走）</p>
      <canvas id="wStrip" style="width:100%;height:44px;display:block;border-radius:4px"></canvas>
      <button class="go" id="wShot">拍照（空白鍵）</button>
      ${readouts([['wRd', '回合'], ['wSc', '上一張']])}`;
    function strip(markD) {
      const [x, w, h] = hidpi($('#wStrip')); x.clearRect(0, 0, w, h);
      for (let i = 0; i < w; i++) { const d = 950 * (1 - i / w); x.fillStyle = `rgb(${col(d)})`; x.fillRect(i, 0, 1.5, h - 12); }
      const mx = (1 - markD / 950) * w; x.fillStyle = '#16181b'; x.beginPath(); x.moveTo(mx, h - 12); x.lineTo(mx - 7, h); x.lineTo(mx + 7, h); x.fill();
    }
    function setup() {
      const r = rounds[ri];
      S = { t: 0, d: 980, shot: false, popped: false, cool: 0 };
      $('#wTask').innerHTML = `第 ${ri + 1} 張：客戶要中央是<b>${r.tip}</b>的照片。看色帶，目標是箭頭指的那一次。`;
      $('#wTg').style.background = `rgb(${col(r.d)})`;
      setT('wRd', `${ri + 1} / ${rounds.length}`);
      strip(r.d); film.visible = true; film.scale.set(1, 1, 1);
    }
    function shoot() {
      if (!S || S.shot || S.popped) return;
      S.shot = true; beep(1200, 0.05, 'square'); beep(600, 0.12);
      const err = Math.abs(S.d - rounds[ri].d), sc = Math.exp(-err / 30);
      res.push(sc); setT('wSc', Math.round(sc * 100));
      toast(sc > 0.8 ? '就是這個顏色' : sc > 0.4 ? '顏色有點偏' : '這不是客戶要的顏色', 1400);
      flash = 1; next();
    }
    let flash = 0;
    const next = () => laterRound(() => { ri++; if (ri < rounds.length) setup(); else { const avg = res.reduce((a, b) => a + b, 0) / rounds.length; warmDone(avg, `三張照片平均準確度 ${Math.round(avg * 100)}%。`); } }, 1300);
    $('#wShot').onclick = shoot;
    G.ptr = { down: shoot };
    G.key = (e, d) => { if (d && e.code === 'Space') { e.preventDefault(); shoot(); } };
    setup();
    this.update = (dt, t) => {
      if (flash > 0) { flash -= dt * 2.5; scene.background.setRGB(0.06 + flash, 0.07 + flash, 0.09 + flash); }
      if (!S || S.shot || S.popped) return;
      S.t += dt;
      S.d = 980 * Math.exp(-S.t / 7.5);
      // 膜上下厚度不同：水往下流，下方較厚；再加一點漩渦
      const d = img.data;
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        const u = i / N * 2 - 1, v = 1 - j / N * 2;
        const sw = 0.05 * Math.sin(u * 5 + t * 1.3 + v * 3) + 0.03 * Math.sin(v * 9 - t * 2);
        const th = S.d * (1 - 0.75 * v + 0.25 * v * v) * (1 + sw * (1 - Math.abs(v)));
        const c = col(th), k = (j * N + i) * 4; d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255;
      }
      cx.putImageData(img, 0, 0); tex.needsUpdate = true;
      $('#wNow').style.background = `rgb(${col(S.d)})`;
      if (S.d < 15) { S.popped = true; film.visible = false; beep(300, 0.15, 'triangle'); toast('啵！膜破了，錯過了', 1400); res.push(0); setT('wSc', 0); next(); }
    };
  },
};
