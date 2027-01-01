(function(A) {
  'use strict';
  const {icon,mascot}=A.art, {malt:M,mean}=A.rules;
  A.makeMalt=function(ctx) {
    const {card,find,on,fx,writeSave,complete,record,modal,overlay}=ctx;
    const data=record().save || {round:0,scores:[],last:null,phase:'ready',mark:null};
    let active,review=null,stage,observer,raf=0,paused=false,paintTime=0,frameTime=0,accum=0;
    let pointer=null,buttonSource='',heldKey=false,started=false,passed=false,level=0,visibleTrace=true;
    let high=false,finishPoints=0,previousBest=record().best,priorOverall=record().last;
    const single=ctx.practice;
    const mold=()=>single||M.molds[data.round];
    const finished=()=>(single||data.round===2) && review && !review.broke;
    const markPos=()=>data.mark;
    function save() {
      if(!finished())return writeSave(data);
      // 最後一根也能替下一次留下記號。成績已結算，恢復時直接準備重拉。
      writeSave(data.mark===null?null:{...data,phase:'ready',last:review,result:null,
        frozen:null,finalRetry:!single});
    }
    function paint() {
      stage?.draw({active,review,previous:visibleTrace?data.last:null,mark:markPos(),t:ctx.mo.matches?0:paintTime,passed});
    }
    function releaseControls() {
      pointer=null;heldKey=false;buttonSource='';
    }
    function stopFrames() {
      cancelAnimationFrame(raf);raf=0;frameTime=0;accum=0;
    }
    function animate(timestamp) {
      raf=0;
      if (!ctx.now()||paused||review||!stage)return;
      if(document.hidden){pause();frameTime=0;return;}
      const elapsed=frameTime?Math.min(.1,(timestamp-frameTime)/1000):0;
      frameTime=timestamp;paintTime+=elapsed;
      if(active.status==='pulling') {
        accum+=elapsed;
        while(accum+1e-8>=M.STEP){
          M.tick(active);accum-=M.STEP;
          if(active.status!=='pulling'){settle();return;}
          if(active.frames%60===0)savePull();
        }
        if(data.last?.broke && active.z>data.last.z && !passed) {
          passed=true;fx('win');ctx.notice('超過上次的斷點了！');
        }
        const combo=Math.floor(active.streak/.45);
        if(combo>level)fx('tick',Math.min(8,combo));
        level=combo;
        meters();
      }
      paint();
      if(active.status==='pulling'||!ctx.mo.matches)raf=requestAnimationFrame(animate);
      else raf=0;
    }
    function settle(){
      stopFrames();releaseControls();
      review=M.report(active,data.mark);
      data.frozen=null;
      data.result=review;
      data.mark=null;
      data.phase='review';
      if(finished()) {
        finishPoints=mean([...data.scores,review.fit]);
        previousBest=record().best;priorOverall=record().last;
        high=complete(finishPoints,Boolean(data.finalRetry));
        fx(high?'crown':'win');
      } else {
        // 只有換下一根時才會把這次的成績帶進下一根。
        save();
        fx(review.broke?'snap':'win');
      }
      render();
    }
    function showPause() {
      find('#hold')?.classList.remove('pushed');
      find('#hold').setAttribute('aria-pressed','false');
      find('#resting').hidden=false;
      find('#pause').hidden=true;
      find('#hold').disabled=true;
    }
    function savePull(){
      // 只在存檔副本放開按鍵，重載才暫停。操作中的手感不會被定時儲存打斷。
      const frozen=active.held?{frames:active.frames,events:[...active.events,[active.frames,-1]]}:M.freeze(active);
      writeSave({...data,frozen,phase:'paused'});
    }
    function suspend() {
      if(review||paused||active.status!=='pulling')return false;
      paused=true;
      M.input(active,false,true);
      releaseControls();stopFrames();
      data.frozen=M.freeze(active);data.phase='paused';save();
      return true;
    }
    function pause() {
      if(!suspend())return;
      showPause();
      find('#resume').focus({preventScroll:true});
      paint();
    }
    function resume(){
      if(!paused || overlay())return;
      paused=false;data.phase='ready';data.frozen=null;
      find('#resting').hidden=true;find('#hold').disabled=false;find('#pause').hidden=false;
      find('#hold').focus({preventScroll:true});
      frameTime=0;raf=requestAnimationFrame(animate);fx('tap');
    }
    function press(source) {
      if (review||overlay()||paused||active.held)return;
      if(!started){started=true;find('#pause').disabled=false;frameTime=0;}
      buttonSource=source;
      M.input(active,true);savePull();fx('pull');
      find('#hold').classList.add('pushed');
      find('#hold').setAttribute('aria-pressed','true');
      if(!raf){frameTime=0;raf=requestAnimationFrame(animate);}
      meters();
    }
    function release(source) {
      if(buttonSource!==source||review||paused||!active.held)return;
      M.input(active,false);savePull();
      buttonSource='';
      find('#hold').classList.remove('pushed');
      find('#hold').setAttribute('aria-pressed','false');
      meters();
    }
    function meters() {
      const v=active, result=M.fit(v), ready=v.status==='ready';
      const pct=M.score(v);
      const msg=ready?'等你開拉':result===0?'貼合中':result>0?'偏粗':'偏細';
      const f=find('#match');
      f.textContent=msg; f.dataset.fit=ready?'none':String(result);
      const fire=Math.round(v.heat*100);
      find('#heat-bar').style.setProperty('--value',fire+'%');
      find('#speed-bar').style.setProperty('--value',(v.speed*50)+'%');
      find('#speed').textContent=v.speed.toFixed(2);
      find('#fire').textContent=fire+'%';
      find('#fit-value').textContent=ready?'—':pct+'%';
      const caption=find('#coach');
      if(ready)caption.textContent=mold()==='gourd'?'跟著新模子，拉出小葫蘆的細腰。':'按住開始拉，讓糖棒貼著藍色虛線。';
      else if(mold()==='gourd')caption.textContent=`已拉 ${Math.floor(v.z/M.LENGTH*100)}% · ${Math.floor(v.t)} 秒`;
      else if(result===0)caption.textContent=v.streak>.45?'抓到感覺了！留意下一個轉彎。':'糖棒和模子對上了！';
      else if(result<0)caption.textContent=v.held?'越來越細，試試鬆手。':'已經鬆手，等它慢慢回粗。';
      else caption.textContent=v.held?'拉速增加中，粗細會慢半拍。':'有點粗，按住拉快一點。';
    }
    function updateMarker(){
      const message=find('#marker-message'), slider=find('#marker');
      if(!slider)return;
      const z=data.mark,near=M.around(review.releases,z);
      const comparison=near.length?' · 附近的鬆手點 '+near.map(M.position).join('、'):'';
      message.textContent=z===null?'可點模子留下鬆手記號，也能直接重拉。':
        `下次${data.round===1&&!review.broke?'重拉同款時':''}預計在 ${M.position(z)} 鬆手${comparison}`;
      slider.setAttribute('aria-valuetext',z===null?'還沒留記號':message.textContent);
      find('#clear-mark').hidden=z===null;
      paint();
    }
    function setMark(slider){
      data.mark=slider.valueAsNumber/100;updateMarker();
    }
    function next(advance) {
      if(!review)return;
      const prior=review;
      if(finished()&&!single)data.finalRetry=true;
      if(advance){
        if(review.broke||single||data.round===2)return;
        data.scores.push(prior.fit);data.round++;
      }
      if(prior.mold!==mold()){data.mark=null;data.last=null;}
      else data.last=prior;
      review=null;
      data.phase='ready';data.frozen=null;
      data.result=null;
      visibleTrace=true;
      save();render();fx('enter');
    }
    function retryPaused(){
      if(!paused)return;
      data.phase='ready';data.frozen=null;
      save();render();fx('enter');
      find('#hold').focus({preventScroll:true});
    }
    function newRun(){
      if(!finished())return;
      Object.assign(data,{round:0,scores:[],phase:'ready',last:null,result:null,mark:null,finalRetry:false,frozen:null});
      review=null;visibleTrace=true;save();render();fx('enter');
    }
    function help(){
      pause();
      modal('怎麼拉出好看的糖棒？',`<ol>
        <li>按住「拉快」或空白鍵，糖會越拉越細。放開會減速，糖還會繼續長。</li>
        <li>看藍色虛線，讓上下邊緣都貼著模子。糖的粗細慢半拍才改變，鍋火也會影響粗細。</li>
        <li>${single?'這次只練一根，成績會分開保存。':'一局拉三根。前兩根用同一個模子，最後一根換小葫蘆。'}斷了可直接重拉。</li>
        <li>拉完可在模子上留下自己的鬆手記號。跳過、移動或清除都不扣分。</li>
        <li>按「量糖棒」，挑前段、中段或後段，用圖上的尺量這次拉出的糖棒。</li>
        </ol><p class="dialog-note">每根按貼合的長度占整個模子的比例計分。${single?'':'整局取三根的平均。'}途中換遊戲會自動暫停這根糖。</p>`,
        [{id:'ok',text:'知道了',theme:'yellow'}]);
    }
    function comparison(){
      const r=review, p=data.last;
      const bits=[];
      if(p) {
        const d=r.fit-p.fit;
        if(p.broke&&!r.broke)bits.push(`上次在 ${M.position(p.z)} 拉斷，這次拉完了！`);
        else if(r.broke&&p.broke)bits.push(`上次斷點 ${M.position(p.z)} · 這次 ${M.position(r.z)}`);
        else if(!r.broke)bits.push(`上一根 ${p.fit}% · ${!d?'一樣':(d>0?'多 ':'少 ')+Math.abs(d)+' 個百分點'}`);
      }
      if(r.intent!==null){
        const near=M.around(r.releases,r.intent);
        const shown=near.length?'記號旁的鬆手點 '+near.map(M.position).join('、'):'這次沒鬆手';
        bits.push(`原先預計 ${M.position(r.intent)} · ${shown}`);
      }
      if(r.interrupted.length)bits.push('暫停與操作中斷已分開記錄');
      return bits.length?`<p class="compare">${bits.join('　')}</p>`:'';
    }
    function reviewArea(){
      const r=review, [title,detail]=M.feedback(r), final=finished();
      const last=priorOverall===null?'':` · 上次 ${priorOverall} 分`;
      const award=final?(high && previousBest!==null?'打破紀錄！':'本局完成！')+' '+finishPoints+' 分':'';
      const marks=`<div class="marker-row"><span id="marker-message"></span><button class="flat" id="clear-mark" hidden>清除記號</button></div>`;
      const switchGame=ctx.other?'<button class="button light" data-global="other">換玩工單</button>':
        '<button class="button light" data-global="levels">換個模子</button>';
      let actions;
      if(r.broke) actions=`<button class="button" id="retry">${icon('replay')}再拉一次</button>${switchGame}`;
      else if(final&&single) actions=`<button class="button" id="retry">${icon('replay')}再拉一次</button><button class="button light" data-global="levels">換個模子</button><button class="flat" data-global="home">回大廳</button>`;
      else if(final) actions=`<button class="button" id="retry">${icon('replay')}再拉小葫蘆</button><button class="button light" id="new-run">再玩一局</button>${switchGame}<button class="flat" data-global="home">回大廳</button>`;
      else if(data.round===0)actions=`<button class="button light" id="retry">${icon('replay')}重拉這根</button><button class="button" id="next">下一根 · 同款模子${icon('next')}</button>`;
      else actions=`<button class="button light" id="retry">${icon('replay')}重拉這根</button><button class="button" id="next">挑戰小葫蘆${icon('next')}</button>`;
      return `<div class="review-body">
        ${marks}
        <div class="result-banner ${r.broke?'fail':''}" role="status">
          ${mascot('malt',r.broke?'sad':'win')}
          <div><h3>${title}</h3><p>${detail}</p></div>
        </div>
        ${comparison()}
        ${final?`<div class="final-score">${icon('trophy',22)}<strong>${award}</strong><small>${[...data.scores,r.fit].join(' ／ ')}%${last}</small></div>`:''}
        <div class="actions">${actions}</div>
        ${final?`<details class="facts"><summary>為什麼鬆手了，糖還是會變細？</summary>
          <p>在遊戲裡，鬆手後拉速才開始下降，粗細還要一點時間才跟上。鍋火變旺也會讓糖變細。比較兩根時，記得看看它們到達同一位置的火力。</p>
          <p>製造晶圓時，拉出矽晶棒也要控制拉速和溫度。拉糖是幫助理解的比喻，矽還會依照晶種的排列結晶。</p></details>`:''}
      </div>`;
    }
    function render(){
      observer?.disconnect();stopFrames();releaseControls();paused=false;started=false;passed=false;level=0;
      const frozen=data.phase==='paused'?M.thaw(mold(),data.frozen):null;
      if(data.phase==='paused'&&!frozen){data.phase='ready';data.frozen=null;}
      active=frozen||M.fresh(mold());paintTime=active.t;
      if(frozen) {
        started=true;paused=true;
        passed=Boolean(data.last?.broke&&active.z>data.last.z);
        level=Math.floor(active.streak/.45);
      }
      const last=data.last, result=Boolean(review);
      const heading=M.moldName[mold()];
      find('[data-global="restart"]').hidden=Boolean(finished());
      const mood=result?(review.broke?'sad':'win'):'smile';
      card.innerHTML=`<header class="station-header">
        ${mascot('malt',mood)}
        <div><div class="sub">${single?'單關練習':'第 '+(data.round+1)+' 根 ／ 共 3 根'}</div><h2>${heading}</h2></div>
        <div class="steps" aria-hidden="true">${(single?[single]:M.molds).map((_,i)=>`<span class="${i<data.round?'done':i===data.round?'here':''}">${i<data.round?icon('check',17):i+1}</span>`).join('')}</div>
      </header>
      <div class="inset">
        <div class="malt-status">
          ${result?`<strong>貼合度 <b>${review.fit}%</b></strong><span class="guidance">${review.time.toFixed(1)} 秒</span><button type="button" class="flat" id="measure">量糖棒</button>`:
            `<span id="coach"></span><button aria-label="暫停拉糖" type="button" id="pause" class="flat" disabled>${icon('pause',16)}暫停</button>`}
        </div>
        <div class="malt-board ${result?'viewing':''}">
          <canvas id="syrup" aria-label="${heading}。從左到右對照虛線模子和金色糖棒。"></canvas>
          ${result?`<input type="range" id="marker" min="0" max="520" step="1" value="${Math.round((data.mark??review.releases.at(-1)??review.z)*100)}" aria-label="下次想鬆手的位置" aria-describedby="marker-message">`:''}
          <div class="legend">
            <span><i class="dash-goal"></i>目標模子</span>
            <span><i class="dash-sugar"></i>糖棒</span>
            ${result&&review.releases.length?'<span><i class="dot-release"></i>鬆手</span>':''}
            ${last?`<button id="compare-line" aria-pressed="${visibleTrace}"><i class="dash-last"></i>上一根${icon('eye',16)}</button>`:''}
            ${!last&&!result?'<span class="direction">拉糖方向 →</span>':''}
          </div>
          <div id="resting" class="resting" hidden><strong>暫停中</strong><div><button id="resume" class="button yellow">${icon('play')}繼續拉糖</button><button id="restart-stick" class="button light">${icon('replay',18)}重拉這根</button></div></div>
        </div>
        ${result?reviewArea():`<div class="meters">
          <div><div class="stat">${icon('speed',18)}拉速 <b id="speed"></b></div><div id="speed-bar" class="gauge"></div></div>
          <div><div class="stat">${icon('fire',17)}鍋火 <b id="fire"></b></div><div id="heat-bar" class="gauge"></div></div>
          <div class="fit-box"><span id="match" class="badge"></span><div>整根貼合度 <b id="fit-value"></b></div></div>
        </div>
        <div class="hold-row"><button id="hold" aria-label="按住拉快，放開減速" aria-pressed="false" class="button">${icon('press',24)}按住拉快 <small>放開減速</small><kbd>空白鍵</kbd></button></div>`}
      </div>`;
      const marker=find('#marker');
      stage=A.maltStage(find('#syrup'),marker);
      const resize=()=>{if(!ctx.now())return;stage.size();paint();};
      observer=new ResizeObserver(resize);observer.observe(find('#syrup'));resize();
      if(result){
        const pct=M.position;
        const lastRelease=review.releases.at(-1);
        find('#syrup').setAttribute('aria-label',heading+'。'+
          (lastRelease===undefined?'沒有鬆手。':'最後鬆手在 '+pct(lastRelease)+'。')+
          (review.broke?'斷點在 '+pct(review.z)+'。':review.miss?'在 '+pct(review.miss.z)+(review.miss.error>0?' 偏粗。':' 偏細。'):''));
        marker.oninput=()=>setMark(marker);
        marker.onchange=()=>{setMark(marker);save();fx('mark');};
        marker.onclick=()=>{setMark(marker);save();};
        updateMarker();
      } else {
        meters();
        if(paused){find('#pause').disabled=false;showPause();}
        else raf=requestAnimationFrame(animate);
      }
    }
    on(card,'click',e=>{
      const b=e.target.closest('button');
      if(!b)return;
      switch(b.id){
        case 'retry': next(false);break;
        case 'next': next(true);break;
        case 'new-run':newRun();break;
        case 'pause':pause();break;
        case 'measure':A.candyRuler(review.samples,modal);break;
        case 'restart-stick':retryPaused();break;
        case 'resume':resume();break;
        case 'compare-line':
          visibleTrace=!visibleTrace;b.setAttribute('aria-pressed',String(visibleTrace));paint();break;
        case 'clear-mark':
          data.mark=null;
          find('#marker').focus({preventScroll:true});
          updateMarker();save();break;
      }
    });
    on(card,'pointerdown',e=>{
      const button=e.target.closest('#hold');
      if(!button||button.disabled||buttonSource||!e.isPrimary||e.button!==0)return;
      e.preventDefault();
      pointer=e.pointerId;
      try {button.setPointerCapture(pointer);} catch {}
      press('pointer');
    });
    on(window,'pointerup',e=>{if(pointer===e.pointerId){pointer=null;release('pointer');}});
    on(window,'pointercancel',e=>{if(pointer===e.pointerId)pause();});
    on(card,'lostpointercapture',e=>{if(pointer===e.pointerId)pause();});
    on(card,'contextmenu',e=>{if(e.target.closest('#hold'))e.preventDefault();});
    on(window,'keydown',e=>{
      if(ctx.overlay()||review||e.altKey||e.ctrlKey||e.metaKey)return;
      if((e.code==='Space'||e.key==='Enter')&&e.target?.closest?.('button')&&e.target.id!=='hold')return;
      if(e.code==='Space'||(e.key==='Enter'&&e.target.id==='hold')){
        e.preventDefault();
        if(!e.repeat&&!heldKey&&!buttonSource&&!paused){heldKey=e.code;press('key');}
      }
    });
    on(window,'keyup',e=>{
      if(e.code===heldKey){e.preventDefault();heldKey=false;release('key');}
    });
    if(data.phase==='review' && data.result && A.storage.validTrace(data.result))review=data.result;
    else if(data.phase!=='paused')data.phase='ready';
    render();
    return {pause,help,togglePause(){if(paused)resume();else pause();},
      destroy(){suspend();observer?.disconnect();stopFrames();releaseControls();stage=null;}};
  };
})(Arcade);
