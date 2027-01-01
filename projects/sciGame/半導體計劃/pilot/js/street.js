/* 放學後的街口。場景和招牌使用同一組座標，窄畫面改成三排。 */
(function(A){
'use strict';
const {ink:I,shadow:S,cream:W,gold:Y,random,brush,bake,kitty}=A.pixel;
const floor=Math.floor,round=Math.round;
function layout(w,h,order){
  const ratio=w/h,trial=order.length===2,tall=ratio<(trial?.94:1.24);
  // 為直向的三排預留屋頂、招牌和手指間距。舞台的寬高由相同比例推得。
  const width=round(tall?Math.max(trial?226:277,ratio*(trial?350:460)):
    trial?Math.max(ratio*213,336):Math.max(508,ratio*268));
  const height=round(width/ratio),front=height-(tall?43:36);
  const y=round(trial?height*(tall?.43:.68):tall?height*.354:height*.536);
  const mid=round(y+(front-y)*.56);
  const left=tall?.25:.167,right=1-left;
  const coords=trial?(tall?[[.32,y],[.68,round(height*.83)]]:[[.28,y],[.72,y]]):tall?
    [[left,y],[right,y],[left,mid],[.5,front],[right,mid]]:
    [[left,y],[right,y],[.5,y],[.698,front],[.302,front]];
  return {width,height,y,tall,front,mid,trial,points:order.map((id,i)=>({id,x:round(width*coords[i][0]),y:coords[i][1]}))};
}
function sky(q,n,rand){
  const {r,o,l,p,ctx}=q,{width:w,height:h,y,tall}=n;
  const horizon=y-24, sunX=round(w*(tall?.516:.337)),sunY=round(horizon*.53);
  const grad=ctx.createLinearGradient(0,0,0,horizon);
  for(const [a,c] of [[0,'#483582'],[.25,'#9458ad'],[.49,'#ee7c92'],[.7,'#ffad6a'],[.93,'#ffdb85']])grad.addColorStop(a,c);
  r(0,0,w,h,grad);
  // 金色餘暉與薄雲
  const glow=ctx.createRadialGradient(sunX,sunY,3,sunX,sunY,horizon*.8);
  glow.addColorStop(0,'#ffec9acc');glow.addColorStop(.6,'#ff995635');glow.addColorStop(1,'#ff9d6200');
  r(0,0,w,horizon,glow);
  function cloud(x,base,width,height,light,shade){
    for(let b=0;b<6;b++){
      const xx=x+round(width*b/6),a=round(width/7+rand()*width/7),
        hh=round(height*(.35+.65*Math.sin(b*.57))*(.6+rand()*.55));
      o(xx,base-hh,a,hh,light);o(xx,base-hh+2,a,Math.max(1,hh-1),shade);
    }
    r(x-width*.13,base,width+width*.14,3,shade);r(x-width*.26,base+1,width*.54,1,light);
    r(x+width*.18,base+5,width*.48,1,light);r(x-width*.03,base+7,width*.22,1,light);
  }
  for(let i=0;i<round(w/72);i++)cloud(i*85-22,round(horizon*(.32+rand()*.2)),round(47+rand()*44),round(rand()*6+4),'#ed87a7','#b564a6');
  o(sunX,sunY,21,21,'#ffdc8099');o(sunX,sunY,18,18,'#ffe294');o(sunX,sunY-1,16,16,'#fff7bf');
  for(let i=0;i<round(w/66);i++)cloud(i*76-8,round(horizon*(.62+rand()*.13)),round(33+rand()*43),round(rand()*5+3),'#ffcd87','#f78b81');
  for(let i=0;i<w/6;i++){
    const x=rand()*w,b=rand()*horizon*.65;
    if(Math.abs(x-sunX)<24)continue;
    r(x,b,1+floor(rand()*2),1,rand()>.4?'#ffdda3':'#ffb4b5');
  }
  for(let i=0;i<w/30;i++)r(rand()*w,horizon*(.54+rand()*.22),4+rand()*19,1,'#ffdf93');
  r(sunX-24,sunY+7,27,1,'#ffd184');r(sunX+4,sunY+11,18,1,'#ffb478');
  // 遠山。斜坡的色塊與水塔天線都保持階梯邊緣。
  for(let j=0;j<3;j++){
    const color=['#c96c90','#9e5887','#604778'][j];
    for(let x=0;x<w;x+=2){
      const d=Math.sin(x/34)+.7*Math.sin(x/15+.2)+.34*Math.sin(x/7);
      const k=round(horizon-20+j*9-9*d-rand()*2-5*Math.sin(x/(19+j*20)+j));
      r(x,k,2,horizon-k+26,color);
    }
  }
  for(let i=0;i<2;i++){
    let x=-4;
    while(x<w){
      const a=round(7+rand()*16),b=horizon-round(rand()*(i?15:21))+i*7,
        color=i?'#393862':'#684477',edge=i?'#665184':'#ac6186';
      r(x,b,a,32,color);r(x,b,a,1,edge);r(x,b,2,31,edge);
      if(rand()>.53){
        r(x+3,b-6,6,7,color);r(x+3,b-6,6,1,edge);r(x+3,b-4,5,1,edge);
        r(x+4,b-8,4,2,color);
      }else if(rand()>.6){r(x+3,b-9,1,9,color);r(x+1,b-7,7,1,color);}
      for(let bx=x+3;bx<x+a-2;bx+=4)for(let by=b+3;by<horizon+7;by+=5){
        if(rand()>.38)r(bx,by,2,2,rand()>.56?'#ffd381':'#bd7291');
      }
      x+=a+floor(rand()*4);
    }
  }
  const poles=tall?[[-12,12],[w-11,43],[w+33,24]]:[[-30,15],[24,44],[round(w*.405),79],[round(w*.635),67],[w-23,35],[w+20,4]];
  const wire='#382853';
  poles.forEach(([x,dy],i)=>{
    const top=round(dy*horizon/120);
    r(x,top,3,horizon-top+21,wire);r(x,top,1,horizon-top+21,'#633a61');
    r(x-7,top+4,18,2,wire);r(x-4,top+10,13,2,wire);
    for(let j=0;j<3;j++){r(x+j*7-6,top+1,2,4,wire);r(x+j*7-6,top+1,2,1,'#ea9581');}
    if(!i)return;
    const [ax,ay]=poles[i-1];
    for(let j=0;j<3;j++){
      const cnt=x-ax;
      for(let k=0;k<cnt;k++){
        const t=k/cnt;
        const y0=round(ay*horizon/120);
        const row=y0+(top-y0)*t+cnt*(.32-j*.056)*t*(1-t)+j*4+2;
        r(ax+k,row,1,1,j===2?'#613761':wire);
      }
    }
  });
  // 一小群歸巢的鳥
  const b=round(horizon*.37);
  for(const [x,dy] of [[0,0],[10,-6],[20,-3],[28,-10]]){
    const a=sunX+27+x;
    l(a,b+dy,a+3,b+dy+2,S);l(a+3,b+dy+2,a+6,b+dy-1,S);
  }
}
function tree(q,x,y,size,rand,near=false){
  const {r,l,o}=q;
  const colors=near?['#161e40','#153455','#22505f','#286965','#4f946c']:['#222249','#253e5b','#236065','#3e826f','#90b45c'];
  r(x-3,y-size,7,size,I);r(x-2,y-size,3,size,'#6b3e53');
  l(x,y-6,x-size*.4,y-size,I,3);l(x,y-9,x+size*.42,y-size,I,3);
  for(let j=0;j<2;j++)for(let i=0;i<6;i++){
    const dx=round(x+size*(rand()-.5)),dy=round(y-size*(.69+rand()*.52+j*.18));
    const a=Math.max(5,round(size*(.26+rand()*.25)));
    o(dx,dy+2,a+2,a,colors[0]);o(dx,dy,a,a,colors[1]);
    o(dx-1,dy-a*.21,a-1,round(a*.75),colors[2]);
    o(dx-2,dy-a*.49,round(a*.68),round(a*.5),colors[3]);
    for(let k=0;k<13;k++){
      const v=round(rand()*a*1.45)-round(a*.8),b=round(rand()*a)+dy-a;
      r(dx+v,b,1+floor(rand()*4),1+floor(rand()*2),colors[k<4?4:k<8?3:2]);
    }
  }
}
function post(q,x,y){
  const {r,box,o}=q;
  box(x-3,y-28,6,29,'#61456a');r(x-1,y-29,1,26,'#bc725f');
  box(x-5,y-32,10,10,Y);r(x-3,y-31,5,7,W);
  r(x-6,y-34,12,3,I);r(x-3,y-36,6,2,I);r(x-1,y-38,2,2,Y);
  r(x-6,y-3,12,3,I);o(x,y-27,13,12,'#ffd05717');o(x,y-27,8,8,'#ffdf6730');
}
function town(q,n){
  const {p,r,o,l,box}=q,{width:w,height:h,y,tall,points,mid,front,trial}=n;
  const rand=random(36),grass='#44765f';
  sky(q,n,rand);
  const horizon=y-17;
  r(0,horizon,w,h-horizon,grass);
  for(let x=0;x<w;x+=6){
    const high=floor(rand()*8);r(x,horizon-high,6,high+6,'#235264');
    r(x,horizon-high,6,2,'#588460');
  }
  for(let x=-5;x<w;x+=25+Math.floor(rand()*13))tree(q,x,horizon,round(10+rand()*17),rand);
  for(let x=-2;x<w;x+=14){
    if(Math.abs(x-w*.48)<18)continue;
    r(x,y-21,16,8,S);r(x,y-20,16,3,'#b1655d');r(x,y-20,16,1,'#eca373');
    box(x,y-25,6,15,'#844654');r(x+1,y-24,4,3,'#f4be83');
  }
  // 草地上保留大片暗面，聚光在攤子周圍。
  for(let i=0;i<w*(h-horizon)/220;i++){
    const x=floor(rand()*w),z=round(horizon+rand()*(h-horizon));
    o(x,z,round(rand()*14+4),round(rand()*5+2),['#377062','#497960','#56875c','#396962'][i%4]);
  }
  const by=tall?[y,mid,front]:[y,front];
  const path=trial?(tall?[y,points[1].y]:[y]):by;
  const center=round(w*.5);
  function trail(width,color){
    for(let v=horizon;v<h;v++){
      const x=center+Math.sin((v-y)/22)*9+(tall?0:Math.sin((v-front)/31)*14);
      if(!trial||tall)r(x-width,v,width*2,1,color);
    }
    for(const z of path){
      for(let x=0;x<w;x++){
        const t=z+17+round(Math.cos(x/23)*3);
        r(x,t-width+2,1,width*2-4,color);
      }
    }
  }
  trail(17,'#365165');trail(15,'#a56458');trail(13,'#d88860');trail(11,'#e5a56e');
  for(let k=0;k<w*.43;k++){
    const v=path[k%path.length],x=floor(rand()*w);
    r(x,v+10+rand()*15+Math.cos(x/23)*2,round(rand()*5+1),1,rand()>.3?'#bf775e':'#fec178');
  }
  // 迎光的草葉和小花
  for(let k=0;k<w*(h-horizon)/100;k++){
    const x=floor(rand()*w),z=round(horizon+rand()*(h-horizon));
    if(path.some(v=>Math.abs(z-v-17)<15)||Math.abs(x-center)<25)continue;
    r(x,z,4,1,'#275863');r(x+1,z-2,1,2,'#85aa59');r(x+3,z-1,2,1,'#97b65c');
    if(k%5===0){r(x,z-4,3,2,k%3?Y:'#ff8a87');r(x+1,z-5,1,3,k%3?W:'#fcb3ac');}
  }
  for(const place of points){
    const {x,y:b}=place;
    o(x,b-2,58,12,'#243c55');o(x-1,b-4,55,10,'#34495a');
    if(place.id!=='B14'){o(x,b-4,47,8,'#955660');o(x-2,b-4,46,6,'#c68264');}
  }
  if(!trial&&!tall){
    for(let i=0;i<4;i++){
      const x=[.085,.169,.838,.926][i]*w;
      tree(q,round(x),front-8,round(25+rand()*9),rand);
    }
    for(let i=0;i<2;i++){
      const x=round(w*(i?.535:.467));post(q,x,front-26+i*10);
    }
    for(const a of [.047,.298,.713,.952])post(q,round(a*w),y);
  }else{
    post(q,center-2,y+7);
    if(!trial){tree(q,24,front,24,rand);tree(q,w-29,front-6,26,rand);}
    else if(tall){tree(q,w-22,round(y*1.38),23,rand);tree(q,23,front-22,26,rand);}
  }
  for(const a of [0,w])tree(q,a,y+1,tall?19:35,rand,true);
  for(let x=-3;x<w;x+=12){
    const side=Math.abs(x-center)/w>.4;
    if(side&&!tall)tree(q,x,h+15,round(21+rand()*22),rand,true);
    else if((!tall&&Math.abs(x-center)>24)||(tall&&Math.abs(x-center)>55)){
      o(x,h+1,12,floor(rand()*5+4),'#1b3651');o(x-4,h,5,3,'#2a585e');
    }
  }
  if(!tall&&!trial){
    // 巷口的信箱
    const x=round(w*.566);
    box(x,front+1,4,14,'#774353');box(x-5,front-10,14,14,'#bd384e');
    r(x-4,front-9,12,2,'#f37c52');r(x-3,front-6,9,2,I);r(x,front,4,2,W);
  }
}
function street(canvas,buttons,order,selected,signal,reduce){
  const ctx=canvas.getContext('2d');
  let n,base,q,timer=0,tick=0;
  function frame(){
    if(!n||signal.aborted||document.hidden)return;
    const t=reduce.matches?8:tick,{points,width:w,tall,y,height:h}=n;
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(base,0,0);
    const highlight=selected();
    for(const point of points){
      const {id,x,y:b}=point,hot=highlight===id;
      q.move(x,b,()=>{
        if(hot){q.o(0,-3,62,15,'#ffe06533');q.o(0,-5,56,12,'#ffb95632');}
        ctx.drawImage(A.places.get(id),-71,-96);
        A.places.animate(q,id,t,hot);
        if(hot){
          if(!tall||b===y){
          const k=(-1-Math.floor((Math.sin(t*.42)+1)*2))+(id==='B14'?-70:id==='A15'?-92:id==='A02'?-95:-85);
          q.p(I,-9,k-9,10,k-9,10,k-6,0,k+4,-9,k-6);
          q.p(Y,-7,k-7,8,k-7,0,k+1);
          q.r(-6,k-7,13,2,W);
          }
          for(let i=0;i<3;i++){
            const f=(t+i*9)%27;
            q.star(i===1?45:-43+i*8,-38-f*1.3,i===1?Y:W,f>24?1:f%9<4?2:3);
          }
        }
      });
    }
    for(let i=0;i<Math.round(w/15);i++){
      const x=((i*287+86)%w)+Math.sin(i*12+t/13)*5;
      const z=y+3+(i*43)%(h-y-7)+Math.sin(i*5+t/11)*4;
      const glow=Math.sin(i+t/5);
      if(glow>.2){q.o(x,z,3,3,'#ffe65526');q.r(x,z,glow>.8?2:1,1,'#fffda9');}
    }
    // 路上的校貓只在畫面中央有足夠留白時出現。
    if(!tall&&!n.trial){
      const x=round(w*.5),b=n.front+10;
      q.o(x,b+1,14,3,'#46314e80');
      q.l(x+6,b-6,x+16,b-9,I,4);q.l(x+16,b-9,x+16,b-14,I,4);
      q.l(x+7,b-5,x+17,b-8,Y,2);q.l(x+17,b-8,x+17,b-12,Y,2);
      q.box(x-8,b-12,17,13,Y);q.r(x-5,b-8,10,7,W);
      q.r(x-5,b-1,4,2,I);q.r(x+2,b-1,4,2,I);
      kitty(q,x-12,b-29+Number(t%30<12),t%47<3?'blink':'');
    }
  }
  function resize(){
    if(signal.aborted||!canvas.clientWidth||!canvas.clientHeight)return;
    const layoutNext=layout(canvas.clientWidth,canvas.clientHeight,order);
    if(n&&n.width===layoutNext.width&&n.height===layoutNext.height)return;
    n=layoutNext;
    canvas.width=n.width;canvas.height=n.height;
    canvas.parentElement.dataset.tall=String(n.tall);
    q=brush(ctx);
    base=bake(n.width,n.height,p=>town(p,n));
    for(const point of n.points){
      const btn=buttons[point.id];
      btn.style.left=(point.x*100/n.width)+'%';
      btn.style.top=((point.y+7)*100/n.height)+'%';
      btn.style.setProperty('--scene-width',(11400/n.width)+'%');
      btn.style.setProperty('--place-ratio',String(114/(point.id==='B14'?72:n.tall?92:86)));
    }
    frame();
  }
  function loop(){
    clearInterval(timer);
    if(!document.hidden&&!signal.aborted&&!reduce.matches)timer=setInterval(()=>{tick++;frame()},100);
    frame();
  }
  const watch=new ResizeObserver(resize);
  resize();watch.observe(canvas);
  document.addEventListener('visibilitychange',loop,{signal});
  reduce.addEventListener('change',loop,{signal});
  signal.addEventListener('abort',()=>{watch.disconnect();clearInterval(timer);},{once:true});
  loop();return frame;
}
A.street={layout,street,town};
})(Arcade);
