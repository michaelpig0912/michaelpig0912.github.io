import {Lab,Pic,Txt,Wire,Grid,Plate,Btn,Choices,Slide,Confirm,useGame,usePlay,useTick,abc,range,dark,blue,gold,teal} from './kit'

const inks=[[1,4],[2,4],[1,3],[1,3,5],[1,4,5],[2,3,5]]
const shades=['#fff','#823da6','#3062b4','#00826e','#e64652','#e6a618']
export default function Paper(){
  const {seed,a,win,say}=useGame()
  const [s,set]=usePlay({origin:8,run:0,auto:false,pick:-1})
  const demo=a==='a',hard=a==='c',count=demo?1:hard?4:3
  const correct=demo?0:1+(seed-1)%(count-1)
  const target=(seed+1)%3+(hard?3:0),answers=range(count).map(i=>!i||i===correct?target:(target+(i<correct?i:i-1))%3+(hard?3:0))
  const start=236-s.origin,washed=s.origin<=18,ready=s.run>=14&&!washed
  useTick(s.auto,130,()=>set({...s,run:s.run+1,auto:s.run<23}))
  function submit(){
    if(washed)return say('起點被淹沒，墨水散入液體了。換紙後把起點提高。','miss')
    if(!ready)return say('色帶還擠在一起，再讓前緣走一段。','miss')
    if(demo&&s.pick!==inks[target].length-1)return say('同一張紙上，一條分開的色帶算一種可見色素。','miss')
    if(!demo&&s.pick!==correct-1)return say(hard?'同一種色素可以深淺不同。沿著水平虛線對齊每一條色帶。':'先用最下方的色帶排除，再看其餘高度。','miss')
    win(demo?'兩條色帶分開了！同色的墨點可能含不只一種色素。':'找到高度吻合的色帶組合。相同條件下比對位置，比單看深淺可靠。')
  }
  return <Lab aim={demo?'讓墨點高於液面。等色帶拉開，停下來清點。':'找出和左側墨跡含相同色素的筆。'} stage={<Pic label="紙張上的起點、溶劑前緣及色帶">
    <Grid/><rect x={20} y={17} width={460} height={239} rx={10} fill="#abcdd3" stroke={dark} strokeWidth={3}/>
    <Plate x={9} y={6} w={482} h={15} c="#6399a3"/>
    {answers.map((key,i)=>{
      const x=25+(450/count)*(i+.5)
      return <g key={i}>
        <rect x={x-41} y={24} width={82} height={213} fill="#fffae6" stroke={dark} strokeWidth={2}/>
        <Txt x={x} y={49} s={18}>{i?'筆 '+abc[i-1]:'墨跡'}</Txt>
        {s.run>0&&<rect x={x-40} y={start-6*s.run} width={80} height={236-start+6*s.run} fill="#88d0d544"/>}
        <Wire x={x-37} u={x+37} y={start} v={start} c="#70596b" n={2}/>
        <Wire x={x-39} u={x+39} y={start-6*s.run} v={start-6*s.run} c={blue} n={2}/>
        {!s.run?<circle cx={x} cy={start} r={8} fill={dark}/>:washed?<ellipse cx={x} cy={226} rx={32} ry={10} fill="#59398c7a"/>:
          inks[key].map(k=><g key={k}>
            <ellipse cx={x} cy={start-s.run*k} rx={hard&&i===0?9:16} ry={5} fill={shades[k]} opacity={hard&&i===0?.58:1}/>
          </g>)}
      </g>
    })}
    {ready&&inks[target].map(k=><Wire key={k} x={28} y={start-s.run*k} u={470} v={start-s.run*k} c={teal} n={1.6} dash="4 6"/>)}
    <rect x={22} y={218} width={456} height={36} fill={washed&&s.run?'#63488cb8':'#4eabc9ae'}/>
    <Wire x={22} y={218} u={478} v={218} c={blue}/>
    <Txt x={250} y={246} c={washed&&s.run?gold:dark} s={18}>{washed&&s.run?'墨水散開了':'液面'}</Txt>
  </Pic>} note={hard?'同一批紙與溶劑，淡墨的色帶可能更淺。色帶移動距離 ÷ 前緣移動距離，可以用來比較色素。':'藍線是濕潤的前緣。紙條浸入 18 mm，墨點要留在液面上方。'}>
    <Slide name="起點離紙底" value={s.origin} min={8} max={32} step={2} unit=" mm" disabled={s.run>0||s.auto} onChange={origin=>set({...s,origin})}/>
    <Btn kind="amber" disabled={s.run===24} onClick={()=>set({...s,auto:!s.auto})}>{s.auto?'停下觀察':s.run?'繼續展開':'開始展開'}</Btn>
    <p>{s.run?'前緣移動 '+s.run+' 格':'一格代表相同距離。'}{s.run===24?'，已到紙頂。':''}</p>
    <Choices items={demo?['一條','兩條','三條']:abc.slice(0,count-1).map(n=>'筆 '+n)} value={s.pick} onChange={pick=>set({...s,pick})}/>
    <Confirm disabled={s.auto} onClick={submit}>{demo?'清點色帶':'比對墨跡'}</Confirm>
    <Btn kind="plain" onClick={()=>set({...s,run:0,auto:false,pick:-1})}>換紙重來</Btn>
  </Lab>
}
