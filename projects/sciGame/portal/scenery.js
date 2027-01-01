// The seaside at closing time. All coordinates are whole pixels in the game world.
(function(A) {
  'use strict'
  const {random,bake}=A.pixel
  const {round,floor,sin,cos,abs,max}=Math
  const ink='#171831', night='#13162d', cream='#fff3bc'
  function wash(q,w,h,stops,y=0) {
    const g=q.ctx.createLinearGradient(0,y,0,h+y)
    for(const [a,c] of stops)g.addColorStop(a,c)
    q.r(0,y,w,h,g)
  }

  // The flat undersides and irregular sunlit ridges are drawn separately.
  function cumulus(q,x,y,size,seed,colors) {
    const {r,o,move}=q, [high,light,mid,dark]=colors
    const rand=random(seed)
    const lobes=[]
    for(let i=0;i<15;i++){
      const t=i/15, a=size*(.045+rand()*.105)
      const h=(.02+.17*Math.pow(sin(t*3.14),2)+.08*rand())*size
      lobes.push([round(t*size),-round(h*.47),round(a),round(h*.49)])
    }
    move(x,y,()=>{
      for(const [x,b,a,h] of lobes)o(x,b,a,h,mid)
      for(const [x,b,a,h] of lobes) {
        o(x,b+2,a,h-1,dark)
        r(x-a,0,2*a,3,dark)
      }
      for(let i=0;i<14;i++){
        const j=rand(),h=round((.015+rand()*.075)*size),a=round(size*(.03+rand()*.054))
        const x=round(j*size)
        o(x,-h,a,h,light)
        o(x-2,-h+2,a+1,h,mid)
      }
      for(let i=0;i<16;i++){
        const x=rand()*size, w=3+rand()*.25*size
        r(x-8,-rand()*5,w,1,i%3?light:high)
        r(x,2+rand()*3,w,1,mid)
      }
      r(-3,2,size,1,light)
      r(size*.25,3,size*.38,1,high)
      r(-size*.13,3,size*.37,1,mid)
      r(size*.4,6,size*.44,1,light)
    })
  }

  function gull(q,x,y,color) {
    q.l(x-4,y-2,x-2,y-2,color)
    q.l(x-2,y-2,x,y,color)
    q.l(x,y,x+3,y-3,color)
    q.r(x+3,y-3,2,1,color)
  }

  A.covers.tide = function(q) {
    const {r,l,o,p,star}=q, rand=random(681)
    wash(q,160,90,[[0,'#428cbe'],[.39,'#89e1e4'],[.56,'#fff6bc'],[1,'#f9ca79']])
    const breeze=['#ffe7a2','#fffcd8','#fffae0','#bbe4df']
    cumulus(q,-28,23,104,5252,breeze)
    cumulus(q,48,29,60,21,breeze)
    cumulus(q,120,16,94,474,breeze)
    for(let i=0;i<15;i++)r(rand()*155,22+rand()*15,4+rand()*16,1,'#fffdd5')
    for(let i=0;i<2;i++){
      const d=i*9
      p(i?'#41979d':'#7bb7b9',-4,16+d,6,17+d,9,14+d,19,14+d,21,18+d,29,19+d,34,17+d,44,16+d,46,20+d,53,21+d,54,28+d,65,31+d,69,35+d,80,37+d,84,46,-5,49)
    }
    p('#25566e',0,25,12,26,19,28,20,30,29,31,34,35,47,34,52,37,62,39,63,43,75,45,0,48)
    for(let i=0;i<30;i++){
      const x=rand()*55, y=25+x*.3
      r(x,y+1,3,43-y,i%2?'#318884':'#3fa699')
      r(x,y,4,2,i%3?'#8ccb85':'#dddb8a')
    }
    r(21,32,2,13,'#e0fada');r(20,32,1,12,'#80dee1')
    for(const [x,y] of [[72,36],[88,38],[80,29]])gull(q,x,y,'#28546b')
    wash(q,160,46,[[0,'#5fc5ce'],[.4,'#1489a9'],[1,'#174774']],44)
    for(let i=0;i<225;i++){
      r(rand()*160,44+rand()*46,1+rand()*10,1,['#56d6d1','#79e3da','#259cb1','#2581a0'][i%4])
    }
    for(let i=0;i<80;i++)r(12+rand()*53,44+rand()*38,rand()*5+1,1,'#fffbcb')
    for(const [x,y] of [[40,49],[15,59],[66,62],[48,72],[89,52]])star(x,y,'#fffbd7',2)
    p('#233450',20,90,32,83,62,77,76,70,124,65,160,53,160,91)
    p('#386759',36,90,63,77,100,72,120,66,160,58,160,90)
    for(let i=0;i<64;i++){
      const x=rand()*120+40, y=89-(x-40)*.22+rand()*16
      l(x,y,x+3,y-4,i%2?'#578b59':'#789b5d',2)
    }
    for(let i=0;i<85;i++){
      const x=rand()*125+40,y=89-(x-40)*.22+rand()*10
      l(x,y,x+4,y-6,i%3?'#cdba68':'#ffed95')
    }
    for(const [x,y] of [[60,78],[77,75],[121,78],[40,86],[91,85]]){
      p('#23324b',x-8,y+3,x-3,y-3,x+6,y-5,x+10,y+3)
      l(x-3,y-3,x+6,y-5,'#8b846b')
    }
    traveler(q)
    for(let i=0;i<34;i++){
      const x=rand()*38+119, y=rand()*19+73
      l(x,y,x+6,y-12,'#437250');l(x+6,y-12,x+11,y-16,'#fff098')
    }
  }

  function traveler({r,l,p,o,ctx},compact=false){
    // Traveller, facing the water under a vermilion paper umbrella
    const k='#282440'
    r(100,52,13,12,k);r(101,61,4,12,k);r(108,61,4,12,k)
    r(99,71,6,3,k);r(107,72,6,3,k);r(101,65,3,4,'#8d5349');r(108,65,3,4,'#8d5349')
    p(k,95,58,98,43,109,41,116,45,120,59,112,62)
    p('#dc7226',96,57,100,43,108,43,115,46,118,58,111,60)
    p('#ffbf33',97,56,100,44,108,43,110,56)
    l(99,47,97,54,'#ffe58b',2);l(113,49,115,55,'#a64634',2)
    r(103,47,10,11,k);r(104,48,8,9,'#87534d');r(105,48,6,3,'#cf8452')
    r(107,50,2,2,'#f5c772');r(108,53,4,1,'#5f3542')
    if(compact){ctx.save();ctx.translate(0,4)}
    l(96,53,115,23,k,2)
    o(115,24,31,20,'#761f3b');o(115,23,30,19,'#fe5632');o(115,26,29,17,'#dc3028')
    for(let i=0;i<18;i++){
      let t=i*Math.PI/9
      l(115,23,115+cos(t)*29,23+sin(t)*18,'#b7252a')
    }
    r(103,5,9,1,'#ff9254');l(93,10,101,7,'#ff9254')
    o(115,23,4,3,'#9c2429');o(115,22,2,2,k)
    o(131,17,4,3,'#ffe6a3');o(133,16,4,3,'#dd3226')
    if(compact)ctx.restore()
    o(105,41,7,6,k);o(103,41,6,4,'#3a2940')
    l(99,40,96,43,k);l(111,40,114,44,k,2);r(99,44,12,2,k)
  }
  A.illustrate('tide','ocean',q=>{
    q.o(40,64,32,4,'#284960')
    q.move(-74,-7,()=>traveler(q,true))
    q.twinkle(70,42)
  })

  function vista(q,w,small) {
    const {ctx,r,l,o,p,star}=q, rand=random(537053)
    const sun=round(w*(small?.637:.717)), hori=95
    wash(q,w,132,[[0,'#384587'],[.18,'#6e65b2'],[.36,'#b679bd'],[.51,'#ee8f9e'],[.64,'#ffb079'],[.72,'#ffdc88'],[1,'#f69673']])
    const glow=ctx.createRadialGradient(sun,88,4,sun,88,w*.29)
    glow.addColorStop(0,'#ffed94');glow.addColorStop(.33,'#ffae693b');glow.addColorStop(1,'#ffad6200')
    r(0,0,w,hori,glow)
    for(let i=0;i<w*.2;i++){
      const x=rand()*w,y=rand()*60
      if(i%10===0)star(x,y,'#ffe6bb',i%30===0?2:1)
      else r(x,y,1,1,i%3?'#f5c5d2':'#fff6bd')
    }
    // Wind carries the higher clouds inland.
    const lavender=['#ffd39b','#ffb090','#f79198','#ae6caf']
    const apricot=['#ffeb98','#ffcf84','#ffa373','#f67f83']
    cumulus(q,-42,53,119,514,lavender)
    cumulus(q,w*.16,64,68,352,lavender)
    cumulus(q,w-94,50,114,847,lavender)
    cumulus(q,w*.69,44,54,48,lavender)
    for(let i=0;i<w/15;i++){
      const y=rand()*60+22,x=rand()*w
      if(x>w*.26 && x<w*.72 && y<70)continue
      r(x,y,4+rand()*27,1,y>66?'#ffd591':'#f798a3')
    }
    cumulus(q,-10,81,111,574,apricot)
    if(!small)cumulus(q,w*.19,84,90,322,apricot)
    cumulus(q,w*.79,78,90,817,apricot)
    o(sun,87,14,14,'#ffda79')
    o(sun,87,12,12,'#fffaa7')
    o(sun,86,11,11,'#fffbc7')
    r(sun-21,88,14,1,'#ffcc75');r(sun+1,91,25,1,'#ffcb76')
    r(sun-20,93,23,1,'#ffc276')
    if(!small)for(let i=0;i<4;i++)gull(q,round(w*.74)+[0,14,26,21][i],[62,59,51,66][i],'#653a64')
    // Distant slopes, open water and the broken column of reflected sunlight.
    for(let j=0;j<2;j++){
      for(let x=0;x<w;x++){
        const y=round(82+7*j+4*sin(x/33+j*2)+1.8*sin(x/11+j)+1.1*sin(x/6)+rand() + max(0,25-abs(x-sun)*.3))
        if(y<hori)r(x,y,1,hori-y,j?'#965886':'#d17488')
      }
    }
    wash(q,w,38,[[0,'#ffb77a'],[.3,'#f38787'],[.57,'#ad5e92'],[1,'#494080']],95)
    for(let i=0;i<w*1.8;i++){
      let y=rand()*37+95,x=rand()*w
      r(x,y,rand()*9+1,1,['#984d865e','#76397f50','#ffd29366','#ffa69c5e'][i%4])
    }
    for(let i=0;i<115;i++){
      const d=rand()*32, x=sun+(rand()-.5)*(d*1.2+22)
      r(x-3,95+d,rand()*8+1,1,i%4?'#ffde87':cream)
    }
    r(sun-23,95,48,1,cream)
    function city(x1,x2,base,depth,palette) {
      let x=x1
      const [shade,wall,edge,pane]=palette
      while(x<x2) {
        const a=floor(rand()*depth*.7+depth*.38), b=round(base-depth*(.55+rand()))
        r(x,b,a,132-b,shade)
        r(x,b,a,1,edge)
        r(x+a*.7,b+1,a*.3,132-b,wall)
        if(rand()>.51){
          r(x+2,b-3,4,3,wall);r(x+2,b-4,4,1,edge)
          if(rand()>.4){r(x+3,b-8,1,6,shade);r(x+1,b-7,5,1,shade)}
        }
        for(let y=b+3;y<132;y+=4){
          for(let u=x+2;u<x+a-2;u+=4)if(rand()>.35)r(u,y,2,rand()>.5?1:2,rand()>.44?pane:edge)
        }
        x+=a+floor(rand()*2)
      }
    }
    city(-6,w*.385,99,12,['#854979','#bb6180','#f08b81','#ffd881'])
    city(w*.82,w,97,11,['#884879','#bd6889','#ed8783','#ffdb81'])
    city(-1,w*.32,110,21,['#513869','#82406e','#c96280','#ffc977'])
    city(w*.88,w,115,19,['#543872','#774573','#b45976','#ffb06c'])
    // Two piers and a row of lights below the skyline.
    r(0,99,w*.46,2,'#7a4573');r(0,102,w*.49,1,'#a35179')
    for(let x=0;x<w*.45;x+=6) {
      r(x,98,2,1,'#ffe583')
      r(x,101,1,round(rand()*8),'#ffcf7466')
    }
    r(w*.8,99,w*.2,2,'#65416e')
    city(-7,w*.23,122,26,['#2a2852','#553566','#90496c','#ffbf60'])
    // A tiny fishing boat
    const bx=round(w*.55)
    p('#67385c',bx,110,bx+17,110,bx+14,113,bx+3,113)
    r(bx+4,107,6,3,'#6c3d66');r(bx+6,108,3,1,'#ffa666')
    r(bx+11,104,1,7,'#593863');r(bx+11,104,4,2,'#b84a59')
    r(bx-8,114,15,1,'#ffb186')
    // Television aerials and a metal water tank.
    const tx=round(w*.056)
    r(tx-8,65,2,35,ink);r(tx+5,65,2,35,ink)
    l(tx-7,73,tx+5,86,ink);l(tx-7,86,tx+5,73,ink)
    r(tx-9,60,17,13,ink);o(tx,60,8,2,ink)
    r(tx-9,61,16,1,'#6b426e');r(tx+5,62,2,9,'#935076');r(tx-9,70,17,1,'#483560')
    r(tx-2,56,4,2,ink)
    r(-1,88,tx+11,44,'#202045');r(-1,88,tx+12,2,'#4d335c')
    r(6,96,tx-8,9,'#372454')
    for(let x=6;x<tx-2;x+=6)r(x,96,5,7,x%3?'#ff9860':'#fdc568')
    r(5,98,tx-6,1,'#603361')
    const pole=round(w*(small?.106:.143))
    function wire(x,y,x2,y2,d,c) {
      for(let t=0;t<=x2-x;t++){
        const f=t/(x2-x)
        r(x+t,y+(y2-y)*f+4*d*f*(1-f),1,1,c)
      }
    }
    for(let i=0;i<4;i++){
      wire(-4,[-9,0,13,43][i],pole,[23,32,25,48][i],i*2+4,'#211c45')
      wire(pole,[23,32,25,48][i],w*(small?.235:.297),[82,86,80,92][i],i===1?13:8,'#38204c')
    }
    function utility(x,y,n) {
      const c=n===1?'#51305c':'#221d42'
      r(x-n,y,2*n,130-y,c);r(x+n,y,1,132-y,'#984869')
      for(const h of [y+4,y+n*5+4]) {
        r(x-6*n,h,12*n+2,n,c)
        for(let i=-5;i<=5;i+=5)r(x+i*n,h-2*n,n,2*n,c)
      }
      if(n===1)return
      r(x-7,y+21,8,12,ink);r(x-8,y+21,9,1,'#52355b');r(x-6,y+22,2,10,'#3a2a55')
      r(x+2,y+19,6,8,ink);r(x+6,y+19,2,8,'#633657')
      r(x-3,y+39,7,2,ink)
      l(x-12,y+5,x,y+17,ink);l(x+12,y+5,x,y+17,ink)
      l(x+2,y+45,x+12,y+38,ink,2);r(x+12,y+38,9,2,ink)
      r(x+14,y+40,9,2,'#543254');r(x+15,y+42,7,1,'#ffef8b')
      o(x+18,y+43,6,4,'#ffd96528')
    }
    utility(round(w*(small?.235:.297)),77,1)
    utility(pole,21,2)
    for(const [dx,y] of [[-11,24],[-17,24]]){
      o(pole+dx,y-2,2,2,ink);r(pole+dx,y-5,2,3,ink);r(pole+dx+1,y-4,2,1,ink)
    }
    // On the ridge: an echo of the feature games' dark outlines.
    for(let x=-6;x<w;x++){
      const y=125-13*max(0,1-x/(w*.43))-16*max(0,(x-w*.68)/(w*.32))+2*sin(x*.052)
      r(x,y,1,132-y,night)
    }
    for(let i=0;i<w*.92;i++){
      const x=rand()*w,d=abs(x-w*.53)/w
      const y=round(130-d*20-rand()*d*44+sin(x/8)*2)
      if(x>w*.4 && x<w*.73)continue
      o(x,y,4,3,'#292453')
      o(x,y+3,5,4,night)
      r(x-3,y-2,3,1,'#533065')
    }
    // The right edge is framed by a crooked tree and its canopy.
    const edge=w-(small?0:7)
    l(edge,58,edge-12,115,ink,6);l(edge-5,94,edge-29,67,ink,3)
    l(edge-9,81,edge-6,12,ink,4);l(edge-7,55,edge-33,27,ink,2)
    for(let i=0;i<132;i++){
      const y=rand()*91, x=w-rand()*(small?18:34)*(1+.55*sin(y/14))
      const a=2+rand()*6
      o(x,y,a,a,'#482d65');o(x+2,y-2,a,a,rand()>.44?'#262051':'#31215a')
      if(i%3===1)r(x-a+1,y+3,3,1,'#864076')
    }
    return {sun}
  }

  function lookout(q,w,t,small) {
    const cat=Math.min(w-37,round(w*(small?.839:.853))),y=111
    const {r,l,o,p,move}=q
    const dark='#211b3d', chocolate='#883743', fur='#ec823a', sun='#ffc653', soft='#ffe7a0'
    // A warm strip of sunlight along the top of the tiled parapet.
    const x=cat-29
    r(x,y,w-x,21,night);r(x-2,y,w-x+2,4,'#864165')
    r(x-2,y,w-x+2,1,'#fc9765');r(x-1,y+1,w-x+2,1,'#ba5e63')
    r(x,y+5,w-x,8,'#39284c')
    for(let i=1;i<w-x;i+=18) {
      r(x+i,y+2,1,2,dark);r(x+i+1,y+6,1,8,night)
      r(x+i+2,y+5,8,1,'#573556')
    }
    move(cat,y,()=>{
      o(4,0,18,1,'#3c203c')
      // A tabby tucks its front paws together, tail hanging over the edge.
      for(let i=0;i<22;i++){
        const xx=13+i*.73+3*sin(i/6)+sin(t*.3)*i*.13, yy=-4+max(0,i-6)
        o(xx,yy,3,3,dark)
      }
      for(let i=0;i<22;i++){
        const xx=13+i*.73+3*sin(i/6)+sin(t*.3)*i*.13, yy=-4+max(0,i-6)
        o(xx,yy,2,2,i>17?soft:i%7<3?chocolate:fur)
        if(i<8)r(xx,yy-2,1,1,sun)
      }
      p(dark,-10,-1,-10,-17,-7,-23,7,-25,14,-16,17,-8,16,-3,13,0,-12,0)
      p(fur,-8,-2,-9,-17,-6,-23,6,-24,13,-15,15,-8,14,-3,12,-1,-10,-1)
      p(sun,-9,-2,-9,-17,-6,-23,0,-20,0,-5,-3,-2)
      p(soft,-9,-3,-9,-17,-7,-21,-4,-18,-4,-5,-6,-2)
      r(-12,-3,6,3,dark);r(-11,-3,5,2,soft)
      o(7,-7,6,5,'#d56035');o(6,-7,6,5,fur)
      r(0,-3,7,2,'#a3383f');r(-1,-2,5,1,soft)
      r(5,-18,6,2,chocolate);r(9,-15,4,2,chocolate);r(12,-12,2,2,chocolate)
      // Ears and cheeks, turned towards the sun
      o(-1,-30,14,11,dark)
      p(dark,-14,-32,-13,-46,-10,-46,-3,-40,4,-40,10,-45,12,-45,13,-29)
      o(-1,-30,13,10,fur)
      p(fur,-13,-29,-12,-44,-5,-38,4,-38,11,-43,11,-29)
      l(-12,-43,-12,-35,soft,1);l(-11,-43,-6,-39,sun,2);l(4,-38,10,-43,sun)
      p('#a94546',-10,-36,-11,-41,-7,-37)
      p('#bf4a37',7,-38,10,-41,10,-32,6,-34)
      r(-5,-39,9,1,sun);r(-3,-39,2,5,chocolate);r(1,-39,2,3,chocolate)
      p(sun,-13,-35,-7,-38,-3,-37,-5,-25,-1,-21,-10,-22,-14,-26)
      p(soft,-14,-29,-10,-30,-8,-26,1,-20,-9,-21,-14,-25)
      r(-12,-32,2,4,dark);r(-12,-32,1,1,cream)
      r(-10,-28,3,1,'#fa8761');r(-15,-28,2,1,chocolate)
      r(7,-31,5,2,chocolate);r(9,-27,3,2,chocolate)
      // The school scarf flutters by one pixel.
      const v=round(sin(t*.38))
      p(dark,3,-21,14,-25,22,-24+v,26,-26+v,23,-20+v,17,-18+v,12,-19,7,-17)
      p('#eb4246',5,-21,14,-24,22,-23+v,24,-24+v,21,-20+v,15,-20+v,10,-19,7,-18)
      p(dark,-10,-23,1,-21,9,-24,11,-19,3,-16,-10,-18)
      p('#e93548',-9,-22,1,-20,8,-23,9,-19,3,-17,-9,-19)
      r(-9,-21,7,1,'#ff9252')
    })
    const rand=random(27)
    for(let i=0;i<65;i++){
      const x=w-rand()*(small?21:w*.094),v=101+rand()*31-9*cos(x/6)
      if(x<cat+31)continue
      o(x,v,5,5,'#242048');r(x-4,v-4,3,2,'#564078')
      if(i%4===1)r(x-3,v-5,2,1,'#ec7972')
    }
  }

  // Render at a constant world height so the composition changes instead of cropping.
  A.panorama=function(canvas) {
    let q, surface, out, k, dy
    const motion=matchMedia('(prefers-reduced-motion: reduce)')
    let base,w,t=0,sun,small,timer,visible=false
    function draw() {
      if(!base)return
      q.ctx.drawImage(base,0,0)
      lookout(q,w,t,small)
      const rand=random(67)
      for(let i=0;i<32;i++){
        const x=rand()*w,y=rand()*62,phase=(i*9+t)%46
        if(phase<8)q.star(x,y,'#fff5c5',phase<3?1:phase<5?2:0)
      }
      for(let i=0;i<15;i++){
        const x=sun+(rand()-.5)*40,y=97+rand()*23
        if((t+3*i)%20<5)q.r(x,y,rand()*5+2,1,cream)
      }
      A.place(out,surface,k,0,dy)
    }
    A.raster(canvas,(ctx,width,height)=>{
      k=Math.max(1,Math.min(floor(height/105),round(height/132)))
      w=Math.ceil(width/k)
      out=ctx
      dy=round((height-132*k)*(height < 132*k ? .84 : .38))
      ctx.fillStyle='#384587'
      ctx.fillRect(0,0,width,Math.max(0,dy))
      ctx.fillStyle=night
      ctx.fillRect(0,dy+132*k,width,height)
      small=w<369
      surface=bake(w,132,b=>{q=b})
      base=bake(w,132,b=>{sun=vista(b,w,small).sun})
      draw()
    })
    function loop() {
      clearInterval(timer)
      if(!motion.matches && visible && !document.hidden)timer=setInterval(()=>{t++;draw()},140)
    }
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;loop()}).observe(canvas)
    document.addEventListener('visibilitychange',loop)
    motion.addEventListener('change',loop)
  }

})(Arcade)
