'use strict';
function makeChordEditor(i,caption){
  const row=element('div','binding');
  const controls=element('div','binding-controls'), mods=element('div','toggles'), pressedMods=[];
  for(let code=224;code<=231;code++){
    const b=element('button');b.textContent=names.get(code);b.type='button';
    b.onclick=()=>{const ch=profile.keys[i];profile.keys[i]=ch.includes(code)?ch.filter(k=>k!==code):[code,...ch];
      profile.keys[i].sort((a,b)=>(a<224)-(b<224) || a-b);refresh();dirty();};
    mods.append(b);pressedMods.push(b);
  }
  const tokens=element('div','tokens'), add=element('select');add.id='key'+i;
  add.setAttribute('aria-label','K'+(i+1)+' 加入一般鍵');
  add.add(new Option('＋ 加入一般鍵',''));for(const [code,name] of names)if(code<224)add.add(new Option(name,code));
  add.onchange=()=>{const code=Number(add.value),ch=profile.keys[i];add.value='';
    if(!code || ch.includes(code))return;
    if(ch.filter(k=>k<224).length>=6){say('每組最多六個一般鍵。');return;}
    ch.push(code);refresh();dirty();
  };
  const refresh=()=>{
    const ch=profile.keys[i];caption.textContent=chordName(ch);caption.title=caption.textContent;
    pressedMods.forEach((b,n)=>b.setAttribute('aria-pressed',String(ch.includes(n+224))));
    tokens.replaceChildren();
    for(const code of ch.filter(k=>k<224)){
      const b=element('button');b.textContent=names.get(code)+' ×';b.setAttribute('aria-label','移除 '+names.get(code));
      b.onclick=()=>{profile.keys[i]=ch.filter(k=>k!==code);refresh();dirty();};tokens.append(b);
    }
    for(const opt of Array.from(add.options).slice(1))opt.disabled=ch.includes(Number(opt.value));
  };
  controls.append(mods,tokens,add);row.append(controls);$('keylist').append(row);return refresh;
}

const artworkCache=Array(5).fill(null);
function artCanvas(width=128,height=64){
  const c=document.createElement('canvas');c.width=width;c.height=height;return c;
}
function unpackArt(value){
  if(!value)return null;
  const data=atob(value),w=data.length===1024?128:64,h=w/2,c=artCanvas(w,h),g=c.getContext('2d');
  g.fillStyle='black';g.fillRect(0,0,w,h);g.fillStyle='white';
  for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(data.charCodeAt((y>>3)*w+x)&(1<<(y%8)))g.fillRect(x,y,1,1);
  return c;
}
function packArt(c,threshold=128,invert=false,padding=null){
  const w=c.width,h=c.height,g=c.getContext('2d'),p=g.getImageData(0,0,w,h).data,bytes=new Uint8Array(w*h/8);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const n=4*(y*w+x);
    const outside=padding&&(x+.5<padding.x||x+.5>=padding.x+padding.width||y+.5<padding.y||y+.5>=padding.y+padding.height);
    const lit=outside?padding.white:(((.2126*p[n]+.7152*p[n+1]+.0722*p[n+2])*p[n+3]/255>=threshold)!==invert);
    if(lit)bytes[(y>>3)*w+x]|=1<<(y%8);
  }
  return btoa(String.fromCharCode(...bytes));
}
function currentArtwork(){
  let slot=0;
  for(let i=3;i>=0;i--)if(pressed[i] && artworkCache[i+1]){slot=i+1;break;}
  return playback(slot);
}
function artSlot(){return Number($('artSlot').value);}
function artSlotLabel(){const n=artSlot();return n?'K'+n+' 按下時':'待機畫面';}
function showEditor(){
  const c=$('art'),g=c.getContext('2d');g.fillStyle='black';g.fillRect(0,0,c.width,c.height);
  syncTimeline();
  const frame=sequences[artSlot()][editFrame]?.canvas;if(frame){g.imageSmoothingEnabled=false;g.drawImage(frame,0,0,c.width,c.height);}
  $('artState').textContent=frame?'已套用至 '+artSlotLabel():(artSlot()?'未設定圖片，會顯示待機畫面。':'未設定圖片，會顯示待機標題和行程條。');
}
function refreshArtwork(){for(let i=0;i<5;i++)cacheClip(i);resetImport();showEditor();}
function setArt(slot,value){
  const list=sequences[slot].map(f=>({...f}));
  if(!value){commitClip(slot,[]);return;}
  if(value.length===1368 && list.some(f=>f.bits.length!==1368)){
    // Editing a legacy 64x32 frame promotes the entire slot without mixing formats.
    if(slot!==0 && list.length>1){list.splice(0,list.length,{bits:value,ms:250});editFrame=0;}
    else for(const f of list){const c=artCanvas(),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(unpackArt(f.bits),0,0,128,64);f.bits=packArt(c);}
  }
  list[editFrame]={bits:value,ms:list[editFrame]?.ms || 250};commitClip(slot,list);
}
function initArtwork(){
  const wrap=element('section','artwork');
  wrap.innerHTML=`
    <div class="oled-step">
      <h3><label for="artSlot"><span>1</span> 選擇要換的畫面</label></h3>
      <select id="artSlot"><option value="0">待機畫面</option><option value="1" selected>K1 按下時</option><option value="2">K2 按下時</option><option value="3">K3 按下時</option><option value="4">K4 按下時</option></select>
      <p class="help">待機支援圖片或最多 24 格 GIF；K1～K4 各用一張圖片。</p>
    </div>
    <div class="oled-step">
      <h3><span>2</span> 選圖、預覽並套用</h3>
      <button id="chooseArt" type="button">選擇圖片或 GIF…</button>
      <input id="artFile" type="file" accept="image/png,image/jpeg,image/webp,image/bmp,image/gif" hidden>
      <p id="artFileStatus" class="help" role="status" hidden></p>
      <div id="artCurrent" class="oled-current">
        <h4>目前設定的畫面</h4>
        <canvas id="art" width="128" height="64" aria-label="目前的單色畫面"></canvas>
        <p id="artState" class="help" role="status"></p>
      </div>
      <details id="artAdvanced" class="oled-advanced"><summary>更多編輯工具</summary>
        <p class="help">展開時可以在上方畫面直接畫圖。</p>
        <div class="arttools"><button id="pen" aria-pressed="true">畫筆</button><button id="erase" aria-pressed="false">橡皮擦</button><button id="inherit">還原這個畫面</button></div>
        <div class="arttools"><button id="catPreset" type="button">套用貓咪預設</button><span class="help">以待機動畫和四張靜態圖取代 OLED 草稿。</span></div><label for="artText">用文字產生畫面</label><div class="arttools"><input id="artText" maxlength="16" placeholder="例如：複製"><button id="stamp">套用文字</button></div>
        <div id="timelineHost"></div><label for="title">預設待機標題</label><input id="title" type="text" maxlength="16" autocomplete="off">
      </details>
    </div>`;
  $('oled').prepend(wrap);
  const c=$('art'),g=c.getContext('2d',{willReadFrequently:true});let erase=false,last=null,active=null;
  $('artSlot').onchange=()=>{const slot=artSlot();if(slot)selectKey(slot-1);else showEditor();};
  $('artAdvanced').ontoggle=()=>$('artCurrent').classList.toggle('is-editing',$('artAdvanced').open);
  for(const id of ['pen','erase'])$(id).onclick=()=>{erase=id==='erase';$('pen').setAttribute('aria-pressed',String(!erase));$('erase').setAttribute('aria-pressed',String(erase));};
  $('inherit').onclick=()=>setArt(artSlot(),'');
  function stroke(e){
    const r=c.getBoundingClientRect(),x=Math.max(0,Math.min(127,Math.floor((e.clientX-r.left)*128/r.width))),y=Math.max(0,Math.min(63,Math.floor((e.clientY-r.top)*64/r.height)));
    const [a,b]=last || [x,y], count=Math.max(1,Math.abs(x-a),Math.abs(y-b));g.fillStyle=erase?'black':'white';
    for(let i=0;i<=count;i++)g.fillRect(Math.round(a+(x-a)*i/count),Math.round(b+(y-b)*i/count),1,1);
    last=[x,y];setArt(artSlot(),packArt(c));
  }
  c.onpointerdown=e=>{if(active!==null || !$("artAdvanced").open)return;active=e.pointerId;last=null;c.setPointerCapture(active);stroke(e);};
  c.onpointermove=e=>{if(active===e.pointerId)stroke(e);};
  c.onlostpointercapture=()=>{last=null;active=null;};
  $('catPreset').onclick=()=>{
    if(busy || step>=0 || importLoading)return;

    const used=profile.frames.some((f,i)=>f && (f!==catArtwork.frames[i] || JSON.stringify(profile.clips[i])!==JSON.stringify(catArtwork.clips[i])));
    if((used || previewFrames.length) && !window.confirm('用貓咪預設取代目前五個 OLED 畫面草稿？按鍵和燈光不會改變。'))return;
    profile.frames=catArtwork.frames.slice();profile.clips=structuredClone(catArtwork.clips);
    refreshArtwork();dirty();say('已套用貓咪畫面草稿，尚未寫入鍵盤。');
  };
  $('stamp').onclick=()=>{
    const s=$('artText').value.trim();if(!s){say('請輸入畫面文字。');return;}
    const t=artCanvas(),p=t.getContext('2d');p.fillStyle='#fff';p.textAlign='center';p.textBaseline='middle';
    let size=38;do{p.font='bold '+size+'px "Microsoft JhengHei",sans-serif';size--;}while(p.measureText(s).width>124 && size>=5);
    p.fillText(s,64,32,124);setArt(artSlot(),packArt(t));
  };
  initAnimationTools();
}
