(function(A){
'use strict';
const {icon}=A.art,{brush,token}=A.pixel;

// 攤位上的一口試玩。這裡不計分，也不會動到正式存檔。
function sample(btn,id,on,fx,mo){
  const names={malt:'按住試拉',wire:'試開燈',A02:'轉動鏡頭',A15:'曬曬太陽',B14:'餵小魚'};
  btn.innerHTML='<canvas width="70" height="23" aria-hidden="true"></canvas><span>'+names[id]+'</span>';
  const line=btn.querySelector('span'),q=brush(btn.firstChild.getContext('2d'));
  const {r,o,l,star,box}=q;
  btn.setAttribute('aria-label',names[id]+'，大廳小遊戲，不計分');
  let down=false,started=0,timer=0,level=0,reset=0;
  function paint(){
    q.ctx.clearRect(0,0,70,23);
    if(id==='malt'){
      const end=18+Math.min(level,43);
      box(2,6,9,13,'#e17740');r(4,6,5,12,'#ffd47f');r(5,8,1,9,'#fff3bb');
      r(44,1,11,2,'#7beac6');r(44,20,11,2,'#7beac6');
      r(44,3,2,2,'#7beac6');r(53,3,2,2,'#7beac6');
      if(level<43){
        const n=level<14?4:level<24?3:level<34?2:1;
        for(let x=9;x<end;x++){
          const k=n+Math.max(0,4-Math.min(x-9,end-x));
          r(x,11-k,1,2*k+1,'#d3632e');r(x,11-k,1,2*k,'#ffb13b');r(x,11-k,1,1,'#ffffb8');
        }
      }else{r(11,9,8,4,'#ffd052');star(37,10,'#ff7165',4);}
      l(end-2,18,end+2,4,'#e58d50',3);l(end-2,18,end+2,4,'#fff4b3',1);
      if(level>=26&&level<=36){star(34,6,'#fffad5',2);star(22,16,'#ffcf55');}
    }else if(id==='wire'){
      box(8,5,13,14,'#827d9f');r(10,level?7:12,9,4,'#fbdf91');
      r(21,11,21,2,level?'#ffd466':'#8d83b1');r(44,16,8,4,'#bfc4f1');
      o(48,10,7,7,level?'#ffcf4b':'#968495');if(level){o(47,9,4,5,'#fff8bf');star(57,5);star(37,16);}
    }else if(id==='B14'){
      token(q,level?35:48,12,'B14');r(5,19,60,1,'#4fc1ca');r(15,level?10:7,4,3,'#ffe16e');
      if(level){star(26,7);star(39,3);r(14,14,5,2,'#9ffa57');}
    }else if(id==='A02'){
      token(q,15,12,'A02');o(47,11,11,11,'#8de6dd');o(47,11,9,9,'#12697c');
      for(let i=0;i<(level?1:6);i++)o(level?47:42+i*2,level?11:7+i%3*4,level?6:2,level?5:1,'#9affae');
      if(level)o(45,11,2,2,'#558dc8');
    }else{
      r(26,17,16,5,'#b1694c');r(25,17,18,2,'#ffbc68');
      if(level){token(q,34,10,'A15');star(18,10);star(45,6);}
      else o(34,15,3,2,'#f3ca8c');
      o(55,7,4,4,'#ffc14e');
    }
  }
  function stop(){
    if(!down)return;
    down=false;clearInterval(timer);btn.classList.remove('down');
    line.textContent=level>=43?'啪！糖斷了':level>=26&&level<=36?'剛剛好！':level>36?'早點放開':'再拉長一點';
    fx(level>=43?'snap':level>=26&&level<=36?'win':'tap');
    clearTimeout(reset);
    reset=setTimeout(()=>{level=0;line.textContent=names[id];paint();},1250);
  }
  function start(){
    if(down||id!=='malt')return;
    clearTimeout(reset);started=performance.now();down=true;level=0;line.textContent='綠線放手！';
    btn.classList.add('down');fx('pull');
    timer=setInterval(()=>{
      level=Math.floor((performance.now()-started)*.022);
      paint();
      if(level>=43)stop();
    },mo.matches?70:32);
  }
  if(id==='malt'){
    on(btn,'pointerdown',e=>{
      if(!e.isPrimary||e.button!==0)return;
      e.preventDefault();btn.setPointerCapture(e.pointerId);start();
    });
    for(const event of ['pointerup','pointercancel','lostpointercapture','blur'])on(btn,event,stop);
    on(btn,'contextmenu',e=>e.preventDefault());
    on(btn,'keydown',e=>{if(['Space','Enter'].includes(e.code)){e.preventDefault();if(!e.repeat)start();}});
    on(btn,'keyup',e=>{if(['Space','Enter'].includes(e.code)){e.preventDefault();stop();}});
    on(window,'blur',stop);
  }else on(btn,'click',()=>{
    level=level?0:1;
    fx(level?'bell':'tap');paint();
    line.textContent=level?({wire:'亮了！',B14:'吃到了！',A02:'放大十倍',A15:'發芽了！'})[id]:names[id];
  });
  paint();
  return ()=>{clearInterval(timer);clearTimeout(reset);btn.classList.remove('down');};
}
A.lobby=function({page,on,find,hub,fx,go,choose,mo,signal,selected,select,writable}){
  const {catalog,order,trial}=hub;
  const spots=order.map(id=>`<button class="spot" type="button" data-game="${id}" title="${catalog[id].title}">
    <span class="sign">${catalog[id].label}<i></i></span></button>`).join('');
  page.innerHTML=`<section class="town" aria-label="放學後的街口">
      <h1 class="sr-only">放學遊戲社，點選地點就能玩</h1>
      <div class="street" aria-label="選遊戲">
        <canvas class="land" aria-hidden="true"></canvas>${spots}
      </div>
      <div class="dock">
        <div class="dock-inner">
          <button class="mini" type="button"></button>
          <div class="pitch" aria-live="polite"><div class="pitch-name"><h2></h2><span></span></div><p></p></div>
          <div class="launch">
            ${trial?'':`<button id="levels" class="arcade-button">${icon('flag',19)}自由選關</button>`}
            <button id="play" class="arcade-button"></button>
          </div>
        </div>
      </div>
    </section>`;
  const buttons=Object.fromEntries(order.map(id=>[id,find('[data-game="'+id+'"]')]));
  const draw=A.street.street(find('.land'),buttons,order,()=>selected,signal,mo);
  let demoController=null,dispose=null,delay;
  function update(){
    for(const id of order){
      const btn=buttons[id],target=hub.latest(id);
      btn.classList.toggle('chosen',id===selected);
      btn.classList.toggle('started',target.active);
      btn.classList.toggle('won',!target.active&&target.cleared);
      btn.setAttribute('aria-label',(target.active?'接著玩':target.result?'回看成果':'開始挑戰')+'・'+catalog[id].title);
    }
    const entry=hub.latest(selected),g=catalog[selected];
    const action=entry.active?'接著玩':entry.result?'回看成果':'開始玩';
    const saved=entry.active||entry.result;
    find('.pitch h2').textContent=g.title;
    find('.pitch-name span').textContent=!writable()?'暫存中':trial?'分頁暫存':
      entry.active?'已自動保存':entry.cleared?hub.total(selected):'';
    find('.pitch p').textContent=saved?
      entry.name+(entry.active&&!entry.practice&&!g.bio?' · '+entry.detail:entry.result?' · 已通關':''):g.prompt;
    find('#play').innerHTML=icon('play',20)+action;
    draw();
  }
  function activate(id,initial=false){
    if(selected===id&&!initial)return;
    const changed=selected!==id;
    selected=id;select(id);
    if(changed)fx('tick',1);
    update();
    dispose?.();demoController?.abort();
    demoController=new AbortController();
    const listen=(el,event,action)=>el.addEventListener(event,action,{signal:demoController.signal});
    dispose=sample(find('.mini'),id,listen,fx,mo);
  }
  function open(id){
    clearTimeout(delay);
    if(selected!==id)select(id);
    go(hub.latest(id).slot);
  }
  for(const id of order){
    const btn=buttons[id];
    on(btn,'pointerenter',e=>{
      if(e.pointerType!=='mouse')return;
      clearTimeout(delay);delay=setTimeout(()=>activate(id),140);
    });
    on(btn,'pointerleave',()=>clearTimeout(delay));
    on(btn,'focus',()=>activate(id));
    on(btn,'click',()=>open(id));
  }
  if(!trial)on(find('#levels'),'click',()=>choose(selected));
  on(find('#play'),'click',()=>open(selected));
  on(window,'keydown',e=>{
    if(document.querySelector('dialog[open]')||e.metaKey||e.ctrlKey||e.altKey)return;
    if(e.key==='Enter'&&!e.target.closest('button')){e.preventDefault();open(selected);return;}
    const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];
    if(!delta)return;
    e.preventDefault();
    const origin=buttons[selected].getBoundingClientRect();
    const next=order.map(id=>{
      const rect=buttons[id].getBoundingClientRect(),dx=rect.left-origin.left,dy=rect.top-origin.top;
      const distance=delta[0]*dx+delta[1]*dy;
      return {id,distance:distance>2?distance+Math.abs(delta[0]*dy-delta[1]*dx)*1.4:Infinity};
    }).sort((a,b)=>a.distance-b.distance)[0];
    if(Number.isFinite(next.distance))buttons[next.id].focus({preventScroll:true});
  });
  activate(selected,true);
  return {refresh:update,destroy(){clearTimeout(delay);dispose?.();demoController?.abort();}};
};
})(Arcade);
