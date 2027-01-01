import { useId, type ReactNode, type PointerEvent, type SVGProps } from 'react'
import { Quest, Board, Panel, Scene, Btn, Row, useGame } from '../games/core'
import { clamp, range } from '../lib/math'
export { Btn, Choices, Confirm, Row, Slide, Stat, Meter, useGame, usePlay, useTick } from '../games/core'
export { clamp, round, range, shuffle, sum } from '../lib/math'
export { chime } from '../lib/sound'

export const dark='#282746',light='#fff8db',teal='#0d796f',aqua='#76e5d4',gold='#ffbf48',
  red='#d54a42',blue='#316cb1',lilac='#9986d7',night='#232748'
export const abc=['甲','乙','丙','丁','戊','己']
export const same=(a:number[],b:number[])=>a.length===b.length && a.every((v,i)=>v===b[i])
export function put<T>(list:T[],k:number,x:T){return list.map((v,i)=>i===k?x:v)}
export function Lab({aim,note,stage,children}:{aim:string,note?:ReactNode,stage:ReactNode,children:ReactNode}){
  const {g,m,seed,mode}=useGame()
  return <div className={'lab series-'+g.unit[0]}>
    <Quest title={aim}>
      <Board><div className="instrument">{stage}</div>
        {note&&<div className="caption">{note}</div>}</Board>
      <Panel>{children}</Panel>
    </Quest>
    <details className="clue" key={m.id+'-'+seed+'-'+mode}><summary>操作提示</summary>{m.how}</details>
  </div>
}
export function Pic({children,label,bg='#dcefe9',h=276,...rest}:{children:ReactNode,label:string,bg?:string,h?:number}&SVGProps<SVGSVGElement>){
  return <Scene w={500} h={h} label={label} color={bg} {...rest}>{children}</Scene>
}
export function Txt({x,y,children,c=dark,s=19,align='middle'}:{x:number,y:number,children:ReactNode,c?:string,s?:number,align?:'start'|'middle'|'end'}){
  return <text x={x} y={y} fontSize={s} textAnchor={align} fill={c} fontWeight="700">{children}</text>
}
export function Wire({x,y,u,v,c=dark,n=3,dash}:{x:number,y:number,u:number,v:number,c?:string,n?:number,dash?:string}){
  return <line x1={x} y1={y} x2={u} y2={v} stroke={c} strokeWidth={n} strokeDasharray={dash} strokeLinecap="round" />
}
export function Arrow({x,y,u,v,c=dark,n=4}:{x:number,y:number,u:number,v:number,c?:string,n?:number}){
  const angle=Math.atan2(v-y,u-x)*180/Math.PI
  return <g><Wire x={x} y={y} u={u} v={v} c={c} n={n}/>
    <path d="M2 0 L-11 -7 L-9 0 L-11 7 Z" transform={'translate('+u+' '+v+') rotate('+angle+')'} fill={c}/></g>
}
export function Grid({color='#5c7da228',gap=25}:{color?:string,gap?:number}){
  const id=useId()
  return <><defs><pattern id={id} width={gap} height={gap} patternUnits="userSpaceOnUse">
    <path d={'M0 '+gap+' V0 H'+gap} fill="none" stroke={color} strokeWidth={2}/></pattern></defs>
    <rect width="100%" height="100%" fill={'url(#'+id+')'}/></>
}
export function Hills({sea=false,moon=false}:{sea?:boolean,moon?:boolean}){
  const id=useId()
  return <>
    <defs><linearGradient id={id} x2="0" y2="1">
      <stop stopColor={moon?'#202547':'#74c8de'}/><stop offset="1" stopColor={moon?'#614f8d':'#ffefb6'}/>
    </linearGradient></defs>
    <rect width="100%" height="100%" fill={'url(#'+id+')'}/>
    {moon?range(52).map(i=><circle key={i} cx={(97*i)%500} cy={(i*i*61+29*i)%166} r={i%4===0?1.7:1} fill={light}/>):null}
    <circle cx={393} cy={78} r={35} fill={moon?'#a4e2ff':'#fff0a2'}/>
    {moon&&<path d="M365 68L383 47L397 56L389 69L411 74L403 90L386 94L377 81Z" fill="#4788a0"/>}
    <path d="M0 139L73 82L106 101L149 72L220 151L308 101L339 123L392 105L430 122L500 62V285H0Z" fill={moon?'#77749d':'#549d9e'}/>
    <path d="M0 124L100 146L151 132L235 161L326 130L408 163L500 110V285H0Z" fill={moon?'#555780':'#317378'}/>
    <path d="M0 176Q70 159 146 168T293 173T500 159V320H0Z" fill={sea?'#207c9c':moon?'#a3a4c0':'#b0cc7b'}/>
    {sea&&range(24).map(i=><Wire key={i} x={17*i%500} y={182+(37*i)%76} u={17*i%500+34} v={182+(37*i)%76} c="#a7eee579" n={2}/>)}
  </>
}
export function Plate({x,y,w,h,c=dark,edge=dark}:{x:number,y:number,w:number,h:number,c?:string,edge?:string}){
  return <g><rect x={x} y={y+4} width={w} height={h} rx={5} fill={edge}/>
    <rect x={x} y={y} width={w} height={h} rx={5} fill={c} stroke={edge} strokeWidth={2.5}/>
    <path d={'M'+(x+5)+' '+(y+4)+'h'+(w-10)} stroke="#ffffff55" strokeWidth="2" /></g>
}
export function Crate({x,y,d=38,c='#d88e47'}:{x:number,y:number,d?:number,c?:string}){
  return <g transform={'translate('+x+' '+y+') scale('+d/40+')'}>
    <rect width={40} height={40} rx="2" fill={c} stroke={dark} strokeWidth={3}/>
    <path d="M4 4H36V36H4ZM4 4L36 36M36 4L4 36" stroke={dark} strokeWidth="2" fill="none"/>
    <path d="M2 2H38M2 2V38M5 4L36 35M35 4L6 33" fill="none" stroke="#fff2b7" strokeWidth="3"/>
  </g>
}
export function Readings({rows}:{rows:[string,ReactNode][]}){
  return <dl className="readouts">{rows.map(([label,value],i)=><div key={i}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
}
export function Nudge({name,value,min=0,max,unit='',step=1,onChange,disabled=false}:{name:string,value:number,min?:number,max:number,step?:number,unit?:string,disabled?:boolean,onChange:(n:number)=>void}){
  return <Row className="nudge">
    <Btn aria-label={'減少'+name} disabled={disabled||value<=min} onClick={()=>onChange(clamp(value-step,min,max))}>−</Btn>
    <span>{name} <b>{value}{unit}</b></span>
    <Btn aria-label={'增加'+name} disabled={disabled||value>=max} onClick={()=>onChange(clamp(value+step,min,max))}>＋</Btn>
  </Row>
}
export function point(e: PointerEvent<SVGSVGElement>){
  const el=e.currentTarget
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(el.getScreenCTM()!.inverse())
  return {x:p.x,y:p.y}
}
export function Flag({x,y,c=red}:{x:number,y:number,c?:string}){
  return <g transform={'translate('+x+' '+y+')'}><path d="M0 0V-54" stroke={dark} strokeWidth={4}/>
    <path d="M0 -53H31L23 -44L31 -34H0Z" fill={c} stroke={dark} strokeWidth={2.5}/><circle r={5} fill={gold} stroke={dark} strokeWidth={2}/></g>
}
export function Trace({xs,ys,c=teal,n=4}:{xs:number[],ys:number[],c?:string,n?:number}){
  return <polyline points={xs.map((x,i)=>x+','+ys[i]).join(' ')} fill="none" stroke={c} strokeWidth={n} strokeLinejoin="round" strokeLinecap="round"/>
}
