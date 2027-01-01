import {Lab,Pic,Txt,Wire,Plate,Crate,Row,Btn,Choices,Confirm,Nudge,useGame,usePlay,shuffle,range,light,dark,teal,red,blue,gold} from './kit'

const bins=['紙類','金屬','塑膠','複合專線']
const pack=['乾淨紙盒','鋁罐','單一塑膠瓶','紙鋁貼合包','紙套＋可拆瓶']
const notes=['可回收紙材','全鋁','單一 PET 材料','紙層、金屬層無法拆開','紙套和塑膠瓶可分開']
const orders=[['薄盒',3,1,70],['硬箱',8,6,240],['木箱',14,12,660]] as const
function Sort(){
  const {a,win,seed,say}=useGame()
  const initial=shuffle(a==='a'?[0,1,2]:[3,4,1],seed*3001)
  const [s,set]=usePlay({todo:initial,done:[] as number[]})
  const item=s.todo[0]
  function send(i:number){
    if(!s.todo.length)return
    if(item===4)return say('這兩種材料可以拆開，先拆下紙套。','miss')
    if(item!==i)return say('分流錯誤。看清材料說明，無法拆開的複合層另有一條線。','miss')
    set({todo:s.todo.slice(1),done:[...s.done,i]})
    if(s.todo.length===1)win('這一批全部到站。能分開的材料分別回收，無法拆開的另行處理。')
    else say('分對了，下一件！','ok')
  }
  return <Lab aim={'把這批包裝送到對的分流線。'+(a==='b'?'能拆開的要先拆。':'')} stage={<Pic label={'待處理 '+(pack[item]||'零件全數分流完成')} bg="#d2e4cf">
    <Plate x={13} y={15} w={474} h={36} c={dark}/>
    <Txt x={250} y={41} c={light}>{pack[item]||'分流完成'}　{notes[item]}</Txt>
    <Plate x={22} y={142} w={456} h={19} c="#8996aa"/>
    {range(18).map(i=><circle key={i} cx={39+i*25} cy={152} r={6} fill={dark}/>)}
    {s.todo.slice(0,3).map((k,i)=><g key={i} transform={'translate('+(248+i*90)+' 131) scale('+(i?.72:1)+')'}>
      {k===0?<Crate x={-30} y={-54} d={58}/>:k===1?<>
        <rect x={-22} y={-58} width={44} height={64} rx={9} fill="#9daebe" stroke={dark} strokeWidth={3}/>
        <rect x={-21} y={-47} width={42} height={39} fill={red}/><Txt x={0} y={-21} c={light}>Al</Txt></>:
      k===3?<><Plate x={-23} y={-62} w={46} h={65} c={gold}/><Txt x={0} y={-24}>紙鋁</Txt></>:
      <><path d="M-10 -65H10V-48L22 -32V3H-22V-32L-10 -48Z" fill="#8fd3de" stroke={dark} strokeWidth={3}/>
        <Plate x={-14} y={-69} w={28} h={9} c={blue}/>{k===4&&<Plate x={-28} y={-33} w={56} h={27} c={gold}/>}</>}
    </g>)}
    <path d="M232 58H266L249 72Z" fill={red}/>
    {bins.map((name,i)=><g key={i}>
      <Plate x={12+i*123} y={190} w={107} h={67} c={[teal,blue,'#7651a4','#a7444a'][i]}/>
      <Wire x={16+123*i} y={187} u={114+123*i} v={187} n={8}/>
      <Txt x={65+i*123} y={220} c={light} s={18}>{name}</Txt>
      <Txt x={65+i*123} y={247} c={light}>{s.done.filter(n=>n===i).length} 件</Txt>
    </g>)}
  </Pic>} note="本關使用虛構回收場的規則。單一材質進各自的回收線，無法分離的貼合材料進複合專線。">
    <p><b>目前的包裝</b>　{pack[item]||'已清空'}</p><p>{notes[item]}</p>
    {a==='b'&&<Btn kind="amber" disabled={item!==4} onClick={()=>set({...s,todo:[0,2,...s.todo.slice(1)]})}>拆下紙套</Btn>}
    <div className="split">{bins.map((k,i)=><Btn key={i} disabled={item===undefined} onClick={()=>send(i)}>{k}</Btn>)}</div>
  </Lab>
}
function Freight(){
  const {seed,win,say}=useGame()
  const [s,set]=usePlay({box:0,count:1})
  const trips=7+(seed-1)%5,load=5+(seed-1)%3
  const [,limit,uses,grams]=orders[s.box]
  const need=Math.ceil(trips/uses),cost=grams*s.count
  return <Lab aim={'每趟 '+load+' kg，要送 '+trips+' 趟，包材總重不超過 500 g。'} stage={<>
    <Pic label="重複出貨清單" h={198} bg="#f6e8c0">
      {range(trips).map(i=>{
        const x=24+(i%6)*79,y=12+Math.floor(i/6)*89
        return <g key={i}><Crate x={x} y={y} d={53} c={i<uses*s.count&&load<=limit?'#66c59b':'#d4c9bc'}/>
          <Txt x={x+26} y={y+76}>第{i+1}趟</Txt></g>
      })}
    </Pic><table><thead><tr><th>包裝</th><th>承重</th><th>可用</th><th>用料</th></tr></thead><tbody>{orders.map(([label,l,u,g],i)=>
      <tr key={label} className={i===s.box?'picked':''}><td>{label}</td><td>{l} kg</td><td>{u} 次</td><td>{g} g</td></tr>)}</tbody></table>
  </>} note="每趟送完空箱都會回來。綠色表示承重與可用次數都足夠。只計算這份工單的包材用量。">
    <Choices items={orders.map(o=>o[0])} value={s.box} onChange={box=>set({...s,box})}/>
    <Nudge name="件數" min={1} max={trips} value={s.count} onChange={count=>set({...s,count})}/>
    <Row><p>能跑 {s.count*uses} 趟　共用料 {cost} g</p></Row>
    <Confirm onClick={()=>{
      if(limit<load)return say('承重不足，單件包裝要裝得下整趟貨。','miss')
      if(need>s.count)return say('次數不夠，超過可用次數就得換新箱。','miss')
      if(cost>500)return say('承重足夠，但總用料過多。比較可用次數與單件重量。','miss')
      win('用 '+s.count+' 個硬箱完成 '+trips+' 趟。多次使用可以攤低每趟需要的材料。')
    }}>確認出貨</Confirm>
  </Lab>
}
export default function Recycle(){return useGame().a==='c'?<Freight/>:<Sort/>}
