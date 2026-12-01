'use strict';
// Browser-only workspace. Firmware protocol and calibration are unchanged.
(() => {
  // Reuse the previous draft key so a same-origin upgrade keeps the current setup.
  const DRAFT='fourkey-r9-draft-006';
  const clean=p=>Object.fromEntries(Object.keys(defaults).map(k=>[k,k==='bitmap'?'':structuredClone(p[k])]));
  const fingerprint=p=>JSON.stringify(clean(p));
  let savedDraft=fingerprint(profile);
  const pending=()=>previewFrames.length>0 || importLoading;
  const unsaved=()=>fingerprint(profile)!==savedDraft || pending();
  function controls(){
    const locked=busy || step>=0 || importLoading;
    $('backupBoard').disabled=!connected || locked;
    for(const selector of ['.editor .body','.editor .tabs','.keypicker'])document.querySelector(selector).inert=busy || step>=0;
    for(const id of ['save','exportProfile','importProfile'])$(id).disabled=locked;
  }
  function saveDraft(){
    if(importLoading){say('圖片仍在讀取，請稍候。');return false;}
    if(previewFrames.length)applyImportPreview();
    try{localStorage.setItem(DRAFT,JSON.stringify({profile:clean(profile)}));savedDraft=fingerprint(profile);say('草稿已儲存至此瀏覽器；尚未寫入鍵盤。');return true;}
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
  function loadDraft(p){resetImport();profile=clean(p);sync();}
  function download(record,filename){
    const blob=new Blob([JSON.stringify(record,null,2)],{type:'application/json'}),link=document.createElement('a');
    link.href=URL.createObjectURL(blob);link.download=filename;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1500);
  }
  async function fetchBoard(){
    if(!connected)throw Error('請先連接鍵盤，才能讀回板上設定。');
    const port=activePort,m=await request('hello');
    if(m.device!=='FOURKEY-R9' || m.version!==4)throw Error('裝置或韌體版本不符');
    const data=m.profile.media?await restoreMedia(m.profile):structuredClone(m.profile);
    if(activePort!==port || !connected)throw Error('讀回期間連線中斷，未建立新的備份。');
    if(!usable(data))throw Error('板上設定或動畫不完整，未建立備份。');
    onDevice=m.profile;return clean(data);
  }
  $('save').onclick=saveDraft;
  $('read').textContent='讀回板上設定至草稿';
  $('read').onclick=async()=>{
    if(!connected || busy || !await replaceAllowed('讀回板上設定'))return;
    await action(async()=>{const data=await fetchBoard();loadDraft(data);say('已重新讀回板上設定至草稿；尚未儲存到此瀏覽器。');});
  };
  $('backupBoard').onclick=()=>{
    if(!connected || busy)return;
    return action(async()=>{
      const data=await fetchBoard(),date=new Date().toISOString();
      download({format:'Fourkey-R9-v4',profile:data,backup:{source:'board',createdAt:date,studioVersion:'0.0.12',calibrationIncluded:false}},'Fourkey-R9-board-'+date.replace(/[:.]/g,'-')+'.json');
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
      loadDraft(p);say('已匯入為草稿；尚未寫入鍵盤。');
    }catch{say('無法匯入，請選擇 Fourkey Studio 匯出的 R9 設定檔。');}
  };
  const write=$('write').onclick;
  $('write').onclick=async()=>{
    if(!connected || busy || step>=0 || importLoading)return;
    const text='將目前草稿的四鍵、RGB 與 OLED 寫入鍵盤，取代板上設定；保留板上原有校正。'+(pending()?'目前圖片預覽也會套用。':'')+(unsaved()?'本機草稿尚未儲存，可取消後先儲存。':'');
    if(await decide('確認寫入鍵盤',text,{accept:'確認寫入'})){
      if(connected && !busy)await write();else say('連線已變更，請重新連接後再寫入。');
    }
  };
  window.addEventListener('beforeunload',e=>{if(unsaved()){e.preventDefault();e.returnValue='';}});
  window.r9Workspace={controls};
  controls();
})();
