import {TAU,Pt,seed,roundPath} from './math'
export type Brush=CanvasRenderingContext2D
export type Dye=string|CanvasGradient|CanvasPattern
export const ink='#143841', cream='#fff0c6', red='#bf3d24'
export function path(c:Brush,p:string|Path2D,fill?:Dye,stroke?:Dye,w=1){
  const outline=typeof p==='string'?new Path2D(p):p
  if(fill){c.fillStyle=fill;c.fill(outline)}
  if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(outline)}
}
export function oval(c:Brush,x:number,y:number,rx:number,ry:number,color?:Dye,stroke?:Dye,w=1,angle=0){
  c.beginPath();c.ellipse(x,y,rx,ry,angle,0,TAU)
  if(color){c.fillStyle=color;c.fill()}
  if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
}
export function dot(c:Brush,x:number,y:number,r:number,fill:Dye){
  c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
}
export function line(c:Brush,x:number,y:number,xx:number,yy:number,col:Dye,w=1){
  c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(xx,yy);c.stroke()
}
export function stroke(c:Brush,p:string,col:Dye=ink,w=1){path(c,p,undefined,col,w)}
export function begin(c:Brush,x:number,y:number,angle=0,sx=1,sy=sx){
  c.save();c.translate(x,y);if(angle)c.rotate(angle);if(sx!==1||sy!==1)c.scale(sx,sy)
}
export function grad(c:Brush,x:number,y:number,x2:number,y2:number,...colors:string[]){
  const g=c.createLinearGradient(x,y,x2,y2);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
}
export function glow(c:Brush,x:number,y:number,r:number,col:string){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');dot(c,x,y,r,g)
}
export function drawText(c:Brush,text:string,x:number,y:number,size=17,col=ink,align:CanvasTextAlign='center',weight=500){
  c.font=weight+' '+size+'px "Kaiti TC","BiauKai","Songti TC","Noto Serif CJK TC",serif'
  c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';c.fillText(text,x,y)
}
export function twinkle(c:Brush,x:number,y:number,r=7,color=cream){
  begin(c,x,y,0,r,r)
  path(c,'M0 -1 Q.06 -.12 .83 0 Q.06 .08 0 1 Q-.1 .08 -.83 0 Q-.1 -.08 0 -1',color)
  c.restore()
}
export function makeCanvas(w:number,h:number,scale=1){
  const canvas=document.createElement('canvas')
  canvas.width=Math.ceil(w*scale);canvas.height=Math.ceil(h*scale)
  const c=canvas.getContext('2d')!
  c.scale(scale,scale);c.lineJoin=c.lineCap='round'
  return c
}
export function grain(c:Brush,x:number,y:number,w:number,h:number,n:number,id:number,amt=1){
  const r=seed(id)
  c.save()
  for(let i=0;i<n;i++){
    c.globalAlpha=r()*.22*amt;c.fillStyle=r()<.5?'#fff3cb':'#172c30'
    c.fillRect(x+r()*w,y+r()*h,.25+r()*.84,.23+r()*.65)
  }
  c.restore()
}
export function lineThrough(c:Brush,points:Pt[],color:string,w=1){
  c.beginPath();c.moveTo(points[0].x,points[0].y)
  for(let i=1;i<points.length;i++)c.lineTo(points[i].x,points[i].y)
  c.strokeStyle=color;c.lineWidth=w;c.stroke()
}
export function brushStroke(c:Brush,points:number[][],col:string){
  const p=roundPath(points.map(([x,y])=>({x,y})),false,9)
  const r=seed(points[0][1]*147+points[0][0])
  const a:Pt[]=[],b:Pt[]=[]
  for(let i=0;i<p.length;i++){
    const from=p[Math.max(i-1,0)],to=p[Math.min(i+1,p.length-1)]
    const angle=Math.atan2(to.y-from.y,to.x-from.x)
    const f=i/9,j=Math.min(Math.floor(f),points.length-2)
    const width=(points[j][2]*(1-f+j)+points[j+1][2]*(f-j))*.5
    const u=Math.cos(angle),v=Math.sin(angle)
    const sample=(d:number)=>({x:p[i].x-v*d,y:p[i].y+u*d})
    a.push(sample(width+r()*.47));b.push(sample(-width-r()*.45))
  }
  c.beginPath();c.moveTo(a[0].x,a[0].y)
  for(const q of [...a,...b.slice().reverse()])c.lineTo(q.x,q.y)
  c.closePath();c.fillStyle=col;c.fill()
  for(const side of [a,b]){
    for(let k=0;k<4;k++){
      const j=Math.floor(r()*p.length*.74)
      const offset=k*.43
      lineThrough(c,side.slice(j,Math.ceil(j+2+r()*(p.length-j))).map(t=>({x:t.x+offset,y:t.y-offset})),col+'99',.24+r()*.42)
    }
  }
}
