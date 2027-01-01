// Cross-edition routing through the production lobby (both iframe transports).
import {strict as assert} from 'node:assert'
import {createServer} from 'node:http'
import {once} from 'node:events'
import {mkdir} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import {staticHandler} from '../orbit-lab/tools/serve.mjs'
import {chromium,webkit} from '../science/node_modules/playwright/index.mjs'
import sharp from 'sharp'
import jsQR from '../science/node_modules/jsqr/dist/jsQR.js'
const target='build-cache/portal-classroom'
await mkdir(target,{recursive:true})
const host=createServer(staticHandler('build-cache/pages')).listen(0,'127.0.0.1')
await once(host,'listening')
const live=process.argv.includes('--live')
const online='https://michaelpig0912.github.io/sideProject/sciGame/'
const root=live?online:'http://127.0.0.1:'+host.address().port+'/sideProject/sciGame/'
const entry=pathToFileURL('index.html').href
const builds=live?[root]:[root,entry]
const types=process.argv.includes('--both')?[chromium,webkit]:[chromium]
try{
 for(const type of types){
 const b=await type.launch()
 try{
 for(const base of builds){
 for(const width of (process.argv.includes('--quick')?[390]:[390,1280])){
  const portable=base===entry, big=width>600
  const p=await b.newPage({viewport:{width,height:big?800:844},isMobile:!big,hasTouch:!big,locale:'zh-TW',reducedMotion:'reduce'})
  p.setDefaultTimeout(live?30000:9000)
  const errors=[],requests=[]
  const kind=(live?'live':portable?'file':'pages')+'-'+type.name()+'-'+width
  const shot=name=>p.screenshot({path:target+'/'+kind+'-'+name+'.png',scale:'css'})
  p.on('pageerror',e=>errors.push(e.message.slice(0,220)))
  p.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url())})
  p.on('request',r=>{if(/^https?:/.test(r.url())&&(portable||!r.url().startsWith(root)))requests.push(r.url().slice(0,160))})
  if(portable){
    // Emulated WebKit offline mode also blocks file: navigation. Abort all
    // network URLs, assert that none were attempted, and allow local files.
    if(type===webkit)await p.route(/^https?:/,r=>r.abort())
    else await p.context().setOffline(true)
  }
  const f=p.frameLocator('#screen iframe')
  const btn=(name,role='button')=>f.getByRole(role,{name,exact:true}).first()
  const on=(sel)=>f.locator(sel).first().waitFor()
  const navigate=async slot=>{await p.goto(base+'#'+slot,{waitUntil:'domcontentloaded'});await sync(slot)}
  const sync=async slot=>{
    await p.waitForFunction(slot=>location.hash==='#'+slot&&document.querySelector('#screen iframe')?.dataset.slot===slot,slot)
  }
  const fit=async()=>{
     const dims=await f.locator('body').evaluate(el=>[el.ownerDocument.documentElement.scrollWidth,el.ownerDocument.defaultView.innerWidth])
     assert(dims[0]<=dims[1]+1,JSON.stringify(dims))
     const bounds=await p.evaluate(()=>[document.documentElement.scrollWidth,innerWidth])
     assert(bounds[0]<=bounds[1]+1,JSON.stringify(bounds))
  }
  try{
   await p.goto(base)
   await p.locator('#school').waitFor()
   if(!portable){
     await p.locator('#school').click()
     await p.waitForURL(url=>url.href===root+'science/')
     await p.locator('.cards article').first().waitFor()
     await p.getByRole('link',{name:'放學遊戲社'}).click()
     await p.locator('#school').waitFor()
   }
   await navigate('science/code')
   await on('.code-input')
   await f.locator('.code-input').fill('C02a-02')
   await btn('出發').click()
   await sync('C02a')
   await on('.quest')
   assert.equal(await p.locator('#edition').isVisible(),false) // C02 exists only in the classroom collection
   await shot('play');await fit()
   await btn('投影模式').click()
   await f.locator('.room-code').filter({hasText:'C02a-02'}).waitFor()
   await btn('分享任務').click()
   const qr=f.locator('dialog img')
   await qr.waitFor()
   const {data,info}=await sharp(Buffer.from((await qr.getAttribute('src')).split(',')[1],'base64')).ensureAlpha().raw().toBuffer({resolveWithObject:true})
   const src=jsQR(new Uint8ClampedArray(data),info.width,info.height)?.data
   assert(src?.startsWith((portable?online:root)+'science/#/play/C02a?scene=2'),src)
   assert.equal(await f.locator('.share-code').innerText(),'C02a-02')
   await shot('qr')
   await p.keyboard.press('Escape')
   await btn('退出投影').click()
   if(big)await f.locator('.mission-tabs button').nth(1).click()
   else{
     await f.locator('.mission-picker').click()
     await f.locator('dialog button.entry-task').nth(1).click()
   }
   await sync('C02b')
   await btn('自由探索').click();await sync('C02b/free')
   await p.reload();await on('.quest')
   assert.equal(await btn('自由探索').getAttribute('aria-pressed'),'true')
   await btn('遊戲大廳').click()
   await sync('science')
   await on('.cards article')
   assert.equal(await p.locator('#edition').isVisible(),false)
   await shot('hub');await fit()
   await navigate('science/missions')
   await on('.mission-group article')
   assert.equal(await f.locator('.mission-group article').count(),269)
   await navigate('science/A02d/free');await on('.quest')
   await p.locator('#edition').click()
   await sync('A02d/free')
   await on('.quest')
   assert.equal(await f.locator('body').getAttribute('data-scene'),'A02')
   await p.locator('#edition').click()
   await sync('science/A02d/free');await on('.quest')
   assert.equal(await btn('自由探索').getAttribute('aria-pressed'),'true')
   await navigate('C1')
   await on('body[data-scene="C1"] .quest')
   await p.locator('#edition').click()
   await sync('C01a')
   await on('body[data-scene="C01"] .quest')
   assert.equal(await p.locator('#edition').innerText(),'快玩版')
   await p.locator('#edition').click()
   await on('body[data-scene="C1"] .quest')
   await p.locator('#home').click();await p.locator('#school').waitFor()
   assert.deepEqual(requests,[])
   assert.deepEqual(errors,[])
   console.log('✓',kind,'任務碼、投影、QR 原文、探索、回大廳、269 筆課堂索引、雙版本切換、回首頁')
  }catch(e){
    console.error('at',p.url(),kind,await p.locator('#screen iframe').first().getAttribute('data-slot',{timeout:500}).catch(()=>null),errors,requests)
    await shot('failed').catch(()=>{})
    throw e
  }finally{await p.close()}
 }
 }
 }finally{await b.close()}
 }
}finally{host.close()}
