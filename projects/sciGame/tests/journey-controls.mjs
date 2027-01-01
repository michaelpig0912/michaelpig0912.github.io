// End-to-end puzzle play. Only time and the RNG are controlled. The solution
// scripts use DOM controls and pointer / key events, never a score function.
import {strict as assert} from 'node:assert'
import {chromium} from '../science/node_modules/playwright/index.mjs'
import {createServer} from 'node:http'
import {once} from 'node:events'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {mkdir,writeFile} from 'node:fs/promises'
import {staticHandler} from '../orbit-lab/tools/serve.mjs'
const portable=process.argv.includes('--file'), mobile=process.argv.includes('--phone')
const software=process.argv.includes('--canvas')
const live=process.argv.includes('--live')&&!portable
const baseDir=(portable?'file':live?'live':'web')+(software?'-canvas':'')
const out='build-cache/journey-play/'+baseDir+(mobile?'-phone':'')
const filter=new RegExp(process.argv.find(a=>a.startsWith('--filter='))?.slice(9)||'.')
await mkdir(out,{recursive:true})
const server=createServer(staticHandler('build-cache/pages/sideProject/sciGame')).listen(0,'127.0.0.1')
await once(server,'listening')
const base=portable?pathToFileURL(resolve('index.html')).href:live?'https://michaelpig0912.github.io/sideProject/sciGame/':'http://127.0.0.1:'+server.address().port+'/'
const browser=await chromium.launch({args:software?['--disable-webgl']:['--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1210,height:850},isMobile:mobile,
 hasTouch:mobile,deviceScaleFactor:mobile?2:1,locale:'zh-TW',reducedMotion:'reduce'})
page.setDefaultTimeout(live?45000:12500)
const errors=[],results=[]
page.on('pageerror',e=>{errors.push(e.message+' '+e.stack?.slice(0,320));console.log(errors.at(-1))})
page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,300))})
const seed=+(process.argv.find(a=>a.startsWith('--seed='))?.slice(7)||5743)
await page.addInitScript(seed=>{
 if(top===window)return
 let now=0,id=0
 const queue=new Map(),nativeFrame=window.requestAnimationFrame.bind(window)
 // Step the event loop in exact intervals. Physics runs every step. Only
 // expensive 3D presentation is coalesced into the requested checkpoints.
 window.setTimeout=(fn,ms,...rest)=>{
   const k=++id
   queue.set(k,{at:now+(ms||0)/1000,fn:()=>fn(...rest)})
   return k
 }
 window.clearTimeout=k=>queue.delete(k)
 window.requestAnimationFrame=fn=>fn.name==='loop'?0:nativeFrame(fn)
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 Math.random=random
 window.simulateStep=dt=>{
   now+=dt
   for(const [k,event] of queue){
     if(event.at<=now){queue.delete(k);event.fn()}
   }
   if(G.cur?.update&&!(STORY.on||document.querySelector('#modal').classList.contains('show')))G.cur.update(dt,now)
   applyOrb(dt)
 }
 window.present=()=>{applyOrb(0);updLabels();R.render(scene,cam)}
},seed)
try{
 if(portable)await page.context().setOffline(true)
 for(const [game,prefixes,count] of [['fab','ws',8],['compute','vc',7]]){
  const list=Array.from(prefixes).flatMap(prefix=>Array.from({length:count},(_,i)=>prefix+(i+1))).filter(code=>filter.test(code))
  if(!list.length)continue
  await page.goto(base+'#'+game+'/stages',{waitUntil:'domcontentloaded'})
  await page.frameLocator('#screen iframe').locator('[data-round]').first().waitFor()
  const f=page.frames().find(f=>f.parentFrame())
  const mode=await f.evaluate(()=>R.domElement.dataset.renderer)
  assert.equal(mode,software?'canvas':'webgl',game+' required renderer')
  await f.addScriptTag({path:'tests/journey-players.js'})
  const shot=async name=>{
    await f.evaluate(()=>{present();present()})
    if(software&&/^[wsvc][1-8]$/.test(name)){
      const report=await f.evaluate(()=>{
        const c=R.domElement, ctx=c.getContext('2d')
        const data=new Uint32Array(ctx.getImageData(0,0,c.width,c.height).data.buffer)
        const counts=new Map()
        for(let i=0;i<data.length;i+=11)counts.set(data[i],(counts.get(data[i])||0)+1)
        const first=Math.max(...counts.values())
        return {colors:counts.size,foreground:1-first/(data.length/11)}
      })
      assert(report.colors>3&&report.foreground>.001,name+' '+JSON.stringify(report))
    }
    await page.screenshot({path:out+'/'+name+'.png',scale:'css'})
  }
  await shot(game+'-menu')
  for(const code of list){
    const key=('wv'.includes(code[0])?'warm-':'main-')+code.slice(1)
    try{
      await f.locator('[data-round="'+key+'"]').click()
      await f.locator('#modal.show [data-i].on').click()
      await f.waitForFunction(()=>document.body.dataset.state==='playing')
      const dims=await f.evaluate(()=>{
        const d=document.querySelector('#side')
        return {viewport:innerWidth,scroll:document.documentElement.scrollWidth,side:d.clientWidth,content:d.scrollWidth,
          message:d.querySelector('h2')?.textContent}
      })
      await f.evaluate(()=>{for(let n=0;n<5;n++)simulateStep(.05)})
      await shot(code)
      if(code==='w5'){
        const extent=await f.evaluate(()=>{
          const values=[]
          for(const x of [-2,36])for(const y of [-.2,.7])for(const z of [-7,7]){
            const pt=new THREE.Vector3(x,y,z).project(cam)
            values.push(Math.abs(pt.x),Math.abs(pt.y))
          }
          return Math.max(...values)
        })
        assert(extent<.972,code+' start view clipped: '+extent)
      }
      dims.labels=await f.evaluate(()=>{
       const valid=[...document.querySelectorAll('#hint,#ana.show,#labels span')].filter(e=>e.offsetWidth&&e.textContent&&getComputedStyle(e).visibility!=='hidden')
       const conflicts=[]
       for(let i=0;i<valid.length;i++){
         const a=valid[i].getBoundingClientRect()
         for(let j=0;j<i;j++){
           const b=valid[j].getBoundingClientRect()
           if(a.right>b.left+1&&a.left<b.right-1&&a.top<b.bottom-1&&a.bottom>b.top+1)
             conflicts.push([valid[i].textContent.slice(0,20),valid[j].textContent.slice(0,20)])
         }
       }
       return {count:valid.length,conflicts,touch:matchMedia('(pointer:coarse)').matches}
      })
      assert.deepEqual(dims.labels.conflicts,[],code)
      assert.equal(dims.labels.touch,mobile)
      // A real captured pointer anchors moves inside the 3D projection.
      if(['w3','w6'].includes(code)){
        const r=await f.locator('#view canvas').boundingBox()
        await page.mouse.move(r.x+.5*r.width,r.y+.5*r.height)
        await page.mouse.down()
      }
      const simulated=await f.evaluate(code=>solveRound(code),code)
      if(['w3','w6'].includes(code))await page.mouse.up()
      await shot(code+'-end')
      const data=await f.evaluate(({game,key})=>({
       record:JSON.parse(localStorage.getItem(game+'-practice-v1')||'null')?.records?.[key],
       state:document.body.dataset.state,title:document.querySelector('#card h3')?.textContent,
       side:document.querySelector('#side').innerText.slice(0,370)
      }),{game,key})
      assert.equal(data.state,'complete',JSON.stringify(data))
      assert(data.record?.score>=0&&data.record?.score<=1&&data.record.plays===1,JSON.stringify(data.record))
      assert(dims.scroll<=dims.viewport+1&&dims.content<=dims.side+1,JSON.stringify(dims))
      results.push({game,code,key,...dims,simulated,...data})
      console.log(code,dims.message,Math.round(data.record.score*100),simulated)
      await f.getByRole('button',{name:'回到選關',exact:true}).click()
    }catch(e){
      console.error('Stopped at',code)
      console.error(await f.evaluate(()=>[document.querySelector('#side')?.innerText.slice(0,580),document.querySelector('#modal.show')?.innerText.slice(0,180)]).catch(()=>null))
      await shot(code+'-failure').catch(()=>{})
      throw e
    }
  }
 }
 assert.equal(results.length>0,true)
 assert.deepEqual(errors,[])
 console.log('Verified',results.length,'interactive stages')
}finally{
 await writeFile(out+'/record.json',JSON.stringify({results,errors},null,2))
 await browser.close()
 server.close()
}
