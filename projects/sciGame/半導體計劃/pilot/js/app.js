/* 共用大廳。遊戲只在被選取時建立；離開時同步卸下輸入、計時與畫面。 */
(function (A) {
  'use strict';
  const {icon}=A.art,{pic}=A.pixel;
  const $=sel=>document.querySelector(sel);
  const page=$('#view'), dialog=$('#dialog'), soundButton=$('#sound');
  const option=new URLSearchParams(location.search);
  // 網站和單檔合輯由外層管理網址，獨立版仍保留街景及原本的書籤。
  const portal=window.frameElement?.hasAttribute('data-slot')
    ? window.frameElement : null;
  // 從觀察表另外開一個試玩分頁時，不讀寫平日的進度。
  const trial=option.get('trial')==='1';
  const db=A.storage.open(()=>trial?window.sessionStorage:window.localStorage);
  const hub=A.hub.create(A.bio.games,A.rules,db,{trial,first:option.get('first'),autoNext:!!portal});
  const {catalog}=hub;
  // 從課程進入時，選關、紀錄和圖鑑都沿用這份清單。書籤、收藏及獨立版保留完整選單。
  const order=portal?.dataset.courseGames?.split(' ').filter(id=>catalog[id])||hub.order;
  const mo=matchMedia('(prefers-reduced-motion: reduce)');
  let selected=hub.recent();
  let current=null, game=null, controller=null, audio=null, toastTimer=0, modalOnClose=null;
  const voices=new Set();
  function unlock() {
    if (!db.sound) return;
    try {
      const Context=window.AudioContext||window.webkitAudioContext;
      if (!Context) return;
      if (!audio) audio=new Context();
      if (audio.state==='suspended') audio.resume().catch(()=>{});
    } catch { /* 靜音時仍可看畫面遊玩 */ }
  }
  function hush() {
    for(const v of voices) { try { v.stop(); } catch {} }
    voices.clear();
  }
  function fx(name, rising=0) {
    if(!db.sound) return;
    unlock();
    if (!audio || audio.state!=='running') return;
    const notes={
      enter:[392,587], choose:[523], tap:[340], toggle:[650,920], tick:[520+45*rising],
      win:[392,523,659,784], crown:[523,659,784,1047,1319], wrong:[247,175],
      pulse:[930],echo:[660],snap:[360,182,105], bell:[988,1319], off:[330,250], mark:[770], pull:[270]
    }[name];
    if (!notes) return;
    notes.forEach((hz,i)=>{
      const osc=audio.createOscillator(), gain=audio.createGain();
      const t=audio.currentTime+.006+i*(name==='snap'?.049:.086);
      const span=name==='bell'?.57:name==='tick'?.055:name==='tap'?.065:.16;
      osc.type=name==='wrong'||name==='snap'?'triangle':'sine';
      osc.frequency.setValueAtTime(hz,t);
      if (name==='snap') osc.frequency.exponentialRampToValueAtTime(hz*.55,t+span);
      gain.gain.setValueAtTime(.0001,t);
      gain.gain.exponentialRampToValueAtTime(name==='tick'?.035:.085,t+.009);
      gain.gain.exponentialRampToValueAtTime(.0001,t+span);
      osc.connect(gain); gain.connect(audio.destination);
      voices.add(osc); osc.onended=()=>{ voices.delete(osc); osc.disconnect(); gain.disconnect(); };
      osc.start(t); osc.stop(t+span+.01);
    });
  }
  let conflictShown=false;
  function noticeConflict(){
    if(!current||conflictShown||!db.conflicted(current))return;
    conflictShown=true;
    const target=current;
    queueMicrotask(()=>{
      if(target!==current||!db.conflicted(target))return;
      game?.pause?.();
      modal('另一個分頁有新進度','<p>這一關已在其他分頁更新。這裡先暫停，避免蓋掉新進度。請留一個分頁接著玩。</p>',
        [{id:'hall',text:'回大廳'},{id:'load',text:'讀取新進度',theme:'yellow'}],action=>{
          if(action==='load')change(target);
          if(action==='hall')go(null);
        },false);
    });
  }
  function status() {
    noticeConflict();
    $('#storage-warning').hidden=db.writable;
    if(soundButton.getAttribute('aria-pressed')===String(db.sound))return;
    soundButton.innerHTML=icon(db.sound?'sound':'silent');
    soundButton.setAttribute('aria-pressed',String(db.sound));
    soundButton.setAttribute('aria-label',db.sound?'關閉音效':'開啟音效');
    soundButton.title=db.sound?'關閉音效':'開啟音效';
  }
  function notice(txt) {
    const n=$('#notice');
    clearTimeout(toastTimer);
    n.classList.remove('earned');
    n.hidden=!txt;
    n.textContent=txt;
    if(txt) toastTimer=setTimeout(()=>{n.hidden=true;},1850);
  }
  function closeModal(reason='dismiss') {
    if (!dialog.open) return;
    const cb=modalOnClose; modalOnClose=null;
    dialog.close();
    dialog.replaceChildren();
    cb?.(reason);
  }
  function modal(title,body,actions=[],onClose,canDismiss=true) {
    if (dialog.open) closeModal('replace');
    modalOnClose=onClose;
    dialog.dataset.dismiss=String(canDismiss);
    dialog.innerHTML=`<div class="dialog-pad">
      <div class="dialog-head"><h2 id="dialog-title">${title}</h2>
      ${canDismiss?`<button class="tool square" data-action="dismiss" aria-label="關閉">${icon('close')}</button>`:''}</div>
      ${body}
      <div class="dialog-actions">${actions.map(a=>`<button data-action="${a.id}" class="button ${a.theme||'light'}">${a.text}</button>`).join('')}</div>
    </div>`;
    dialog.showModal();
    dialog.scrollTop=0;
  }
  dialog.addEventListener('cancel',e=>{
    e.preventDefault(); if(dialog.dataset.dismiss==='true') closeModal();
  });
  dialog.addEventListener('click',e=>{
    const target=e.target.closest('[data-action]');
    if(target) closeModal(target.dataset.action);
    else if(e.target===dialog && dialog.dataset.dismiss==='true') {
      const r=dialog.getBoundingClientRect();
      if (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) closeModal();
    }
  });
  const saveNote=()=>!db.writable?'現在只能暫存，關閉後可能無法保留。':trial?
    '試玩進度只留在這個分頁，換人前請關閉。':'自動保存在這台裝置。同一個瀏覽器打開這個網址，就能接著玩。';
  function recordSheet(){
    game?.pause?.();
    const body=order.map(id=>{
      const g=catalog[id],row=hub.latest(id),scores=db.summary(g.routes[0]);
      const practice=g.bio||trial?null:g.routes.slice(1).map(hub.info).filter(item=>item.plays).sort((a,b)=>b.updated-a.updated)[0];
      const text=row.active?'接著玩 · '+row.name+(row.round?' · '+row.detail:''):
        g.bio?hub.total(id)+' 已完成':scores.plays?'完成 '+scores.plays+' 局 · 上次 '+scores.last+' 分':practice?'上次練習 · '+practice.name:'還沒開始';
      const mark=g.bio?(row.active?hub.total(id):''):scores.best!==null?'最佳 '+scores.best:
        practice?'單關 '+practice.best+' 分':'';
      return `<button class="entry" data-action="pick-${row.slot}">
        ${pic(id,36)}<span><strong>${g.title}</strong><small>${text}</small></span>
        <b>${mark}</b>${icon('chevron',17)}</button>`;
    }).join('');
    modal('我的紀錄',body+'<p class="dialog-note">'+saveNote()+'</p>',
      trial?[]:[{id:'levels',text:'查看每一關',theme:'yellow'}],action=>{
        if(action==='levels')choose(selected);
        else if(action.startsWith('pick-'))go(action.slice(5));
      });
  }
  function collection(){
    const {photo,feeding,reunion}=db.discoveries();
    return [
      ['daphnia','又見面了！',reunion,
        reunion?'顯微鏡下的小客人，原來也是小魚的午餐。':(photo?'已拍到全身':'拍到整隻水蚤')+' ＋ '+(feeding?'已拍到進食':'拍到水蚤吃藻'),photo&&!feeding?'B14a':'A02d'],
      ['A02','池水裡的小客人',photo,'用顯微鏡拍到整隻水蚤。','A02d'],
      ['B14','開飯時間',feeding,'在池塘拍到水蚤吃藻的那一刻。','B14a'],
      ['A15','穿過天窗',hub.cleared('A15a'),'引導幼苗穿過兩道遮板。','A15a'],
      ['malt','小葫蘆出爐',hub.cleared('malt')||hub.cleared('malt/gourd'),'把小葫蘆拉到最後一刻。','malt/gourd'],
      ['wire','亮燈了',hub.cleared('wire')||hub.cleared('wire/lamp'),'讓屋主驗收樓梯燈。','wire/lamp'],
      ...order.filter(id=>catalog[id].bio&&!['A02','A15','B14'].includes(id)).map(id=>{
        const g=catalog[id],next=g.levels.find(level=>!hub.cleared(level.id));
        return [id,g.title,!next,next?hub.total(id)+' ・ 接著挑戰「'+next.name+'」':'全關完成！再選一個不同的情境試試。',(next||g.levels[0]).id];
      })
    ];
  }
  function award(prior){
    if(trial||db.conflicted(current))return;
    const earned=collection().filter((row,i)=>row[2]&&!prior[i][2]);
    if(!earned.length)return;
    const [id,title]=earned[0];
    const el=$('#notice');
    clearTimeout(toastTimer);
    el.classList.add('earned');
    el.innerHTML=pic(id,35)+'<span>圖鑑 +'+earned.length+'　'+title+'</span>';
    el.hidden=false;
    toastTimer=setTimeout(()=>{el.hidden=true;},2600);
  }
  function gallery(){
    game?.pause?.();
    const badges=collection().filter(row=>order.includes(hub.routes.get(row[4])?.id));
    const body=badges.map(([id,title,got,hint,slot])=>
      `<button class="entry badge-line ${got?'got':''}" data-action="pick-${slot}">${pic(id,40)}
        <span><strong>${title}</strong><small>${hint}</small></span><b>${got?'已收藏':'去挑戰'}</b>${icon('chevron',18)}</button>`).join('');
    modal('發現圖鑑　'+badges.filter(row=>row[2]).length+' / '+badges.length,body,[],
      action=>{if(action.startsWith('pick-'))go(action.slice(5));});
  }
  function switcher(){
    game?.pause?.();
    const body=order.map(id=>{
      const g=catalog[id],entry=hub.latest(id);
      return `<button class="entry" data-action="pick-${entry.slot}">${pic(id,37)}
        <span><strong>${g.title}</strong><small>${entry.active?'接著玩 · '+entry.name:g.prompt}</small></span>
        ${icon('chevron',19)}</button>`;
    }).join('');
    modal('想去哪裡？',body,[{id:'levels',text:'自由選關',theme:'yellow'}],action=>{
      if(action==='levels')choose(selected);
      else if(action.startsWith('pick-'))go(action.slice(5));
    });
  }
  function choose(id){
    game?.pause?.();
    const g=catalog[id];
    const list=order.length>5||order.some(k=>!['malt','wire','A02','A15','B14'].includes(k));
    const semester={A:'國一上',B:'國一下',C:'國二上',D:'國二下',E:'國三上',F:'國三下',X:'跨領域',m:'國二上',w:'國三上'};
    const tabs=list?'<select aria-label="切換遊戲" class="choose-game">'+order.map(k=>
      `<option value="${k}" ${k===id?'selected':''}>${semester[k[0]]} ・ ${catalog[k].title}</option>`).join('')+'</select>':order.map(k=>`<button aria-pressed="${k===id}" data-action="group-${k}">${pic(k,26)}
        <span>${({malt:'拉糖',wire:'水電',A02:'細胞',B14:'池塘',A15:'小芽'})[k]}</span></button>`).join('');
    const levels=g.routes.filter(s=>!s.endsWith('/free')).map((s,i)=>{
      const row=hub.info(s),full=!g.bio&&i===0,num=full?'局':String(i+(g.bio?1:0)).padStart(2,'0');
      const exploring=g.bio&&hub.info(s+'/free').hasSave;
      const stats=row.best===null?'':' · 最佳 '+row.best+' 分';
      const detail=full?'整局挑戰':g.bio?(row.cleared?'挑戰成功':'挑戰'):'單關練習';
      const replay=g.bio&&row.result;
      return `<div class="choice-line ${replay?'has-replay':''}"><button class="entry" data-action="${replay?'again':'pick'}-${s}">
        <i class="num ${row.cleared?'passed':''}">${row.cleared?icon('check',19):num}</i>
        <span><strong>${row.name}</strong><small>${detail}${stats}</small></span>
        <b>${row.active?(full?row.detail:'接著玩'):row.cleared?'再挑戰':'開始'}</b>${icon('chevron',17)}</button>
        ${replay?`<button class="free-choice" aria-label="${row.name}・回看成果" data-action="pick-${s}">看成果</button>`:''}
        ${g.bio?`<button class="free-choice" aria-label="${row.name}・${exploring?'繼續探索':'自由探索'}" data-action="pick-${s}/free">${exploring?'繼續':'自由'}探索</button>`:''}</div>`;
    }).join('');
    const copy=g.bio?'每關都能直接玩。自由探索另外存，不計通關。':'整局和每個練習分開存，想練哪一關都可以。';
    modal('自由選關',`${order.length>1?(list?tabs:'<div class="tabs">'+tabs+'</div>'):''}<h3 class="list-title">${g.title}</h3>${levels}
      <p class="dialog-note">${copy}</p>`,[],action=>{
      if(action.startsWith('pick-'))go(action.slice(5));
      if(action.startsWith('again-')){
        const slot=action.slice(6);
        const prior=db.record(slot).save;
        // 重挑已完成的情境只清這次的操作，不刪除歷來通關與收藏。
        if(prior?.result)db.checkpoint(slot,A.bio.clean(prior.seed));
        if(slot===current)change(slot);else go(slot);
        return;
      }
      if(action.startsWith('group-')){
        choose(action.slice(6));
        dialog.querySelector('.choose-game,.tabs [aria-pressed="true"]')?.focus({preventScroll:true});
      }
    });
    dialog.querySelector('.choose-game')?.addEventListener('change',e=>closeModal('group-'+e.currentTarget.value));
  }
  function destroy(){
    closeModal('leave');
    if(game)game.destroy();
    controller?.abort();
    game=null;controller=null;
    notice('');hush();page.replaceChildren();
    db.flush();db.accept(current);conflictShown=false;
  }
  function setTop(id){
    document.body.dataset.scene=id||'hall';
    document.body.classList.toggle('trial',trial);
    document.title=(id?catalog[id].title+' · ':'')+'放學遊戲社';
    $('#brand').title=id?'回遊戲大廳':'放學遊戲社';
    $('#gallery').hidden=trial;
    status();
  }
  function change(slot){
    destroy();
    current=slot;
    db.accept(slot);
    const target=slot?hub.routes.get(slot):null;
    const id=target?.id;
    setTop(id);
    controller=new AbortController();
    const signal=controller.signal;
    const on=(el,key,fn,opts={})=>el.addEventListener(key,fn,{...opts,signal});
    const find=sel=>page.querySelector(sel);
    const now=()=>!signal.aborted;
    if(!id){
      game=A.lobby({page,on,find,hub,fx,notice,go,choose,mo,signal,selected,
        select:id=>{selected=id;},writable:()=>db.writable});
    }else{
      selected=id;
      const other=id==='wire'?'malt':'wire',g=catalog[id];
      const short=target.practice||g.bio;
      const again=short?'這關重來':'整局重來';
      page.innerHTML=`<section class="game ${g.bio?'life':''}" aria-labelledby="game-title">
        <div class="game-nav">
          <button data-global="home" aria-label="回大廳" class="flat">${icon('back',18)}回大廳</button>
          <h1 id="game-title">${g.title}</h1>
          <div class="nav-options">
          ${trial?'':`<button data-global="levels" class="flat">${icon('flag',17)}選關</button>`}
          <button data-global="swap" class="flat">${icon('swap',18)}換一款</button></div>
        </div>
        <div class="station" id="station"></div>
        <div class="game-foot">
          <button class="flat" data-global="help">${icon('info',18)}玩法說明</button>
          <span class="save-status">${icon('save',15)}<span>${trial?'分頁暫存':'自動保存'}</span></span>
          <button class="flat" data-global="restart">${icon('replay',17)}${again}</button>
        </div>
      </section>`;
      function restart(){
        game?.pause?.();
        modal('要從頭開始嗎？','<p>只重開'+(short?'這一關':'這一局')+'。已完成的紀錄和其他進度會保留。</p>',
          [{id:'cancel',text:'先不要'},{id:'restart',text:again,theme:'yellow'}],
          action=>{if(action==='restart'&&now()){db.checkpoint(slot,null);change(slot);fx('enter');}});
      }
      const writeSave=checkpoint=>{if(now()){db.checkpoint(slot,checkpoint);status();}};
      const complete=(score,again)=>{
        if(!now())return;
        const before=collection(),high=db.complete(slot,score,again);
        status();award(before);return high;
      };
      const saveBio=(snapshot,event)=>{
        if(!now())return;
        const before=(event.won||event.found.length)&&collection();
        db.saveBio(slot,snapshot,event);status();
        if(before)award(before);
      };
      const context={card:find('#station'),find,on,signal,now,fx,notice,modal,unlock,closeModal,go,
        choose:()=>choose(id),restart,slot,practice:target.practice,overlay:()=>dialog.open,
        writeSave,saveBio,complete,cleared:hub.cleared,record:()=>db.record(slot),other:order.includes(other)?catalog[other].title:null,mo};
      const make=g.bio?A.bio.make:id==='malt'?A.makeMalt:A.makeWire;
      game=make(context);
      on(page,'click',e=>{
        const k=e.target.closest('[data-global]')?.dataset.global;
        if(k==='help')game.help();
        if(k==='restart')restart();
        if(k==='levels')choose(id);
        if(k==='swap')trial?go(other):switcher();
        if(k==='other'||k==='home')go(k==='other'?other:null);
      });
      on(document,'visibilitychange',()=>{if(document.hidden){game?.pause?.();hush();}});
      on(window,'blur',()=>game?.pause?.());
      on(window,'keydown',e=>{if(e.key==='Escape'&&!dialog.open)game?.togglePause?.();});
    }
    window.scrollTo(0,0);page.focus({preventScroll:true});
    if(portal && id)portal.dispatchEvent(new CustomEvent('arcade-play',{detail:{id,slot}}));
  }
  function go(request){
    const slot=hub.route(request);
    if(current===slot)return;
    if(portal){
      if(slot){ change(slot);fx('enter'); }
      else { destroy();portal.dispatchEvent(new Event('arcade-home')); }
      return;
    }
    const hash=slot?'#'+slot:'#hall';
    try{history.pushState(null,'',hash);}catch{location.hash=hash;}
    change(slot);fx(slot?'enter':'tap');
  }
  $('#brand-face').innerHTML=pic('cat',47);
  $('#records').innerHTML=icon('trophy',21)+'<span>我的紀錄</span>';
  $('#gallery').innerHTML=icon('book',21)+'<span>圖鑑</span>';
  $('#brand').addEventListener('click',()=>go(null));
  soundButton.addEventListener('click',()=>{
    db.soundOn(!db.sound);status();
    if(!db.sound)hush();else fx('choose');
    notice(db.sound?'音效開啟':'音效關閉');
  });
  $('#records').addEventListener('click',recordSheet);
  $('#gallery').addEventListener('click',gallery);
  function restore(){
    const slot=hub.route(location.hash.slice(1));
    if(slot!==current)change(slot);
  }
  window.addEventListener('hashchange',restore);
  window.addEventListener('popstate',restore);
  window.addEventListener('pagehide',()=>{game?.pause?.();db.flush();hush();});
  window.addEventListener('storage',e=>{
    if(trial)return;
    const updated=db.refresh(e.key,current);
    status();
    if(updated){game?.refresh?.();if(!db.sound)hush();}
  });
  change(hub.route(portal ? portal.dataset.slot : location.hash.slice(1)));
})(Arcade);
