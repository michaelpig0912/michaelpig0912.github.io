import {Lab,Pic,Txt,Wire,Grid,Crate,Plate,Btn,Choices,Slide,Readings,useGame,usePlay,useTick,range,dark,light,blue,red,gold,teal} from './kit'
export function tackle(load:number,h:number,n:number){return {force:load/n,length:h*n,work:load*h}}
const routes=[1,2,4]
export default function Pulley(){
  const {seed,a,say,win}=useGame(),load=120+((seed-1)%3)*40,height=2+((seed-1)%3)
  const [s,set]=usePlay({k:0,force:20,rope:1,t:0,auto:false,book:[] as number[]})
  const n=routes[s.k],needed=tackle(load,height,n),y=218-128*Math.min(1,s.rope/needed.length)*s.t/14
  const update=(data:Partial<typeof s>)=>set({...s,...data,t:0,auto:false})
  function lift(){
    if(a!=='c'&&n!==(a==='a'?1:2))return say('工單指定 '+(a==='a'?1:2)+' 段繩子支撐貨箱。','miss')
    if(a==='c'&&n===2)return say('這次比較 1 段和 4 段的吊法。','miss')
    if(s.force!==needed.force)return say(s.force<needed.force?'拉力不夠，承重段數乘拉力要等於重量。':'拉力太大會加速。改用恰好能平衡重量的拉力。','miss')
    set({...s,t:0,auto:true})
  }
  useTick(s.auto,70,()=>{
    if(s.t<13)return set({...s,t:s.t+1})
    set({...s,t:14,auto:false})
    if(s.rope!==needed.length)return say(s.rope<needed.length?'還不夠高。每一段承重繩都要縮短相同的高度。':'已越過目標，在指定高度就要停。','miss')
    if(a==='c'&&!s.book.some(v=>v!==n)){
      set({...s,t:14,auto:false,book:[n]})
      return say('記下一種吊法。保留同樣的貨重和高度，換另一種再試。','ok')
    }
    win('拉力 '+s.force+' N × 拉繩 '+s.rope+' m ＝ '+needed.work+' J。理想滑輪能省力，付出的代價是拉更長的繩子。')
  })
  const x=n===1?214:n===2?186:130,step=56
  return <Lab aim={'將 '+load+' N 的貨箱平穩提升 '+height+' m。'+(a==='c'?'記錄 1 段與 4 段兩種吊法。':'用 '+(a==='a'?1:2)+' 段繩承重。')} stage={<>
    <Pic label={'滑輪組有 '+n+' 段繩承重。貨箱提升 '+Math.min(height,s.rope/n)*s.t/14+' 公尺。'} h={296}>
      <Grid/>
      <Plate x={73} y={6} w={328} h={14} c="#678594"/>
      <Wire x={20} y={90} u={343} v={90} c={teal} dash="6 5"/>
      <Txt x={45} y={82} c={teal}>{height} m</Txt>
      <Wire x={20} y={218} u={339} v={218} dash="5 6"/>
      <Txt x={40} y={210}>0 m</Txt>
      {range(n).map(i=><Wire key={i} x={x+i*step} y={i===0&&n>1?19:53} u={x+i*step} v={n===1?y:y-29} c="#9d5838" n={5}/>)}
      {range(n===1?1:n/2).map(i=>{
        const u=x+step*(i*2+(n===1?.5:1.5))
        return <g key={i}>
          <Wire x={u} y={20} u={u} v={51} n={7}/>
          <circle cx={u} cy={53} r={28} fill={blue} stroke="#975132" strokeWidth={5}/><circle cx={u} cy={53} r={7} fill={light}/>
          {n>1&&<>
            <Wire x={u-step} y={y-28} u={u-step} v={y} n={7}/>
            <circle cx={u-step} cy={y-29} r={28} fill={gold} stroke="#975132" strokeWidth={5}/>
            <circle cx={u-step} cy={y-29} r={7} fill={dark}/>
          </>}
        </g>
      })}
      <Wire x={x+step*n} y={53} u={x+step*n} v={167+s.t*4} c="#9d5838" n={5}/>
      <Txt x={414} y={137} c={red} s={23}>↓ {s.force} N</Txt>
      <Plate x={139} y={y} w={149} h={9} c="#687a93"/><Crate x={186} y={y+12} d={55}/>
    </Pic>
    {!!s.book.length&&<div className="guide">已記錄　{s.book[0]} 段 · {load/s.book[0]} N × {height*s.book[0]} m ＝ {load*height} J</div>}
    </>} note="假設無摩擦，繩與滑輪不計重量。先平衡貨重，再以極慢的等速拉繩。承重段數越多，拉繩距離越長。">
    <Choices name="承重段數" items={routes.map(v=>v+' 段')} value={s.k} onChange={k=>update({k})}/>
    <Slide name="拉力" min={10} max={200} step={10} value={s.force} unit=" N" onChange={force=>update({force})}/>
    <Slide name="拉繩長度" min={1} max={16} value={s.rope} unit=" m" onChange={rope=>update({rope})}/>
    <Readings rows={[[ '總支持力',n*s.force+' N'],['預計作功',s.force*s.rope+' J']]}/>
    <Btn kind="main" onClick={lift} disabled={s.auto}>起吊</Btn>
  </Lab>
}
