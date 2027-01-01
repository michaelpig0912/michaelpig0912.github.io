import {Lab,Pic,Txt,Wire,Arrow,Plate,Btn,Slide,Confirm,Readings,useGame,usePlay,round,dark,teal,red,light,gold} from './kit'
export function conversion(seed:number,gas:boolean,input:number){
  const demand=seed%2?1:2,efficiency=gas?.5:.25
  const electric=input*efficiency
  return {demand,efficiency,electric,product:round(electric*.8,2),loss1:input-electric,loss2:round(electric*.2,2)}
}
export default function Energy(){
  const {seed,a,say,win}=useGame()
  const [s,set]=usePlay({gas:false,input:1,h1:0,h2:0,log:-1})
  const {demand,efficiency,electric,product,loss1,loss2}=conversion(seed,s.gas,s.input)
  function check(){
    if(electric!==demand)return say('發電量＝投入量 × 效率。請把發電量調到 '+demand+' kWh。','miss')
    if(s.h1!==loss1)return say('發電站散失的能量＝投入減去電力輸出。','miss')
    if(a!=='a'&&Math.abs(s.h2-loss2)>.01)return say('電器要再算一次。輸入的電能減掉有用輸出，就是電器散熱。','miss')
    if(a==='c'&&!s.gas){
      set({gas:true,log:round(loss1+loss2,2),input:1,h1:0,h2:0})
      return say('留下第一筆，換成燃氣發電，仍供應同樣的電量。','ok')
    }
    win((a==='c'?'在這組假設下，兩次總損耗分別為 '+s.log+' 和 '+round(loss1+loss2,2)+' kWh。':'能量收支相符！')+'輸入等於有用輸出加上其他形式的能量。')
  }
  return <Lab aim={'滿足 '+demand+' kWh 電力需求，補齊'+(a==='a'?'發電站':'兩段')+'的散熱。'} stage={<Pic label="能量流向，單位 kWh" bg="#efe7cf" h={266}>
    <Txt x={250} y={30}>輸入與輸出（kWh）</Txt>
    {[s.gas?'燃氣':'生質能','電力','有用輸出'].slice(0,a==='a'?2:3).map((label,i)=><g key={i}>
      <Plate x={12+i*175} y={61} w={124} h={73} c={i===1?teal:dark}/>
      <Txt x={74+i*175} y={88} c={light}>{label}</Txt>
      <Txt x={74+i*175} y={118} c={gold} s={23}>{[s.input,electric,product][i]}</Txt>
      {i>0&&<>
        <Arrow x={-34+i*175} y={99} u={6+i*175} v={99} c={teal} n={6}/>
        <Txt x={-14+i*175} y={57} s={17}>{i===1?efficiency*100:80}%</Txt>
        <Wire x={-14+i*175} y={101} u={-14+i*175} v={163} c={red}/>
        <Arrow x={-14+i*175} y={159} u={-14+i*175} v={185} c={red}/>
        <Plate x={-85+i*175} y={191} w={142} h={45} c="#f2aa7a"/>
        <Txt x={-14+i*175} y={221}>散熱 {i===1?s.h1:s.h2}</Txt>
      </>}
    </g>)}
  </Pic>} note="示意能量模型。發電效率與電器效率是假設值，損耗簡化成散熱。1 度電為 1 kWh。">
    <Readings rows={[[ '電力需求',demand+' 度'],['發電效率',efficiency*100+'%']]}/>
    {s.log>=0&&<p className="guide">生質能方案總散熱 {s.log} kWh</p>}
    <Slide name="能源投入" min={1} max={10} unit=" kWh" value={s.input} onChange={input=>set({...s,input})}/>
    <Slide name="發電散熱" max={8} step={.25} unit=" kWh" value={s.h1} onChange={h1=>set({...s,h1})}/>
    {a!=='a'&&<Slide name="電器散熱" max={2} step={.1} unit=" kWh" value={s.h2} onChange={h2=>set({...s,h2})}/>}
    <Confirm onClick={check}>{a==='c'&&!s.gas?'記錄並換能源':'核對能量'}</Confirm>
    {s.gas&&<Btn kind="plain" onClick={()=>set({...s,gas:false,log:-1})}>從生質能重算</Btn>}
  </Lab>
}
