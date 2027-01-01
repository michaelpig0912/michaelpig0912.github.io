export interface Pt { x:number; y:number }
export const pt=(x=0,y=0):Pt=>({x,y})
export const TAU=Math.PI*2, W=1280, H=720
export const clamp=(v:number,a=0,b=1)=>Math.max(a,Math.min(b,v))
export const mix=(a:number,b:number,t:number)=>a+(b-a)*t
export const lerp=(a:Pt,b:Pt,t:number)=>pt(mix(a.x,b.x,t),mix(a.y,b.y,t))
export const smooth=(x:number)=>clamp(x)**2*(3-2*clamp(x))
export const dist=(a:Pt,b:Pt)=>Math.hypot(a.x-b.x,a.y-b.y)
export const turn=(v:number)=>Math.atan2(Math.sin(v),Math.cos(v))
export function seed(k:number){return ()=>((k=Math.imul(1664525,k)+1013904223>>>0)/4294967296)}
export function towards(a:Pt,b:Pt,step:number){
  const d=dist(a,b)
  if(!d)return 0
  const r=Math.min(1,step/d)
  a.x=mix(a.x,b.x,r);a.y=mix(a.y,b.y,r)
  return Math.min(step,d)
}
export function atLine(x:number,nodes:number[]){
  let i=2
  while(i<nodes.length-2&&nodes[i]<x)i+=2
  return mix(nodes[i-1],nodes[i+1],clamp((x-nodes[i-2])/(nodes[i]-nodes[i-2])))
}
export function roundPath(points:Pt[],loop:boolean,n=20){
  const len=points.length, path:Pt[]=[]
  const pick=(i:number)=>points[loop?(i+len)%len:clamp(i,0,len-1)]
  for(let i=0;i<(loop?len:len-1);i++){
    const a=pick(i-1),b=pick(i),c=pick(i+1),d=pick(i+2)
    for(let j=0;j<n;j++){
      const t=j/n,u=t*t,h=t*u
      const k=(w:number,x:number,y:number,z:number)=>x+.5*((y-w)*t+(2*w-5*x+4*y-z)*u+(3*x-w-3*y+z)*h)
      path.push(pt(k(a.x,b.x,c.x,d.x),k(a.y,b.y,c.y,d.y)))
    }
  }
  path.push(loop?points[0]:points[len-1])
  return path
}
export class Route{
  path:Pt[]
  lengths=[0]
  total=0
  constructor(coords:number[][],loop=false){
    this.path=roundPath(coords.map(([x,y])=>pt(x,y)),loop)
    for(let i=1;i<this.path.length;i++){
      this.total+=dist(this.path[i-1],this.path[i])
      this.lengths.push(this.total)
    }
  }
  point(s:number){
    s=clamp(s,0,this.total)
    let lo=0,hi=this.path.length-1
    while(hi>lo+1){const m=(lo+hi)>>1;if(this.lengths[m]<s)lo=m;else hi=m}
    return lerp(this.path[lo],this.path[hi],(s-this.lengths[lo])/(this.lengths[hi]-this.lengths[lo]||1))
  }
}
