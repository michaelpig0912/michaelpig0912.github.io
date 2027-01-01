import {Lab,Pic,Txt,Wire,Grid,Row,Btn,Choices,Confirm,Readings,useGame,usePlay,range,round,sum,put,dark,light,gold,teal,blue,red} from './kit'
const slots=['18 時','19 時','20 時','21 時']
export function demand(seed:number,a:string,mode:number){
  const unit=seed%2?250:300
  const power=a==='c'?[100,unit*(mode?1:2)]:a==='b'?[100,600,800]:[100,600]
  const hours=a==='c'?[4,mode?2:1]:a==='b'?[4,2,1]:[4,1]
  return {power,hours,cap:a==='c'?150+unit:900,budget:sum(power.map((w,i)=>w*hours[i]))/1000}
}
export default function Load(){
  const {a,seed,say,win}=useGame()
  const [s,set]=usePlay({mode:0,masks:[0,0,0]})
  const {power,hours,cap,budget}=demand(seed,a,s.mode)
  const appliances=a==='c'?['照明','加熱器']:['照明','風扇','幫浦']
  const on=(i:number,t:number)=>Boolean(s.masks[i]&(1<<t))
  const totals=range(4).map(t=>sum(power.map((w,i)=>on(i,t)?w:0)))
  const peak=Math.max(...totals),energy=sum(totals)/1000
  function submit(){
    const missing=power.findIndex((_,i)=>range(4).filter(t=>on(i,t)).length!==hours[i])
    if(missing!==-1)return say(appliances[missing]+'需要剛好開 '+hours[missing]+' 格，一格一小時。','miss')
    if(peak>cap)return say(a==='c'?'用電量一樣，也可能功率超標。切到低功率，延長時間。':'紅色時段負載太高。把幫浦安排在風扇沒有開的時候。','miss')
    win('排班成功！最高負載 '+peak+' W。四小時共 '+round(energy,2)+' kWh，等於 '+round(energy,2)+' 度電。')
  }
  return <Lab aim={'點格子安排電器，照明全程開啟，每小時不超過 '+cap+' W。'} stage={<>
    <Pic label={'四個時段的功率 '+totals.join('、')+' W'} h={239}>
      <Grid/>
      {totals.map((w,i)=>{
        const x=95+i*110,h=w*.1
        return <g key={i}>
          <rect x={x-33} y={190-h} height={h} width={66} rx={5} fill={w>cap?red:teal} stroke={dark} strokeWidth={2}/>
          <Txt x={x} y={180-h} s={17}>{w} W</Txt>
          <Txt x={x} y={220}>{slots[i]}</Txt>
        </g>
      })}
      <Wire x={40} y={191} u={476} v={191}/>
      <Wire x={15} y={190-cap*.1} u={484} v={190-cap*.1} dash="6 4" c={red} n={2}/>
      <rect x={12} y={9} width={160} height={28} rx={4} fill={blue}/><Txt x={92} y={30} s={16} c={light}>上限 {cap} W</Txt>
    </Pic>
    <table className="schedule"><thead><tr><th>開關</th>{slots.map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>
      {power.map((_,i)=><tr key={i}><td>{appliances[i]}</td>{slots.map((label,t)=>
        <td key={t}><button aria-label={appliances[i]+label} aria-pressed={on(i,t)} onClick={()=>set({...s,masks:put(s.masks,i,s.masks[i]^(1<<t))})}
          style={{background:on(i,t)?gold:'#ede7d9',color:dark}}>{on(i,t)?'開':'關'}</button></td>)}</tr>)}
    </tbody></table></>} note="虛構小鎮。每格一小時，額定功率固定。1 度電＝1 kWh＝1000 Wh。">
    {a==='c'&&<Choices name="加熱器模式" items={['高功率','低功率']} value={s.mode} onChange={mode=>set({...s,mode})}/>}
    <table><thead><tr><th>工單</th><th>功率</th><th>需開啟</th></tr></thead><tbody>{power.map((w,i)=><tr key={i}>
      <td>{appliances[i]}</td><td>{w} W</td><td>{hours[i]} 小時</td></tr>)}</tbody></table>
    <Readings rows={[[ '峰值',peak+' W'],['累積',energy.toFixed(2)+' 度']]}/>
    <p>本次需求 {budget.toFixed(2)} 度電。{a==='c'?'試著讓加熱器用兩種模式完成同樣的工作。':''}</p>
    <Row><Btn onClick={()=>set({...s,masks:[0,0,0]})}>清空</Btn><Confirm onClick={submit}>確認供電</Confirm></Row>
  </Lab>
}
