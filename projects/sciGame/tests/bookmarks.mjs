// Each bookmark is entered in a clean session on the local Pages build.
// Traffic stays on localhost. A URL must open the requested mission, not just any title.
import {chromium} from 'playwright-core'
import {once} from 'node:events'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {rows as courses} from '../tools/catalog.mjs'
import {staticHandler} from '../orbit-lab/tools/serve.mjs'
import {byTerm} from './terms.mjs'
const root='https://michaelpig0912.github.io/sideProject/sciGame/'
const pageRoot=process.env.SCI_PAGES_ROOT||'build-cache/pages/sideProject/sciGame'
const guide=await readFile('docs/課程遊戲索引.md','utf8')
const addresses=new Set([...guide.matchAll(/\]\((https:\/\/[^)]+)\)/g)].map(m=>m[1]))
const has=key=>assert(addresses.has(root+'#'+key),'missing '+key)
const missions=courses.flatMap(g=>[...g.missions,...(g.id!==g.island?g.long:[])].map(id=>[id,id.slice(0,-1)]))
assert.equal(missions.length,350)
const allGames=Object.values(byTerm).flat()
allGames.forEach(has)
missions.forEach(([slot])=>has(slot))
const filtered=[...addresses].map(u=>new URL(u).hash.slice(1)).filter(k=>k.startsWith('grade')||k==='cross')
const practices=['wire/bell','wire/safe','wire/lamp','malt/classic','malt/gourd']
practices.forEach(has)
const journeys=['fab','compute'].flatMap(id=>[id+'/stages',...Array.from({length:id==='fab'?8:7},(_,i)=>[id+'/warm-'+(i+1),id+'/main-'+(i+1)]).flat()])
journeys.forEach(has)
assert.equal(filtered.length,43)
const server=createServer(staticHandler(pageRoot)).listen(0,'127.0.0.1')
await once(server,'listening')
const browser=await chromium.launch({...(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'}),args:['--enable-unsafe-swiftshader']})
const errors=[]
try{
 const p=await browser.newPage({viewport:{width:390,height:844},locale:'zh-TW',isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 p.on('pageerror',e=>errors.push(e.message.slice(0,140)))
 p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
 const url='http://127.0.0.1:'+server.address().port+'/'
 await p.goto(url)
 let seq=0
 for(const slot of journeys){
   await p.goto(url+'?round='+(seq++)+'#'+slot,{waitUntil:'domcontentloaded'})
   const f=p.frameLocator('#screen iframe')
   const [game,key]=slot.split('/')
   await f.locator('#modal.show').waitFor({timeout:9000})
   if(key==='stages')assert.equal(await f.locator('[data-round]').count(),game==='fab'?16:14)
   else assert.equal(await f.locator('body').getAttribute('data-level'),key)
   assert.equal(await p.locator('#screen iframe').getAttribute('data-slot'),slot)
   assert.equal(new URL(p.url()).hash,'#'+slot)
 }
 console.log('✓ 兩組 3D 選單和 30 個單關練習')
 for(const group of filtered){
   const [grade,code]=group.split('-')
   await p.goto(url+'#'+group)
   await p.waitForFunction(([grade,code])=>{
    const el=document.getElementById('games')
    return el.dataset.list===grade&&el.childElementCount>0&&(!code||document.getElementById('unit').value===code)
   },[grade,code],{timeout:3500})
   const ids=await p.locator('#games article').evaluateAll(els=>els.map(el=>el.dataset.id))
   if(code)for(const id of ids){
      const group=courses.find(g=>g.id===id)?.group||{malt:'C1',wire:'E3',orbit:'E6'}[id]
      assert(group.startsWith(code),id+' '+code)
   }
 }
 console.log('✓ '+filtered.length+' 個學期、單元與跨領域入口')
 const slots=[...practices.map(slot=>[slot,slot.split('/')[0]]),...missions,...missions.map(([s,g])=>[s+'/free',g])]
 let count=0
 for(const [slot,id] of slots){
   // A new top-level navigation also tests direct loading with no lobby history state.
   await p.goto(url+'?direct='+count+'#'+slot,{waitUntil:'domcontentloaded'})
   const f=p.frameLocator('#screen iframe')
   await f.locator(id==='malt'?'#hold':id==='wire'?'#circuit-1':'.quest').first().waitFor({timeout:10000}).catch(async e=>{console.error('直達失敗',slot,errors.slice(-3),await p.locator('#screen').innerText());throw e})
   assert.equal(await f.locator('body').getAttribute('data-scene'),id,slot)
   assert.equal(await p.locator('#screen iframe').getAttribute('data-slot'),slot)
   assert.equal(new URL(p.url()).hash,'#'+slot)
   assert.equal(await p.locator('#home span').innerText(),'回首頁')
   if(slot.endsWith('/free')){
    if(/^[CDEFX]\d\d$/.test(id))assert.equal(await f.getByRole('button',{name:'自由探索',exact:true}).getAttribute('aria-pressed'),'true',slot)
    else assert(await f.getByRole('button',{name:'挑戰',exact:true}).count()>0,slot)
   }
   if(++count%50===0)console.log('已開啟',count)
 }
 assert.deepEqual(errors,[])
 console.log('✓ '+practices.length+' 個單關練習、'+missions.length+' 個挑戰與 '+missions.length+' 個探索直達連結')
}finally{await browser.close();server.close()}
