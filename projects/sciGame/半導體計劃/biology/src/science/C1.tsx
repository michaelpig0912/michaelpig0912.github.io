import {Lab,Pic,Txt,Wire,Grid,Plate,Row,Btn,Choices,Confirm,useGame,usePlay,abc,round,range,shuffle,dark,light,blue,gold,aqua} from './kit'

const metals=['鋁','鐵','銅']
const density=[2.7,7.9,8.9]
const colors=['#b4bcc9','#99a9bd','#869eb4']
export function metalsAt(seed:number,level:number){
  const mix=shuffle([0,1,2],seed*7919).slice(0,level+1)
  return mix.map((material,i)=>{
    const volume=level===0?10+2*(seed%5):[24,6,12][i]+2*((seed-1)%3)
    const start=20+2*((seed+2*i)%5)
    return {material,volume,start,mass:round(density[material]*volume,1)}
  })
}
export default function Metal(){
  const {seed,a,win,say}=useGame()
  const pieces=metalsAt(seed,'abc'.indexOf(a))
  const [s,set]=usePlay({i:0,tool:-1,weigh:false,dip:false,pick:-1,clear:[] as number[]})
  const {volume,start,mass,material}=pieces[s.i]
  const level=s.tool===1?start+volume:start,side=Math.round(16+Math.cbrt(volume)*9)
  function confirm(){
    if(!s.weigh||!s.dip)return say('先量到質量和排開的水量，才能算密度。','miss')
    if(s.pick!==material)return say('水位上升 '+volume+' mL。用 '+mass+' 除以 '+volume+'，再查一次表。','miss')
    if(s.i===pieces.length-1)return win('鑑定完成！'+abc[s.i]+' 的密度約為 '+density[material]+' g/cm³。大小不影響同一種純金屬的密度。')
    set({i:s.i+1,tool:-1,weigh:false,dip:false,pick:-1,clear:[...s.clear,s.pick]})
    say('正確！這是'+metals[material]+'。再試一件不同大小的樣品。','ok')
  }
  return <Lab aim={'替樣品'+abc[s.i]+'掛上名牌。先秤重，再用水位差算體積。'} stage={<>
    <Pic label={'天平讀數 '+(s.tool===0?mass:0)+' 克'+'，起始水位 '+start+' mL，目前 '+level+' mL。'}>
      <Grid/><rect y={218} width={500} height={58} fill="#bd7956"/>
      <Plate x={24} y={164} w={213} h={64} c="#629eac"/>
      <Plate x={38} y={139} w={185} h={22} c="#c9d9dc"/>
      <Plate x={42} y={178} w={148} h={32} c={dark}/>
      <Txt x={115} y={201} c={aqua} s={22}>{s.tool===0?mass.toFixed(1):'0.0'} g</Txt>
      <circle cx={212} cy={196} r={10} stroke={dark} strokeWidth={3} fill={gold}/>
      <Txt x={112} y={35} s={21}>樣品 {abc[s.i]}　{s.i+1}/{pieces.length}</Txt>
      <path d="M286 23 H392 L382 37 V226 H298 V37Z" fill="#fffdf4c4" stroke={dark} strokeWidth={4}/>
      <rect x={300} width={80} y={224-level*3} height={level*3} fill="#69cfea"/>
      <Wire x={293} y={224-level*3} u={388} v={224-level*3} c={blue} n={4}/>
      {s.tool===1&&<Wire x={286} y={224-start*3} u={392} v={224-start*3} c={dark} dash="6 4"/>}
      {range(31).map(j=><g key={j}><Wire x={j%5?372:359} y={224-j*6} u={383} v={224-j*6} n={2}/>
        {j%5===0&&<Txt x={411} y={231-j*6}>{j*2}</Txt>}</g>)}
      <Txt x={451} y={52}>mL</Txt>
      <Plate x={287} y={228} w={108} h={12} c="#cbdcda"/>
      <g className="turn" transform={'translate('+(s.tool===1?326-side/2:128-side/2)+' '+((s.tool===1?216:s.tool===0?132:107)-side)+')'}>
        <rect width={side} height={side} fill={colors[s.i]} stroke={dark} strokeWidth={3}/>
        <path d={'M0 0l10 -8h'+side+'l-10 8Z'} fill="#fef1cb" stroke={dark} strokeWidth={3}/>
        <path d={'M'+side+' 0l10 -8v'+side+'l-10 8Z'} fill="#576588" stroke={dark} strokeWidth={3}/>
      </g>
      <Txt x={216} y={265} c={light}>起始 {start} mL　現在 {level} mL</Txt>
    </Pic>
    <table><thead><tr><th>金屬</th>{metals.map(m=><th key={m}>{m}</th>)}</tr></thead>
      <tbody><tr><td>g/cm³</td>{density.map(n=><td key={n}>{n}</td>)}</tr></tbody></table>
    </>} note={<><b>密度＝質量 ÷ 體積</b>　1 mL＝1 cm³。表中數值為近似值。</>}>
    <Row><Btn active={s.tool===0} onClick={()=>set({...s,tool:0,weigh:true})}>放上天平</Btn>
      <Btn active={s.tool===1} onClick={()=>set({...s,tool:1,dip:true})}>浸入量筒</Btn></Row>
    <table><thead><tr><th>樣品</th><th>克</th><th>排水 mL</th><th>標籤</th></tr></thead>
      <tbody>{pieces.map((p,i)=><tr key={i} className={s.i===i?'picked':''}>
        <td>{abc[i]}</td><td>{i<s.i||i===s.i&&s.weigh?p.mass:'—'}</td>
        <td>{i<s.i||i===s.i&&s.dip?p.volume:'—'}</td><td>{metals[s.clear[i]??(i===s.i?s.pick:-1)]||'？'}</td></tr>)}</tbody></table>
    <Choices name="掛上名牌" items={metals} value={s.pick} onChange={pick=>set({...s,pick})}/>
    <Confirm onClick={confirm}>送出鑑定</Confirm>
  </Lab>
}
