import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { staticHandler } from '../tools/serve.mjs'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { mkdir } from 'node:fs/promises'

const dir=new URL('../../playtest/orbit-lab/',import.meta.url)
await mkdir(dir,{recursive:true})
const server=createServer(staticHandler()).listen(0,'127.0.0.1')
await once(server,'listening')
const url='http://127.0.0.1:'+server.address().port+'/'
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--enable-unsafe-swiftshader','--no-first-run']})
try{
for(const [width,height] of [[1440,900],[390,844],[844,390],[1024,768],[360,740],[1280,720]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<1000,deviceScaleFactor:1})
  const failures=[]
  page.on('pageerror',e=>{failures.push(e.message);console.log('ERROR',e.message)})
  page.on('console',msg=>{if(msg.type()==='error'){console.log('ERROR',msg.text());failures.push(msg.text())}})
  page.on('request',req=>{if(!req.url().startsWith(url))failures.push(req.url())})
  page.setDefaultTimeout(4000)
  const tick=()=>page.evaluate(()=>new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(()=>ok()))))
  const snap=async name=>{await tick();await page.screenshot({path:dir.pathname+width+'-'+name+'.png',fullPage:true})}
  const click=async sel=>{await page.locator(sel).click();await tick()}
  const read=sel=>page.locator(sel).textContent()
  await page.goto(url,{waitUntil:'networkidle'})
  await snap('phase')
  console.log(width,height,await page.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight,document.querySelector('#phaseName').textContent,document.querySelector('#world').width]))
  assert.deepEqual(failures,[])
  assert.equal(await read('#phaseName'),'虧凸月')
  assert.equal(await read('#fraction'),'85%')
  await click('[aria-label="滿月"]')
  assert.equal(await read('#phaseName'),'滿月')
  await click('[data-mode="eclipse"]')
  assert.equal(await read('#eventTitle'),'月全食')
  await click('[data-align="solar"]')
  assert.equal(await read('#eventTitle'),'日全食')
  await snap('solar')
  await click('[data-align="partial"]')
  assert.equal(await read('#eventTitle'),'日偏食')
  await click('[data-align="lunar"]')
  await snap('lunar')
  await click('[data-mode="phase"]')
  assert.equal(await read('#phaseName'),'滿月')
  const red=page.locator('[data-id="observer"]')
  await red.press('ArrowLeft')
  await tick()
  assert.equal(await read('#moonAlt'),'86°')
  const ea=await page.locator('[data-id="earth"]').boundingBox()
  const handle=await red.boundingBox()
  await page.mouse.move(handle.x+handle.width/2,handle.y+handle.height/2)
  await page.mouse.down()
  await page.mouse.move(ea.x,ea.y+ea.height/2,{steps:6})
  await page.mouse.up();await tick()
  assert.equal(await read('#phaseName'),'滿月')
  assert.ok(await page.locator('#below').isVisible())
  assert.equal(await read('#day'),'白天')
  await snap('turned')
  await click('#guide')
  assert.ok(await page.locator('dialog[open]').isVisible())
  await page.keyboard.press('Escape')
  await click('#reset')
  assert.equal(await read('#phaseName'),'虧凸月')
  assert.deepEqual(failures,[])
  await page.close()
}
}finally{await browser.close();server.close()}
