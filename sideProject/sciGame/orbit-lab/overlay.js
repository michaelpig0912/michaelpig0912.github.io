import {at,tau,distance,clamp,solarSlope,names} from './model.js'
import {resource} from './resources.js'
const font='-apple-system, "PingFang TC", "Microsoft JhengHei", sans-serif'
// High-density phones benefit from 3x. Keep at least the old Retina
// resolution on larger screens, budgeting 3 MP for the extra samples.
export function displayScale(w,h,base=2){
  return Math.min(window.devicePixelRatio||1,Math.max(base,Math.sqrt(3000000/Math.max(1,w*h))))
}
export function layer(el,w,h) {
  const d=displayScale(w,h)
  if (el.width!==Math.round(w*d)||el.height!==Math.round(h*d)){
    el.width=Math.round(w*d)
    el.height=Math.round(h*d)
  }
  const c=el.getContext('2d')
  c.setTransform(w?el.width/w:1,0,0,h?el.height/h:1,0,0)
  c.clearRect(0,0,w,h)
  return c
}
function circle(c,x,y,r,fill,line,width=1){
  c.beginPath();c.arc(x,y,r,0,tau)
  if(fill){c.fillStyle=fill;c.fill()}
  if(line){c.lineWidth=width;c.strokeStyle=line;c.stroke()}
}
export function starfield() {
  const canvas=document.createElement('canvas')
  canvas.id='stars'
  canvas.setAttribute('aria-hidden','true')
  document.body.prepend(canvas)
  const stars=new Image()
  function paint(){
    const w=canvas.clientWidth,h=canvas.clientHeight,c=layer(canvas,w,h)
    if(stars.naturalWidth){
      c.save();c.globalCompositeOperation='screen';c.globalAlpha=.63
      c.translate(w*.42,h*.52);c.rotate(-.48)
      const size=Math.max(w*1.85,h*2.3,1.15*w+2.05*h)
      c.drawImage(stars,-size*.5,-size*.25,size,size*.5);c.restore()
    }
    let seed=623
    const rand=()=> (seed=seed*16807%2147483647)/2147483647
    for(let i=0;i<w*h/890;i++){
      const x=rand()*w,y=rand()*h,energy=Math.pow(rand(),4)
      c.globalAlpha=.23+energy*.62
      circle(c,x,y,.24+energy*.76,i%5===0?'#ffe7c7':'#cce2ff')
      if(energy>.95)circle(c,x,y,2.6,'#b5cdff1e')
    }
    c.globalAlpha=1
  }
  stars.onload=paint
  stars.src=resource('assets/2k_stars_milky_way.jpg')
  new ResizeObserver(paint).observe(canvas)
  return paint
}
function aura(c,p,stops,reach) {
  const outer=p.r*reach
  const g=c.createRadialGradient(p.x,p.y,p.r*.88,p.x,p.y,outer)
  stops.forEach(([a,color])=>g.addColorStop(a,color))
  circle(c,p.x,p.y,outer,g)
}
export function underlay(c,b,s,opts){
  const {sun,moon,earth}=b
  if(sun){
    aura(c,sun,[[0,'#ffea86'],[.06,'#ffaf3ea8'],[.14,'#ff811f60'],[.34,'#ff650c30'],[.8,'#ff58130c'],[1,'#ff5d0000']],2.12)
    c.save();c.translate(sun.x,sun.y)
    for(let i=0;i<400;i++){
      const a=i*2.39996,r=sun.r*(1.01+.125*Math.pow(Math.sin(8.371*i*i),10))
      c.beginPath();c.moveTo(Math.cos(a)*sun.r*.97,Math.sin(a)*sun.r*.97)
      c.lineTo(Math.cos(a+.018)*r,Math.sin(a+.018)*r)
      c.strokeStyle='#ffad4d31';c.lineWidth=1;c.stroke()
    }
    c.restore()
  }
  if(earth) aura(c,earth,[[0,'#40ceffbf'],[.19,'#37a9ff65'],[.33,'#408eff28'],[1,'#255cff00']],1.6)
  if(earth&&moon&&opts.orbit){
    const r=distance(earth,moon)
    c.save()
    c.setLineDash([4,5])
    circle(c,earth.x,earth.y,r,null,opts.live?'#fffefaad':'#accee67d',1.2)
    c.setLineDash([])
    for(let i=0;i<8;i++){
      const p=at(earth,s.a+i*tau/8,r)
      circle(c,p.x,p.y,2.6,'#afc9de','#192a3e')
    }
    c.restore()
  }
  if(earth&&sun&&opts.rays){
    const gap=distance(sun,earth)
    c.save();c.translate(sun.x,sun.y);c.rotate(s.a+Math.PI)
    const start=sun.r*1.08,end=s.event==='日食'?distance(sun,moon)-moon.r:gap-earth.r*1.18
    if(end-start>10){
      const g=c.createLinearGradient(start,0,end,0)
      g.addColorStop(0,'#ffcb5610');g.addColorStop(.5,'#ffd686ca');g.addColorStop(1,'#ffc55530')
      c.strokeStyle=g;c.lineWidth=1.3
      for(const r of [-.58,0,.58]){
        const y=r*earth.r,x=start+.57*(end-start),arm=clamp((end-start)*.06,3,7)
        c.beginPath();c.moveTo(start,y);c.lineTo(end,y)
        c.moveTo(x-arm,y-arm*.6);c.lineTo(x,y);c.lineTo(x-arm,y+arm*.6);c.stroke()
      }
    }
    c.restore()
  }
  if(s.caster&&opts.rays){
    const {caster:o,target:t}=s,depth=distance(o,t)+t.r*.85
    c.save();c.translate(o.x,o.y);c.rotate(s.a+Math.PI)
    const cone=(r,fill,line)=>{
      const g=c.createLinearGradient(0,0,depth,0)
      g.addColorStop(0,fill);g.addColorStop(.7,fill);g.addColorStop(1,'transparent')
      c.beginPath();c.moveTo(0,-o.r);c.lineTo(depth,-r);c.lineTo(depth,r);c.lineTo(0,o.r);c.closePath()
      c.fillStyle=g;c.fill()
      const edge=c.createLinearGradient(0,0,depth,0)
      edge.addColorStop(0,line);edge.addColorStop(.76,line);edge.addColorStop(1,'transparent')
      c.strokeStyle=edge;c.lineWidth=1;c.stroke()
    }
    cone(o.r+solarSlope*depth,'#837ca82d','#c7c4ff80')
    cone(Math.max(0,o.r-solarSlope*depth),'#010717be','#928ec587')
    c.restore()
  }
}
export function overlay(c,w,h,b,s,opts){
  const compact=w<500||h<280
  const size=compact?15:18
  const red=b.earth&&at(b.earth,b.angle,b.earth.r)
  if(red){
    const r=compact?6.5:8
    circle(c,red.x,red.y,r+7,'#ff55472e','#ffa19885')
    circle(c,red.x,red.y,r,'#ff5a57','#fff',2)
  }
  // Move each label to a free side of its body, avoiding other bodies and the observer.
  const placed=[]
  const disks=Object.keys(names).map(id=>b[id]).filter(Boolean)
  if(red)disks.push({...red,r:11})
  c.textAlign='center';c.textBaseline='middle';c.font='500 '+size+'px '+font
  for(const [id,name] of Object.entries(names)){
    const p=b[id];if(!p) continue
    const d=p.r+(compact?18:28)
    const off=p.r+size+15
    const tw=size*2+14,th=size+9
    const options=[[p.x,p.y+d],[p.x,p.y-d],[p.x+off,p.y],[p.x-off,p.y]]
    const [x,y]=options.find(([x,y])=>x>=tw/2&&x<w-tw/2&&y>=th/2&&y<h-th/2&&
      disks.every(q=>q===p||Math.hypot(Math.max(0,Math.abs(q.x-x)-tw/2),Math.max(0,Math.abs(q.y-y)-th/2))>q.r)&&
      placed.every(a=>Math.abs(x-a.x)>tw||Math.abs(y-a.y)>th)) || [clamp(p.x,tw/2,w-tw/2),clamp(p.y+d,th/2,h-th/2)]
    placed.push({x,y})
    if(opts.live){
      c.fillStyle='#091727d9';c.beginPath();c.roundRect(x-tw/2,y-th/2,tw,th,8);c.fill()
    }
    c.fillStyle=id==='sun'?'#ffdb96':id==='earth'?'#b3eaff':'#eef4ff'
    c.shadowColor='#020815';c.shadowBlur=6;c.fillText(name,x,y);c.shadowBlur=0
  }
}
