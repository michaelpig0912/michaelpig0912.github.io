import {Lab,Pic,Txt,Wire,Row,Btn,Slide,Choices,Confirm,Readings,useGame,usePlay,dark,light,red,teal,gold,blue} from './kit'
const plants=['早花','中花','晚花','特晚花']
const delays=[0,3,6,9]
export function calendar(seed:number){
  const anomaly=seed%2?3:4
  const gaps=[0,1,2,4,5,6,7,8]
  gaps[anomaly]=-2
  return gaps.map((gap,i)=>{
    const bird=20+(seed+2*i)%3
    const insects=bird-gap
    return {year:2018+i,bloom:insects-5,insects,bird,gap}
  })
}
export default function Birds(){
  const {seed,a,say,win}=useGame(),data=calendar(seed)
  const [s,set]=usePlay({i:a==='a'?5+seed%3:0,mark:0,trend:-1,plots:[] as number[]})
  const row=data[s.i]
  const ok=data.map(d=>s.plots.some(n=>Math.abs(d.gap-delays[n])<=2))
  const matched=ok.filter(Boolean).length
  const x=(d:number)=>64+d*11
  function record(){
    if(a==='a'){
      if(s.mark!==row.gap)return say('到達日減去昆蟲高峰日，別拿花期相減。','miss')
      return win('鳥群晚了 '+row.gap+' 天，抵達時已錯過主要的昆蟲高峰。')
    }
    if(a==='b'){
      if(row.gap!==-2)return say('圈選鳥群比蟲峰早到的那一年。','miss')
      if(s.trend!==1)return say('最早三年的中位數是 1 天，最近三年的中位數是 7 天。比一比落差。','miss')
      return win('你保留了異常年的紀錄，也看出整體到達落差變大。單一年份不能代表整段趨勢。')
    }
    if(matched!==8)return say('還有 '+(8-matched)+' 年沒接上食物。留一格照顧早到的年份，另一格補晚到的。','miss')
    win('在這八年紀錄裡，兩種花期都派上了用場。用錯開的供食期，降低單一高峰錯過鳥群的機會。')
  }
  return <Lab aim={a==='a'?'看選取年的紀錄，算出候鳥比蟲量高峰晚幾天。':a==='b'?'選出唯一早到的年份，再比較前、後各三年的典型落差。':'只能種兩塊地，讓八年裡的鳥到達時都還有食物。'}
    stage={<Pic label="2018 到 2025 年四月的開花、蟲峰與鳥抵達日" h={328} bg="#f9efd9" onPointerDown={e=>{
      const b=e.currentTarget.getBoundingClientRect(),i=Math.floor(((e.clientY-b.top)*328/b.height-47)/32)
      if(i>=0&&i<8&&a!=='a')set({...s,i})
    }}>
      <rect width={500} height={39} fill={dark}/>
      <Txt x={250} y={26} c={light} s={17}>四月　粉花期　藍蟲峰　金色菱形為鳥群抵達</Txt>
      {[5,10,15,20,25,30,35].map(d=><g key={d}><Wire x={x(d)} y={43} u={x(d)} v={302} c="#d2c7bd" n={1.5}/><Txt x={x(d)} y={323} s={16}>{d===35?'5/5':d}</Txt></g>)}
      {data.map((d,i)=>{
        const y=62+i*32,X=x(d.bird)
        return <g key={i}>
          {s.i===i&&<rect x={3} y={y-15} width={494} height={30} rx={6} stroke={teal} strokeWidth={2} fill="#9de3be75"/>}
          <Txt x={41} y={y+6} s={17}>{d.year}</Txt>
          <Wire x={x(d.bloom)} y={y} u={X} v={y} c="#797283" n={2}/>
          {s.plots.map(n=><rect key={n} x={x(d.insects+delays[n]-2)} y={y-11} width={44} height={22} fill="#20935960"/>)}
          <circle cx={x(d.bloom)} cy={y} r={7} fill="#db678a"/>
          <rect x={x(d.insects)-7} y={y-7} width={14} height={14} fill={blue}/>
          <path d={'M'+X+' '+(y-10)+'l9 10l-9 10l-9 -10Z'} fill={gold} stroke={dark} strokeWidth={2}/>
          {a==='c'&&<Txt x={480} y={y+6} s={16} c={ok[i]?teal:red}>{ok[i]?'有':'缺'}</Txt>}
        </g>
      })}
    </Pic>} note={a==='c'?'教學模型。每種花支持的蟲量高峰在原峰值之後 0、3、6 或 9 天，前後 2 天算有食物。':'虛構觀測資料，每列為一個年份。花期、昆蟲高峰和鳥群抵達記錄在同一個月份。'}>
    {a!=='a'&&<Slide name="觀測年" max={7} display={row.year+' 年'} value={s.i} onChange={i=>set({...s,i})}/>}
    <p><b>{row.year} 年 4 月</b>　開花 {row.bloom} 日，蟲峰 {row.insects} 日，鳥到 {row.bird} 日</p>
    {a==='a'?<Slide name="晚到天數" max={12} value={s.mark} unit=" 天" onChange={mark=>set({...s,mark})}/>:
      a==='b'?<>
        <p>先各找出前三年和後三年落差的中位數，近期的落差…</p>
        <Choices items={['變小','變大','不變']} value={s.trend} onChange={trend=>set({...s,trend})}/>
      </>:<>
        <div className="split">{plants.map((k,i)=><Btn key={k} active={s.plots.includes(i)}
          onClick={()=>{
            if(s.plots.includes(i))set({...s,plots:s.plots.filter(x=>x!==i)})
            else if(s.plots.length<2)set({...s,plots:[...s.plots,i]})
            else say('只有兩塊地。再按一次已選的花種，就能騰出空位。')
          }}>{k} ＋{delays[i]} 天</Btn>)}</div>
        <Readings rows={[[ '食物接上',matched+' / 8 年'],['使用土地',s.plots.length+' / 2']]}/>
      </>}
    <Row><Confirm onClick={record}>{a==='c'?'送出配置':'記下發現'}</Confirm></Row>
  </Lab>
}
