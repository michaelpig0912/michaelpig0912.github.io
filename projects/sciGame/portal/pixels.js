// A single source square covers k × k physical pixels. Only empty margins absorb rounding.
(function(A){
  'use strict'
  const {bake}=A.pixel
  const handlers=new WeakMap()
  function render(canvas,box){
    const rect=canvas.getBoundingClientRect(),d=window.devicePixelRatio||1
    // Some screen emulators and WebViews label CSS dimensions as device pixels.
    // Only trust a reported device box that agrees with both measured edges.
    const size=(reported,start,end)=>Number.isInteger(reported)&&Math.abs(reported-(end-start)*d)<1
      ? reported : Math.round(end*d)-Math.round(start*d)
    const w=size(box?.inlineSize,rect.left,rect.right)
    const h=size(box?.blockSize,rect.top,rect.bottom)
    if(!w||!h||w*h>24000000)return
    if(canvas.width!==w)canvas.width=w
    if(canvas.height!==h)canvas.height=h
    const ctx=canvas.getContext('2d')
    ctx.setTransform(1,0,0,1,0,0)
    ctx.imageSmoothingEnabled=false
    ctx.clearRect(0,0,w,h)
    handlers.get(canvas)(ctx,w,h)
  }
  const observer=new ResizeObserver(entries=>{
    for(const e of entries)render(e.target,e.devicePixelContentBoxSize?.[0])
  })
  A.raster=(canvas,fn)=>{
    handlers.set(canvas,fn)
    canvas.setAttribute('aria-hidden','true')
    try{observer.observe(canvas,{box:'device-pixel-content-box'})}
    catch{observer.observe(canvas)}
    render(canvas)
    return canvas
  }
  // On older Safari a screen change need not change the element's CSS size.
  function watchDensity(){
    matchMedia('(resolution: '+window.devicePixelRatio+'dppx)').addEventListener('change',()=>{
      for(const el of document.querySelectorAll('canvas'))if(handlers.has(el))render(el)
      watchDensity()
    },{once:true})
  }
  watchDensity()
  A.place=(ctx,source,k,x,y)=>{
    ctx.canvas.dataset.pixelScale=k
    ctx.drawImage(source,Math.round(x),Math.round(y),source.width*k,source.height*k)
  }
  A.emblem=paint=>{
    const sprite=bake(64,56,paint)
    return A.raster(document.createElement('canvas'),(ctx,w,h)=>{
      const k=Math.max(1,Math.floor(Math.min(w/59,h/54)))
      A.place(ctx,sprite,k,(w-64*k)/2,(h-56*k)/2)
    })
  }

  // Hand-lettered title. A 17-square grid leaves room for the traditional characters.
  const glyphs=[
    // 放
    [[3,0,4,1],[0,3,7,3],[2,4,2,9,1,13,0,15],[2,6,6,6,6,13,5,15,3,15],
     [10,0,9,4,7,7],[10,4,16,4],[14,4,13,8,11,12,7,16],[9,6,10,10,12,13,16,16]],
    // 學
    [[5,0,2,1,2,6],[2,3,4,3],[2,6,5,6],[11,1,14,1,14,6,11,6],[12,3,14,3],
     [6,0,9,2],[9,0,6,2],[6,4,9,6],[9,4,6,6],
     [0,10,0,8,16,8,16,10],[4,10,12,10,8,12,8,16,6,16],[1,13,15,13]],
    // 遊
    [[1,0,3,2],[1,4,3,6],[0,8,3,8,3,13,0,16],[3,13,6,15,10,15,16,15],
     [6,0,7,1],[4,3,9,3],[6,4,6,8,5,11,4,12],[6,6,9,6,9,12,8,13,7,13],
     [12,0,10,4],[12,2,16,2],[11,5,16,5,14,7,14,13,12,13],[11,8,16,8]],
    // 戲
    [[5,0,5,3],[5,1,8,1],[1,12,1,3,9,3,9,4],[1,11,0,16],[4,4,4,6,8,6],[3,5,7,4],
     [3,8,8,8,8,10,3,10,3,8],[4,12,5,13],[8,12,7,14],[2,15,9,14],
     [11,0,11,6,12,11,13,14,15,16,16,13],[10,6,16,5],[14,0,16,2],[15,8,14,11,12,14,10,16]],
    // 社
    [[2,0,4,2],[0,4,6,4,4,7,0,11],[3,8,3,16],[4,8,7,11],
     [11,0,11,15],[7,6,16,6],[6,15,16,15]]
  ]
  const mask=new Set()
  glyphs.forEach((strokes,i)=>{
    for(const chain of strokes){
      for(let j=0;j<chain.length-2;j+=2){
        const a=chain[j],b=chain[j+1],dx=chain[j+2]-a,dy=chain[j+3]-b
        const n=Math.max(Math.abs(dx),Math.abs(dy))
        for(let t=0;t<=n;t++)mask.add(100*Math.round(b+t*dy/n)+20*i+Math.round(a+t*dx/n))
      }
    }
  })
  A.sign=canvas=>A.raster(canvas,(ctx,w,h)=>{
    const k=Math.max(1,Math.floor(Math.min(w/99,h/21)))
    const x0=Math.floor((w-97*k)/2),y0=Math.floor((h-19*k)/2)
    const fat=Math.floor(k*.22), edge=Math.max(1,Math.ceil(k*.62))
    const bottom=Array(97).fill(-1)
    for(const p of mask)bottom[p%100]=Math.max(bottom[p%100],Math.floor(p/100))
    function layer(pad,depth,c,base=false){
      ctx.fillStyle=c
      for(const p of mask)if(!base||bottom[p%100]===Math.floor(p/100))ctx.fillRect(x0+(p%100)*k-pad,y0+Math.floor(p/100)*k-pad,k+2*pad,k+2*pad+depth)
    }
    // On phones, separate fine strokes from the telephone wires behind the sign.
    const compact=w/(window.devicePixelRatio||1)<355
    if(compact){
      const pad=Math.max(1,Math.min(x0,y0,Math.floor(k*2.15)))
      const X=x0-pad,Y=y0-pad,W=97*k+2*pad,H=18*k+2*pad
      const cut=Math.max(2,Math.round(k*1.2))
      ctx.fillStyle='#211c3f'
      ctx.fillRect(X+cut,Y,W-2*cut,H)
      ctx.fillRect(X,Y+cut,W,H-2*cut)
      ctx.fillStyle='#4f3b62'
      ctx.fillRect(X+cut,Y, W-2*cut,Math.max(1,Math.floor(k/2)))
      ctx.fillStyle='#b64e53'
      ctx.fillRect(X+cut,Y+H-1,W-2*cut,Math.min(k,h-Y-H+1))
    }
    layer(edge+fat,2*k,'#1c1839')
    if(!compact)layer(fat,Math.ceil(1.8*k),'#b84243',true)
    if(!compact)layer(fat,Math.ceil(1.4*k),'#ff9748',true)
    layer(fat+edge,0,'#241c3e')
    const g=ctx.createLinearGradient(0,y0,0,y0+17*k)
    g.addColorStop(0,'#fffde9');g.addColorStop(.68,'#fff3bc');g.addColorStop(1,'#ffda69')
    layer(fat,0,g)
    canvas.dataset.pixelScale=k
    canvas.parentNode.classList.add('ready')
  })
})(Arcade)
