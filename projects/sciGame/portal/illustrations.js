// Each print has an 80 × 70 drawing area. Extra space is painted as part of the scenery.
(function(A){
  'use strict'
  const {bake,random}=A.pixel
  const ink='#171831',paper='#fff5cc',sun='#ffcd56',cool='#8de9ec'
  const sprites=new Map()
  A.illustrate=(id,scene,draw)=>sprites.set(id,{scene,draw})
  function tools(q){
    const {l,o,r,p,box}=q
    q.stroke=(x,y,u,v,n,c,edge=ink)=>{
      l(x-1,y-1,u-1,v-1,edge,n+2);l(x,y,u,v,c,n)
    }
    q.ball=(x,y,d,c,dark,glow=paper,b=d)=>{
      o(x,y,d+1,b+1,ink);o(x,y,d,b,dark)
      o(x-Math.ceil(d*.15),y-Math.ceil(b*.18),Math.floor(d*.84),Math.floor(b*.82),c)
      if(d>=4)o(x-d*.37,y-b*.43,Math.max(1,d*.24),Math.max(1,b*.14),glow)
      if(d>9)r(x-d*.65,y-b*.2,2,3,glow)
    }
    q.plank=(x,y,w,h,base,shade,glint,edge=ink)=>{
      box(x,y,w,h,shade,edge)
      r(x+1,y+1,w-3,h-4,base);r(x+2,y+1,w-4,1,glint);r(x+1,y+2,1,h-6,glint)
    }
    q.leaf=(x,y,s=1,up=0,c='#83d452')=>q.move(x,y,()=>{
      q.ctx.scale(s,1)
      p(ink,0,0,0,-6,4,-10,13,-12-up,20,-12-up,19,-5-up,14,0,8,2,3,2)
      p('#208263',1,0,1,-6,5,-9,12,-11-up,19,-11-up,18,-5-up,13,-1,8,1,3,1)
      p(c,1,-1,2,-6,5,-9,12,-11-up,18,-11-up,13,-8,12,-6,6,-4)
      l(1,0,15,-8-up,'#185650');l(5,-8,10,-10,'#daee75')
    })
    q.twinkle=(x,y)=>{q.star(x,y,'#d258493d',4);q.star(x,y,'#ffe99c',2);r(x,y,1,1,'#fffce9')}
    q.smile=(x,y,d=6)=>{
      for(const dx of [-d,d]){r(x+dx-1,y-1,3,4,ink);r(x+dx-1,y-1,1,1,'#fffef9');r(x+dx-2,y+4,4,1,'#fc815d')}
      r(x-2,y+2,1,1,ink);r(x+2,y+2,1,1,ink);r(x-1,y+3,3,1,ink)
    }
    return q
  }
  const skies={
    sun:['#375499','#7faddd','#f4cea5','#748bb6','#436185','#285573','#193b57'],
    dawn:['#58438c','#c47aac','#ffc585','#ab5979','#71476e','#403664','#262543'],
    grove:['#478a9e','#83d5c4','#ffefa0','#65b693','#418974','#22615a','#15384a'],
    ocean:['#4b74b7','#7ad2dc','#fff3bb','#57bcc0','#2d859e','#286297','#16316c'],
    night:['#141b4b','#343983','#a65d96','#723f7c','#462962','#332554','#171939']
  }
  function landscape(q,w,h,type,rng){
    const {r,o,l,p,star}=q,colors=skies[type],shore=Math.round(h*.64),night=type==='night'
    const g=q.ctx.createLinearGradient(0,0,0,shore)
    g.addColorStop(0,colors[0]);g.addColorStop(.54,colors[1]);g.addColorStop(1,colors[2])
    r(0,0,w,h,g)
    const x=Math.round(w*(.17+.66*rng()))
    o(x,shore-12,21,21,'#fff69928');o(x,shore-12,12,12,night?'#fcf5d1':'#fffba6')
    if(night){
      o(x+4,shore-16,11,11,colors[1])
      for(let i=0;i<w*.38;i++)star(rng()*w,rng()*shore,i%2?'#ffd995':'#c3e3fa',i%6?0:1)
    }else for(let i=0;i<Math.ceil(w/36);i++){
      const x=Math.floor(rng()*w),y=Math.round(shore*(.16+rng()*.64))
      for(let j=0;j<4;j++)o(x+j*5,y-j%2*2,6,2+rng()*3,'#fff6d488')
      r(x-10,y+2,35,2,'#ffedc6bd');r(x-2,y+6,22,1,'#ffefcfab')
    }
    for(let j=0;j<2;j++){
      for(let x=-32;x<w+35;x+=25){
        let y=shore+3+j*6,top=y-9-rng()*18
        p(colors[3+j],x-22,y,x-7,top+3,x+2,top,x+24,y)
        p(colors[4+j],x+2,top,x+24,y,x+11,y,x+1,top+4)
      }
    }
    r(0,shore+6,w,h,colors[5])
    if(type==='ocean'){
      r(0,shore,w,4,'#78d6cc');r(0,shore+4,w,6,'#369da6')
      for(let i=0;i<w;i++)r(rng()*w,shore+rng()*(h-shore),1+rng()*12,1,i%4?'#83e1e478':'#ffd773b8')
    }else{
      for(let i=0;i<w;i++)r(rng()*w,shore+7+rng()*(h-shore),2+rng()*8,1,'#b5e48b38')
    }
    if(type==='night'||type==='dawn')for(let i=0;i<w;i+=11){
      const y=shore+3-Math.floor(rng()*20)
      r(i,y,10,h,colors[5]);r(i+3,y-3,2,3,colors[5])
      for(let t=y+3;t<h;t+=5)for(let a=1;a<10;a+=4)if(rng()>.55)r(i+a,t,2,2,rng()<.6?'#ef9b6b':'#996791')
    }
    if(type==='grove'||type==='sun')for(const side of [0,w]){
      for(let i=0;i<11;i++){
        const tx=side+(side?-1:1)*rng()*w*.21
        const y=shore+8-rng()*13
        r(tx,y-1,2,22,colors[6])
        for(let z=0;z<3;z++)p(colors[z+4],tx,y-17+z*7,tx-5-z,y+z*7,tx+7+z,y+z*7)
      }
    }
    for(let j=0;j<w;j++){
      const x=rng()*w,y=h-3-Math.max(0,.5-Math.min(x,w-x)/w)*rng()*21
      if(type!=='ocean'){o(x,y,5,4,colors[6]);l(x,y,x+4,y-5,colors[6])}
    }
  }
  function interior(q,w,h,type,rng){
    const {r,l,o,p,box,star}=q
    const [sky,wall,shade,edge,light,shine,shelf]=({
      lab:['#95e2de','#397989','#22536c','#243054','#94ddd0','#fff9bb','#af5f53'],
      library:['#ffb661','#a74f4c','#61355a','#322249','#fb9167','#ffe8b0','#864048'],
      machine:['#9dc1f4','#3c4e82','#27355f','#171939','#68aad2','#8bfafa','#4a4c7c'],
      dark:['#d8a1b6','#66396a','#432c5d','#251e46','#dc7687','#f9d6af','#733960'],
      green:['#e8e994','#528360','#2d5c58','#19324a','#9ed682','#f9eeac','#976145']
    })[type]
    r(0,0,w,h,shade)
    const base=Math.round(h*.5+19)
    for(let x=0;x<w;x+=16){r(x+1,0,15,base,wall);r(x+1,0,1,base,'#ffffff15')}
    if(type==='machine'){
      for(let x=-16;x<w;x+=32){
        box(x,4,29,base-10,shade,edge,2)
        for(let i=0;i<3;i++){
          r(x+4,9+i*7,21,5,edge);r(x+5,10+i*7,8+rng()*8,2,wall)
          r(x+21,10+i*7,2,2,rng()>.5?shine:'#ffb862')
        }
        for(let k=0;k<7;k++)r(x+k*3+4,34,2,11,wall)
      }
    }else{
      const W=Math.round(w*(.29+rng()*.19))
      box(-3,-4,W,base-2,sky,edge,2)
      r(0,base*.26,W-5,base*.52,shine)
      for(let i=0;i<18;i++){
        const x=rng()*(W-10),y=base-7-rng()*17
        o(x,y,5,5,i%3?light:wall)
      }
      r(W*.4,0,3,base,edge);r(0,base*.55,W-3,3,edge)
      p('#fff6c124',2,0,18,0,59,base,28,base)
      for(let y=0;y<base-2;y+=31){
        r(w-45,y,45,3,edge);r(w-45,y+2,45,1,light)
        for(let x=w-41;x<w;x+=8){
          const high=Math.round(11+rng()*15)
          box(x,y+31-high,8,high,[wall,shade,shelf,light][Math.floor(rng()*4)],edge)
          r(x+2,y+33-high,4,1,shine);r(x+1,y+26,6,2,shade)
        }
      }
    }
    r(0,base-3,w,h,edge);r(0,base,w,h,shelf);r(0,base,w,2,light)
    for(let i=0;i<w*.34;i++)r(rng()*w,base+4+rng()*(h-base),rng()*12+2,1,i%2?shade:'#ffd9983d')
    if(type==='lab'||type==='green'){
      for(const x of [3,w-12]){
        box(x,base-17,8,16,shade,edge)
        r(x+1,base-16,6,4,light);box(x-1,base-18,10,4,light,edge)
        r(x+2,base-10,4,8,sky)
      }
    }
    if(type!=='machine')star(w-9,9,shine,1)
    l(0,h-3,w,h-3,edge)
  }
  function other(q,w,h,type,rng){
    const {r,o,l,star}=q,space=type==='space',sea=type==='sea',cells=type==='cell'
    const palette=space?['#1e1a4b','#40378a','#151738','#57459a','#6c71c3']:sea?['#55b9c5','#2479a2','#132c58','#84dedc','#186991']:cells?['#41316b','#804a83','#2c2257','#ae68a9','#643c83']:['#23496f','#267c83','#173255','#46bbb7','#246975']
    const grad=q.ctx.createLinearGradient(0,0,0,h)
    for(const t of [0,1,2])grad.addColorStop(t*.5,palette[t])
    r(0,0,w,h,grad)
    if(space){
      for(let i=0;i<w;i++){
        const x=rng()*w,y=rng()*20+x*.21
        o(x,y,2+rng()*9,2+rng()*5,'#8761cb13')
      }
      for(let i=0;i<w*.64;i++)star(rng()*w,rng()*h,[paper,'#929ee3','#ffb777'][i%3],i%13?0:1)
      l(w-8,9,w-20,16,'#9ca4fa');star(w-20,16,paper,2)
    }else{
      if(sea){
        for(let x=-12;x<w;x+=20)q.p('#baffff20',x,0,x+11,0,x-27,h,x-29,h)
        for(let i=0;i<w*.6;i++)r(rng()*w,rng()*6,1+rng()*8,1,'#a7fff5')
      }
      for(let i=0;i<w*.12;i++){
        const x=rng()*w,y=rng()*h,d=1+Math.round(rng()*(sea?4:10))
        o(x,y,d,d,palette[3]);o(x,y,d-1,d-1,palette[4])
        if(cells)o(x+1,y,d*.45,d*.44,palette[1])
        r(x-1,y-d+1,2,1,'#fffbd9b7')
      }
      for(let i=0;i<w*.3;i++)r(rng()*w,rng()*h,1,1,'#c5ffff81')
      if(sea)for(let x=0;x<w;x+=4){
        const ht=rng()*16+4
        for(let i=0;i<ht;i++)r(x+Math.sin(i*.31+x)*2,h-i,3,2,i<9?'#123454':'#1c5165')
      }
    }
  }
  function drawScene(id,W,H){
    const {scene,draw}=sprites.get(id)
    const rng=random(1213+[...id].reduce((a,x)=>a*31+x.charCodeAt(0),0))
    return bake(W,H,q=>{
      if(skies[scene])landscape(q,W,H,scene,rng)
      else if(['lab','library','machine','dark','green'].includes(scene))interior(q,W,H,scene,rng)
      else other(q,W,H,scene,rng)
      q.move(Math.floor((W-80)/2),Math.floor((H-70)/2),()=>{
        if(!['space','sea','cell','spore'].includes(scene))q.o(40,63,35,5,'#12132c69')
        draw(tools(q))
      })
    })
  }
  const originals=new Map()
  A.picture=id=>{
    const c=document.createElement('canvas')
    c.className='preview'
    return A.raster(c,(ctx,w,h)=>{
      const n=Math.max(1,Math.round(w/160))
      if(A.covers[id]&&w/h>=1.42 && w<=160*n && h<=90*n && w>=148*n && h>=82*n){
        if(!originals.has(id))originals.set(id,bake(160,90,A.covers[id]))
        const k=n
        const x=(w-160*k)/2,y=(h-90*k)/2
        A.place(ctx,originals.get(id),k,x,y)
        return
      }
      const k=Math.max(1,Math.min(Math.floor(w/81),Math.floor(h/71),Math.round(h/89)))
      const W=Math.ceil(w/k),H=Math.ceil(h/k)
      A.place(ctx,drawScene(id,W,H),k,Math.floor((w-W*k)/2),Math.floor((h-H*k)/2))
    })
  }
  A.palette={ink,paper,sun,cool}
})(Arcade)
