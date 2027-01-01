import { Component, useCallback, useLayoutEffect, useRef, useState, type ReactNode, type SetStateAction } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { Camera, Pause, Play, RotateCcw, StepBack, Flag, Shuffle, Check, ChevronRight, Eye } from 'lucide-react'
import { games, gameComponents, extraStyle } from './roster'
import { World, type Play as Session } from './games/core'
import { bindSound } from './lib/sound'
import controls from './controls.css'
import style from './host.css'

type Tone = 'ok' | 'miss' | 'tip'
type Frame = {state: unknown, moving?:boolean, notice:{text:string,tone:Tone}}
type Snapshot = {v:1, seed:number, frame:Frame, marker:(Frame & {result?:string})|null, paused:boolean, result:string, credited?:boolean}
type Events = {won:boolean, found:string[]}
type Handle = { pause:()=>void, togglePause:()=>void }
type Host = {
  card:HTMLDivElement, slot:string, record:()=>{save:Snapshot|null},
  saveBio:(snap:Snapshot,events:Events)=>void, fx:(note:string)=>void, notice:(msg:string)=>void,
  go:(id:string)=>void, cleared:(id:string)=>boolean, choose:()=>void, restart:()=>void, now:()=>boolean,
  modal:(title:string,body:string,actions:{id:string,text:string,theme:string}[],onClose?:(action:string)=>void)=>void
}
const clean = (seed=1):Snapshot=>({v:1,seed,paused:false,frame:{state:null,notice:{text:'',tone:'tip'}},marker:null,result:''})
const blankEvents = ():Events=>({won:false,found:[]})
const live = (mission:string,frame:Frame)=>{
  if(frame.moving!==undefined)return frame.moving
  const s=frame.state as {auto?:boolean,shots?:number}|null
  return s ? s.auto===true || (mission==='A15b' && !!s.shots && s.shots<6) : mission==='B14a'
}
function locate(slot:string){
  const [id,mode]=slot.split('/')
  const g=games.find(row=>row.id===id.slice(0,-1))!
  const i=g.missions.findIndex(level=>level.id===id)
  return {g,i,m:g.missions[i],free:mode==='free'}
}

class Guard extends Component<{ctx:Host,children:ReactNode},{error:boolean}> {
  override state={error:false}
  static getDerivedStateFromError(){return {error:true}}
  override render(){
    if(!this.state.error)return this.props.children
    return <div className="recovery"><h2>這一關載入時遇到問題</h2>
      <p>可以重開這一關，其他關卡和已取得的發現都會保留。</p>
      <button className="game-btn main" onClick={this.props.ctx.restart}>重開這一關</button>
      <button className="game-btn" onClick={this.props.ctx.choose}>去別關</button></div>
  }
}

function Adventure({ctx,handle}:{ctx:Host,handle:Handle}){
  const {g,m,i,free}=locate(ctx.slot)
  const Game=gameComponents[g.id]
  const [run,setRun]=useState<Snapshot>(()=>{
    const saved=ctx.record().save
    return saved ? {...saved,paused:saved.paused||live(m.id,saved.frame)} : clean()
  })
  const [lap,setLap]=useState(0)
  const [review,setReview]=useState<number|null>(null)
  const clocks=useRef(new Set<string>()).current
  const timeline=useRef<Frame[]>([])
  const events=useRef(blankEvents())
  const earned=useRef(!!run.result)
  const initial=useRef(true)
  const onHold=run.paused||review!==null
  const current=review===null?run.frame:timeline.current[review]
  const next=g.missions[i+1]??g.missions.find((level,index)=>index<i&&!ctx.cleared(level.id))
  const noticeRef=useRef<HTMLDivElement>(null),prizeRef=useRef<HTMLDivElement>(null)
  const previous=useRef(run)
  useLayoutEffect(()=>{
    const prior=previous.current
    previous.current=run
    const completed=!prior.result&&run.result
    const wrong=prior.frame.notice!==run.frame.notice&&run.frame.notice.tone==='miss'
    const el=completed?prizeRef.current:wrong?noticeRef.current:null
    // Keep the controls in place for continuous play. Only reveal offscreen results.
    if(el&&el.getBoundingClientRect().bottom>window.innerHeight-8)el.scrollIntoView({block:'nearest'})
  },[run])

  useLayoutEffect(()=>{
    if(!ctx.now())return
    const tape=timeline.current
    const last=tape.at(-1)
    if(!last||last.state!==run.frame.state){
      tape.push({...run.frame,moving:clocks.size>0})
      if(tape.length>720)tape.shift()
    }
    const e=events.current
    events.current=blankEvents()
    // 先提交最後一格，再顯示徽章。按下回看或拖動時間軸只影響顯示。
    // 只讀取存檔時不寫回，避免兩個分頁僅因為載入而競爭。
    if(initial.current){initial.current=false;return}
    ctx.saveBio({...run,frame:{...run.frame,moving:clocks.size>0}},e)
  },[run,ctx,lap])
  useLayoutEffect(()=>{
    handle.pause=()=>{
      if(!onHold&&clocks.size)flushSync(()=>setRun(p=>({...p,paused:true})))
    }
    handle.togglePause=()=>{
      if(review!==null){setReview(null);return}
      setRun(p=>({...p,paused:!p.paused}))
    }
    return ()=>{handle.pause=handle.togglePause=()=>{}}
  })
  const setState=useCallback((change:SetStateAction<unknown>)=>{
    setRun(p=>{
      if(p.paused)return p
      const state=typeof change==='function'?change(p.frame.state):change
      return {...p,frame:{...p.frame,state}}
    })
  },[])
  const say=(text:string,tone:Tone='tip')=>{
    setRun(p=>({...p,frame:{...p.frame,notice:{text,tone}}}))
    if(tone==='miss')ctx.fx('wrong')
  }
  function win(text:string,extra:string[]=[]){
    if(earned.current)return
    earned.current=true
    events.current.won=!run.credited
    events.current.found.push(...extra)
    setRun(p=>({...p,result:text,credited:true,frame:{...p.frame,notice:{text,tone:'ok'}}}))
    ctx.fx(free?'win':'crown')
  }
  function reset(seed:number){
    setReview(null)
    timeline.current=[]
    earned.current=false
    events.current=blankEvents()
    setLap(l=>l+1)
    setRun(clean(seed))
    ctx.fx('enter')
  }
  function variant(){
    const seed=run.seed%99999+1
    if(!run.result&&(run.frame.state!==null||run.marker)){
      handle.pause()
      ctx.modal('換一個情境？','<p>換情境會從頭開始這一關，這次的記號也會清除。其他關卡和已收集的發現都會保留。</p>',
        [{id:'back',text:'先不要',theme:'light'},{id:'new',text:'換情境',theme:'yellow'}],
        action=>{if(action==='new')reset(seed)})
    }else reset(seed)
  }
  const retry=()=>reset(run.seed)
  const session:Session={g,m,a:m.id.slice(-1),seed:run.seed,mode:free?'free':'quest',paused:onHold,clocks,
    state:current.state,step:0,setState,say,win,done:!!run.result,retry,variant,go:ctx.go,cleared:ctx.cleared,
    discover:flag=>{if(!free)events.current.found.push(flag)}}
  const success=!!run.result&&!free
  const marker=run.marker
  const message=current.notice
  const toggleMode=()=>ctx.go(m.id+(free?'':'/free'))
  return <>
    <header className="head">
      <button className="level" onClick={ctx.choose} aria-label={'選關 · '+m.name}>
        <b>{success?<Check size={20}/>:'0'+(i+1)}</b><h2><small className="game-name">{g.name}</small>{m.name}</h2><ChevronRight size={19}/>
      </button>
      <div className="modes" role="group" aria-label="遊玩方式">
        <button aria-pressed={!free} onClick={()=>{if(free)toggleMode()}}>挑戰</button>
        <button aria-pressed={free} onClick={()=>{if(!free)toggleMode()}}>自由探索</button>
      </div>
    </header>
    {free&&<div className="sandbox">自由探索 · 可試各種做法，進度另存，不計通關。</div>}
    <div className="work">
      <div className="play-surface" inert={onHold}>
        <World.Provider value={session}><Game key={lap}/></World.Provider>
      </div>
      {run.paused&&review===null&&<div className="halt">
        <button className="game-btn amber" onClick={()=>handle.togglePause()}>
          <Play size={19}/>繼續這一刻
        </button>
      </div>}
      {review!==null&&<div className="replay-track">
        <span>回看 {review+1} / {timeline.current.length}</span>
        <input aria-label="這次的回看進度" min={0} max={timeline.current.length-1} type="range" value={review}
          onChange={e=>setReview(e.currentTarget.valueAsNumber)}/>
        <button className="game-btn amber" onClick={()=>setReview(null)}>回到現在</button>
      </div>}
    </div>
    {message.text&&<div ref={noticeRef} role="status" className={'feedback '+message.tone}>
      {message.tone==='ok'?<Check size={21}/>:<Eye size={20}/>}<span>{message.text}</span>
    </div>}
    {run.result&&review===null&&<div ref={prizeRef} className="prize">
      <b>{free?'觀察成功': '任務完成！'}</b>
      <button className="game-btn" onClick={retry}><RotateCcw size={16}/>再試一次</button>
      <button className="game-btn amber" onClick={()=>{if(free||next)ctx.go(free?m.id:next!.id);else ctx.choose()}}>
        {free?'去挑戰':!next?'自由選關':i===g.missions.length-1?'未完成的關卡':'下一關'}<ChevronRight size={17}/>
      </button>
    </div>}
    <div className="toolbar">
      <button className="tool" disabled={review!==null} onClick={()=>handle.togglePause()}>
        {run.paused?<Play size={16}/>:<Pause size={16}/>}{run.paused?'繼續':'暫停遊戲'}
      </button>
      <button className="tool" disabled={onHold} onClick={()=>{
        setRun(p=>({...p,marker:{...p.frame,result:p.result,moving:clocks.size>0}}));ctx.notice('已記下這一刻');ctx.fx('mark')
      }}><Flag size={16}/>{marker?'更新記號':'留記號'}</button>
      {marker&&<button className="tool" disabled={review!==null} onClick={()=>{
        const {state,notice,result=''}=marker
        earned.current=!!result
        setRun(p=>({...p,frame:{state,notice},result,credited:p.credited||!!p.result,paused:live(m.id,marker)}))
        ctx.fx('tap')
      }}><StepBack size={16}/>回記號</button>}
      <button className="tool" aria-pressed={review!==null} onClick={()=>{
        if(timeline.current.length<2){ctx.notice('再操作一步，就能回看這次的過程');return}
        setReview(review===null?timeline.current.length-1:null)
      }}><Camera size={16}/>{review===null?'回看':'回到現在'}</button>
      <button className="tool" onClick={variant}><Shuffle size={16}/>換情境</button>
    </div>
  </>
}

function make(ctx:Host){
  const {m}=locate(ctx.slot)
  const host=ctx.card.attachShadow({mode:'open'})
  const sheet=document.createElement('style')
  sheet.textContent=controls+'\n'+style+'\n'+extraStyle
  const mount=document.createElement('div')
  host.append(sheet,mount)
  const root=createRoot(mount)
  const handle:Handle={pause(){},togglePause(){}}
  bindSound(ctx.fx)
  flushSync(()=>root.render(<Guard ctx={ctx}><Adventure ctx={ctx} handle={handle}/></Guard>))
  return {
    pause:()=>handle.pause(),togglePause:()=>handle.togglePause(),
    help(){
      handle.pause()
      ctx.modal(m.name,'<p>'+m.how+'</p><p class="dialog-note">挑戰與自由探索分別存檔。「留記號」可保存當下的畫面和操作，之後能回到記號。「回看」只播放這次進來後的過程。</p>',
        [{id:'ok',text:'知道了',theme:'yellow'}])
    },
    destroy(){root.unmount();bindSound()}
  }
}
Object.assign((globalThis as unknown as {Arcade:object}).Arcade,{bio:{games,make,clean}})
