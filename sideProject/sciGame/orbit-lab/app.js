import {tau,clamp,names,phases,layout,calculate,at,bearing,distance,phaseIndex,videoRect,cameraBodies} from './model.js'
import {drawSky,drawMoon} from './sky.js'
import {makeRenderer} from './render.js'
import {makeFallback} from './fallback.js'
import {layer,starfield,underlay,overlay} from './overlay.js'
import {createTracker} from './tracker.js'

const $=id=>document.getElementById(id)
const stage=$('stage'),video=$('feed'),ids=Object.keys(names)
const opts={rays:true,orbit:true,live:false}
let mode='phase',w=0,h=0,demo,drag=null,frame=0,chosen=''
let active=null,observed={},lastComplete=null,starting=false
const text=(id,value)=>{ if($(id).textContent!==value) $(id).textContent=value }
const press=(btn,value)=>btn.setAttribute('aria-pressed',String(value))
const request=()=>{if(!frame)frame=requestAnimationFrame(render)}
const renderer=makeRenderer($('world'),request) || software()
function software(){
  const canvas=$('world').cloneNode(false)
  $('world').replaceWith(canvas)
  return makeFallback(canvas,request)
}
const paintStars=starfield()
const targets={}
for(const [key,name] of Object.entries({...names,observer:'轉動地球上的觀測點'})){
  const el=document.createElement('button')
  el.dataset.id=key
  el.setAttribute('aria-label',name)
  el.addEventListener('keydown',event=>{
    const step=event.shiftKey?12:4
    const move={ArrowRight:[step,0],ArrowLeft:[-step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}[event.key]
    if(!move||opts.live)return
    event.preventDefault()
    if(key==='observer')demo.angle+=(move[0]+move[1])*Math.PI/180
    else position(key,demo[key].x+move[0],demo[key].y+move[1])
    chosen='';request()
  })
  targets[key]=el;$('points').append(el)
}
function syncTargets(b,s){
  $('points').hidden=opts.live
  if(opts.live)return
  for(const [id,el] of Object.entries(targets)){
    const p=id==='observer'?s.observer:b[id]
    const side=id==='observer'?36:2*p.r
    Object.assign(el.style,{left:p.x+'px',top:p.y+'px',width:side+'px',height:side+'px'})
  }
}

const phaseButtons=phases.map((name,i)=>{
  const btn=document.createElement('button'),c=document.createElement('canvas')
  const label=document.createElement('span')
  c.width=c.height=50
  label.textContent=name
  btn.setAttribute('aria-label',name);btn.title=name
  btn.append(c,label)
  btn.onclick=()=>choosePhase(i)
  $('phaseDock').append(btn)
  return btn
})
function moonIcons(){
  phaseButtons.forEach((btn,i)=>drawMoon(btn.querySelector('canvas'),i*tau/8))
}
function placeMoon(b,phase,radius){
  const angle=bearing(b.earth,b.sun)-phase
  const p=at(b.earth,angle,radius)
  if(p.x<b.moon.r||p.y<b.moon.r||p.x>w-b.moon.r||p.y>h-b.moon.r||
     distance(b.sun,p)<b.sun.r+b.moon.r+2)return false
  Object.assign(b.moon,p)
  return true
}
function choosePhase(i){
  if(opts.live||!demo)return
  const phase=tau*i/8
  if(!placeMoon(demo,phase,distance(demo.earth,demo.moon))){
    demo=layout(w,h)
    placeMoon(demo,phase,distance(demo.earth,demo.moon))
  }
  chosen='';request()
}
function align(key){
  if(opts.live||!demo)return
  demo=layout(w,h)
  const {sun,earth,moon}=demo
  const sign=key==='lunar'?1:-1
  const d=Math.min(w*.225,distance(sun,earth)*.56)
  moon.x=earth.x+sign*d;moon.y=earth.y
  if(key==='partial')moon.y-=moon.r
  demo.angle=sign===1?0:Math.PI
  chosen=key;request()
}
const alignButtons=document.querySelectorAll('[data-align]')
for(const btn of alignButtons)btn.onclick=()=>align(btn.dataset.align)
function showObservation(visible){
  $('observation').hidden=!visible
  press($('peek'),visible)
  $('peek').title=visible?'隱藏觀測小窗':'顯示觀測小窗'
  request()
}
// Resize the existing stage to keep the stream and last known QR poses.
function expandCamera(expanded){
  document.body.classList.toggle('expanded',expanded)
  press($('expand'),expanded)
  $('expand').querySelector('span').textContent=expanded?'還原':'放大'
  $('expand').title=expanded?'還原相機畫面':'放大相機畫面'
  $('expand').querySelector('use').setAttribute('href',expanded?'#restore':'#enlarge')
  $('peek').hidden=!expanded
  showObservation(true)
}
$('expand').onclick=()=>expandCamera(!document.body.classList.contains('expanded'))
$('peek').onclick=()=>showObservation($('observation').hidden)
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&document.body.classList.contains('expanded')){
    expandCamera(false)
    $('expand').focus({preventScroll:true})
  }
})
function changeControls(){
  const {live}=opts
  $('phaseDock').hidden=live||mode!=='phase'
  $('eclipseDock').hidden=live||mode!=='eclipse'
  $('cameraDock').hidden=!live
  $('expand').hidden=!live
  if(!live&&document.body.classList.contains('expanded'))expandCamera(false)
  document.body.classList.toggle('camera-on',live)
  text('inputMode',live?'相機追蹤':'模擬操作')
  $('camera').querySelector('span').textContent=live?'關閉相機':'開啟相機'
  $('camera').setAttribute('aria-label',live?'關閉相機':'開啟相機')
  $('camera').querySelector('use').setAttribute('href',live?'#close':'#cam')
  press($('camera'),live)
  for(const el of document.querySelectorAll('[data-mode]')) press(el,el.dataset.mode===mode)
  $('eventBox').hidden=mode!=='eclipse'
  if(!live&&mode==='phase')moonIcons()
  request()
}
for(const el of document.querySelectorAll('[data-mode]')){
  el.onclick=()=>{mode=el.dataset.mode;changeControls()}
}
for(const id of ['rays','orbit']) $(id).onclick=()=>{
  opts[id]=!opts[id];press($(id),opts[id]);request()
}
$('reset').onclick=()=>{
  demo=layout(w,h);chosen=''
  for(const id of ['rays','orbit']){opts[id]=true;press($(id),true)}
  request()
}
$('guide').onclick=()=>$('guideBox').showModal()
for(const btn of document.querySelectorAll('.dismiss'))btn.onclick=()=>btn.closest('dialog').close()
for(const dialog of document.querySelectorAll('dialog'))dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return
  const r=dialog.getBoundingClientRect()
  if(e.clientX<r.x||e.clientX>r.right||e.clientY<r.y||e.clientY>r.bottom)dialog.close()
})

function position(id,x,y){
  const p=demo[id]
  const next={x:clamp(x,p.r+2,w-p.r-2),y:clamp(y,p.r+2,h-p.r-2)}
  if(ids.some(q=>q!==id&&distance(demo[q],next)<demo[q].r+p.r+2))return
  Object.assign(p,next)
}
function coords(e){
  const r=stage.getBoundingClientRect()
  return {x:e.clientX-r.left,y:e.clientY-r.top}
}
stage.addEventListener('pointerdown',e=>{
  if(opts.live||drag||e.button!==0||!demo)return
  const p=coords(e),id=e.target.dataset.id
  if(!id)return
  drag={id,pointer:e.pointerId}
  if(id!=='observer'){drag.dx=demo[id].x-p.x;drag.dy=demo[id].y-p.y}
  e.preventDefault()
  stage.setPointerCapture(e.pointerId);stage.classList.add('dragging')
})
stage.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.pointer||opts.live)return
  const p=coords(e)
  if(drag.id==='observer') demo.angle=bearing(demo.earth,p)
  else position(drag.id,p.x+drag.dx,p.y+drag.dy)
  chosen='';request()
})
function release(){drag=null;stage.classList.remove('dragging')}
for(const type of ['pointerup','pointercancel','lostpointercapture'])stage.addEventListener(type,release)

function measure(){
  const nw=stage.clientWidth,nh=stage.clientHeight
  if(!nw||!nh||nw===w&&nh===h)return
  const next=layout(nw,nh)
  if(demo){
    // Isotropic resizing keeps the sun and moon bearings, hence the phase.
    const k=next.earth.r/demo.earth.r
    for(const id of ids){
      next[id].x=nw*.5+(demo[id].x-w*.5)*k
      next[id].y=nh*.5+(demo[id].y-h*.5)*k
    }
    const room=(axis,total)=>{
      const lo=Math.min(...ids.map(i=>next[i][axis]-next[i].r))
      const hi=Math.max(...ids.map(i=>next[i][axis]+next[i].r))
      const shift=lo<0?-lo:hi>total?total-hi:0
      for(const id of ids)next[id][axis]+=shift
      return hi-lo<=total
    }
    if(!room('x',nw)||!room('y',nh)){
      const original=calculate(demo,'phase')
      Object.assign(next,layout(nw,nh))
      const r=distance(next.earth,next.moon)
      Object.assign(next.moon,at(next.earth,Math.PI-original.phase,r))
    }
    next.angle=demo.angle
  }
  w=nw;h=nh;demo=next
  moonIcons()
}
const degrees=a=>Math.round(a*180/Math.PI)+'°'
function updateSky(s,paused){
  $('sky').parentElement.classList.toggle('waiting',!s)
  if(!s){
    for(const id of ['sky','icon']){
      const canvas=$(id);canvas.getContext('2d').clearRect(0,0,canvas.width,canvas.height)
    }
    for(const id of ['phaseName','sunAlt','moonAlt','fraction'])text(id,'—')
    text('day','等待卡片');text('eventTitle','等待辨識');text('eventText','請讓三張卡片都入鏡')
    text('below','等待三張卡片');$('below').hidden=false
    return
  }
  const night=s.sunAlt<0
  $('day').classList.toggle('light',!night)
  text('day',paused?'暫停更新':night?'夜晚':'白天')
  text('sunAlt',degrees(s.sunAlt));text('moonAlt',degrees(s.moonAlt))
  text('fraction',Math.round(s.fraction*100)+'%')
  text('phaseName',s.phaseName)
  $('below').hidden=s.moonAlt>0
  text('below','月亮目前在地平線下')
  $('sky').setAttribute('aria-label',(night?'夜晚':'白天')+'，'+(s.moonAlt>0?'月亮在地平線上方':'月亮在地平線下'))
  if(!$('observation').hidden){drawSky($('sky'),s);drawMoon($('icon'),s.phase)}
  phaseButtons.forEach((btn,i)=>press(btn,i===phaseIndex(s.phase)))
  for(const btn of alignButtons)press(btn,btn.dataset.align===chosen)
  if(mode==='eclipse'){
    let title='尚未發生食',desc='把月球或地球移到另外兩顆天體中間。'
    if(s.event==='日食'){
      title='日食'
      if(s.sunAlt<=0)desc='紅點位於夜側，看不到太陽。'
      else if(!s.solar)desc='月影落在別處，這裡看見完整的太陽。'
      else {
        title=s.solarCover>=.99999?'日全食':Math.abs(s.solar.x)+s.solar.r<1?'日環食':'日偏食'
        desc='紅點看到的太陽有 '+Math.round(s.solarCover*100)+'% 被月球遮住。'
      }
    }else if(s.event==='月食'){
      const {x,r,soft}=s.lunar
      title=Math.abs(x)+1<=r-soft?'月全食':Math.abs(x)<r-soft+1?'月偏食':'半影月食'
      desc=s.moonAlt<=0?'月球在地平線下，這裡看不到月食。':'地影落在月面上，月相仍接近滿月。'
    }
    text('eventTitle',paused?'暫停判斷':title)
    text('eventText',paused?'請露出圖碼以更新光影。':desc)
  }
}

function render(){
  frame=0;measure()
  if(!w||!h)return
  const hint=$('notice')
  let b=demo,complete=true,paused=false,held=null
  if(opts.live){
    const miss=ids.filter(id=>!observed[id]||observed[id].age>750)
    const all=ids.every(id=>observed[id]?.age===0)
    if(all)lastComplete=observed
    const rect=videoRect(w,h,video.videoWidth||1,video.videoHeight||1)
    b=cameraBodies(observed,rect)
    // The tracked cards can still move when another card is hidden. Keep
    // only the occluded pose and the last fully observed local sky.
    if(!all&&lastComplete)held=cameraBodies(lastComplete,rect)
    paused=!!(lastComplete&&miss.length)
    complete=!!lastComplete
    for(const id of ids){
      const el=$('track-'+id),ok=!miss.includes(id)
      el.classList.toggle('found',ok)
      text(el.id,(ok?'✓ ':'○ ')+names[id])
    }
    const label=miss.map(key=>names[key]+'卡').join('、')
    hint.hidden=!starting&&!miss.length
    text('notice',starting?'正在啟動相機…':miss.length?(lastComplete?'請露出':'請放入')+label:'')
    text('scanTip',miss.length?'保持圖碼完整入鏡，每張卡寬至少占畫面長邊的 1/8。':'移動月球卡觀察光影，旋轉地球卡改變觀測位置。')
  }else hint.hidden=true
  const s=complete?calculate(b,held?'phase':mode):{axis:{x:1,y:0},a:Math.PI}
  const px=opts.live?0:64,py=opts.live?0:48
  const back=layer($('ruler'),w+px*2,h+py*2),top=layer($('marks'),w,h)
  back.translate(px,py)
  const layers=complete?opts:{...opts,orbit:false,rays:false}
  underlay(back,b,s,layers)
  renderer(w,h,b,s)
  overlay(top,w,h,b,s,layers)
  syncTargets(b,s)
  updateSky(held?calculate(held,mode):complete?s:null,paused)
}

function stopCamera(){
  const old=active;active=null
  old?.tracker?.stop()
  for(const track of old?.stream?.getTracks()||[])track.stop()
  video.srcObject=null;video.hidden=true;opts.live=false
  observed={};lastComplete=null;starting=false
  changeControls()
}
function problem(error){
  stopCamera()
  const hints={
    NotAllowedError:'未取得相機權限。請在瀏覽器的網站設定允許相機，再重新開啟。若使用內嵌瀏覽器，請改用 Safari 或 Chrome 直接開啟網址。',
    NotFoundError:'找不到相機。請用有相機的手機或平板開啟此頁。',
    NotReadableError:'相機可能正被其他程式使用。請關閉使用相機的程式後再試。'
  }
  text('fault',hints[error.name]||error.message||'相機未能啟動，請稍後再試。')
  if(!$('warning').open)$('warning').showModal()
}
async function startCamera(){
  if(!window.isSecureContext||!navigator.mediaDevices?.getUserMedia){
    return problem(new Error('請用 Safari 或 Chrome 直接開啟 HTTPS 網址，或在電腦上使用 localhost。'))
  }
  const run={};active=run
  starting=true;opts.live=true;chosen='';release();changeControls()
  try{
    const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:960}}})
    if(active!==run){stream.getTracks().forEach(t=>t.stop());return}
    run.stream=stream
    stream.getVideoTracks()[0].onended=()=>{if(active===run)problem(new Error('相機已中斷，請重新開啟。'))}
    video.hidden=false;video.srcObject=stream
    await video.play()
    if(active!==run)return
    run.tracker=createTracker(video,marks=>{
      if(active===run){observed=marks;request()}
    },e=>{if(active===run)problem(e)})
    await run.tracker.start()
    if(active===run){starting=false;request()}
  }catch(e){if(active===run)problem(e)}
}
for(const id of ids){
  const el=document.createElement('span');el.id='track-'+id;$('tracking').append(el)
}
$('camera').onclick=()=>active?stopCamera():startCamera()
window.addEventListener('pagehide',()=>{if(active)stopCamera()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)stopCamera()})
const watcher=new ResizeObserver(request)
watcher.observe(stage);watcher.observe($('sky'))
// Changing screens or browser zoom may leave the logical stage unchanged.
function watchDensity(){
  const screen=matchMedia('(resolution: '+window.devicePixelRatio+'dppx)')
  screen.addEventListener('change',()=>{
    paintStars()
    if(!opts.live && mode==='phase')moonIcons()
    request()
    watchDensity()
  },{once:true})
}
watchDensity()
changeControls()
