// Lifecycle regression suite. Inject deterministic results only at the game/score boundary.
// Per-stage gameplay uses the separate journey controls test.
import {strict as assert} from 'node:assert'
import {chromium} from '../science/node_modules/playwright/index.mjs'
import {createServer} from 'node:http'
import {once} from 'node:events'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {mkdir,writeFile} from 'node:fs/promises'
import {staticHandler} from '../orbit-lab/tools/serve.mjs'
const out='build-cache/journey-test'
await mkdir(out,{recursive:true})
const server=createServer(staticHandler('build-cache/pages/sideProject/sciGame')).listen(0,'127.0.0.1')
await once(server,'listening')
const portable=process.argv.includes('--file')
const base=portable?pathToFileURL(resolve('index.html')).href:'http://127.0.0.1:'+server.address().port+'/'
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader']})
const page=await browser.newPage({viewport:{width:1210,height:850},locale:'zh-TW',reducedMotion:'reduce'})
page.setDefaultTimeout(7000)
const errors=[],results=[]
page.on('pageerror',e=>{errors.push(e.message+' '+e.stack?.slice(0,350));console.log(errors.at(-1))})
page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,300))})
const frame=()=>page.frames().find(f=>f.parentFrame())
const open=async (name,selector='#rounds')=>{
 await page.goto(base+'#'+name,{waitUntil:'domcontentloaded'})
 await page.waitForSelector('#screen iframe')
 await page.frameLocator('#screen iframe').locator(selector).first().waitFor()
 return frame()
}
const entry=async(f,sel='#modal .on')=>{await f.locator(sel).first().click();await f.locator('#modal.show').waitFor({state:'hidden'})}
const click=(f,txt)=>f.getByRole('button',{name:txt,exact:true}).first().click()
const read=(g)=>page.evaluate(g=>JSON.parse(localStorage.getItem(g+'-journey-v2')||'null'),g)
const score=async(f,n=.6,warm=false)=>f.evaluate(({n,warm})=>{
 const done=()=>warm?warmDone(n,'固定測試'):finish(n,[['測試',n]],'固定測試')
 done()
 // A stray second callback must be ignored even when it reports a higher score.
 if(warm)warmDone(1,'__DUPLICATE_EVENT__') 
 else finish(1,[['測試',1]],'__DUPLICATE_EVENT__')
},{n,warm})
try{
 if(portable)await page.context().setOffline(true)
 await page.goto(base)
 // Old bests, timeline, etc. alone must not suggest a campaign.
 await page.evaluate(()=>localStorage.setItem('fab-progress-v1',JSON.stringify({v:1,best:[.86],seen:[],met:[]})))
 for(const [game,count] of [['fab',8],['compute',7]]){
  const f=await open(game)
  assert.equal(await f.locator('#continue').count(),0)
  await f.locator('#rounds').click()
  assert.equal(await f.locator('[data-round]').count(),count*2)
  if(game==='fab')assert.match(await f.locator('[data-round="main-1"]').innerText(),/86 分/)
  await page.screenshot({path:out+'/'+game+'-menu.png'})
  for(let i=count;i>0;i--)for(const warm of [false,true]){
    const key=(warm?'warm-':'main-')+i
    await f.locator('[data-round="'+key+'"]').click()
    assert.equal(new URL(page.url()).hash,'#'+game+'/'+key)
    assert.equal(await f.locator('body').getAttribute('data-level'),key)
    if(!warm&&i===count&&game==='fab')assert.match(await f.locator('#side').innerText(),/練習材料是2 顆小晶片/)
    await entry(f)
    const report=await f.evaluate(()=>({stage:G.i,warm:G.inWarm,drawn:!!G.cur&&!!document.querySelector('#view canvas'),heading:document.querySelector('#side h2')?.textContent}))
    assert.equal(report.stage,i-1);assert.equal(report.warm,warm);assert(report.drawn)
    const after=await f.evaluate(()=>({width:document.documentElement.scrollWidth,view:innerWidth,side:document.querySelector('#side').scrollWidth,sideWidth:document.querySelector('#side').clientWidth}))
    assert(after.width<=after.view+1,JSON.stringify([key,after]))
    results.push({game,key,...report,...after})
    await score(f,.64,warm)
    assert.equal(await f.locator('body').getAttribute('data-state'),'complete')
    const summary=await f.locator('#card').textContent()
    assert(!summary.includes('__DUPLICATE_EVENT__'))
    const buttons=await f.locator('#card button').allTextContents()
    assert(!buttons.some(x=>/送往下一站|看最終結果|前往下一章/.test(x)),buttons.join(', '))
    await click(f,'重玩本關')
    assert.equal(await f.locator('body').getAttribute('data-level'),key)
    await entry(f);await score(f,.52,warm)
    await click(f,'回到選關')
    assert.match(await f.locator('[data-round="'+key+'"]').innerText(),/最近玩過/)
    assert.equal(await read(game),null)
    const r=await f.evaluate(({game,key})=>JSON.parse(localStorage.getItem(game+'-practice-v1')).records[key],{game,key})
    assert.deepEqual(r,{score:.52,best:.64,plays:2},key)
  }
  console.log(game+' 單關入口、重試、回選單、去除重複結算',count*2)
  await click(f,'旅程首頁')
  await f.locator('#start').click()
  // Test scores are supplied at the boundary to isolate branching and checkpoint behavior.
  for(let n=0;n<(game==='fab'?7:3);n++){
    await f.locator('#card button').filter({hasText:'跳過'}).click()
    await entry(f)
    if(game==='fab'&&n===6)await f.evaluate(()=>{
      G.final={D0:.328,opt:{id:'mono',n:'單一大晶片',A:8,k:1},goodN:5,total:46,prod:5,Y:5/46}
    })
    await score(f)
    const snapshot=await read(game)
    assert.equal(snapshot?.next,n+1,JSON.stringify(snapshot))
    assert.deepEqual(snapshot.scores,Array(n+1).fill(.6))
    if(n+1<(game==='fab'?7:3))await f.locator('#card [data-i].on').click()
  }
 }
 const before=await read('fab'),other=await read('compute')
 assert.equal(before.final.D0,.328)
 const probe=await open('fab/main-7','#modal.show')
 assert.match(await probe.locator('#side').innerText(),/70 分/)
 await entry(probe)
 await probe.evaluate(()=>{G.final={D0:.256,opt:{id:'c4',n:'4 顆小晶片',A:2,k:4},goodN:72,total:300,prod:17.46,Y:72/300}})
 await score(probe,.98)
 assert.deepEqual(await read('fab'),before)
 await page.goto(base+'#cross')
 await page.reload()
 const restore=await open('fab')
 await restore.locator('#continue').click()
 assert.equal(await restore.locator('body').getAttribute('data-level'),'warm-8')
 await restore.locator('#card button').filter({hasText:'跳過'}).click()
 assert.match(await restore.locator('#side').innerText(),/單一大晶片/)
 await entry(restore)
 const incoming=await restore.evaluate(()=>G.final)
 assert.deepEqual(incoming,before.final)
 await restore.evaluate(()=>{G.pkg={ok:true,pkg:'si',first:1600}})
 await score(restore,.8)
 await restore.locator('#card [data-i].on').click()
 assert.match(await restore.locator('#card').innerText(),/5 顆通過測試/)
 assert.deepEqual(await read('compute'),other)
 const next=await open('compute')
 await next.locator('#continue').click()
 assert.equal(await next.locator('body').getAttribute('data-level'),'warm-4')
 await next.locator('#card button').filter({hasText:'跳過'}).click()
 await entry(next)
 await next.evaluate(()=>{const write=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='compute-journey-v2')throw Error('容量不足');return write.call(this,k,v)}})
 await score(next)
 assert.match(await next.locator('#card').innerText(),/未能完整保存/)
 assert.deepEqual(await read('compute'),other)
 const guarded=await open('fab/main-6','#modal.show')
 await entry(guarded)
 await guarded.evaluate(()=>{laterRound(()=>finish(1,[],'過期測試'),250);Journey.practice(2,true)})
 await entry(guarded)
 await page.waitForTimeout(460)
 assert.equal(await guarded.locator('#modal.show').count(),0)
 assert.equal(await guarded.locator('body').getAttribute('data-level'),'warm-3')
 assert.deepEqual(errors,[])
 console.log('通過舊紀錄、互相隔離、切法與良率、繼續旅程、儲存失敗以及舊回呼取消測試')
}finally{
 await writeFile(out+'/record.json',JSON.stringify({results,errors},null,2))
 await page.screenshot({path:out+'/final.png'}).catch(()=>{})
 await browser.close()
 server.close()
}
