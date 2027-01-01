import { seed } from './math'
import { begin,brushStroke,Brush,grain,makeCanvas,stroke,path,line,twinkle } from './pen'
import { gull } from './actors'

// A four-character carved masthead. Stroke widths taper independently of the type in the menus.
const title:number[][][][]=[
 [
  [[18,26,3],[25,28,6],[62,21,5.7],[77,20,8],[81,20,1]],
  [[5,48,2],[14,50,7],[40,45,6],[77,39,6],[87,39,9],[92,40,1]],
  [[39,2,2],[46,6,10],[48,10,9],[47,36,7],[46,76,8.7],[45,94,5],[45,99,1]],
  [[44,44,6],[34,60,10],[16,77,5],[1,86,.4]],
  [[50,44,3],[59,56,6],[79,71,11],[92,74,8],[99,74,.7]]
 ],
 [
  [[4,18,2],[8,23,9],[10,51,8],[11,70,6],[12,73,1]],
  [[8,22,3],[20,18,5],[35,14,7.8],[37,17,8.5],[35,45,8],[34,62,7],[32,68,2]],
  [[11,42,3],[26,37,6],[33,38,3]],
  [[11,63,3],[27,58,6],[34,58,5]],
  [[51,11,2],[55,17,9],[53,47,7.5],[48,70,6],[36,87,3.7],[26,94,.45]],
  [[54,16,3],[66,12,5],[84,9,7.5],[87,15,10],[86,48,8.7],[86,78,9.6],[83,90,10],[79,91,6],[66,81,.5]],
  [[54,35,3.5],[68,31,5.8],[78,31,2]],
  [[53,54,3.7],[68,50,5.4],[78,50,2]]
 ],
 [
  [[7,14,.5],[15,16,5],[36,11,6],[41,13,7],[37,44,6],[35,47,1]],
  [[1,31,1],[7,32,5],[29,28,5],[48,25,5],[50,26,1]],
  [[7,46,1],[16,47,5],[38,42,6],[41,42,2]],
  [[18,15,4],[20,23,7],[16,52,6.8],[9,67,5],[0,77,1]],
  [[15,58,2],[19,61,6],[20,83,5],[21,88,1]],
  [[18,60,2],[37,55,5.7],[42,57,7],[39,80,6],[37,84,1]],
  [[20,81,3],[34,78,5],[41,78,3]],
  [[51,8,1],[58,14,7],[63,23,4]],
  [[83,1,2],[83,7,10],[71,25,1.8]],
  [[46,33,.8],[53,34,5.5],[77,28,5.6],[91,27,6],[94,28,1]],
  [[50,49,1],[57,49,5.2],[82,44,6],[90,44,1]],
  [[44,68,.6],[51,68,5.5],[76,62,5.2],[94,60,6],[98,61,1]],
  [[67,31,5],[68,38,8],[68,79,8],[67,95,4],[67,99,.55]]
 ],
 [
  [[43,-1,2],[44,5,9],[35,15,1]],
  [[20,13,2],[25,17,8.6],[24,43,7],[23,62,6],[23,66,2]],
  [[25,17,3],[55,12,5.8],[73,11,6.9],[74,14,9],[69,37,7],[67,40,1]],
  [[24,26,2],[49,23,4.9],[57,24,2]],
  [[25,38,2.4],[47,34,5.3],[70,32,5]],
  [[24,49,3],[53,45,4.9],[85,42,6.7],[91,43,1]],
  [[23,61,4],[52,57,5],[86,54,7],[88,58,9],[83,79,8.5],[76,92,9],[71,92,5],[60,85,.6]],
  [[9,70,1],[11,76,7],[11,87,7],[17,87,6],[52,82,4.5]],
  [[31,61,3],[34,66,8],[32,84,6]],
  [[54,65,2],[57,70,7.6],[55,83,6],[53,86,2]]
 ]
]
export function masthead(canvas:HTMLCanvasElement){
  canvas.width=1600;canvas.height=460
  const c=canvas.getContext('2d')!
  c.scale(3.3,3.3);c.lineCap='round';c.lineJoin='round'
  for(let i=0;i<4;i++){
    begin(c,[8,120,229,344][i],[20,14,17,11][i],[.014,-.038,.012,-.012][i],1.055)
    for(const p of title[i])brushStroke(c,p,'#123b40')
    c.restore()
  }
  c.globalCompositeOperation='source-atop'
  grain(c,6,8,455,110,16800,436,1)
  c.globalCompositeOperation='destination-out'
  const rand=seed(73)
  for(let i=0;i<1100;i++){
    const x=rand()*453,y=rand()*123
    line(c,x,y,x+.15+rand()*1.45,y-rand()*.54,'#ffffff72',.17+rand()*.55)
  }
  c.globalCompositeOperation='source-over'
  begin(c,458,92,.042)
  path(c,'M-2 0L19 -1L20 24L0 25Z','#bc3d1f')
  stroke(c,'M1 2L17 1L18 21L2 22Z M9 4L9 18 M4 8Q8 2 15 7 M4 12L14 11 M5 17L7 14 M12 14L15 17','#f8db9b',1.4)
  c.restore()
}
export function seascape(c:Brush,t:number,cover:boolean,quiet:boolean){
  const r=seed(642)
  const horizon=cover?299:281
  for(let i=0;i<190;i++){
    const x=r()*1220,y=horizon+5+r()*(cover?310:150)
    if((cover&&x>766&&y>yLimit(x))||(!cover&&x>1042))continue
    const period=r()*2.9+1.3,theta=t*period+i*57.611
    const alpha=Math.max(0,Math.sin(theta)),w=2+r()*11,thick=.6+r()*1.45
    if(alpha<=.02)continue
    c.globalAlpha=alpha*(i%18===0?.95:.62)
    const px=x+Math.cos(theta*.4)*5,py=y+Math.sin(theta*.67)*2
    line(c,px,py,px+w*alpha,py-.46,'#fffbd6',thick)
    if(i%18===0)twinkle(c,px,py,alpha*6,'#fffde4')
  }
  c.globalAlpha=1
  if(quiet)return
  const x=(t*23+474)%1500-105
  for(let i=0;i<4;i++){
    const y=(cover?117:127)+i*4+Math.sin(t*.63+i)*11-Math.sin(i)*18
    begin(c,x-i*32,y,-.03,.47-i*.034,.28)
    gull(c,0,0,Math.sin(t*4.63+i),1)
    c.restore()
  }
  for(let j=0;j<(cover?9:3);j++){
    const k=(j*59+t*52)%850-41
    const h=cover?556:414
    const y=h+Math.sin(j+t*1.8)*19-(k*.193+j*7)%122
    begin(c,k,y,t*2+j,Math.cos(t*4+j),1)
    path(c,'M-6 0Q0 -3 7 -2Q2 2 -6 0','#ffedc9bf')
    c.restore()
  }
}
function yLimit(x:number){return x<816?600:260}
export function paperTile(){
  const c=makeCanvas(220,190)
  grain(c,0,0,220,190,25750,79,.82)
  return c.canvas
}
