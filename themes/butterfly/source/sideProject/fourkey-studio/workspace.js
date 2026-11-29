'use strict';
// Browser-only workspace. Firmware protocol and calibration are unchanged.
(() => {
  const DRAFT='fourkey-r9-draft-006', SCENARIOS='fourkey-r9-scenarios-006';
  const clean=p=>Object.fromEntries(Object.keys(defaults).map(k=>[k,k==='bitmap'?'':structuredClone(p[k])]));
  const fingerprint=p=>JSON.stringify(clean(p));
  let persistedDraft=false;
  let savedDraft=fingerprint(profile), activeName='自訂草稿', boardSnapshot=null, boardLabel='', boardTime='', boardName='', boardUncertain=false;
  let scenarios=[], storageWarning='';
  try{
    const saved=JSON.parse(localStorage.getItem(DRAFT));
    persistedDraft=!!(saved || localStorage.getItem('fourkey-r9-v4') || localStorage.getItem('fourkey-r9-v3') || localStorage.getItem('fourkey-r9-v2') || localStorage.getItem('fourkey-r9-v1'));
    if(saved && usable(saved.profile))activeName=String(saved.name || '自訂草稿');
    const data=JSON.parse(localStorage.getItem(SCENARIOS));
    if(data!==null){
      if(!Array.isArray(data) || data.some(s=>!s || typeof s.id!=='string' || typeof s.name!=='string' || !s.name.trim() || s.name.length>40 || !usable(s.profile)) || new Set(data.map(s=>s.id)).size!==data.length)throw Error('invalid scenarios');
      scenarios=data;
    }else{
      scenarios=[['剪片','#45c9cd','剪片提示：可自行設定播放、標記與移動功能。'],['直播','#ae7aee','直播提示：先確認軟體快捷鍵，再設定麥克風、場景與錄影。'],['日常','#ffe4b5','日常提示：可自行設定複製、貼上與常用功能。']].map(([name,color,note],i)=>({
        id:'sample-'+i,name,note:note+' 為避免誤觸，四鍵預設僅顯示螢幕，不送出快捷鍵。',
        profile:{...structuredClone(defaults),keys:[[],[],[],[]],title:name,mode:'steady',colors:Array(4).fill(color)}
      }));
      localStorage.setItem(SCENARIOS,JSON.stringify(scenarios));
    }
  }catch{storageWarning='無法讀取或儲存情境資料；原資料未覆寫。請先匯出草稿，檢查瀏覽器儲存空間。';}
  const selected=()=>scenarios.find(s=>s.id===$('scenarioSelect').value);
  const pending=()=>previewFrames.length>0 || importLoading;
  const unsaved=()=>fingerprint(profile)!==savedDraft || pending();
  const modeName={steady:'常亮',rainbow:'柔和彩虹',cycle:'四色循環',reactive:'隨按壓',breath:'呼吸',off:'關閉'};
  function drawThumb(bits,label){
    const c=artCanvas();c.className='overview-oled';c.setAttribute('role','img');c.setAttribute('aria-label',label);
    const g=c.getContext('2d');g.fillStyle='#0b1b18';g.fillRect(0,0,128,64);g.imageSmoothingEnabled=false;
    if(bits)g.drawImage(unpackArt(bits),0,0,128,64);
    else{g.fillStyle='#b6c8b7';g.font='12px sans-serif';g.textAlign='center';g.fillText('預設畫面',64,35);}
    return c;
  }
  function matchingName(p){return scenarios.find(s=>fingerprint(s.profile)===fingerprint(p))?.name || '自訂設定';}
  function render(){
    $('draftState').textContent=unsaved()?'草稿有未儲存變更':persistedDraft?'草稿與本機儲存一致':'尚未儲存本機草稿';
    $('draftState').className=unsaved()?'state pending':'state';
    $('boardState').textContent=boardUncertain?'上次寫入結果未確認；請重連後讀回。':boardSnapshot
      ?(connected?'':'已離線；板上資料僅保留歷史快照。')+boardLabel+' · '+boardTime
      :connected?'已連線，尚未完整讀回板上設定。':'尚未取得板上資料；請連接後讀回或備份。';
    const isBoard=$('overviewSource').value==='board', data=isBoard?boardSnapshot:profile;
    $('overviewStatus').textContent=isBoard?(data?'板上快照 · '+boardName:'板上設定尚未取得'):'本機草稿 · '+activeName+(boardSnapshot?' · '+(fingerprint(profile)===fingerprint(boardSnapshot)?'與上次板上快照一致':'與上次板上快照不同'):'')+(pending()?' · 圖片預覽尚未套用':'');
    $('overviewGrid').replaceChildren();$('idleOverview').replaceChildren();
    const positions=['左上','右上','左下','右下'];
    for(let i=0;i<4;i++){
      const card=element('article','overview-card'), head=element('strong'), chord=element('p'), color=element('span','overview-color');
      head.textContent='K'+(i+1)+' · '+positions[i];chord.textContent=data?chordName(data.keys[i]):'尚無資料';
      if(data){color.style.background=data.colors[i];color.title='鍵下 RGB '+data.colors[i];}
      card.append(head,color,chord);
      if(data)card.append(drawThumb(data.frames[i+1],'K'+(i+1)+' OLED 首格縮圖'));
      $('overviewGrid').append(card);
    }
    if(data){
      const info=element('p');info.textContent='待機 '+(data.frames[0]?Math.max(1,data.clips[0].length)+' 格':'預設畫面')+' · '+modeName[data.mode]+' · 亮度 '+data.brightness+'%';
      $('idleOverview').append(drawThumb(data.frames[0],'待機首格縮圖'),info);
    }
  }
  function scenarioOptions(id){
    $('scenarioSelect').replaceChildren(...scenarios.map(s=>new Option(s.name,s.id)));
    if(scenarios.some(s=>s.id===id))$('scenarioSelect').value=id;
    showScenario();
  }
  function showScenario(){
    const s=selected();$('scenarioName').value=s?.name || '';$('scenarioPreview').replaceChildren();
    if(s){
      const name=element('strong');name.textContent=s.name+' · '+modeName[s.profile.mode];$('scenarioPreview').append(name);
      s.profile.colors.forEach((color,i)=>{const chip=element('span','scenario-chip');chip.style.background=color;chip.title='K'+(i+1)+' '+color;chip.textContent='K'+(i+1);$('scenarioPreview').append(chip);});
    }
    $('scenarioNote').textContent=storageWarning || s?.note || '可修改名稱，並將目前草稿存成自己的情境。';controls();
  }
  function controls(){
    const locked=busy || step>=0 || importLoading;
    $('backupBoard').disabled=!connected || locked;
    $('scenarioPanel').inert=locked;
    for(const id of ['scenarioLoad','scenarioCopy','scenarioDelete','scenarioSave'])$(id).disabled=locked || !selected();
    for(const selector of ['.editor .body','.editor .tabs','.keypicker'])document.querySelector(selector).inert=busy || step>=0;
    for(const id of ['save','exportProfile','importProfile'])$(id).disabled=locked;
    render();
  }
  function saveDraft(){
    if(importLoading){say('圖片仍在讀取，請稍候。');return false;}
    if(previewFrames.length)applyImportPreview();
    try{localStorage.setItem(DRAFT,JSON.stringify({profile:clean(profile),name:activeName}));savedDraft=fingerprint(profile);persistedDraft=true;render();say('草稿已儲存至此瀏覽器；尚未寫入鍵盤。');return true;}
    catch{say('瀏覽器儲存空間不足或無法使用；草稿仍保留在畫面中，請匯出 JSON 備份。');return false;}
  }
  function decide(title,text,{save=false,accept='繼續'}={}){
    return new Promise(resolve=>{
      const dialog=$('decisionDialog');$('decisionTitle').textContent=title;$('decisionText').textContent=text;
      $('decisionSave').hidden=!save;$('decisionContinue').textContent=accept;
      const done=value=>{dialog.close();resolve(value);};
      $('decisionCancel').onclick=()=>done(false);$('decisionContinue').onclick=()=>done(true);
      $('decisionSave').onclick=()=>{if(saveDraft())done(true);else $('decisionText').textContent='儲存失敗，草稿尚未安全保存。請取消並匯出 JSON，或明確選擇捨棄變更。';};
      dialog.oncancel=e=>{e.preventDefault();done(false);};dialog.showModal();$('decisionCancel').focus();
    });
  }
  async function replaceAllowed(action){
    return !unsaved() || await decide(action+'會取代目前草稿','有尚未儲存的本機變更或圖片預覽。可先儲存到此瀏覽器，或捨棄這些變更後繼續。',{save:true,accept:'捨棄變更並繼續'});
  }
  function loadDraft(p,name){resetImport();profile=clean(p);activeName=name;sync();render();}
  function persistScenarios(next,id){
    try{localStorage.setItem(SCENARIOS,JSON.stringify(next));scenarios=next;storageWarning='';scenarioOptions(id);return true;}
    catch{say('情境未儲存：瀏覽器儲存空間不足或無法使用。原有情境不變，請先匯出草稿。');return false;}
  }
  function validName(){const name=$('scenarioName').value.trim();if(!name || name.length>40){say('請填寫 1～40 字的情境名稱。');return null;}return name;}
  function download(record,filename){
    const blob=new Blob([JSON.stringify(record,null,2)],{type:'application/json'}),link=document.createElement('a');
    link.href=URL.createObjectURL(blob);link.download=filename;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1500);
  }
  function recordBoard(p,label){boardSnapshot=clean(p);boardName=fingerprint(p)===fingerprint(profile)?activeName:matchingName(p);boardLabel=label;boardTime=new Date().toLocaleString();boardUncertain=false;render();}
  async function fetchBoard(){
    if(!connected)throw Error('請先連接鍵盤，才能讀回板上設定。');
    const port=activePort,m=await request('hello');
    if(m.device!=='FOURKEY-R9' || m.version!==4)throw Error('裝置或韌體版本不符');
    const data=m.profile.media?await restoreMedia(m.profile):structuredClone(m.profile);
    if(activePort!==port || !connected)throw Error('讀回期間連線中斷，未建立新的備份。');
    if(!usable(data))throw Error('板上設定或動畫不完整，未建立備份。');
    onDevice=m.profile;recordBoard(data,'已從板上讀回');return clean(data);
  }
  $('save').onclick=saveDraft;
  $('overviewSource').onchange=render;$('scenarioSelect').onchange=showScenario;
  $('scenarioLoad').onclick=async()=>{
    const s=selected();if(!s || busy || !await replaceAllowed('載入情境'))return;
    loadDraft(s.profile,s.name);say('已載入「'+s.name+'」為草稿；尚未寫入鍵盤。');
  };
  $('scenarioSave').onclick=async()=>{
    const s=selected(),name=validName();if(!s || !name)return;
    if(!await decide('更新已儲存的情境','以目前草稿覆蓋「'+s.name+'」的按鍵、RGB 與全部圖像。這不會寫入鍵盤。',{accept:'更新情境'}))return;
    if(previewFrames.length)applyImportPreview();
    if(persistScenarios(scenarios.map(x=>x.id===s.id?{...x,name,note:'自訂情境；載入只改草稿。',profile:clean(profile)}:x),s.id)){activeName=name;render();say('情境已更新；尚未寫入鍵盤。');}
  };
  $('scenarioNew').onclick=()=>{
    const name=validName();if(!name)return;if(previewFrames.length)applyImportPreview();
    const id=crypto.randomUUID();if(persistScenarios([...scenarios,{id,name,profile:clean(profile)}],id)){activeName=name;render();say('已另存新情境；尚未寫入鍵盤。');}
  };
  $('scenarioCopy').onclick=()=>{
    const s=selected();if(!s)return;const id=crypto.randomUUID();
    if(persistScenarios([...scenarios,{...structuredClone(s),id,name:s.name.slice(0,35)+' 副本'}],id))say('已複製儲存的情境；目前草稿不變。');
  };
  $('scenarioDelete').onclick=async()=>{
    const s=selected();if(!s || !await decide('移除「'+s.name+'」？','只移除此瀏覽器的情境；目前草稿與板上設定保持不變。',{accept:'移除情境'}))return;
    if(persistScenarios(scenarios.filter(x=>x.id!==s.id)))say('情境已移除；目前草稿不變。');
  };
  $('read').textContent='讀回板上設定至草稿';
  $('read').onclick=async()=>{
    if(!connected || busy || !await replaceAllowed('讀回板上設定'))return;
    await action(async()=>{const data=await fetchBoard();loadDraft(data,matchingName(data));say('已重新讀回板上設定至草稿；尚未儲存到此瀏覽器。');});
  };
  $('backupBoard').onclick=()=>{
    if(!connected || busy)return;
    return action(async()=>{
      const data=await fetchBoard(),date=new Date().toISOString();
      download({format:'Fourkey-R9-v4',profile:data,backup:{source:'board',createdAt:date,studioVersion:'0.0.6',calibrationIncluded:false}},'Fourkey-R9-board-'+date.replace(/[:.]/g,'-')+'.json');
      say('板上設定與媒體已讀回並下載；不含磁軸校正值，目前草稿未變更。');
    });
  };
  $('exportProfile').onclick=()=>{
    download({format:'Fourkey-R9-v4',profile:clean(profile)},'Fourkey-R9-draft.json');
    say('已匯出目前草稿；未套用的圖片預覽不包含在檔案中。這不是即時板上備份。');
  };
  $('profileFile').onchange=async e=>{
    const file=e.target.files[0];e.target.value='';if(!file)return;
    try{
      if(file.size>98304)throw Error('size');
      const {format,profile:record}=JSON.parse(await file.text()),p=format==='Fourkey-R9-v2'?upgradeDraft(record):record;
      if(!['Fourkey-R9-v2','Fourkey-R9-v3','Fourkey-R9-v4'].includes(format) || !usable(p))throw Error('invalid');
      if(!await replaceAllowed('匯入設定'))return;
      loadDraft(p,'匯入設定');say('已匯入為草稿；尚未寫入鍵盤。');
    }catch{say('無法匯入，請選擇 Fourkey Studio 匯出的 R9 設定檔。');}
  };
  const write=$('write').onclick;
  $('write').onclick=async()=>{
    if(!connected || busy || step>=0 || importLoading)return;
    const text='將「'+activeName+'」草稿的四鍵、RGB 與 OLED 寫入鍵盤，取代板上設定；保留板上原有校正。'+(pending()?'目前圖片預覽也會套用。':'')+(unsaved()?'本機草稿尚未儲存，可取消後先儲存。':'');
    if(await decide('確認寫入鍵盤',text,{accept:'確認寫入'})){
      if(connected && !busy)await write();else say('連線已變更，請重新連接後再寫入。');
    }
  };
  window.addEventListener('beforeunload',e=>{if(unsaved()){e.preventDefault();e.returnValue='';}});
  window.r9Workspace={render,controls,recordBoard,connected(){boardSnapshot=null;boardUncertain=false;render();},uncertain(){boardUncertain=true;render();}};
  scenarioOptions();render();
})();
