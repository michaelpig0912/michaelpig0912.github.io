import {Lab,Pic,Txt,Wire,Crate,Hills,Btn,Slide,Nudge,Readings,useGame,usePlay,useTick,range,round,dark,light,red,teal,blue,gold} from './kit'

export function waterline(n:number,density:number){
  const mass=60+30*n,litres=mass/density
  return {mass,litres,draft:litres/5}
}
export default function Ferry(){
  const {seed,a,win,say}=useGame()
  const density=a==='a'?1:a==='b'?1.2:seed%2?1.2:1
  const limit=a==='c'?30+2*(seed%3):40
  const maxLoad=Math.floor((limit*5*density-60)/30)
  const load=1+((seed-1)%3)
  const [s,set]=usePlay({n:0,guess:10,t:0,auto:false})
  const {mass,draft,litres}=waterline(s.n,density),base=167+draft*s.t*.16
  useTick(s.auto,65,()=>{
    set({...s,t:s.t+1,auto:s.t<9})
    if(s.t<9)return
    if(draft>limit)return say('水線超過紅線了。卸下一箱再試。','miss')
    if(a==='c'&&s.n<maxLoad)return say('還有餘裕！再加一箱，找出紅線內的最大載重。','miss')
    if(a!=='c'&&s.n!==load)return say('請先裝上工單指定的 '+load+' 箱貨。','miss')
    if(Math.abs(s.guess-draft)>.1)return say('實際吃水 '+draft+' cm。浮起時排開 '+litres+' L，用它除以 5 就是吃水深度。','miss')
    win('載 '+s.n+' 箱時吃水 '+draft+' cm，排開 '+litres+' L 的水，質量正好等於船和貨的 '+mass+' kg。')
  })
  return <Lab aim={a==='c'?'找出紅線以內的最多箱數，並預測吃水深度。':'裝上 '+load+' 箱，預測船底到水面的距離，再放船。'} stage={<Pic label="淺水渡輪、水線標記和貨物">
    <Hills sea/>
    <g transform={'translate(0 '+base+')'}>
      <path d="M42 -97H366L342 0H69Z" stroke={dark} strokeWidth={4} fill="#46587e"/>
      <rect x={60} y={-90} width={286} height={16} fill={light}/>
      <rect x={67} y={-132} width={85} height={35} rx={6} fill={light} stroke={dark} strokeWidth={3}/>
      <rect x={81} y={-125} width={57} height={18} fill={blue}/>
      {range(s.n).map(i=><Crate key={i} x={163+(i%4)*43} y={-129-Math.floor(i/4)*32} d={31}/>)}
      <Wire x={46} y={-limit*1.6} u={370} v={-limit*1.6} c={red} n={5}/>
      <Wire x={70} y={-s.guess*1.6} u={358} v={-s.guess*1.6} c={gold} n={5} dash="9 8"/>
      {range(5).map(i=><g key={i}><Wire x={365} y={-i*16} u={380} v={-i*16}/><Txt x={405} y={6-i*16} s={16}>{i*10}</Txt></g>)}
    </g>
    <rect x={0} y={167} width={500} height={127} fill="#4bcce960"/><Wire x={0} y={167} u={500} v={167} c={teal} n={4}/>
    <rect y={242} width={500} height={34} fill={dark}/><Txt x={250} y={265} c={light}>紅線 {limit} cm　黃虛線是預測　藍線是水面</Txt>
  </Pic>} note={<><b>{density===1?'淡水':'較密的鹽水'} {density} kg/L</b>　空船 60 kg，每箱 30 kg。模型船每沉 1 cm 排開 5 L 水。{a==='b'?'同樣貨物在淡水中吃水 '+waterline(load,1).draft+' cm。':''}</>}>
    <Nudge name="貨箱" value={s.n} max={6} onChange={n=>set({...s,n,t:0,auto:false})}/>
    <Readings rows={[[ '總質量',mass+' kg'],['排開水量',s.t===10?litres+' L':'待放船']]}/>
    <Slide name="預測吃水" value={s.guess} min={5} max={48} unit=" cm" onChange={guess=>set({...s,guess,t:0,auto:false})}/>
    <Btn kind="main" disabled={s.auto} onClick={()=>set({...s,t:0,auto:true})}>{s.auto?'下水中…':'放船'}</Btn>
    {s.t===10&&<p>吃水 {round(draft,1)} cm，排開的水重約 {round(mass*9.8,1)} N，與船貨總重相等。</p>}
  </Lab>
}
