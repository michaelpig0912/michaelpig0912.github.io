// All helpers drive the controls a player can see. Projecting a world point
// to the screen is the equivalent of aiming at a visible mark on the wall.
window.solveRound=async code=>{
 let t=0,steps=0
 const query=q=>{const el=document.querySelector(q);if(!el)throw Error('Missing '+q);return el}
 const get=id=>query('#'+id)
 const read=id=>get(id).textContent.trim()
 const num=id=>parseFloat(read(id))
 const click=q=>{const el=query(q);if(el.disabled)throw Error('Disabled '+q);el.click()}
 const go=id=>click('#'+id)
 const seg=(id,value)=>click('#'+id+' [data-v="'+value+'"]')
 const input=(id,v)=>{
   const e=get(id)
   if(e.disabled)throw Error('Disabled '+id)
   e.value=String(v)
   e.dispatchEvent(new Event('input',{bubbles:true}))
 }
 const key=(code,pressed=true)=>window.dispatchEvent(new KeyboardEvent(pressed?'keydown':'keyup',{code,key:code==='Space'?' ':code,bubbles:true,cancelable:true}))
 const space=d=>key('Space',d)
 const ptr=(type,x,y,z)=>{
   const canvas=document.querySelector('#view canvas'),r=canvas.getBoundingClientRect()
   const pt=new THREE.Vector3(x,y,z).project(cam)
   canvas.dispatchEvent(new PointerEvent('pointer'+type,{bubbles:true,pointerId:1,pointerType:'mouse',buttons:type==='up'?0:1,
    clientX:r.left+(1+pt.x)*r.width/2,clientY:r.top+(1-pt.y)*r.height/2}))
 }
 const done=()=>document.body.dataset.state==='complete'
 const step=(dt=.05)=>{if(steps++>30000)throw Error('Too many steps');simulateStep(dt);t+=dt}
 const wait=(seconds,dt=.05)=>{
   const end=t+seconds
   while(!done()&&t<end-1e-6)step(Math.min(dt,end-t))
 }
 const until=(cond,seconds=60,act,dt=.05)=>{
   const end=t+seconds
   while(!done()&&t<end&&!cond()){if(act)act();step(dt)}
   if(!done()&&!cond())throw Error('Unreached '+cond+' at '+t.toFixed(2))
 }
 const controls={v4:'lights',v5:'pages',v6:'valves',c1:'rods',c3:'logic',c4:'bank',c6:'chips'}
 const pad=matchMedia('(pointer:coarse)').matches&&controls[code]
 const button=(panel,i)=>{
   const b=get('touch-'+panel).querySelectorAll('button')[i]
   if(!b||b.disabled||b.getBoundingClientRect().height<43)throw Error('Missing small-screen control '+panel+' '+i)
   b.click()
 }
 const tap=(n)=>{
   if(pad){
     if(code==='c3'){
       const nGate=[1,3,2,5][+query('#side .st').textContent.split('·')[1].trim()[0]-1]
       const nIn=nGate===5?3:2
       return button(pad,n<nIn?nGate+n:n-nIn)
     }
     if(code==='c4'){button(pad,4-n%5);return button('tubes',Math.floor(n/5))}
     return button(pad,n)
   }
   scene.updateMatrixWorld(true);cam.updateMatrixWorld(true)
   const p=pickables[n].getWorldPosition(new THREE.Vector3())
   const ndc=p.clone().project(cam)
   if(Math.abs(ndc.x)>1||Math.abs(ndc.y)>1)throw Error('Off camera target '+[n,ndc.x,ndc.y].join(','))
   ptr('down',p.x,p.y,p.z);ptr('up',p.x,p.y,p.z)
 }
 const submit=id=>{
   const b=get(id)
   go(id)
   if(!b.disabled)throw Error('Unexpected non-blocking submit '+id)
   b.click()
 }
 const players={
  w1(){
   step()
   until(done,62,()=>{
     const [got,target]=read('wR').split('/').map(Number)
     const heat=num('wH')/100
     const desired=2*(1.02-target/50-.32*(heat-.5))+(got-target)*.02
     space(num('wV')<desired)
   })
   space(false)
  },
  w2(){
   let over=.25
   for(const target of [325,250,200]){
    wait(7.5*Math.log(980/target)-over,.025)
    go('wShot');wait(1.35,.025);over=.05
   }
  },
  w3(){
   for(const [n,double] of [['coarse',0],['fine',0],['air',0],['air',1]]){
    seg('wNoz',n);seg('wTwo',double);input('wNA',.9)
    for(let pass=0;pass<=double;pass++){
     const original=read('wPass')
     ptr('down',-2.8,-1,0)
     scan:for(let lap=0;lap<3;lap++)for(const y of [-.95,0,.95])for(let i=0;i<8;i++){
      ptr('move',-2.8+i*.8,y,0);wait(.33)
      if(read('wPass')!==original||parseFloat(get('wCov').style.width)>93)break scan
     }
     ptr('up',2.8,1,0)
    }
    wait(6)
   }
  },
  w4(){
   seg('wTool','blast')
   for(const width of [22,4]){
     space(true);step()
     until(()=>num('wDepth')>=width,25)
     space(false);go('wDone');wait(2.6)
   }
  },
  w5(){
   for(const [ball,power,angle] of [['B',4.9,7],['As',2.2,7]]){
     seg('wBall',ball);input('wPow',power);input('wAng',angle);seg('wBake',.35)
     go('wThrow');until(()=>!get('wSub').disabled);go('wSub');wait(4.5)
   }
  },
  w6(){
   seg('wBl','hard');input('wP',.58)
   let dir=1
   ptr('down',-7,0,1.5)
   for(let lap=0;lap<30&&num('wRes')>0;lap++){
    for(let i=0;i<=42;i++){
     ptr('move',dir*(-7+i/3),0,1.5)
     step()
    }
    dir*=-1
   }
   ptr('up',0,0,1.5);go('wDone')
  },
  w7(){
   for(const cut of ['big','mid','small']){
     seg('wCut',cut);go('wGo');wait(6)
   }
  },
  w8(){
    for(const temp of [83,58,70]){
     input('wW',temp)
     get('wLid').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}))
     until(()=>num('wGap')>=21,6)
     get('wLid').dispatchEvent(new PointerEvent('pointerup',{bubbles:true}))
     go('wGo');wait(6)
    }
  },
  s1(){
   input('czV',4);input('czH',65)
   until(()=>read('czTask').includes('步驟 2'),15)
   input('czH',45)
   until(done,112,()=>{
     const r=num('czD')/2
     const requested=Math.min(150,r+37)
     input('czV',(230-9*(num('czT')-1414)-requested)/55)
   })
  },
  s2(){
   // Durations read from the predicted growth curves at 1000 °C.
   for(const [gas,sec] of [['dry',38.53],['wet',18.69]]){
    seg('oxAmb',gas);input('oxT',1000);go('oxGo')
    go('oxFast');wait(sec/4);go('oxGo');wait(2.8)
   }
  },
  s3(){
   for(const [src,pattern] of [['g'],['krf'],['arfi'],['arfi','lele'],['euv'],['hna']]){
    seg('lTool',src)
    if(!get('lNA').disabled)input('lNA',get('lNA').max)
    if(src!=='g')seg('lIll','oai')
    if(pattern)seg('lPat',pattern)
    go('lGo')
    if(get('lFocus').style.display==='none')throw Error(src+' '+read('lC')+' '+read('lK1'))
    for(let pass=0;pass<(pattern?2:1);pass++){
     wait(.12)
     until(()=>Math.abs(parseFloat(query('#focus .dot').style.left)-50)<3,4,null,.01)
     go('lGo')
    }
    // Repeated keyboard input must not start a second exposure while leaving.
    space(true);space(false);wait(1.5)
   }
  },
  s4(){
    for(let i=0;i<2;i++){
     seg('eM','dry');input('eB',.97);go('eGo');wait(4.47);go('eGo');wait(2.75)
    }
  },
  s5(){
    for(const [ion,mode,target,first] of [['P','rta',310,50],['As','spike',21,2]]){
      seg('iSp',ion);seg('iAn',mode);seg('iTl',1);input('iD',15.8)
      for(let e=first;e<=120;e+=.5){input('iE',e);if(num('iXj')>=target)break}
      go('iGo');wait(11)
    }
  },
  s6(){
    input('cP',2.1);input('cV',90);go('cGo');wait(.3)
    until(()=>num('cRes')===0,170)
    go('cGo')
  },
  s7(){
    seg('tO','c4');go('tGo')
    until(done,24)
  },
  s8(){
    input('rSet',125);go('rGo');step()
    until(()=>num('rT')>=168,20,()=>input('rSet',Math.min(180,num('rT')+98)))
    input('rSet',180)
    until(()=>num('rS')>=65,12)
    input('rSet',250)
    until(()=>num('rL')>=80,20)
    input('rSet',25)
    until(()=>document.getElementById('pGo'),12)
    seg('pP','si');go('pGo')
    until(done,24)
  },
  v1(){
   for(const [ones,tens] of [[8,0],[5,6],[1,0]]){
    for(let i=0;i<ones;i++)seg('wAdd',1)
    for(let i=0;i<tens;i++)seg('wAdd',10)
    seg('wEx',1)
    if(ones!==8)seg('wEx',10)
    submit('wGo');wait(1.8)
   }
  },
  v2(){
   for(const answer of [11,25,21,43,125]){
     seg('wOpt',answer);wait(2.6)
   }
  },
  v3(){
    for(const connection of ['par','ser','xor']){
      seg('wW',connection);go('wA');go('wB');submit('wGo');wait(2)
    }
  },
  v4(){
    for(const n of [4,16]){
      if(n>4)seg('wMode','on')
      go('wGo')
      for(let j=0;j<180&&!done()&&get('wGo').disabled;j++){
       wait(.25)
       if(num('wLit')<n&&get('wGo').disabled&&!done()){
         for(let i=0;i<n;i++)tap(i)
       }
      }
    }
  },
  v5(){
    for(const seq of [[1,2,3,4],[1,2,1,2,1,2,3],[1,2,3,4]]){
      go('wGo');step()
      for(const k of seq){tap(k);wait(.3)}
      wait(2.6)
    }
  },
  v6(){
    for(const n of [1,2]){
      if(n===2){seg('wTt','par');seg('wTb','ser')}
      for(let i=0;i<n;i++){tap(i);tap(i);tap(i+n)}
      click('#wLv [data-n="A"]');submit('wGo');wait(2.3)
    }
  },
  v7(){
    for(let level=0;level<3;level++){
     let best=-1,p=0
     for(let phase=0;phase<360;phase+=3){
      input('wP',phase);step()
      const val=level===0?num('wE0'):level===1?100-num('wE0'):100-num('wE0')+num('wE1')
      if(val>best){best=val;p=phase}
     }
     input('wP',p);submit('wGo');wait(2)
    }
  },
  c1(){
   for(const [before,after] of [['00000','02026'],['00386','00843'],['01971','00329']]){
    wait(.6)
    for(let r=0;r<5;r++){
     const a=+before[r],b=+after[r]
     if(pad){
       if((a>=5)!==(b>=5))button(pad,r)
       for(let k=0;k<Math.abs(a%5-b%5);k++)button(pad,r+(a%5>b%5?10:5))
       continue
     }
     if((a>=5)!==(b>=5)){tap(r*5);wait(.3)}
     if(a%5!==b%5){tap(r*5+1+(a%5>b%5?b%5:b%5-1));wait(.3)}
    }
    submit('abGo');wait(1.1)
   }
  },
  async c2(){
   for(const diffs of [[0,1,2],[41,2,2],[0,1,6,6]]){
    diffs.forEach((v,i)=>input('dv'+i,v));go('dSet');go('dRun')
    for(let i=0;i<135;i++){
     step();await Promise.resolve()
     if(i===20||i===80)get('dSet').click()
     if(get('dRun').disabled){get('dRun').click();break}
    }
    if(!get('dRun').disabled)throw Error('Output '+read('dOut'))
    wait(1.4)
   }
  },
  c3(){
   for(const [inputs,counts] of [[2,[1]],[2,[1,2,0]],[2,[2,0]],[3,[2,2,0,0,1]]]){
    wait(.3)
    for(let i=0;i<counts.length;i++)for(let j=0;j<counts[i];j++)tap(inputs+i)
    tap(0);submit('lgGo');wait(1.2)
   }
  },
  c4(){
   go('tGo')
   let fixed=0
   for(let n=0;n<280&&!document.getElementById('tNext');n++){
    wait(.25)
    if(document.getElementById('tF'))fixed=num('tF')
    pickables.forEach((obj,i)=>{
     if(obj.children.some(mesh=>mesh.material?.emissiveIntensity===0))tap(i)
    })
   }
   if(!fixed)throw Error('no repairs')
   go('tNext')
  },
  c5(){
   const programs=[
    'LDA 18|ADD 19|OUT|HLT',
    'loop: LDA 19|OUT|SUB one|STA 19|BRZ end|BRA loop|end: HLT|one: DAT 1',
    'loop: LDA sum|ADD 18|STA sum|LDA 19|SUB one|STA 19|BRZ end|BRA loop|end: LDA sum|OUT|HLT|sum: DAT 0|one: DAT 1'
   ]
   for(const prg of programs){
    input('vSrc',prg.split('|').join('\n'));go('vLoad');go('vStep');submit('vTest');wait(1.3)
   }
  },
  c6(){
   for(let i=0;i<3;i++){
    const n=i?2:1
    if(i){seg('tTop',i===1?'par':'ser');seg('tBot',i===1?'ser':'par')}
    for(let k=0;k<n;k++){tap(k);tap(n+k);tap(n+k)}
    tap(2*n);submit('cGo');space(true);space(false);wait(1.3)
   }
  },
  c7(){
   for(const seq of ['H0','H0 CX','H0 H1 OR H0 H1 X0 X1 CZ X0 X1 H0 H1']){
    for(const k of seq.split(' '))click('#qG [data-k="'+k+'"]')
    go('qM');submit('qGo');wait(1.3)
   }
  },
 }
 if(!players[code])throw Error('Unknown '+code)
 await players[code]()
 wait(5)
 return Math.round(t*100)/100
}
