(function(A) {
  'use strict';
  const {icon,mascot}=A.art,{wire:W,mean}=A.rules;
  const {diagram,device,routes}=A.wireArt;
  const stateName=bit=>bit?'開':'關';
  A.makeWire=function(ctx) {
    const {card,find,on,fx,writeSave,complete,record,modal}=ctx;
    const single=ctx.practice, total=single?1:3;
    const fresh=()=>W.beginJobs(single?W.jobs.findIndex(j=>j.id===single):record().plays);
    let s=record().save||fresh(), checking=false, timer=0, finished=false, receipt=null;
    const jobIndex=()=>s.order[s.round], job=()=>W.jobs[jobIndex()];
    const cleared=()=>s.phase==='clear';
    const rejected=()=>s.rejected===s.wire;
    const setDisabled=(b,state)=>{b.disabled=Boolean(state);};
    const textPair=pair=>job().names[0]+stateName(pair>>1)+'、'+job().names[1]+stateName(pair&1);
    const instructions='先選接法，扳動開關試試看。';
    function save() { if(!finished)writeSave(s); }
    function help() {
      pause();
      modal('怎麼接好工單？',`<ol>
        <li>看屋主想要的效果，從三種接法中選一種。改接線不扣分。</li>
        <li>按電路板上的兩個開關，或用下面四個按鈕試組合。黃線表示接通，看看右側裝置有沒有動。</li>
        <li>交件後屋主會試四種組合。有問題就停在第一個出錯的地方，可以直接改接法再驗收。</li>
        </ol><p class="dialog-note">每張工單從 100 分起算，每次重裝少 30 分，最低 20 分。${single?'單張練習獨立計分。':'三張都通過後取平均。'}自己扳幾次開關都不扣分。</p>
        <p class="dialog-note">這是簡化的開關邏輯示意圖。</p>`,
        [{id:'ok',text:'繼續接線',theme:'yellow'}]);
    }
    function displayBoard(pair,mask=s.seen) {
      const j=job(), lit=W.output(s.wire,pair);
      const board=find('#w-board');
      board.dataset.wiring=String(s.wire);
      find('#w-lines').innerHTML=routes(s.wire,pair);
      [0,1].forEach(i=>{
        const sw=find('#lever-'+i), val=(pair>>(1-i))&1;
        sw.setAttribute('aria-pressed',String(Boolean(val)));
        sw.setAttribute('aria-label',j.names[i]+'開關，現在'+stateName(val));
        sw.querySelector('b').textContent=stateName(val);
      });
      const out=find('#w-load');
      if (out.dataset.lit!==String(lit)) {
        out.dataset.lit=String(lit);
        out.innerHTML=device(j.id,lit)+'<strong>'+j.states[lit]+'</strong>';
      }
      find('#w-current').textContent=textPair(pair)+'，'+j.states[lit];
      for(let i=0;i<4;i++) {
        const b=find('#pair-'+i);
        b.setAttribute('aria-pressed',String(i===pair));
        const seen=mask&(1<<i);
        b.dataset.seen=String(Boolean(seen));
        const state=seen?'，試過了，'+j.states[W.output(s.wire,i)]:'';
        b.setAttribute('aria-label','試試'+textPair(i)+state);
        b.querySelector('small').textContent=seen?j.states[W.output(s.wire,i)]:'試試';
      }
    }
    function update() {
      if(finished||!ctx.now())return;
      const j=job(), ok=cleared(), wrong=rejected();
      const f=s.failures[s.round];
      find('#w-fail').textContent='重裝 '+f+' 次';
      for(let i=0;i<3;i++) {
        const b=find('#circuit-'+i);
        b.setAttribute('aria-pressed',String(i===s.wire));
        setDisabled(b,ok||checking);
      }
      for(const b of card.querySelectorAll('.lever,.pair'))setDisabled(b,checking);
      displayBoard(s.pair);
      const action=find('#w-action'), message=find('#w-note');
      action.innerHTML=ok?'下一張工單'+icon('next',19):checking?'驗收中…':wrong?'請換個接法':icon('wrench',19)+'交給屋主驗收';
      setDisabled(action,checking||wrong);
      const cls=ok?'pass':wrong?'mistake':'';
      message.className='wire-note '+cls;
      if (checking)message.textContent='屋主正在試開關…';
      else if(ok) {
        message.innerHTML=`<strong>${icon('check',19)}四種都對！本張 ${W.points(f)} 分</strong><p>${j.learn}</p>`;
      } else if(wrong) {
        const bad=W.inspect(jobIndex(),s.wire).find(r=>!r.ok);
        message.innerHTML=bad?`<strong>${icon('wrench',18)}${textPair(bad.pair)}時</strong><p>屋主要「${j.states[bad.need]}」，實際卻是「${j.states[bad.actual]}」。</p>`:'換一種接法再試試。';
      } else if(f) {
        message.textContent='剛才出錯的組合，這次接對了嗎？';
      } else message.textContent=instructions;
      for (const el of card.querySelectorAll('.pair'))el.removeAttribute('data-checked');
    }
    function present() {
      const j=job();
      find('[data-global="restart"]').hidden=false;
      card.innerHTML=`<header class="station-header">
        ${mascot('wire',cleared()?'win':'smile')}
        <div><div class="sub">${single?'單關練習':'第 '+(s.round+1)+' 張 ／ 共 3 張'}</div><h2>${j.title}</h2></div>
        <div class="steps" aria-hidden="true">${s.order.slice(0,total).map((_,i)=>{
          const done=i<s.round||(i===s.round&&cleared());
          return `<span class="${done?'done':i===s.round?'here':''}">${done?icon('check',17):i+1}</span>`;
        }).join('')}</div>
      </header>
      <div class="inset w-inset">
        <div class="order-goal"><p>${j.goal}</p><span id="w-fail" class="badge"></span></div>
        <div class="wire-choices" role="group" aria-label="選擇接法">
          ${W.circuits.map((wire,i)=>`<button id="circuit-${i}" data-circuit="${i}" class="wire-choice">${diagram(i)}<span>${wire.name}</span>${icon('check',17)}</button>`).join('')}
        </div>
        <div id="w-board" class="wire-board">
          <div id="w-lines"></div>
          <div class="w-source">${device('source',true)}<strong>電源</strong></div>
          ${j.names.map((name,i)=>`<button class="lever" data-lever="${i}" id="lever-${i}"><span>${name}</span><span class="knob"><i></i><b></b></span></button>`).join('')}
          <div id="w-load"></div>
          <div id="w-current" class="sr-only" aria-live="polite"></div>
        </div>
        <div class="pair-row" role="group" aria-label="試試四種組合">
          ${[0,1,2,3].map(i=>`<button id="pair-${i}" class="pair" data-pair="${i}">
            <span>${stateName(i>>1)} · ${stateName(i&1)}</span><small></small></button>`).join('')}
        </div>
        <div class="wire-deliver">
          <div id="w-note" class="wire-note" role="status"></div>
          <button class="button" id="w-action"></button>
        </div>
      </div>`;
      update();
    }
    function finish({before,scores,score,high},announce) {
      finished=true;
      find('[data-global="restart"]').hidden=true;
      if(announce)fx(high?'crown':'win');
      const count=s.failures.slice(0,total).filter(n=>n===0).length;
      const showJobs=single||!ctx.other;
      card.innerHTML=`<header class="station-header">
        ${mascot('wire','win')}<div><div class="sub">${single?'單關練習通過了':'三張工單都通過了'}</div><h2>${count===total?(single?'一次就裝對！':'一次就全部裝對！'):'收工，辛苦了！'}</h2></div>
        <span class="stamped" aria-hidden="true">驗收合格</span>
      </header>
      <div class="inset finish-wire">
        <div class="w-score" role="status"><div>${icon('trophy',30)}<strong>${score}</strong> 分</div>
          <p>一次裝對 ${count}／${total} 張${before.last===null?'':'　上次 '+before.last+' 分'}${high&&before.best!==null?'　新紀錄！':''}</p>
        </div>
        <div class="job-report">
          ${s.order.slice(0,total).map((index,i)=>{
            const j=W.jobs[index], wire=W.circuits.findIndex((_,k)=>W.inspect(index,k).every(r=>r.ok));
            return `<article>${device(j.id,true)}<div><h3>${j.device} <span>${W.circuits[wire].name} · ${W.circuits[wire].code}</span></h3><p>${j.learn}</p></div>
              <div class="job-points"><strong>${scores[i]} 分</strong><small>${s.failures[i]?'重裝 '+s.failures[i]+' 次':'一次裝對'}</small></div></article>`;
          }).join('')}
        </div>
        <div class="actions"><button class="button" id="w-again">${icon('replay',19)}${single?'再接一次':'再玩一局'}</button><button class="button light" data-global="${showJobs?'levels':'other'}">${icon('swap',19)}${showJobs?'換張工單':'換玩拉糖'}</button><button class="flat" data-global="home">回大廳</button></div>
        <details class="facts"><summary>這跟電腦的運算有什麼關係？</summary>
          <p>把兩個開關的位置寫成 0 和 1，每個接法就能把兩個輸入變成一個結果。屋主試的四種組合，全部列出來就是一張真值表。</p>
          <p>兩個一位數的二進位數相加，可以用 XOR 找出個位，再用 AND 找出進位。例如 1 加 1 得到二進位的 10。</p>
        </details>
      </div>`;
      if(announce)find('#w-again').focus({preventScroll:true});
    }
    function reveal(announce=true) {
      if(!checking)return;
      clearTimeout(timer);checking=false;
      const result=receipt;receipt=null;
      if(result.verdict==='complete'){finish(result,announce);return;}
      if(result.verdict==='clear') {
        present();
        if(announce){fx('win');find('#w-action').focus({preventScroll:true});}
      } else {
        update();
        if(announce){fx('wrong');find('#circuit-'+s.wire).focus({preventScroll:true});}
      }
    }
    function pause() { reveal(false); }
    function submit() {
      if(checking||finished||ctx.overlay()||rejected())return;
      if(cleared()) {
        if(W.nextJob(s)) {
          save();present();fx('enter');
          find('#circuit-'+s.wire).focus({preventScroll:true});
        }
        return;
      }
      const checks=W.inspect(jobIndex(),s.wire),seen=s.seen;
      checking=true;update();
      // 交件即保存判定，接著才逐格展示。換關、暫停或重新載入不會漏計或重算。
      receipt={verdict:W.grade(s)};
      if(single&&receipt.verdict==='clear')receipt.verdict='complete';
      if(receipt.verdict==='complete') {
        receipt.before=record();
        receipt.scores=s.failures.slice(0,total).map(W.points);
        receipt.score=mean(receipt.scores);
        receipt.high=complete(receipt.score);
      } else save();
      function step(i) {
        if(!ctx.now()||!checking)return;
        if(i<4){
          const r=checks[i];
          displayBoard(i,seen|((1<<(i+1))-1));
          find('#w-note').textContent=`屋主驗收 ${i+1}／4　${textPair(i)}`;
          find('#pair-'+i).dataset.checked=r.ok?'ok':'miss';
          fx('tick',i*2);
          timer=setTimeout(()=>step(i+1),ctx.mo.matches?120:255);
        } else reveal();
      }
      step(0);
    }
    function tryPair(pair) {
      W.testPair(s,pair); save(); displayBoard(pair);
      const lit=W.output(s.wire,pair);
      fx(lit?(job().id==='bell'?'bell':'toggle'):'off');
    }
    on(card,'click',e=>{
      const b=e.target.closest('button');if(!b||b.disabled||checking||ctx.overlay())return;
      if(b.id==='w-again'&&finished){
        s=fresh();finished=false;save();present();fx('enter');
        find('#circuit-'+s.wire).focus({preventScroll:true});
        return;
      }
      if(finished)return;
      if(b.id==='w-action')return submit();
      if(b.dataset.circuit!==undefined){
        if(W.connect(s,Number(b.dataset.circuit))){fx('choose');save();update();}
      } else if(b.dataset.lever!==undefined)tryPair(s.pair^(b.dataset.lever==='0'?2:1));
      else if(b.dataset.pair!==undefined)tryPair(Number(b.dataset.pair));
    });
    present();
    return {pause,help,destroy(){clearTimeout(timer);checking=false;}};
  };
})(Arcade);
