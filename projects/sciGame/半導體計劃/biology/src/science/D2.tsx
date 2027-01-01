import {Lab,Pic,Txt,Plate,Grid,Row,Btn,Choices,Confirm,useGame,usePlay,useTick,range,put,abc,dark,blue,gold,red} from './kit'
const options=['水分','氧氣','鹽分']
function corrosion(v:boolean[],days:number){return v[0]&&v[1]?Math.min(92,days*(v[2]?10:4)):0}
export default function Rust(){
  const {a,seed,win,say}=useGame(),factor='abc'.indexOf(a)
  const initial=seed%2?[false,true,false]:[true,false,false]
  const [s,set]=usePlay({sets:[initial,[...initial]],day:0,auto:false,choice:-1})
  const results=s.sets.map(v=>corrosion(v,s.day))
  const test=(i:number,k:number)=>set({...s,day:0,choice:-1,auto:false,sets:put(s.sets,i,put(s.sets[i],k,!s.sets[i][k]))})
  useTick(s.auto,135,()=>set({...s,day:s.day+1,auto:s.day<7}))
  function check(){
    const changed=options.filter((_,i)=>s.sets[0][i]!==s.sets[1][i])
    if(changed.length!==1||changed[0]!==options[factor])return say('兩片只改變「'+options[factor]+'」，其他開關要一樣。','miss')
    if(results[0]===results[1])return say('都沒有鏽斑。檢查固定條件，鐵生鏽需要水分與氧氣。','miss')
    if(s.choice!==Number(results[1]>results[0]))return say('這次要記錄看得到的鏽斑。比較第八天的覆蓋率。','miss')
    win('只改變'+options[factor]+'，就觀察到鏽斑面積不同。這組對照支持'+(factor===2?'有鹽時鏽蝕更快。':'水和氧氣都會影響鐵的鏽蝕。'))
  }
  return <Lab aim={'研究「'+options[factor]+'」的影響。只改變它，讓兩片的鏽斑量不同。'} stage={<Pic label={'兩片試片第 '+s.day+' 天的鏽斑覆蓋率'}>
    <Grid/>
    {s.sets.map((v,i)=>{
      const x=126+i*248,n=results[i]
      return <g key={i}>
        <Txt x={x} y={30}>{abc[i]} · {a==='c'?'碳鋼片':'鐵片'}</Txt>
        <Plate x={x-96} y={43} w={192} h={146} c="#92a9b5"/>
        <path d={'M'+(x-88)+' 53h65l-42 127h-23Z'} fill="#bcd7df"/>
        {range(n).map(j=><circle key={j} cx={x-82+(j*67+11*seed)%164} cy={56+(j*47+seed*17)%118} r={5+j%7} fill={j%3?'#a6462c':'#cd783e'} stroke="#893c34"/>)}
        <Txt x={x} y={222} c={n>0?red:dark} s={23}>鏽斑 {n}%</Txt>
        <Txt x={x} y={255} c={blue} s={18}>{options.map((k,j)=>(v[j]?'有':'無')+k[0]).join(' · ')}</Txt>
        <circle cx={x+77} cy={58} r={6} fill={gold} stroke={dark} strokeWidth={2}/>
      </g>
    })}
  </Pic>} note={'第 '+s.day+' / 8 天。顏色示意，覆蓋率為教學模型。材料、面積與溫度相同。'}>
    {s.sets.map((v,i)=><Row key={i}><strong>{abc[i]}</strong>{options.map((k,j)=><Btn key={k} active={v[j]} aria-label={abc[i]+k} onClick={()=>test(i,j)}>{v[j]?'有':'無'}{k[0]}</Btn>)}</Row>)}
    <Btn kind="amber" disabled={s.auto} onClick={()=>set({...s,day:0,auto:true,choice:-1})}>{s.auto?'觀察中':'經過八天'}</Btn>
    <Choices items={['甲鏽斑多','乙鏽斑多','一樣多']} value={s.choice} onChange={choice=>set({...s,choice})}/>
    <Confirm disabled={s.day!==8} onClick={check}>提交觀察</Confirm>
  </Lab>
}
