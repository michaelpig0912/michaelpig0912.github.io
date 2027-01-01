import {Lab,Pic,Txt,Wire,Plate,Trace,Row,Btn,Choices,Confirm,useGame,usePlay,useTick,range,round,dark,light,gold,red,teal,blue} from './kit'
const wraps=['薄紙','厚布','保冷套'],lightings=['日照','背陰']
export function melt(pack:number,shade:number,time:number,weather:number){
  const heat=(shade?2.4:4.5)*[1,.72,.45][pack]*time*weather
  return {temp:round(Math.min(0,heat-6),1),loss:Math.min(100,Math.round(Math.max(0,heat-6)*2.5))}
}
export default function Ice(){
  const {a,seed,say,win}=useGame(),weather=[1,1.1,1.2][(seed-1)%3],base=a==='b'?1:0,shade=a==='c'?1:0
  const [s,set]=usePlay({coat:base,shade,t:0,auto:false})
  useTick(s.auto,130,()=>set({...s,t:s.t+1,auto:s.t<11}))
  const pair=[[base,shade],[s.coat,s.shade]]
  const values=pair.map(([c,h])=>melt(c,h,s.t,weather))
  const goal=a==='c'?25:a==='a'?60:50
  function check(){
    if(s.t<12)return say('先把兩支冰棒一起送完這條路線。','miss')
    if(Number(base!==s.coat)+Number(shade!==s.shade)!==1)return say('要知道是哪個條件有用，兩支冰棒只能有一項不同。','miss')
    if(a==='b'&&base!==s.coat)return say('測日照時，兩支要先穿上相同包材。','miss')
    if(a==='a'&&shade!==s.shade)return say('測包材時，讓兩支曬到一樣多的陽光。','miss')
    if(values[1].loss>goal)return say('乙融掉 '+values[1].loss+'%，還沒達標。換個能減慢吸熱的條件。','miss')
    win('同一條路上，乙少融了 '+(values[0].loss-values[1].loss)+' 個百分點。冰在熔化時可以持續吸熱而不升溫。')
  }
  return <Lab aim={(a==='b'?'只改日照':a==='a'?'只改包材':'都走背陰路線')+'，讓乙的融化量不超過 '+goal+'%。'}
    stage={<Pic label={'甲融化 '+values[0].loss+'%，乙融化 '+values[1].loss+'%'} bg="#ffe5be" h={306}>
      <rect y={170} width={500} height={136} fill="#fcf5de"/>
      {pair.map(([pack,shadow],i)=>{
        const x=126+i*248,loss=values[i].loss,h=85*(1-loss/100)
        return <g key={i}>
          <circle cx={x-70} cy={40} r={21} fill={gold}/>
          {range(8).map(j=><path key={j} d="M0 -25V-32" transform={'translate('+(x-70)+' 40) rotate('+45*j+')'} stroke="#e98333" strokeWidth={4}/>)}
          {shadow===1&&<path d={'M'+(x-120)+' 18h221l-26 26h-195Z'} fill="#366689" stroke={dark} strokeWidth={3}/>}
          <rect x={x-7} y={79} width={14} height={70} rx={6} fill="#d59450" stroke={dark} strokeWidth={3}/>
          {h>0&&<rect x={x-29} y={118-h} width={58} height={h} rx={Math.min(14,h/3)} fill={i?'#62cabb':'#f37559'} stroke={dark} strokeWidth={3}/>}
          <ellipse cx={x} cy={151} rx={13+loss*.6} ry={loss/11} fill={i?teal:red}/>
          <Plate x={x-37} y={89} w={74} h={35} c={[light,'#f8b6ba','#9cd0e8'][pack]}/>
          <Txt x={x} y={114}>{wraps[pack]}</Txt>
          <Txt x={x+76} y={78} c={dark} s={19}>{values[i].temp}°C</Txt>
          <Txt x={x} y={191}>{i?'乙':'甲'}　融化 {loss}%</Txt>
        </g>
      })}
      <Wire x={250} y={15} u={250} v={196} c="#775c6366" dash="6 6"/>
      <Wire x={54} y={273} u={460} v={273}/><Wire x={54} y={207} u={54} v={273}/>
      <Txt x={28} y={219} s={15}>100</Txt><Txt x={25} y={278} s={16}>0%</Txt>
      <Wire x={54} y={273-goal*.64} u={459} v={273-goal*.64} c={blue} dash="7 7" n={2}/>
      {pair.map(([p,h],i)=><Trace key={i} c={i?teal:red} xs={range(s.t+1).map(j=>54+j*33)} ys={range(s.t+1).map(j=>273-.64*melt(p,h,j,weather).loss)}/>)}
      <Txt x={250} y={298} s={17}>路程 {s.t} / 12　紅線為甲，綠線為乙</Txt>
    </Pic>}
    note="簡化的冰水模型。兩支起始溫度都是 −6°C，吸熱到 0°C 後才開始融化。虛線是目標上限。">
    <p><b>甲固定</b>　{wraps[base]} · {lightings[shade]}</p>
    <p>乙的包材</p><Choices name="包材" items={wraps} value={s.coat} onChange={coat=>set({...s,coat,t:0,auto:false})}/>
    <p>乙的路線</p><Choices name="日照" items={lightings} value={s.shade} disabled={a==='c'?[0]:[]} onChange={shade=>set({...s,shade,t:0,auto:false})}/>
    <Row><Btn kind="amber" disabled={s.auto} onClick={()=>set({...s,t:0,auto:true})}>{s.auto?'運送中':'一起發車'}</Btn>
      <Confirm onClick={check} disabled={s.auto}>驗收</Confirm></Row>
  </Lab>
}
