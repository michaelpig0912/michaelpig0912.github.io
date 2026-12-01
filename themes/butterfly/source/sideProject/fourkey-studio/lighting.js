'use strict';
const rainbowStops=['#ff818c','#ffb16a','#f5df79','#8edbac','#61cdd4','#81a7ff','#b99af2','#ed91c7'];
function rgbAt(p,i,time){
  if(p.mode!=='cycle' && p.mode!=='rainbow')return p.colors[i];
  const stops=p.mode==='cycle'?p.colors:rainbowStops;
  const phase=((time%8)/8*stops.length+[0,1,3,2][i]*stops.length/8)%stops.length;
  const k=Math.floor(phase),f=phase-k,mix=f*f*(3-2*f);
  const a=parseInt(stops[k].slice(1),16),b=parseInt(stops[(k+1)%stops.length].slice(1),16);
  let result=0;
  for(const shift of [16,8,0]){
    const left=(a>>shift)&255,right=(b>>shift)&255;
    result=(result<<8)|Math.round(left+(right-left)*mix);
  }
  return '#'+result.toString(16).padStart(6,'0');
}
function lightGain(mode,depth,time){
  if(mode==='off')return 0;
  if(mode==='reactive')return .12+.88*depth/100;
  if(mode==='breath')return .55-.45*Math.cos(time*2);
  return 1;
}
let lastCornerPaint=-Infinity;
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
function paintCorners(now){
  const corners=$('cornerLights');
  if(corners.hidden || now-lastCornerPaint<1/30)return;
  lastCornerPaint=now;
  for(let i=0;i<4;i++){
    const c=rgbAt(profile,i,reducedMotion.matches?0:now);
    corners.children[i].style.setProperty('--corner-tint',c);
  }
}
function showPalette(){
  const p=profile,custom=p.mode==='cycle',rainbow=p.mode==='rainbow',strip=$('paletteStrip');
  $('cyclePreset').hidden=!custom;
  strip.hidden=!custom&&!rainbow;
  $('cornerLights').hidden=strip.hidden;lastCornerPaint=-Infinity;
  if(!strip.hidden){
    const stops=custom?p.colors:rainbowStops;
    strip.style.background='linear-gradient(100deg,'+[...stops,stops[0]].join(',')+')';
  }
  const fixed=p.mode==='steady', disabled=rainbow || p.mode==='off';
  $('colors').hidden=disabled;
  $('perKeyColors').hidden=fixed;
  $('colorModeHelp').textContent=rainbow?'柔和彩虹使用內建色盤。要分別選四顆燈色，請切換到各鍵固定色。':
    p.mode==='off'?'燈光已關閉。切換到各鍵固定色即可設定。':
    custom?'四色在每顆燈之間循環，不是每鍵固定色。顏色先存為草稿，寫入後生效。':
    'K1～K4 可各自選色；亮度和燈效是四鍵共用。按「寫入鍵盤」後生效。';
}
