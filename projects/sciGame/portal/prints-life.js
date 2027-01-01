// Illustrated field notes. All coordinates in this file refer to source pixels.
(function(A){
  'use strict'
  const {ink,paper,sun,cool}=A.palette
  const tile=A.illustrate,red='#ed4d4a',rose='#ff99a2',wine='#8c2e51',jade='#268869',lime='#a7ea68'
  const orange='#ff8c36',purple='#7651b4',blue='#2e73b9'
  function sheet(q,x=14,y=8,w=50,h=54){
    q.plank(x,y,w,h,'#bf7356','#753c50','#faa764')
    q.plank(x+4,y+4,w-8,h-9,paper,'#ddac78','#fffddd')
    q.plank(x+w/2-10,y-2,20,8,'#6998b6','#40426c',cool)
  }
  function flower({o,r},x,y,n=6,c=rose){
    for(const color of [ink,c])for(let i=0;i<5;i++){
      const t=i*2*Math.PI/5-1.57,d=n+(color===ink?1:0)
      o(x+Math.cos(t)*n*1.35,y+Math.sin(t)*n*1.35,d,d,color)
    }
    o(x,y,n,n,wine);o(x,y-1,n-1,n-1,sun);r(x-2,y-3,3,1,paper)
  }
  function sprig(q,x,y,h){
    q.stroke(x,y-h,x,y,3,jade)
    q.leaf(x+1,y-h/2,-1);q.leaf(x+2,y-h/2-5)
    flower(q,x+1,y-h)
  }
  function letter(q,x,y,c=paper){
    const {plank,l,p}=q
    plank(x,y,32,22,c,'#ab5660','#ffdc90')
    l(x+1,y+18,x+12,y+8,'#be6754');l(x+30,y+18,x+21,y+8,'#be6754')
    p('#dc8f61',x+1,y+1,x+31,y+1,x+16,y+15)
    p(c,x+1,y+1,x+31,y+1,x+16,y+12)
    q.ball(x+16,y+12,3,red,wine)
  }
  function lens(q,x,y){
    q.stroke(x+10,y+11,x+22,y+24,8,'#7b4850')
    q.stroke(x+17,y+18,x+24,y+25,6,orange)
    q.l(x+18,y+18,x+25,y+25,sun,2)
    for(const [d,c] of [[18,ink],[16,'#f48c39'],[15,sun],[13,ink],[12,paper],[11,'#90d5d7']])q.o(x,y,d,d,c)
    q.l(x-10,y-4,x-5,y-9,paper,2);q.r(x-9,y+1,2,2,paper)
  }
  function drop(q,x,y,c='#4ed6ed'){
    const {p,o,l}=q
    p(ink,x-13,y-6,x,y-29,x+13,y-6)
    o(x,y,15,15,ink);o(x,y,14,14,blue)
    p(c,x-12,y-5,x,y-26,x+11,y-5)
    o(x-1,y-2,12,12,c);l(x-8,y-4,x-4,y-12,paper,2);o(x-9,y+2,2,2,paper)
    q.smile(x+1,y,5)
  }
  function seed(q,x,y){
    q.ball(x,y,8,lime,'#4a994a','#f7ffb3',8)
    q.l(x+4,y+4,x+5,y+2,jade)
  }
  function fish(q,x,y){
    const {o,p,l,r}=q
    q.move(x,y,()=>{
      p(ink,-17,-3,-37,-15,-34,-3,-36,12,-17,5)
      p(orange,-17,-2,-35,-12,-32,-3,-34,9,-17,4)
      p(ink,-7,-10,1,-21,14,-12,6,-6);p(paper,-6,-10,1,-19,12,-12,6,-8)
      o(3,0,28,15,ink);o(3,0,26,13,'#dd8270');o(4,-2,25,11,paper)
      o(-7,-5,8,8,red);o(1,-9,7,4,orange);o(2,-5,4,4,orange)
      o(20,-7,8,4,red);o(14,-9,4,2,orange)
      p(ink,-5,3,6,5,1,18,-6,16);p(orange,-4,5,4,6,0,16,-5,15)
      r(0,-12,6,2,'#fffefd');r(8,-9,4,1,'#fffefd')
      o(19,-2,4,4,ink);r(17,-4,2,2,paper);l(26,3,32,5,ink)
      for(let i=0;i<4;i++)l(-34+i,-9+i*6,-23,0,'#cf4a3a')
    })
  }
  tile('B14','sea',q=>{fish(q,40,36);q.twinkle(22,10);q.twinkle(63,56)})
  // Investigation bench and cellular-scale instruments.
  tile('A01','lab',q=>{
    sheet(q,9,8,48,55)
    for(let y=21;y<49;y+=9){
      q.box(18,y,6,6,'#fffce2',wine);q.r(27,y+1,19,2,'#a67363');q.r(27,y+4,11,1,'#c49066')
      if(y<39){q.l(18,y+3,20,y+5,jade,2);q.l(20,y+5,25,y-1,jade,2)}
    }
    lens(q,47,36);q.l(40,36,45,41,jade,3);q.l(45,41,53,29,jade,3);q.twinkle(69,16)
  })
  tile('A03','spore',q=>{
    const {plank,box,r,l,o}=q
    plank(8,13,54,46,'#4a8b84','#20525d','#9be191')
    box(13,18,44,34,'#b6ef95','#1d514c',2)
    o(33,35,13,12,'#61bfba');o(32,34,11,10,cool)
    q.ball(47,41,6,purple,'#663975',rose)
    for(const [x,y] of [[21,24],[33,22],[47,27],[22,46]]){
      o(x,y,6,3,jade);r(x-3,y-1,7,1,lime)
    }
    for(const [x,y,s] of [[5,9,1],[62,9,-1],[5,62,1],[62,62,-1]]){
      l(x,y,x+s*7,y,paper,2);l(x,y,x,y+(y===9?8:-8),paper,2)
    }
    q.stroke(45,37,67,9,6,orange);l(48,37,70,9,sun,2)
    q.p(ink,43,37,51,42,41,47);q.p(paper,45,37,50,41,44,44)
    q.twinkle(38,45)
  })
  tile('A04','cell',q=>{
    for(const [x,y,d] of [[12,48,7],[63,18,11],[68,53,4],[18,14,5],[36,34,24]]){
      q.ball(x,y,d,'#5adfe4','#387dcc','#bdfff6')
      q.o(x+3,y+4,d*.34,d*.31,'#328ac0')
    }
    q.smile(36,33,9);q.twinkle(58,45)
  })
  tile('A05','machine',q=>{
    q.plank(14,3,52,63,'#4a608f','#342656','#93c4e2')
    q.plank(19,7,42,14,ink,'#514a87','#99f3fe')
    for(let i=0;i<5;i++)q.r(35+i*4,11,2,6,cool)
    q.p(sun,23,16,28,10,33,16)
    q.box(20,23,40,39,'#111737')
    for(const x of [21,49]){
      q.plank(x,24,10,37,'#7b8cb4','#364070','#f5f4cd')
      q.r(x+3,28,3,27,'#9fcef2')
    }
    for(let i=0;i<7;i++)q.r(63,28+i*4,1,2,sun)
    q.ball(40,41,12,'#ffb647','#bd4652')
    q.smile(40,41,4);q.twinkle(30,27)
  })
  tile('A06','library',q=>{
    q.plank(5,14,68,48,'#df6143',wine,'#ffab5c')
    q.box(9,18,59,37,'#532e47')
    q.box(10,19,30,35,paper)
    for(let y=22;y<51;y+=4)for(let x=13;x<37;x+=5)q.r(x+(y%3),y,2,1,'#dfbb89')
    q.ball(25,36,6,red,wine)
    for(let i=0;i<3;i++){q.ball(46+8*i,27,6,'#7bc751',jade);q.ball(46+8*i,43,6,orange,'#a03635',sun,8)}
    q.stroke(19,4,72,25,2,'#ffd980');q.stroke(16,11,72,29,2,'#ffe29b');q.twinkle(9,10)
  })
  tile('A07','machine',q=>{
    q.plank(4,48,72,16,'#415476','#293557','#d3ede3')
    for(let i=0;i<6;i++)q.ball(12+i*11,55,4,'#99b6c3','#5d6a9b')
    q.plank(11,13,19,33,'#5cd9ab','#2d8b84',paper)
    q.stroke(24,21,43,12,6,lime);q.stroke(24,31,43,39,6,lime)
    q.ball(23,29,7,blue,ink,cool)
    q.r(19,28,8,2,paper)
    q.p(ink,42,29,64,17,64,41);q.p(sun,46,29,62,20,62,38);q.l(49,29,61,23,paper)
    q.twinkle(65,10)
  })
  tile('A08','grove',q=>{
    const {l,p,stroke,ball}=q
    ball(61,18,9,sun,orange)
    for(let i=0;i<8;i++){const t=i*Math.PI/4;l(61+Math.cos(t)*11,18+Math.sin(t)*11,61+Math.cos(t)*15,18+Math.sin(t)*15,sun,2)}
    p(ink,9,58,10,40,18,24,34,18,56,23,53,45,44,54,28,61)
    p(jade,11,56,12,40,20,25,34,20,54,24,51,44,43,52,28,59)
    p(lime,11,56,12,41,20,26,35,21,54,24,39,28,21,43)
    stroke(7,62,49,27,2,'#c1e958')
    for(let i=0;i<3;i++){
      l(20+i*9,50-i*7,21+i*9,36-i*7,'#549c48',2)
      l(20+i*9,51-i*7,34+i*8,50-i*8,'#8bc242',2)
    }
    q.plank(48,39,21,24,'#f38e34','#a5473f',paper)
    q.r(54,35,9,4,ink);p(paper,59,41,52,52,58,52,56,60,65,49,59,49)
    q.twinkle(12,18)
  })
  tile('A09','dark',q=>{
    for(const x of [21,32,43,54])q.ball(x,31,9,paper,'#cd9a6d',paper,12)
    q.o(39,32,24,13,paper)
    q.p(ink,9,32,70,32,62,51,51,61,26,61,15,53)
    q.p('#448add',12,34,67,34,60,49,50,58,27,58,17,51)
    q.plank(22,57,33,7,'#86bde3',blue,paper)
    q.r(15,36,50,3,cool);q.smile(39,46,9)
    q.stroke(31,13,70,1,2,'#f1a24c');q.stroke(32,16,73,10,2,'#ffcd71')
    q.ball(31,14,4,paper,'#d68142');q.twinkle(16,13)
  })
  tile('A10','grove',q=>{
    q.p(ink,19,64,32,48,29,22,45,19,46,51,61,64)
    q.p('#a95436',23,62,34,49,31,21,43,21,45,53,56,62)
    q.stroke(34,56,34,18,3,cool);q.stroke(41,17,41,56,3,sun)
    q.p(cool,30,30,35,21,40,30);q.p(sun,37,47,47,47,42,55)
    for(const [x,y,d] of [[21,23,12],[55,21,13],[38,15,14]])q.ball(x,y,d,'#77c84e',jade,'#d4ef72')
    q.plank(49,39,21,18,'#d98542','#914437','#ffcc67')
    q.r(57,40,5,10,paper);q.twinkle(14,43)
  })
  tile('A11','cell',q=>{
    for(const [x,y,d] of [[17,13,10],[67,48,9],[11,55,6],[39,34,26]]){
      const b=Math.round(d*.67)
      q.ball(x,y,d,'#ff6042','#ae2b46','#ffbb7a',b)
      q.o(x,y,d*.5,d*.24,wine);q.o(x,y+1,d*.36,d*.16,'#dd423e')
      q.r(x-3,y+b*.5,6,2,'#ff8a68')
    }
    for(const [x,y] of [[54,10],[65,13],[21,46],[29,51]])q.ball(x,y,5,cool,blue)
    q.twinkle(61,33)
  })
  tile('A12','night',q=>{
    const {p,l}=q
    for(const [dx,top,c] of [[0,4,ink],[2,6,'#3474ab'],[5,10,'#7ee4cf'],[8,14,jade]]){
      p(c,40,top,68-dx,top+10,67-dx,38,58-dx,54-dx,40,66-dx,22+dx,54-dx,13+dx,38,12+dx,top+10)
    }
    p('#5cb796',40,14,40,57,26,48,21,37,20,22)
    l(18,18,34,11,paper,2);q.ball(40,33,12,paper,'#f1b384')
    q.r(36,29,3,4,ink);q.r(43,29,3,4,ink);q.twinkle(64,14);q.twinkle(13,52)
  })
  tile('A13','lab',q=>{
    q.plank(29,1,20,65,sun,orange,paper)
    for(let i=0;i<15;i++)q.r(31,i*4+4,i%5?5:10,1,wine)
    q.stroke(5,40,25,40,9,'#fcac71')
    q.stroke(45,47,63,47,9,'#fcac71')
    q.r(22,41,9,3,'#ffe6c1');q.r(47,48,8,3,'#ffe6c1')
    for(let i=0;i<3;i++)q.stroke(15,48+i*4,23,48+i*4,3,'#e88256')
    for(let i=0;i<3;i++)q.stroke(55,43-i*4,64,43-i*4,3,'#e88256')
    q.plank(6,48,12,14,'#428ad7',blue,cool)
    q.plank(64,34,11,13,'#428ad7',blue,cool)
    for(const x of [14,57]){q.l(x,13,x+4,22,orange,2);q.r(x+4,25,3,3,paper)}
    q.twinkle(44,40)
  })
  tile('A14','dawn',q=>{
    q.stroke(37,39,37,60,6,'#a55647')
    q.plank(18,14,45,35,'#dc4243',wine,'#ffb362')
    q.ball(22,31,16,'#f57348',wine)
    q.box(8,28,28,20,wine)
    letter(q,9,36);letter(q,42,8,'#93dfff')
    q.stroke(49,24,49,41,3,sun);q.plank(49,22,14,10,sun,orange,paper)
    q.twinkle(10,10)
  })
  tile('A16','spore',q=>{
    q.stroke(37,3,37,26,5,paper)
    for(const side of [-1,1])q.move(40,0,()=>{
      q.ctx.scale(side,1)
      q.p(ink,4,23,11,13,19,15,28,29,34,49,31,60,26,62,5,54)
      q.p('#de4d5d',6,23,12,15,18,17,27,30,32,49,29,58,25,60,6,53)
      q.p(rose,7,23,13,16,18,20,25,34,28,51,24,54,8,50)
      q.stroke(0,23,19,38,3,paper)
      q.l(12,33,12,45,paper,2);q.l(16,36,23,34,paper,2)
    })
    for(const y of [7,11,15,19])q.r(37,y,5,1,'#a2797d')
    q.twinkle(61,10)
  })
  tile('A17','lab',q=>{
    for(const s of [-1,1])q.move(40,0,()=>{
      q.ctx.scale(s,1)
      q.ball(20,28,14,'#fe776a',wine,'#ffc07f',21)
      q.o(12,29,7,8,ink);q.o(10,29,7,7,'#cc6552')
      q.stroke(13,29,9,37,3,paper);q.stroke(9,37,4,56,3,paper)
      q.stroke(1,20,15,23,3,s===1?red:blue)
    })
    q.ball(40,58,9,sun,orange,paper,8);q.twinkle(6,14)
  })
  tile('A18','sun',q=>{
    q.ball(49,36,24,'#86e2dd','#3988bd',paper)
    q.ball(49,36,19,'#ffecad','#ed935d')
    for(let i=-3;i<=3;i++){const t=i*.68;q.l(49+Math.sin(t)*13,36-Math.cos(t)*13,49+Math.sin(t)*16,36-Math.cos(t)*16,ink,2)}
    q.stroke(49,35,60,28,2,red);q.o(49,36,3,3,ink)
    q.plank(13,7,13,43,paper,'#8bbaca',paper);q.ball(19,51,10,red,wine,rose)
    q.r(17,22,5,28,red);q.r(18,24,1,23,rose)
    for(let y=13;y<40;y+=5)q.r(22,y,4,1,ink)
    q.twinkle(60,10)
  })
  // Reproduction, inheritance and changes across generations.
  function chromosome(q,x,y,c){
    for(const s of [1,-1])q.stroke(x-s*7-3,y-15,x+s*7-3,y+10,7,c)
    q.o(x,y,4,4,ink);q.o(x,y,3,3,sun);q.r(x-1,y-2,2,1,paper)
  }
  function island(q){
    q.ball(39,54,33,'#ffdc86','#be7542',paper,9)
    q.ball(39,51,28,'#77bd4e',jade,lime,8)
    q.l(6,63,21,63,paper);q.r(56,64,14,1,paper)
  }
  tile('B01','cell',q=>{
    q.ball(38,35,32,'#cc8fcf','#594ba6','#efc0c4',29)
    q.o(38,35,27,24,'#70358b')
    chromosome(q,25,31,'#ff6f84');chromosome(q,53,38,cool)
    q.twinkle(7,14);q.twinkle(63,19)
  })
  tile('B02','ocean',q=>{
    island(q)
    q.stroke(21,48,27,17,4,'#c26937')
    for(let i=0;i<4;i++)q.r(24+i,24+i*6,4,1,'#753a41')
    q.leaf(28,19,-1);q.leaf(29,18);q.leaf(27,24,-1);q.leaf(28,24,1)
    q.ball(25,24,4,'#975649',wine);q.ball(32,23,4,'#995441',wine)
    q.ball(46,43,12,paper,'#e6a264',paper,10);q.ball(61,40,8,paper,'#f59852',paper,12)
    for(const x of [43,50,61,66])q.o(x,40,1,2,ink)
    q.twinkle(59,20)
  })
  tile('B03','grove',q=>{
    sprig(q,25,65,31)
    q.stroke(54,25,48,15,1,ink);q.stroke(59,25,62,15,1,ink)
    for(const x of [47,60])q.ball(x,21,7,'#bcf5fa','#5bb3bf',paper,9)
    q.ball(53,36,16,sun,orange,paper,12)
    for(const x of [54,62])q.r(x,27,4,18,'#5e3748')
    q.o(45,35,2,3,ink);q.r(40,39,5,2,'#dc4854')
    for(let i=0;i<6;i++)q.o(38+i*6,49+Math.sin(i*.6)*6,1,1,sun)
    q.twinkle(14,11)
  })
  tile('B04','library',q=>{
    const {r,l}=q
    for(const y of [8,56]){r(2,y,76,8,ink);for(let i=0;i<9;i++)r(5+i*8,y+2,4,4,paper)}
    for(let i=0;i<3;i++)q.box(i*25+2,15,26,42,'#6db6c4',ink,2)
    q.ball(15,36,6,'#fff5cc','#e59e74',paper,9)
    q.ball(39,36,9,'#fff5cc','#e59e74',paper,13);l(33,33,41,37,wine,2);l(41,37,45,32,wine,2)
    q.ball(64,33,9,sun,orange);q.o(60,32,1,2,ink);q.o(68,32,1,2,ink)
    q.p(orange,60,35,68,35,64,39);q.p(paper,55,39,64,43,73,39,72,47,57,47)
    q.twinkle(51,11)
  })
  tile('B05','green',q=>{
    q.p(ink,3,38,10,25,23,19,69,17,76,23,69,40,47,53,18,52)
    q.p(jade,5,38,11,26,24,21,69,19,74,24,67,39,47,51,19,50)
    q.p('#65c75c',6,36,12,26,25,21,70,20,56,27,18,33)
    for(let i=0;i<3;i++)seed(q,20+i*16,36-i*3)
    q.l(8,37,36,45,lime,2);q.l(36,45,60,40,lime,2);q.leaf(60,22)
    lens(q,48,33);seed(q,48,33)
  })
  tile('B06','dark',q=>{
    sheet(q,12,5,56,60)
    q.r(21,15,21,3,wine)
    for(let j=0;j<10;j++){
      const y=22+j*4,a=40+Math.cos(j*.67)*13,b=80-a
      q.l(a,y,b,y,j%2?orange:purple,2)
    }
    for(let n=0;n<2;n++)for(let j=0;j<36;j++){
      const a=x=>38+Math.cos(x*.1675)*(n?-13:13)
      q.stroke(a(j),20+j,a(j+1),21+j,3,n?cool:red)
    }
    q.twinkle(62,17)
  })
  tile('B07','grove',q=>{
    q.plank(5,30,45,32,'#fa6947','#973645','#ffb249')
    q.p(ink,1,33,27,9,55,33);q.p('#7c374e',6,31,27,13,50,31)
    q.box(17,39,20,23,wine)
    q.l(18,40,34,59,paper,2);q.l(34,40,18,59,paper,2)
    q.stroke(58,23,58,65,3,jade)
    q.p(ink,49,27,60,23,68,27,68,42,60,52,49,42)
    for(let y=0;y<5;y++)for(let x=0;x<3;x++)q.ball(53+x*6,19+y*6,3,sun,orange)
    q.p(ink,41,32,60,51,77,30,70,55,61,60,48,55)
    q.p(jade,44,37,60,54,74,35,68,54,61,58,49,53)
    q.l(45,38,58,52,lime,2);q.twinkle(68,10)
  })
  tile('B08','ocean',q=>{
    q.p(ink,5,47,8,17,23,7,54,6,72,20,74,53,51,64,21,61)
    q.p('#b37657',7,46,10,18,23,9,54,8,70,21,72,52,51,62,22,59)
    q.p('#e9ae6d',10,39,11,19,25,10,54,9,66,20,59,47,22,54)
    for(let i=0;i<8;i++)q.l(16+i*5,18,30+i*5,44,'#ba7b5299')
    for(const [d,c] of [[9,'#78414a'],[6,'#ffdd87'],[2,paper]])for(let i=0;i<190;i++){
      const a=i*.064,b=1+i*.11
      q.r(39+Math.cos(a)*b-d/2,34+Math.sin(a)*b-d/2,d,d,c)
    }
    q.twinkle(14,16);q.twinkle(65,39)
  })
  tile('B09','grove',q=>{
    q.plank(18,20,43,25,'#936342','#633455',sun)
    q.ball(40,31,6,'#5e5a85','#181a43')
    for(const x of [21,58]){
      q.plank(x-10,7,20,38,'#4f6881','#333464','#a4b5bb')
      q.ball(x,41,18,'#627da1','#272449')
      q.ball(x,41,13,'#4eabbb','#28417b',cool)
      q.l(x-8,42,x-2,35,paper,2);q.l(x-8,47,x+1,36,cool,2)
      q.r(x-6,15,12,3,ink)
    }
    q.twinkle(58,25)
  })
  tile('B10','spore',q=>{
    drop(q,40,39)
    for(const [x,y,d] of [[17,20,7],[15,45,5],[61,21,6],[64,52,9]]){
      q.ball(x,y,d,lime,jade,paper,d+3)
      q.o(x+1,y+3,2,2,purple)
      for(let i=0;i<4;i++)q.l(x+d,y-6+4*i,x+d+3,y-8+4*i,ink)
    }
    q.twinkle(31,13)
  })
  tile('B11','green',q=>{
    q.stroke(34,54,40,9,3,jade)
    for(let i=0;i<5;i++){
      const x=40-i,y=16+i*8
      q.leaf(x,y,-1,0,i%2?lime:'#41b571');q.leaf(x+3,y+2,1,0,i%2?'#4dbc79':lime)
      for(let n=1;n<4;n++)q.o(x+n*4,y-3,1,1,wine)
    }
    q.plank(21,46,37,20,'#ee753f','#943735','#ffbe67')
    q.plank(18,44,43,8,orange,'#b34a3f',paper);q.smile(39,56)
    q.twinkle(10,26)
  })
  tile('B12','sea',q=>{
    q.p(ink,18,35,3,21,8,37,2,47,24,43)
    q.p('#6787ba',17,37,6,27,11,37,6,44,20,41)
    q.ball(45,38,26,'#488dca','#355391',cool,17)
    q.o(49,45,20,8,'#97dada');q.o(60,34,2,3,ink)
    q.l(62,42,68,40,ink);q.l(59,40,62,42,ink)
    q.p(ink,34,44,49,41,44,60,33,63);q.p(blue,36,45,47,43,42,59,35,61)
    q.l(42,20,42,13,cool,2);q.l(42,15,34,8,cool,2);q.l(42,17,49,11,cool,2)
    q.twinkle(65,15)
  })
  tile('B13','grove',q=>{
    sheet(q,11,9,49,55)
    for(let j=0;j<5;j++){
      q.l(20+j*8,21,20+j*8,53,'#529473')
      q.l(20,21+j*8,52,21+j*8,'#529473')
    }
    for(const [x,y] of [[24,25],[40,33],[32,41],[48,49]])q.o(x,y,2,2,jade)
    q.stroke(49,41,68,8,5,sun);q.p(ink,46,52,49,40,55,44)
    flower(q,62,50,7,'#fff0b7');q.twinkle(9,33)
  })
  function arrow(q,x,y,side,c){
    q.move(x,y,()=>{
      q.ctx.scale(side,side)
      q.p(ink,-26,11,-26,-4,-20,-14,-11,-20,-3,-20,-3,-28,13,-16,-3,-4,-3,-12,-12,-11,-18,-3,-18,7)
      q.p(c,-24,8,-24,-4,-19,-12,-10,-18,-1,-18,-1,-24,10,-16,-1,-8,-1,-14,-13,-13,-20,-4,-20,6)
    })
  }
  tile('B15','sun',q=>{
    q.ball(40,35,13,'#43557a','#202446',cool)
    q.r(36,30,9,3,paper);q.r(34,32,3,8,paper);q.r(36,39,9,3,paper)
    arrow(q,37,34,1,lime);arrow(q,43,36,-1,sun);q.twinkle(12,11)
  })
  tile('B16','grove',q=>{
    q.p(ink,2,67,24,33,53,33,78,67)
    q.p('#606284',6,66,26,34,51,34,75,66)
    for(let j=0;j<3;j++)q.r(39,40+j*10,3,6,paper)
    q.plank(3,25,74,13,'#7b994f','#485735',lime);q.r(8,34,9,24,ink);q.r(63,34,9,24,ink)
    q.r(10,36,5,22,'#946247');q.r(65,36,5,22,'#946247')
    q.ball(41,18,12,'#e8ae78','#9d5b3a',paper,7)
    q.ball(53,12,7,'#e8ae78','#9d5b3a')
    for(const x of [32,44,49])q.r(x,22,3,6,ink)
    q.o(57,12,1,1,ink);q.l(49,10,45,3,ink,2);q.l(45,7,41,6,ink,2)
    q.leaf(22,25,-1);q.leaf(57,26)
  })
  tile('B17','ocean',q=>{
    fish(q,38,39)
    for(let j=0;j<5;j++){
      q.l(8+j*9,24,28+j*9,54,'#ffe6a4b0')
      q.l(15+j*9,54,35+j*9,24,'#ffe6a4b0')
    }
    q.stroke(8,19,70,19,2,orange)
    for(let i=0;i<5;i++)q.ball(11+i*14,19,4,'#fff4ce','#dd5556')
    q.twinkle(62,57)
  })
  tile('B18','sun',q=>{
    q.plank(10,28,60,29,'#ffd184','#c8784b',paper)
    for(let i=0;i<6;i++)q.box(14+i*9,34,7,13,blue)
    q.plank(30,22,20,34,'#f9ebc1','#bf7760','#fff8dc')
    q.box(34,41,12,15,'#734662')
    q.ball(40,31,6,paper,orange);q.l(40,27,40,31,ink);q.l(40,31,43,31,ink)
    for(let i=0;i<3;i++)q.ball(23+i*16,13-i%2*3,11,'#98aec9','#5e6e9f',cool,7)
    for(let i=0;i<7;i++)q.l(11+i*10,15,7+i*10,24,'#78e9fc',2)
    q.r(2,53,76,11,'#2776bcbf')
    for(let i=0;i<10;i++)q.r(2+i*7,54+i%3*3,9,1,cool)
  })
  function bird(q,x,y){
    q.move(x,y,()=>{
      q.p(ink,-10,4,-30,-8,-29,1,-25,7,-31,11,-9,12)
      q.ball(1,0,21,'#ff9d51','#a44948',paper,14)
      q.ball(15,-11,12,'#414d7e',ink,cool,11)
      q.o(17,-11,5,5,paper);q.o(18,-11,3,3,ink);q.r(19,-12,1,1,paper)
      q.p(ink,25,-12,37,-6,24,-4);q.p(sun,27,-10,34,-7,26,-6)
      q.p(ink,1,4,-6,-12,-23,-23,-19,-5,-7,6)
      q.p('#42789c',-1,2,-8,-12,-21,-20,-17,-5,-7,3)
      q.l(-15,-11,-7,-3,cool,2)
    })
  }
  A.bird=bird
  tile('B19','dawn',q=>{
    bird(q,36,30);flower(q,18,54,5);q.leaf(40,60);q.twinkle(62,44)
  })
  tile('B20','night',q=>{
    q.plank(19,24,42,36,'#bf675a','#793a56','#f9a45d')
    q.p(ink,8,32,39,9,72,32);q.p('#a54c53',14,30,39,12,65,30)
    for(const x of [24,46])q.box(x,37,10,12,sun)
    q.box(33,42,13,18,'#563353')
    q.p(ink,43,3,61,4,49,22,64,22,32,61,39,33,22,33)
    q.p(sun,44,5,57,6,46,24,60,24,36,54,42,31,26,31)
    q.l(30,29,45,7,paper,2);q.twinkle(67,14)
  })
})(Arcade)
