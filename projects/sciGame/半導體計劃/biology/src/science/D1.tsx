import {Lab,Pic,Plate,Txt,Grid,Choices,Slide,Btn,Readings,useGame,useTick,usePlay,round,range,light,dark,aqua,blue,gold,teal} from './kit'

export default function Weight(){
  const {a,seed,say,win}=useGame()
  const [s,set]=usePlay({type:0,bag:false,t:0,auto:false,predict:150})
  const base=148+(seed%4)*4,gas=2+(seed%3)*2
  const type=a==='c'?2:s.type,weight=base+(type===2&&s.bag?5:0),retained=type===1||type===2&&s.bag
  const expected=weight-(retained?0:gas),mass=round(weight+(expected-weight)*s.t/16,1)
  useTick(s.auto,95,()=>{
    const t=s.t+1
    set({...s,t,auto:t<16})
    if(t===16){
      if(type!==('abc'.indexOf(a))||a==='c'&&!s.bag)return say(a==='b'?'切換到密閉容器後再觀察一次。':a==='a'?'先觀察開口時，氣體會不會離開秤盤。':'收集到氣體了。把袋子也移進秤盤範圍，再估一次。','miss')
      if(s.predict!==expected)return say('讀數停在 '+expected+' g。'+(retained?'氣體仍在秤盤範圍內。':'有 '+gas+' g 氣體離開秤盤。')+'修正預測後再播放。','miss')
      win(retained?'前後都是 '+weight+' g。氣體換了位置，總質量沒有變。':'秤上少的 '+gas+' g 正是離開的氣體。把它算回去，前後總質量相同。')
    }
  })
  const x=s.bag?285:408
  return <Lab aim={a==='a'?'預測開口容器反應後的秤重，再播放。':a==='b'?'切換到密閉裝置，再估一次秤上的質量。':'把集氣袋和容器放在同一個秤盤，預測最後的總重。'}
    stage={<Pic label={'模擬秤讀數 '+mass+' 公克，氣體 '+gas+' 公克'}>
      <Grid/><rect y={240} width={500} height={40} fill="#ab755a"/>
      <Plate x={37} y={187} w={304} h={53} c="#428c9e"/><Plate x={51} y={202} w={275} h={24} c={dark}/>
      <Txt x={182} y={221} c={aqua} s={21}>{mass.toFixed(1)} g</Txt>
      <Plate x={18} y={169} w={336} h={14} c="#bacecf"/>
      <rect x={18} y={16} width={336} height={153} rx={14} stroke={blue} strokeDasharray="7 6" strokeWidth={2} fill="none"/>
      <path d="M125 50H166V85L203 149Q211 166 190 166H104Q82 166 91 147L125 85Z" fill="#f8ffffba" stroke={dark} strokeWidth={4}/>
      <path d="M111 120H183L200 151Q207 163 190 163H100Q86 163 96 147Z" fill={s.t>8?'#87e6c6':'#4b9ed4'}/>
      {type>0&&<Plate x={116} y={37} w={59} h={14} c="#c28d63"/>}
      {type===2&&<>
        <path d={'M146 61V30H'+x+'V72'} fill="none" stroke={dark} strokeWidth={7}/>
        <path d={'M146 61V30H'+x+'V72'} fill="none" stroke="#788aaa" strokeWidth={3}/>
        {!s.bag&&<Plate x={362} y={170} w={102} h={60} c="#b78055"/>}
        <ellipse cx={x} cy={114} rx={15+1.7*s.t} ry={49} fill="#eab95888" stroke={dark} strokeWidth={3}/>
        <Txt x={x} y={121}>袋</Txt>
      </>}
      {s.t>0&&s.auto&&range(12).map(i=>{
        const y=148-(s.t*10+23*i)%(type===0?150:88)
        return <circle key={i} cx={144+Math.sin(i+1)*Math.min(13,Math.abs(y-55)+2)} cy={y} r={3+i%3} fill={gold} stroke={teal} strokeWidth={1.5}/>
      })}
      {s.t>0&&type===0&&<Txt x={248} y={56} s={18}>逸出 {round(gas*s.t/16,1)} g</Txt>}
      <Txt x={186} y={265} c={light}>虛線內在秤盤上</Txt>
    </Pic>} note="虛擬反應。開口與密閉容器的起始總重相同。空袋重 5 g，管線質量忽略。">
    {a==='c'?<Choices name="集氣袋位置" items={['放在桌上','放上秤盤']} value={s.bag?1:0} onChange={v=>set({...s,bag:!!v,t:0,auto:false})}/>:
      <Choices name="裝置" items={['開口','密閉']} value={type} onChange={v=>set({...s,type:v,t:0,auto:false})}/>}
    <Readings rows={[[ '起始秤重',weight+' g'],['將產生氣體',gas+' g']]}/>
    <Slide name="預測最後秤重" min={base-10} max={base+12} unit=" g" value={s.predict} disabled={s.auto} onChange={predict=>set({...s,predict,t:0})}/>
    <Btn kind="main" disabled={s.auto} onClick={()=>set({...s,t:0,auto:true})}>{s.auto?'反應中':'播放反應'}</Btn>
  </Lab>
}
