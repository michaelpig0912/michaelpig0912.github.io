/* 160 × 90。桌上電腦和晶圓廠各自使用一組明暗色階。 */
(function (A) {
  'use strict';
  const {ink, cream, random} = A.pixel;

  function study({r, o, l, p, box}) {
    const dark = '#392049', wood = '#72304a', ember = '#f67d4a';
    const rand = random(1986);

    // 放學後的窗外，公寓頂樓的天線和電線。
    r(0, 0, 160, 90, dark);
    ['#99457b', '#c7567b', '#ec6471', '#ff8558', '#ffac56', '#ffcd68'].forEach((color, i) => r(0,i*6,88,7,color));
    o(25, 20, 10, 10, '#ffb358');
    o(25, 20, 8, 8, '#ffe897');
    o(25, 20, 7, 7, '#fff9c9');
    for(const [x,y,w] of [[3,8,21],[29,11,15],[12,10,8],[36,16,21],[9,23,14],[22,26,20],[4,15,9]]) {
      r(x, y, w, 1, '#ffc36a'); r(x+4, y-1, w/2, 1, '#ff9d63');
    }
    for (let x=0; x<61; x+=5) {
      const y=24+Math.floor(rand()*9);
      r(x,y,6,22,'#d8635d'); r(x+1,y-2,2,3,'#d8635d');
    }
    for (const [x,y,w] of [[0,21,12],[11,31,9],[20,35,8],[28,28,6],[34,24,12],[46,34,8]]) {
      r(x,y,w,29,wood); r(x+1,y-1,w-2,1,'#a4445a');
      for(let j=y+2;j<45;j+=4)for(let i=x+1;i<x+w-1;i+=3)
        r(i,j,2,2,rand()>.55?'#ffb758':'#a94960');
    }
    r(37,17,1,8,wood);r(34,18,7,1,wood); r(35,20,5,1,wood);
    r(7,6,2,35,dark); r(3,9,10,1,dark); r(4,12,8,1,dark);
    for(let i=0;i<60;i++) {
      const y=8+Math.round(4*Math.sin((i-8)/18));
      r(i,y,1,1,dark); r(i,y+3,1,1,wood);
    }
    r(0,0,3,54,ink); r(3,0,1,48,'#af4855');
    r(0,0,88,3,dark);r(0,3,88,1,ember);r(80,0,22,8,dark);
    r(0,43,56,4,dark); r(0,43,56,1,'#ffac4b');
    r(0,47,56,2,wood);

    // 書架的暗部和被斜陽照到的書脊。
    r(95,0,65,55,ink);
    const bindings=['#5d3a68','#963e57','#3f4869','#bc5257','#2b6472','#78516c'];
    for (const bottom of [20,46]) {
      let x=111;
      for (let i=0; x<160; i++) {
        const w=3+Math.floor(rand()*4), h=12+Math.floor(rand()*13);
        const lean=i===3?4:0;
        for(let j=0;j<h;j++){
          const u=x+Math.round(lean*j/h);
          r(u,bottom-j,w,1,bindings[i%6]);
          r(u,bottom-j,1,1,'#ff93714d');
          if(j===2||j===h-4)r(u,bottom-j,w,1,'#efa06888');
        }
        x+=w+lean+1;
      }
      r(91,bottom+1,69,4,dark);r(91,bottom+1,69,1,wood);
    }
    r(158,0,2,54,dark);
    // 木桌。
    r(0,54,160,36,wood); r(0,55,160,20,'#a33f46');
    p('#e9653e',0,55,64,55,28,90,0,90);
    p('#ff9d47',0,55,46,55,0,77);
    p('#c9533b',155,55,160,55,160,90,113,90);
    for(let i=0;i<42;i++)r(rand()*160,55+rand()*35,3+rand()*18,1,rand()>.6?'#ffb44c59':'#541d4c49');
    for(const y of [62,74,88]){
      r(0,y,160,1,'#612044a1');r(0,y+1,160,1,'#fc865584');
    }

    // 逆光的盆栽。
    o(17,60,16,3,wood);
    p(ink,7,45,26,45,24,59,21,61,12,61,9,59);
    p('#af3e42',9,48,25,48,22,59,12,59);
    r(12,49,4,10,ember);box(6,44,21,6,'#d84e3d');r(8,45,16,1,'#ffa847');
    for(const [x,y,dx,dy] of [[2,32,12,8],[27,26,-11,13],[12,25,5,15],[33,36,-13,8],[5,43,11,1],[30,48,-12,-4]]) {
      l(x+dx,y+dy,16,44,ink,2);
      p(ink,x,y,x+dx*.7-dy*.33,y+dy*.7+dx*.33,x+dx,y+dy,x+dx*.45+dy*.35,y+dy*.45-dx*.35);
      l(x,y,x+dx*.6,y+dy*.6,'#378175',2);
      l(x+1,y+1,x+dx*.79,y+dy*.79,'#225069',2);
      l(x,y,x+dx*.4,y+dy*.4,'#a7c357');
    }
    // 小說和軟碟片。
    for(const [x,y,w,c] of [[-4,77,34,'#396977'],[-1,70,29,'#ba353e'],[-3,64,33,dark]]){
      box(x,y,w,8,c); r(x+3,y+2,w-4,4,'#d78a64');r(x+4,y+2,w-5,2,'#ffdb8f');r(x+1,y+1,w-2,1,ember);
    }
    p(ink,3,61,15,58,27,62,15,66);p('#766084',4,61,15,59,25,62,15,65);
    p('#ffbc6e',8,61,15,60,21,62,15,64);
  }

  A.covers.compute = function(q) {
    const {r,l,p,o,star,box}=q;
    const milk='#fff2ba',honey='#ffd488',peach='#e99a72',lilac='#965779',plum='#562e5c';
    study(q);
    // 機殼，頂部和側面的散熱孔。
    o(86,67,53,7,'#602246');o(81,68,43,4,ink);
    p(ink,39,10,52,5,111,5,119,11,119,54,103,67,39,65);
    p(peach,41,10,53,6,110,6,115,11);
    p(lilac,102,11,112,7,117,12,117,53,101,65);
    p(plum,104,50,117,42,117,54,104,62);
    l(45,9,54,6,milk);r(53,6,54,1,milk);
    for(let i=0;i<9;i++)l(79+i*3,9,83+i*3,7,lilac);
    for(let i=0;i<6;i++){
      l(108,22+3*i,115,18+3*i,plum);l(108,23+3*i,115,19+3*i,peach);
    }
    function bevel(x,y,w,h,c){
      r(x+3,y,w-6,h,c);r(x+1,y+1,w-2,h-2,c);r(x,y+3,w,h-6,c);
    }
    bevel(35,9,72,53,ink);bevel(37,10,68,50,peach);bevel(37,10,67,48,honey);
    bevel(37,10,66,46,milk); r(39,11,61,1,'#fffdea');r(37,14,2,39,'#fffdea');
    p(honey,74,56,103,34,103,55,101,57,74,57);
    bevel(41,13,59,41,peach);bevel(42,14,57,39,lilac);
    bevel(43,15,55,37,plum);bevel(44,16,54,36,ink);
    // 映像管的暗角、掃描線和窗戶反光。
    bevel(46,17,50,33,'#13445b');bevel(47,18,48,31,'#105961');
    o(71,34,22,14,'#0e6865');o(71,34,19,11,'#10746b');
    for(let y=20;y<48;y+=2)r(48,y,46,1,'#183d594d');
    p('#76ffe747',48,21,52,19,62,19,47,32);
    p('#76ffe735',48,35,64,19,69,19,48,39);
    r(50,20,8,1,'#aeffde');r(49,21,3,2,'#76ffdf');
    r(90,44,3,1,'#49ba9e');r(92,42,1,2,'#49ba9e');
    const mint='#aaffbc', glow='#37d998';
    for(const x of [62,79]){
      bevel(x-4,24,9,12,'#1f967a');bevel(x-3,25,7,10,glow);
      r(x-2,27,5,6,mint);r(x-1,26,3,8,mint); r(x-1,27,2,3,'#efffcb');
      const cheek=x<70?55:81;
      r(cheek,36,5,2,'#f98d7e');r(cheek+1,36,2,1,'#ffc596');
    }
    for(const [x,y,w] of [[64,37,2],[66,39,2],[68,40,6],[74,39,2],[76,37,2]]){
      r(x-1,y-1,w+2,4,glow);r(x,y,w,2,mint);
    }
    star(30,16,cream,2);star(125,32,honey,2);
    r(41,56,3,1,peach);r(94,55,5,2,lilac);r(95,55,3,1,'#58f881');

    // 底座與磁碟機。
    p(ink,35,60,105,60,118,52,118,61,104,71,35,71);
    p(lilac,104,62,116,55,116,61,104,69);
    r(37,61,67,8,peach);r(37,61,66,6,honey);r(37,61,2,6,milk);
    r(40,62,6,4,plum); r(41,63,4,2,'#ff6840');
    for(let x=50;x<65;x+=3)r(x,63,2,3,lilac);
    r(75,62,25,4,lilac);r(76,63,23,2,ink);r(93,65,4,1,milk);
    // 短鍵程鍵盤和有線滑鼠。
    l(109,65,119,62,ink,2); l(119,62,125,65,ink,2);
    l(125,65,120,75,ink,2);
    p(ink,39,71,99,71,108,83,108,88,25,88,25,84);
    p(lilac,39,73,98,73,106,83,106,86,27,86,27,84);
    p(peach,40,72,98,72,105,84,28,84);r(29,84,76,1,honey);
    for(let j=0;j<4;j++) {
      const x=40-j*2;
      for(let k=0;k<14;k++) {
        if(j===3&&k>=3&&k<=8)continue;
        const xx=x+Math.floor(k*(4+j*.3)), yy=73+j*3;
        r(xx-1,yy,4,3,plum);r(xx,yy,3,2,k===13?peach:milk);
      }
    }
    r(48,82,28,2,milk);
    o(123,81,10,3,plum);bevel(114,73,15,10,ink);
    bevel(115,74,13,8,peach);bevel(115,74,12,6,milk);
    r(121,74,1,3,lilac);r(116,77,11,1,peach);
    // 熱茶。
    o(145,74,15,4,'#73274b');
    o(154,64,6,6,ink);o(154,64,5,5,peach);o(154,64,3,3,plum);
    bevel(133,56,20,19,ink);bevel(135,57,16,16,'#cc3d46');
    r(135,59,9,11,'#f66c43');r(136,60,2,7,'#ffb54e');
    o(143,57,9,3,ink); o(143,57,8,2,honey);o(143,58,7,1,'#8b3344');
    star(143,65,milk,2);
    for(let i=0;i<13;i++)r(142+Math.round(Math.sin(i/2)*2),51-i,2,1,'#ffd593ad');
  };

  function cleanRoom({r, l, o, box, p}){
    const navy='#0d1843',deep='#1b2f69',indigo='#24447f',steel='#396ba8',aqua='#58d4e3';
    r(0,0,160,90,navy);
    // 天花板與日光燈。
    r(0,3,160,7,indigo);
    for(let x=-15;x<165;x+=44) {
      p(deep,x+1,0,x+38,0,x+33,10,x-4,10);
      l(x+5,2,x+32,2,steel,3);l(x+6,2,x+31,2,aqua,2);r(x+7,2,23,1,'#bcffff');
    }
    r(0,10,160,2,ink);r(0,12,160,1,steel);
    // 隔間、導管。
    r(0,15,160,41,deep);
    for(let x=0;x<160;x+=22) {
      box(x,15,21,36,indigo,navy);
      r(x+1,16,1,34,steel);r(x+4,21,14,17,navy);
      r(x+5,22,12,15,deep);r(x+6,23,10,5,steel);
      r(x+6,23,6,1,aqua);r(x+6,35,3,1,aqua);r(x+11,35,2,1,steel);
      for(let j=0;j<3;j++)r(x+5,42+2*j,11,1,deep);
    }
    r(0,38,160,1,steel);
    for(const x of [1,116,152]){
      box(x,0,6,57,deep,navy);r(x+1,0,1,55,steel);r(x+2,0,1,55,indigo);
      for(const y of [8,31,46]){box(x-1,y,8,4,indigo,navy); r(x,y+1,2,1,steel);}
    }
    // 晶圓移載機的 Z 軸和金屬平台。
    box(125,-2,21,21,indigo,navy);r(128,0,4,18,steel);r(132,0,3,18,deep);
    box(122,13,26,9,deep,navy);r(123,14,24,1,steel);r(126,17,8,2,aqua);
    r(126,17,3,1,cream);r(141,17,3,2,'#ff8664');
    box(128,21,15,8,steel,navy);r(130,22,3,6,aqua);r(137,22,4,6,deep);
    box(123,28,25,6,deep,navy);r(125,29,21,1,steel);
    for (const x of [125,140]){box(x,33,6,6,indigo,navy);r(x+1,38,4,1,aqua);}
    r(0,54,160,36,navy);r(0,55,160,1,steel);r(0,58,160,23,deep);
    for(const y of [60,69,81])r(0,y,160,2,navy);
    for(let x=0;x<160;x+=21)l(x,58,x*1.9-70,89,navy,2);
    for(const y of [62,74,85]){
      l(0,y,27,y,steel);l(27,y,36,y-6,steel);
      l(147,y+1,159,y+1,steel);
    }
    o(69,75,54,9,navy);o(112,79,46,8,navy);
  }

  // 晶圓的光譜分色。每組依序是暗面、晶粒主色、受光面。
  const spectrum = [
    ['#2e267b','#4438af','#705ce0'],['#302b93','#4954d1','#7191ff'],
    ['#1d4db0','#3288e6','#7be4ff'],['#1079cd','#39bcfc','#9afaff'],
    ['#1ea4de','#62ecff','#dffff7'],['#408be7','#8ec8ff','#faf0ff'],
    ['#674bd0','#977bfc','#d6c4ff'],['#a635be','#db69f5','#ffadff'],
    ['#c73990','#ff65b4','#ffb6df'],['#d66466','#ff907e','#ffe4bf'],
    ['#e7904b','#ffca67','#fff8c7'],['#c6b643','#ffef7d','#fffee0'],
    ['#4ec897','#98ffbf','#e8ffdd'],['#14b6b8','#36f5eb','#c9fffb'],
    ['#177fcf','#26c9fc','#a6f6ff'],['#2547ba','#4594f5','#80cbff'],
    ['#4536bd','#7062ee','#aca6ff'],['#702ea8','#ab5bec','#efb3fe']
  ];
  function wafer({r,star}){
    // 反投影到晶圓平面，讓切割道在螢幕上維持約一個像素。
    const cx=62,cy=42;
    for(let y=6;y<84;y++)for(let x=4;x<121;x++){
      const dx=x-cx,dy=y-cy;
      const u=(4*dx-dy)/Math.sqrt(17), v=(dx+4*dy)/(Math.sqrt(17)*.58);
      const radius=Math.hypot(u,v);
      const lower=Math.hypot(u+1,v-6.7);
      if (radius>55){
        if (lower>56)continue;
        r(x,y,1,1,lower>54?'#111033':dx<-39?'#2b83c9':dx<-27?'#56d9f8':dx<-7?'#345098':dx<17?'#433984':'#28215e');
        continue;
      }
      const a=Math.floor((u+5)/10),b=Math.floor((v+5)/10);
      const s=u-a*10+5,t=v-b*10+5;
      const k=Math.max(0,Math.min(17,Math.floor(8+(a*10-b*3+b*b*.3)/5.8)));
      const [shade,color,lit]=spectrum[k];
      const slash=u-v*.45;
      let c=color;
      if(s<1||t<1.6)c='#353177';
      else if(s<2||t<3)c=lit;
      else if(s>9||t>8.5)c=shade;
      else if(slash<-29||slash>32)c=shade;
      else if((slash>-17&&slash<-10)||(slash>20&&slash<23))c=lit;
      if(radius>51)c=radius>54?'#142255':radius>53?'#4587ec':v<7?'#cbfffe':'#63deff';
      r(x,y,1,1,c);
    }
    star(25,26,'#fffff3',4);star(27,20,'#eafeff',1);
    star(76,13,cream,2);star(43,67,'#eafeff',3);star(14,68,'#60eeff',1);
  }

  function chip({p,l,r,star}){
    const navy='#0c1235',purple='#2c2665',edge='#7266ba',gold='#ffbc4a',spark='#fff4a6';
    const cx=112, cy=57;
    function diamond(y,w,h,color){
      p(color,cx,cy+y-h,cx+w,cy+y,cx,cy+y+h,cx-w,cy+y);
    }
    function leads(side,front){
      for(let i=0;i<8;i++){
        const x=cx+side*(3+i*3.5),y=cy+front*(17-i*2)-1;
        const dx=side*6,dy=front*4;
        l(x-1,y-1,x+dx-1,y+dy-1,navy,4);
        l(x,y,x+dx,y+dy,'#df8242',2);
        l(x,y,x+dx,y+dy,spark);
        if(front>0){
          r(x+dx,y+dy+1,3,4,'#b55d43');r(x+dx,y+dy+1,1,3,gold);
          r(x+dx-1,y+dy+3,4,3,navy);r(x+dx-1,y+dy+4,3,1,spark);
        }
      }
    }
    p(navy,cx-33,cy-1,cx+33,cy-1,cx+33,cy+7,cx,cy+26,cx-33,cy+7);
    p(purple,cx-31,cy,cx,cy+18,cx,cy+24,cx-31,cy+6);
    diamond(1,34,20,navy);diamond(-1,34,20,navy);
    for(const side of [-1,1]){leads(side,-1);leads(side,1);}
    diamond(-1,32,18,edge);
    diamond(0,30,17,purple);diamond(-1,28,16,'#33317a');
    for(const side of [-1,1])for(const d of [-1,1]){
      for(let i=0;i<6;i++){
        const x=cx+side*(4*i+2),y=cy-1+d*(14-i*2.3);
        l(x,y,x-side*3,y-d*2,'#4b83ae');
        r(x,y,2,1,gold);
      }
    }
    diamond(0,21,13,navy);diamond(-3,21,12,gold);diamond(-4,20,11,spark);
    diamond(-4,17,10,'#d17a43');diamond(-4,15,9,navy);
    diamond(-4,13,8,'#197ea4');diamond(-5,12,6,'#58ebec');
    p('#8dfdea',101,52,112,46,117,49,106,55);
    p('#4383d5',108,55,119,49,124,52,113,58);
    l(111,47,115,49,'#197ea4');l(110,48,114,50,'#197ea4');
    l(110,56,119,51,'#197ea4');l(111,57,120,52,'#197ea4');
    r(112,69,2,2,spark);star(133,46,cream,3);
  }
  A.covers.fab = function(q) {
    cleanRoom(q);wafer(q);chip(q);
  };
  A.illustrate('fab','machine',q=>{
    q.move(-72,-20,()=>chip(q))
    q.twinkle(18,13);q.twinkle(63,49)
  })
  A.illustrate('compute','library',q=>{
    const {plank,box,r,o,l}=q
    plank(10,2,60,51,'#f5bf88','#a9525d','#fff5ce')
    plank(14,6,52,36,'#342342','#803458','#a95e63')
    box(17,9,46,29,'#194253',ink,2)
    for(let i=0;i<12;i++)r(19,11+i*2,42,1,'#147068')
    for(const x of [32,47]){o(x,21,4,6,'#20a87a');o(x,21,2,4,'#aeffad')}
    r(37,29,7,2,'#76feae');r(35,27,2,2,'#76feae');r(44,27,2,2,'#76feae')
    l(21,18,27,12,'#69afa1');l(21,21,26,16,'#69afa1')
    box(44,45,17,4,ink);r(54,46,4,1,'#f5934c');r(18,45,4,3,'#4b2346')
    plank(9,54,62,13,'#ffdd94','#ad5c53','#fff8c7')
    for(let x=13;x<68;x+=5)for(let y=56;y<=60;y+=4)box(x,y,5,4,'#a5615c')
    r(31,60,19,2,ink);r(32,60,17,1,'#f28b61')
  })
})(Arcade);
