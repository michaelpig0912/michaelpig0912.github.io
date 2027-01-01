import {Lab,Pic,Txt,Wire,Plate,Row,Btn,Confirm,Readings,useGame,usePlay,useTick,range,sum,put,dark,light,teal,blue,gold} from './kit'
const names=['鋪面','草地','滯洪池','樹蔭']
const colors=['#bab9b4','#91c466','#57bfc9','#659b62']
const price=[0,1,3,2],storage=[0,4,12,2]
export function retention(land:number[],rain:number){
  const costs=sum(land.map(x=>price[x])),soak=sum(land.map(x=>storage[x]))
  const tree=land.filter(t=>t===3).length,pond=land.filter(t=>t===2).length
  return {costs,soak,overflow:Math.max(0,rain-soak),shade:tree*12.5,emissions:30-tree*5+pond}
}
export function storm(a:string,seed:number){
  return {budget:a==='a'?9:a==='b'?12:14,rain:(a==='a'?32:a==='b'?34:40)+(seed-1)%3}
}
export default function School(){
  const {a,seed,win,say}=useGame(),{rain,budget}=storm(a,seed)
  const [s,set]=usePlay({land:range(8).map(()=>0),tool:1,auto:false,t:0})
  const {costs,soak,overflow,shade,emissions}=retention(s.land,rain)
  const spill=Math.max(0,Math.round(rain*s.t/12)-soak)
  const goal=a==='a'?'溢流不超過 2 m³':a==='b'?'溢流 ≤ 2 m³，樹蔭至少 25%':'溢流 ≤ 2 m³，每日排放 ≤ 22 kg'
  useTick(s.auto,92,()=>{
    set({...s,t:s.t+1,auto:s.t<11})
    if(s.t!==11)return
    if(overflow>2)return say('這場雨溢流 '+overflow+' m³。試試用滯洪池或草地接住更多雨水。','miss')
    if(a==='b'&&shade<25)return say('溢流量達標了。把兩塊地留給樹，還要能接住這場雨。','miss')
    if(a==='c'&&emissions>22)return say('水留住了，但模擬排放仍太高。樹蔭能減少冷房用電，滯洪池也需要抽水用電。','miss')
    win('這場雨溢流 '+overflow+' m³，樹蔭 '+shade+'%，模擬用電排放 '+emissions+' kg。減少積水和降低排放要分開評估。')
  })
  return <Lab aim={'配置八格校地，'+goal+'。'} stage={<>
    <Pic label="校園用地與降雨動畫" h={184} bg="#96cfd6">
      <Plate x={22} y={61} w={232} h={89} c="#f7c980"/>
      {range(6).map(i=><rect key={i} x={31+i*37} y={75} width={27} height={51} fill={blue} stroke={dark} strokeWidth={2}/>)}
      <Plate x={107} y={39} w={62} h={111} c="#f5e7cc"/>
      <rect x={122} y={101} width={32} height={49} fill={dark}/>
      <circle cx={138} cy={67} r={18} fill={light} stroke={dark} strokeWidth={3}/>
      <path d="M136 54V68L148 75" fill="none" stroke={dark} strokeWidth={3}/>
      <rect y={152} width={500} height={32} fill="#758878"/>
      {s.land.map((u,i)=>u===3?<g key={i}>
        <Wire x={27+31*i} y={112} u={27+31*i} v={155} c="#703d44" n={7}/>
        <circle cx={27+31*i} cy={107} r={23} fill="#87c85e" stroke="#316e59" strokeWidth={4}/></g>:null)}
      {s.auto&&range(46).map(i=><Wire key={i} x={i*91%265} y={(i*8+17*s.t)%147} u={i*91%265-5} v={(i*8+17*s.t)%147+12} c={light} n={2}/>)}
      {spill>0&&<rect y={167-spill*2} width={500} height={17+spill*2} fill="#188bc1b5"/>}
      <Plate x={274} y={15} w={211} h={129} c={dark}/>
      <Txt x={380} y={49} c={gold}>雨量 {rain} m³</Txt><Txt x={380} y={85} c={light}>可蓄滲 {soak} m³</Txt>
      <Txt x={380} y={121} c={light}>溢流 {s.t?spill:'—'} m³</Txt>
    </Pic>
    <div className="land">{s.land.map((v,i)=><button key={i} aria-label={'校地 '+(i+1)} disabled={s.auto} style={{background:colors[v],color:dark}}
      onClick={()=>set({...s,land:put(s.land,i,s.tool),t:0})}><span>{i+1}</span>{names[v]}</button>)}</div>
    </>} note="虛構校園，數值為教學假設。草地、池、樹每格分別蓄滲 4、12、2 m³。每日用電排放從 30 kg 起，每格樹減 5、每池加 1。">
    <p><b>先選材料，再點校地</b>　預算 {costs} / {budget}</p>
    <div className="split">{names.map((k,i)=><Btn key={i} active={s.tool===i} onClick={()=>set({...s,tool:i})}>{k} · {price[i]} 點</Btn>)}</div>
    <Readings rows={[[ '樹蔭',shade+'%'],['用電排放',emissions+' kg/日']]}/>
    <Row><Btn onClick={()=>set({...s,land:range(8).map(()=>0),auto:false,t:0})}>清空</Btn>
      <Confirm disabled={s.auto} onClick={()=>{
        if(costs>budget)return say('超出 '+(costs-budget)+' 點，先調整預算。','miss')
        set({...s,t:0,auto:true})
      }}>模擬降雨</Confirm></Row>
    {costs>budget&&<p style={{color:teal}}>改用鋪面可清除這一格的設施。</p>}
  </Lab>
}
