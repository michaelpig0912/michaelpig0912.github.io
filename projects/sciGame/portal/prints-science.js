// Sliding scales, ridge lines and the night shift.
(function(A){
  'use strict'
  const {ink,paper,sun,cool}=A.palette
  const tile=A.illustrate,red='#e85547',rose='#ffae9e',wine='#963446',jade='#268869',lime='#abdf61'
  const orange='#ff8c36',purple='#8663be',blue='#306db3',silver='#b0c7db',slate='#4d5277'
  function block(q,x,y,w=21,c=silver){
    const {p,plank,l}=q
    plank(x,y,w,w,c,slate,paper)
    p(ink,x,y,x+8,y-6,x+w+7,y-6,x+w+7,y+w-6,x+w,y+w,x+w,y)
    p(slate,x+w,y+1,x+w+6,y-4,x+w+6,y+w-7,x+w,y+w-1)
    p(paper,x+1,y-1,x+9,y-5,x+w+5,y-5,x+w-1,y-1)
    l(x+4,y+w-6,x+w-6,y+4,'#ffffff69',2)
  }
  function cylinder(q,x,y,c,h=20){
    q.plank(x,y,15,46,'#cbe7e0','#767fa8',paper)
    q.r(x+1,y+42-h,12,h,c);q.r(x+2,y+43-h,2,h-1,'#ffffffa9')
    for(let i=0;i<7;i++)q.r(x+8,y+6+5*i,5,1,slate)
    q.plank(x-2,y,19,5,'#72b0d2','#584786',paper)
    q.plank(x-3,y+43,21,5,'#629dd2','#44406e',paper)
  }
  function ship(q,x,y){
    q.move(x,y,()=>{
      q.p(ink,-35,0,36,0,26,14,-25,14)
      q.p(red,-32,2,32,2,25,12,-24,12)
      q.r(-25,3,50,3,paper)
      q.plank(-22,-14,19,15,paper,'#848cb7',paper)
      q.r(-19,-11,12,4,blue);q.r(-16,-23,4,9,ink)
      q.r(-12,-23,9,5,red)
    })
  }
  function ray(q,x,y,d,dir,c=sun){
    for(let k=-1;k<=1;k++)q.l(x,y,x+d*dir,y+k*9,c,1)
  }
  function magnet(q,x,y){
    q.move(x,y,()=>{
      q.o(0,0,20,19,ink);q.o(0,0,18,17,red);q.o(0,0,9,9,ink)
      q.r(-20,-19,40,18,ink)
      for(const u of [-18,10]){
        q.r(u,-20,9,22,red);q.box(u-1,-24,11,10,silver)
        q.r(u+1,-22,6,2,paper);q.r(u+1,-13,2,14,rose)
      }
      q.r(-8,-19,17,20,'#2b3962')
      q.o(0,0,7,8,'#2b3962')
    })
  }
  tile('C1','lab',q=>{
    q.plank(4,41,48,20,'#5a98a2',slate,cool)
    q.plank(8,36,40,6,silver,slate,paper)
    q.box(11,46,25,10,ink);q.ball(44,50,4,sun,orange)
    for(let i=0;i<4;i++)q.r(14+i*5,48,3,6,lime)
    block(q,14,14,22)
    cylinder(q,60,14,blue,22);q.twinkle(43,16)
  })
  tile('C2','green',q=>{
    q.plank(6,14,68,48,'#4e8ca9','#272b51',cool)
    for(let i=0;i<3;i++){
      const x=11+21*i
      q.plank(x,7,17,49,paper,'#c3a981','#fff')
      for(let j=0;j<3;j++)q.o(x+8,18+11*j+(i%2?j*2:0),5,3,[purple,red,blue][(i+j)%3])
      q.r(x+3,47,11,1,ink)
      q.box(x+5,3,7,9,orange)
    }
    q.r(8,51,63,6,'#77f0fac5');q.r(9,52,61,1,paper);q.twinkle(8,26)
  })
  tile('C3','sun',q=>{
    q.plank(12,24,28,24,'#df6643',wine,rose)
    q.plank(15,46,11,16,'#f6a85b',wine,paper)
    q.p(ink,19,26,44,12,44,57,19,45)
    q.p(paper,21,27,43,15,43,54,21,44)
    q.ball(44,34,9,red,wine,rose,22);q.o(45,34,5,17,ink);q.o(43,34,3,8,orange)
    q.ball(14,35,5,sun,orange)
    for(let i=0;i<3;i++)for(let y=-6-i*4;y<=6+i*4;y++)q.r(56+i*7-y*y*.025,34+y,3,1,paper)
  })
  tile('C4','dark',q=>{
    ray(q,59,41,20,1,paper)
    q.plank(10,28,43,29,'#54628b','#34325a',silver)
    for(const x of [19,42]){
      q.ball(x,20,12,silver,slate,paper)
      for(let i=0;i<4;i++)q.o(x+Math.sin(i*Math.PI/2)*6,20+Math.cos(i*Math.PI/2)*6,3,3,ink)
    }
    q.r(16,40,17,3,ink);q.r(16,46,17,3,ink)
    q.stroke(16,54,12,63,4,slate);q.stroke(39,54,45,63,4,slate)
    q.plank(45,33,17,18,'#4f92a7',slate,cool)
    q.ball(62,41,6,cool,blue,paper,11);q.twinkle(67,14)
  })
  tile('C5','ocean',q=>{
    q.plank(35,41,11,26,'#d58e51','#964348',paper)
    q.ball(40,24,18,red,wine,rose)
    q.plank(21,23,38,26,orange,wine,sun)
    q.r(23,21,32,7,red);q.r(24,31,31,6,'#ffca68')
    q.r(26,19,4,19,'#fff5beab')
    q.o(48,50,3,7,red);q.o(48,59,2,3,rose)
    q.smile(40,23,7);q.twinkle(12,31);q.twinkle(63,13)
  })
  tile('C6','space',q=>{
    for(const [x,y] of [[18,17],[32,45],[60,24],[69,38],[27,62],[11,39]])q.stroke(32,35,x,y,4,silver)
    q.ball(20,17,11,red,wine);q.ball(53,23,14,blue,slate,cool)
    for(const [x,y] of [[69,38],[27,58],[11,39]])q.ball(x,y,7,paper,'#b2acce')
    q.ball(34,38,15,'#696d94','#3f3763',cool);q.twinkle(60,55)
  })
  tile('D1','lab',q=>{
    q.plank(7,46,66,17,'#5c8598',slate,paper);q.plank(5,42,70,6,silver,slate,paper)
    q.box(22,51,26,9,ink);q.ball(60,54,4,red,wine)
    for(let i=0;i<4;i++)q.r(25+6*i,53,3,5,cool)
    q.ball(39,31,14,cool,blue,paper,12)
    q.r(33,12,12,15,ink);q.r(35,14,8,14,cool);q.box(31,11,16,5,paper)
    q.o(38,34,10,6,purple);q.r(33,29,6,2,rose)
    for(const [x,y,d] of [[36,5,3],[47,6,2],[56,15,4]])q.ball(x,y,d,lime,jade)
    q.twinkle(14,26)
  })
  tile('D2','machine',q=>{
    for(const dx of [0,33]){
      q.move(dx,0,()=>{
        q.plank(12,14,22,46,silver,slate,paper)
        q.plank(9,12,28,14,silver,slate,paper)
        q.r(14,17,18,3,ink)
        for(let i=0;i<6;i++)q.l(12,31+5*i,34,26+5*i,ink,2)
        if(dx)for(let i=0;i<26;i++){
          const x=13+i*7%20,y=15+i*17%43
          q.o(x,y,3,3,i%2?'#983e2d':'#bc542f');q.r(x-1,y-1,2,2,orange)
        }
      })
    }
    q.twinkle(14,13);q.twinkle(40,47)
  })
  tile('D3','lab',q=>{
    for(const [i,c] of [red,lime,blue].entries())cylinder(q,6+i*26,16,c,22+i*3)
    q.plank(8,6,65,10,ink,slate,silver)
    for(const [i,c] of [red,orange,sun,lime,jade,cool,blue,purple].entries())q.r(10+i*8,8,7,5,c)
    q.twinkle(10,39)
  })
  tile('D4','dawn',q=>{
    for(const [y,c,s] of [[11,red,1],[39,'#36adac',-1]]){
      q.move(40,y,()=>{
        q.ctx.scale(s,1)
        q.plank(-32,2,55,18,c,wine,paper)
        for(let i=0;i<4;i++)q.box(-28+i*10,6,8,7,cool)
        q.p(ink,17,2,25,2,35,17,34,21,17,21)
        q.p(c,19,4,24,4,32,17,32,19,19,19)
        q.p(paper,21,5,24,5,29,13,21,13)
        for(const x of [-22,19])q.ball(x,21,4,slate,ink,cool)
        q.r(-37,25,74,2,ink)
      })
    }
  })
  tile('D5','green',q=>{
    block(q,18,21,38,'#f3b35e')
    q.r(34,22,8,14,paper)
    q.p(paper,34,21,42,21,49,16,41,16)
    q.p(jade,23,51,29,40,34,45,32,48,44,48,44,53)
    q.p(jade,34,39,40,30,52,51,45,51,40,42)
    q.twinkle(11,36);q.leaf(51,18,1,2)
  })
  tile('D6','ocean',q=>{
    ship(q,40,43)
    block(q,42,25,17,orange)
    q.r(5,58,71,3,cool);q.r(14,61,24,1,paper)
    q.twinkle(62,12)
  })
  tile('E1','space',q=>{
    q.ball(55,17,13,'#46b9d5',blue,cool)
    q.p(lime,46,9,53,5,61,9,60,14,54,15,53,23,49,15)
    q.o(39,61,38,7,slate)
    q.o(39,60,36,6,'#b3b5d6')
    for(const x of [11,25,63])q.o(x,62,4,1,slate)
    q.plank(12,47,50,8,'#e8aa61',slate,sun)
    block(q,21,18,28,orange)
    for(const x of [18,52])q.ball(x,55,6,slate,ink,cool)
    for(let i=0;i<3;i++)q.r(4+i*2,25+i*6,12-i*2,2,cool)
    q.twinkle(69,42)
  })
  tile('E2','sun',q=>{
    q.plank(12,2,57,8,'#c47b44','#6d3f42',sun)
    q.stroke(26,10,26,20,3,slate);q.stroke(56,10,56,20,3,slate)
    for(const x of [26,56]){
      q.ball(x,23,12,orange,wine,sun)
      q.ball(x,23,5,slate,ink,silver)
    }
    q.stroke(14,19,14,42,2,sun);q.stroke(67,19,67,59,2,sun)
    q.stroke(37,20,37,43,2,sun)
    block(q,15,43,22,'#c88c4a')
    q.p(ink,61,56,75,56,68,66);q.p(sun,64,57,72,57,68,63)
    q.twinkle(49,51)
  })
  tile('E3','machine',q=>{
    q.plank(15,5,50,56,orange,wine,sun)
    q.plank(20,10,40,21,paper,'#d2ae86',paper)
    for(let i=0;i<7;i++)q.r(25+5*i,13,2,4,slate)
    q.stroke(38,26,48,14,1,red)
    q.ball(40,42,8,slate,ink,cool)
    q.l(37,44,42,39,paper,2)
    for(const [x,s,c] of [[24,-1,ink],[54,1,red]]){
      q.ball(x,54,4,c,ink)
      q.l(x,55,x+8*s,65,c,2);q.l(x+8*s,65,x+15*s,50,c,2)
      q.stroke(x+15*s,51,x+15*s,34,3,c);q.r(x+15*s+1,27,1,7,paper)
    }
    q.twinkle(9,20)
  })
  tile('E4','sun',q=>{
    for(const [x,y] of [[5,11],[42,20]]){
      q.plank(x,y,33,49,'#b4624b','#65384b',orange)
      q.r(x+1,y+4,30,10,'#eeb06e');q.r(x+1,y+16,30,13,slate);q.r(x+1,y+31,30,8,'#fa9b59')
      for(let i=0;i<7;i++)q.r(x+2+i*4,y+33+i%4,2,1,wine)
      for(let i=0;i<35;i++){const t=i*.25;q.r(x+15+Math.cos(t)*t*.65,y+21+Math.sin(t)*t*.65,2,2,paper)}
      q.r(x+1,y+1,31,4,jade);q.r(x,y,32,2,lime)
    }
    q.twinkle(53,12)
  })
  tile('E5','ocean',q=>{
    q.p(ink,1,51,29,27,66,30,79,45,52,63,22,63)
    q.p('#b66948',3,51,28,33,68,37,76,45,51,61,24,61)
    q.p(jade,4,50,28,27,59,29,76,43,45,55,23,54)
    q.p(ink,16,44,34,12,46,12,62,44)
    q.p('#975051',18,43,35,14,44,14,59,43)
    q.p('#cd7850',20,42,35,14,40,14,29,42)
    q.p(red,31,22,34,13,46,12,52,28,41,22,40,35,35,21)
    q.r(35,14,10,4,sun)
    for(let i=0;i<4;i++)q.o(37+i%2*6,13-i*2.5,4+i,3,slate)
    q.twinkle(14,25)
  })
  tile('E6','space',q=>{
    q.ball(39,34,24,'#fff0bc','#9485bb','#ffffe5')
    q.o(32,29,19,22,'#484675');q.o(28,27,14,18,'#353763')
    q.o(51,46,4,5,'#d3a791');q.o(56,35,2,2,'#d3a791')
    q.o(22,33,4,3,'#38325f');q.o(38,19,4,4,'#58538b')
    q.twinkle(60,13);q.twinkle(12,42);q.twinkle(47,62)
  })
  tile('F1','night',q=>{
    q.plank(11,7,59,52,'#7486a2',slate,paper)
    q.plank(16,12,49,24,'#bcf1ae','#528e79',paper)
    for(let i=0;i<4;i++){
      const x=21+i*11
      q.box(x,18,8,11,ink,ink);q.r(x+2,20,4,7,lime);if(i%2)q.r(x+2,23,4,2,ink)
    }
    q.stroke(28,56,28,65,3,slate);q.stroke(56,56,56,65,3,slate)
    q.ball(23,46,4,red,wine)
    q.p(ink,41,30,56,30,46,42,54,42,34,63,38,48,31,48)
    q.p(sun,42,32,52,32,43,44,50,44,37,58,40,46,34,46)
    q.twinkle(66,10)
  })
  tile('F2','machine',q=>{
    magnet(q,39,32)
    q.plank(13,50,55,8,'#e4a451',wine,sun)
    for(const x of [23,56])q.ball(x,60,5,slate,ink,paper)
    for(const s of [-1,1]){
      q.l(38+s*23,15,38+s*32,10,sun,2)
      q.r(38+s*29,20,5,2,orange)
    }
    q.twinkle(38,17)
  })
  tile('F3','machine',q=>{
    q.ball(40,34,30,'#256566','#183e58',jade)
    for(let d=9;d<=27;d+=9)for(let i=0;i<128;i++){
      const t=i*Math.PI/64
      q.r(40+d*Math.cos(t),34+d*Math.sin(t),1,1,'#63aa9429')
    }
    for(let d=0;d<7;d++)q.o(22+d*3,22+Math.sin(d)*5,3,5,d>2?orange:lime)
    q.o(32,24,3,4,red)
    q.l(12,34,68,34,'#69b690');q.l(40,6,40,62,'#69b690')
    q.p('#92ef724f',40,34,64,23,64,46)
    q.l(40,34,64,23,lime,2);q.ball(40,34,3,cool,jade)
    q.twinkle(66,15)
  })
  tile('F4','ocean',q=>{
    q.plank(9,24,62,35,'#697896','#373055',silver)
    q.plank(24,16,31,11,slate,ink,silver)
    q.r(15,19,7,6,ink);q.r(59,25,8,5,red)
    q.ball(40,42,18,silver,slate,paper)
    q.ball(40,42,13,blue,ink,cool);q.o(42,44,7,7,'#312b60')
    q.r(34,36,7,2,paper);q.r(33,38,3,3,paper)
    q.box(13,28,9,5,paper)
    q.twinkle(64,12)
  })
  tile('F5','grove',q=>{
    q.plank(12,33,58,26,'#f2ca7d','#8c655e',paper)
    for(let i=0;i<5;i++)q.box(16+i*10,38,9,13,cool)
    q.plank(31,24,20,37,'#fff6c6','#af7c46',paper)
    q.ball(41,34,6,paper,orange,paper)
    q.r(40,30,1,6,ink);q.r(40,35,4,1,ink)
    q.box(36,47,10,14,slate);q.leaf(40,24,-1);q.leaf(41,24,1,4)
    for(const x of [12,68]){
      q.stroke(x,43,x,64,3,'#9f5548');q.ball(x,43,9,lime,jade)
    }
    q.r(17,65,43,2,cool);q.twinkle(61,24)
  })
  tile('F6','dawn',q=>{
    for(const [x,y] of [[23,19],[56,28]]){
      q.p(ink,x-3,y,x+3,y,x+5,62,x-4,62)
      q.p(paper,x-1,y,x+2,y,x+3,61,x-2,61)
      for(let i=0;i<3;i++){
        const t=i*2*Math.PI/3-.59
        q.stroke(x,y,x+20*Math.cos(t),y+20*Math.sin(t),2,paper)
      }
      q.ball(x,y,4,red,wine)
    }
    q.plank(23,44,32,17,blue,slate,cool)
    for(let i=0;i<3;i++)q.r(29+9*i,45,1,14,cool)
    q.r(24,52,29,1,cool);q.twinkle(44,9)
  })
  tile('X1','space',q=>{
    q.ball(33,34,23,'#46bac8',blue,cool)
    q.o(32,32,11,9,purple);q.o(29,30,5,4,rose)
    for(let i=0;i<10;i++)q.o(33+Math.cos(i*.628)*16,34+Math.sin(i*.628)*16,2,2,lime)
    q.plank(13,48,58,14,sun,orange,paper)
    for(let i=0;i<14;i++)q.r(16+4*i,49,1,i%3?4:8,ink)
    q.twinkle(63,19);q.twinkle(12,28)
  })
  tile('X2','green',q=>{
    q.stroke(10,29,11,47,3,slate);q.stroke(11,47,23,54,3,slate)
    q.stroke(22,54,63,54,3,slate);q.stroke(63,54,64,33,3,slate)
    q.leaf(8,34,1,7)
    q.plank(55,21,22,20,'#e79035','#914036',sun)
    q.r(58,14,3,8,ink);q.r(70,14,3,8,ink)
    q.p(ink,35,6,51,6,40,26,52,26,25,61,30,35,17,35)
    q.p(sun,36,8,48,8,37,28,48,28,28,55,33,33,20,33)
    q.l(35,14,25,30,paper,2)
    q.twinkle(12,13);q.twinkle(61,53)
  })
  tile('X3','dawn',q=>{
    q.plank(8,13,54,49,paper,'#b86b4f','#fff')
    q.r(9,14,51,10,red)
    for(let i=0;i<5;i++)q.plank(13+10*i,9,5,12,silver,slate,paper)
    for(let j=0;j<4;j++)for(let i=0;i<5;i++)q.r(13+i*9,28+7*j,5,4,(i+j)%3?slate:red)
    q.move(45,46,()=>{
      q.ball(0,0,17,orange,wine,paper,11)
      q.ball(12,-8,9,slate,ink,cool)
      q.o(14,-9,3,3,paper);q.o(15,-9,2,2,ink)
      q.p(sun,20,-8,30,-4,20,-3)
      q.p(ink,1,3,-7,-12,-17,-16,-12,-2,-6,5)
      q.p(blue,-2,2,-8,-10,-15,-13,-10,-3,-6,3)
    })
    q.twinkle(65,22)
  })
})(Arcade)
