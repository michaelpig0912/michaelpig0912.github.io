import {Lab,Pic,Txt,Wire,Grid,Plate,Btn,Choices,Confirm,Row,useGame,usePlay,range,put,abc,dark,light,red,gold,aqua,teal} from './kit'

export function faultInfo(a:string,seed:number){
  const voltage=seed%2?6:12,leg=(seed+(a==='c'?0:1))%2
  const part=a==='c'?2:1
  return {voltage,leg,part,lines:[0,1].map(i=>i!==leg?[voltage/6,voltage,0]:[0,part===1?voltage:0,part===2?voltage:0])}
}
const gauges=['支路電流','燈泡電壓','導線電壓']
const faults=['甲燈泡','甲導線','乙燈泡','乙導線']
export default function Circuit(){
  const {seed,a,say,win}=useGame(),intro=a==='a',test=seed%2?0:1
  const {voltage,leg,part,lines}=faultInfo(a,seed)
  const [s,set]=usePlay({branch:0,meter:-1,badge:-1,seen:range(6).map(()=>false),tested:false})
  function scan(j:number){
    set({...s,meter:j,seen:put(s.seen,s.branch*3+j,true)})
  }
  function repair(){
    if(intro){
      if(s.badge<0)return say('先選一種亮燈狀態。','miss')
      set({...s,tested:true})
      if(s.badge!==test)return say('每個開關只在自己的支路上。看清楚哪個開關已閉合。','miss')
      return win('測試符合預測。並聯的另一條支路斷開，這一條仍能通電。')
    }
    if(s.badge<0)return say('選擇要維修的零件。','miss')
    const b=Math.floor(s.badge/2)
    if(!s.seen[3*b]||!s.seen[3*b+1+s.badge%2])return say('先記下這條支路的電流和你要維修的零件兩端電壓。','miss')
    if(s.badge!==2*leg+part-1)return say('找電流為零的支路。再看哪一段兩端承受全部電源電壓。','miss')
    win('修復'+faults[s.badge]+'！斷路時這條支路沒有電流，斷點兩側仍有 '+voltage+' V 電壓。')
  }
  return <Lab aim={intro?'預測哪一盞燈會亮，再通電驗證。':'用電表找出一處斷路。證據要包含故障支路電流與零件兩端的電壓。'}
    stage={<><Pic label={'並聯電路，電源 '+voltage+' 伏特。'+(intro?abc[test]+' 開關閉合':'甲、乙開關都閉合。')} h={255}>
      <Grid/>
      <Wire x={58} y={50} u={58} v={103}/><Wire x={58} y={125} u={58} v={192}/>
      <Wire x={33} y={103} u={83} v={103} n={5}/><Wire x={44} y={125} u={72} v={125} n={7}/>
      <Txt x={18} y={110} c={red}>＋</Txt><Txt x={19} y={131}>−</Txt><Txt x={96} y={225}>{voltage} V</Txt>
      <Wire x={58} y={50} u={130} v={50}/>
      <Wire x={130} y={50} u={130} v={192}/>
      <Wire x={430} y={50} u={430} v={192}/>
      <Wire x={58} y={192} u={58} v={243}/>
      <path d="M58 243H465V192H430" stroke={dark} fill="none" strokeWidth={3}/>
      {[0,1].map(i=>{
        const y=50+i*142,on=intro?s.tested&&test===i:i!==leg,closed=!intro||test===i
        return <g key={i}>
          <rect x={110} y={y-36} width={346} height={77} fill={!intro&&s.branch===i?'#ffc55444':'none'} rx={9}/>
          <Txt x={148} y={y-12}>{abc[i]}</Txt>
          <Wire x={130} y={y} u={185} v={y}/><Wire x={221} y={y} u={290} v={y}/>
          <Wire x={185} y={y} u={221} v={closed?y:y-22} n={5} c={teal}/>
          {[185,221].map(x=><circle key={x} cx={x} cy={y} r={5} fill={dark}/>)}
          <Wire x={332} y={y} u={430} v={y}/>
          <circle cx={311} cy={y} r={22} fill={on?gold:light} stroke={dark} strokeWidth={3}/>
          <path d={'M296 '+(y-15)+'l30 30M296 '+(y+15)+'l30 -30'} stroke={dark} strokeWidth={3}/>
          <Wire x={360} y={y} u={410} v={y} n={9} c="#6a7c9b"/>
          <Txt x={385} y={y+27} s={16}>導線</Txt>
          {!intro&&s.branch===i&&s.meter===0&&<g>
            <circle cx={255} cy={y} r={16} fill={light} stroke={red} strokeWidth={3}/><Txt x={255} y={y+7}>A</Txt>
          </g>}
          {!intro&&s.branch===i&&s.meter>0&&[s.meter===1?[277,345]:[354,415]].map(([lo,hi])=><g key={lo}>
            <path d={'M'+lo+' '+y+'v'+(i?-29:29)+'H'+hi+'V'+y} stroke={red} strokeWidth={3} fill="none"/>
            <circle cx={(lo+hi)/2} cy={y+(i?-29:29)} r={13} fill={light} stroke={red} strokeWidth={2}/>
            <Txt x={(lo+hi)/2} y={y+(i?-23:35)} s={15}>V</Txt>
            <circle cx={lo} cy={y} r={5} fill={red}/><circle cx={hi} cy={y} r={5} fill={dark}/>
          </g>)}
        </g>
      })}
      <Plate x={158} y={100} w={257} h={39}/>
      <Txt x={286} y={127} c={aqua}>{intro?s.tested?'已通電':'尚未通電':s.meter<0?'選擇測量項目':abc[s.branch]+' '+gauges[s.meter]+' '+lines[s.branch][s.meter]+(s.meter?' V':' A')}</Txt>
    </Pic>
    {!intro&&<table><thead><tr><th>支路</th><th>電流 A</th><th>燈泡 V</th><th>導線 V</th></tr></thead><tbody>
      {lines.map((row,i)=><tr key={i} className={s.branch===i?'picked':''}><td>{abc[i]}</td>{row.map((v,j)=><td key={j}>{s.seen[3*i+j]?v:'—'}</td>)}</tr>)}
    </tbody></table>}</>} note={intro?'上方是甲，下方是乙。斜開的開關代表斷路。':'理想化電路。每盞燈的電阻為 6 Ω。量電流串聯，量電壓並聯，儀表由系統自動接好。'}>
    {intro?<Choices name="預測通斷" items={['只有甲亮','只有乙亮','都亮','都不亮']} value={s.badge} onChange={badge=>set({...s,badge,tested:false})}/>:<>
      <Choices items={['甲支路','乙支路']} value={s.branch} onChange={branch=>set({...s,branch,meter:-1})}/>
      <Row>{gauges.map((k,i)=><Btn key={i} kind="amber" onClick={()=>scan(i)}>{k}</Btn>)}</Row>
      <p>定位斷點</p>
      <div className="split">{faults.map((k,i)=><Btn key={i} active={s.badge===i} onClick={()=>set({...s,badge:i})}>{k}</Btn>)}</div>
    </>}
    <Confirm onClick={repair}>{intro?'接通測試':'送出維修'}</Confirm>
  </Lab>
}
