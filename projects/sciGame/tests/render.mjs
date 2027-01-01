// Run against the actual page at physical screen resolution. PREVIOUS is an optional old portal.
import {chromium,webkit,firefox} from 'playwright-core'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {mkdir,writeFile} from 'node:fs/promises'
import {byTerm,studentGames} from './terms.mjs'
const compact=process.env.COMPACT==='1'
const sizes=compact?[[320,380,2],[450,380,1.25],[731,410,1],[844,390,3],[915,412,2.625],[1024,480,1.5]]:[[320,568,1],[390,844,3],[412,870,2.625],[568,320,1.5],[768,1024,2],
 [1024,768,1.25],[1366,768,1],[1440,900,2],[1920,1080,1]]
const dir=compact?'build-cache/rasters/compact':'build-cache/rasters'
const before=process.env.PREVIOUS
const url=pathToFileURL(resolve(before||'build-cache/pages/sideProject/sciGame/index.html')).href
const records=[],errors=[]
await mkdir(dir,{recursive:true})
const settle=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
function verify(){
 const d=devicePixelRatio
 return [...document.querySelectorAll('#coast,#sign,#choices canvas,.print canvas')].map(c=>{
  const {left,right,top,bottom,width,height}=c.getBoundingClientRect()
  if(!height||!width)return
  const w=c.width,h=c.height
  const x=width*d/w,y=height*d/h,contain=getComputedStyle(c).objectFit==='contain'
  const ratio=contain?[Math.min(x,y),Math.min(x,y)]:[x,y]
  const delta=Math.max(...ratio.map((r,i)=>Math.abs(r-Math.round(r))*(i?h:w)))
  const id=c.id||c.closest('a').dataset.view||c.closest('article').dataset.id
  const backing=[w,h],slot=[Math.round(right*d)-Math.round(left*d),Math.round(bottom*d)-Math.round(top*d)]
  const img=c.getContext('2d').getImageData(0,0,w,h).data
  const px=new Uint32Array(img.buffer)
  let malformed=0,clear=0,partial=0,locked=0
  const k=+c.dataset.pixelScale
  const a=c.__stamp
  // For a k×k block in a source sprite every output sample should have identical RGBA.
  for(let row=0;row<h;row++)for(let col=0;col<w;col++){
    const n=row*w+col,opacity=img[4*n+3]
    if(!opacity)clear++
    else if(opacity<255)partial++
    if(a&&k>1&&row>=a.y&&row<a.y+a.h&&col>=a.x&&col<a.x+a.w){
      if((col-a.x)%k&&col>0&&px[n]!==px[n-1])malformed++
      if((row-a.y)%k&&row>0&&px[n]!==px[n-w])malformed++
      locked++
    }
  }
  const leftEdge=Math.abs(slot[0]-w),topEdge=Math.abs(slot[1]-h)
  return {id,backing,slot,k,delta:+delta.toFixed(2),unsnapped:delta>1.01,
    off:Math.max(leftEdge,topEdge),ratio:ratio.map(r=>+r.toFixed(3)),clear,partial,locked,malformed,
    covered:c.matches('#coast,.print canvas'),cut:a?.cut||0,stamp:!!a}
 }).filter(Boolean)
}
const engines={chrome:chromium,webkit,firefox}
for(const engine of (process.env.ENGINES||'chrome,webkit').split(',')){
 const browser=await engines[engine].launch(engine==='chrome'?(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'}):engine==='firefox'?{timeout:30000}:{})
 try{
  for(const [width,height,deviceScaleFactor] of sizes){
    const p=await browser.newPage({viewport:{width,height},deviceScaleFactor,reducedMotion:'reduce',locale:'zh-TW'})
    p.on('pageerror',e=>errors.push([engine,width,e.message.slice(0,160)]))
    await p.addInitScript(()=>{
      const orig=CanvasRenderingContext2D.prototype.drawImage
      CanvasRenderingContext2D.prototype.drawImage=function(src,x,y,w,h,...rest){
        if(this.canvas.isConnected&&src instanceof HTMLCanvasElement&&Number.isInteger(w)){
          let cut=0
          if(this.canvas.closest('#choices')){
            const data=src.getContext('2d').getImageData(0,0,src.width,src.height).data
            for(let j=0;j<src.height;j++)for(let i=0;i<src.width;i++){
              if(!data[(j*src.width+i)*4+3])continue
              if(x+i*w/src.width<0||y+j*h/src.height<0||x+(i+1)*w/src.width>this.canvas.width||y+(j+1)*h/src.height>this.canvas.height)cut++
            }
          }
          this.canvas.__stamp={x,y,w,h,cut}
        }
        return orig.apply(this,arguments)
      }
    })
    await p.goto(url)
    await p.waitForSelector('h1.ready',{timeout:4500})
    await p.evaluate(()=>document.fonts.ready)
    await p.evaluate(settle)
    const headers=await p.evaluate(verify),covers=[]
    if([320,390,412,568,1366].includes(width))
      await p.screenshot({path:dir+'/'+(before?'old-':'')+engine+'-'+width+'.png',scale:'css'})
    if(!before)for(const [term,ids] of Object.entries(byTerm)){
       await p.evaluate(term=>{location.hash=term},term)
       await p.waitForFunction(ids=>[...document.querySelectorAll('article')].map(a=>a.dataset.id).join()===ids.join(),ids,{timeout:5000})
       await p.evaluate(settle)
       const pics=await p.evaluate(verify)
       covers.push(...pics.filter(a=>ids.includes(a.id)))
       const spill=await p.evaluate(()=>[...document.querySelectorAll('.card-foot,.launch,.caption,.mission,#filters')].filter(el=>el.scrollWidth>el.clientWidth+1||el.scrollHeight>el.clientHeight+2).map(el=>[el.closest('article')?.dataset.id,el.className,el.scrollWidth,el.clientWidth]))
       if(spill.length)errors.push([engine,width,term,spill])
    }
    records.push({engine,width,dpr:await p.evaluate(()=>devicePixelRatio),headers,covers})
    await p.close()
  }
  console.log(engine,'tested',sizes.length,'sizes')
  await writeFile(dir+'/'+(before?'old-':'')+engine+'-results.json',JSON.stringify({records:records.filter(r=>r.engine===engine),errors}))
 }finally{await browser.close()}
}
const all=records.flatMap(a=>[...a.headers,...a.covers])
const bad=all.filter(a=>!Number.isInteger(a.k)||a.k<1||a.off>1||a.unsnapped||a.malformed||a.cut||
 (a.covered&&(a.clear||a.partial))||a.partial||(!a.stamp&&a.id!=='sign')||a.clear===a.backing[0]*a.backing[1])
const summary={pages:records.length,canvases:all.length,headers:records.flatMap(a=>a.headers).length,
 covers:records.flatMap(a=>a.covers).length,unsnapped:all.filter(a=>a.unsnapped).length,
 clipped:all.filter(a=>a.cut).length,partial:all.filter(a=>a.partial).length,
 locked:all.reduce((n,a)=>n+a.locked,0),malformed:all.reduce((n,a)=>n+a.malformed,0),
 bad:bad.length,errors:errors.length}
console.log(summary)
await writeFile(dir+'/'+(before?'previous':'current')+'.json',JSON.stringify({summary,records,errors},null,1))
if(!before){
 if(bad.length)console.log('Drawing',JSON.stringify(bad.slice(0,3)))
 if(errors.length)console.log('Layout',JSON.stringify(errors.slice(0,2)).slice(0,480))
 assert.equal(summary.covers,records.length*studentGames.length)
 assert.equal(summary.headers,records.length*6)
 assert.equal(bad.length+errors.length,0)
}
