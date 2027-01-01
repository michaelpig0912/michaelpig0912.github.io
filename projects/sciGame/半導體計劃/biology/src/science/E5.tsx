import {Lab,Pic,Wire,Txt,Trace,Row,Btn,Choices,Confirm,useGame,usePlay,range,abc,put,same,dark,light,gold,red} from './kit'
const rows=['北','中','南','待補測']
export function boundaries(seed:number,a:string){
  const path=[[0,1,2],[2,1,0],[1,2,2],[0,1,0]][(seed-1)%4]
  const blind=a==='c'?seed%3:-1
  return {path,blind,answer:path.map((v,i)=>i===blind?3:v)}
}
export default function Island(){
  const {seed,a,say,win}=useGame(),{path,answer,blind}=boundaries(seed,a)
  const [s,set]=usePlay({layers:[false,false,false],line:[-1,-1,-1]})
  const xs=[122,260,398],ys=[88,164,240]
  function mark(i:number,v:number){set({...s,line:put(s.line,i,v)})}
  function check(){
    if(!s.layers[0]||a!=='a'&&(!s.layers[1]||!s.layers[2]))return say('先打開'+(a==='a'?'震央圖層。':'震央、海溝與火山圖層，對照它們的相對位置。'),'miss')
    if(!same(answer,s.line))return say('每一欄看最密集的震央帶。火山鏈不一定就在邊界上，沒有資料的區段先保留。','miss')
    win(a==='c'?'保留缺測區，才知道下一座測站應該補在哪裡。':'震央帶連起來了！在這張聚合型邊界示意圖中，海溝比火山鏈更接近邊界。')
  }
  const point=(i:number,j:number)=>({
    x:xs[i]+j*11-49,
    y:ys[path[i]]+(j-5)*((path[Math.min(2,i+1)]-path[Math.max(0,i-1)])*1.8)
  })
  return <Lab aim={a==='a'?'打開震央圖層，在每一區標出最密集的那一列。':a==='b'?'疊合三種資料，標出海溝附近的邊界。':'三種資料有一區遺失。找出有證據的邊界，缺測區保留。'}
    stage={<Pic label="虛構海圖，共三欄三列，點格子即可標記。" h={297} bg="#285983" className="map"
      onPointerDown={e=>{
        const box=e.currentTarget.getBoundingClientRect()
        const i=Math.floor(((e.clientX-box.left)*500/box.width-53)/138)
        const j=Math.floor(((e.clientY-box.top)*297/box.height-50)/76)
        if(i>=0&&i<3&&j>=0&&j<3)mark(i,j)
      }}>
      <path d="M0 180L26 151L120 157L151 198L200 203L242 249L301 223L348 232L401 275L500 232V299H0Z" fill="#4f947c"/>
      <path d="M0 200L88 185L165 240L210 240L289 299H0Z" fill="#a5c076"/>
      {range(3).map(i=><g key={i}>
        <Txt x={xs[i]} y={33} c={light}>{abc[i]}區</Txt>
        <Txt x={26} y={ys[i]+7} c={light}>{rows[i]}</Txt>
        {range(3).map(j=><rect key={j} x={xs[i]-69} y={ys[j]-38} width={138} height={76} fill={s.line[i]===j?'#ffdf5844':'#0000'} stroke={s.line[i]===j?gold:'#9cd9e1a8'} strokeWidth={s.line[i]===j?4:1.5}/>)}
        {i===blind?<Txt x={xs[i]} y={165} c={light}>缺測</Txt>:<>
          {s.layers[1]&&<Trace xs={range(10).map(j=>point(i,j).x)} ys={range(10).map(j=>point(i,j).y+11)} c="#122041" n={8}/>}
          {s.layers[0]&&range(13).map(j=><circle key={j} cx={xs[i]-52+((j*37+seed)%104)} cy={j<10?point(i,j).y+Math.sin(seed*j*9)*10:54+((j*37+seed*41)%212)} r={4.6} fill={gold} stroke={dark} strokeWidth={1.6}/>)}
          {s.layers[2]&&range(3).map(j=><path key={j} d="M-9 7L0 -10L9 7Z" transform={'translate('+(xs[i]+j*35-32)+' '+(ys[path[i]]+(path[i]===2?-53:53)+j*4)+')'} fill={red} stroke={light} strokeWidth={2}/>)}
        </>}
      </g>)}
      {[0,1].map(i=>s.line[i]>=0&&s.line[i]<3&&s.line[i+1]>=0&&s.line[i+1]<3?<Wire key={i} x={xs[i]} y={ys[s.line[i]]} u={xs[i+1]} v={ys[s.line[i+1]]} c={light} dash="6 5"/>:null)}
    </Pic>} note="黃點是震央，深色線是海溝，三角形是火山。教學海圖中的邊界是推測位置。">
    <Row>{['震央','海溝','火山'].map((k,i)=><Btn key={i} active={s.layers[i]} onClick={()=>set({...s,layers:put(s.layers,i,!s.layers[i])})}>{k}</Btn>)}</Row>
    {abc.slice(0,3).map((k,i)=><Row key={i}><strong>{k}</strong><Choices name={k+'區'} items={rows.slice(0,a==='c'?4:3)} value={s.line[i]} onChange={v=>mark(i,v)}/></Row>)}
    <Confirm onClick={check}>提交邊界圖</Confirm>
  </Lab>
}
