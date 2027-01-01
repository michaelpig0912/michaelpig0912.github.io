import {Lab,Pic,Txt,Wire,Grid,Row,Btn,Slide,Confirm,useGame,usePlay,range,shuffle,same,dark,light,teal,blue,red,gold} from './kit'
const cards=['原子 · 0.1 nm','細胞 · 25 μm','行星 · 1.2 萬 km','星系 · 10 萬光年']
function Scales(){
  const {seed,say,win}=useGame(),order=shuffle([0,1,2,3],seed*533)
  const [s,set]=usePlay({seq:[] as number[]})
  return <Lab aim="把四張影像依照實物從小到大排好。" stage={<Pic label="微觀到星系的四張示意圖，圖像大小各自調整" bg={dark} h={243}>
    {range(4).map(i=>{
      const v=s.seq[i]
      return <g key={i} transform={'translate('+(68+122*i)+' 95)'}>
        <circle r={49} fill="#454a70" stroke={light} strokeWidth={2}/>
        {v===undefined?<Txt x={0} y={9} s={34} c={light}>？</Txt>:v===0?<>
          {[0,60,120].map(n=><ellipse key={n} rx={39} ry={15} transform={'rotate('+n+')'} stroke={gold} strokeWidth={2.5} fill="none"/>)}
          <circle r={10} fill={red}/>
        </>:v===1?<><ellipse rx={43} ry={29} fill="#67daba"/><circle r={15} fill={teal}/><circle cx={8} cy={7} r={4} fill={gold}/></>:
        v===2?<><circle r={36} fill={blue}/><path d="M-32 -12L-13 -28L5 -21L12 -5L-4 6L2 20L-11 31L-23 3Z" fill="#84d681"/></>:
        range(85).map(j=><circle key={j} cx={Math.cos(j*.3)*j*.49} cy={Math.sin(j*.3)*j*.38} r={j<32?4:2} fill={j%2?light:'#b7a7e9'}/>)}
        <Txt x={0} y={83} s={18} c={gold}>{cards[v]?.split(' · ')[0]||'第 '+(i+1)+' 位'}</Txt>
      </g>
    })}
    <Wire x={40} y={210} u={451} v={210} c={light}/><path d="M447 200L466 210L447 220Z" fill={light}/>
  </Pic>} note="示意尺寸。1 μm＝1000 nm，1 km＝1000 m，1 光年是光在真空中一年走過的距離。">
    {order.map(n=><Btn key={n} disabled={s.seq.includes(n)} onClick={()=>set({seq:[...s.seq,n]})}>{cards[n]}</Btn>)}
    <Row><Btn onClick={()=>set({seq:s.seq.slice(0,-1)})}>退一步</Btn><Confirm onClick={()=>{
      if(same(s.seq,[0,1,2,3]))win('尺度排序正確。每張圖各有自己的縮放比例，實物大小要靠標尺和單位判讀。')
      else say('先換算微米和奈米。光年雖然帶「年」字，量的也是長度。','miss')
    }}>完成排序</Confirm></Row>
  </Lab>
}
function Micro(){
  const {a,seed,say,win}=useGame(),size=25+5*((seed-1)%3)
  const [s,set]=usePlay({zoom:0,cursor:180,value:10})
  const factor=[4,6,8][s.zoom],width=factor*size
  return <Lab aim={'把紅線移到細胞右端，再換算實際長度。'+(a==='b'?'同一個細胞連量三次。':'')} stage={<Pic label="細胞投影、紅色量測線和 10 微米比例尺" bg="#19294b" h={292}>
    <Grid color="#90eede38"/>
    <ellipse cx={85+width/2} cy={127} rx={width/2} ry={width*.23} fill="#8adfc7" stroke="#c1fbcd" strokeWidth={3}/>
    {range(14).map(i=><circle key={i} cx={85+width/2+width*.36*Math.cos(3*i)} cy={127+width*.15*Math.sin(i*3)} r={factor*.7} fill={teal}/>)}
    <ellipse cx={85+width*.42} cy={127} rx={width*.18} ry={width*.14} fill={blue}/>
    <circle cx={85+width*.45} cy={128} r={width*.06} fill={gold}/>
    {[85,s.cursor].map((x,i)=><Wire key={i} x={x} u={x} y={42} v={205} c={i?red:light} n={3}/>)}
    <Wire x={85} y={53} u={s.cursor} v={53} c={gold}/>
    <Txt x={250} y={29} c={light}>影像放大 {factor/4} 倍　同一細胞</Txt>
    <Wire x={85} y={230} u={85+factor*10} v={230} c={light} n={6}/>
    {range(9).map(i=><Wire key={i} x={85+factor*5*i} y={210} u={85+factor*5*i} v={i%2?217:224} c={light} n={2}/>)}
    <Txt x={85+factor*5} y={262} c={light}>10 μm</Txt>
  </Pic>} note="細胞影像為示意。白色標尺長 10 μm，放大照片時會跟著變長。兩個小格等於一支標尺。">
    <Slide name="移動紅線" min={90} max={415} step={5} value={s.cursor} display={'第 '+(s.zoom+1)+' 張'} onChange={cursor=>set({...s,cursor})}/>
    <Slide name="實際長度" min={5} max={80} step={5} value={s.value} unit=" μm" onChange={value=>set({...s,value})}/>
    <Confirm onClick={()=>{
      if(Math.abs(s.cursor-85-width)>4)return say('白線是左端。紅線要剛好貼齊輪廓最右邊。','miss')
      if(s.value!==size)return say('兩個短格是 10 μm，一個短格是 5 μm。數一數橫跨了多少格。','miss')
      if(a==='b'&&s.zoom<2){set({zoom:s.zoom+1,cursor:115,value:10});return say('記下 '+size+' μm。現在把影像放大，再對齊一次。','ok')}
      win('實際長度 '+size+' μm。改變照片倍率不會改變細胞的大小。')
    }}>記下量測</Confirm>
  </Lab>
}
export default function Scale(){return useGame().a==='c'?<Scales/>:<Micro/>}
