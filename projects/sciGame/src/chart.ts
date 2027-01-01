import {Sim} from './sim'
import {pt,Pt,dist,TAU,seed,clamp} from './math'
import {mapA,mapB,mapRocks,mapOrigin} from './world'
import {begin,ink,stroke,line,makeCanvas,drawText,oval,path,Brush,grain,dot} from './pen'

const old='#154c50',later='#ae3824'
const spots=[...mapRocks,mapA,mapB].map(p=>pt(p.x+mapOrigin.x,p.y+mapOrigin.y))
export function island(c:Brush,i:number,x:number,y:number,col:string,outline=false,scale=1){
  const rng=seed(i*55681+28)
  const points:Pt[]=[]
  const a=rng()*1.52-.82
  begin(c,x,y,a,scale)
  const w=[35,51,43,33,59,45,54][i]
  const h=[27,21,29,41,27,30,33][i]
  for(let j=0;j<34;j++){
    const f=j*TAU/34,r=.84+rng()*.25+.13*Math.sin(4*f+2*i)
    points.push(pt(Math.cos(f)*w*r,Math.sin(f)*h*r))
  }
  function rock(s:number){
    c.beginPath()
    points.forEach((p,k)=>k?c.lineTo(p.x*s,p.y*s):c.moveTo(p.x*s,p.y*s))
    c.closePath()
  }
  if(!outline){
    c.strokeStyle=col+'61';c.lineWidth=1.25
    rock(1.33);c.stroke();rock(1.18);c.stroke()
  }
  c.save();rock(1)
  c.fillStyle=col+(outline?'17':'39');c.fill()
  c.lineWidth=outline?3.1:2.6;c.strokeStyle=col;c.stroke();c.clip()
  if(!outline){
    for(let j=0;j<60;j++){
      const x1=rng()*w*2-w,y1=rng()*h*2-h
      line(c,x1,y1,x1-6,y1+5,col+'65',1.4)
    }
    for(let j=0;j<4;j++){
      const px=-w*.45+j*w*.29,py=(rng()-.5)*h*.78
      begin(c,px,py,-a,.85)
      path(c,'M-16 10L-2 -10L5 -2L9 -6L16 10L7 6L1 10L-9 6Z','#ebdda6',col,1.5)
      path(c,'M-2 -10L2 5L16 9L9 -6L5 -2Z',col)
      c.restore()
    }
  }
  c.restore()
  if(!outline){
    for(let j=0;j<5;j++)oval(c,w+rng()*10,-h*.5+rng()*h,1.7+rng()*1.5,1+rng()*2,col)
  }
  c.restore()
}
export function compass(c:Brush,x:number,y:number,scale=1){
  begin(c,x,y,0,scale)
  for(const r of [24,27,53,57])oval(c,0,0,r,r,undefined,old+'c0',1.3)
  for(let i=0;i<32;i++){
    begin(c,0,0,i*TAU/32)
    line(c,0,46,0,52,ink,.9)
    if(i%4===0){
      const h=i%8?37:68
      path(c,'M-7 0L0 -'+h+'L7 0Z','#f5dd9c',ink,1.6)
      path(c,'M0 0L0 -'+h+'L7 0Z',i?old:later)
    }
    c.restore()
  }
  dot(c,0,0,6,later);drawText(c,'北',0,-85,23,old)
  c.restore()
}
function makePaper(overlay:boolean){
  const c=makeCanvas(838,488,1.65)
  const col=overlay?later:old
  const rng=seed(548)
  c.translate(419,244)
  c.beginPath();c.moveTo(-400,-223)
  for(let x=-400;x<=400;x+=5)c.lineTo(x,-228+rng()*3)
  for(let y=-228;y<=228;y+=6)c.lineTo(398+rng()*2,y)
  for(let x=400;x>=-400;x-=4)c.lineTo(x,226+rng()*4)
  for(let y=228;y>=-228;y-=5)c.lineTo(-400+rng()*3,y)
  c.closePath()
  c.shadowColor='#3b201b45';c.shadowOffsetY=6;c.shadowBlur=10
  c.fillStyle=overlay?'#f7d59d48':'#efe0b7';c.fill();c.shadowColor='transparent'
  c.strokeStyle=col+'88';c.lineWidth=1.85;c.stroke()
  if(!overlay){
    grain(c,-398,-225,796,450,54230,142)
    for(let j=-9;j<=9;j++)line(c,j*40,-210,j*40,210,'#5d765333',1)
    for(let j=-5;j<=5;j++)line(c,-379,j*40,379,j*40,'#5d765333',1)
    for(let j=0;j<189;j++){
      const x=-343+rng()*675,y=-188+rng()*386
      stroke(c,'M'+x+' '+y+'q5 -4 10 0t11 0','#16545e62',1.12)
    }
    for(let j=0;j<2;j++){
      c.lineWidth=1.4+j*.23;c.strokeStyle=old
      c.strokeRect(-383+j*5,-215+j*5,766-j*10,430-j*10)
    }
    compass(c,-301,103,.69)
    drawText(c,'春',-329,-167,38,col,'left')
    drawText(c,'初八',-330,-132,18,col,'left')
    drawText(c,'沿 岸 測 繪',306,179,18,old)
    for(let j=0;j<3;j++)line(c,245+30*j,152,275+30*j,152,j===1?'#f3dbab':ink,5)
  }else{
    c.lineWidth=1.15;c.strokeStyle='#9c421a89';c.setLineDash([6,5]);c.strokeRect(-374,-206,748,412);c.setLineDash([])
    drawText(c,'秋',330,-167,38,col,'right')
    drawText(c,'初八',330,-132,18,col,'right')
  }
  for(let i=0;i<6;i++){
    const p=mapRocks[i];island(c,i,p.x,p.y,col,overlay)
  }
  const extra=overlay?mapB:mapA
  island(c,6,extra.x,extra.y,col,overlay)
  for(let i=0;i<4;i++){
    begin(c,(i%2?1:-1)*366,(i<2?-1:1)*197)
    oval(c,0,0,6,6,undefined,col,1.75)
    line(c,-11,0,11,0,col,1.5);line(c,0,-11,0,11,col,1.5)
    c.restore()
  }
  return c.canvas
}
export class Chart{
  root:HTMLElement
  private ctx:Brush
  private under=makePaper(false)
  private sheet=makePaper(true)
  private point:Pt|null=null
  private selected=-1
  private tip=''
  private mapWorld=(ev:PointerEvent)=>{
    const r=this.ctx.canvas.getBoundingClientRect()
    return pt((ev.clientX-r.x)/r.width*1280,(ev.clientY-r.y)/r.height*720)
  }
  constructor(private g:Sim,root:HTMLElement,public leave:()=>void){
    this.root=root
    const cn=root.querySelector('canvas')!
    this.ctx=cn.getContext('2d')!
    this.ctx.scale(cn.width/1280,cn.height/720);this.ctx.lineCap=this.ctx.lineJoin='round'
    cn.onpointerdown=e=>{
      cn.setPointerCapture(e.pointerId);this.point=this.mapWorld(e);this.tip=''
      this.selected=-1
      if(this.g.save.chart===2){
        this.selected=spots.findIndex(p=>dist(p,this.point!)<75)
        this.choose()
      }
    }
    cn.onpointermove=e=>{
      if(this.point&&this.g.save.chart===1){
        const p=this.mapWorld(e)
        this.adjust(p.x-this.point.x,p.y-this.point.y,0);this.point=p
      }else if(this.g.save.chart===2){
        this.selected=spots.findIndex(p=>dist(p,this.mapWorld(e))<71)
        this.draw()
      }
    }
    cn.onpointerup=cn.onpointercancel=()=>{this.point=null}
    root.querySelectorAll<HTMLButtonElement>('[data-rot]').forEach(b=>b.onclick=()=>this.adjust(0,0,Number(b.dataset.rot)*6))
    root.querySelector<HTMLButtonElement>('[data-map-back]')!.onclick=leave
    root.querySelector<HTMLButtonElement>('[data-map-help]')!.onclick=()=>{
      if(this.g.save.chart===1){
        const {rot,x,y}=this.g.map
        if(Math.abs(rot)>3)this.adjust(0,0,-rot)
        else this.adjust(-x*.65,-y*.65,0)
      }else if(!this.g.chartDone){this.selected=6;this.tip='這兩個孤零零的輪廓，形狀一樣。'}
      this.draw()
    }
    this.draw()
  }
  private adjust(x:number,y:number,a:number){
    if(this.g.save.chart!==1)return
    this.g.adjustMap(x,y,a)
    if(a)this.g.cues.sound('paper')
    this.tip='';this.draw()
  }
  private choose(){
    if(this.g.save.chart!==2)return
    if(this.selected===-1){this.tip='找找海圖上只有一種顏色的島。'}
    else{
      this.g.markIsland(this.selected>=6)
      this.tip=this.g.chartDone?'':'兩條海岸線疊在一起。這座島沒搬家。'
    }
    this.draw()
  }
  key(code:string){
    const dx=+(code==='ArrowRight'||code==='KeyD')-+(code==='ArrowLeft'||code==='KeyA')
    const dy=+(code==='ArrowDown'||code==='KeyS')-+(code==='ArrowUp'||code==='KeyW')
    if(this.g.chartDone&&(code==='Space'||code==='Enter'||code==='KeyF')){this.leave();return}
    if(this.g.save.chart===1){
      this.adjust(12*dx,12*dy,6*(+(code==='KeyE')-+(code==='KeyQ')))
    }
    else if(!this.g.chartDone){
      if(code==='Space'||code==='Enter'||code==='KeyF')this.choose()
      else if(dx||dy){
        this.selected=(Math.max(-1,this.selected)+8+dx+dy)%8;this.draw()
      }
    }
  }
  draw(){
    const c=this.ctx,m=this.g.map,k=this.g.save.chart
    c.clearRect(0,0,1280,720)
    begin(c,mapOrigin.x,mapOrigin.y)
    c.drawImage(this.under,-419,-244,838,488)
    begin(c,m.x,m.y,m.rot*Math.PI/180)
    c.drawImage(this.sheet,-419,-244,838,488)
    c.restore();c.restore()
    if(k===2&&this.selected>=0){
      const p=spots[this.selected]
      oval(c,p.x,p.y,64,62,undefined,'#fff3c6',8)
      oval(c,p.x,p.y,65,62,undefined,ink,3)
    }
    if(k===3){
      const p=spots[6],q=spots[7]
      for(const h of [p,q])oval(c,h.x,h.y,60,57,undefined,later,2.1)
      c.setLineDash([5,8])
      stroke(c,'M'+p.x+' '+p.y+'Q630 466 682 380',later,3)
      c.setLineDash([])
      path(c,'M666 384L688 373L685 395Z',later)
    }
    const get=(s:string)=>this.root.querySelector<HTMLElement>(s)!
    get('.map-actions').hidden=k!==1
    get('[data-map-help]').hidden=k===3
    get('.chart-title').textContent=['','把兩張海圖疊在一起','哪座島換了位置？','兩張海圖，都沒有畫錯。'][k]
    get('.map-instruction').textContent=this.tip||['','拖動秋圖或用方向鍵。轉正紙張，對齊四角的記號。','點選那座島，或用方向鍵選擇、空白鍵確認。','從春到秋，第七座島往東北移了。回到棧橋看看。'][k]
    get('[data-map-back]').textContent=k===3?'回到棧橋':'先收起來'
    get('[data-map-help]').textContent=k===2?'仔細看':Math.abs(m.rot)>3?'只轉正':'靠近一點'
    get('.map-angle').textContent=clamp(m.rot,-35,35)+'°'
    this.ctx.canvas.style.cursor=k===1?'move':k===2?'pointer':'default'
  }
}
