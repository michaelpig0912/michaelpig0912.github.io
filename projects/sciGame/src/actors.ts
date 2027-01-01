import {Pt,pt,clamp,TAU,mix,seed} from './math'
import {Umbra,RX,RY,HOLE,OFFSET} from './world'
import {Brush,begin,dot,oval,line,stroke,path,grad,glow,ink,cream,twinkle} from './pen'

const moon=new Path2D()
const d=Math.hypot(24,4), r=HOLE*.91, a=Math.atan2(4,24)
const t1=Math.acos((HOLE*HOLE+d*d-r*r)/(2*HOLE*d))
const t2=Math.acos((HOLE*HOLE-r*r-d*d)/(2*r*d))
moon.arc(OFFSET+12,0,HOLE,a+t1,a+TAU-t1)
moon.arc(OFFSET+36,4,r,a-t2,a+t2,true)
moon.closePath()
const canopy=new Path2D()
canopy.arc(0,0,RX,0,TAU);canopy.closePath()
canopy.addPath(moon)
export function shade(c:Brush,u:Umbra,time:number){
  if(u.open<.02)return
  begin(c,u.x,u.y,0,u.open,u.open*RY/RX);c.rotate(u.angle)
  c.globalCompositeOperation='multiply';c.fillStyle='#194359ab';c.fill(canopy,'evenodd')
  c.globalCompositeOperation='source-over'
  path(c,moon,'#ffed88aa','#fff6ccdd',1.65)
  c.strokeStyle='#10425699';c.lineWidth=1.9;c.stroke(canopy)
  c.lineWidth=.9;c.strokeStyle='#ecf6dcaa';c.beginPath();c.arc(0,0,RX-3,-u.angle+.2,-u.angle+2.4);c.stroke()
  glow(c,OFFSET-7,0,49+Math.cos(time*3)*3,'#fff290a0')
  c.restore()
}
export function umbrella(c:Brush,x:number,y:number,angle:number,k=1,lean=0,scale=1){
  if(k<=.005)return
  const rad=(.19+.81*k)*.674*scale
  begin(c,x,y,lean,rad,rad*(.42+.076*k));c.rotate(angle)
  c.beginPath();c.save();c.clip(canopy,'evenodd')
  const g=grad(c,-111,-110,100,110,'#f26032','#ea391a','#bf2117')
  c.fillStyle=g;c.fillRect(-155,-155,310,310)
  for(let i=0;i<28;i++){
    const phi=i*TAU/28
    const v=.5+.5*Math.sin(phi+angle-.4)
    begin(c,0,0,phi)
    path(c,'M-1 0L151 -17 Q158 0 151 17Z','rgba(94,14,19,'+(.17*v+(i%3===0?.045:0))+')')
    line(c,0,0,154,-17,'#761d1bb0',1.5)
    line(c,17,-1,148,-14,'#ff96526b',1.6)
    line(c,111,-5,146,-6,'#ffb46144',1.6)
    c.restore()
  }
  oval(c,0,0,144.5,144.5,undefined,'#842319bc',1.35)
  oval(c,0,0,140,140,undefined,'#ffbe7964',1.15)
  oval(c,0,0,26,26,undefined,'#9e2920',2.4)
  for(let i=0;i<12;i++){
    begin(c,0,0,TAU*i/12);line(c,28,0,39,0,'#ffbb7255',3);c.restore()
  }
  c.restore()
  c.strokeStyle='#512922';c.lineWidth=2.55;c.stroke(canopy)
  path(c,moon,'#fff3c7c9','#611f19',1.65)
  for(let i=0;i<28;i++){
    const ang=TAU*(i-.5)/28
    dot(c,Math.cos(ang)*152,Math.sin(ang)*152,2.34,'#432b23')
  }
  dot(c,0,0,18,'#a52318');dot(c,0,0,12,'#702b22')
  c.rotate(-angle);oval(c,-1,-4,7,11,'#382c28','#58281d',2)
  oval(c,-2,-10,5,6,'#e4a553')
  c.restore()
}
function boot(c:Brush,x:number,knee:number,s:number,lift:number,far:boolean,back:boolean){
  begin(c,x,-lift,0,s,1)
  path(c,'M-6 -40L5 -40L5 -15L-5 -15Z','#e6a664',ink,1.7)
  begin(c,0,-23,knee)
  path(c,'M-7 0L6 0L6 12Q16 14 13 22Q9 25 -7 23L-6 13Z',far?'#214044':'#304f48',ink,1.7)
  stroke(c,'M-6 3L6 3M-5 7L-5 18',back?'#597060':'#739378',1.5)
  stroke(c,'M-7 21Q4 23 13 21','#b48047',2)
  c.restore();c.restore()
}
function bag(c:Brush,x:number,y:number,wob:number){
  begin(c,x,y,wob)
  path(c,'M-15 -8Q-12 -12 11 -10Q14 -7 14 8L10 11L-14 9Z','#206062',ink,1.6)
  path(c,'M-16 -9L13 -10Q16 -5 11 0L-11 2Q-16 1 -16 -9Z','#528179',ink,1.5)
  stroke(c,'M-11 -7L9 -8 M-13 3L-13 7','#94b79d',1.2)
  path(c,'M-4 -4L1 -4L1 5L-4 5Z','#c69146',ink,1)
  dot(c,-1.4,1,1.5,'#f7dd99')
  c.restore()
}
export function explorer(c:Brush,p:Pt,face:number,back:boolean,step:number,speed:number,lift:number,angle:number,time:number,scale=1){
  const air=Math.sin(time*2.4)*.75
  const stride=Math.sin(step)*speed
  const swing=Math.cos(step)*speed
  const up=Math.abs(swing)*3.6
  const bob=-up+air
  const rock=stride*.041
  begin(c,p.x,p.y,0,scale)
  oval(c,2,-1,26,5,'#153e4468')
  c.save();c.scale(face,1)
  boot(c,-8+stride*7,swing*.43,1,clamp(swing)*8,true,back)
  boot(c,9-stride*8,-swing*.36,1,clamp(-swing)*9,false,back)
  begin(c,0,bob,rock)
  path(c,'M-17 -44L16 -46L17 -30L4 -29L0 -34L-3 -29L-17 -30Z','#264656',ink,2)
  stroke(c,'M-15 -33L-5 -32M6 -32L15 -33','#689080',1.7)
  if(lift<.98){
    begin(c,-15,-46,-.51+.17*stride+lift*1.8,1-lift)
    line(c,0,-8,0,45,'#433026',3)
    path(c,'M0 42L-7 3Q-3 -7 6 0L4 17Z','#c3321b','#602a1d',1.7)
    line(c,-3,3,0,28,'#ff8146',1.1);line(c,0,8,2,8,cream,2)
    c.restore()
  }
  begin(c,-14,-62,.16*stride+.13)
  path(c,'M-6 0Q-10 6 -5 22L5 21L6 4Z','#df8f29',ink,1.5)
  oval(c,0,23,4.1,5,'#f3ae6d',ink,1.3)
  c.restore()
  const coat=grad(c,-17,-65,21,-50,'#ffdb68','#f5b536','#ce7021')
  path(c,'M-10 -73Q-19 -66 -16 -55L-21 -39Q4 -34 20 -40L14 -62Q14 -72 7 -74Z',coat,'#392f28',1.9)
  stroke(c,'M-16 -42Q0 -38 17 -43M-10 -55L-13 -44','#b46c22',1.2)
  path(c,'M-16 -69Q-22 -69 -17 -59Q-3 -52 9 -65L5 -71Z','#e99425','#653d22',1.45)
  if(back){
    stroke(c,'M12 -66L-11 -43','#233e40',4.4);bag(c,-6,-45,-.14-stride*.06)
  }else{
    stroke(c,'M-9 -68L15 -42','#264745',3.3)
    dot(c,9,-56,1.5,ink);dot(c,11,-51,1.45,ink)
    bag(c,-15,-44,.14+stride*.13)
  }
  const handx=19+lift*5,handy=-44-21*lift+stride*(1-lift)*5
  path(c,'M9 -65 Q18 -70 23 -53L'+(handx+3)+' '+(handy+6)+'L'+(handx-6)+' '+(handy+5)+'L12 -53',coat,'#8d4d20',1.7)
  if(lift>.005){
    line(c,handx,handy+9,13,-151,'#352c21',4.8)
    line(c,handx-1,handy+8,12,-151,'#cc9141',1.65)
  }
  oval(c,handx,handy,4.85,5.5,'#f5bc79',ink,1.45)
  stroke(c,'M-5 -74L-5 -66Q2 -63 6 -68L6 -75','#ad623a',6)
  begin(c,0,-90+air*.6,-.05+.025*stride)
  const hair=grad(c,-17,-22,11,19,'#233e42','#142b35','#172a2e')
  path(c,'M-20 16Q-24 18 -29 13Q-26 9 -24 -5Q-23 -25 -1 -26Q19 -27 23 -9Q26 8 28 14L21 11L24 16Q10 23 -22 19L-15 16Z',hair,'#192d30',2)
  if(!back){
    path(c,'M-15 -5Q-9 -25 16 -13Q22 -10 21 3Q26 16 7 19Q-10 19 -14 8Q-21 11 -20 3Q-19 0 -16 2Z','#ffc785','#342e29',1.45)
    oval(c,1,8.5,4,2.15,'#e9855c88')
    oval(c,18.5,8,2.2,1.5,'#e9855c88')
    const blink=(time%3.74)<.13
    for(const x of [4.5,17.1]){
      oval(c,x,3,1.95,blink?.48:3.3,'#162933')
      if(!blink)dot(c,x-.58,1.8,.72,'#ffd898')
    }
    path(c,'M-22 1Q-28 -25 5 -23Q26 -22 22 -4L16 -8L17 -4Q9 -5 4 -14L4 -7L-6 -12Q-9 -4 -14 0L-14 13L-21 10Z',hair)
    stroke(c,'M10 11Q12 12 14 10','#8b4429',1.15)
    line(c,-13,-4,-7,-9,'#f1af44',2.6)
  }else{
    stroke(c,'M-11 14L-6 20M9 11L14 18M-21 7L-23 15','#0d242b',2)
  }
  stroke(c,'M-20 -10Q-13 -22 2 -22M-20 -6L-16 -11 M-8 -17L-3 -18','#56716a',1.4)
  stroke(c,'M-6 -24Q-9 -30 -14 -28M-6 -23Q-8 -29 3 -29',ink,1.6)
  c.restore();c.restore();c.restore()
  if(lift>0){
    const x=13*face,y=-151+bob+25*(1-lift)
    umbrella(c,x,y,angle,lift,.025*Math.sin(time*1.6)+rock)
    dot(c,x,y-4,3.2,'#582821')
  }
  c.restore()
}
export function crab(c:Brush,p:Pt,walk:number,k:number,sun:number,hat:number,time:number,scale=1){
  begin(c,p.x,p.y,0,scale)
  oval(c,1,0,29,6,'#17404e70')
  const bounce=Math.abs(Math.sin(walk))*k*2
  const recoil=sun>1.14?(sun-1.14)*3:0
  for(const h of [-1,1]){
    c.save();c.scale(h,1)
    for(let i=0;i<4;i++){
      const t=Math.sin(walk+i*2+h)*k
      const leg='M'+(6+i*2)+' -12L'+(12+i*4+t*3)+' '+(-14+i*2)+'L'+(13+i*5+t*5)+' '+(1-4*Math.max(t,0)-i)
      stroke(c,leg,'#582817',4.3);stroke(c,leg,'#e85720',2.2)
    }
    c.restore()
  }
  begin(c,0,-13-bounce-recoil*6,Math.sin(walk)*k*.055)
  oval(c,0,0,17,10,'#e54818','#5d2a22',1.8)
  oval(c,0,3,10,5.4,'#fc9743')
  for(const side of [-1,1]){
    const x=7*side
    line(c,x,-3,x,-11,ink,4)
    oval(c,x,-10,4.3,4.9,'#ffe9a6',ink,1.65)
    dot(c,x+1,-10,2.6,ink)
    dot(c,x+.6,-10.7,.79,'#fff8da')
  }
  stroke(c,'M-2 3Q0 5 3 3','#76361b',1.25)
  begin(c,-4,-17,-.15+.06*Math.sin(2*time))
  path(c,'M-18 0L-17 -6Q0 -15 17 -6L18 0Q4 7 -18 0Z','#295054',ink,1.6)
  for(let x=-16;x<=16;x+=4)line(c,x,-6,x,1+(16-Math.abs(x))*.17,'#769b88',1.3)
  oval(c,0,-5,17.4,6.2,'#df8f28',ink,1.8)
  oval(c,0,-5.7,14,4,'#f8c454','#993b13',.9)
  stroke(c,'M-6 -6Q-2 -10 1 -5T8 -6','#b43f24',1.85)
  c.restore()
  for(const side of [-1,1]){
    c.save();c.scale(side,1)
    const raise=side===-1&&sun>.26?1:hat>.2?.55:0
    begin(c,19-6*raise,-1-12*raise-Math.sin(time*4+side)*1.3,.38-.63*raise)
    path(c,'M-8 1Q-5 -9 1 -10L0 -3L7 -8Q12 3 4 5Q-3 8 -8 1Z','#f44e1b','#74311c',1.4)
    stroke(c,'M-5 0Q-5 -4 -2 -5','#ffbc5b',1.7)
    c.restore();c.restore()
  }
  if(hat>.04){
    begin(c,1,-30,Math.sin(time*7)*.08,clamp(hat*6))
    path(c,'M-19 0Q-18 -8 -10 -7Q-6 -15 1 -11Q9 -14 12 -7Q20 -6 19 0Z','#ffe6b5','#904624',1.55)
    for(let j=-2;j<=2;j++)line(c,j*2,0,j*6,-8+Math.abs(j),'#b06c46',1.1)
    c.restore()
  }
  c.restore();c.restore()
}
export function flower(c:Brush,p:Pt,size:number,closed:number,id:number,time:number){
  begin(c,p.x,p.y,0,size)
  const k=1-clamp(closed)
  oval(c,2,1,30,9,'#1743515e')
  oval(c,0,-1,33,9,undefined,'#ebf8cb99',1.4)
  oval(c,0,-6,23+5*k,8,'#23434a','#214048',1.6)
  begin(c,0,-7,.032*Math.sin(time*1.8+id)*k,1,.06+k*.94)
  for(let i=-3;i<=3;i++){
    const sway=.028*Math.sin(time*2+id+i*2)
    begin(c,i*2.3,0,i*.355+sway,.91,1-Math.abs(i)*.055)
    path(c,'M-4 0C-3 -9 -15 -35 -7 -38Q-2 -43 1 -39Q10 -42 10 -31L4 0Z',
      grad(c,0,-39,0,0,'#8fe4cf',i%2?'#2299ac':'#168baa','#173457'),'#113b55',1.55)
    line(c,0,-6,1,-33,'#9be2c2',.9)
    line(c,-2,-14,-5,-27,'#146479',.9)
    for(let j=-1;j<=1;j++){
      dot(c,j*4.8,-33+Math.abs(j)*1.5,2,'#13516d')
      dot(c,j*4.8,-33+Math.abs(j)*1.5,1.04,'#ffe496')
    }
    c.restore()
  }
  for(let i=-2;i<=2;i++){
    begin(c,i*1.8,1,i*.51,.85,.68)
    path(c,'M-3 1Q-9 -10 -8 -24Q-11 -38 2 -33Q10 -36 10 -23L4 1Z',
      grad(c,0,-34,0,0,'#b3f2bd','#17969c','#075473'),'#0c475e',1.5)
    line(c,0,-9,1,-28,'#cce6a1',1)
    dot(c,-3,-27,1.65,'#fee5a0');dot(c,4,-27,1.65,'#fee5a0')
    c.restore()
  }
  c.restore()
  begin(c,0,-3,0,1,.73+.27*k)
  path(c,'M-25 -9Q-22 -13 -18 -9Q-14 -15 -8 -10Q-3 -14 1 -9Q5 -13 11 -9Q16 -15 19 -9Q25 -13 25 -8Q14 6 -5 4Q-21 3 -25 -9Z',grad(c,0,-12,0,5,'#f4df99','#8bb3a2','#426970'),'#234954',1.4)
  for(let i=-2;i<=2;i++)line(c,i*9,-9,i*5,3-Math.abs(i),'#416774',1)
  if(k<.3)stroke(c,'M-13 -8Q0 -9 14 -7','#21475d',1.7)
  c.restore();c.restore()
}
export function glass(c:Brush,p:Pt,t:number,scale=1){
  begin(c,p.x,p.y,0,scale)
  oval(c,1,6,31,8,'#18364466')
  oval(c,0,5,37,11,undefined,'#fff5c7af',1.35)
  begin(c,0,-16+Math.sin(t*2)*2,.12*Math.sin(t*1.6))
  const g=c.createRadialGradient(-10,-13,2,0,0,24)
  g.addColorStop(0,'#ffbc63');g.addColorStop(.46,'#fb6725');g.addColorStop(.9,'#b22813');g.addColorStop(1,'#f9853a')
  path(c,'M-6 -18L-7 -29L6 -29L6 -19','#eb6f28','#683924',1.5)
  line(c,-7,-28,7,-28,'#8d5323',4)
  dot(c,0,0,24,ink);dot(c,0,0,22.5,g)
  path(c,'M-14 2L5 -11L12 -3L-8 11Q-14 10 -14 2Z','#fce0a3db','#ab4721',1)
  line(c,-7,3,2,-3,'#ae7951',1)
  for(const j of [-1,1]){
    begin(c,0,0,j*.55);oval(c,0,0,11,22,undefined,'#6f4021ae',2)
    oval(c,0,0,10,22,undefined,'#ffc75c9e',.8);c.restore()
  }
  oval(c,-10,-12,7.2,3,'#ffefbd',undefined,0,-.56)
  dot(c,-1,-15,2,'#fff2bc')
  if(Math.sin(t*2)>.5)twinkle(c,-13,-14,Math.sin(t*2)*6)
  c.restore();c.restore()
}
export function shell(c:Brush,p:Pt,scale=1,gold=false,kind=0){
  begin(c,p.x,p.y,-.36,scale)
  oval(c,0,3,19,7,'#16394455')
  if(kind===1){
    const color=grad(c,-6,-13,8,11,'#fff2bf',gold?'#f5af4c':'#ffad8a','#b05230')
    path(c,'M-4 10Q-24 8 -20 -1L-16 -3Q-19 -10 -11 -10Q-11 -16 -5 -14Q1 -23 5 -14Q16 -17 14 -8Q24 -6 18 2Q19 8 8 8L6 13L-5 14Z',color,'#69392b',1.55)
    for(let i=-3;i<=3;i++){
      const v=i*.42,x=Math.sin(v)*17,y=9-23*Math.cos(v)
      line(c,i*.86,9,x,y,'#974027',1.15)
      line(c,i*.86+1.6,9,x+1.3,y+1.5,'#ffdd91',1.3)
      dot(c,.83*x,y*.79,1,'#9b4432')
    }
    stroke(c,'M-12 0Q1 -9 13 0','#fff1bc',1.4)
    c.restore();return
  }
  if(kind===2){
    const g=grad(c,1,-17,0,11,'#fff6d8',gold?'#ffcc5a':'#e1e4c1','#a07541')
    path(c,'M-19 1L-13 -2Q-16 -8 -8 -7L-6 -13L0 -11L5 -17L9 -13L14 -16L15 -10Q21 -5 13 6Q8 13 3 7Q-9 9 -12 5L-23 5Z',g,'#583826',1.55)
    stroke(c,'M-11 -1L-8 4M-8 -7L-4 3 M0 -11L2 -4M9 -13L9 -9 M-13 2Q-2 4 6 -5T14 -8','#996140',1.42)
    oval(c,9,-1,5.1,10,'#9f512f','#f7e0ae',1.55,.63)
    oval(c,8,-2,2,6,'#492c28',undefined,0,.65)
    stroke(c,'M13 -8Q11 -5 5 4Q12 -1 13 -8','#fff3d2',1.18)
    c.restore();return
  }
  path(c,'M-16 5Q-24 -4 -10 -10Q-4 -21 6 -14Q18 -12 19 -1Q20 8 9 10Q1 14 -16 5Z',
    grad(c,-14,-12,13,5,'#fff4c2',gold?'#f7b645':'#f4cb93','#bf6434'),'#583f2e',1.5)
  const s=seed(606)
  for(let i=0;i<9;i++){const x=s()*24-12;dot(c,x,-6+s()*10,1.35,'#9f502c')}
  stroke(c,'M-12 -7Q-16 2 -6 5Q8 9 12 -3Q12 -12 2 -12Q-8 -12 -5 -4Q-2 1 3 -2Q7 -5 2 -7','#8e4126',1.65)
  stroke(c,'M-15 3Q1 15 15 4',cream,2)
  c.restore()
}
export function gull(c:Brush,x:number,y:number,flap:number,scale:number,ghost=false){
  begin(c,x,y,-.16,scale)
  const edge=ghost?'#083547':ink
  const fill=ghost?edge:'#fff6da'
  for(const s of [-1,1]){
    begin(c,0,0,(flap*.31-.04)*s,1,s)
    path(c,'M-6 -1Q-18 -11 -28 -24Q-13 -23 -1 -11Q3 -10 4 -1Z',fill,edge,1)
    path(c,'M-27 -24Q-20 -22 -16 -19L-17 -14Z',edge)
    c.restore()
  }
  path(c,'M12 -2L7 -3Q1 -5 -6 -2L-19 -4L-17 3L-5 1Q8 4 10 1Z',fill,edge,.9)
  if(!ghost){dot(c,6,-1,1,ink);line(c,10,0,14,-1,'#ca722c',1.6)}
  c.restore()
}
export const floatPos=(p:Pt,t:number)=>pt(p.x+mix(-1.1,1.1,.5+.5*Math.sin(t)),p.y+Math.sin(t*1.7)*1.4)
