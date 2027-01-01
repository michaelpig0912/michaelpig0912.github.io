import {useRef} from 'react'
import {Lab,Pic,Txt,Wire,Grid,Plate,Slide,Confirm,useGame,usePlay,point,clamp,round,dark,light,gold,red,teal,blue} from './kit'

export function optics(f:number,u:number,v:number){
  const image=f*u/(u-f)
  const magnification=image/u
  return {image,magnification,clear:Math.abs(v-image)<=.51}
}
function Tower({x,scale,blur=0}:{x:number,scale:number,blur?:number}){
  return <g transform={'translate('+x+' 130) scale('+scale+')'} style={{filter:blur?'blur('+blur+'px)':'none'}}>
    <path d="M-8 0L-5 -27H5L8 0Z" fill={light} stroke={dark} strokeWidth={1.5}/>
    <path d="M-7 -9L6 -17L6 -11L-7 -3ZM-5 -24H5V-20H-5Z" fill={red}/>
    <rect x="-5" y="-33" width="10" height="6" fill={gold} stroke={dark} strokeWidth="1.5"/>
    <path d="M-8 -33L0 -39L8 -33Z" fill={red} stroke={dark} strokeWidth="1.5"/>
  </g>
}
export default function Lens(){
  const {a,seed,win,say}=useGame()
  const f=(a==='c'?12:10)+2*((seed-1)%3)
  const [s,set]=usePlay({u:a==='a'?2*f:2*f+4,v:f+2})
  const {magnification:mag,image,clear}=optics(f,s.u,s.v)
  const target=a==='a'?1:a==='b'?1.5:2
  const drag=useRef<'lens'|'screen'|null>(null)
  const start=32,L=start+s.u*6,S=L+s.v*6,F=L+6*f
  function shift(u:number){
    const next=clamp(Math.round(u),f+f/2,2*f+6)
    set({...s,u:next,v:clamp(s.u+s.v-next,f,74-next)})
  }
  function move(x:number){
    if(drag.current==='lens')shift((x-start)/6)
    if(drag.current==='screen')set({...s,v:clamp(Math.round((x-L)/6),f,74-s.u)})
  }
  const blur=Math.min(5,Math.abs(image-s.v)*.39)
  return <Lab aim={a==='a'?'拖動右側銀幕，讓燈塔投出清晰的倒像。':'移動透鏡和銀幕，投出清晰且至少放大 '+target+' 倍的燈塔。'}
    stage={<Pic label={'焦距 '+f+' 公分。藍色為透鏡，右側為銀幕。'} className="drag"
      onPointerDown={e=>{
        const {x}=point(e)
        drag.current=a!=='a'&&Math.abs(x-L)<Math.abs(x-S)?'lens':'screen'
        e.currentTarget.setPointerCapture(e.pointerId);move(x)
      }} onPointerMove={e=>{if(drag.current)move(point(e).x)}}
      onPointerUp={()=>{drag.current=null}} onLostPointerCapture={()=>{drag.current=null}}>
      <Grid/><Wire x={10} y={130} u={495} v={130} c="#5c8391" dash="4 5"/>
      <Tower x={start} scale={1}/>
      <Plate x={12} y={220} w={476} h={12} c="#637f99"/>
      <rect x={S-16} y={40} width={32} height={178} fill="#fffbe0" stroke={dark} strokeWidth={3}/>
      <path d={'M'+L+' 49Q'+(L+22)+' 130 '+L+' 211Q'+(L-22)+' 130 '+L+' 49Z'} fill="#78dbedd9" stroke={blue} strokeWidth={3}/>
      <path d={'M'+start+' 91H'+L+'L'+S+' '+(91+39*s.v/f)} stroke={red} strokeWidth={2.5} fill="none"/>
      <Wire x={start} y={91} u={S} v={130+39*s.v/s.u} c={teal} n={2.5}/>
      <circle cx={F} cy={130} r={5} fill={dark}/>
      <Txt x={F} y={117} s={18}>F</Txt>
      <Tower x={S} scale={-mag} blur={clear?0:blur}/>
      <Txt x={L} y={28} c={blue}>透鏡</Txt><Txt x={S} y={28}>幕</Txt>
      <Txt x={250} y={262} c={clear?teal:dark}>{clear?'清晰 · '+round(mag,2)+' 倍':'兩條光線尚未在幕上會合'}</Txt>
    </Pic>} note={<><b>焦距 {f} cm</b>　物體在焦點外。圖上兩條光線來自燈塔尖端，交會處是它的像。軌道長 74 cm。</>}>
    <Slide name="物距" value={s.u} min={f*1.5} max={2*f+6} unit=" cm" disabled={a==='a'} onChange={shift}/>
    <Slide name="透鏡到銀幕" value={s.v} min={f} max={74-s.u} unit=" cm" onChange={v=>set({...s,v})}/>
    <p className="guide">{!clear?(s.v>image?'銀幕離透鏡太遠，往左移。':'銀幕還在交點前，往右移。'):mag<target?'現在很清楚！把透鏡靠近底片，再調整銀幕。':'影像已清晰。試著放映！'}</p>
    <Confirm onClick={()=>{
      if(!clear)return say('先把銀幕移到出射光線的交點。','miss')
      if(mag<target)return say('把透鏡移近底片，保持物距大於焦距，再重新對焦。','miss')
      win('燈塔清楚了！物距 '+s.u+' cm，像距約 '+round(image,1)+' cm，得到倒立的 '+round(mag,2)+' 倍實像。')
    }}>放映底片</Confirm>
  </Lab>
}
