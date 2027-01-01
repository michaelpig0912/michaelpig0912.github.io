import {Lab,Pic,Txt,Wire,Arrow,Slide,Btn,Confirm,useGame,usePlay,range,point,dark,light,blue,aqua,gold} from './kit'
const phases=['新月','眉月','上弦月','盈凸月','滿月','虧凸月','下弦月','殘月']
export function phaseAt(a:string,seed:number){
  return a==='a'?[3,1,5,7,4][(seed-1)%5]:a==='b'?seed%2?6:2:[2,5,7,1,4,6,3,0][(seed-1)%8]
}
// Orthographic projection of the terminator, north up. The dark part is the Moon’s night side.
export function moonFace(k:number,r:number){
  const side=k<=4?1:-1
  const slice=range(65).map(i=>{
    const t=Math.PI*i/64
    return [r*Math.sin(t)*side,-r*Math.cos(t)]
  })
  return 'M'+[...slice,...slice.map(([x,y])=>[x*Math.cos(Math.PI*k/4),y]).reverse()].map(p=>p.join(',')).join('L')+'Z'
}
function Moon({k,x,y,r}:{k:number,x:number,y:number,r:number}){
  return <g transform={'translate('+x+' '+y+')'}>
    <circle r={r} fill="#343654" stroke="#9494bb" strokeWidth={1.5}/>
    {k!==0&&<path d={moonFace(k,r)} fill={light}/>}
    <circle cx={-r*.45} cy={-r*.37} r={r*.2} fill="#544c652a"/>
    <circle cx={r*.28} cy={r*.41} r={r*.24} fill="#544c652a"/>
  </g>
}
export default function MoonShow(){
  const {seed,a,say,win}=useGame(),goal=phaseAt(a,seed),predict=a==='c'
  const [s,set]=usePlay({phase:0,guess:-1,reveal:false})
  const k=predict?goal:s.phase,theta=k*Math.PI/4
  const x=142+94*Math.cos(theta),y=144-94*Math.sin(theta)
  const day=Math.round(goal*29.53/8)
  const covered=predict&&!s.reveal
  function check(){
    if(predict){
      if(s.guess<0)return say('先選一張預測照片。','miss')
      set({...s,reveal:true})
      if(s.guess!==goal)return say('核對一下。新月到滿月，右側亮面漸大，滿月之後，左側亮面漸小。','miss')
    }else if(s.phase!==goal)return say(a==='b'?'兩張都可能只亮一半。要看右邊亮還是左邊亮。':'再往前或往後移一格，比較亮面的形狀和方向。','miss')
    win('約在新月後第 '+day+' 天，看到的是'+phases[goal]+'。月相來自我們看見受光面的比例改變。')
  }
  return <Lab aim={predict?'新月後約 '+day+' 天，先預測影像再切回太空。':a==='a'?'點左邊的軌道，讓地面影像符合目標照片。':'轉動月球，重現'+phases[goal]+'。看清亮邊在哪一側。'}
    stage={<Pic label={covered?'新月後約 '+day+' 天。預測後顯示地月位置。':'北極上空與地面月相的對照'} bg="#191d42" h={296} onPointerDown={e=>{
      const p=point(e)
      if(p.x>289||predict||Math.hypot(p.x-142,p.y-144)<41)return
      set({...s,phase:(Math.round(Math.atan2(144-p.y,p.x-142)*4/Math.PI)+8)%8})
    }}>
      {range(46).map(i=><circle key={i} cx={(i*73+29)%500} cy={(i*i*29+14)%294} r={i%4?.8:1.5} fill="#a7bcd9"/>)}
      <Wire x={289} y={18} u={289} v={278} c="#56577f" n={2}/>
      {covered?<><Txt x={145} y={123} c={light}>新月後約</Txt><Txt x={145} y={175} c={gold} s={36}>{day} 天</Txt></>:<>
        <Txt x={142} y={23} c={light} s={17}>從北極上空俯視</Txt>
        <circle cx={142} cy={144} r={94} fill="none" stroke="#838fb4" strokeWidth={2} strokeDasharray="4 5"/>
        {range(8).map(i=><circle key={i} cx={142+94*Math.cos(i*Math.PI/4)} cy={144-94*Math.sin(i*Math.PI/4)} r={6} fill="#8187ab"/>)}
        {[80,112,144,176,208].map(j=><Arrow key={j} x={280} y={j} u={256} v={j} c={gold} n={2}/>)}
        <Wire x={142} y={144} u={x} v={y} c="#c9f6fa99" n={2}/>
        <circle cx={142} cy={144} r={33} fill={blue}/><path d="M142 111A33 33 0 0 1 142 177Z" fill={aqua}/>
        <Txt x={142} y={151} c={dark} s={18}>地球</Txt>
        <Moon k={2} x={x} y={y} r={18}/>
        <Txt x={147} y={279} c={gold} s={17}>陽光來自右側</Txt>
      </>}
      {a==='a'?<><Moon k={goal} x={395} y={65} r={43}/><Txt x={395} y={134} c={gold}>目標照片</Txt>
        <Moon k={s.phase} x={395} y={204} r={49}/><Txt x={395} y={282} c={aqua}>地面影像</Txt></>:
        <><Txt x={395} y={47} c={light}>{covered?'你的預測':'地面影像'}</Txt>
          {covered&&s.guess<0?<Txt x={395} y={158} c={gold} s={38}>？</Txt>:<Moon k={covered?s.guess:k} x={395} y={146} r={74}/>}
          <Txt x={395} y={260} c={aqua}>{covered?phases[s.guess]||'選一張照片':phases[k]}</Txt></>}
    </Pic>} note="北朝上的月面示意圖，實際觀測方向可能旋轉。以約 29.5 天為一個週期，分成八個近似位置，不代表特定曆日。">
    {predict?<div className="split">{phases.map((p,i)=><Btn key={i} active={s.guess===i} onClick={()=>set({...s,guess:i,reveal:false})}>
      <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><Moon x={13} y={13} k={i} r={12}/></svg>{p}
    </Btn>)}</div>:<>
      <Slide name="月球位置" max={7} value={s.phase} display={phases[s.phase]} onChange={phase=>set({...s,phase})}/>
      <div className="split">{[-1,1].map(i=><Btn key={i} onClick={()=>set({...s,phase:(s.phase+i+8)%8})}>{i===1?'前進一格':'退回一格'}</Btn>)}</div>
    </>}
    <Confirm onClick={check}>{predict?'切回太空核對':'放映月相'}</Confirm>
  </Lab>
}
