import {chromium,webkit} from '../science/node_modules/playwright/index.mjs'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {writeFile, mkdir} from 'node:fs/promises'
const phase=process.argv[2]||'release'
const root='playtest/pixels-'+phase
await mkdir(root,{recursive:true})
const sizes=[[320,640,1],[390,844,3],[412,870,2.625],[768,1024,2],[1024,768,1.25],[1366,768,1],[1440,900,2],[1920,1080,1]]
const result=[]
for(const type of [chromium,webkit]){
 const browser=await type.launch()
 try{
 for(const [width,height,deviceScaleFactor] of sizes){
 const page=await browser.newPage({viewport:{width,height},deviceScaleFactor,reducedMotion:'reduce',locale:'zh-TW'})
 const failures=[]
 page.on('pageerror',e=>failures.push(e.message.slice(0,150)))
 await page.goto(pathToFileURL(resolve('index.html')).href)
 await page.waitForSelector('h1.ready')
 await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))})
 const r=await page.evaluate(()=>{
 const stats=Array.from(document.querySelectorAll('#coast,#sign,#choices canvas')).map(c=>{
 const d=window.devicePixelRatio,{x,y,width,height}=c.getBoundingClientRect(),mode=getComputedStyle(c).objectFit
 const img=c.getContext('2d').getImageData(0,0,c.width,c.height).data
 let alpha=0,holes=0,ink=0
 for(let k=3;k<img.length;k+=4){
  if(img[k]){ink++;if(img[k]<255)alpha++}
  else if(k>4*c.width&&k<img.length-c.width*4&&[k-4,k+4,k-c.width*4,k+c.width*4].every(x=>img[x]===255))holes++
 }
 const sx=width*d/c.width,sy=height*d/c.height
 const scale=(mode==='contain'?[Math.min(sx,sy)]:[sx,sy]).map(n=>Math.round(n*10000)/10000)
 const residual=[c.width-width*d,c.height-height*d].map(v=>Math.abs(Math.round(v*1000)/1000))
 const k=Number(c.dataset.pixelScale)
 return {id:c.id||c.closest('a')?.dataset.view||'emblem',base:[c.width,c.height],scale,k,residual,smooth:c.getContext('2d').imageSmoothingEnabled,uneven:residual.some(n=>n>1.01)||!Number.isInteger(k)||k<1,origin:[x*d,y*d].map(n=>Math.round(n*100)/100),ink,alpha,holes}
 })
 return {width:innerWidth,dpr:devicePixelRatio,over:document.documentElement.scrollWidth>innerWidth+1,stats}
 })
 const tag=type.name()+'-'+width
 if([320,390,1366,1440].includes(width))await page.screenshot({path:root+'/'+tag+'.png',scale:'css'})
 const covers=await page.evaluate(()=>{
 const out={}
 for(const [name,paint] of Object.entries(window.Arcade.covers)){
 const canvas=window.Arcade.pixel.bake(160,90,paint)
 const data=canvas.getContext('2d').getImageData(0,0,160,90).data
 let holes=0
 for(let i=3;i<data.length;i+=4)if(data[i]!==255)holes++
 out[name]=holes
 }
 return out
 })
 result.push({...r,engine:type.name(),failures,covers})
 await page.close()
 }
 } finally{await browser.close()}
}
await writeFile(root+'/report.json',JSON.stringify(result,null,2))
for(const r of result){assert.deepEqual(r.failures,[]);assert.ok(!r.over,`${r.width}`)}
for(const entry of result){
 assert.equal(entry.stats.length,6,'missing masthead or one of four grade emblems')
 for(const s of entry.stats){
 assert.ok(s.ink>0,entry.engine+' '+entry.width+' '+s.id+' blank')
 assert.equal(s.smooth,false,s.id+' smoothing on')
 assert.equal(s.alpha,0,s.id+' partially transparent edge')
 assert.equal(s.holes,0,s.id+' single-pixel gap')
 if(s.id==='coast')assert.equal(s.ink,s.base[0]*s.base[1],'skyline coverage')
 }
 for(const [name,n] of Object.entries(entry.covers))assert.equal(n,0,name+' unpainted cover pixels')
}
const all=result.flatMap(r=>r.stats)
const bad=all.filter(s=>s.uneven)
console.log('scale mismatch',bad.length,'/',all.length)
console.log("empty",all.filter(s=>!s.ink).length,"internal holes",all.filter(s=>s.holes).length,"smoothing",all.filter(s=>s.smooth).length)
 console.log('first row',result[0].stats.map(s=>[s.id,s.scale,s.holes,s.alpha]),'cover alpha',result[0].covers)
if(phase!=='before')assert.equal(bad.length,0,JSON.stringify(bad.slice(0,3)))
