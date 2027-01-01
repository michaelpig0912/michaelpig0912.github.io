// Test both the raw transparent sprite and the final, opaque picture. A landscape
// can otherwise hide a clipped subject, a seam, or an uneven row of pixels.
import {chromium,webkit} from '../science/node_modules/playwright/index.mjs'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
const out='build-cache/art'
const proof=process.argv.includes('--proof')
await mkdir(out,{recursive:true})
const url=pathToFileURL('build-cache/pages/sideProject/sciGame/index.html').href
const render=await readFile(new URL(url),'utf8')
const reports=[]
for(const type of [chromium,webkit]){
 const browser=await type.launch()
 try{
  for (const dpr of [1,2.625]){
   const page=await browser.newPage({viewport:{width:946,height:768},deviceScaleFactor:dpr,reducedMotion:'reduce'})
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   if(dpr===1){
    // Expose a test-local copy of the painters only in this isolated page.
    await page.setContent(render.replace('const sprites=new Map()','const sprites=window.__sprites=new Map();window.__brush=tools'))
   }else await page.goto(url)
   await page.waitForSelector('h1.ready')
   const report=await page.evaluate(async ({raw,proof})=>{
    const canvasData=c=>c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,c.width,c.height).data
    let bounds=[],sizes=[]
    const ids=Object.values(Arcade.library.courses).flat()
    if(raw){
     const proofs=[]
     for(const id of ids){
      const spr=window.__sprites.get(id), pad=32
      const c=Arcade.pixel.bake(80+2*pad,70+2*pad,q=>q.move(pad,pad,()=>spr.draw(window.__brush(q))))
      const data=canvasData(c)
      let points=[],minX=80,minY=70,maxX=0,maxY=0,outside=0,ink=0,holes=0
      for(let y=1;y<c.height-1;y++)for(let x=1;x<c.width-1;x++){
       const i=4*(c.width*y+x)+3,X=x-pad,Y=y-pad
       if(!data[i]){
        if([i-4,i+4,i-4*c.width,i+4*c.width].every(k=>data[k]===255)){holes++;points.push([X,Y])}
        continue
       }
       ink++
       if(X<0||Y<0||X>=80||Y>=70)outside++
       minX=Math.min(minX,X);maxX=Math.max(maxX,X);minY=Math.min(minY,Y);maxY=Math.max(maxY,Y)
      }
      bounds.push({id,rect:[minX,minY,maxX,maxY],ink,outside,holes,points})
      if(proof&&(holes||outside))proofs.push({c,id,points})
     }
     if(proofs.length){
      const art=document.createElement('canvas'),s=3
      art.width=4*110*s;art.height=Math.ceil(proofs.length/4)*105*s
      const g=art.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#444466';g.fillRect(0,0,art.width,art.height)
      for(let i=0;i<proofs.length;i++){
        const {c,id,points}=proofs[i], X=(i%4*110+15)*s,Y=(Math.floor(i/4)*105+23)*s
        g.fillStyle='#fff';g.font='15px monospace';g.fillText(id,X-36,Y-42)
        g.fillStyle='#aaaacc';g.fillRect(X,Y,80*s,70*s)
        g.drawImage(c,X-32*s,Y-32*s,c.width*s,c.height*s)
        g.strokeStyle='#fc4a62';g.strokeRect(X-.5,Y-.5,80*s+1,70*s+1)
        g.fillStyle='#ff00ff'
        for(const [x,y] of points)g.fillRect(X+x*s,Y+y*s,s,s)
      }
      window.__art=art.toDataURL().split(',')[1]
     }
    }
    document.body.replaceChildren()
    document.body.style='margin:0;display:flex;flex-wrap:wrap;align-content:start'
    const covers=ids.map(id=>{
      const c=Arcade.picture(id)
      c.style='display:block;flex:none;border:0;position:static;margin:0;padding:0'
      document.body.append(c)
      return {id,c}
    })
    let placements=new WeakMap()
    const place=Arcade.place
    Arcade.place=(ctx,source,k,x,y)=>{
      placements.set(ctx.canvas,[k,Math.round(x),Math.round(y),source.width,source.height])
      place(ctx,source,k,x,y)
    }
    const wait=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
    for(const [w,h] of [[88,142],[160,90],[146.75,83.875],[202.4,121.75]]){
     for(const {c} of covers){c.style.width=w+'px';c.style.height=h+'px'}
     await wait()
     const errs=[]
     for(const {id,c} of covers){
      const [k,x0,y0,W,H]=placements.get(c)||[]
      const r=c.getBoundingClientRect()
      if(!k||Math.abs(r.width*devicePixelRatio-c.width)>1.01||Math.abs(r.height*devicePixelRatio-c.height)>1.01){
        errs.push({id,k,width:c.width,height:c.height});continue
      }
      const data=canvasData(c),pixels=new Uint32Array(data.buffer),colors=new Set()
      let alpha=0,blur=0
      for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
       const i=y*c.width+x
       if(data[4*i+3]!==255)alpha++
       if((x>0&&(x-x0)%k&&pixels[i]!==pixels[i-1])||
          (y>0&&(y-y0)%k&&pixels[i]!==pixels[i-c.width]))blur++
       if(colors.size<16)colors.add(pixels[i])
      }
      if(alpha||blur||colors.size<16||c.getContext('2d').imageSmoothingEnabled)errs.push({id,k,x0,y0,W,H,alpha,blur,colors:colors.size})
     }
     sizes.push({w,h,count:ids.length,errors:errs})
    }
    return {bounds,sizes}
   },{raw:dpr===1,proof:proof&&type===chromium})
   if(proof&&type===chromium&&dpr===1){const data=await page.evaluate(()=>window.__art);if(data)await writeFile(out+'/overscan.png',Buffer.from(data,'base64'))}
   const bad=report.bounds.filter(r=>r.outside||r.ink<80)
   console.log(type.name(),dpr,'out of frame',JSON.stringify(bad),'holes',report.bounds.filter(b=>b.holes).length,'raster',report.sizes.map(s=>s.errors.length),JSON.stringify(report.sizes.flatMap(s=>s.errors).slice(0,3)))
   reports.push({engine:type.name(),dpr,errors,...report})
   await page.close()
  }
 }finally{await browser.close()}
}
await writeFile(out+'/pixel-check.json',JSON.stringify(reports,null,2))
for(const r of reports){
 assert.deepEqual(r.errors,[])
 for(const s of r.sizes){assert.equal(s.count,98);assert.deepEqual(s.errors,[])}
 if(r.dpr===1){assert.equal(r.bounds.length,98);assert.deepEqual(r.bounds.filter(q=>q.outside||q.holes||q.ink<80),[])}
}
console.log('98 illustrations, 2 engines × 2 scales × 4 frames, fully opaque, no partial texels inside a pixel block')
