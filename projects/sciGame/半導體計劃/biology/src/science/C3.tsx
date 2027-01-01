import {Lab,Pic,Hills,Txt,Wire,Plate,Flag,Trace,Row,Btn,Slide,Confirm,useGame,usePlay,useTick,chime,round,range,put,same,dark,light,gold,aqua,red,blue} from './kit'
export function mountains(seed:number,a:string){
  const v=a==='a'?340:[330,350,340][(seed-1)%3]
  const t=a==='a'?10+2*((seed-1)%4):6+2*((seed-1)%5)
  const times=a==='c'?[t,t+8]:[t]
  return {v,times,targets:times.map(i=>i*v/20)}
}
export default function Echo(){
  const {a,seed,say,win}=useGame(),{v,times,targets}=mountains(seed,a)
  const [s,set]=usePlay({t:0,auto:false,flags:times.map(()=>0),track:0})
  const end=times[times.length-1]*2+4
  useTick(s.auto,50,()=>{
    const t=s.t+1
    if(times.includes(t/2))chime('echo')
    set({...s,t,auto:t<end})
  })
  const heard=times.filter(n=>s.t>=n*2)
  const wave=range(s.t+1).map(i=>[0,...times].some(t=>i===t*2)?-20:[0,...times].some(t=>i===t*2+1)?17:0)
  const x=(d:number)=>58+d*1.03
  return <Lab aim={a==='c'?'兩面谷壁各回一聲。先聽訊號，再分別插旗。':'發出一聲短音，從回聲時間找出谷壁的距離。'}
    stage={<Pic label="山谷距離尺、訊號記錄與回聲時間">
      <Hills/><path d="M0 85L25 92L46 154L76 161L95 210H0Z" fill="#765f64"/>
      <circle cx={48} cy={137} r={12} fill={gold} stroke={dark} strokeWidth={3}/>
      <rect x={41} y={149} width={14} height={19} fill={red} stroke={dark} strokeWidth={3}/>
      <path d="M56 133L73 125V149L56 141Z" fill={light} stroke={dark} strokeWidth={3}/>
      <Plate x={14} y={10} w={472} h={77} c={dark}/>
      <Trace xs={wave.map((_,i)=>30+i*445/end)} ys={wave.map(n=>n+47)} c={aqua} n={3}/>
      {heard.map((t,i)=><Txt key={t} x={Math.min(438,30+t*890/end)} y={79} c={gold} s={18}>{i+1} · {(t/10).toFixed(1)} s</Txt>)}
      <Txt x={30} y={35} c={light} align="start" s={16}>發聲</Txt>
      <Wire x={58} y={202} u={470} v={202}/>
      {range(9).map(i=><g key={i}><Wire x={x(i*50)} y={199} u={x(i*50)} v={210}/>
        <Txt x={x(i*50)} y={231} s={17}>{i*50}</Txt></g>)}
      {s.flags.map((n,i)=><Flag key={i} x={x(n)} y={202} c={i?blue:red}/>)}
      <Txt x={250} y={261}>距離（公尺）</Txt>
    </Pic>} note={<><b>聲速 {v} 公尺／秒</b>　{heard.length?'回聲在 '+heard.map(t=>(t/10).toFixed(1)+' 秒').join('、')+' 抵達。':'短音與回聲也會記在上方的波形上。'}</>}>
    <Btn kind="amber" disabled={s.auto} onClick={()=>{chime('pulse');set({...s,t:0,auto:true})}}>{s.auto?'等待回聲…':'發出訊號'}</Btn>
    {times.length===2&&<Row>{['紅旗 · 近','藍旗 · 遠'].map((label,i)=><Btn key={i} active={s.track===i} onClick={()=>set({...s,track:i})}>{label}</Btn>)}</Row>}
    <Slide name="定位旗" value={s.flags[s.track]} max={400} step={1} unit=" m" onChange={n=>set({...s,flags:put(s.flags,s.track,n)})}/>
    <Row>{[-10,-1,1,10].map(n=><Btn key={n} onClick={()=>set({...s,flags:put(s.flags,s.track,Math.min(400,Math.max(0,s.flags[s.track]+n)))})}>{n>0?'＋':''}{n}</Btn>)}</Row>
    <Confirm disabled={s.auto} onClick={()=>{
      if(heard.length!==times.length)return say('先發出訊號，等回聲傳回來。','miss')
      if(!same(targets,s.flags)){
        const i=targets.findIndex((n,i)=>s.flags[i]!==n)
        return say('第 '+(i+1)+' 聲走了 '+v+' × '+round(times[i]/10,1)+' ＝ '+targets[i]*2+' m。定位旗只量單程。','miss')
      }
      win('定位成功！'+targets.join(' 和 ')+' 公尺。聲音要走到岩壁，再回到耳朵。')
    }}>確定位置</Confirm>
  </Lab>
}
