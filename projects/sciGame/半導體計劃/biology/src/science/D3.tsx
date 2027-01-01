import {Lab,Pic,Txt,Wire,Grid,Plate,Btn,Row,Choices,Confirm,useGame,usePlay,abc,range,shuffle,put,dark,light,gold,teal,blue,red} from './kit'

const names=['糖水','食鹽水','酸性液','鹼性液']
const ph=[7,7,3,11]
export function cupsFor(seed:number,a:string){
  return shuffle(a==='a'?[0,1]:a==='b'?[2,3]:[0,1,2,3],seed*13571)
}
export default function Probe(){
  const {a,seed,say,win}=useGame(),cups=cupsFor(seed,a),n=cups.length
  const [s,set]=usePlay({i:0,meter:0,reads:cups.map(()=>0),tags:cups.map(()=>-1)})
  const count=s.reads.map(r=>Number(!!(r&1))+Number(!!(r&2))).reduce((x,y)=>x+y,0)
  const left=(a==='c'?6:2)-count
  const readout=(i:number,m:number)=>s.reads[i]&(1<<m)?m?String(ph[cups[i]]):cups[i]===0?'微弱':'明顯':'—'
  function measure(m:number){
    if(s.reads[s.i]&(1<<m))return set({...s,meter:m})
    if(!left)return say('讀數用完了，保留標籤再換一張空白紀錄表。','miss')
    set({...s,meter:m,reads:put(s.reads,s.i,s.reads[s.i]|(1<<m))})
  }
  function submit(){
    const missing=cups.findIndex((k,i)=>a==='a'?!(s.reads[i]&1):!(s.reads[i]&2)||(a==='c'&&k<2&&!(s.reads[i]&1)))
    if(missing>=0)return say(a==='a'?'每杯都要有導電紀錄。':a==='b'?'兩杯都導電。要區別酸鹼，記下兩杯的 pH。':'先記下所有杯子的 pH，再看兩杯中性的導電性。','miss')
    const wrong=cups.findIndex((k,i)=>k!==s.tags[i])
    if(wrong>=0){set({...s,i:wrong});return say(abc[wrong]+'杯的標籤和紀錄不吻合。'+(a==='a'?'食鹽水比糖水導電。':'pH 等於 7 的中性溶液也可能導電。'),'miss')}
    win(a==='a'?'兩杯都透明，溶液中能移動的離子讓食鹽水更容易導電。':'分流完成！pH 描述酸鹼性，導電性還要看能移動的離子。')
  }
  return <Lab aim={a==='a'?'量兩杯的導電性，把糖水和食鹽水分開。':a==='b'?'兩杯都導電，用兩次測量分辨酸和鹼。':'六次量測內分清四杯，兩杯中性的要有雙重證據。'}
    stage={<><Pic label={'探頭已選擇 '+abc[s.i]+' 杯，尚餘 '+left+' 次量測'} h={240}>
      <Grid/>
      <Plate x={100} y={9} w={300} h={52} c={dark}/>
      <Txt x={250} y={43} c={light} s={22}>{s.meter?'pH':'導電'}　{readout(s.i,s.meter)}　餘 {left} 次</Txt>
      <rect y={194} width={500} height={46} fill="#bc8058"/>
      {range(n).map(i=>{
        const x=250+(i-(n-1)/2)*118
        return <g key={i}>
          <path d={'M'+(x-42)+' 96l8 93h68l8 -93'} stroke={s.i===i?teal:dark} fill="#fffffc9c" strokeWidth={4}/>
          <path d={'M'+(x-36)+' 127h72l-5 59h-62Z'} fill="#78d5df"/>
          {range(5).map(j=><Wire key={j} x={x+16} y={144+j*8} u={x+26} v={144+j*8} c={blue} n={2}/>)}
          {s.i===i&&<>
            <path d={'M250 63V76H'+x+'V98'} fill="none" stroke={dark} strokeWidth={5}/>
            <rect x={x-8} y={85} width={16} height={79} rx={5} fill={s.meter?gold:red} stroke={dark} strokeWidth={3}/>
            <Wire x={x-5} y={154} u={x+6} v={154} n={6}/>
          </>}
          <Txt x={x} y={221} c={light}>{abc[i]}杯</Txt>
        </g>
      })}
    </Pic>
    <table><thead><tr><th>杯號</th><th>導電</th><th>pH</th><th>標籤</th></tr></thead><tbody>
      {cups.map((_,i)=><tr key={i} className={s.i===i?'picked':''}><td>{abc[i]}</td><td>{readout(i,0)}</td><td>{readout(i,1)}</td><td>{names[s.tags[i]]||'未貼'}</td></tr>)}
    </tbody></table></>}
    note="虛擬樣本，25°C。pH 低於 7 為酸性，高於 7 為鹼性。這批糖水和食鹽水都呈中性。">
    <Choices name="移動探頭" items={abc.slice(0,n).map(x=>x+'杯')} value={s.i} onChange={i=>set({...s,i})}/>
    <Row><Btn kind="amber" onClick={()=>measure(0)}>測導電</Btn><Btn kind="amber" onClick={()=>measure(1)}>測 pH</Btn></Row>
    <p>幫{abc[s.i]}杯貼標籤</p>
    <div className="split">{[...cups].sort().map(k=><Btn key={k} active={s.tags[s.i]===k} onClick={()=>set({...s,tags:put(s.tags,s.i,k)})}>{names[k]}</Btn>)}</div>
    <Confirm onClick={submit}>完成分流</Confirm>
    <Btn kind="plain" onClick={()=>set({...s,reads:cups.map(()=>0)})}>換空白紀錄表</Btn>
  </Lab>
}
