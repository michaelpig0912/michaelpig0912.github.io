// Each classroom-exclusive title has its own 80 × 70 pixel illustration.
// The surrounding landscape adapts separately so narrow cards retain the action.
(function(A){
 'use strict'
 const tile=A.illustrate
 const {ink,paper,sun,cool}=A.palette
 const plum='#633e76',sky='#8ddfff',blue='#3365bb',navy='#364777',light='#fffae2',silver='#c2dced',
       red='#f35358',wine='#9c364d',blush='#ffb39b',orange='#ff9029',gold='#e29438',violet='#9767d7',
       mint='#63e4b2',green='#278273',leaf='#a0e25d',pine='#20566a',pink='#f9a2db',brown='#965449'
 function jewel(q,x,y,d,body,shadow,lit=paper){
   q.ball(x,y,d,body,shadow,lit)
   q.o(x-d*.43,y-d*.48,Math.round(d*.23),Math.round(d*.16),light)
   q.r(x-1,y-d+1,3,1,lit)
 }
 function rays(q,x,y,color=sun){
   for(const [i,j] of [[-1,0],[1,0],[0,1],[0,-1],[-.74,-.74],[.74,.74],[.74,-.74],[-.74,.74]]){
     q.l(x+i*10,y+j*10,x+i*14,y+j*14,color,2)
   }
 }
 function bolt(q,x,y){
   q.move(x,y,()=>{
     q.p(ink,0,-13,9,-13,3,-3,10,-3,-6,16,-2,3,-10,3)
     q.p(sun,1,-11,6,-11,0,-1,6,-1,-3,10,0,1,-7,1)
     q.l(1,-10,-4,0,light)
   })
 }
 function gear(q,x,y,r){
   for(const [m,n] of [[0,1],[0,-1],[1,0],[-1,0],[.7,.7],[.7,-.7],[-.7,.7],[-.7,-.7]])q.box(x+m*r-3,y+n*r-3,7,7,silver)
   q.o(x,y,r+1,r+1,ink);q.o(x,y,r-1,r-1,sky);q.o(x,y+2,r-3,r-3,blue)
   q.o(x,y,r/2,r/2,ink);q.o(x,y,r/2-1,r/2-1,navy)
   q.r(x-r+4,y-r+4,3,2,light)
 }
 function wave(q,x,y,w,c=paper){
   for(let i=0;i<w;i++)q.r(x+i,y+Math.sin(i*.29)*1.4,1,2,c)
 }
 function note(q,x,y,c){
   q.r(x,y-13,3,14,ink);q.r(x+1,y-12,1,12,c)
   q.p(ink,x,y-13,x+8,y-10,x+8,y-5,x,y-9)
   q.l(x+1,y-12,x+6,y-10,c,2)
   q.o(x-3,y,5,4,ink);q.o(x-3,y,4,3,c);q.r(x-4,y-1,2,1,paper)
 }
 function bottle(q,x,y,w,h,c,d){
   q.move(x,y,()=>{
    q.box(-5,-12,11,13,silver);q.plank(-7,-15,15,6,red,wine,blush)
    q.p(ink,-5,-6,6,-6,w,3,w,h-3,w-4,h,-w+4,h,-w,h-3,-w,3)
    q.p(cool,-4,-5,5,-5,w-2,4,w-2,h-4,w-5,h-2,-w+5,h-2,-w+2,h-4,-w+2,4)
    q.r(-w+3,7,2*w-6,h-12,d)
    q.r(-w+3,6,2*w-10,h-15,c)
    q.r(-w+4,4,2,h-12,'#ffffffb0')
    q.l(-4,-3,-w+4,3,light,2);q.l(w-5,3,4,-4,blue)
   })
 }
 tile('C02','machine',q=>{
   const {r,l,p,o,plank}=q
   gear(q,56,19,12)
   p(ink,8,38,19,35,27,21,46,21,55,35,65,38,69,46,68,54,7,54,5,46)
   p(mint,9,40,20,37,28,23,45,23,55,37,64,40,67,47,66,51,9,51,7,46)
   p(pine,24,35,30,25,44,25,51,35)
   p(sky,26,34,31,26,43,26,48,34)
   l(34,27,29,33,light,2);r(37,25,2,11,ink);r(9,47,57,4,green)
   r(19,37,37,2,paper);r(39,40,6,2,pine);r(8,41,7,4,sun)
   for(const x of [22,55]){o(x,53,9,9,ink);o(x,53,6,6,navy);o(x,53,3,3,silver);r(x-1,51,2,2,light)}
   plank(6,48,8,5,silver,navy,light)
   q.twinkle(16,17)
 })
 tile('C04','sun',q=>{
   bottle(q,29,22,14,41,orange,wine)
   q.plank(16,37,27,15,red,wine,blush)
   q.star(29,44,light,5);q.r(28,43,3,3,sun)
   q.p(ink,45,29,71,29,68,61,49,61);q.p(cool,47,31,69,31,66,59,50,59)
   q.p('#ef7d37',48,38,68,38,66,58,51,58)
   q.l(56,50,63,15,ink,4);q.l(57,48,64,14,pink,2)
   q.l(64,14,72,11,ink,4);q.l(65,15,72,12,pink,2)
   for(const [x,y] of [[51,42],[60,47],[55,54],[54,32],[64,34]])q.o(x,y,2,2,paper)
   for(const [x,y] of [[43,15],[52,9],[11,22],[55,21]])jewel(q,x,y,3,sky,blue)
   q.twinkle(10,12)
 })
 tile('C06','ocean',q=>{
   const {p,l,o}=q
   p(ink,37,64,26,56,8,40,6,29,11,22,18,21,22,15,32,15,36,11,46,13,50,21,57,20,63,24,61,36,43,62)
   p(blush,37,61,10,38,8,29,12,24,19,23,23,17,32,17,37,13,44,15,49,23,56,22,61,26,58,36,42,60)
   for(const [x,y] of [[12,30],[21,26],[28,19],[39,17],[48,25],[57,26]]){
     p('#eb6c65',37,59,x-2,y+3,x,y,41,60)
     l(x+1,y+2,(x+40)/2,(y+55)/2,paper,2)
   }
   o(38,54,12,9,ink);o(38,54,10,7,wine);jewel(q,38,51,8,light,'#ab9bd7')
   note(q,68,22,sun);note(q,63,49,pink);note(q,12,16,sky)
 })
 tile('C08','dark',q=>{
   const {l,p}=q
   p(ink,11,55,35,10,44,13,67,55,59,61,16,61)
   p(blue,14,54,36,13,58,58,17,58)
   p('#a5f0f5',14,54,36,13,57,54)
   p('#79bada',36,13,43,15,64,54,58,58)
   p('#578bbd',17,53,36,17,54,53)
   l(4,28,24,36,'#f7ce79',5);l(4,29,25,37,light,2)
   p('#f7ffffa2',24,36,46,30,53,45,24,41)
   // Back the prism rays with a thin band of light on the diagonal.
   p(light,48,30,74,17,74,52,53,43)
   for(const [i,c] of [red,orange,sun,leaf,cool,'#779aff','#d485ff'].entries())l(47+i,30+2*i,74,15+6*i,c,3)
   l(36,14,19,44,paper);l(15,54,39,54,light)
   q.twinkle(15,17);q.twinkle(42,11);q.twinkle(54,55)
 })
 tile('C10','grove',q=>{
   const {r,o,l,p}=q
   for(let k=0;k<3;k++){
     const x=18+k*13
     for(let i=1;i<22;i++)r(x+3*Math.sin((i+2*k)*.32),i+5,3,2,'#fffbe6d9')
   }
   p(ink,5,34,65,34,60,57,50,63,23,63,10,57)
   p(brown,7,34,63,34,58,56,49,61,24,61,12,56)
   for(let x=9;x<=62;x+=7)l(x,36,x+(x<30?3:-3),x<15||x>56?54:58,gold,3)
   o(35,34,30,10,ink);o(35,34,28,8,gold);o(35,34,25,6,green);o(35,36,22,4,sky)
   wave(q,21,35,25)
   r(13,51,44,3,ink);r(14,51,41,1,silver)
   q.plank(59,8,10,45,light,silver,light)
   for(let y=14;y<44;y+=5)r(65,y,3,1,navy)
   r(62,25,3,27,red);jewel(q,64,54,8,red,wine)
 })
 tile('C12','space',q=>{
   const {r,l,p,o}=q
   for(const [x,y] of [[15,12],[63,9],[67,47],[9,39]])q.twinkle(x,y)
   p(ink,6,24,55,24,55,59,6,59)
   r(8,26,45,31,paper);r(8,53,45,4,sun)
   l(8,53,30,36,brown,2);l(31,36,51,53,brown,2)
   p(brown,8,26,54,26,31,46);p(light,8,26,53,26,31,42)
   q.plank(43,14,26,32,'#9ad9ec',blue,light)
   o(56,30,10,6,navy);o(56,30,8,4,cool);o(56,30,5,10,navy);o(56,30,3,8,cool)
   jewel(q,56,30,4,orange,wine)
   r(45,17,4,3,blue);r(63,39,3,3,navy)
 })
 tile('D02','lab',q=>{
   const {l,o}=q
   for(const [x,y] of [[16,47],[61,51],[54,13]]){
     l(34,27,x-3,y-3,ink,8)
     l(35,28,x-2,y-2,silver,5)
     l(36,28,x-2,y-2,light,2)
   }
   jewel(q,17,47,11,sky,blue)
   jewel(q,53,14,8,light,violet)
   jewel(q,37,29,16,red,wine)
   jewel(q,61,51,10,light,'#b194ed')
   for(const [x,y] of [[15,13],[36,57],[69,26]])q.twinkle(x,y)
   o(44,23,2,2,blush)
 })
 tile('D04','machine',q=>{
   const {r,l,o,p,plank}=q
   plank(20,5,39,23,red,wine,blush)
   for(let i=1;i<4;i++)r(23,5+i*5,31,1,wine)
   o(39,32,32,23,ink);o(39,32,30,21,brown)
   plank(7,28,65,34,'#a55f58','#663b53','#dd8865')
   for(let x=8;x<68;x+=8)r(x,29,4,27,'#c87451')
   o(39,36,23,21,ink);r(16,33,47,23,ink)
   o(39,38,20,19,'#542343');r(19,37,41,18,'#542343')
   p(red,25,53,21,40,29,33,31,40,36,28,35,17,44,25,46,36,54,30,57,42,51,54)
   p(orange,27,54,25,43,33,37,34,45,40,29,45,43,52,39,50,54)
   p(paper,33,54,32,47,38,49,41,40,45,54)
   plank(5,55,69,10,silver,navy,light)
   for(let x=11;x<71;x+=10)r(x,58,4,3,navy)
   for(const [x,y] of [[12,15],[61,16],[30,22]])q.star(x,y,sun,2)
 })
 function bumper(q,x,y,d,base,shadow,sign){
   q.move(x,y,()=>{
     q.ctx.scale(d,1)
     q.box(1,-22,4,17,silver)
     q.l(2,-23,9,-30,ink,2);q.o(10,-30,4,4,ink);q.o(10,-30,3,3,sun)
     q.plank(0,0,34,10,silver,navy,light)
     q.o(16,-6,15,11,ink);q.o(16,-6,13,10,base)
     q.r(3,-7,25,4,shadow);q.r(5,-13,20,1,paper)
     q.plank(4,6,25,7,shadow,ink,silver)
     q.o(16,-7,10,10,ink);q.o(16,-7,8,8,light)
     if(sign)q.r(14,-13,4,13,shadow)
     q.r(10,-9,13,4,shadow)
   })
 }
 tile('D06','night',q=>{
   bumper(q,4,45,1,red,wine,true)
   bumper(q,76,45,-1,sky,blue,false)
   bolt(q,40,19);q.twinkle(11,8);q.twinkle(68,11)
 })
 tile('D08','dark',q=>{
   const {l,r,p}=q
   for(let k=0;k<7;k++)r(k%2===0?5:54,11+k*7,16+k%3*3,2,k%2===0?orange:sky)
   p(paper,39,10,44,26,56,16,51,32,69,31,52,39,59,56,44,44,38,62,34,45,17,55,27,38,13,30,28,30,21,15,36,25)
   p(sun,40,24,47,30,53,29,49,38,38,49,33,37,28,28)
   jewel(q,22,35,13,orange,red)
   jewel(q,58,33,13,sky,blue)
   for(const [x,y] of [[14,15],[65,13],[24,57],[64,52]])q.twinkle(x,y)
 })
 tile('D10','grove',q=>{
   const {o,l,r}=q
   bottle(q,38,23,17,38,violet,plum)
   q.plank(28,8,22,10,gold,brown,light)
   q.box(32,4,14,6,sun)
   r(34,5,8,1,light)
   for(const [x,y] of [[55,22],[59,18],[62,15],[67,10],[69,21]])q.star(x,y,light,2)
   q.leaf(24,53,-1,3,leaf);q.leaf(48,52,1,4,mint)
   o(59,48,14,14,ink);o(59,48,12,12,orange);o(59,48,10,10,paper);o(59,48,9,9,orange)
   for(let i=0;i<8;i++)l(59,48,59+10*Math.cos(i*.785),48+10*Math.sin(i*.785),paper)
   o(59,48,2,2,light)
   for(let i=0;i<5;i++)o(30+7*Math.cos(i*1.257),46+7*Math.sin(i*1.257),5,5,pink)
   jewel(q,30,46,4,sun,gold)
 })
 tile('D12','ocean',q=>{
   const {o,l,r,p}=q
   o(22,29,19,20,ink);o(22,29,17,18,silver);o(22,29,14,15,navy)
   for(let i=0;i<5;i++)l(20,27,19+11*Math.cos(i*1.257),26+11*Math.sin(i*1.257),cool,4)
   jewel(q,22,29,4,sun,orange)
   p(ink,22,48,34,23,50,23,65,42,70,48)
   p(orange,26,46,36,25,49,25,63,44)
   p(ink,32,39,38,27,49,27,59,39)
   p(sky,35,38,39,28,48,28,56,38)
   r(43,28,2,11,ink);l(48,31,45,36,light,2)
   o(41,52,33,10,ink);o(41,52,31,8,navy)
   q.plank(9,43,64,10,red,wine,blush);r(62,45,7,4,sun)
   for(let i=0;i<6;i++)r(16+9*i,54,4,4,silver)
   wave(q,24,61,35);wave(q,7,58,10)
 })
 function globe(q,x,y,d){
   const {p,o,r,l}=q
   jewel(q,x,y,d,sky,blue,light)
   q.move(x,y,()=>{
     // Round scaled vertices before rasterization to avoid subpixel fills.
     const scale=x=>Math.round(x*d/20)
     const p=(color,...coords)=>q.p(color,...coords.map(scale))
     const r=(x,y,w,h,c)=>q.r(scale(x),scale(y),Math.max(1,scale(w)),Math.max(1,scale(h)),c)
     p(pine,-15,-7,-9,-13,0,-16,5,-9,0,-4,-8,-2,-8,3,-12,1)
     p(leaf,-14,-7,-8,-12,1,-14,3,-9,-2,-5,-10,-4,-10,0)
     p(green,-7,1,1,0,5,5,0,15,-3,16,-3,9)
     p(mint,-6,2,0,1,3,5,-2,11)
     p(leaf,9,-10,15,-7,17,0,12,3,7,0)
     r(-5,-18,10,2,light);r(-4,16,8,2,light)
     r(-16,-3,8,1,paper);r(1,6,10,1,light);r(-8,7,7,1,paper)
   })
 }
 tile('E02','space',q=>{
   globe(q,40,34,15)
   for(let i=0;i<260;i++){
     const a=i/260*6.283,x=38+31*Math.cos(a), y=34+21*Math.sin(a)-.39*(x-38)
     q.o(x,y,4,4,ink)
   }
   for(let i=0;i<260;i++){
     const a=i/260*6.283,x=38+31*Math.cos(a), y=34+21*Math.sin(a)-.39*(x-38)
     q.o(x,y,2,2,i%20<6?blue:silver)
   }
   for(const [x,y] of [[11,36],[59,12],[64,36],[23,58]])q.plank(x-5,y-5,12,11,sky,blue,light)
   q.twinkle(16,12);q.twinkle(68,55);q.twinkle(36,6)
 })
 tile('E04','dawn',q=>{
   const {p,r,o,l}=q
   p(ink,4,16,15,16,19,42,26,53,37,57,48,55,60,48,66,34,75,34,75,66,4,66)
   p('#c97546',6,18,13,18,17,43,25,55,38,59,50,57,62,49,67,36,73,36,73,64,6,64)
   l(12,22,8,55,gold,3);r(6,59,67,2,sun)
   q.plank(3,15,14,6,silver,navy,light);q.plank(64,32,12,6,silver,navy,light)
   for(const [x,y] of [[34,37],[55,28]])jewel(q,x,y,5,sun,wine)
   p(ink,16,25,27,29,52,18,59,9,65,12,57,24,28,36,18,32)
   p(red,18,27,28,31,54,19,60,11,63,13,56,22,28,34,19,31)
   l(27,29,51,19,paper)
   q.twinkle(27,15);q.twinkle(44,40)
 })
 tile('E06','night',q=>{
   const {o,r,l}=q
   q.plank(28,35,24,24,sky,blue,light)
   q.plank(20,53,40,12,red,wine,blush)
   r(28,56,7,4,sun);r(47,57,6,2,ink)
   jewel(q,40,27,21,'#b58df0',plum,pink)
   o(40,28,16,16,'#493776')
   for(let i=0;i<7;i++){
     const a=i*.9,x=40+11*Math.cos(a+.32),y=28+11*Math.sin(a+.32)
     l(40,28,x,y,pink);l(x,y,40+17*Math.cos(a),28+17*Math.sin(a),light)
   }
   jewel(q,40,28,6,red,pink)
   bolt(q,13,28);bolt(q,66,34);q.twinkle(60,10)
 })
 tile('E08','dawn',q=>{
   const {o,p,l}=q
   p(ink,6,40,16,19,37,8,57,15,71,36,62,57,43,64,19,61)
   p('#80566b',9,39,17,21,37,10,56,17,68,35,60,55,43,62,21,59)
   p('#e4aa85',9,39,17,21,37,10,55,17,32,29,19,57)
   p(ink,18,41,36,18,53,20,63,35,55,54,34,58,23,52)
   p(plum,21,41,37,20,52,22,61,35,54,52,33,56,25,51)
   for(const [x,y,h] of [[31,49,13],[48,48,16],[39,53,24],[56,43,10]]){
      p(violet,x-5,y,x-5,y-h+6,x,y-h,x+5,y-h+5,x+4,y)
      p(pink,x-4,y-2,x-4,y-h+7,x,y-h+1,x,y-2)
      l(x-4,y-h+6,x,y-h+1,light)
   }
   q.twinkle(37,23);q.twinkle(53,35);q.twinkle(21,29)
 })
 tile('E10','sun',q=>{
   const {p,l}=q
   p(ink,4,54,5,33,21,13,36,41,54,16,76,42,75,60)
   p(green,6,52,7,34,21,16,37,44,55,19,74,43,74,56)
   p(pine,7,49,21,17,24,31,36,45,54,23,62,52,39,58)
   p(paper,12,28,21,16,29,30,22,25,17,28,17,25)
   p(light,42,36,55,18,65,31,55,27,52,31,50,29)
   p(leaf,5,39,18,44,34,51,57,49,75,38,75,58,5,58)
   p(blue,34,39,43,39,50,46,33,51,63,59,61,63,10,63,22,55,39,47)
   p(cool,36,39,41,39,47,45,29,51,60,61,17,61,25,55,42,46)
   wave(q,27,57,13,light)
   for(const [x,y] of [[12,48],[18,50],[61,47],[70,44]]){
     q.r(x-1,y,3,6,brown);p(pine,x-5,y+2,x,y-10,x+5,y+2);p(leaf,x-4,y,x,y-8,x,y)
   }
 })
 tile('E12','space',q=>{
   const {l,r,o}=q
   rays(q,18,16);jewel(q,18,16,8,sun,orange)
   l(28,61,53,13,ink,4);l(29,61,54,13,gold,2)
   globe(q,41,38,19)
   l(30,60,55,12,silver)
   for(const [x,y] of [[17,56],[64,22],[66,49]]){q.star(x,y,light,5);l(x-3,y-3,x+3,y+3,cool);l(x-3,y+3,x+3,y-3,cool)}
 })
 function tower(q,x,y,w,h){
   const {l,r}=q
   q.move(x,y,()=>{
    for(const [c,n] of [[ink,3],[silver,1]]){
     for(const d of [-1,1]){
       l(-1,-h,w*d-1,-1,c,n)
       for(let k=0;k<4;k++)l(k*w*d/4-1,-h+k*h/4,-(k+1)*w*d/4-1,-h+(k+1)*h/4-1,c,n)
     }
     l(-w-1,-h+9,w-1,-h+9,c,n);l(-w-4,-h+16,w+2,-h+16,c,n)
    }
    for(let i of [-1,1]){r(i*w-2,-h+12,4,3,sun);r(i*w-3,-3,6,4,navy)}
   })
 }
 function battery(q,x,y,c){
   const {r,plank}=q
   plank(x-7,y-5,15,9,silver,navy,light)
   plank(x-14,y,29,47,light,navy,light)
   r(x-11,y+3,22,39,pine)
   for(let k=0;k<4;k++)r(x-9,y+5+k*9,18,7,c)
   r(x-8,y+5,3,33,'#ffffff47')
 }
 function wind(q,x,y,d){
   const {p,l}=q
   p(ink,x-4,y+d+9,x-2,y,x+3,y,x+5,y+d+9)
   p(silver,x-2,y+d+7,x,y,x+2,y,x+3,y+d+7)
   for(let i=0;i<3;i++){
     const a=i*2.094-1.45, dx=Math.cos(a),dy=Math.sin(a)
     const X=x+d*dx,Y=y+d*dy
     l(x-1,y-1,X-1,Y-1,ink,3)
     p(paper,x,y,x+d*.32*dx+3*dy,y+d*.32*dy-3*dx,X,Y)
     l(x,y,X,Y,light)
   }
   jewel(q,x,y,4,red,wine)
 }
 tile('F02','dawn',q=>{
   for(const y of [18,25]){
    for(let i=0;i<=63;i++)q.r(i+7,y+7*Math.sin(i*.05)+i*.13,1,2,ink)
   }
   tower(q,54,61,14,51)
   tower(q,16,53,7,32)
   for(const [x,y] of [[16,36],[61,43],[12,49],[20,49]])q.r(x,y,1,1,silver)
   bolt(q,33,39);q.twinkle(29,12);q.twinkle(71,14)
 })
 tile('F04','lab',q=>{
   battery(q,25,14,leaf);battery(q,55,18,orange)
   bolt(q,39,36)
   q.r(19,31,12,3,paper);q.r(23,27,3,11,paper);q.r(50,38,11,3,paper)
   q.twinkle(9,11);q.twinkle(66,9)
 })
 tile('F06','sun',q=>{
   const {l,r,o,p}=q
   for(const x of [21,55])l(x,31,38,56,ink,2)
   o(39,23,21,20,ink);o(39,23,19,18,red)
   o(39,23,13,18,paper);o(39,23,6,18,orange)
   o(28,14,3,2,light)
   p(ink,32,40,50,40,45,45,35,45);r(37,45,4,9,ink)
   q.plank(27,51,24,14,gold,brown,sun)
   q.box(31,54,15,7,blue);r(32,55,9,3,mint)
   r(56,44,15,2,light);r(61,39,14,2,paper);r(6,15,12,2,light);r(11,11,7,2,paper)
   q.twinkle(64,15)
 })
 tile('F08','sea',q=>{
   const {l,o,p,r}=q
   p(ink,38,26,27,20,24,6,32,5,43,14,47,26)
   p(mint,38,23,29,18,26,7,31,7,42,16,45,26)
   p(ink,26,31,6,22,8,35,15,43,5,53,14,58,28,47)
   p(leaf,25,33,8,25,10,34,19,43,8,52,14,55,25,46)
   o(59,32,14,11,ink);o(59,32,12,9,mint);r(66,35,6,2,pine);o(63,29,3,3,ink);r(62,27,2,2,light)
   o(33,36,23,16,ink);o(33,36,21,14,leaf);o(33,34,19,12,green)
   for(let i=0;i<6;i++)l(34,34,34+17*Math.cos(i*1.047),34+11*Math.sin(i*1.047),leaf,2)
   p(pine,24,34,29,27,38,27,44,34,38,42,29,42);p(leaf,26,34,30,29,37,29,42,34,37,40,30,40)
   p(ink,46,40,58,46,54,62,46,64,42,54)
   p(mint,47,42,56,46,52,60,47,61,44,53)
   for(const [x,y] of [[70,15],[63,9],[12,14]]){o(x,y,3,3,cool);o(x,y,2,2,blue);r(x-2,y-2,2,1,light)}
 })
 tile('F10','ocean',q=>{
   const {r,o,l,p}=q
   bottle(q,25,22,13,37,'#9cc161',green)
   bottle(q,54,20,12,39,sky,blue)
   for(const [x,y] of [[21,40],[26,48],[32,38],[22,34],[29,44]])o(x,y,2,2,pine)
   p(blue,54,28,61,40,61,46,54,51,48,46,48,40)
   o(54,43,6,6,light);l(54,33,54,43,light,4)
   q.twinkle(67,25);q.twinkle(51,39)
   q.o(35,44,11,11,ink);q.o(35,44,9,9,paper);q.o(35,44,7,7,green)
   q.l(40,51,51,62,ink,5);q.l(41,52,51,62,gold,3)
   q.o(33,43,3,2,leaf);r(37,47,2,1,sun)
 })
 tile('F12','ocean',q=>{
   const {p,r,o,l}=q
   o(41,55,34,9,ink);o(41,55,32,7,brown);o(41,53,32,6,leaf)
   wind(q,24,25,18)
   q.plank(44,34,22,18,paper,brown,light);r(48,41,5,11,blue)
   p(ink,39,35,55,21,71,35);p(red,44,33,55,24,66,33)
   r(56,39,6,6,sky);r(59,39,1,6,navy)
   jewel(q,61,12,8,sun,orange)
   p(ink,29,42,49,42,42,56,20,56);p(blue,30,44,46,44,41,54,24,54)
   l(29,49,43,49,sky);l(37,44,32,54,light)
   wave(q,23,63,28)
 })
 tile('X02','space',q=>{
   const {o,r}=q
   for(const d of [1,-1])for(let k=0;k<160;k++){
     const a=.042*k,rad=32-k*.186,x=39+d*Math.cos(a)*rad,y=34+d*Math.sin(a)*rad*.53-.43*(x-39)
     o(x,y,4,4,k<82?'#694dd5':'#b773d6')
     o(x,y,2,2,k<82?'#9f96ff':pink)
   }
   for(let i=0;i<105;i++){
     const a=i*.079,dist=32-i*.27,x=Math.cos(a)*dist,y=Math.sin(a)*dist*.53-.43*x
     r(39+x,34+y,2,1,i%4?paper:cool);r(39-x,34-y,1,2,i%3?sky:pink)
   }
   o(39,34,10,6,pink);o(39,34,7,4,'#fff4b9');o(39,34,4,3,light)
   for(const [x,y] of [[13,12],[70,39],[36,54],[63,7],[7,60]])q.twinkle(x,y)
 })
 tile('X04','night',q=>{
   const {o}=q
   o(39,56,35,8,ink);o(39,56,33,6,brown);o(39,54,32,5,mint)
   wind(q,24,27,18)
   battery(q,54,12,leaf);bolt(q,54,33)
   wave(q,16,62,21,sky);wave(q,47,60,24)
   for(const [x,y] of [[12,9],[38,12],[69,10]])q.star(x,y,paper,2)
 })
 tile('X06','grove',q=>{
   const {r,p,o}=q
   globe(q,39,44,20)
   p(ink,32,33,36,17,45,17,48,35)
   p(brown,35,33,38,18,43,18,45,34)
   for(const [x,y] of [[32,20],[47,21],[40,13]]){
     o(x,y,11,10,ink);o(x,y,10,9,green);o(x-2,y-2,8,6,leaf)
     r(x-6,y-5,6,2,paper)
   }
   for(let d of [1,-1]){
     q.move(39,34,()=>{
       q.ctx.scale(d,d)
       p(ink,20,-25,30,-17,35,-5,35,4,38,2,33,18,20,7,26,7,27,-4,23,-14)
       p(sun,22,-22,29,-16,33,-5,33,7,36,5,32,15,23,8,28,9,29,-4,25,-15)
     })
   }
 })
})(Arcade)
