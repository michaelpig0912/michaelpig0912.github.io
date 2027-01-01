// Small, separate glyphs for the journal. Reducing a 160×90 cover to 36px
// would erase clues such as the lens rim or the arrow on the current meter.
(function(A){
  'use strict';
  const {pixel}=A;
  const d=pixel.ink,w='#fff8d7',y='#ffca40',a='#f58737',red='#ef5060',g='#4fc276',
    l='#c9e951',t='#258492',b='#5289e7',sky='#8de6ef',lilac='#a67ac7',m='#726c91';
  function paint(q,id){
    const {r,l:line,o:oval,box,star,p}=q;
    function dot(x,z,n,c,h=n){
      oval(x,z,n,h,d);oval(x,z,n-1,h-1,c);
      if(n>=3)r(x-1,z-1,1,1,w);
    }
    function link(x,z,u,v,c){
      line(x-1,z,u-1,v,d,2);line(x,z-1,u,v-1,d,2);line(x,z,u,v,c);
    }
    function strip(x,z,n,c){box(x,z,n,4,c);r(x+1,z+1,n-2,1,w)}
    function book(c){box(3,2,12,14,c);r(5,3,9,11,w);r(4,4,1,10,c);r(7,5,5,1,m);r(7,7,4,1,m)}
    function tube(x,z,c){
      box(x,z,5,11,sky);r(x+1,z+5,3,5,c);r(x+1,z+2,1,6,w);r(x-1,z,7,1,d)
    }
    function sprout(x,z){
      r(x,z,1,6,d);oval(x+2,z,3,2,d);oval(x+2,z,2,1,g)
      oval(x-2,z-1,3,2,d);oval(x-2,z-1,2,1,l);line(x-1,z-1,x,z+1,d)
    }
    function fish(c){
      box(2,6,4,7,c);dot(10,9,6,c,4);r(12,8,1,2,d);r(7,8,3,1,w);r(7,10,2,2,a);
    }
    function building(c){
      box(3,7,12,9,w);r(4,9,10,2,c);r(8,12,3,4,d)
      p(d,1,8,9,1,17,8);p(c,4,7,9,3,14,7)
    }
    function cloud(){
      dot(5,7,4,sky,3);dot(9,5,4,w);dot(12,7,4,w,3);r(4,6,10,3,w)
    }
    function clock(c){dot(9,9,7,c);oval(9,9,5,5,w);r(8,5,2,5,d);line(9,9,12,11,d);r(8,9,2,1,red)}
    function screen(c){box(1,3,16,12,m);box(3,5,12,8,c)}
    function cart(c){box(2,10,14,4,c);dot(5,14,2,m);dot(13,14,2,m)}
    function parcel(x=5,z=4,n=9){
      box(x,z,n,n,a);line(x+1,z+1,x+n-2,z+n-2,w);line(x+1,z+n-2,x+n-2,z+1,w)
    }
    switch(id){
      case 'A01':book(a);r(6,9,7,5,w);line(7,11,9,13,t,2);line(9,13,14,8,t,2);break;
      case 'A03':screen(g);dot(8,9,3,sky);link(10,11,15,3,y);break;
      case 'A04':dot(8,10,6,sky);dot(13,4,3,b);r(6,9,1,2,d);r(10,9,1,2,d);r(7,12,3,1,t);break;
      case 'A05':box(3,2,12,14,m);box(5,6,8,10,sky);r(8,6,1,9,d);r(6,4,5,1,y);break;
      case 'A06':box(1,5,16,10,red);r(2,6,6,8,w);dot(5,10,2,red);r(9,6,6,3,l);r(9,10,6,4,y);line(5,2,16,6,d);break;
      case 'A07':dot(8,8,6,g);p(d,7,8,14,3,14,13);dot(14,8,2,y);strip(2,13,14,m);break;
      case 'A08':dot(13,5,3,y);p(d,2,15,2,9,5,5,12,4,12,10,8,14);p(l,3,14,3,9,6,6,11,5,11,10);line(2,15,9,8,t);break;
      case 'A09':dot(9,9,6,w);p(d,1,8,17,8,14,15,4,15);p(b,3,9,15,9,13,14,5,14);line(9,5,16,1,d);line(9,6,16,4,d);break;
      case 'A10':box(7,7,4,9,a);dot(6,7,4,g);dot(12,7,4,g);dot(9,5,4,l);parcel(11,11,5);break;
      case 'A11':dot(8,9,6,red,4);oval(8,9,3,2,'#9e263e');r(5,7,2,1,w);dot(13,4,2,sky);dot(13,14,2,y);break;
      case 'A12':p(d,1,4,9,1,17,4,15,12,9,17,3,12);p(t,3,5,9,3,15,5,13,11,9,15,5,11);dot(9,8,3,l);break;
      case 'A13':box(6,1,6,16,y);for(let j=3;j<15;j+=2)r(7,j,j%4===1?3:2,1,d);strip(1,10,5,a);strip(12,10,5,a);break;
      case 'A14':box(2,4,14,11,w);line(3,5,9,10,a);line(9,10,14,5,a);dot(9,10,2,red);break;
      case 'A16':dot(5,11,4,red,5);dot(12,11,4,red,5);r(8,2,2,7,d);line(8,7,5,11,w);line(9,7,12,11,w);break;
      case 'A17':dot(5,7,4,red,5);dot(12,7,4,red,5);link(6,8,9,14,w);link(12,8,9,14,w);dot(9,14,2,y);break;
      case 'A18':clock(red);r(8,3,2,1,d);r(13,8,1,2,d);break;
      case 'B01':link(3,4,8,14,red);link(8,4,3,14,red);link(10,5,15,13,sky);link(15,5,10,13,sky);break;
      case 'B02':dot(9,13,7,t,3);sprout(6,6);dot(12,10,3,w);r(11,10,1,1,d);break;
      case 'B03':dot(7,6,4,w);dot(12,6,3,sky);dot(9,10,6,y,4);r(6,7,2,7,d);r(9,7,2,7,d);r(13,9,1,2,d);break;
      case 'B04':box(1,3,16,13,m);r(2,6,14,7,d);r(3,7,5,5,sky);r(10,7,5,5,y);for(let j=2;j<16;j+=3){r(j,4,2,1,w);r(j,14,2,1,w)}break;
      case 'B05':link(10,11,15,15,a);dot(7,7,6,t);dot(7,7,4,l);break;
      case 'B06':book(b);for(let i=0;i<9;i++){const x=Math.round(3*Math.cos(i*.85));r(8+x,i+5,2,1,red);r(8-x,i+5,2,1,b)}break;
      case 'B07':building(red);r(5,10,8,5,red);line(5,10,12,14,w);line(5,14,12,10,w);break;
      case 'B08':dot(9,9,7,a);for(let i=0;i<45;i++)r(9+.12*i*Math.cos(i*.3),9+.12*i*Math.sin(i*.3),1,1,w);break;
      case 'B09':box(3,2,5,8,m);box(10,2,5,8,m);r(8,6,2,3,d);dot(5,11,4,sky);dot(12,11,4,sky);break;
      case 'B10':p(d,9,1,15,10,15,14,9,17,3,14,3,10);p(sky,9,3,14,11,13,14,8,16,4,13,4,11);dot(9,11,3,t);break;
      case 'B11':sprout(9,6);sprout(9,10);box(4,12,11,5,a);r(5,13,9,1,y);break;
      case 'B12':fish(b);line(8,6,6,2,d);line(6,2,12,5,d);p(t,7,5,7,3,11,5);break;
      case 'B13':book(g);dot(12,11,4,y);r(11,10,2,2,a);break;
      case 'B15':dot(9,9,7,t);oval(9,9,4,4,w);p(y,8,1,14,3,8,6);p(l,10,12,4,15,10,17);break;
      case 'B16':box(2,8,14,8,m);r(5,10,8,6,w);strip(1,6,16,g);sprout(7,4);break;
      case 'B17':fish(red);for(let j=3;j<16;j+=4)line(j,5,j-2,14,w);strip(2,2,14,a);break;
      case 'B18':cloud();for(let j=4;j<16;j+=5)link(j,11,j-2,15,b);break;
      case 'B19':dot(8,10,6,a,5);dot(12,6,4,b);r(12,5,2,2,d);p(y,15,6,17,7,15,8);oval(6,10,4,2,t);break;
      case 'B20':building(lilac);star(9,9,y,4);dot(9,8,3,y);break;
      case 'C1':box(1,10,16,6,m);r(4,11,7,3,sky);r(13,12,2,2,y);box(5,3,8,7,w);r(6,5,6,4,m);break;
      case 'C2':box(2,2,14,14,w);for(let i=0;i<3;i++){r(4+i*4,4,2,10,sky);r(4+i*4,5+i*3,2,2,[red,g,y][i])}break;
      case 'C3':box(2,8,5,8,m);p(d,2,6,12,2,12,15,2,11);p(y,3,7,11,4,11,13,3,10);r(13,6,1,5,d);r(15,5,1,7,t);break;
      case 'C4':screen(b);dot(5,5,4,m);dot(12,5,4,m);dot(13,11,3,sky);break;
      case 'C5':box(7,11,4,6,a);box(4,2,10,12,red);r(5,9,8,4,y);r(6,4,1,4,w);break;
      case 'C6':line(5,5,12,12,d,2);line(4,14,13,4,d,2);dot(4,5,3,red);dot(13,5,3,b);dot(9,11,5,m);dot(3,14,2,w);break;
      case 'D1':box(6,1,6,10,sky);r(5,1,8,1,d);dot(9,11,5,sky);r(5,10,9,4,lilac);r(7,8,2,2,w);break;
      case 'D2':box(6,5,6,11,m);strip(3,2,12,w);for(let i=5;i<15;i+=3)link(6,i+1,11,i-1,a);break;
      case 'D3':tube(2,4,red);tube(7,2,l);tube(11,5,b);break;
      case 'D4':cart(b);box(2,4,13,8,t);r(3,5,11,4,sky);r(8,5,1,4,d);r(3,10,11,1,y);break;
      case 'D5':parcel(2,4,13);sprout(11,4);break;
      case 'D6':building(t);r(1,13,16,3,b);p(d,1,10,17,10,13,15,5,15);p(red,3,11,15,11,12,14,6,14);break;
      case 'E1':cart(m);parcel(5,2);break;
      case 'E2':r(2,2,14,1,d);dot(5,6,3,red);dot(13,6,3,a);r(2,6,1,6,d);r(15,6,1,8,d);parcel(1,11,6);break;
      case 'E3':box(2,1,14,15,a);box(4,3,10,6,w);line(8,7,11,4,red);dot(9,12,3,m);break;
      case 'E4':box(1,3,8,12,a);box(9,5,8,12,a);for(let i=0;i<2;i++){r(2+i*8,4+i*2,6,2,g);r(2+i*8,9+i*2,6,3,m)}break;
      case 'E5':p(d,1,15,7,5,11,5,17,15);p(a,3,14,8,5,10,5,15,14);r(6,6,6,2,red);dot(10,3,2,m);break;
      case 'E6':dot(9,9,7,y);oval(7,7,5,5,m);star(14,3,w,1);break;
      case 'F1':screen(l);for(let i=4;i<14;i+=3)r(i,7,2,4,t);r(6,14,6,2,red);break;
      case 'F2':box(2,4,14,11,red);r(6,3,6,8,d);r(7,2,4,8,w);r(3,5,3,2,sky);r(12,5,3,2,sky);break;
      case 'F3':clock(sky);oval(9,9,4,4,t);line(9,9,15,5,l);r(6,7,2,2,y);break;
      case 'F4':screen(m);dot(9,9,5,b);dot(9,9,3,sky);r(3,2,4,1,d);r(13,4,2,2,red);break;
      case 'F5':building(g);sprout(9,4);break;
      case 'F6':r(8,7,2,9,d);link(3,2,9,7,w);link(9,7,15,4,w);link(9,7,7,13,w);dot(9,7,2,red);r(2,15,14,2,g);break;
      case 'X1':dot(10,7,5,sky);strip(1,12,16,y);for(let i=3;i<16;i+=3)r(i,13,1,2,d);break;
      case 'X2':box(2,4,14,11,t);box(6,2,6,3,y);r(3,5,12,4,l);r(5,11,4,1,w);r(7,10,1,3,w);r(11,11,3,1,w);break;
      case 'X3':box(2,3,14,13,w);r(3,4,12,3,red);r(5,1,1,4,d);r(12,1,1,4,d);for(let j=5;j<15;j+=3)r(j,9,2,2,m);r(8,12,2,2,a);break;
      default:throw new Error('找不到圖鑑小圖 '+id)
    }
  }
  pixel.journal=paint;
})(Arcade);
