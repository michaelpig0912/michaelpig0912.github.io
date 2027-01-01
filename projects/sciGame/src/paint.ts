import {Sim,front,pickup,frame} from './sim'
import {W,H,pt,Pt,seed,TAU,clamp,Route} from './math'
import {art,backwash,lanes,cave,cliff,crabRoutes,exit,fork,resting,sluices,inShade,walkable} from './world'
import {begin,ink,cream,stroke,oval,path,line,drawText,twinkle,glow,Brush,makeCanvas,lineThrough} from './pen'
import {crab,explorer,shade,flower,shell,gull,glass,floatPos} from './actors'
import {paperTile,seascape} from './title'
import {instruments,voices} from './duet'

const sand='#fff4cd'
const dark='#153636'
function pulse(c:Brush,p:Pt,t:number,r:number,color=sand){
  for(let i=0;i<2;i++){
    const f=(t*.6+.5*i)%1
    c.save();c.globalAlpha=(1-f)*.9
    oval(c,p.x,p.y,r*(.44+f),r*.48*(.44+f),undefined,color,2.1-f)
    c.restore()
  }
}
function current(c:Brush,route:Route,t:number,k:number,flash=false){
  const n=route.path.length,colors=['#fff7d1','#fffbe5','#cee4c3','#176472']
  const rng=seed(7718)
  c.save()
  c.globalAlpha=k
  lineThrough(c,route.path,'#00779224',36)
  lineThrough(c,route.path,'#96dabc58',30)
  for(let j=0;j<Math.ceil(route.total/10);j++){
    const speed=38+40*rng()
    const s=(t*speed+2985*rng())%route.total
    const p=route.point(s),v=route.point(s+4)
    const angle=Math.atan2(v.y-p.y,v.x-p.x)
    begin(c,p.x,p.y,angle)
    const y=(rng()-.5)*40
    const amp=.25+.75*Math.sin(s/route.total*Math.PI)
    c.globalAlpha=k*amp*(.25+rng()*.7)
    if(j%14===0){
      begin(c,0,y,.13*Math.sin(j+t))
      path(c,'M-5 0 Q3 -6 13 0Q6 5 -5 0','#73853a','#274f2f',1)
      stroke(c,'M-7 0L9 0','#d8d976',1);c.restore()
    }else if(j%6===0){
      oval(c,0,y,2.8,2,undefined,'#ffffdc',1.4)
    }else line(c,0,y,4+rng()*19,y+.6,colors[j%4],.7+rng()*1.56)
    c.restore()
  }
  if(flash&&n>1){
    for(let i=0;i<3;i++){
      const s=(t*84+i*13)%route.total
      const p=route.point(s),v=route.point(s+3)
      begin(c,p.x,p.y,Math.atan2(v.y-p.y,v.x-p.x))
      stroke(c,'M-6 -5L1 0L-6 5','#ffeeb8',2.5);c.restore()
    }
  }
  c.restore()
}
function ripples(c:Brush,g:Sim,t:number){
  const a=g.area
  const rand=seed(975+a)
  const base=a===2?215:312
  const num=a===1?74:171
  for(let i=0;i<num;i++){
    const u=rand()*W,x=u+Math.sin(t+u)*3.2
    const y=a===1?546+66*rand()-Math.sin(x/123)*38:base+rand()*(a===2?285:205)+Math.sin(x/78)*52
    const phi=t*(1.8+rand())+i*42.8
    const v=Math.max(0,Math.sin(phi)), w=rand()*10+1
    if(v<.18)continue
    c.globalAlpha=v*(i%18?.45:.9)
    line(c,x,y,x+v*w,y-.7,'#fffed5',1.15)
    if(i%18===0)twinkle(c,x,y,3+v*3)
  }
  c.globalAlpha=1
  if(a===1){
    const at=(x:number)=>508+38*Math.cos((x-473)/218)-Math.sin(x/57)*11
    for(let k=0;k<2;k++){
      const layer=(t/10+k*.5)%1
      const opacity=.18+.14*Math.cos((layer-.35)*TAU)
      c.globalAlpha=opacity
      const edge=(x:number)=>at(x)+Math.sin(layer*TAU+x*.0017)*31+k*9
      c.fillStyle='#2c9c9b';c.beginPath()
      for(let x=0;x<=W;x+=8)c.lineTo(x,edge(x))
      c.lineTo(W,H);c.lineTo(0,H);c.closePath();c.fill()
      c.globalAlpha=opacity*1.6
      for(let i=0;i<300;i++){
        const x=rand()*W,y=edge(x)+rand()**2*45
        oval(c,x,y,rand()*11+.8,rand()*1.75+.32,'#fffee0')
      }
    }
    c.globalAlpha=1
  }
  if(a!==1){
    for(let i=0;i<5;i++){
      const t1=t*.57+i*1.37
      const x=(t*30+100*i+271)%(W+260)-130
      const y=383+105*Math.sin(x*.008+i*.12)+Math.sin(t1*3)*12+i*19
      const w=Math.sin(t1*13)
      begin(c,x,y,Math.cos(x*.008)*.69,.9+Math.sin(i)*.2)
      oval(c,0,0,10,2.85,'#254a4854')
      path(c,'M-7 0L-15 '+(w*3-3.8)+'L-14 '+(w*3+2.7)+'Z','#24474959')
      line(c,4,-2.4,0,-2.4,'#fff9c573',1.2);c.restore()
    }
  }
}
function naturalShade(c:Brush){
  c.save()
  c.globalCompositeOperation='multiply'
  c.beginPath()
  c.moveTo(190,156);c.lineTo(231,239);c.lineTo(259,276)
  for(let x=275;x<=974;x+=5)c.lineTo(x,cliff(x)+22+2*Math.sin(x*.17))
  c.lineTo(994,320);c.lineTo(1050,273);c.lineTo(1102,244);c.lineTo(1040,148)
  const shade=c.createLinearGradient(0,162,0,302)
  shade.addColorStop(0,'#17445700');shade.addColorStop(.52,'#14465548');shade.addColorStop(1,'#123b4a80')
  c.fillStyle=shade;c.fill()
  c.restore()
  const r=seed(46)
  for(const [index,p] of resting.slice(1,4).entries()){
    const k=p.x===fork.x?1.14:.98
    begin(c,p.x,p.y,0,k)
    oval(c,3,0,51,26,'#18374c55')
    for(let i=0;i<32;i++){
      const x=r()*86-79,y=r()*19-7
      oval(c,x,y,r()*5+.36,r()*1.86+.24,i%5?'#62481f52':'#fff0b988')
    }
    begin(c,-28,-24,[-.24,.09,-.12][index],[1,.91,1.14][index],[1.06,.78,.86][index])
    path(c,'M-39 15L-36 -9L-19 -23L16 -19L31 6L20 16L-10 23Z','#264a46','#1e4245',1.5)
    path(c,'M-39 15L-36 -9L-19 -23L16 -19L3 -5L-15 1L-22 14Z','#647154')
    path(c,'M-35 -10L-19 -23L16 -19L0 -13L-10 -7Z','#ebb673')
    stroke(c,'M-33 5L-17 -4L2 -10 M-24 14L-19 5L-12 2 M6 -8L19 10L27 5','#96a170',1.7)
    stroke(c,'M-7 18L0 4 M7 -1L17 14 M22 2L26 9','#142e36',2)
    for(let j=0;j<43;j++){
      const x=r()*39-24,y=r()*25-11
      line(c,x,y,x+r()*3.5-1.25,y-r()*5.3,j%3?'#0b2b344a':'#e9d97992',r()*2.1+.5)
    }
    for(let j=0;j<10;j++){
      const x=r()*23-17,y=r()*9-9-x*.28
      oval(c,x,y,1+r()*1.9,1+r()*1.43,'#35544a','#dfc18e',.86)
    }
    c.restore();c.restore()
  }
}
function lightHouse(c:Brush,g:Sim,t:number){
  for(let j=0;j<17;j++){
    const x=437+26*j
    const y=251-j*4.6+Math.sin(j*.75)*6
    let progress=0
    for(const r of g.echo){
      const d=t-r.at
      const t0=d-Math.abs(x-r.x)*.0021
      if(t0<0||t0>1.35)continue
      if(r.small&&(x<814||x>895)||!r.small&&x>805)continue
      progress=Math.max(progress,Math.sin(t0/1.35*Math.PI))
    }
    if(!progress)continue
    c.save();c.globalAlpha=progress
    c.globalCompositeOperation='screen'
    glow(c,x,y,42,'#fbca78d0')
    oval(c,x,y,7,3,'#fff6b1')
    for(let h=0;h<12;h++){
      const v=Math.sin(j*h+h*7+t)
      line(c,x+v*16,y-8-v*11,x+v*16+2,y-11-v*11,'#fff9c4',1.7)
      const y2=303+h*9, x2=x+Math.cos(j+h*69)*10
      line(c,x2,y2,x2+5+v*5,y2,'#ffe39a99',1.4)
    }
    c.restore()
  }
  for(const r of g.echo){
    const d=t-r.at
    if(d<0||d>2)continue
    const x=r.x,y=r.small?267:213
    c.save();c.globalAlpha=clamp(Math.sin(d/2*Math.PI)*1.7)
    const l=r.small?.7:1
    begin(c,x,y,-.38,l)
    glow(c,0,0,74,'#ffeb95bd')
    path(c,'M-9 -17A18 18 0 1 0 16 4 A17 17 0 0 1 -9 -17','#fffed1')
    c.restore()
    for(let j=0;j<3;j++){
      const k=clamp(d*.65-j*.11)
      c.globalAlpha=1-k
      oval(c,x,286,10+k*145,1+k*12,undefined,'#fff4bf',2.2-1.5*k)
    }
    c.restore()
  }
}

function stageMusic(c:Brush,g:Sim){
  const duo=g.concert!
  const {clock:t}=g
  const soft=g.options.soft
  instruments.forEach((p,i)=>{
    const struck=duo.events.filter(e=>e.n===i&&e.from==='hand').pop()
    const k=struck?clamp(1-(t-struck.t)*1.9):0
    const bob=soft?0:k*Math.sin(k*Math.PI)*22
    const shine=k*.8+.2
    oval(c,p.x,p.y+4,62,20,'#73402b52')
    begin(c,p.x,p.y+2,0,1,.33)
    c.setLineDash([7,6])
    oval(c,0,0,55+10*k,52+10*k,undefined,'#fff7c1',3.6)
    c.restore()
    glow(c,p.x,p.y-2,84,'#fffcca88')
    shell(c,pt(p.x,p.y-bob),2.1+shine*.22,true,i)
    twinkle(c,p.x+25,p.y-30-bob,shine*9,'#fffed3')
  })
  for(const e of duo.events){
    const life=t-e.t
    if(life<0||life>1.98)continue
    const coda=e.from==='last',from=e.from==='hand'
    const pos=coda?pt(958,292):voices[e.n],q=instruments[e.n]
    if(from){
      if(life>1.1||soft)continue
      const u=clamp(life/.96)
      for(let i=0;i<12;i++){
        const v=u-i*.019
        if(v<=0||v>1)continue
        const x=q.x+(pos.x-q.x)*v+Math.sin(v*Math.PI)*28
        const y=q.y-10-(q.y-pos.y)*v-42*Math.sin(v*Math.PI)
        twinkle(c,x,y,(1-i/13)*6,'#fffada')
      }
    }else{
      const {x,y}=pos
      const v=clamp(life/1.9)
      c.save();c.globalAlpha=(1-v)*.93
      const spread=coda?96:139
      for(let j=0;j<(coda?2:e.n+1);j++){
        const u=soft?.68:Math.max(.04,v-.157*j)
        oval(c,x,coda?y+6:289,17+spread*u,2+14*u,undefined,ink,3.5-u)
        oval(c,x,coda?y+5:288,17+spread*u,2+14*u,undefined,'#fff5ce',2.7-u)
      }
      if(coda){
        for(let j=0;j<23;j++){
          const a=j*11.02
          const up=soft?.47:clamp(life*1.18)
          const px=x+Math.sin(a)*34*up,py=y-4-(42+28*Math.sin(j))*(1-(up*2-1)**2)
          if(life<1.12)twinkle(c,px,py,1.8+j%5,'#fffbd3')
        }
      }else{
        glow(c,x,y,89,'#ffec95e1')
        for(let j=0;j<=e.n;j++){
          const px=x+(j-e.n*.5)*24
          twinkle(c,px,y-10+Math.sin(j*8.4)*6,14,'#fffbea')
        }
        for(let j=0;j<18;j++){
          const px=x+Math.sin(j*54.79)*11,py=297+4.5*j
          line(c,px,py,px+10+Math.sin(j*.7)*11,py-1,'#fffbca',1.85)
        }
      }
      c.restore()
    }
  }
}
function hint(c:Brush,p:Pt,t:number){
  const bob=Math.cos(t*2.6)*3
  begin(c,p.x,p.y)
  pulse(c,pt(),t,36)
  for(let i=0;i<2;i++){
    begin(c,-7+i*14,i?-6:5,i?.18:-.2)
    oval(c,0,-1,4.2,7.2,'#fff4cfcc',dark,1.4)
    oval(c,0,9,3.8,2.45,'#fff4cfcc',dark,1.4)
    c.restore()
  }
  begin(c,0,bob-19)
  path(c,'M-10 -9L0 0L10 -9Z','#fff5ca',dark,1.45)
  c.restore();c.restore()
}
function exithint(c:Brush,p:Pt,t:number,face=0){
  pulse(c,p,t,34)
  begin(c,p.x,p.y-16+Math.cos(t*2.8)*4,face)
  stroke(c,'M-8 -6L0 2L8 -6M-6 -14L0 -8L6 -14',dark,5)
  stroke(c,'M-8 -6L0 2L8 -6M-6 -14L0 -8L6 -14',sand,2.5)
  c.restore()
}
function renderFx(c:Brush,g:Sim,first:boolean){
  for(const m of g.fx){
    const back=['wave','trail','sand'].includes(m.kind)
    if(back!==first)continue
    const v=m.time/m.duration,p=m.pos
    c.save();c.globalAlpha=clamp(1-v)
    if(m.kind==='spray'){
      oval(c,p.x,p.y-6,m.k,m.k*1.45,'#fff8d3','#347e8c8f',.8)
    }else if(m.kind==='sand'){
      oval(c,p.x,p.y,6,3,'#79471559',undefined,0,m.k*.18)
    }else if(m.kind==='ring'||m.kind==='tone'){
      const radius=18+v*57
      oval(c,p.x,p.y,radius,radius*.52,undefined,'#fffae0',3-1.5*v)
      for(let i=0;i<7;i++){
        const a=i*TAU/7
        twinkle(c,p.x+Math.cos(a)*radius,p.y-28+Math.sin(a)*radius*.69,6-v*3)
      }
    }else{
      const radius=(11+v*24)*m.k
      oval(c,p.x,p.y,radius,radius*.42,undefined,'#fff9d6be',1.6-v)
      if(m.kind==='wave')oval(c,p.x,p.y,radius*.82,radius*.35,undefined,'#126c7652',1)
    }
    c.restore()
  }
}
// A drifting blade of seagrass shows where the water goes. Only the leaf
// moves during the hint, so asking for it cannot solve a gate on its own.
function seagrass(c:Brush,g:Sim){
  const id=g.ballId
  if(id>2||g.ballMode!=='idle'||!g.activeHint&&g.quiet<12&&!g.loops)return
  const route=lanes[id]
  const hold=id===0?32:id===1?83:42
  const elapsed=g.activeHint?18-g.guideTime:g.clock
  const v=elapsed%3.9
  const d=g.options.soft?hold:Math.min(hold,v*84)+(id?Math.max(0,v-1.49)*78:0)
  const pos=route.point(d),next=route.point(d+6)
  const a=Math.atan2(next.y-pos.y,next.x-pos.x)
  const twist=g.options.soft?0:Math.sin(v*4)*.31
  c.save();c.globalAlpha=g.options.soft?1:clamp(Math.min(v*5,(3.9-v)*2))
  begin(c,pos.x,pos.y-4,a+twist)
  glow(c,0,0,25,'#fff7aabc')
  path(c,'M-16 1Q-7 -14 13 -1Q2 9 -16 1','#d09820','#404323',1.65)
  stroke(c,'M-20 2Q-9 -1 10 0M-4 -1L1 -4M-3 -1L3 2','#fff2aa',1.2)
  c.restore()
  if(v>1&&v<1.5||g.options.soft)twinkle(c,pos.x+9,pos.y-13,6,'#fffadc')
  c.restore()
}
function gutter(c:Brush,g:Sim){
  const t=g.clock,id=g.ballId
  if(id===3){pulse(c,pt(145,145),t,44);return}
  const fx=g.options.soft?0:t
  if(id>0)current(c,backwash[id-1],fx,.69,g.ballMode==='loop')
  current(c,lanes[id],fx,1,g.ballMode==='go')
  if(g.ballMode==='idle'){
    const look=g.activeHint||g.quiet>17
    const {fold,keep}=sluices[id]
    for(const i of fold){
      const f=g.blooms[i]
      if(f.closed>.72||look){
        const r=31+Math.sin(t*3)*2
        oval(c,f.x,f.y,r,r*.49,undefined,f.closed>.72?'#ffe9a3':'#1648539b',2.2)
      }
    }
    if(keep!==-1){
      const b=g.blooms[keep]
      if(look||g.loops||id===2){
        glow(c,b.x,b.y-13,51,'#ffcc54a9')
        if(!b.shaded)twinkle(c,b.x,b.y-54,6+Math.sin(4*t)*1.8)
      }
    }
  }
}
function target(c:Brush,p:Pt,time:number){
  begin(c,p.x,p.y,0,1,.6)
  for(let i=0;i<4;i++){
    const t=i*TAU/4+time
    c.beginPath();c.arc(0,0,15,t,t+.93);c.strokeStyle='#173940d8';c.lineWidth=3;c.stroke()
    c.strokeStyle=cream;c.lineWidth=1.74;c.stroke()
  }
  c.restore()
}
function markers(c:Brush,g:Sim,t:number){
  if(g.canGo){
    if(g.area===0)exithint(c,exit,t,-Math.PI/2)
    if(g.area===1)exithint(c,cave,t)
    if(g.area===2)exithint(c,pt(148,150),t)
  }
  if(g.area===3){
    if(g.concert)return
    if(!g.canRead){glass(c,pickup,t,.95);exithint(c,pt(pickup.x,pickup.y-42),t)}
    else if(!g.chartDone)exithint(c,pt(frame.x+115,322),t)
    else if(!g.nearEnd)exithint(c,front,t)
  }
  if(g.guideTime>0&&g.helper){
    const ft=walkable(g.area,g.helper)
    hint(c,ft,t)
  }
  if(g.target)target(c,g.target,t)
}
export function initPainting(imgs:Record<string,HTMLImageElement>){
  const tile=paperTile()
  const layer=makeCanvas(W,H,1.5)
  const texture=layer.createPattern(tile,'repeat')!
  let cached:number|undefined
  function prime(id:number){
    if(cached===id)return
    cached=id
    layer.drawImage(imgs[id<0?'key':art[id]],0,0,W,H)
    if(id===1)naturalShade(layer)
    const v=layer.createRadialGradient(640,350,350,640,350,768)
    v.addColorStop(0,'#032b3400');v.addColorStop(1,'#05252c32')
    if(id>=0){layer.fillStyle=v;layer.fillRect(0,0,W,H)}
  }
  function title(c:Brush,time:number,soft:boolean){
    prime(-1)
    c.drawImage(layer.canvas,0,0,W,H)
    seascape(c,soft?0:time,true,soft)
  }
  function game(c:Brush,g:Sim){
    const t=g.clock,a=g.area,soft=g.options.soft,u=g.u
    prime(a);c.drawImage(layer.canvas,0,0,W,H)
    const decorative=soft?0:t
    if(a===3)seascape(c,decorative,false,soft)
    else ripples(c,g,decorative)
    if(a===1&&!g.route&&g.save.stage===3){
      for(const i of [1,2]){
        const q=crabRoutes[i].point(88)
        pulse(c,q,t,32)
        begin(c,q.x+30,q.y-11)
        path(c,'M-28 -15L29 -15L32 12L-27 15Z','#fff1ccea')
        drawText(c,i===1?'岩蔭':'近路',1,0,17,ink)
        c.restore()
      }
    }
    if(a===2)gutter(c,g)
    if(a===3){
      lightHouse(c,g,t)
      if(g.concert)stageMusic(c,g)
    }
    if(g.bird>=0){
      c.save();c.globalAlpha=.48
      gull(c,g.birdPos.x,g.birdPos.y,Math.sin(t*5),2.1,true);c.restore()
    }
    if(g.shell){
      const s=g.shell
      shell(c,s,1.14,g.hasShell,a)
      if(!g.hasShell){
        const v=Math.sin(decorative*2.8)
        if(v>.4||soft)twinkle(c,s.x-9,s.y-15,soft?5:v*6.3)
      }
      if(g.shellPulse>0)pulse(c,s,t,42)
    }
    renderFx(c,g,true)
    const sx=g.p.x,sy=g.p.y
    begin(c,sx,sy,.38)
    oval(c,26,0,49,16,'#0e384573')
    c.restore()
    shade(c,u,t)
    const lineup:{z:number;draw:()=>void}[]=[]
    g.blooms.forEach((b,i)=>{
      lineup.push({z:b.y,draw:()=>{
        const angle=a===2&&g.ballId<3&&sluices[g.ballId].keep===i&&g.deflect>0&&!soft?Math.sin((.76-g.deflect)*24)*g.deflect*.34:0
        if(angle){begin(c,b.x,b.y,angle);c.translate(-b.x,-b.y)}
        flower(c,b,b.size,b.closed,i,decorative)
        if(angle)c.restore()
        if(b.shaded){
          oval(c,b.x,b.y-4,b.size*22,8,'#112e4854')
        }else if(g.lastMoon===i&&g.lift>.95){
          glow(c,b.x,b.y-19,50,'#fff9a183')
          oval(c,b.x,b.y,33*b.size,11,undefined,'#fff8a4',2.4)
          begin(c,b.x,b.y-24*b.size,u.angle,b.size)
          path(c,'M6 -9A11 11 0 1 0 6 9Q-6 0 6 -9','#fff896','#735822',1.2)
          c.restore()
          twinkle(c,b.x+8,b.y-50*b.size,6.4+Math.sin(decorative*3),'#fffecc')
        }
      }})
    })
    if(g.crabActive)lineup.push({z:g.crab.y+3,draw:()=>{
      crab(c,g.crab,g.scuttle,g.sign,g.sunny,g.hat,decorative)
      if((a===1&&!g.canGo&&g.gap>1.1)||(a===0&&!g.spotted&&t>5)){
        pulse(c,g.crab,t,38)
        if(!inShade(u,g.crab))twinkle(c,g.crab.x,g.crab.y-51,6.3+2*Math.sin(5*t))
      }
    }})
    if(a===2&&g.ballMode!=='gone')lineup.push({z:g.ball.y+6,draw:()=>{
      const v=floatPos(g.ball,decorative)
      if(!soft&&g.knock>0){v.x-=Math.sin(g.knock/.34*Math.PI)*15;v.y-=g.knock*8}
      glass(c,v,decorative)
    }})
    lineup.push({z:sy,draw:()=>{
      c.save()
      const blocks=(p:Pt)=>Math.abs(p.x-sx)<102&&p.y<sy-70&&p.y>sy-200
      if(g.open&&((a===2&&(g.blooms.some(blocks)||blocks(g.ball)))||(g.crabActive&&blocks(g.crab))))c.globalAlpha=.54
      explorer(c,g.p,g.face,g.away,g.stride,g.speed,g.lift,g.angle,decorative,a===3?1.03:1)
      c.restore()
    }})
    lineup.sort((a,b)=>a.z-b.z).forEach(x=>x.draw())
    if(a===2)seagrass(c,g)
    if(g.bird>=0)gull(c,g.birdPos.x+80,g.birdPos.y-224,Math.sin(t*5),2.4)
    renderFx(c,g,false)
    if(!g.finale)markers(c,g,t)
    if(g.finale>0){
      const v=clamp((t-g.lastReply)*2)
      c.fillStyle='rgba(6,37,46,'+(.35*v)+')'
      c.fillRect(0,0,W,45*v);c.fillRect(0,H-45*v,W,45*v)
    }
    c.save();c.globalAlpha=.21;c.fillStyle=texture;c.fillRect(0,0,W,H);c.restore()
  }
  return {game,title}
}
