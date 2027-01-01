import {Lab,Pic,Txt,Wire,Trace,Btn,Slide,Nudge,useGame,usePlay,range,round,dark,light,gold,teal,red,blue} from './kit'
export function tidePlan(seed:number,a:string){
  const low=3+(seed-1)%3+(a==='a'?0:a==='b'?1:3)
  const amplitude=a==='c'?1.2:1.5,mid=a==='c'?1.7:2
  const at=(hour:number)=>mid-amplitude*Math.cos((hour-low)*Math.PI/6)
  const rock=a==='a'?1.5:a==='b'?1.1:1
  // The curves turn only at the low or high tide. Include a high point inside the interval.
  const peak=(start:number)=>Math.max(at(start),at(start+2),...range(3).map(i=>low-6+12*i).filter(t=>t>=start&&t<=start+2).map(at))
  return {low,at,rock,peak}
}
const clock=(t:number)=>String(t).padStart(2,'0')+' 時'
export default function Tides(){
  const {a,seed,say,win}=useGame(),{at,rock,peak}=tidePlan(seed,a)
  const [s,set]=usePlay({t:0,shots:[] as number[]})
  const x=(t:number)=>43+t*18,y=(h:number)=>205-h*42
  const adjust=(t:number)=>set({...s,t})
  function snap(){
    if(peak(s.t)>=rock)return say('這段時間最高水位約 '+round(peak(s.t),2)+' m。把整段黃色區間移到紅線下方。','miss')
    if(a==='c'&&!s.shots.length){set({...s,shots:[s.t]});return say('拍到第一段了！再選另一次低潮。','ok')}
    if(s.shots.some(t=>Math.abs(t-s.t)<6))return say('同一次低潮已經記下，改看曲線的另一個谷底。','miss')
    win('拍到露出的岩石了！兩小時內的潮位都比岩面低。拍攝時間需要依當地、當天的潮位重新安排。')
  }
  return <Lab aim={'排出'+(a==='c'?'兩次不同低潮各一段':'一段')+'連續兩小時的縮時攝影，岩面必須全程露出。'}
    stage={<Pic h={288} label={'潮位曲線，岩面 '+rock+' m。拍攝 '+clock(s.t)+' 至 '+clock(s.t+2)} bg="#eeebd8" className="drag" onPointerDown={e=>{
      const b=e.currentTarget.getBoundingClientRect()
      adjust(Math.max(0,Math.min(22,Math.round(((e.clientX-b.left)*500/b.width-43)/18)-1)))
    }}>
      {range(5).map(i=><g key={i}><Txt x={21} y={y(i)+6} s={17}>{i}</Txt><Wire x={43} y={y(i)} u={475} v={y(i)} c="#aab6b4" n={1.5}/></g>)}
      {range(9).map(i=><g key={i}><Txt x={x(3*i)} y={230} s={17}>{i*3}</Txt><Wire x={x(3*i)} y={37} u={x(3*i)} v={205} c="#ccd2c6" n={1.5}/></g>)}
      {s.shots.map(t=><rect key={t} x={x(t)} y={37} width={36} height={168} fill={teal} opacity=".46"/>)}
      <rect x={x(s.t)} y={37} width={36} height={168} fill={gold} opacity=".64" stroke={dark} strokeWidth={2}/>
      <Wire x={43} y={y(rock)} u={475} v={y(rock)} c={red} dash="7 5"/>
      <Trace xs={range(241).map(i=>x(i/10))} ys={range(241).map(i=>y(at(i/10)))} c={blue}/>
      {[s.t,s.t+2].map(t=><circle key={t} cx={x(t)} cy={y(at(t))} r={6} fill={gold} stroke={dark} strokeWidth={2}/>)}
      <Txt x={245} y={24} s={17}>潮位（m）　岩面高 {rock} m　橫軸為小時</Txt>
      <rect y={246} width={500} height={42} fill={dark}/>
      <Txt x={250} y={273} c={light} s={18}>{a==='c'?'海星港':a==='b'?'月白港 · 隔日':'月白港'}　{clock(s.t)} 至 {clock(s.t+2)}</Txt>
    </Pic>} note="虛構港口的簡化潮位，不供實際出海使用。紅線是岩石高度，黃色是預約時段。">
    <Slide name="開始攝影" max={22} value={s.t} unit=" 時" onChange={adjust}/>
    <Nudge name="開始" value={s.t} max={22} unit=" 時" onChange={adjust}/>
    <p>期間最高水位約 <b>{round(peak(s.t),2)} m</b>。</p>
    {s.shots.length>0&&<p className="guide">已記下 {clock(s.shots[0])} 至 {clock(s.shots[0]+2)}</p>}
    <Btn kind="main" onClick={snap}>預約拍攝</Btn>
  </Lab>
}
