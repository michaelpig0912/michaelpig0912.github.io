import {Lab,Pic,Txt,Wire,Row,Btn,Choices,Confirm,useGame,usePlay,range,dark,light,red,blue,put} from './kit'
const names=['乙醇','二甲醚'],types=['液態','氣態']
export const bondKind=(order:string)=>order[1]==='O'?1:0
const canonical=['CCO','COC']
export default function Molecule(){
  const {a,win,say,seed}=useGame()
  const first=seed%2?0:1
  const [s,set]=usePlay({line:'',kept:[] as number[],index:0,tags:[-1,-1]})
  const line=a==='c'?canonical[(first+s.index)%2]:s.line
  const complete=line.length===3,kind=bondKind(line)
  function save(){
    if(!complete)return say('還有空位。放入兩個碳和一個氧，氫會自動補齊。','miss')
    if(a==='a'){
      if(kind!==first)return say(first?'試著讓氧和兩個碳都相連。':'試著讓兩個碳彼此相連。','miss')
      return win('拼好'+names[kind]+'！兩個碳、一個氧，加上六個氫，分子式是 C₂H₆O。')
    }
    if(a==='b'){
      if(!s.kept.length){set({...s,kept:[kind]});return say('已留下'+names[kind]+'。試著轉向，再拆掉重排。','ok')}
      if(s.kept[0]===kind)return say('從另一端看，連接關係還是一樣。試著換掉骨架中央的原子。','miss')
      return win('兩副模型的原子種類、數目一樣，連接方式不同。它們是結構異構物。')
    }
    if(s.tags[s.index]!==kind)return say('先找氧的兩側連著誰，再對照下方的性質卡。','miss')
    if(s.index===0){set({...s,index:1});return say('第一張貼對了，換另一種模型。','ok')}
    win('兩張標籤都對了。相同的分子式可以對應不同物質，常溫下的物態也可能不同。')
  }
  return <Lab aim={a==='a'?(first?'用氧連接兩個碳。':'讓兩個碳相連，氧接在末端。'):a==='b'?'存下兩種不同的連接方式。只轉方向算同一種。':'比對資料卡，標記兩個模型在 25°C、1 大氣壓下的物態。'}
    stage={<Pic label={'模型 '+(line||'尚未組裝')} bg="#252a4e" h={262}>
      {range(3).map(i=>{
        const x=106+i*144,oxygen=line[i]==='O'
        const hydrogens=oxygen?(i===1?[]:[i===0?180:0]):(i===1?[90,-90]:[-90,90,i===0?180:0])
        return <g key={i}>
          {i<2&&<Wire x={x+33} y={128} u={x+112} v={128} n={8} c={line[i+1]?light:'#62668d'} dash={line[i+1]?undefined:'6 9'}/>}
          {line[i]&&complete&&hydrogens.map(deg=>{
            const t=deg*Math.PI/180,u=x+Math.cos(t)*73,v=128+Math.sin(t)*72
            return <g key={deg}>
              <Wire x={x} y={128} u={u} v={v} n={5} c={light}/>
              <circle cx={u} cy={v} r={19} fill={light}/><Txt x={u} y={v+7}>H</Txt>
            </g>
          })}
          <circle cx={x} cy={128} r={36} fill={line[i]?oxygen?red:'#455775':dark} stroke={line[i]?light:blue} strokeWidth={3} strokeDasharray={line[i]?undefined:'6 6'}/>
          <Txt x={x} y={138} s={30} c={light}>{line[i]||i+1}</Txt>
        </g>
      })}
      <Txt x={250} y={248} c={light}>{complete?'C₂H₆O　平面連接示意':'從左到右放入原子'}</Txt>
    </Pic>} note={a==='c'?'性質卡　C–C–O 是乙醇，沸點約 78°C。C–O–C 是二甲醚，沸點約 −25°C。兩者在 −100°C 均為液態。':'碳在這裡各接四個鍵，氧各接兩個，氫各接一個。示意圖只表達連接關係。'}>
    {a!=='c'?<>
      <Row>{['C','O'].map((m,i)=>{
        const n=2-i-[...line].filter(x=>x===m).length
        return <Btn key={m} disabled={!n} onClick={()=>set({...s,line:line+m})}>{i?'氧':'碳'} {m} × {n}</Btn>
      })}</Row>
      <Row><Btn disabled={!complete} onClick={()=>set({...s,line:[...line].reverse().join('')})}>轉個方向</Btn>
        <Btn disabled={!line} onClick={()=>set({...s,line:''})}>拆開重排</Btn></Row>
      {a==='b'&&<p>模型架　{s.kept.length?names[s.kept[0]]:'還是空的'}</p>}
    </>:<>
      <p>第 {s.index+1} 個模型在室溫下是…</p>
      <Choices name="物態" items={types} value={s.tags[s.index]} onChange={v=>set({...s,tags:put(s.tags,s.index,v)})}/>
    </>}
    <Confirm onClick={save}>{a==='c'?'貼上標籤':'存下模型'}</Confirm>
  </Lab>
}
