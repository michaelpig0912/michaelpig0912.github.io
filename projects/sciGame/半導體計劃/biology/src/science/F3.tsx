import {Lab,Pic,Txt,Wire,Row,Btn,Choices,Confirm,useGame,usePlay,range,light,gold} from './kit'
const label=(i:number)=>'ABCDE'[i%5]+(1+Math.floor(i/5))
export function radar(seed:number,a:string){
  const steps=[1,5,-1,-5],d=steps[(seed-1)%4],before=steps[seed%4]
  return {frames:a==='a'?[12-d,12]:[12-d-before,12-d,12],next:12+d,flood:[0,4,20,24][(seed-1)%4]}
}
export default function Weather(){
  const {seed,a,say,win}=useGame(),{frames,next,flood}=radar(seed,a)
  const [s,set]=usePlay({time:0,mask:1,mark:-1,wet:-1,map:false})
  const k=frames[s.time],x=(i:number)=>103+i%5*67,y=(i:number)=>62+Math.floor(i/5)*51
  const place=(n:number)=>set(s.map?{...s,wet:n}:{...s,mark:n})
  const pick=s.map?s.wet:s.mark
  const visited=(s.mask>>(frames.length-2))===3
  function check(){
    if(!visited)return say('先翻到最後兩張雷達圖，讀出雨區中心各在哪一格。','miss')
    if(s.mark!==next)return say('比較最後兩張圖，中心從 '+label(frames[frames.length-2])+' 到 '+label(12)+'。往同一方向再移一格。','miss')
    if(a==='c'&&s.wet!==flood)return say('有雨不一定會積水。切到積水感測器，另標出藍色水滴。','miss')
    win('預報命中 '+label(next)+'！'+(a==='c'?'感測器在 '+label(flood)+' 發現積水，兩份資訊需要分開看。':'這次雨帶在下一個十分鐘維持最近的移動方向。'))
  }
  return <Lab aim={a==='a'?'翻看兩張雷達圖，再標出下一個十分鐘的雨區中心。':a==='b'?'雨帶轉向了！看最後兩次掃描，修正下一站的預測。':'預測下一站雨區，再另標出感測器已發現積水的校區。'}
    stage={<><Pic label={s.map?'地面積水感測器在 '+label(flood):'第 '+(s.time+1)+' 張掃描，雨區中心 '+label(k)} h={308} bg="#232f4e" onPointerDown={e=>{
      const b=e.currentTarget.getBoundingClientRect()
      const c=Math.floor(((e.clientX-b.left)*500/b.width-69.5)/67),r=Math.floor(((e.clientY-b.top)*308/b.height-36.5)/51)
      if(c>=0&&c<5&&r>=0&&r<5)place(c+5*r)
    }}>
      {range(5).map(i=><g key={i}><Txt x={x(i)} y={26} c={light}>{'ABCDE'[i]}</Txt><Txt x={43} y={y(i*5)+7} c={light}>{i+1}</Txt></g>)}
      {range(25).map(i=><rect key={i} x={x(i)-33.5} y={y(i)-25.5} width={67} height={51} fill={i%3?'#35665f':'#497969'} stroke="#a6caba" strokeWidth={1.2}/>)}
      {s.map?<g transform={'translate('+x(flood)+' '+y(flood)+')'}>
        <path d="M0 -21Q-25 7 -12 15Q0 25 12 15Q25 7 0 -21Z" fill="#4ccaff" stroke={light} strokeWidth={3}/>
      </g>:<g transform={'translate('+x(k)+' '+y(k)+')'}>
        <ellipse rx={63} ry={35} transform="rotate(-17)" fill="#1bbdf590"/>
        <ellipse rx={44} ry={27} fill="#92dc42e0"/><ellipse rx={28} ry={18} fill={gold}/>
        <circle r={13} fill="#d5483f" stroke="#fff1ad" strokeWidth={2}/>
      </g>}
      {pick>=0&&<rect x={x(pick)-30} y={y(pick)-22} width={60} height={44} stroke={light} strokeWidth={5} fill="none"/>}
      <Wire x={446} y={109} u={446} v={65} c={light} n={3}/><path d="M435 70L446 52L457 70Z" fill={light}/><Txt x={446} y={38} c={light}>北</Txt>
      <Txt x={449} y={236} c={gold} s={16}>已選</Txt><Txt x={449} y={267} c={light}>{pick>=0?label(pick):'—'}</Txt>
    </Pic>
    <Row>{frames.map((v,i)=><Btn key={i} active={!s.map&&s.time===i} onClick={()=>set({...s,time:i,mask:s.mask|(1<<i),map:false})}>
      14:{i*10||'00'} {s.mask&(1<<i)?label(v):''}</Btn>)}</Row></>}
    note="模擬雷達，每十分鐘一張。紅心是最強雨區，藍色水滴是地面感測器的積水紀錄。">
    {a==='c'&&<Choices name="觀測資料" items={['雷達預報','積水感測器']} value={Number(s.map)} onChange={v=>set({...s,map:!!v})}/>}
    <p>點圖標記{s.map?'積水':'預報'}，或選欄與列。</p>
    <Choices name="欄" items={[...'ABCDE']} value={pick%5} onChange={v=>place((pick<0?2:Math.floor(pick/5))*5+v)}/>
    <Choices name="列" items={range(5).map(i=>String(i+1))} value={Math.floor(pick/5)} onChange={v=>place(v*5+(pick<0?2:pick%5))}/>
    <p className="guide">預報 {s.mark<0?'未標記':label(s.mark)}{a==='c'?'　積水 '+(s.wet<0?'未標記':label(s.wet)):''}</p>
    <Confirm onClick={check}>送出預報</Confirm>
  </Lab>
}
