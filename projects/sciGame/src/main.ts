import {Chart} from './chart'
import {Coast} from './sound'
import {Sim, frame,pickup,front} from './sim'
import {entries,fresh,Options,defaultOptions,readSave} from './log'
import {initPainting} from './paint'
import {Notebook,close,icon} from './book'
import {masthead} from './title'
import {areas,cave,exit,moonAngle,project,shells} from './world'
import {clamp,dist,H,pt,Pt,W} from './math'
declare const embedded:Record<string,string>
const root=document
const el=<T extends HTMLElement=HTMLElement>(s:string)=>root.querySelector<T>(s)!
const canvas=el<HTMLCanvasElement>('#world'),c=canvas.getContext('2d',{alpha:false})!
const lens=el<HTMLCanvasElement>('#lens canvas')
const detail=lens.getContext('2d',{alpha:false})!
let lensWidth=0,lensHeight=0
const stage=el('#stage'),panel=el('#panel'),veil=el('#veil'),goBtn=el<HTMLButtonElement>('#start')
const stageHud=el('#hud'),journal=el('#journal'),goal=el('#goal'),notice=el('#msg')
const openBtn=el('#open'),act=el('#action'),light=el('#hint')
const tune=el('#tune'),repeat=el<HTMLButtonElement>('[data-do=repeat]')
const prefix='weiming.1.',recordKey=prefix+'tidepool',optKey=prefix+'options'
let canStore=true
function read(k:string){try{return localStorage.getItem(k)}catch{canStore=false;return null}}
function save(k:string,v:unknown){
  try{localStorage.setItem(k,JSON.stringify(v))}
  catch{canStore=false}
}
const pref:Options=defaultOptions()
pref.soft=matchMedia('(prefers-reduced-motion: reduce)').matches
try{
  const o=JSON.parse(read(optKey)||'{}')
  for(const k of ['guide','assist','sound','soft'] as const)if(typeof o[k]==='boolean')pref[k]=o[k]
  if(typeof o.volume==='number')pref.volume=clamp(o.volume)
}catch{ /* invalid preference data must not block play */ }
let progress=readSave(read(recordKey))
let latest:number=progress?.seen.length?entries[progress.seen[progress.seen.length-1]][0]:2
let game:Sim|null=null
let lastGrab:HTMLElement|null=null,book:Notebook|null=null,chart:Chart|null=null
let mode='',prior='',pending='',transition=false,ready=false
let coveredTime=0,lastTime=0
const audio=new Coast(pref)
const keys=new Set<string>()
const spin=new Map<number,number>()
const spinStart=new Map<string|number,number>()
let steer=pt(),stickId=-1,handId=-1,grip=pt(),tracking:'pointer'|'rotate'|'moon'|'lead'|'none'='none'
let rig:ReturnType<typeof initPainting>
let started=false
function storeGame(page?:number){
  if(!progress)return
  if(typeof page==='number'){
    latest=page;el('#journal i').hidden=mode==='book'
  }
  save(recordKey,progress)
}
function applyVolume(){
  root.body.classList.toggle('softer',pref.soft)
  audio.volume()
  const label=pref.sound?'靜音（M）':'打開聲音（M）'
  el('#audio').title=label;el('#audio').setAttribute('aria-label',label)
  el('#audio use').setAttribute('href',pref.sound?'#speaker':'#mute')
  goal.hidden=!pref.guide;el('.walkkeys').hidden=!pref.guide
}
function setSound(){
  pref.sound=!pref.sound
  if(pref.sound){
    if(pref.volume<.01)pref.volume=.55
    audio.wake();audio.play('plip',3)
  }
  applyVolume();save(optKey,pref)
}
function release(){
  keys.clear();spin.clear();spinStart.clear();stickId=-1;handId=-1;steer=pt();tracking='none'
  if(game)game.drag=false
  root.querySelectorAll('.held').forEach(b=>b.classList.remove('held'))
  el('#stick div').style.transform=''
}
function hud(g:Sim){
  function set(e:HTMLElement,s:string){if(e.textContent!==s)e.textContent=s}
  set(el('#here'),areas[g.area])
  set(goal,g.goal)
  const showing=g.clock<g.noticeUntil&&!g.finale
  if(showing)set(notice,g.notice)
  if(!showing!==notice.hidden)notice.hidden=!showing
  light.classList.toggle('shine',g.hintReady)
  const action=g.interaction
  if(!action!==act.hidden)act.hidden=!action
  if(action)set(el('#action span'),action)
  if(openBtn.getAttribute('aria-pressed')!==String(g.open)){
    openBtn.setAttribute('aria-pressed',String(g.open));set(el('#open span'),g.open?'收傘':'撐傘')
  }
  stage.classList.toggle('listening',!!g.finale)
  stage.classList.toggle('music',!!g.concert)
  if(tune.hidden===!!g.concert)tune.hidden=!g.concert
  if(g.concert)repeat.disabled=!g.save.score.length
  const idle=g.clock>14||g.area!==0
  stage.classList.toggle('experienced',idle)
}
function layout(){
  const w=stage.clientWidth,h=stage.clientHeight
  const scale=clamp(Math.max(w/W,h/H)*Math.min(devicePixelRatio||1,2),lens.clientWidth?1.42:.82,1.675)
  canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale)
  c.setTransform(canvas.width/W,0,0,canvas.height/H,0,0)
  c.lineCap=c.lineJoin='round'
  lensWidth=lens.clientWidth;lensHeight=lens.clientHeight
  if(lensWidth&&lensHeight){
    lens.width=Math.round(lensWidth*2);lens.height=Math.round(lensHeight*2)
  }
  if(ready)draw()
}
function cover(){
  started=false;game=null;pending=''
  stage.classList.remove('listening','music','experienced');stage.classList.add('cover')
  el('#opening').hidden=false;stageHud.hidden=journal.hidden=true
  el('#new').hidden=!progress
  el('#start span').textContent=progress?(progress.done?'回到海邊':'繼續旅程'):'走進潮池'
  el('#pause').title='設定與玩法';el('#pause').setAttribute('aria-label','設定與玩法')
  el('#pause use').setAttribute('href','#cog')
  layout()
}
function begin(restart=false){
  if(!ready)return
  audio.wake();audio.play('page')
  if(restart||!progress){progress=fresh();latest=2}
  started=true;release()
  stage.classList.remove('cover')
  el('#opening').hidden=true;stageHud.hidden=journal.hidden=false
  el('#pause use').setAttribute('href','#pause-icon');el('#pause').title='暫停（Esc）'
  el('#pause').setAttribute('aria-label','暫停（Esc）')
  game=new Sim(progress,pref,{record:storeGame,sound:(s,n)=>audio.play(s,n),panel:show,fade})
  el('#journal i').hidden=progress.seen.length<=1
  storeGame();hud(game)
  layout();canvas.focus({preventScroll:true})
  if(!canStore)game.say('這裡無法儲存進度。請先別關閉分頁。',5)
}
function fade(id:number){
  release();pending='';transition=true;veil.hidden=false
  el('#veil span').textContent=areas[id]
  if(pref.soft)veil.style.opacity='1'
  else veil.style.opacity=''
  audio.play('page')
  setTimeout(()=>{
    if(!game)return
    game.reset(id);storeGame();hud(game);draw()
  },pref.soft?5:370)
  setTimeout(()=>{transition=false;veil.hidden=true;canvas.focus({preventScroll:true})},pref.soft?270:970)
}
function hide(){
  if(!mode)return
  mode='';book=null;chart=null
  panel.innerHTML='';panel.hidden=true;stage.inert=false
  release();pending=''
  if(started)canvas.focus({preventScroll:true})
  else (lastGrab?.isConnected?lastGrab:goBtn).focus({preventScroll:true})
  prior='';lastTime=performance.now()
}
function dismiss(){
  if(mode==='visit'&&prior==='finish'){show('finish');return}
  if(mode==='visit'||mode==='help'){
    show('pause');return
  }
  if(mode==='book'&&prior==='finish'){show('finish');return}
  hide()
}
const btn=(a:string,label:string,hot=false)=>'<button class="'+(hot?'brush':'plain')+'" data-do="'+a+'">'+label+'</button>'
const check=(id:keyof Options,label:string)=>'<label class="choice">'+label+'<input id="'+id+'" type="checkbox" '+(pref[id]?'checked':'')+'></label>'
function menu(body:string){
  panel.innerHTML='<section class="card menu">'+close+body+'</section>'
}
function show(id:string){
  release();pending=''
  if(!mode)lastGrab=document.activeElement as HTMLElement
  prior=mode;mode=id;panel.hidden=false;stage.inert=true;panel.scrollTop=0
  book=null;chart=null
  panel.setAttribute('aria-label',({book:'自然觀察手帳',map:'疊合海圖',finish:'潮池來信',confirm:'重新出發',visit:'沿岸回訪',help:'潮池玩法'} as Record<string,string>)[id]||'遊戲設定')
  if(id==='pause'){
    menu('<h2>'+(started?'在這裡歇一會':'設定與玩法')+'</h2>'+
      '<label class="choice">海風與樂聲<input aria-label="音量" id="volume" type="range" min="0" max="100" value="'+Math.round(pref.volume*100)+'"></label>'+
      check('sound','開啟聲音')+check('assist','月牙光斑輔助定位')+check('guide','顯示行動提示')+check('soft','減少畫面動態')+
      '<div class="row">'+btn('help','怎麼玩')+
      (started?(progress!.memory?btn('visit','沿岸回訪'):'')+btn('home','回封面'):'')+'</div>'+
      '<div class="row">'+btn('dismiss',started?'繼續':'回到封面',true)+'</div>'+
      '<p class="footnote">'+(!canStore?'目前只能在這次開啟期間保留進度。':started?'已在這台裝置記下最近的落腳處。':'《未明群島》　序章・月牙潮池')+'</p>')
    for(const k of ['sound','soft','assist','guide'] as const){
      const e=el<HTMLInputElement>('input#'+k)
      e.onchange=()=>{
        pref[k]=e.checked
        if(pref.sound)audio.wake()
        applyVolume();save(optKey,pref)
      }
    }
    el<HTMLInputElement>('#volume').oninput=e=>{
      pref.volume=Number((e.target as HTMLInputElement).value)/100
      if(!pref.sound){pref.sound=true;el<HTMLInputElement>('input#sound').checked=true}
      audio.wake();applyVolume();save(optKey,pref)
    }
  }else if(id==='help'){
    menu('<h2>帶著傘走一趟</h2><p>往海邊走走。動物有自己的步調，等牠一下，看看牠想去哪裡。</p>'+
    '<div class="manual"><p><b>鍵盤</b>　方向鍵或 WASD 走路。空白鍵開合傘，Q、E 轉動傘柄。按住 Shift 可慢走、慢轉。</p>'+
    '<p><b>滑鼠或觸控</b>　點地面走路，點自己開合傘。拖紅傘轉向，拖地上的傘影移動。也能用下方的按鈕。</p>'+
    '<p><b>靠近時</b>　點浮出的動作或按 F。J 翻手帳，H 看提示，M 切換聲音，Esc 暫停。</p>'+
    '<p><b>想再來一次</b>　暫停後選沿岸回訪，能保留手帳，回頭聽海螺或再玩一次水道。</p></div>'+
    '<div class="row">'+btn('dismiss','知道了',true)+'</div>')
  }else if(id==='visit'){
    menu('<h2>沿岸回訪</h2><p>手帳和收下的海圖都會保留。</p>'+
      areas.map((name,i)=>i>progress!.memory?'':'<button class="travel" data-do="land'+i+'">'+name+'<em>'+(i===progress!.area?'在這裡':'再去看看')+'</em></button>').join('')+
      '<div class="row">'+btn('again','重玩這一段')+btn('dismiss','返回',true)+'</div>')
  }else if(id==='confirm'){
    menu('<h2>重新出發？</h2><p>這會清掉這一份手帳和旅程進度。只想再聽一次海的話，從「沿岸回訪」就能回去。</p>'+
    '<div class="row">'+btn('reset-confirmed','清除並出發')+btn('cancel','保留旅程',true)+'</div>')
  }else if(id==='book'&&progress){
    el('#journal i').hidden=true;audio.play('page')
    book=new Notebook(progress,panel,latest,n=>{latest=n;storeGame()},(s,n)=>audio.play(s,n))
  }else if(id==='map'&&game){
    audio.play('page')
    panel.innerHTML='<article class="chart">'+close+'<h2 class="chart-title"></h2>'+
      '<canvas width="1920" height="1080" aria-label="前後兩季的海圖。用方向鍵移動、Q 和 E 旋轉，重疊後以方向鍵切換島嶼，空白鍵確認。"></canvas>'+
      '<p class="map-instruction" aria-live="polite"></p><div class="row"><div class="map-actions">'+
      '<button data-rot="-1" title="逆時針轉（Q）" aria-label="逆時針轉">'+icon('ccw')+'</button><span class="map-angle"></span>'+
      '<button data-rot="1" title="順時針轉（E）" aria-label="順時針轉">'+icon('cw')+'</button></div>'+
      '<button class="plain" data-map-help>轉正</button><button class="plain" data-map-back>回到棧橋</button></div></article>'
    chart=new Chart(game,panel,hide)
  }else if(id==='finish'&&progress){
    menu('<p class="eyebrow">未明群島　／　序章完</p><h2 class="bigend">多出來的那一拍</h2>'+
    '<p>我把傘收好，兩隻手都放到了欄杆上。</p><p>遠處的山，又輕輕動了一下。</p>'+
    '<p>小蟹把瓶蓋往上頂了頂。<br>看來，牠也聽見了。</p>'+
    '<p class="footnote">'+(progress.seen.includes('choir')?'口袋裡的三顆潮音螺，碰在一起叮噹響。':'月牙灘、斜陽隘、迴潮池各藏著一顆潮音螺。牠們認得傘裡漏出來的月亮。')+'</p>'+
    '<div class="row">'+btn('journal','翻手帳')+btn('visit','沿岸回訪')+(game?.canPlay?btn('music','和海合奏',true):btn('dismiss','留在棧橋',true))+'</div>'+
    '<div class="row">'+(game?.canPlay?btn('dismiss','留在棧橋'):'')+btn('home','回到封面')+'</div>')
  }
  const focus=panel.querySelector<HTMLElement>('.dismiss')
  if(focus&&id!=='map')focus.focus({preventScroll:true})
}
function command(a:string){
  if(!ready||transition)return
  audio.wake()
  if(a.startsWith('tune')){game?.perform(Number(a.slice(-1)));return}
  if(a==='repeat'){game?.perform(-1);return}
  if(!['open','sound','journal','action'].includes(a))audio.play('click')
  if(a.startsWith('land')||a==='again'){
    const n=a==='again'?progress!.area:Number(a.slice(-1))
    if(a==='again'){
      if(n===1){progress!.stage=2;progress!.choices=0}
      if(n===2)progress!.ball=0
      if(n===3)progress!.chart=0
    }
    hide();game!.visit(n);return
  }
  switch(a){
    case 'music':hide();release();game?.listen();canvas.focus({preventScroll:true});break
    case 'start':begin();break
    case 'pause':case 'help':case 'visit':show(a);break
    case 'dismiss':dismiss();break
    case 'home':storeGame();hide();cover();break
    case 'new':show('confirm');break
    case 'cancel':hide();break
    case 'reset-confirmed':hide();begin(true);break
    case 'sound':setSound();break
    case 'journal':if(game)show('book');break
    case 'open':game?.toggle();break
    case 'hint':game?.useHint();break
    case 'action':game?.action();break
  }
}
root.addEventListener('click',e=>{
  const btn=(e.target as HTMLElement).closest<HTMLElement>('[data-do]')
  if(btn&&!btn.hasAttribute('disabled'))command(btn.dataset.do!)
  else if(e.target===panel)dismiss()
})
function keydown(e:KeyboardEvent){
  if(e.metaKey||e.altKey||e.ctrlKey||!ready||transition)return
  const code=e.code
  if(code==='Escape'){e.preventDefault();if(!e.repeat)mode?dismiss():game?.concert?command('music'):show('pause');return}
  if(mode){
    if(code==='Tab'){
      const available=Array.from(panel.querySelectorAll<HTMLElement>('button,input,a')).filter(x=>x.getClientRects().length>0)
      const i=available.indexOf(document.activeElement as HTMLElement)
      if(i<0||e.shiftKey&&i===0||!e.shiftKey&&i===available.length-1){
        e.preventDefault();available[e.shiftKey?available.length-1:0]?.focus()
      }
      return
    }
    if(code==='KeyJ'&&mode==='book'){e.preventDefault();if(!e.repeat)dismiss();return}
    if(chart){
      if(code==='Enter'&&document.activeElement?.tagName==='BUTTON')return
      if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','Space','Enter','KeyA','KeyD','KeyW','KeyS','KeyE','KeyQ','KeyF'].includes(code)){
        e.preventDefault()
        // A held key can align the map. Starting to choose an island needs a fresh press.
        if(!e.repeat||progress!.chart===1&&!['Enter','Space','KeyF'].includes(code))chart.key(code)
      }
    }
    if(book)book.key(code)
    return
  }
  if(code==='KeyM'){if(!e.repeat)setSound();return}
  if(code==='Enter'&&document.activeElement?.tagName==='BUTTON')return
  if(!game){
    if(code==='Enter'||code==='Space'){
      e.preventDefault();if(!e.repeat)begin()
    }
    return
  }
  if(game.finale)return
  if(game.concert){
    if(e.repeat)return
    if(['Digit1','Digit2','Digit3','Numpad1','Numpad2','Numpad3','KeyA','KeyS','KeyD'].includes(code)){
      e.preventDefault()
      game.perform(code==='KeyA'?0:code==='KeyS'?1:code==='KeyD'?2:Number(code.slice(-1))-1)
      return
    }
    if(code==='KeyR'){command('repeat');return}
    if(code==='KeyF'){command('music');return}
    if(!['KeyJ','KeyH'].includes(code))return
  }
  if(['ArrowRight','ArrowLeft','ArrowDown','ArrowUp','Space','KeyF','KeyQ','KeyE','KeyA','KeyD','KeyW','KeyS','KeyH','KeyJ','Enter'].includes(code)){
    e.preventDefault()
    if(!e.repeat&&document.activeElement!==canvas)canvas.focus({preventScroll:true})
  }
  if(e.repeat)return
  keys.add(code);audio.wake()
  if(['ArrowRight','ArrowLeft','ArrowDown','ArrowUp','KeyA','KeyD','KeyW','KeyS'].includes(code))pending=''
  if(code==='Space')game.toggle()
  if(code==='KeyF'||code==='Enter')game.action()
  if(code==='KeyJ')command('journal')
  if(code==='KeyH')command('hint')
  if(code==='KeyE'||code==='KeyQ'){
    if(!game.open)game.toggle()
    spinStart.set(code,game.clock)
  }
}
root.addEventListener('keydown',keydown)
function nudge(id:string|number,d:number){
  const since=spinStart.get(id)
  if(since!==undefined&&game?.open&&!game.finale&&!mode&&!transition){
    const delta=Math.max(0,.068-(game.clock-since))
    if(delta>0)game.rotate(game.angle+d*delta*(key('ShiftLeft','ShiftRight')?.95:2.52))
  }
  spinStart.delete(id)
}
root.addEventListener('keyup',e=>{
  keys.delete(e.code)
  if(e.code==='KeyQ'||e.code==='KeyE')nudge(e.code,e.code==='KeyE'?1:-1)
})
function key(k:string,k2?:string){return keys.has(k)||!!k2&&keys.has(k2)}
const mapped=(e:PointerEvent)=>{
  const r=canvas.getBoundingClientRect()
  return pt((e.clientX-r.x)*W/r.width,(e.clientY-r.y)*H/r.height)
}
function clickPoint(p:Pt){
  const g=game!
  let dest:Pt|undefined
  const shell=shells[g.area]
  if(g.area===1&&!g.route&&g.save.stage===3){
    if(dist(p,pt(308,265))<47||dist(p,pt(396,376))<47){
      if(!g.open)g.toggle()
      if(p.y<318)g.point(218,263)
      else g.point(286,363)
      return
    }
  }
  if(g.area===3){
    if(!g.canRead&&dist(p,pickup)<78)dest=pickup
    if(g.canRead&&p.x>1042&&p.y>117&&p.y<502)dest=frame
    if(g.chartDone&&p.y<422&&p.x>273&&p.x<995)dest=front
  }
  if(g.canGo){
    const q=[exit,cave,pt(148,153)][g.area]
    if(dist(p,q)<108)dest=q
  }
  if(dest){
    if(g.interaction&&dist(dest,g.p)<210)g.action()
    else{g.point(dest.x,dest.y);pending='use'}
  }else if(shell&&dist(p,shell)<33){
    if(g.nearShell&&g.interaction==='聽海螺')g.action()
    else{g.point(shell.x-96,shell.y-96);pending='shell'}
  }else g.point(p.x,p.y)
}
canvas.addEventListener('pointerdown',e=>{
  if(!game||mode||transition||game.finale||game.concert||handId!==-1||e.button!==0)return
  e.preventDefault();audio.wake();canvas.focus({preventScroll:true})
  const g=game,p=mapped(e)
  handId=e.pointerId;canvas.setPointerCapture(handId)
  pending='';grip=p
  const dx=p.x-g.p.x,dy=p.y-g.p.y
  if(g.open&&Math.hypot((dx-13*g.face)/113,(dy+151)/59)<1)tracking='rotate'
  else if(Math.abs(dx)<32&&dy<2&&dy>-108){
    g.toggle();tracking='none'
  }else if(g.open&&g.area!==3&&(dist(p,g.u.lit)<32||g.lift<1&&dist(p,project(g.p,g.angle,1).lit)<32))tracking='moon'
  else if(g.open&&Math.hypot((p.x-g.u.x)/154,(p.y-g.u.y)/88)<1&&g.area!==3)tracking='lead'
  else{
    tracking='pointer';clickPoint(p)
  }
})
canvas.addEventListener('pointermove',e=>{
  if(!game||handId!==e.pointerId||mode||transition)return
  const p=mapped(e),g=game
  if(dist(p,grip)<4&&!g.drag)return
  g.drag=true;pending=''
  if(tracking==='lead')g.point(p.x-96,p.y-50)
  else if(tracking==='moon')g.rotate(moonAngle(g.u,p))
  else if(tracking==='rotate')g.rotate(Math.atan2((p.y-g.p.y+151)*2.04,p.x-g.p.x-13*g.face))
  else if(tracking==='pointer')g.point(p.x,p.y)
})
function releaseCanvas(e:PointerEvent){
  if(!game||handId!==e.pointerId)return
  if(!game.drag&&!mode&&e.type==='pointerup'){
    if(tracking==='rotate')game.toggle()
    if(tracking==='lead'||tracking==='moon')clickPoint(grip)
  }
  game.drag=false;tracking='none';handId=-1
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=releaseCanvas
for(const b of root.querySelectorAll<HTMLButtonElement>('[data-turn]')){
  b.onpointerdown=e=>{
    e.preventDefault()
    if(!game||transition||mode)return
    b.setPointerCapture(e.pointerId);spin.set(e.pointerId,Number(b.dataset.turn));b.classList.add('held')
    spinStart.set(e.pointerId,game.clock)
    if(!game.open)game.toggle()
    audio.wake()
  }
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
    nudge(e.pointerId,Number(b.dataset.turn));spin.delete(e.pointerId);b.classList.remove('held')
  }
  b.onclick=e=>{if(e.detail===0&&game)game.rotate(game.angle+Number(b.dataset.turn)*.24)}
}
const stick=el('#stick')
function moveStick(e:PointerEvent){
  if(e.pointerId!==stickId)return
  const r=stick.getBoundingClientRect(),x=e.clientX-r.x-r.width/2,y=e.clientY-r.y-r.height/2
  const scale=Math.max(1,Math.hypot(x,y)/(r.width*.39))
  el('#stick div').style.transform='translate('+x/scale+'px,'+y/scale+'px)'
  steer=pt(x/scale/(r.width*.34),y/scale/(r.width*.34))
  pending=''
}
stick.onpointerdown=e=>{e.preventDefault();stickId=e.pointerId;stick.setPointerCapture(stickId);moveStick(e)}
stick.onpointermove=moveStick
stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=()=>{stickId=-1;steer=pt();el('#stick div').style.transform=''}
function detailView(g:Sim){
  // A portrait phone still shows the whole coast. The free space above it
  // lets the player see the crab and the sunbeam without covering either.
  const sight=g.finale||g.area===3&&g.chartDone
  let p:Pt=g.open?g.u:g.crab
  if(g.area===1&&g.lost)p=g.crab
  if(g.area===2&&(!g.open||g.ballMode!=='idle'))p=g.canGo?pt(150,150):g.ball
  if(g.area===3)p=sight?pt(696,220):g.canRead?pt(1130,270):pickup
  const width=sight?625:418,height=Math.min(264,width*lensHeight/lensWidth)
  const x=clamp(p.x-width*.5,0,W-width),y=clamp(p.y-(sight?.5:.62)*height,0,H-height)
  detail.drawImage(canvas,x*canvas.width/W,y*canvas.height/H,width*canvas.width/W,height*canvas.height/H,0,0,lens.width,lens.height)
}
function draw(){
  if(game){
    rig.game(c,game)
    if(lensWidth)detailView(game)
  }
  else rig.title(c,coveredTime,pref.soft)
}
function run(ms:number){
  if(!game&&!mode&&!transition&&ms-lastTime<32){
    requestAnimationFrame(run);return
  }
  const dt=Math.min(Math.max((ms-lastTime)*.001,0),.084);lastTime=ms
  if(!mode&&!transition){
    if(game){
      const input={
        dx:+key('ArrowRight','KeyD')-+key('ArrowLeft','KeyA')+steer.x,
        dy:+key('ArrowDown','KeyS')-+key('ArrowUp','KeyW')+steer.y,
        spin: +key('KeyE')-+key('KeyQ')+[...spin.values()].reduce((a,b)=>a+b,0),
        slow:key('ShiftLeft','ShiftRight')
      }
      const n=Math.max(1,Math.ceil(dt*70))
      for(let i=0;dt>0&&i<n&&!mode;i++)game.tick(dt/n,input)
      if(pending==='use'&&!game.target){pending='';game.action()}
      if(pending==='shell'&&!game.target){
        pending=''
        if(game.interaction==='聽海螺')game.action()
      }
      hud(game)
    }else coveredTime+=dt
    if(game||!pref.soft)draw()
    audio.tick(game?.area??0,!!game?.finale||!!game?.concert)
  }
  requestAnimationFrame(run)
}
window.addEventListener('blur',release)
root.addEventListener('visibilitychange',()=>{
  audio.visible(!root.hidden);release()
  if(root.hidden&&game&&!mode&&!transition&&!game.finale)show('pause')
})
window.addEventListener('resize',layout)
window.addEventListener('pagehide',()=>storeGame())
async function load(){
  applyVolume();masthead(el<HTMLCanvasElement>('#logotype'))
  const images:Record<string,HTMLImageElement>={}
  await Promise.all(Object.entries(embedded).map(async([name,v])=>{
    const img=new Image();img.src=v;await img.decode();images[name]=img
  }))
  rig=initPainting(images)
  ready=true;goBtn.disabled=false;cover();stage.classList.add('ready')
  lastTime=performance.now()
  requestAnimationFrame(run)
}
load().catch(e=>{
  const f=el('#failure');f.hidden=false
  f.textContent='潮池沒有載入成功。請用新版的 Safari 或 Chrome 開啟完整的 index.html。 '+String(e)
})
