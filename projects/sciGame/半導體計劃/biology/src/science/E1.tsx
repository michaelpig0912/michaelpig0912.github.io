import {Lab,Pic,Hills,Wire,Txt,Crate,Arrow,Trace,Btn,Readings,useGame,usePlay,range,dark,light,gold,aqua,red,teal} from './kit'
type Tick={x:number,v:number}
export function advance({x,v}:Tick,force:number,mass:number):Tick{
  const a=force/mass
  return {x:x+v+a/2,v:v+a}
}
export default function MoonRun(){
  const {a,seed,win,say,done,mode}=useGame()
  const mass=a==='c'?2:1,limit=a==='a'?6:2,target=6+2*((seed-1)%3)
  const [s,set]=usePlay({track:[{x:0,v:0}],used:0})
  const last=s.track[s.track.length-1],t=s.track.length-1
  const end=t>=12||last.x<0||last.x>12
  function drive(dir:number){
    if(end||dir&&s.used===limit)return
    const next=advance(last,dir*2,mass),used=s.used+Math.abs(dir)
    set({track:[...s.track,next],used})
    if(next.x===target&&next.v===0)return win('貨物停穩了！施力 '+used+' 次。滑行時速度不變，反向推才能把速度降到零。')
    if(next.x<0||next.x>12||t===11)return say('超出軌道或時限。倒回一步，試試更早減速。','miss')
    if(!next.v&&used===limit)return say('燃料已用完，還沒到站。試著多滑行幾秒。','miss')
    if(next.v&&next.x>=target)return say('已經到收件區，速度卻還沒歸零。試著在前一格開始煞車。','miss')
    say('第 '+(t+1)+' 秒，位置 '+next.x+' m，速度 '+next.v+' m/s。')
  }
  function undo(){
    if(!t)return
    const prev=s.track[t-1]
    set({track:s.track.slice(0,-1),used:s.used-Number(prev.v!==last.v)})
    say('回到第 '+(t-1)+' 秒。')
  }
  const pos=(n:number)=>34+36*n,completed=done&&mode==='quest'
  return <Lab aim={'把 '+mass+' kg 貨箱停在 '+target+' m。最多 '+limit+' 次推力，限 12 秒。'}
    stage={<Pic label={'位置 '+last.x+' m，速度 '+last.v+' m/s'} h={320}>
      <Hills moon/><rect x={pos(target)-21} y={104} width={42} height={70} fill="#72f5d678" stroke={light} strokeDasharray="6 5" strokeWidth={3}/>
      <Wire x={pos(target)} y={79} u={pos(target)} v={104} c={gold}/>
      <Txt x={pos(target)} y={71} c={light}>收件</Txt>
      <Wire x={18} u={481} y={176} v={176} n={6}/>
      {range(13).map(i=><g key={i}><Wire x={pos(i)} y={174} u={pos(i)} v={182}/>
        {i%2===0&&<Txt s={17} x={pos(i)} y={202}>{i}</Txt>}</g>)}
      <g className="turn" transform={'translate('+pos(Math.max(-.35,Math.min(12.35,last.x)))+' 0)'}>
        <Crate x={-18} y={130} d={36}/>
        <rect x={-22} y={166} width={44} height={8} rx={3} fill={teal} stroke={dark} strokeWidth={2}/>
        {last.v!==0&&<Arrow x={0} y={122} u={last.v*17} v={122} c={gold}/>}
      </g>
      <rect y={210} width={500} height={110} fill={dark}/>
      <Wire x={23} y={285} u={466} v={285} c="#ffffff69" n={2}/>
      <Wire x={23} y={285-target*4} u={466} v={285-target*4} c="#ffd8677a" dash="5 6" n={2}/>
      {[[gold,'位置 m',4],[aqua,'速度 m/s',7]].map(([c,name,k],i)=><g key={i}>
        <Trace c={String(c)} xs={s.track.map((_,j)=>23+j*36)} ys={s.track.map(v=>285-(i?v.v:v.x)*Number(k))}/>
        <Txt x={144+187*i} y={234} c={String(c)} s={17}>{String(name)}</Txt>
      </g>)}
      <Txt x={250} y={310} c={light} s={15}>時間 0 → 12 秒</Txt>
    </Pic>} note="水平、忽略摩擦。每回合一秒，推力 2 N。當秒的位移等於起末速度的平均值乘時間。">
    <Readings rows={[[ '位置',last.x+' m'],['速度',last.v+' m/s'],['餘推力',(limit-s.used)+' 次']]}/>
    <div className="trio">
      {['← 左推','滑行','右推 →'].map((k,i)=><Btn key={i} kind={i===1?'main':'amber'} disabled={end||completed||i!==1&&s.used===limit} onClick={()=>drive(i-1)}>{k}</Btn>)}
    </div>
    <p>已過 {t} 秒。每次施力，速度改變 {2/mass} m/s。停車時速度須為 0。</p>
    <Btn disabled={!t||completed} onClick={undo}>倒回一秒</Btn>
    {last.v&&s.used===limit?<p className="guide" style={{color:red}}>沒有燃料能煞車了，倒回上次推力再試。</p>:null}
  </Lab>
}
