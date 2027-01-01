import {Lab,Pic,Txt,Wire,Row,Btn,Choices,Slide,Confirm,useGame,usePlay,range,shuffle,put,same,dark,light,red,gold} from './kit'

const rocks=['砂岩','頁岩','凝灰岩','礫岩']
const colors=['#f1ba74','#7f94a3','#e0876c','#b8956f']
function Layer({x,y,k,w=183,fossil=false}:{x:number,y:number,k:number,w?:number,fossil?:boolean}){
  return <g transform={'translate('+x+' '+y+')'}>
    <rect width={w} height={47} fill={colors[k]} stroke={dark} strokeWidth={2}/>
    {range(22).map(i=>{
      const u=6+(i*43)%(w-13),v=6+(i*17)%35
      return k===1?<Wire key={i} x={u-3} y={v} u={u+7} v={v} n={1.5} c="#24385d88"/>:
        <circle key={i} cx={u} cy={v} r={k===3?5:1+k*.6} fill="#6a344b55"/>
    })}
    <rect x={8} y={10} width={76} height={28} rx={5} fill="#fff7dbce"/><Txt x={46} y={31} s={18}>{rocks[k]}</Txt>
    {fossil&&<g transform={'translate('+(w-39)+' 24)'}>
      <path d="M-20 5Q-20 -22 3 -20Q24 -18 19 0T-8 10Q-20 0 -8 -10T10 0Q6 10 -3 2L0 -3" stroke={dark} strokeWidth={4} fill={gold}/>
    </g>}
  </g>
}
export default function Cliff(){
  const {a,seed,win,say}=useGame(),offset=([1,-1,2,-2])[(seed-1)%4]
  const [s,set]=usePlay({shift:0,seq:[] as number[],answers:[-1,-1,-1]})
  const invert=seed%2===0
  const middle=invert?0:1,bottom=invert?1:0
  const events=[rocks[bottom]+'沉積',rocks[middle]+'沉積','斷層發生','凝灰岩形成']
  const pairs=[['礫岩','凝灰岩'],[rocks[bottom],'礫岩'],['凝灰岩',rocks[bottom]]]
  function submit(){
    if(a==='a'){
      if(s.shift!==-offset)return say('移動右邊的岩層，讓兩個螺旋化石位於同一條虛線。','miss')
      return win('兩邊的標準化石對齊了。不同地點的岩層可以利用化石來對比。')
    }
    if(a==='b'){
      if(!same(s.seq,[0,1,2,3]))return say('從下往上排。紅色斷層截切下面兩層，卻沒有切到最上面的一層。','miss')
      return win('下方兩層先形成，斷層錯開它們之後，上方沒有被切到的岩層才形成。')
    }
    if(!same(s.answers,[2,0,1]))return say('兩處露頭的下層是同一層。兩個上層沒有直接疊在一起，還能比出誰比較早嗎？','miss')
    win('相同的底層比兩個上層都早，但兩個上層之間的先後缺乏證據。')
  }
  return <Lab aim={a==='a'?'右側露頭上下移動，讓同一種標準化石對齊。':a==='b'?'點選事件，從最早排到最晚。':'侵蝕移走中間的岩層。逐對比較，缺資料就選「未定」。'}
    stage={<Pic label="兩側岩層、指標化石與相對年代" bg="#b3e0eb" h={300}>
      <path d="M0 129L92 27L220 143L295 85L387 160L500 66V300H0Z" fill="#669a91"/>
      <path d="M0 225L198 183L251 245L344 163L500 180V300H0Z" fill="#475f61"/>
      {a==='b'?<>
        <Layer x={32} y={173} w={217} k={bottom}/><Layer x={249} y={198} w={217} k={bottom}/>
        <Layer x={32} y={126} w={217} k={middle} fossil/><Layer x={249} y={151} w={217} k={middle} fossil/>
        <rect x={249} y={125} width={217} height={25} fill={colors[middle]} stroke={dark} strokeWidth={1.5}/>
        <path d="M249 256V118" stroke={red} strokeWidth={6}/>
        <path d="M228 180V137L219 146M272 157V202L282 190" stroke={light} strokeWidth={4} fill="none"/>
        <Layer x={32} y={78} w={434} k={2}/><Txt x={250} y={57}>紅線為斷層</Txt>
      </>:[0,1].map(i=>{
        const x=24+i*268,y=a==='a'?79+i*(s.shift+offset)*12:105-i*31
        return <g key={i}>
          <Layer x={x} y={y+94} k={bottom} fossil={a==='c'}/>
          <Layer x={x} y={y+47} k={a==='c'?(i?3:2):middle} fossil={a==='a'}/>
          {a==='a'&&<Layer x={x} y={y} k={i?3:2}/>}
        </g>
      })}
      {a==='a'&&<Wire x={181} y={150} u={432} v={150} dash="5 6" c={light}/>}
      <rect y={273} width={500} height={27} fill={dark}/>
      <Txt x={250} y={293} c={light} s={17}>{a==='a'?'左側固定　右側可移動':a==='b'?'最上層覆蓋斷層':'螺旋標誌是同一種標準化石'}</Txt>
    </Pic>} note="示意露頭沒有翻轉。相同的標準化石可作為對比線索，岩層目前的高度不能直接代表年代。">
    {a==='a'?<Slide name="右側高度修正" value={s.shift} min={-2} max={2} unit=" 格" onChange={shift=>set({...s,shift})}/>:a==='b'?<>
      <div className="split">{shuffle([0,1,2,3],seed*421).map(j=><Btn key={j} disabled={s.seq.includes(j)} onClick={()=>set({...s,seq:[...s.seq,j]})}>{events[j]}</Btn>)}</div>
      <p className="guide">{s.seq.length?s.seq.map(i=>events[i]).join(' → '):'先選最早的事件'}</p>
      <Row><Btn onClick={()=>set({...s,seq:s.seq.slice(0,-1)})}>退回一步</Btn><Btn onClick={()=>set({...s,seq:[]})}>重新排</Btn></Row>
    </>:pairs.map(([left,right],i)=><div key={i}><p>{left} 相對於 {right}</p>
      <Choices name={left+'和'+right} items={['較早','較晚','未定']} value={s.answers[i]} onChange={v=>set({...s,answers:put(s.answers,i,v)})}/></div>)}
    <Confirm onClick={submit}>{a==='a'?'對照化石':'核對地史'}</Confirm>
  </Lab>
}
