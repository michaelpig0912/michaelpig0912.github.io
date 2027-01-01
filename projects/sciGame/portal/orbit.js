/* A view of the Sun, Earth and Moon from the observatory above the arcade. */
(function(A){
  'use strict'
  A.illustrate('orbit','space',q=>q.move(-40,-8,()=>A.covers.orbit(q,true)))
  A.covers.orbit=({r,l,p,o,star,box,ctx},compact=false)=>{
    const seed=A.pixel.random(315),night='#141431',ivory='#fff7c9'
    if(!compact){
    r(0,0,160,90,'#141640')
    for(const [y,c] of [[30,'#1b2153'],[51,'#282c6d'],[62,'#433776'],[69,'#79508b'],[74,'#cf707e']])r(0,y,160,90-y,c)
    for(let i=0;i<570;i++){
      const x=seed()*160,y=seed()*40+seed()*16-x*.5+16
      r(x,y,seed()*5+1,seed()*2+1,seed()>.5?'#5743a256':'#5776e831')
    }
    for(let i=0;i<145;i++)r(seed()*160,seed()*72,1,1,seed()>.62?'#f7eef8':'#8896d4')
    for(const [x,y,n] of [[44,8,2],[58,58,1],[147,46,2],[98,11,1],[125,59,2],[7,19,1],[136,9,1]])star(x,y,ivory,n)
    l(63,3,51,10,'#6c82c5');l(56,7,51,10,'#b5e2ed');r(50,10,3,1,ivory)
    // A mottled solar surface, with a stepped corona reaching the left edge.
    }
    const sx=compact?58:22,sy=compact?26:36
    ctx.save()
    if(compact){
      for(const [d,c] of [[17,'#ff803946'],[14,'#ff854a'],[12,'#ffe181'],[10,'#ffb736']])o(sx,sy,d,d,c)
      o(sx-1,sy-1,9,9,'#ffe45b')
      for(let j=0;j<12;j++){
        const a=j*Math.PI/6,dx=Math.cos(a),dy=Math.sin(a)
        l(sx+dx*13,sy+dy*13,sx+dx*16,sy+dy*16,'#ffa921')
      }
      o(sx-4,sy-3,4,3,ivory);r(sx-7,sy+2,3,1,ivory)
    }else{
    for(const [d,c] of [[34,'#dd4b6225'],[28,'#fa60523e'],[23,'#fd735259'],[20,'#ff854a'],[18,'#ffe181'],[16,'#ffab30']])o(sx,sy,d,d,c)
    for(let i=0;i<18;i++){
      const a=i*Math.PI/9,d=i%3?22:26
      l(sx+Math.cos(a)*17,sy+Math.sin(a)*17,sx+Math.cos(a)*d,sy+Math.sin(a)*d,'#ffa222',2)
    }
    for(let y=-15;y<=15;y++)for(let x=-15;x<=15;x++){
      if(x*x+y*y>232)continue
      const k=Math.sin((x+Math.sin(y*.5)*5)*.34)+Math.cos(y*.52)+seed()
      r(sx+x,sy+y,1,1,k>.95?'#fff7a5':k>-.8?'#ffe56a':'#ffcb40')
    }
    }
    ctx.restore()
    const cx=80,cy=compact?46:40
    // Draw the far and near arcs on opposite sides of the Earth.
    function orbit(start){
      for(let t=start;t<start+Math.PI;t+=.012){
        const x=Math.cos(t)*(compact?37:51),y=Math.sin(t)*17
        r(cx+x,cy+2+y-x*(compact ? .545 : .27),1,1,start?'#bcefe2af':'#849add')
      }
    }
    orbit(0)
    o(cx,cy,30,30,'#3686c638');o(cx,cy,28,28,'#448fc766')
    o(cx,cy,26,26,'#93fff6')
    // Small masks define coastlines. Discrete lighting keeps the terminator crisp.
    const land=[
      '     ##      ###  ',
      '  ##  ##########  ',
      ' ###############  ',
      ' # ############# #',
      '      #########   ',
      '#####  ###### #   ',
      '######## ## #    #',
      ' ###### # #    ## ',
      ' ######    # #  # ',
      '  ######   #      ',
      '   ###   #  ##### ',
      '   ##  #     #  # ',
      '   ##        ###  ',
      '            ####  ',
      '                  '
    ]
    for(let y=-25;y<=25;y++)for(let x=-25;x<=25;x++){
      const rr=(x*x+y*y)/651
      if(rr>1)continue
      const z=Math.sqrt(1-rr),sun=.29*z-x*.037-y*.009
      const u=Math.round(8.1+Math.atan2(x,z*25)*6.5+seed()*.25)
      const v=Math.round(7+Math.asin(y/26)*6.2+seed()*.27)
      const ground=land[v]?.[u]==='#'
      const clouds=Math.sin(y*.72+Math.sin(x*.29)*1.15)+Math.cos(y*.23+x*.18)+seed()*.55
      const colors=clouds>1.91||Math.abs(y)>22
        ? ['#423d79','#6089c6','#abe9ec','#fffce2']
        : ground?['#273764','#2a707a','#40ae85','#b0da71']:['#1c2362','#214f9e','#1888cf','#48d4e2']
      let c=colors[sun<0?0:sun<.23?1:sun<.66?2:3]
      if(ground&&sun<0&&seed()>.92)c='#ffca65'
      if(rr>.88)c=sun<0?'#5962b5':sun<.27?'#71d2eb':'#b3fff5'
      r(cx+x,cy+y,1,1,c)
    }
    orbit(Math.PI)
    // The Moon is lit from the same side as Earth.
    ctx.save()
    if(compact)ctx.translate(-20,2)
    o(124,21,13,13,night);o(124,21,12,12,'#9294be')
    o(124,21,11,11,'#f9edd4');o(129,22,9,10,'#57568b')
    for(const [x,y,d,c] of [[118,17,3,'#bab4bc'],[116,24,2,'#d8c7bf'],[122,27,2,'#b6aeba'],[125,14,2,'#9294be'],[129,23,3,'#403e72'],[133,18,1,'#373460']]){
      o(x,y,d,d,c);r(x-1,y-d,2,1,'#cbc6d2')
    }
    ctx.restore()
    if(compact)return
    // Mountain ridges, the telescope dome and a few lit windows.
    p('#654883',0,63,14,71,29,66,50,75,68,71,84,76,117,66,139,71,160,61,160,90,0,90)
    p('#313263',0,67,11,74,23,72,61,82,111,73,132,66,144,72,160,66,160,90,0,90)
    p(night,0,74,26,79,40,77,68,86,102,81,125,74,152,77,160,73,160,90,0,90)
    for(let i=0;i<32;i++)r(17+seed()*95,76+seed()*8,2,1,seed()>.5?'#ffb971':'#6874ac')
    ctx.save()
    box(114,68,23,13,'#534579',night,2);o(125,68,11,10,night)
    o(125,68,9,8,'#7476a6');o(128,68,6,8,'#393663')
    l(120,62,126,69,night,3);r(114,68,23,3,night);r(117,71,17,1,'#aa809c')
    for(const x of [118,123,128])r(x,74,3,3,'#ffd478')
    ctx.restore()
    for(const [x,y] of [[5,68],[14,74],[106,77],[144,66],[151,70],[158,61]]){
      for(let i=0;i<3;i++)p(night,x,y+i*4,x-i-4,y+i*5+7,x+i+4,y+i*5+7)
      r(x-1,y+8,3,16,night)
    }
  }
})(Arcade)
