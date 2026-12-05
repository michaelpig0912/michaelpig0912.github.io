'use strict';
const MAX_FRAMES=24;
const sequences=Array.from({length:5},()=>[]);
let editFrame=0,lastSlot=-1,playSlot=-1,playStart=0;
let sourceFrames=[],sourceVersion=0,sourceStart=0,previewFrames=[],importLoading=false;
function upgradeDraft(p){if(p && !('clips' in p))p.clips=Array.from({length:5},()=>[]);return p;}
function encodeDelta(before,after){
  if(after.length===1368)return 'r'+after;
  const a=atob(before),b=atob(after),pairs=[];
  for(let i=0;i<256;i++)if(a[i]!==b[i])pairs.push(i,b.charCodeAt(i));
  return pairs.length>=256?'r'+after:'d'+btoa(String.fromCharCode(...pairs));
}
function decodeClip(first,clip){
  if(!Array.isArray(clip) || clip.length>MAX_FRAMES || (clip.length && !first))throw Error('clip');
  if(!first)return [];
  if(!clip.length)return [{bits:first,ms:250}];
  let bits=first;const width=first.length===1368?1024:256;
  return clip.map(([ms,code],index)=>{
    if(!Number.isInteger(ms)||ms<100||ms>5000||typeof code!=='string')throw Error('time');
    if(index===0){if(code!=='')throw Error('first');}
    else{
      const raw=atob(code.slice(1));
      if(code[0]==='r' && raw.length===width)bits=code.slice(1);
      else if(code[0]==='d' && width===256 && raw.length<=256 && raw.length%2===0){
        const out=atob(bits).split('');for(let i=0;i<raw.length;i+=2)out[raw.charCodeAt(i)]=raw[i+1];
        bits=btoa(out.join(''));
      }else throw Error('frame');
    }
    return {bits,ms};
  });
}
function validClips(p){
  try{return Array.isArray(p.clips) && p.clips.length===5 && p.clips.every((clip,i)=>!!decodeClip(p.frames[i],clip) && !(i && p.frames[i].length===1368 && clip.length>1));}catch{return false;}
}
function cacheClip(slot){
  sequences[slot]=decodeClip(profile.frames[slot],profile.clips[slot]).map(f=>({...f,canvas:unpackArt(f.bits)}));
  artworkCache[slot]=sequences[slot][0]?.canvas || null;playSlot=-1;
}
function commitClip(slot,frames){
  profile.frames[slot]=frames[0]?.bits || '';
  profile.clips[slot]=frames.length<2?[]:frames.map((f,i)=>[f.ms,i?encodeDelta(frames[i-1].bits,f.bits):'']);
  cacheClip(slot);showEditor();dirty();
}
function atTime(frames,elapsed){
  if(frames.length<=1)return frames[0]?.canvas || null;
  let t=elapsed%frames.reduce((sum,f)=>sum+f.ms,0);
  for(const frame of frames){if(t<frame.ms)return frame.canvas;t-=frame.ms;}
  return frames[0].canvas;
}
function playback(slot){
  const now=performance.now();if(slot!==playSlot){playStart=now;playSlot=slot;}
  return atTime(sequences[slot],now-playStart);
}
function storageBytes(data){
  // Reserve room for four 16-bit readings at each end of the calibration range.
  const maxCal=Array.from({length:2},()=>Array(4).fill(65535));
  const json=JSON.stringify([data,maxCal]).replace(/([,:])/g,'$1 ').replace(/[^\x00-\x7f]/g,'\\u0000');
  return 8+new TextEncoder().encode(json).length;
}
function mediaTag(bytes){
  let hash=2166136261;for(const v of bytes)hash=Math.imul(hash^v,16777619);
  return (hash>>>0).toString(16).padStart(8,'0');
}
function nativeSlots(data){return data.frames.map(bits=>bits.length===1368);}
function requiresMedia(data){return nativeSlots(data).some(Boolean) || storageBytes(data)>4096;}
function externalMedia(data){
  const wire=structuredClone(data),chunks=[],native=nativeSlots(data);
  wire.clips=data.clips.map((clip,i)=>{
    if(!clip.length && !native[i])return [];
    const seq=decodeClip(data.frames[i],clip);
    if(native[i])wire.frames[i]='';
    for(const frame of seq.slice(native[i]?0:1))chunks.push(atob(frame.bits));
    return seq.map(frame=>frame.ms);
  });
  const bytes=Uint8Array.from(chunks.join(''),c=>c.charCodeAt(0));
  if(native.some(Boolean))wire.native=native;
  wire.media=mediaTag(bytes);
  return {profile:wire,bytes};
}
async function restoreMedia(wire){
  const data=structuredClone(wire),native=wire.native || Array(5).fill(false);
  if(!Array.isArray(native) || native.length!==5 || native.some(v=>typeof v!=='boolean') ||
    !Array.isArray(wire.clips) || wire.clips.length!==5 || wire.clips.some((t,i)=>
      !Array.isArray(t)||t.length>MAX_FRAMES||(native[i]&&(!t.length||(i&&t.length>1)))))throw Error('動畫長度錯誤');
  const length=wire.clips.reduce((n,times,i)=>n+(native[i]?times.length*1024:Math.max(0,times.length-1)*256),0);
  const bytes=new Uint8Array(length);
  for(let offset=0;offset<bytes.length;offset+=768){
    const {chunk}=await request('media',{offset});
    const part=Uint8Array.from(atob(chunk),c=>c.charCodeAt(0));
    if(part.length!==Math.min(768,bytes.length-offset))throw Error('動畫檔不完整');
    bytes.set(part,offset);
  }
  if(mediaTag(bytes)!==data.media)throw Error('動畫檔案不符');
  let pos=0;
  data.clips=wire.clips.map((times,i)=>{
    let previous=data.frames[i],count=native[i]?1024:256;
    const frames=times.map((ms,j)=>{
      if(!j && !native[i])return [ms,''];
      const bits=btoa(String.fromCharCode(...bytes.subarray(pos,pos+count)));pos+=count;
      if(!j){data.frames[i]=previous=bits;return [ms,''];}
      const delta=encodeDelta(previous,bits);previous=bits;return [ms,delta];
    });
    return frames.length<2?[]:frames;
  });
  delete data.media;delete data.native;return data;
}
function updateBudget(){
  const used=storageBytes({...profile,bitmap});
  $('budget').textContent=!requiresMedia({...profile,bitmap})?'小型設定約 '+used+' B':'包含大型動畫，將使用板載 Flash 空間。';
  const legacy=used>4096 && !nativeSlots(profile).some(Boolean) && connected && !automaticMedia && !newStorageMode;
  $('mediaNotice').hidden=!legacy;
  $('mediaDownload').hidden=!legacy;
}
function syncTimeline(){
  const slot=artSlot(),seq=sequences[slot];
  if(lastSlot!==slot){
    editFrame=0;lastSlot=slot;
    if(previewFrames.length){updateImportTarget();sourceStart=performance.now();paintPreview();}
  }
  editFrame=Math.max(0,Math.min(editFrame,seq.length-1));
  const picker=$('frameIndex');
  if(picker.length!==Math.max(1,seq.length)){
    picker.replaceChildren();
    for(let i=0;i<Math.max(1,seq.length);i++)picker.add(new Option('第 '+(i+1)+' 格',i));
  }
  picker.value=editFrame;
  $('addFrame').disabled=slot!==0 || seq.length>=MAX_FRAMES;$('dropFrame').disabled=seq.length===0;
  $('duration').disabled=seq.length<2;$('duration').value=seq[editFrame]?.ms || 250;
}
function resetImport(){
  sourceVersion++;sourceFrames=[];previewFrames=[];
  if(importLoading){importLoading=false;buttons();}
  $('importTools').hidden=true;
  $('artCurrent').hidden=false;
  $('artFileStatus').hidden=true;
  $('applyImport').disabled=true;
  $('chooseArt').textContent='選擇圖片或 GIF…';
}
function fitImage(image,width,height){
  const c=artCanvas(),g=c.getContext('2d',{willReadFrequently:true}),ratio=Math.min(c.width/width,c.height/height);
  g.fillStyle='black';g.fillRect(0,0,c.width,c.height);
  const fitWidth=width*ratio,fitHeight=height*ratio;
  const x=(c.width-fitWidth)/2,y=(c.height-fitHeight)/2;
  g.drawImage(image,x,y,fitWidth,fitHeight);
  return {canvas:c,edge:{x,y,width:fitWidth,height:fitHeight}};
}
async function readArtFile(file,version){
  if(file.type==='image/gif' || /\.gif$/i.test(file.name)){
    if(!window.ImageDecoder || !await ImageDecoder.isTypeSupported('image/gif'))throw Error('GIF 逐格讀取需使用支援 ImageDecoder 的 Chrome 或 Edge。');
    const decoder=new ImageDecoder({data:await file.arrayBuffer(),type:'image/gif',preferAnimation:true});
    const frames=[];
    try{
      await decoder.tracks.ready;await decoder.completed;
      const count=decoder.tracks.selectedTrack.frameCount;
      for(let i=0;i<Math.min(MAX_FRAMES,count) && version===sourceVersion;i++){
        const {image}=await decoder.decode({frameIndex:i});try{
          frames.push({source:fitImage(image,image.displayWidth,image.displayHeight),ms:Math.max(100,Math.min(5000,Math.round((image.duration||100000)/1000)))});
        }finally{image.close();}
      }
      return {frames,count};
    }finally{decoder.close();}
  }
  const url=URL.createObjectURL(file),img=new Image();
  try{img.src=url;await img.decode();return {count:1,frames:[{source:fitImage(img,img.width,img.height),ms:250}]};}
  finally{URL.revokeObjectURL(url);}
}
function convertPreview(){
  const cutoff=Number($('cutoff').value),invert=$('invert').checked,white=$('padWhite').checked;
  $('cutoffVal').value=cutoff;
  previewFrames=sourceFrames.map(f=>{const bits=packArt(f.source.canvas,cutoff,invert,{...f.source.edge,white});return {bits,ms:f.ms,canvas:unpackArt(bits)};});
  sourceStart=performance.now();paintPreview();
}
function paintPreview(){
  if(!previewFrames.length || $('oled').hidden)return;
  const frame=artSlot()===0?atTime(previewFrames,performance.now()-sourceStart):previewFrames[0].canvas;
  if($('importPreview').lastFrame===frame)return;
  $('importPreview').getContext('2d').drawImage(frame,0,0);$('importPreview').lastFrame=frame;
}
function initAnimationTools(){
  const timeline=element('div','timeline');
  timeline.innerHTML='<label for="frameIndex">影格</label> <select id="frameIndex"></select> <button id="addFrame">複製一格</button> <button id="dropFrame">刪除此格</button><label for="duration">此格時間（毫秒）</label><input id="duration" type="number" min="100" max="5000" step="10"><small id="budget"></small>';
  $('timelineHost').append(timeline);
  const notice=element('div','media-notice');notice.id='mediaNotice';notice.hidden=true;
  notice.innerHTML='<p class="help">這塊板仍使用舊版韌體。請先升級板上程式以啟用一鍵寫入；若先不升級，仍可下載動畫檔放進 CIRCUITPY，再按「寫入鍵盤」。</p><button id="mediaDownload" hidden>下載動畫檔</button>';
  $('write').parentElement.after(notice);
  $('mediaDownload').onclick=()=>{
    const {profile:wire,bytes}=externalMedia({...profile,bitmap});
    const link=document.createElement('a');link.download='r9-'+wire.media+'.bin';
    link.href=URL.createObjectURL(new Blob([bytes]));link.click();
    say('將 '+link.download+' 複製到 CIRCUITPY，再連接並寫入。');
    setTimeout(()=>URL.revokeObjectURL(link.href),1500);
  };
  const box=element('div','importtools');box.id='importTools';box.hidden=true;
  box.innerHTML=`
    <h4>轉成黑白後的預覽</h4><p id="sourceInfo"></p>
    <canvas id="importPreview" width="128" height="64" aria-label="轉換後的黑白預覽"></canvas>
    <fieldset class="pad-options"><legend>圖片留邊顏色</legend>
      <label><input type="radio" name="padColor" id="padBlack" value="black" checked><span><i aria-hidden="true"></i>黑色</span></label>
      <label><input type="radio" name="padColor" id="padWhite" value="white"><span><i aria-hidden="true"></i>白色</span></label>
    </fieldset>
    <p id="targetMode" class="help"></p><p class="help">圖片不裁切、不拉伸；比例不同時才會看到留邊。</p><p class="help">確認後可直接按「寫入鍵盤」；若要再編輯其他畫面，可先按「套用」。</p>
    <details class="oled-advanced"><summary>調整黑白效果</summary>
      <label class="sliderlabel" for="cutoff">黑白分界 <output id="cutoffVal"></output></label><input id="cutoff" type="range" min="1" max="255" value="128">
      <label><input type="checkbox" id="invert">反轉圖片黑白</label>
    </details>
    <div class="oled-import-actions"><button id="applyImport" disabled>套用圖片</button><button id="cancelImport">取消預覽</button></div>`;
  $('artFile').after(box);
  $('chooseArt').onclick=()=>$('artFile').click();
  $('frameIndex').onchange=()=>{editFrame=Number($('frameIndex').value);showEditor();};
  $('addFrame').onclick=()=>{
    const slot=artSlot(),seq=sequences[slot].slice();if(slot!==0 || seq.length>=MAX_FRAMES)return;
    const copy=seq[editFrame] || {bits:btoa('\0'.repeat(1024)),ms:250};
    if(!seq.length)seq.push(copy);seq.splice(++editFrame,0,copy);commitClip(slot,seq);
  };
  $('dropFrame').onclick=()=>{const slot=artSlot(),seq=sequences[slot].slice();seq.splice(editFrame,1);commitClip(slot,seq);};
  $('duration').onchange=()=>{
    const slot=artSlot(),seq=sequences[slot].slice();if(seq.length<2)return;
    seq[editFrame]={...seq[editFrame],ms:Math.max(100,Math.min(5000,Math.round(Number($('duration').value)||250)))};commitClip(slot,seq);
  };
  $('artFile').onchange=async e=>{
    const file=e.target.files[0];e.target.value='';if(!file)return;
    resetImport();const version=sourceVersion, status=$('artFileStatus');
    status.hidden=false;status.textContent='正在讀取圖片…';importLoading=true;buttons();
    try{
      const {frames,count}=await readArtFile(file,version);if(version!==sourceVersion)return;
      if(!frames.length)throw Error('圖片沒有可用的影格。');
      sourceFrames=frames;$('sourceInfo').textContent=file.name+' · '+(count>MAX_FRAMES?'取前 '+MAX_FRAMES+' / '+count+' 格':frames.length+' 格');
      $('cutoff').value=128;$('invert').checked=false;$('padBlack').checked=true;
      convertPreview();
      status.hidden=true;$('importTools').hidden=false;$('artCurrent').hidden=true;
      $('chooseArt').textContent='換一張圖片或 GIF…';
      updateImportTarget();$('applyImport').disabled=false;
      paintPreview();
    }catch(e){if(version===sourceVersion){resetImport();status.hidden=false;status.textContent='無法讀取圖片：'+(e.message || '圖片解碼失敗');}}
    finally{if(version===sourceVersion){importLoading=false;buttons();}}
  };
  $('cutoff').oninput=$('invert').onchange=$('padBlack').onchange=$('padWhite').onchange=convertPreview;
  $('cancelImport').onclick=()=>{resetImport();$('chooseArt').focus();};
  $('applyImport').onclick=()=>{
    if(applyImportPreview()){
      $('artFileStatus').textContent='已套用，尚未寫入鍵盤。';$('artFileStatus').hidden=false;$('chooseArt').focus();
    }
  };
}

// Write can apply the current preview in the same click. The separate button
// remains useful for preparing several slots before connecting the keyboard.
function updateImportTarget(){
  $('applyImport').textContent='套用到 '+artSlotLabel();
  $('targetMode').textContent=artSlot()===0?'待機畫面可播放最多 24 格。':'按鍵使用單張圖片；如果選 GIF，只套用第一格。';
}
function applyImportPreview(){
  const seq=artSlot()===0?previewFrames.slice():previewFrames.slice(0,1);if(!seq.length)return false;
  editFrame=0;commitClip(artSlot(),seq);resetImport();return true;
}
