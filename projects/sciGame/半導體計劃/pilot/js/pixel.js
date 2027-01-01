/* 街景以整格像素繪製。圖樣、色票和動畫分開，方便調整輪廓。 */
(function(A){
'use strict';
const ink='#211c40',shadow='#3a2952',plum='#65375c',cream='#fff1bf',gold='#ffbd46';
function random(seed){
  return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
}
function brush(ctx){
  const r=(x,y,w,h,c)=>{
    if(w<1||h<1)return;
    ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
  };
  function l(x,y,u,v,c,n=1){
    x=Math.round(x);y=Math.round(y);u=Math.round(u);v=Math.round(v);
    const count=Math.max(Math.abs(u-x),Math.abs(v-y),1);
    for(let i=0;i<=count;i++)r(x+(u-x)*i/count,y+(v-y)*i/count,n,n,c);
  }
  function p(c,...pts){
    pts=pts.map(Math.round);
    const a=pts.filter((_,i)=>i%2),top=Math.min(...a),bottom=Math.max(...a);
    for(let y=top;y<bottom;y++){
      const edges=[];
      for(let i=0,j=pts.length-2;i<pts.length;j=i,i+=2){
        const low=pts[i+1],high=pts[j+1];
        if((low<=y&&high>y)||(high<=y&&low>y))edges.push(pts[i]+(pts[j]-pts[i])*(y-low)/(high-low));
      }
      edges.sort((a,b)=>a-b);
      for(let i=0;i+1<edges.length;i+=2){
        const left=Math.round(edges[i]);
        r(left,y,Math.round(edges[i+1])-left,1,c);
      }
    }
  }
  function o(x,y,a,b,c){
    x=Math.round(x);y=Math.round(y);a=Math.max(0,Math.round(a));b=Math.max(0,Math.round(b));
    for(let t=-b;t<=b;t++){
      const width=Math.round(Math.sqrt(1-t*t/((b+.25)*(b+.25)))*a);
      r(x-width,y+t,2*width+1,1,c);
    }
  }
  function box(x,y,w,h,c,edge=ink,n=1){
    r(x,y,w,h,edge);r(x+n,y+n,w-2*n,h-2*n,c);
  }
  function star(x,y,c=cream,n=2){
    r(x-n,y,2*n+1,1,c);r(x,y-n,1,2*n+1,c);
    if(n>2)r(x-1,y-1,3,3,c);
  }
  function stamp(x,y,rows,colors,n=1){
    for(let j=0;j<rows.length;j++){
      const row=rows[j];
      for(let i=0;i<row.length;i++)if(colors[row[i]])r(x+i*n,y+j*n,n,n,colors[row[i]]);
    }
  }
  const move=(x,y,fn)=>{ctx.save();ctx.translate(Math.round(x),Math.round(y));fn();ctx.restore();};
  const art={r,l,p,o,box,star,stamp,move,ctx};
  return art;
}
function bake(w,h,fn){
  const el=document.createElement('canvas');el.width=w;el.height=h;
  const ctx=el.getContext('2d');ctx.imageSmoothingEnabled=false;
  fn(brush(ctx));return el;
}
const cat=[
'....##............##....',
'...#oo#..........#oo#...',
'...#oyo#........#oyo#...',
'...#ypyo########oypy#...',
'..#oyppyyyzooyyypppyo#..',
'..#oyyyyyyzooyyyyyyyo#..',
'.#oyyyyyzyyoyyzyyyyyyo#.',
'.#oyyyyyzyyoyyzyyyyyyo#.',
'.#ooyyyyyyyyyyyyyyyyoo#.',
'#zoyyy##yyyywwyyyy##yoo#',
'#oyyyy##yyywwwwyyy##yyo#',
'#oyyyy##yywwwwwwyy##yyo#',
'#oyrryyyywwwwwwwwyyyrry#',
'.#owwwwwwww##wwwwwwwwo#.',
'.#owwwwww#w##w#wwwwwwo#.',
'..#oowwwww#pp#wwwwwwo#..',
'...##oowwww##wwwwoo##...',
'.....##oooooooooo##.....',
'......#rrrrrrrrrr#......',
'.....#prrppprrrrrr#.....',
'.....#prrrrrrrrrrr#.....',
'......############......'
];
const catColors={'#':ink,o:'#ee8033',z:'#a94636',y:'#ffbf4d',w:cream,p:'#ff9983',r:'#e94946'};
function kitty(q,x,y,mood='smile',cap=''){
  const {r,l,stamp,move}=q;
  move(x,y,()=>{
    const grey=cap==='wire'||cap==='A02';
    stamp(0,0,cat,grey?{...catColors,o:'#696394',z:'#433968',y:'#9da4cd'}:catColors);
    if(mood==='blink'||mood==='win'||mood==='sad'){
      [6,18].forEach(i=>{
        r(i,9,2,3,grey?'#9da4cd':'#ffbf4d');
        r(i-1,11,4,1,ink);
        if(mood==='win'){r(i,10,2,1,ink);r(i,11,2,1,grey?'#9da4cd':'#ffbf4d');}
        if(mood==='sad')r(i,12,1,4,'#57ccfb');
      });
      if(mood==='sad'){r(9,14,6,3,cream);r(10,15,4,1,ink);}
    }
    if(cap==='malt'){
      r(1,5,22,4,ink);r(2,6,20,2,cream);r(11,6,3,2,'#e44b49');
      l(18,5,23,1,ink,2);l(19,5,22,2,cream);
    }
    if(cap==='wire'){
      r(6,-1,12,3,ink);r(3,1,18,6,ink);r(4,2,16,4,gold);
      r(6,1,12,5,gold);r(10,0,3,6,'#e48035');r(6,2,3,1,cream);
      r(1,5,22,4,ink);r(2,6,20,2,gold);r(3,6,11,1,cream);
    }
  });
}
const coin={
 star:['......aa......','.....ayya.....','.....ayya.....','....ayyyya....','aaaayyyyyyaaaa','aywyyyyyyyyyya','.ayyyayyaayya.','..ayyayyayya..','...ayyyyyya...','..ayyyyyyyya..','..ayyyssyyya..','..ayss..ssya..','..aa......aa..'],
 leaf:['............aa','.........aaaga','..aaa..aagggga','.aggggaggyggga','aggggaggyggga.','aygggagyggga..','.aygggyggaa...','..aaygyya.....','....aaga......','.....aga......','.....aga......','..aaaoooaaa...','.aooyooooyoa..','..aaaaaaaaa...'],
 bolt:['.......aaaaaa.','......ayywwa..','.....ayywwa...','....ayywwa....','...ayyyya.....','..ayyyyyyaaaa.','.ayyyyyyyyyya.','aaaaaayyyyya..','.....ayyya....','....ayyya.....','....ayya......','...ayya.......','..aya.........','..aa..........'],
 fish:['.....aaaa.....','...aaowooa....','..aowwooooa..a','.aowwooooooaaoa','aowwwoooooyoooa','awwaawoooyyooya','awwaawoooyyooya','awwwwoooooyoooa','.awwwwyooooaaoa','..aowwyyooa..a','...aaaooaa....','......aa......'],
 scope:['....aaaaa.....','...abbbba.....','..aawwwwba....','..aawwwwwa....','...aaffwwbaa..','..a..awwfbaa..','.abaaaabbaaba.','.afba.aaa.aba.','.afba.....aa..','..abba.aaaaaa.','...abba.......','....abbba.....','..aaaffffaaa..','.affffffffbba.','.aaaaaaaaaaaa.'],
 sweet:['...aaaaa....','..aoywyoa...','.aoywwyyoa..','.ayyywyyya..','.aoyyyyyoa..','..aoyyyoa...','.aoywyoyoa..','aoywwyyyyya.','aywwwyyyyya.','aoyyyyyyyya.','.aoyyyyyoa..','..aaoooaa...','....awa.....','....awa.....','....aaa.....'],
 flea:['.......aa...aa..','..aa..a.a.aa..a.','....aaa.aa..aa..','...aoyyyaaaa....','..aoaywyyoa.....','.aowwyyyyyoa....','.awyooyywyoa....','.awyooywyyoa....','aoyyyyywwyoa....','aoyyywywwyoa....','.aoyoyyyyyya....','..aoyoooyoa.....','...aaaooaa......','......aaoa......','........aa......']
};
const keys={malt:'sweet',wire:'bolt',A02:'scope',A15:'leaf',B14:'fish',daphnia:'flea'};
function token(q,x,y,id,n=1){
  const rows=coin[keys[id]||id]||coin.star;
  q.stamp(x-Math.ceil(Math.max(...rows.map(row=>row.length))*n/2),y-Math.ceil(rows.length*n/2),rows,
    {a:ink,o:'#ed753d',y:'#ffce50',w:'#fff6d8',g:'#65d671',s:'#e78430',b:'#647bad',f:'#8bf3e2'},n);
}
const images={};
function pic(id,size=36,mood=''){
  const pixels=Math.round(size*(window.devicePixelRatio||1)),key=id+'-'+mood+'-'+pixels;
  if(!images[key]){
    const face=id==='cat'||mood;
    const sprite=bake(face?26:18,face?26:18,q=>{
      if(face)kitty(q,1,2,mood,id);
      else if(keys[id]||coin[id]||!A.pixel.journal)token(q,9,9,id);
      else A.pixel.journal(q,id);
    });
    const k=Math.max(1,Math.floor(pixels/(face?24:16)));
    const offset=Math.round((pixels-sprite.width*k)/2);
    images[key]=bake(pixels,pixels,({ctx})=>ctx.drawImage(sprite,offset,offset,sprite.width*k,sprite.height*k)).toDataURL();
  }
  return `<img class="pixel-icon" src="${images[key]}" width="${size}" height="${size}" alt="" draggable="false">`;
}
A.pixel={ink,shadow,plum,cream,gold,random,brush,bake,kitty,token,pic};
})(Arcade);
