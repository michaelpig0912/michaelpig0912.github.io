// Both 3D games run in their own document. A campaign checkpoint is independent
// of stage practice, recent play and the original v1 best scores / collection.
const Journey = (() => {
  const id = window.SAVE_KEY, fab = id==='fab', count = fab ? 8 : 7, noun=fab?'站':'章'
  const prefix=id+'-journey-v2', historyKey=id+'-practice-v1'
  const owner=window.frameElement?.hasAttribute('data-slot') ? window.frameElement : null
  let individual=false, ticket=0, settled=true, timers=new Set(), checkpoint=null, historyData={}, saveIssue=false
  const choices={
   mono:{id:'mono',n:'單一大晶片',A:8,k:1},
   c2:{id:'c2',n:'2 顆小晶片',A:4,k:2},
   c4:{id:'c4',n:'4 顆小晶片',A:2,k:4}
  }
  const scoreOk=x=>Number.isFinite(x)&&x>=0&&x<=1
  const integer=x=>Number.isSafeInteger(x)&&x>=0&&x<=100000
  function read(key){
   try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}
  }
  function write(key,data){
   try{
     const serialized=JSON.stringify(data)
     localStorage.setItem(key,serialized)
     return localStorage.getItem(key)===serialized
   }catch{return false}
  }
  const hint=c=>!c?'尚無已保存的旅程':c.next===count?'已保存完整旅程':'已保存至第 '+c.next+' '+noun+'，下次從第 '+(c.next+1)+' '+noun+' 開始'
  const warning=()=>{
    const box=$('#journey-alert')
    if(!box)return
    box.hidden=false
    box.textContent='這次未能保存。'+hint(checkpoint)+'。'
  }
  function parseCheckpoint(raw){
    if(raw?.v!==2||raw.id!==id||!integer(raw.next)||raw.next===0||raw.next>count||
      !Array.isArray(raw.scores)||raw.scores.length!==raw.next||!raw.scores.every(scoreOk))return null
    const c={v:2,id,next:raw.next,scores:[...raw.scores]}
    if(fab&&raw.next>=7){
      const f=raw.final
      if(!f||!Object.hasOwn(choices,f.opt?.id)||!integer(f.goodN)||!integer(f.total)||f.total===0||
      f.goodN>f.total||!Number.isFinite(f.prod)||f.prod<0||f.prod>f.total||!scoreOk(f.Y)||!scoreOk(f.D0))return null
      const D0=.04+c.scores.slice(0,6).reduce((a,s)=>a+.12*(1-s),0)
      const opt=choices[f.opt.id]
      if(Math.abs(f.D0-D0)>1e-7||Math.abs(f.Y-f.goodN/f.total)>1e-7||
        Math.abs(f.prod-Math.floor(f.goodN/opt.k)*(opt.k>1?.97:1))>1e-7)return null
      c.final={opt:{...opt},D0:f.D0,goodN:f.goodN,total:f.total,prod:f.prod,Y:f.Y}
    }
    if(fab&&raw.next===count){
      const p=raw.pkg
      if(typeof p?.ok!=='boolean'||!['si','bare','uf'].includes(p.pkg)||
        !Number.isFinite(p.first)||p.first<0||p.first>1e9||p.ok!==(p.first>=1000))return null
      c.pkg={ok:p.ok,first:p.first,pkg:p.pkg}
    }
    return c
  }
  // Project the label anchors into the view and keep complete lines of text.
  // Try the nearest free row first, without moving the actual 3D click target.
  function layoutLabels(labels,camera,v){
    const w=view.clientWidth,h=view.clientHeight
    if(!w||!h||!labels.length)return
    camera.updateMatrixWorld()
    const occupied=[]
    for(const element of [$('#hint'),$('#ana'),$('#toast')]){
      if(!element.textContent||element.id==='toast'&&!element.classList.contains('show'))continue
      const ew=element.offsetWidth,eh=element.offsetHeight
      if(!ew||!eh)continue
      const x=element.id==='toast'?(w-ew)/2:element.offsetLeft,y=element.offsetTop
      occupied.push([x,y,x+ew,y+eh])
    }
    const spots=[]
    for(const L of labels){
      if(L.obj.isVector3)v.copy(L.obj);else L.obj.getWorldPosition(v)
      v.add(L.off).project(camera)
      const vis=v.z<1&&v.z>=-1&&Math.abs(v.x)<1.1&&Math.abs(v.y)<1.1&&!L.hidden
      L.el.style.display=vis?'':'none'
      if(!vis)continue
      if(L.hwT!==L.el.textContent||L.viewW!==w){
        L.hwT=L.el.textContent;L.viewW=w
        L.hw=L.el.offsetWidth/2;L.hh=L.el.offsetHeight/2
      }
      const a=L.hw,b=L.hh
      const x=clamp((v.x+1)*w/2,a+5,w-a-5),y=clamp((1-v.y)*h/2,b+5,h-b-5)
      const valid=(px,py)=>px>=a+4&&px<=w-a-4&&py>=b+4&&py<=h-b-4&&
        !occupied.some(([x1,y1,x2,y2])=>px+a>x1-3&&px-a<x2+3&&py+b>y1-3&&py-b<y2+3)
      let best=valid(x,y)?[x,y]:null,dist=Infinity
      if(!best)for(const [x1,y1,x2,y2] of occupied){
        for(const [px,py] of [[x,y1-b-4],[x,y2+b+4],[x1-a-4,y],[x2+a+4,y]]){
          const d=(px-x)**2+(py-y)**2
          if(d<dist&&valid(px,py)){best=[px,py];dist=d}
        }
      }
      if(best)occupied.push([best[0]-a,best[1]-b,best[0]+a,best[1]+b])
      spots.push([L.el,best])
    }
    for(const [el,p] of spots){
      el.style.visibility=p?'':'hidden'
      if(p){el.style.left=Math.round(p[0])+'px';el.style.top=Math.round(p[1])+'px'}
    }
  }
  function clearTimers(){
    ticket++
    side.inert=false;view.inert=false
    for(const t of timers)clearTimeout(t)
    timers.clear()
    G.key=null;G.ptr=null;G.cur=null;settled=true
    hideAna()
    clearTimeout(toastT)
    $('#toast').classList.remove('show')
  }
  function later(fn,delay=0,...args){
    const round=ticket
    const schedule=ms=>{
      const t=setTimeout(()=>{
        timers.delete(t)
        if(ticket!==round||settled)return
        if(STORY.on||$('#modal').classList.contains('show'))return schedule(90)
        fn(...args)
      },ms)
      timers.add(t)
      return t
    }
    return schedule(delay)
  }
  // One accepted order per hand-off. Keep the submitted board visible while
  // the feedback is on screen. A new attempt cancels this hand-off entirely.
  function advance(button,fn,delay){
    button.disabled=true
    side.inert=true;view.inert=true
    later(()=>{
      side.inert=false;view.inert=false
      button.disabled=false
      fn()
    },delay)
  }
  const slot=(index,warm)=>(warm?'warm-':'main-')+(index+1)
  function publish(route){
    if(owner){
      owner.dispatchEvent(new CustomEvent('arcade-journey',{detail:{slot:id+(route?'/'+route:'')}}))
    }else if(location.hash||route){
      try{history.replaceState(null,'',location.pathname+location.search+(route?'#'+route:''))}catch{}
    }
  }
  function begin(index,warm){
    clearTimers()
    settled=false
    const key=slot(index,warm)
    document.body.dataset.run=individual?'practice':'journey'
    document.body.dataset.level=key
    document.body.dataset.state='intro'
    $('#modal').classList.remove('show')
    side.scrollTop=0
    publish(individual?key:'')
  }
  function accept(warm){
    if(settled||!!G.inWarm!==warm||G.i<0||G.i>=count)return false
    settled=true
    document.body.dataset.state='complete'
    for(const t of timers)clearTimeout(t)
    timers.clear()
    G.key=null;G.ptr=null
    return true
  }
  function readPractice(){
    const raw=read(historyKey)
    const result={v:1,records:{}}
    if(!raw||raw.v!==1)return result
    for(let i=0;i<count;i++)for(const warm of [true,false]){
      const key=slot(i,warm), r=raw.records?.[key]
      if(scoreOk(r?.best)&&scoreOk(r?.score)&&integer(r?.plays)){
        result.records[key]={best:r.best,score:r.score,plays:r.plays}
        if(raw.last===key)result.last=key
      }
    }
    return result
  }
  function record(warm,score){
    let success=true
    if(individual){
      const k=slot(G.i,warm)
      historyData=readPractice()
      const r=historyData.records[k]
      historyData.last=k
      historyData.records[k]={best:Math.max(r?.best||0,score),score,plays:Math.min(100000,(r?.plays||0)+1)}
      success=write(historyKey,historyData)
    }else if(!warm){
      const next=G.i+1
      const data=parseCheckpoint({v:2,id,next,scores:G.scores.slice(0,next),final:G.final,pkg:G.pkg})
      success=!!data&&write(prefix,data)
      if(success)checkpoint=data
    }
    if(!success||saveIssue){
      warning()
      return '<p class="run-warning" role="alert">這次未能完整保存。'+hint(checkpoint)+'。</p>'
    }
    $('#journey-alert').hidden=true
    return '<p class="run-good">'+(individual?'單關成績已存入這台裝置。旅程進度不變。':warm?'生活挑戰已記錄。':hint(checkpoint)+'。')+'</p>'
  }
  function resetStage(){
    clearTimers();G.scores=[];G.details=[];G.final=null;G.pkg=null
    $('#modal').classList.remove('show')
  }
  function practice(i,warm){
    if(!Number.isInteger(i)||i<0||i>=count)return
    resetStage();individual=true
    startStage(i,!warm)
  }
  function resume(c){
    resetStage()
    individual=false
    if(c){
      G.scores=c.scores.slice()
      G.final=c.final?structuredClone(c.final):null
      G.pkg=c.pkg?{...c.pkg}:null
    }
    if(c?.next===count)return G.end()
    startStage(c?.next||0)
  }
  function fresh(){
    if(checkpoint){
      modal('<h3>從頭開始這趟旅程？</h3><p>第一個正式關結算後，這台裝置的續玩位置就會換到新旅程。歷來最佳與收藏會保留。</p>',
        [{t:'取消'},{t:'從頭開始',main:1,f:()=>resume(null)}])
      return
    }
    resume(null)
  }
  const head=()=>{resetStage();individual=false;title();publish('')}
  function choose(){
    publish('stages')
    const heading=fab?'從沙子到晶片':'計算工具的演變'
    const rows=G.stages.map((s,i)=>{
      const option=warm=>{
        const key=slot(i,warm),best=(warm?G.warm:G.best)?.[i],latest=historyData.last===key
        return '<button data-round="'+key+'"><span>'+(warm?s.warm.title:s.name)+'</span><small>'+(latest?'最近玩過 · ':'')+(scoreOk(best)?'最佳 '+Math.round(best*100)+' 分':'未玩')+'</small></button>'
      }
      return '<div class="practice-row"><b>'+(i+1)+'</b>'+option(true)+option(false)+'</div>'
    }).join('')
    modal('<div class="k">'+heading+'</div><h3>單關練習</h3><p>選一格直接玩，完成後可重試。練習成績和旅程分開保存。</p><div class="practice-grid"><div class="practice-row"><b></b><strong>生活挑戰</strong><strong>正式關卡</strong></div>'+rows+'</div>',
      [{t:'旅程首頁',main:1,f:head},...(G.i>=0&&!settled?[{t:'回到這一關',f:()=>publish(individual?slot(G.i,!!G.inWarm):'')}]:[])])
    $('#card').querySelectorAll('[data-round]').forEach(button=>{
       const [kind,k]=button.dataset.round.split('-')
       button.onclick=()=>practice(Number(k)-1,kind==='warm')
    })
    $('#card').querySelector('[data-round]')?.focus({preventScroll:true})
    $('#card').scrollTop=0
  }
  function showMenu(){
    if(STORY.on)return
    if(G.i>=0&&!settled&&document.body.dataset.state==='playing'){
      modal('<h3>要離開這一關嗎？</h3><p>這一局還沒有結算，之前完成的紀錄會保留。</p>',[{t:'回到這一關',main:1},{t:'離開選關',f:()=>{resetStage();title();choose()}}])
    }else choose()
  }
  function titleTools(){
    const animation=G.cur;clearTimers();G.cur=animation
    individual=false
    historyData=readPractice()
    checkpoint=parseCheckpoint(read(prefix))
    document.body.dataset.run='menu'
    document.body.dataset.state='ready'
    delete document.body.dataset.level
    const start=$('#start')
    start.onclick=fresh
    start.textContent='從頭開始旅程'
    const tools=document.createElement('div')
    tools.className='journey-tools'
    const chooseLabel='自由選關 · '+count*2+' 個挑戰'
    tools.innerHTML=(checkpoint?'<button class="go" id="continue">'+(checkpoint.next===count?'回看完成報告':'繼續第 '+(checkpoint.next+1)+' '+noun+' · '+G.stages[checkpoint.next].name)+'</button>':'')+
      '<button class="go '+(checkpoint?'alt':'')+'" id="rounds">'+chooseLabel+'</button>'
    if(checkpoint)tools.querySelector('#continue').onclick=()=>resume(checkpoint)
    tools.querySelector('#rounds').onclick=choose
    const heading=side.querySelector('h2')
    heading.after(tools);start.classList.add('alt');tools.append(start)
    if(saveIssue)warning()
    side.scrollTop=0
  }
  const practiceBtns=(i,warm)=>[
    {t:'重玩本關',f:()=>practice(i,warm)},
    {t:warm?'試試正式關':'試試生活挑戰',f:()=>practice(i,!warm)},
    ...(!fab&&warm&&i===2?[{t:'試試水塔',f:()=>practice(5,true)}]:[]),
    {t:'回到選關',main:1,f:()=>{head();choose()}}
  ]
  function setup(){
    $('#btnChoose').onclick=showMenu
    const requested=owner?.dataset.slot?.split('/')[1]||location.hash.slice(1)
    const match=/^(warm|main)-([1-8])$/.exec(requested)
    if(match&&+match[2]<=count)practice(+match[2]-1,match[1]==='warm')
    else if(requested==='stages')choose()
  }
  function reset(){
    checkpoint=null;historyData={v:1,records:{}}
    G.warm=[];G.pkg=null;G.final=null;G.details=[]
    try{localStorage.removeItem(prefix);localStorage.removeItem(historyKey);return true}catch{warning();return false}
  }
  return {practice,layoutLabels,begin,later,advance,accept,record,head,choose,practiceBtns,titleTools,setup,reset,
    get practiceOnly(){return individual},
    saved(ok){saveIssue=!ok;if(!ok)warning()}
  }
})()
const laterRound=Journey.later
