// Check every lesson at the actual iframe width, including the SVG text after font load.
import {chromium} from 'playwright-core'
import {once} from 'node:events'
import {createServer} from 'node:http'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {staticHandler} from '../orbit-lab/tools/serve.mjs'
import {courses} from '../tools/catalog.mjs'
const root='build-cache/layout'
await mkdir(root,{recursive:true})
const server=createServer(staticHandler('build-cache/pages/sideProject/sciGame')).listen(0,'127.0.0.1')
await once(server,'listening')
const browser=await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'})
const errors=[],warnings=[],all=[]
const missions=courses.flatMap(g=>g.missions)
const widths=process.env.WIDTHS?.split(',').map(Number)||[1210,390,320,844,768]
try{
 for(const width of widths){
  const height=width===320?640:width===844?390:width===390?844:900
  const p=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',hasTouch:width<900,isMobile:width<900,locale:'zh-TW'})
  p.setDefaultTimeout(6000)
  p.on('pageerror',e=>errors.push([p.url().split('#').at(-1),width,e.message.slice(0,160)]))
  await p.goto('http://127.0.0.1:'+server.address().port+'/#A01a')
  const child=p.frames().find(f=>f.parentFrame())
  await child.locator('.quest').first().waitFor()
  await child.evaluate(()=>document.fonts.ready)
  for(const [index,id] of missions.entries()){
   if(process.env.PICK&&!id.match(new RegExp(process.env.PICK)))continue
   const r=await child.evaluate(async id=>{
     if(window.frameElement.dataset.slot!==id){
       history.replaceState({},'','#'+id)
       window.dispatchEvent(new PopStateEvent('popstate'))
     }
     await new Promise(r=>requestAnimationFrame(r))
     const root=document.querySelector('#station')?.shadowRoot
     const box=root?.querySelector('.quest')
     if(!box||window.frameElement.dataset.slot!==id)return {broken:window.frameElement.dataset.slot}
     const rect=el=>el.getBoundingClientRect()
     const out=[],tiny=[],text=[]
     for(const el of root.querySelectorAll('button,select,label,summary,table,input,.deck,.stage,.quest,.mission-line,.ctrl-row,.toolbar')){
       const b=rect(el)
       if(!b.width)continue
       if(b.left<-.6||b.right>innerWidth+.6||el.clientWidth>0&&el.scrollWidth>el.clientWidth+3&&el.tagName!=='INPUT')
         out.push([el.nodeName,el.className,el.textContent.slice(0,30),Math.floor(b.left),Math.ceil(b.right),el.clientWidth,el.scrollWidth])
       if(el.matches('button:enabled,select,input[type=range]')&&Math.min(b.width,b.height)<23)tiny.push(el.textContent.slice(0,15))
     }
     const seen=new Set()
     for(const svg of root.querySelectorAll('svg.scene,.stage svg[viewBox]')){
       if(seen.has(svg))continue
       seen.add(svg)
       const b=rect(svg)
       if(!b.width)continue
       for(const t of svg.querySelectorAll('text')){
         const r=rect(t)
         if(!r.width)continue
         const edge=Math.max(b.left-r.left,r.right-b.right,b.top-r.top,r.bottom-b.bottom)
         if(edge>1.8)text.push([t.textContent.slice(0,20),Math.round(edge)])
       }
     }
     return {w:innerWidth,doc:document.documentElement.scrollWidth,h:document.documentElement.scrollHeight,out,tiny,text,
       stage:Math.round(rect(root.querySelector('.stage')).width),deck:Math.round(rect(root.querySelector('.deck')).height)}
   },id)
   all.push({width,id,...r})
   if(r.broken!==undefined || r.w<r.doc-1||r.out.length)errors.push([width,id,r.broken||r.out])
   if(r.text?.length||r.tiny?.length)warnings.push([width,id,r.text,r.tiny])
   const shot=process.env.SHOTS?new RegExp(process.env.SHOTS).test(id):(width>1000||width===390)&&(/^[C-FX]\dc$/.test(id)||['A02b','B11a','A01a','A15a','A10c','B18c','B14a'].includes(id))
   if(shot&&!r.broken)await p.screenshot({path:root+'/'+width+'-'+id+'.png'})
  }
  console.log(width,'checked',all.filter(r=>r.width===width).length,'cumulative issues',errors.length,'warnings',warnings.length)
  await p.close()
 }
 await writeFile(root+'/results.json',JSON.stringify({all,errors,warnings},null,1))
 console.log('Layout problems',JSON.stringify(errors.slice(0,7)).slice(0,650),'SVG and target sizes',JSON.stringify(warnings.slice(0,5)).slice(0,450))
 assert.equal(errors.length,0)
}finally{await browser.close();server.close()}
