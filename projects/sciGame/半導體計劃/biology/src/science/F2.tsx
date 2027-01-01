import {Lab,Pic,Txt,Plate,Wire,Arrow,Crate,Grid,Row,Btn,Choices,useGame,usePlay,useTick,range,dark,light,red,blue,gold,teal} from './kit'
const pole=['N','S'],directions=['向左','向右']
export const direction=(end:number,magnet:number)=>end===magnet?-1:1
export default function Cart(){
  const {a,seed,win,say}=useGame()
  const first=seed%2?1:-1
  const targets=a==='a'?[2+2*first]:a==='b'?[2+first]:[2+2*first,2-first,2]
  const [s,set]=usePlay({at:2,stop:0,current:0,magnet:a==='b'?1:(seed-1)%2,guess:-1,t:0,auto:false,moves:0})
  const dir=direction(s.current,s.magnet),goal=targets[s.stop],x=61+(s.at+dir*s.t/8)*78
  const max=a==='c'?8:a==='a'?4:1
  function send(){
    if(a==='b'&&s.guess<0)return say('先預測小車往哪個方向移動。','miss')
    if(s.moves>=max)return say('本輪脈衝用完，按「重新裝貨」再試。','miss')
    if(s.at+dir<0||s.at+dir>4)return say('前方是止擋。反轉電流或磁鐵，讓小車朝另一側移動。','miss')
    set({...s,auto:true,t:0})
  }
  useTick(s.auto,60,()=>{
    if(s.t<7)return set({...s,t:s.t+1})
    const at=s.at+dir,reached=at===goal,last=s.stop===targets.length-1
    set({...s,at,stop:reached&&!last?s.stop+1:s.stop,t:0,auto:false,moves:s.moves+1,magnet:a==='c'?1-s.magnet:s.magnet})
    if(a==='b'&&s.guess!==Number(dir===1))return say('小車實際'+directions[Number(dir===1)]+'。按「重新裝貨」再預測。','miss')
    if(reached&&last)return win('準時送達！磁鐵同極排斥、異極吸引。反轉電流時，線圈兩端的磁極互換。')
    if(s.moves+1===max)return say('脈衝用完了。重新裝貨後試試相反的電流。','miss')
    say((reached?'到站，下一站是 '+targets[s.stop+1]+' 號。':'現在停在 '+at+' 號。')+(a==='c'?'固定磁鐵已翻面。':''))
  })
  const locked=s.auto||s.moves>=max
  return <Lab aim={'把貨車送到 '+goal+' 號月台。'+(a==='b'?'磁鐵已反轉，先預測再送出唯一一次脈衝。':a==='c'?'每移一格，固定磁鐵就會翻面。':'可以切換線圈電流或翻轉磁鐵。')}
    stage={<Pic label={'小車在 '+s.at+' 號，線圈右端 '+pole[s.current]+'，右方磁鐵面向小車 '+pole[s.magnet]} h={266}>
      <Grid/><Plate x={17} y={188} w={390} h={15} c="#618397"/>
      {range(5).map(i=><g key={i}>
        <rect x={39+i*78} y={209} width={45} height={40} rx={5} fill={i===goal?gold:light} stroke={dark} strokeWidth={2}/>
        <Txt x={61+i*78} y={237} s={23}>{i}</Txt>{i===goal&&<path d={'M'+(61+i*78)+' 188l-9 -13h18Z'} fill={red}/>}
      </g>)}
      <g transform={'translate('+x+' 0)'}>
        <Crate x={-23} y={74} d={46}/>
        <Plate x={-34} y={125} w={68} h={47} c="#7195aa"/>
        {range(5).map(i=><ellipse key={i} cx={-25+i*7} cy={149} rx={6} ry={19} fill="none" stroke="#803b2e" strokeWidth={3}/>)}
        <rect x={11} y={127} width={22} height={43} fill={s.current?blue:red}/><Txt x={22} y={156} c={light}>{pole[s.current]}</Txt>
        {[-18,18].map(i=><circle key={i} cx={i} cy={181} r={8} fill={dark}/>)}
        {s.auto&&<Arrow x={0} y={62} u={dir*36} v={62} c={teal}/>}
      </g>
      {[s.magnet,1-s.magnet].map((v,i)=><g key={i}><Plate x={423+i*31} y={117} w={31} h={62} c={v?blue:red}/><Txt x={439+i*31} y={156} c={light}>{pole[v]}</Txt></g>)}
      <Wire x={423} y={190} u={486} v={190} n={7}/><Txt x={450} y={95} s={17}>磁鐵</Txt>
      <Txt x={250} y={34}>運送順序　{targets.join(' → ')}　餘 {max-s.moves} 次</Txt>
    </Pic>} note="從線圈右端看，傳統電流逆時針時右端為 N 極。脈衝只決定方向，控制器每走一格就煞停。">
    <p>電流方向（從右端看）</p>
    <Choices items={['逆時針','順時針']} value={s.current} disabled={locked?[0,1]:[]} onChange={current=>set({...s,current})}/>
    {a==='a'&&<Btn disabled={locked} onClick={()=>set({...s,magnet:1-s.magnet})}>翻轉磁鐵</Btn>}
    {a==='b'&&<><p>預測車子會…</p><Choices items={directions} disabled={locked?[0,1]:[]} value={s.guess} onChange={guess=>set({...s,guess})}/></>}
    <Row><Btn kind="main" disabled={locked} onClick={send}>送出脈衝</Btn>
      <Btn onClick={()=>set({...s,at:2,t:0,stop:0,moves:0,auto:false,guess:-1,magnet:a==='b'?1:(seed-1)%2})}>重新裝貨</Btn></Row>
  </Lab>
}
