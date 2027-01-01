// 人物故事：每個人一段可以動手的小場景
const STORY = { list: [], met: new Set(), on: false, unit: '站' };
function story(d) { STORY.list.push(d); }
const storyFor = i => STORY.list.find(d => d.st === i);
const storyIni = d => d.ini || _ini(d.name);
const _ini = n => /[A-Za-z]/.test(n) ? n.split(/[\s.]+/).filter(w => /^[A-Z]/.test(w)).map(w => w[0]).filter((_, i, a) => i === 0 || i === a.length - 1).join('') : n[0];

(() => {
  const css = document.createElement('style');
  css.textContent = `
#sto{position:fixed;inset:0;background:rgba(10,12,14,.76);display:none;align-items:flex-start;justify-content:center;padding:max(10px,4vh) 10px 10px;z-index:40}
#sto.show{display:flex}
#sto .sb{background:#faf9f6;color:#16181b;border-radius:8px;width:min(760px,100%);max-height:100%;overflow:auto;padding:12px 16px 16px;box-shadow:0 20px 60px rgba(0,0,0,.4)}
#sto .shd{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;margin-bottom:8px}
#sto .sk{font-size:13px;color:#0f6e8c;font-weight:700}
#sto .sn{font-size:20px;font-weight:700;line-height:1.3}
#sto .sx{border:1px solid #c5cad0;background:#fff;color:#16181b;border-radius:4px;min-width:40px;min-height:40px;font-size:16px}
#sto canvas{width:100%;aspect-ratio:16/9;display:block;border-radius:6px;background:#1d2024;touch-action:none;user-select:none}
#sto .say{font-size:16px;line-height:1.7;margin:10px 0 0;min-height:3.2em}
#sto .say p{margin:0 0 8px}
#sto .hint{display:block;color:#9a5b00;font-size:15px;margin-top:2px}
#sto .sbt{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
#sto .sbt button{border:1px solid #9aa1a8;background:#fff;color:#16181b;border-radius:4px;padding:8px 16px;min-height:42px;font-size:15px}
#sto .sbt button.on{background:#16181b;color:#fff;border-color:#16181b}
#sto .sbt button:disabled{opacity:.35;cursor:default}
.pav{flex:0 0 auto;width:52px;height:52px;border-radius:50%;background:#0f6e8c;color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:19px;letter-spacing:.02em}
.pcard{display:flex;gap:12px;align-items:center;margin:4px 0 10px}
.pcard small{display:block;color:#5c636b;font-size:14px}
#sto .also{font-size:14px;color:#5c636b;border-top:1px solid #d3d7db;padding-top:8px}
.pgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px;margin-top:12px}
.pc{display:flex;gap:10px;align-items:center;text-align:left;border:1px solid #d3d7db;background:#fff;color:#16181b;border-radius:6px;padding:10px;min-height:72px}
.pc small{display:block;color:#5c636b;font-size:13px;line-height:1.45;margin-top:2px}
.pc.lock{opacity:.55}.pc.lock .pav{background:#9aa1a8}
.stt{display:flex;gap:12px;align-items:center;border:1px solid #d3d7db;border-left:4px solid #0f6e8c;border-radius:4px;padding:10px 12px;margin:14px 0 4px;background:#fff}
.stt small{display:block;color:#5c636b;font-size:14px}`;
  document.head.appendChild(css);
  const el = document.createElement('div'); el.id = 'sto';
  el.innerHTML = `<div class="sb"><div class="shd"><div><div class="sk"></div><div class="sn"></div></div><button class="sx" aria-label="關閉">✕</button></div><canvas></canvas><div class="say"></div><div class="sbt"></div></div>`;
  document.body.appendChild(el);
  const cv = el.querySelector('canvas'), say = el.querySelector('.say'), bt = el.querySelector('.sbt');
  const W = 640, H = 360;
  let V = null, back = null, raf = 0, last = 0, pressed = false;
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); pressed = true; try { cv.setPointerCapture(e.pointerId); } catch (_) {} const [x, y] = pos(e); V && V.down && V.down(x, y); V && V.move && V.move(x, y, true); });
  cv.addEventListener('pointermove', e => { const [x, y] = pos(e); V && V.move && V.move(x, y, pressed); });
  const up = e => { if (!pressed) return; pressed = false; const [x, y] = pos(e); V && V.up && V.up(x, y); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  el.querySelector('.sx').onclick = () => close();

  function mk(d) {
    const c = cv.getContext('2d');
    const v = {
      W, H, c, t: 0, d, draw: null, down: null, move: null, up: null,
      say(h) { say.innerHTML = h; },
      btns(a) {
        bt.innerHTML = '';
        a.forEach(([t, f, o = {}]) => { const b = document.createElement('button'); b.textContent = t; if (o.on) b.className = 'on'; if (o.dis) b.disabled = true; b.onclick = () => { beep(700, .04); f(b); }; bt.appendChild(b); });
      },
      font(sz, bold) { c.font = `${bold ? '700 ' : ''}${sz}px "Noto Sans TC","PingFang TC","Microsoft JhengHei",system-ui,sans-serif`; },
      txt(s, x, y, sz = 14, col = '#e8e6e1', al = 'left', bold = false) { v.font(sz, bold); c.fillStyle = col; c.textAlign = al; c.textBaseline = 'middle'; c.fillText(s, x, y); },
      rect(x, y, w, h, f, s, lw = 1) { if (f) { c.fillStyle = f; c.fillRect(x, y, w, h); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.strokeRect(x, y, w, h); } },
      rr(x, y, w, h, r, f, s, lw = 1) { c.beginPath(); c.roundRect ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } },
      circ(x, y, r, f, s, lw = 1) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, Math.PI * 2); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } },
      line(p, s, lw = 2) { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.strokeStyle = s; c.lineWidth = lw; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); },
      poly(p, f, s, lw = 1) { c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); if (f) { c.fillStyle = f; c.fill(); } if (s) { c.strokeStyle = s; c.lineWidth = lw; c.stroke(); } },
      done() { done(d); },
    };
    return v;
  }
  function frame(now) {
    if (!STORY.on) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    const pw = Math.round(r.width * dpr), ph = Math.round(r.height * dpr);
    if (pw && (cv.width !== pw || cv.height !== ph)) { cv.width = pw; cv.height = ph; }
    const c = V.c; c.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0);
    c.fillStyle = '#1d2024'; c.fillRect(0, 0, W, H);
    V.t += dt;
    try { V.draw && V.draw(c, dt); } catch (e) { console.error(e); V.draw = null; }
    raf = requestAnimationFrame(frame);
  }
  function card(d) {
    return `<div class="pcard"><div class="pav">${storyIni(d)}</div><div><b style="font-size:18px">${d.name}</b><small>${d.zh ? d.zh + '．' : ''}${d.life ? d.life + '．' : ''}${d.role}</small></div></div>
      ${d.card.map(p => `<p>${p}</p>`).join('')}${d.also ? `<p class="also">${d.also}</p>` : ''}`;
  }
  function done(d) {
    const first = !STORY.met.has(d.id);
    STORY.met.add(d.id); typeof persist === 'function' && persist();
    V.down = V.move = V.up = null;
    beep(880, .12, 'triangle');
    say.innerHTML = card(d);
    V.btns([['再玩一次', () => open(d.id, back)], [back ? '回去' : '關閉', close, { on: 1 }]]);
    if (first) toast(`收進人物冊：${d.name}（${STORY.met.size}/${STORY.list.length}）`, 2600);
  }
  function open(id, bk) {
    const d = STORY.list.find(x => x.id === id); if (!d) return;
    back = bk || null;
    cancelAnimationFrame(raf);
    el.querySelector('.sk').textContent = d.when;
    el.querySelector('.sn').textContent = d.name + (d.zh ? '　' + d.zh : '');
    say.innerHTML = ''; bt.innerHTML = '';
    V = mk(d);
    el.classList.add('show'); STORY.on = true; el.querySelector('.sb').scrollTop = 0;
    d.play(V);
    last = performance.now(); raf = requestAnimationFrame(frame);
  }
  function close() {
    el.classList.remove('show'); STORY.on = false; cancelAnimationFrame(raf); V = null;
    const b = back; back = null; b && b();
  }
  STORY.open = open; STORY.close = close; STORY.card = card;
})();

function storyTease(i) {
  const d = storyFor(i); if (!d) return '';
  return `<div class="stt"><div class="pav">${storyIni(d)}</div><div><b>${d.name}</b>${STORY.met.has(d.id) ? '　<small style="display:inline">已收進人物冊</small>' : ''}<small>${d.when}．${d.hook}</small></div></div>`;
}
function storyBtn(i) {
  const d = storyFor(i); if (!d) return [];
  return [{ t: STORY.met.has(d.id) ? '再看人物故事' : '人物故事', f: () => STORY.open(d.id, () => modal(...modal.last)) }];
}
function showPeople() {
  const L = STORY.list.slice().sort((a, b) => a.st - b.st);
  modal(`<div class="k">已認識 ${STORY.met.size} / ${L.length} 位</div><h3>人物冊</h3><p>每過一${STORY.unit}，結果畫面會出現一位跟那一${STORY.unit}有關的人。玩完他的故事就會收進來，之後可以在這裡重玩。</p>
    <div class="pgrid">${L.map(d => STORY.met.has(d.id)
      ? `<button class="pc" data-sid="${d.id}"><span class="pav">${storyIni(d)}</span><span><b>${d.name}</b><small>${d.when}．${d.hook}</small></span></button>`
      : `<div class="pc lock"><span class="pav">?</span><span><b>還沒遇到</b><small>第 ${d.st + 1} ${STORY.unit}之後出現</small></span></div>`).join('')}</div>`,
    [{ t: '關閉', main: 1 }]);
  document.querySelectorAll('#card [data-sid]').forEach(b => b.onclick = () => { $('#modal').classList.remove('show'); STORY.open(b.dataset.sid, showPeople); });
}
{ const b = document.getElementById('btnPpl'); if (b) b.onclick = showPeople; }
