import {Pt,pt,clamp,atLine,Route,dist,turn,TAU} from './math'

export const areas=['月牙灘','斜陽隘','迴潮池','舊碼頭']
export const art=['shells','passage','race','pier']
export const entry=[pt(278,356),pt(108,355),pt(856,514),pt(318,565)]
const edges=[
  [[70,346,190,257,440,172,735,181,967,213,1120,273,1250,260],
   [60,540,241,575,470,660,840,565,1102,491,1250,428]],
  [[80,349,227,248,387,271,584,246,818,296,951,299,1050,239,1120,296,1200,337],
   [80,472,334,541,645,571,952,487,1210,458]],
  [[55,194,269,152,466,123,862,159,1115,174,1219,200],
   [55,543,245,574,534,609,906,581,1147,489,1220,410]],
  [[155,501,336,470,840,470,1018,479,1110,519,1178,534],
   [155,660,1150,655]]
]
export function bounds(area:number,x:number){
  const [roof,floor]=edges[area]
  x=clamp(x,roof[0],roof[roof.length-2])
  return {x,top:atLine(x,roof),bottom:atLine(x,floor)}
}
export function walkable(area:number,p:Pt){
  const b=bounds(area,p.x)
  return pt(b.x,clamp(p.y,b.top,b.bottom))
}

export const RX=152, RY=86, HOLE=32, OFFSET=84
export interface Umbra extends Pt {angle:number; open:number; lit:Pt}
export function project(p:Pt,angle:number,open:number):Umbra {
  const x=p.x+96, y=p.y+50
  return {x,y,angle,open,lit:pt(x+open*OFFSET*Math.cos(angle),y+open*OFFSET*RY/RX*Math.sin(angle))}
}
// The notch in the mask and its lit core are shared by drawing, collision and steering.
export function inMoon(u:Umbra,p:Pt){
  if(u.open<.05)return false
  const x=(p.x-u.lit.x)/u.open,y=(p.y-u.lit.y)*RX/RY/u.open
  const s=Math.sin(u.angle), c=Math.cos(u.angle)
  return (x-12*c)**2+(y-12*s)**2<=HOLE**2 && (x-36*c+4*s)**2+(y-36*s-4*c)**2 > (HOLE*.91)**2
}
export function inShade(u:Umbra,p:Pt){
  return u.open>.1&&((p.x-u.x)/RX)**2+((p.y-u.y)/RY)**2<u.open**2&&!inMoon(u,p)
}
export function moonAngle(u:Umbra,p:Pt){return Math.atan2((p.y-u.y)*RX/RY,p.x-u.x)}
export function steerTo(u:Umbra,p:Pt){
  const a=moonAngle(u,p)
  return Math.abs(turn(a-u.angle))<.28 && Math.abs(Math.hypot(p.x-u.x,(p.y-u.y)*RX/RY)-(OFFSET-6))<37 ? a : u.angle
}
export const blooms=[
 [[304,448,.9],[424,444,1.06],[489,411,.85],[554,396,.97],[616,425,.82],[685,397,1],[755,429,1.11],
  [829,343,.8],[882,326,.94],[940,350,.85],[960,504,.73],[384,539,.72]],
 [[296,382,.88],[450,338,.75],[537,323,.82],[760,439,.87],[806,465,1.06],[858,418,.81],[949,348,.74]],
 [[944,412,1],[765,303,1],[771,223,1],[468,389,.95],[612,389,.95],[540,430,1.08]],
 []]
export type Bloom=Pt&{ size:number; closed:number; shaded:boolean; velocity:number; age:number }
export function flowers(area:number):Bloom[]{
  return blooms[area].map(([x,y,size])=>({x,y,size,closed:0,velocity:0,shaded:false,age:10}))
}
export const shells=[pt(775,291),pt(474,478),pt(297,320)]
export const fork=pt(283,366), cave=pt(1050,243), exit=pt(1195,348)
export const crabRoutes=[
 new Route([[159,407],[216,395],[258,383],[283,366]]),
 new Route([[283,366],[278,277],[352,263],[463,253],[583,239],[684,251],[806,280],[948,284],[990,267],[1050,243]]),
 new Route([[283,366],[405,395],[525,430],[666,409],[744,374],[884,376],[999,313],[1050,243]])]
export const resting=[pt(158,407),fork,pt(664,410),pt(883,373),cave]
export function cliff(x:number){return atLine(x,[150,267,285,276,431,272,552,258,663,251,796,290,927,297,1050,237])}
export const inRockShade=(p:Pt)=> (p.x>965&&p.y<344)||(p.x>294&&p.x<=1058&&p.y<cliff(p.x)+22)||resting.some(q=>dist(q,p)<40)

export const lanes=[
 new Route([[1003,414],[953,414],[886,398],[862,352],[841,310]]),
 new Route([[841,310],[789,298],[768,265],[730,282],[701,333],[648,380],[642,491],[596,541],[539,509]]),
 new Route([[539,509],[538,468],[498,447],[468,389],[433,345],[392,297],[302,236],[208,181],[134,102]])]
export const backwash=[
 new Route([[841,310],[789,298],[767,265],[771,225],[854,175],[1001,193],[1082,272],[1054,358],[965,357],[841,310]]),
 new Route([[539,509],[533,420],[466,384],[341,404],[299,480],[364,536],[466,540],[539,509]])]
// Each question has a release point and, later, a fan that needs to stay in the light.
export const sluices=[
  {fold:[0],keep:-1,pose:pt(847,360),angle:0},
  {fold:[1],keep:2,pose:pt(669,292),angle:Math.PI/2},
  {fold:[3,4],keep:5,pose:pt(444,333),angle:Math.PI/2}
]
export function decision(id:number,f:Bloom[]){
  const {fold,keep}=sluices[id]
  if(!fold.every(i=>f[i].closed>.79))return 'stop'
  if(keep<0 || f[keep].closed<.24)return 'go'
  return f[keep].closed>.79?'loop':'stop'
}
export type Motion={time:number;duration:number; pos:Pt; kind:'spray'|'wave'|'trail'|'sand'|'blink'|'ring'|'spume'|'tone';velocity:Pt; k:number}
export const mapRocks=[pt(-219,-121),pt(-96,-85),pt(97,-138),pt(212,-67),pt(115,101),pt(-167,116)]
export const mapA=pt(-76,27),mapB=pt(102,-14)
export const mapOrigin=pt(640,371)
export function registrationError(x:number,y:number,angle:number){
  return Math.hypot(x,y,2*Math.sin(angle*TAU/720)*204)
}
