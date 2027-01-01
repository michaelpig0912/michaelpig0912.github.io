// 物理模型：薄膜干涉顏色、Deal–Grove、離子佈植射程、擴散
const PHYS = (() => {
  // CIE 1931 色彩匹配函數（Wyman, Sloan & Shirley 2013 多瓣高斯近似）
  const g = (x, m, s1, s2) => { const t = (x - m) / (x < m ? s1 : s2); return Math.exp(-0.5 * t * t); };
  const xb = l => 1.056 * g(l, 599.8, 37.9, 31) + 0.362 * g(l, 442, 16, 26.7) - 0.065 * g(l, 501.1, 20.4, 26.2);
  const yb = l => 0.821 * g(l, 568.8, 46.9, 40.5) + 0.286 * g(l, 530.9, 16.3, 31.1);
  const zb = l => 1.217 * g(l, 437, 11.8, 36) + 0.681 * g(l, 459, 26, 13.8);
  // 矽的折射率（可見光，取實部）
  const siN = [[400, 5.57], [450, 4.67], [500, 4.3], [550, 4.08], [600, 3.94], [650, 3.85], [700, 3.78], [780, 3.71]];
  const nSi = l => { for (let i = 1; i < siN.length; i++) if (l <= siN[i][0]) { const [a, na] = siN[i - 1], [b, nb] = siN[i]; return na + (nb - na) * (l - a) / (b - a); } return 3.71; };
  const toRGB = (X, Y, Z) => [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.204 * Y + 1.057 * Z];
  // 反射率：空氣 / 薄膜(n1, 厚 d) / 矽，正向入射
  function R(l, d, n1, sub) {
    const n2 = sub || nSi(l), r01 = (1 - n1) / (1 + n1), r12 = (n1 - n2) / (n1 + n2);
    const b2 = 4 * Math.PI * n1 * d / l, c = Math.cos(b2), s = Math.sin(b2);
    const nr = r01 + r12 * c, ni = -r12 * s, dr = 1 + r01 * r12 * c, di = -r01 * r12 * s;
    return (nr * nr + ni * ni) / (dr * dr + di * di);
  }
  let W = null;
  function filmLinear(d, n1 = 1.46, gain = 1.9, sub) {
    let X = 0, Y = 0, Z = 0, x0 = 0, y0 = 0, z0 = 0;
    for (let l = 380; l <= 780; l += 5) { const r = R(l, d, n1, sub); X += r * xb(l); Y += r * yb(l); Z += r * zb(l); x0 += xb(l); y0 += yb(l); z0 += zb(l); }
    if (!W) W = toRGB(1, 1, 1).map((v, i) => v); // 白點校正（等能光源）
    const c = toRGB(X / y0, Y / y0, Z / y0);
    const w = toRGB(x0 / y0, 1, z0 / y0);
    return c.map((v, i) => Math.max(0, Math.min(1, v / w[i] * gain)));
  }
  const enc = v => v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
  const soap = d => filmLinear(d, 1.33, 9, 1); // 肥皂膜：兩面都是空氣
  const css = c => `rgb(${c.map(v => Math.round(enc(v) * 255)).join(',')})`;
  const filmCSS = d => { const c = filmLinear(d).map(v => Math.round(enc(v) * 255)); return `rgb(${c[0]},${c[1]},${c[2]})`; };

  // Deal–Grove（Si (100)）。回傳厚度 µm；t 單位小時
  const kB = 8.617e-5;
  function dg(wet, Tc) {
    const kT = kB * (Tc + 273.15);
    const B = wet ? 386 * Math.exp(-0.78 / kT) : 772 * Math.exp(-1.23 / kT);
    const BA = (wet ? 1.63e8 : 6.23e6) / 1.68 * Math.exp(-(wet ? 2.05 : 2.0) / kT);
    const A = B / BA, tau = wet ? 0 : (0.025 * 0.025 + A * 0.025) / B; // 乾氧：等效初始 25 nm
    return { A, B, tau, x: t => (-A + Math.sqrt(A * A + 4 * B * (t + tau))) / 2, t: x => (x * x + A * x) / B - tau };
  }

  // 離子佈植射程（nm），E 為 keV；以 SRIM 表格擬合之冪次近似
  const ION = {
    B: { name: '硼 B⁺', m: 11, type: 'p', Rp: E => 3.6 * Math.pow(E, 0.98), dR: Rp => 0.42 * Rp + 2, D0: 0.76, Ea: 3.46 },
    P: { name: '磷 P⁺', m: 31, type: 'n', Rp: E => 1.25 * Math.pow(E, 1.0), dR: Rp => 0.45 * Rp + 1, D0: 3.85, Ea: 3.66 },
    As: { name: '砷 As⁺', m: 75, type: 'n', Rp: E => 1.35 * Math.pow(E, 0.82), dR: Rp => 0.34 * Rp + 0.6, D0: 0.66, Ea: 3.44 },
  };
  const Dif = (ion, Tc) => ion.D0 * Math.exp(-ion.Ea / (kB * (Tc + 273.15))); // cm²/s
  return { filmLinear, filmCSS, soap, css, enc, dg, ION, Dif, R };
})();
if (typeof module !== 'undefined') module.exports = PHYS;
