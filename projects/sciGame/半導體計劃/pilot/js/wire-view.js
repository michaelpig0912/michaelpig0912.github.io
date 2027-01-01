/* 桌上型電路試驗板。各路徑和開關的狀態直接來自當前兩個輸入。 */
(function(A) {
  'use strict';
  const W=A.rules.wire;
  function diagram(wire) {
    const path=[
      'M2 13h8m0 0 9-6m0 6h8l9-6m0 6h8',
      'M2 13h6V5h10l8-4m0 4h11v16H26m0 0v-1m-8 1 8-5m-8 5H8v-8m29 0h7',
      'M2 13h7l8-8h12l8 8h7M17 21h12'
    ][wire];
    const contacts=[[[10,13],[19,13],[27,13],[36,13]],[[18,5],[26,5],[18,21],[26,21]],[[17,5],[29,5],[17,21],[29,21]]][wire];
    return `<svg class="circuit-diagram" width="44" height="25" viewBox="0 0 46 26" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
      <path d="${path}"/>${contacts.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="1.95" fill="currentColor" stroke="none"/>`).join('')}
    </svg>`;
  }
  function device(type,lit) {
    const ink='#101e32',gold=lit?'#ffcb40':'#a0b6c7',shade=lit?'#f39b16':'#738ea6';
    const rays=`<g stroke="#ffda55" stroke-width="5" fill="none">
      <path d="m15 14 7 8m64-8-7 8M7 40l8 2m79-2-8 2M50 2v7"/></g>`;
    const devices={
      source:`<rect x="15" y="17" width="69" height="69" rx="13" fill="#7494ae"/>
        <rect x="15" y="12" rx="13" width="69" height="68" fill="#b3d5e6"/>
        <rect x="24" y="21" width="51" height="50" rx="8" fill="#244662"/>
        <path d="M55 26 33 49h13l-3 17 22-25H52Z" fill="#ffd147" stroke="#ffe581" stroke-width="2"/>
        <path d="M31 21h24M15 55V34" stroke="white" stroke-width="3"/>`,
      bell:`${lit?rays:''}<g class="${lit?'ding':''}">
        <circle cx="50" cy="26" r="8" fill="${shade}"/>
        <circle cx="50" cy="78" r="10" fill="${shade}"/>
        <path d="M19 72c13-9 0-40 25-46 20-5 31 10 31 26q0 14 6 20Z" fill="${gold}"/>
        <path d="M65 32q5 10 4 18t-9 19h17q-3-4-4-17 0-12-8-20" fill="${shade}" stroke="none"/>
        <path d="M18 68q27-5 64 0c7 2 6 12-2 12H20c-9 0-9-10-2-12Z" fill="${gold}"/>
        <path d="M35 47q1-10 10-12M22 72h14" stroke="#fff9ce" fill="none" stroke-width="4"/>
      </g>`,
      safe:`<rect x="16" y="76" rx="3" width="15" height="13" fill="#728da4"/>
        <rect x="69" y="76" rx="3" width="15" height="13" fill="#728da4"/>
        <rect x="9" y="15" width="82" height="66" rx="11" fill="#769dbf"/>
        <rect x="17" y="23" width="66" height="49" rx="5" fill="#1e354a"/>
        ${lit?'<path d="M59 61h5l4-8h8l4 13H54Z" fill="#ffcf36"/><path d="M80 8v9m13-4-6 6" stroke="#f8d243" stroke-width="4"/>':''}
        <g transform="${lit?'translate(-5 0) skewY(-6) scale(.72 1.13)':''}">
          <rect x="17" y="23" width="66" height="49" rx="5" fill="#ace1e9"/>
          <path d="M25 31h27" stroke="#e7faf6" stroke-width="4"/>
          <circle cx="45" cy="49" r="14" fill="#416580"/>
          <path d="M45 39v19m-8-14 16 10m0-10-16 10" stroke="#b3e1ee" stroke-width="3"/>
          <circle cx="45" cy="49" r="4" fill="${gold}" stroke-width="2"/>
          <rect x="65" y="37" width="9" height="22" rx="4" fill="${lit?'#50e7a3':'#fc7665'}" stroke-width="3"/>
        </g>`,
      lamp:`${lit?rays:''}<rect x="41" y="75" width="18" height="17" rx="7" fill="#6f8b9f"/>
        <path d="M36 69C36 58 23 57 23 39a27 27 0 0 1 54 0c0 18-13 19-13 30Z" fill="${gold}"/>
        <path d="M56 16q20 7 10 31c-3 8-11 10-13 21h9c0-14 13-13 13-30q-1-17-19-22" fill="${shade}" stroke="none"/>
        <path d="M35 37q0-10 10-13" fill="none" stroke="#fff" stroke-width="6"/>
        <path d="m45 68-5-23 7 6 4-6 4 6 6-6-6 23" fill="none" stroke="${lit?'#f68c00':'#51697c'}" stroke-width="3.5"/>
        <rect x="34" y="66" rx="5" width="32" height="18" fill="#9db5cc"/>
        <path d="M36 75h28m-21 4h9" stroke-width="3"/>`
    };
    return `<svg aria-hidden="true" viewBox="0 0 100 98" stroke="${ink}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round">${devices[type]}</svg>`;
  }
  // 中間兩個開關是可聚焦的 HTML 按鈕。導線採相同比例座標，小螢幕仍能直接切換。
  function routes(wire,pair) {
    const a=pair>>1,b=pair&1,lit=W.output(wire,pair);
    const segment=(d,on)=>`<path d="${d}" class="cable-base"/><path d="${d}" class="cable${on?' live':''}"/>${on?`<path d="${d}" class="spark"/>`:''}`;
    let middle;
    if(wire===1) {
      middle=segment('M178 96V49Q178 42 185 42H615Q622 42 622 49V96',a)+
        segment('M178 96V143Q178 150 185 150H615Q622 150 622 143V96',b);
    } else if(wire===2) {
      // 配置相反的兩個雙投開關。上下兩條線互不相連。
      const ends=[36,156];
      middle=segment('M178 96H242',lit)+segment('M558 96H622',lit)+
        ends.map((y,i)=>segment(`M349 ${y}H451`,a!==i && b===i)).join('')+
        segment(`M242 96H304L349 ${ends[1-a]}`,lit)+segment(`M451 ${ends[b]} 496 96H558`,lit);
    } else middle=segment('M178 96H622',lit);
    const dots=wire===1?[[178,96],[622,96]]:wire===2?[[349,36],[451,36],[349,156],[451,156]]:[];
    return `<svg class="cables" viewBox="0 0 800 224" aria-hidden="true" preserveAspectRatio="none">
      ${segment('M720 112V195Q720 205 710 205H90Q80 205 80 195V112',lit)}
      ${segment('M80 96H178',lit)}${middle}${segment('M622 96H720',lit)}
      ${dots.map(([x,y])=>`<path class="joint" d="M${x} ${y}h.01"/>`).join('')}
    </svg>`;
  }
  A.wireArt={diagram,device,routes};
})(Arcade);
