import {Lab,Pic,Txt,Wire,Plate,Arrow,Hills,Row,Btn,Slide,Readings,useGame,usePlay,useTick,range,light,dark,teal,red,aqua,gold} from './kit'

export function timetables(seed:number,a:string){
  const left=seed%2?40:20,right=60-left
  const extra=a==='c'?10:0
  return a==='a'?[30,30]:[left,right+extra]
}
export default function Trains(){
  const {a,seed,say,win}=useGame(),[L,R]=timetables(seed,a),absolute=a==='a'
  const blank={left:L,sent:0,returned:0,t:0,turn:0,auto:false,history:[] as number[]}
  const [s,set]=usePlay({...blank,u:absolute?4:10,v:absolute?2:10})
  const compute=(x:number,n:number)=>Math.min(x,absolute?n:Math.round(x*n/100))
  const right=L+R-s.left
  const send=compute(s.left,s.u),back=compute(right,s.v)
  const active=s.t>0||s.auto
  useTick(s.auto,80,()=>{
    if(s.t<9)return set({...s,t:s.t+1})
    const left=s.left-send+back,end=s.turn===2
    set({...s,t:0,turn:s.turn+1,left,auto:!end,sent:send,returned:back,history:[...s.history,left]})
    if(end){
      const stable=send>0&&send===back&&left===L&&s.history.every(n=>n===L)
      if(stable)win('兩邊每回合各有 '+send+' 人抵達。就算站內人數不變，雙向移動也沒有停止。')
      else say(send===0&&back===0?'停開不算動態平衡，兩邊都要有人上車。':'比較出站人數。讓兩邊每回合的人數相同，換班表再試。','miss')
    }
  })
  return <Lab aim={'保持甲 '+L+' 人、乙 '+R+' 人。連續三回合兩邊都要有人搭車。'} stage={<Pic label="兩站班表、雙向列車與每回合的站內人數" h={310}>
    <Hills/>
    {[s.left,right].map((n,i)=><g key={i}>
      <Plate x={21+i*333} y={21} w={125} h={68} c={i?red:teal}/>
      <Txt x={83+i*333} y={49} c={light}>{i?'乙站':'甲站'}</Txt>
      <Txt x={83+i*333} y={78} c={light} s={23}>{n} 人</Txt>
    </g>)}
    <Arrow x={159} y={28} u={342} v={28} c={teal}/>
    <Arrow x={342} y={83} u={159} v={83} c={red}/>
    <Txt x={250} y={62}>{send} 人／{back} 人</Txt>
    {[0,1].map(i=>{
      const y=128+51*i,x=28+(i?1-s.t/10:s.t/10)*364
      return <g key={i}>
        <Wire x={18} y={y+21} u={482} v={y+21} n={6}/>
        {range(22).map(j=><Wire key={j} x={28+j*21} u={28+j*21} y={y+18} v={y+26} n={4}/>)}
        <Plate x={x} y={y-16} w={80} h={30} c={i?red:teal}/>
        {range(4).map(j=><rect key={j} x={x+5+19*j} y={y-10} width={12} height={13} rx={2} fill={i?gold:aqua}/>)}
        {[15,64].map(t=><circle key={t} cx={x+t} cy={y+17} r={6} fill={dark}/>)}
      </g>
    })}
    <rect y={218} width={500} height={92} fill={dark}/>
    {['起點','第 1 回','第 2 回','第 3 回'].map((k,i)=><g key={k}>
      <Txt x={65+123*i} y={248} c={gold} s={17}>{k}</Txt>
      <Txt x={65+123*i} y={283} c={light}>{i>s.turn?'—':(i?s.history[i-1]:L)+' / '+(i?L+R-s.history[i-1]:R)}</Txt>
    </g>)}
  </Pic>} note={(a==='c'?'乙站新來 10 位乘客。':'')+'每回合按出發前的人數同時交換。'+(absolute?'':'按比例換算，四捨五入到整人。')+'這是模擬動態平衡的比喻。'}>
    {(['甲往乙','乙往甲'] as const).map((k,i)=><Slide key={k} name={k} unit={absolute?' 人':'%'} max={absolute?8:50} step={absolute?1:10} disabled={active}
      value={i?s.v:s.u} onChange={n=>set({...s,...blank,[i?'v':'u']:n})}/>)}
    <Readings rows={[[ '甲站出發',send+' 人'],['乙站出發',back+' 人']]}/>
    <Row><Btn kind="main" disabled={active} onClick={()=>set({...s,...blank,auto:true})}>發車三回合</Btn>
      <Btn onClick={()=>set({...s,...blank})}>回起點</Btn></Row>
  </Lab>
}
