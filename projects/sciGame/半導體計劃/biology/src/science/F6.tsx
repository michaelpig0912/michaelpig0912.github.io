import {Lab,Pic,Txt,Wire,Grid,Choices,Slide,Readings,Confirm,useGame,usePlay,sum,put,same,dark,light,teal,red,gold,blue} from './kit'
const periods=['早班','午班','晚班']
export function gridPlan(seed:number,a:string){
  const n=(seed-1)%3
  const need=[6+n,9,7],sun=a==='a'?[4,6,0]:[4,2,0],net=need.map((v,i)=>v-sun[i])
  const gas=[2+n,2,5],water=[0,1,2]
  return {need,sun,net,gas,water,priceLimit:sum(net)*2+7,carbonLimit:sum(net)-6}
}
export default function Supply(){
  const {a,seed,win,say}=useGame()
  const {need,sun,gas,water,priceLimit,carbonLimit}=gridPlan(seed,a)
  const [s,set]=usePlay({i:a==='c'?1:0,id:-1,g:a==='a'?[0,0,0]:gas,w:a==='a'?[0,0,0]:water})
  const actual=s.g.map((v,i)=>v+s.w[i]+sun[i]),cost=sum(s.g)*2+sum(s.w)*3,carbon=sum(s.g)
  function submit(){
    if(a==='b'&&s.id!==1)return say('比較晴天的原班表和今天日照，午班少了 4 MW。','miss')
    const i=actual.findIndex((v,j)=>v!==need[j])
    if(!same(actual,need)){
      set({...s,i})
      return say(periods[i]+(actual[i]<need[i]?'還缺':'多出')+Math.abs(actual[i]-need[i])+' MW，調整到供需相等。','miss')
    }
    if(sum(s.w)>8)return say('三班合計只能用 8 MWh 水力。把一部分換成備用發電。','miss')
    if(a==='c'&&cost>priceLimit)return say('成本太高了，這個模型中備用電力較便宜。','miss')
    if(a==='c'&&carbon>carbonLimit)return say('排放點數超標。試著用剩餘水量取代部分備用發電。','miss')
    win('三班供需都剛好！成本 '+cost+' 點，排放 '+carbon+' 點。低日照時，備用機組能補缺口，也有額外代價。')
  }
  return <Lab aim={a==='a'?'調度三個班次，讓每班都剛好供應需求。':a==='b'?'日照減少，先指出原班表缺電的時段，再補上缺口。':'補齊低日照日的需求，成本 ≤ '+priceLimit+' 點，排放 ≤ '+carbonLimit+' 點。'}
    stage={<><Pic h={241} label={'供電量 '+actual.join('、')+' MW，需求量 '+need.join('、')+' MW'}>
      <Grid/>
      {periods.map((label,i)=>{
        const x=48+i*154
        let top=194
        return <g key={i}>
          {s.i===i&&<rect x={x-17} y={12} width={131} height={222} fill="#ffd86250" stroke={dark} strokeWidth={2} rx={8}/>}
          {[sun[i],s.w[i],s.g[i]].map((v,j)=>{
            top-=v*9
            return <rect key={j} x={x} width={96} y={top} height={v*9} fill={[gold,blue,teal][j]}/>
          })}
          <Wire x={x-9} u={x+105} y={194-need[i]*9} v={194-need[i]*9} c={red} dash="6 4"/>
          <Txt x={x+48} y={Math.min(176,top-7)}>{actual[i]} / {need[i]}</Txt><Txt x={x+48} y={221}>{label}</Txt>
        </g>
      })}
      <rect y={0} width={500} height={30} fill={dark}/>
      <Txt x={250} y={21} c={light} s={17}>紅虛線為需求　黃・日照　藍・水力　綠・備用</Txt>
    </Pic>
    <table><thead><tr><th>MW</th>{periods.map(p=><th key={p}>{p}</th>)}</tr></thead>
      <tbody>{[['需求',need],['日照',sun],['水力',s.w],['備用',s.g]].map(([k,v])=>
        <tr key={String(k)}><td>{k}</td>{(v as number[]).map((n,i)=><td key={i}>{n}</td>)}</tr>)}</tbody></table></>}
    note="2025 年虛構小鎮情境，非實際電網資料。每班一小時。每 MWh 的成本／排放點數，水力為 3／0，備用為 2／1，固定日照不另計。">
    {a==='b'&&<><p>原班表日照為 4、6、0 MW。少電的是哪一班？</p>
      <Choices name="原先缺口" value={s.id} items={periods.map(p=>p+'缺電')} onChange={id=>set({...s,id})}/></>}
    <Choices name="切換班次" items={periods} value={s.i} onChange={i=>set({...s,i})}/>
    <Slide name="水力" value={s.w[s.i]} unit=" MW" max={4} onChange={n=>set({...s,w:put(s.w,s.i,n)})}/>
    <Slide name="備用" value={s.g[s.i]} unit=" MW" max={6} onChange={n=>set({...s,g:put(s.g,s.i,n)})}/>
    <Readings rows={[[ '用水配額',sum(s.w)+' / 8'],['成本',cost+' 點'],['排放',carbon+' 點']]}/>
    <Confirm onClick={submit}>交接班表</Confirm>
  </Lab>
}
