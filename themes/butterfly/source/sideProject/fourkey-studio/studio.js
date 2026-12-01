'use strict';
const $ = id => document.getElementById(id);
const defaults = {keys:[[4],[22],[7],[9]],frames:Array(5).fill(''),clips:Array.from({length:5},()=>[]),colors:['#ad9bff','#8bdac0','#ffad91','#a4c8f6'], mode:'rainbow',brightness:35,threshold:45,title:'FOUR KEY',bitmap:''};
const names = new Map();
'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach((s,i)=>names.set(4+i,s));
'1234567890'.split('').forEach((s,i)=>names.set(30+i,s));
['Enter','Esc','Backspace','Tab','Space'].forEach((s,i)=>names.set(40+i,s));
for(let i=0;i<12;i++) names.set(58+i,'F'+(i+1));
['→','←','↓','↑'].forEach((s,i)=>names.set(79+i,s));
['Ctrl','Shift','Alt','Win/⌘','右 Ctrl','右 Shift','右 Alt','右 Win/⌘'].forEach((s,i)=>names.set(224+i,s));
const chordName=chord=>chord.map(k=>names.get(k)).join('+') || '僅螢幕';
let profile=structuredClone(defaults);
function usable(p){
  return p && p.keys?.length===4 && p.keys.every(ch=>Array.isArray(ch) && ch.every(k=>names.has(k)) && new Set(ch).size===ch.length && ch.filter(k=>k<224).length<=6) &&
    p.frames?.length===5 && p.frames.every(f=>typeof f==='string' && (!f || /^[A-Za-z0-9+/]{342}==$/.test(f) || /^[A-Za-z0-9+/]{1366}==$/.test(f))) &&
    validClips(p) && p.colors?.length===4 && p.colors.every(c=>/^#[0-9a-f]{6}$/i.test(c)) &&
    ['reactive','steady','breath','off','cycle','rainbow'].includes(p.mode) && Number.isInteger(p.threshold) &&
    p.threshold>=15 && p.threshold<=90 && Number.isInteger(p.brightness) && p.brightness>=0 &&
    p.brightness<=70 && typeof p.title==='string' && p.title.length<=16;
}
try {
  let p=JSON.parse(localStorage.getItem('fourkey-r9-draft-006'))?.profile || JSON.parse(localStorage.getItem('fourkey-r9-v4')) || JSON.parse(localStorage.getItem('fourkey-r9-v3'));
  if(!p){p=upgradeDraft(JSON.parse(localStorage.getItem('fourkey-r9-v2')));}
  if(!usable(p)){
    p=JSON.parse(localStorage.getItem('fourkey-r9-v1'));
    if(p){p.keys=p.keys.map(k=>[k]);p.frames=Array(5).fill('');p=upgradeDraft(p);}
  }
  if(usable(p))profile=p;
}catch{}
const say = msg => {
  $('message').textContent=msg;
  $('oledActionStatus').textContent=msg==='尚未儲存'?'有尚未儲存的變更。':msg;
};
const sim=[new Set(),new Set(),new Set(),new Set()];
const depth=[0,0,0,0], live=[0,0,0,0], raw=[0,0,0,0], pressed=[false,false,false,false];
let connected=false, activePort=null, reader=null, writer=null, sequence=0, step=-1, busy=false;
let onDevice=null, calibrated=false, oledPresent=false;
let automaticMedia=false,newStorageMode=false,nativeOLED=false, mediaLimit=0, uploadChunk=0;
const requests=new Map();
const panel=$('panel'), ctx=panel.getContext('2d',{willReadFrequently:true});
const titleCanvas=document.createElement('canvas');
titleCanvas.width=128;titleCanvas.height=32;
const titleCtx=titleCanvas.getContext('2d',{willReadFrequently:true});
let bitmap='';
function drawTitle(){
  titleCtx.fillStyle='black';titleCtx.fillRect(0,0,128,32);
  titleCtx.fillStyle='white'; titleCtx.textAlign='center';titleCtx.textBaseline='middle';
  let size=21;
  do {titleCtx.font='bold '+size+'px "Microsoft JhengHei",sans-serif';size--;}
  while(titleCtx.measureText(profile.title).width>122 && size>=5);
  titleCtx.fillText(profile.title,64,16,124);
  const pix=titleCtx.getImageData(0,0,128,32), bytes=new Uint8Array(512);
  for(let y=0;y<32;y++)for(let x=0;x<128;x++){
    const pos=4*(y*128+x), on=pix.data[pos]>=128;
    if(on) bytes[(y>>3)*128+x]|=1<<(y%8);
    pix.data[pos]=pix.data[pos+1]=pix.data[pos+2]=on?255:0;
  }
  titleCtx.putImageData(pix,0,0);bitmap=btoa(String.fromCharCode(...bytes));
}
function drawPanel(){
  const frame=currentArtwork();
  if(frame){ctx.imageSmoothingEnabled=false;ctx.drawImage(frame,0,0,128,64);return;}
  ctx.fillStyle='#000';ctx.fillRect(0,0,128,64);ctx.drawImage(titleCanvas,0,0);
  ctx.fillStyle='#fff';
  depth.forEach((v,i)=>{
    const x=6+31*i;ctx.fillRect(x,41,24,1);ctx.fillRect(x,46,24,1);
    ctx.fillRect(x,41,Math.ceil(24*v/100),6);
    if(pressed[i])ctx.fillRect(x,51,24,2);
  });
}
function element(tag,cls){const e=document.createElement(tag);if(cls)e.className=cls;return e;}
const swatches=[], chordEditors=[], pickers=[], meters=[];
let selectedKey=0;
const keyRadios=[];
function selectKey(i,editArtwork=true){
  selectedKey=i;
  keyRadios[i].checked=true;
  chordEditors.forEach((_,n)=>{
    $('key'+n).closest('.binding').hidden=n!==i;
  });
  if(editArtwork)$('artSlot').value=String(i+1);
  showEditor();
}
for(let i=0;i<4;i++){
  const key='K'+(i+1), swatch=element('i','swatch');
  const tile=element('label','keytile'),radio=element('input'),face=element('span','tileface');
  const keyName=element('b'),caption=element('span','keycaption');
  radio.type='radio';radio.name='editingKey';radio.value=i;radio.id='pick'+i;
  keyName.textContent=key;face.append(swatch,keyName,caption);tile.append(radio,face);$('keygrid').append(tile);
  keyRadios.push(radio);radio.onclick=()=>selectKey(i);
  radio.onkeydown=e=>{
    const x=i%2,y=Math.floor(i/2);
    const next={ArrowLeft:y*2,ArrowRight:y*2+1,ArrowUp:x,ArrowDown:2+x}[e.key];
    if(next!==undefined){e.preventDefault();keyRadios[next].focus();selectKey(next);}
  };
  chordEditors.push(makeChordEditor(i,caption));swatches.push(swatch);
  const color=element('label','colorrow'),picker=element('input');picker.type='color';
  color.append(key+' · '+['左上','右上','左下','右下'][i],picker);$('colors').append(color);pickers.push(picker);
  picker.oninput=()=>{profile.colors[i]=picker.value;swatch.style.background=picker.value;dirty();};
  const m=element('div','meter'), ml=element('label'), value=element('span'), t=element('div','track'),bar=element('i');
  ml.append(key,value);t.append(bar);m.append(ml,t);$('meters').append(m);meters.push([m,value,bar]);
}
function sync(){
  chordEditors.forEach((refresh,i)=>{refresh();pickers[i].value=profile.colors[i];swatches[i].style.background=profile.colors[i];});
  refreshArtwork();
  selectKey(selectedKey,false);
  for(const field of ['mode','threshold','brightness','title'])$(field).value=profile[field];
  $('thVal').value=profile.threshold+'%';$('brVal').value=profile.brightness+'%';drawTitle();drawPanel();updateBudget();showPalette();
}
function dirty(){showPalette();updateBudget();say('尚未儲存');}
initArtwork();
for(const field of ['mode','threshold','brightness','title']){
  $(field).oninput=()=>{profile[field]=['threshold','brightness'].includes(field)?Number($(field).value):$(field).value;
    if(field==='title')drawTitle();
    $('thVal').value=profile.threshold+'%';$('brVal').value=profile.brightness+'%';dirty();
  };
}
$('richRainbow').onclick=()=>{
  if(busy || step>=0 || importLoading)return;
  Object.assign(profile,{mode:'cycle',brightness:12,colors:['#ed6c03','#099a35','#1f51fa','#de1ab6']});
  pickers.forEach((picker,i)=>{picker.value=profile.colors[i];swatches[i].style.background=profile.colors[i];});
  $('mode').value=profile.mode;$('brightness').value=String(profile.brightness);$('brVal').value='12%';
  dirty();say('已套用晚霞彩虹至目前草稿；尚未寫入鍵盤。');
};
$('perKeyColors').onclick=()=>{$('mode').value='steady';$('mode').dispatchEvent(new Event('input'));pickers[0].focus();};
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('[data-tab]').forEach(t=>{const on=t===b;t.classList.toggle('selected',on);t.setAttribute('aria-pressed',String(on));$(t.dataset.tab).hidden=!on;});
  $('oledWriteHelp').hidden=b.dataset.tab!=='oled';
});
$('save').onclick=()=>{try{localStorage.setItem('fourkey-r9-v4',JSON.stringify({...profile,bitmap:''}));say('設定已儲存至此瀏覽器。');}catch{say('此瀏覽器無法儲存設定。');}};
$('exportProfile').onclick=()=>{
  const file=new Blob([JSON.stringify({format:'Fourkey-R9-v4',profile:{...profile,bitmap:''}},null,2)],{type:'application/json'});
  const link=document.createElement('a');link.href=URL.createObjectURL(file);link.download='Fourkey-R9.json';link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1500);
};
$('importProfile').onclick=()=>$('profileFile').click();
$('profileFile').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  try{
    if(file.size>98304)throw Error();
    const {format,profile:record}=JSON.parse(await file.text());
    const p=format==='Fourkey-R9-v2'?upgradeDraft(record):record;
    if(!['Fourkey-R9-v2','Fourkey-R9-v3','Fourkey-R9-v4'].includes(format) || !usable(p))throw Error();
    profile=Object.fromEntries(Object.keys(defaults).map(k=>[k,k==='bitmap'?'':p[k]]));
    sync();say('已匯入設定');
  }catch{say('無法匯入，請選擇 Fourkey Studio 匯出的 R9 設定檔。');}
};
function interact(i,source,on){if(!connected && i>=0 && i<4){if(on)sim[i].add(source);else sim[i].delete(source);}}
function numberKey(e,on){
  const i=['Digit1','Digit2','Digit3','Digit4'].indexOf(e.code);
  if(i<0 || connected || (on && (e.ctrlKey||e.metaKey||e.altKey||e.target.closest?.('input,select,textarea'))))return;
  e.preventDefault();interact(i,'keyboard',on);
}
window.addEventListener('keydown',e=>numberKey(e,true));window.addEventListener('keyup',e=>numberKey(e,false));
window.addEventListener('blur',()=>sim.forEach(s=>s.clear()));
function request(op,extra={},timeout=3500){
  const id=++sequence;
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{requests.delete(id);reject(new Error('鍵盤未回應'));},timeout);
    requests.set(id,{resolve,reject,timer});
    writer.write(new TextEncoder().encode(JSON.stringify({id,op,...extra})+'\n')).catch(e=>{
      clearTimeout(timer);requests.delete(id);reject(e);
    });
  });
}
function parseLine(line){
  let m;try{m=JSON.parse(line);}catch{return;}
  if('id' in m){
    const task=requests.get(m.id);if(!task)return;
    clearTimeout(task.timer);requests.delete(m.id);
    if(m.error){
      const text={
        'flash full':'鍵盤 Flash 空間不足，原設定仍保留。請縮短動畫或在維護模式清出空間後重試。',
        'storage read-only':'鍵盤目前無法寫入 Flash。請更新板上的 Python 檔並重新插拔。',
        'media missing':'找不到動畫檔。',
        'media mismatch':'動畫檔完整性驗證失敗。',
        'upload incomplete':'動畫尚未傳完。',
        'upload offset':'動畫分段順序有誤。'
      }[m.error] || (m.error==='span'?'讀值變化太小，請壓到底再記錄，並檢查磁軸與感測器對位。':m.error);
      task.reject(new Error(text));
    }else task.resolve(m);
  }else if(connected && m.depth?.length===4 && m.raw?.length===4 && m.pressed?.length===4){
    for(let i=0;i<4;i++){live[i]=m.depth[i];raw[i]=m.raw[i];pressed[i]=m.pressed[i];}
  }
}
function buttons(){
  if(!connected)$('writeProgress').hidden=true;
  $('connect').textContent=connected?'中斷連線':'連接鍵盤 ↗';
  $('status').textContent=connected?'實機連線':'模擬模式';
  $('write').disabled=!connected || busy || step>=0 || importLoading || (newStorageMode && !automaticMedia);
  $('oledWriteHint').textContent=!connected
    ?'還沒連接鍵盤。可先儲存到此瀏覽器，或按頁首「連接鍵盤」後再寫入。'
    :busy?'正在與鍵盤通訊，請稍候。'
    :importLoading?'正在載入圖片，請等候預覽。'
    :newStorageMode&&!automaticMedia?'鍵盤目前無法寫入 Flash。請更新板上程式並重新插拔。'
    :!automaticMedia?'舊版韌體只支援舊格式。要寫入新的 128×64 圖片，請更新板上程式。'
    :step>=0?'請先完成或取消磁軸校正，再寫入。'
    :'「寫入鍵盤」會一起更新按鍵、燈光與螢幕；「儲存到此瀏覽器」只保留本機草稿。';
  $('cal').disabled=!connected || busy || step>=0 || (newStorageMode && !automaticMedia);
  $('read').disabled=!connected || busy || step>=0;
  $('capture').disabled=$('cancel').disabled=busy;
  $('calbox').hidden=step<0;
  window.r9Workspace?.controls();
  $('calhint').textContent=step===0?'放開全部四顆按鍵，再記錄靜止值。':'按住 K'+step+' 到底，保持按壓並按「記錄」。';
}
async function closePort(){
  const p=activePort;if(!p)return;activePort=null;connected=false;step=-1;automaticMedia=false;newStorageMode=false;nativeOLED=false;
  const r=reader,w=writer;reader=writer=null;
  for(const task of requests.values()){clearTimeout(task.timer);task.reject(new Error('連線已中斷'));}requests.clear();
  try{await r?.cancel();}catch{}try{r?.releaseLock();}catch{}try{w?.releaseLock();}catch{}try{await p.close();}catch{}
  pressed.fill(false);sim.forEach(s=>s.clear());onDevice=null;buttons();updateBudget();
}
async function receive(p,r){
  let pending='';const decoder=new TextDecoder();
  try{
    while(activePort===p){const {value,done}=await r.read();if(done)break;
      pending+=decoder.decode(value,{stream:true});const lines=pending.split('\n');pending=lines.pop();
      for(const line of lines)parseLine(line);if(pending.length>6000)pending='';
    }
  }catch{}finally{if(activePort===p){const writing=busy;await closePort();if(!writing)say('鍵盤已離線，已切回模擬模式。');}}
}
$('connect').onclick=async()=>{
  if(connected){await closePort();say('已切回模擬模式。');return;}
  if(!navigator.serial){say('實機連線請使用電腦版 Chrome 或 Edge，並透過本機啟動器開啟。');return;}
  $('connect').disabled=true;
  try{
    const p=await navigator.serial.requestPort();activePort=p;await p.open({baudRate:115200});
    writer=p.writable.getWriter();reader=p.readable.getReader();receive(p,reader);
    const m=await request('hello');
    if(m.device==='FOURKEY-R9' && m.version<4)throw Error('請更新 CIRCUITPY 中的五個 .py 檔並重啟，才能將動畫寫入鍵盤。');
    if(m.device!=='FOURKEY-R9' || m.version!==4)throw Error('裝置或韌體版本不符');
    onDevice=m.profile;if(!onDevice.media && !usable(onDevice))throw Error('鍵盤設定無法辨識');
    connected=true;calibrated=m.calibrated;oledPresent=m.oled;
    newStorageMode='media_upload' in m;nativeOLED=m.native_oled===1;
    automaticMedia=m.media_upload===1 && m.media_chunk===768 && Number.isSafeInteger(m.media_max) && m.media_max>=0;
    mediaLimit=automaticMedia?m.media_max:0;uploadChunk=automaticMedia?m.media_chunk:0;updateBudget();
    sim.forEach(s=>s.clear());buttons();say('已連接 R9。'+(calibrated?'磁軸已校正。':'請先校正四顆磁軸。')+(oledPresent?'已偵測 OLED。':'未偵測到 OLED。')+' 畫面保留本機草稿。');
  }catch(e){await closePort();say(e.name==='NotFoundError'?'已取消選擇裝置。':'連線失敗：'+e.message);}
  finally{$('connect').disabled=false;}
};
async function action(fn){busy=true;buttons();try{await fn();}catch(e){say(e.message);}finally{busy=false;buttons();}}
function progress(value,label){
  const el=$('writeProgress');el.hidden=false;
  el.querySelector('progress').value=value;
  $('writePercent').textContent=label;
}
$('write').onclick=()=>action(async()=>{
  if(previewFrames.length)applyImportPreview();
  const data={...structuredClone(profile),bitmap};
  const external=requiresMedia(data)?externalMedia(data):null;
  const wire=external?.profile || data;
  const attemptPort=activePort;
  const direct=automaticMedia;
  let sentSave=false;
  try{
    if(external?.profile.native && (!nativeOLED || !direct)){
      progress(0,'需要更新板上程式');
      say('請更新板上程式，才能寫入 128×64 原生圖。新版不會自動降低解析度。');
      return;
    }
    if(external && direct){
      const {bytes}=external;
      if(bytes.length>mediaLimit)throw new Error('動畫超過板子支援的容量。');
      progress(0,'準備傳送動畫');
      const start=await request('media_begin',{tag:wire.media,size:bytes.length},10000);
      if(start.offset!==0 && start.offset!==bytes.length)throw new Error('鍵盤回報了無效的傳輸位置。');
      for(let offset=start.offset;offset<bytes.length;offset+=uploadChunk){
        const chunk=bytes.subarray(offset,offset+uploadChunk);
        const reply=await request('media_chunk',{offset,data:btoa(String.fromCharCode(...chunk))},6000);
        if(reply.offset!==offset+chunk.length)throw new Error('鍵盤回報了無效的傳輸位置。');
        const pct=Math.round(reply.offset/bytes.length*90);
        progress(pct,'傳送動畫 '+Math.round(reply.offset/bytes.length*100)+'%');
      }
    }
    progress(95,'驗證並儲存設定');
    sentSave=true;
    await request('save',{profile:wire},15000);onDevice=data;
    progress(100,'寫入完成');
    say('鍵盤已確認儲存按鍵、燈光與 OLED 設定。');
  }catch(e){
    if(external && direct && connected && activePort===attemptPort){
      try{await request('media_abort',{},1500);}catch{}
    }
    $('writeProgress').hidden=true;
    if(external&&!direct&&!newStorageMode)throw new Error('舊版韌體：'+e.message+' 請先升級，或使用下方的手動下載方式。');
    if(sentSave && /未回應|中斷/.test(e.message)){throw new Error(e.message+'。可能已寫入但未收到確認，請重連後讀取設定，或再按一次寫入。');}
    throw new Error(e.message+' 可重新連線後重試。');
  }
});
$('read').onclick=()=>{if(onDevice){action(async()=>{const data=onDevice.media?await restoreMedia(onDevice):structuredClone(onDevice);if(!usable(data))throw Error('無法讀取動畫');profile=data;sync();say('已讀取鍵盤設定');});}};
$('cal').onclick=()=>{step=0;buttons();say('校正會覆蓋舊校正值，完成四鍵後生效。');};
$('capture').onclick=()=>action(async()=>{
  if(step===0){await request('rest');step=1;}
  else{await request('full',{key:step-1});if(step===4){calibrated=true;step=-1;say('四鍵校正已儲存在鍵盤，現在可以試按。');}else step++;}
});
$('cancel').onclick=()=>action(async()=>{await request('cancel');step=-1;say('已取消本次校正。');});
sync();buttons();
let last=performance.now();
function update(now){
  const dt=Math.min(.08,(now-last)/1000);last=now;
  depth.forEach((v,i)=>{
    if(connected)depth[i]=live[i];else{
      const to=sim[i].size?100:0;depth[i]=Math.round((v+(to-v)*Math.min(1,dt*15))*10)/10;
      pressed[i]=depth[i]>=profile.threshold-(pressed[i]?8:0);
    }
    const pct=Math.round(depth[i]);meters[i][1].textContent=(connected?raw[i]+' · ':'')+pct+'%';
    meters[i][2].style.width=pct+'%';meters[i][2].style.background=profile.colors[i];
  });paintPreview();drawPanel();if(window.renderKeyboard)window.renderKeyboard(now/1000);paintCorners(now/1000);requestAnimationFrame(update);
}
requestAnimationFrame(update);
