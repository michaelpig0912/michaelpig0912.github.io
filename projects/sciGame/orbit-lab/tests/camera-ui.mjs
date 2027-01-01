// End-to-end camera exercise. Only getUserMedia is substituted; decoding,
// video playback, tracking, rendering and the UI run as shipped.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdir } from 'node:fs/promises'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import { staticHandler } from '../tools/serve.mjs'

const out=new URL('../../playtest/orbit-lab/',import.meta.url)
await mkdir(out,{recursive:true})
// Pass the running deployment URL to test its headers, worker and WASM assets.
const deployment=process.argv[2]
const server=deployment?null:createServer(staticHandler()).listen(0,'127.0.0.1')
if(server)await once(server,'listening')
const url=deployment?new URL(deployment).href:'http://127.0.0.1:'+server.address().port+'/'
let browser,page
try {
  browser=await chromium.launch({channel:'chrome',headless:true,
    args:['--no-first-run','--disable-background-networking','--enable-unsafe-swiftshader']})
  page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1,locale:'zh-TW'})
  page.setDefaultTimeout(7000)
  const failures=[]
  page.on('pageerror',e=>failures.push(e.message))
  page.on('console',m=>{if(m.type()==='error')failures.push(m.text())})
  await page.context().route('**/*',route=>{
    if(route.request().url().startsWith(url))return route.continue()
    failures.push(route.request().url())
    return route.abort()
  })
  await page.addInitScript(()=>{
    // Never ask Chrome for a real stream, even when no camera is connected.
    const sim=window.mockCamera={deny:false,calls:0,tracks:[],
      available:isSecureContext && typeof navigator.mediaDevices?.getUserMedia==='function'
        && document.featurePolicy?.allowsFeature('camera')!==false}
    Object.defineProperty(navigator,'mediaDevices',{value:{
      async getUserMedia({video,audio}){
        sim.calls++
        if(audio!==false||video?.facingMode?.ideal!=='environment')throw Error('Unexpected capture request')
        if(sim.deny)throw new DOMException('Simulated refusal','NotAllowedError')
        const stream=sim.canvas.captureStream(30)
        sim.tracks.push(...stream.getTracks())
        sim.draw()
        return stream
      }
    }})
  })
  await page.goto(url,{waitUntil:'networkidle'})
  assert.equal(await page.evaluate(()=>window.mockCamera.available),true,'Camera must be available before mocking')
  await page.evaluate(async()=>{
    const sim=window.mockCamera
    const cards=await Promise.all(['sun','earth','moon'].map(async id=>{
      const img=new Image()
      img.src='cards/'+id+'.svg'
      await img.decode()
      return img
    }))
    const canvas=sim.canvas=document.createElement('canvas')
    const w=canvas.width=1280,h=canvas.height=800
    const ctx=canvas.getContext('2d')
    const wood=ctx.createLinearGradient(0,0,w,h)
    wood.addColorStop(0,'#8d6954')
    wood.addColorStop(.49,'#a77f60')
    wood.addColorStop(1,'#765442')
    ctx.fillStyle=wood;ctx.fillRect(0,0,w,h)
    for(let y=0;y<h;y+=1.3){
      ctx.strokeStyle='rgba(55,25,6,'+(.04+.035*Math.sin(y*1.7))+')'
      ctx.beginPath()
      for(let x=0;x<=w;x+=10)ctx.lineTo(x,y+4*Math.sin(x*.012+y*.07)+2*Math.cos(.032*x+y*.03))
      ctx.stroke()
    }
    const background=ctx.getImageData(0,0,w,h)
    const pose={count:1,rotation:28,moonX:954,moonY:185,covered:false}
    sim.draw=changes=>{
      Object.assign(pose,changes)
      ctx.putImageData(background,0,0)
      const card=(i,x,y,degrees)=>{
        if(i>=pose.count)return
        ctx.save()
        ctx.translate(x,y);ctx.rotate(degrees*Math.PI/180)
        ctx.shadowColor='#2415056e';ctx.shadowBlur=14;ctx.shadowOffsetY=8
        ctx.drawImage(cards[i],-105,-105,210,210)
        ctx.restore()
      }
      card(0,181,435,-6)
      card(1,704,435,pose.rotation)
      card(2,pose.moonX,pose.moonY,5)
      if(pose.covered){
        ctx.fillStyle='#bd8866'
        ctx.fillRect(656,363,96,150)
      }
    }
  })
  const click=selector=>page.locator(selector).click()
  const draw=pose=>page.evaluate(changes=>window.mockCamera.draw(changes),pose)
  const read=id=>page.locator('#'+id).textContent()
  const waitText=(id,value)=>page.waitForFunction(([id,value])=>document.getElementById(id).textContent===value,[id,value])
  const released=()=>page.evaluate(()=>window.mockCamera.tracks.every(t=>t.readyState==='ended') &&
    document.querySelector('#feed').srcObject===null && document.querySelector('#feed').hidden)
  await click('#camera')
  await page.waitForSelector('#track-sun.found')
  await waitText('day','等待卡片')
  assert.match(await read('notice'),/地球卡、月球卡/)
  await draw({count:3})
  await waitText('phaseName','虧凸月')
  await waitText('day','夜晚')
  assert.equal(await page.locator('#tracking .found').count(),3)
  assert.equal(await read('inputMode'),'相機追蹤')
  assert.ok(Math.abs(parseInt(await read('fraction'))-85)<=1)
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
  await page.screenshot({path:fileURLToPath(new URL('camera.png',out)),fullPage:true})

  await draw({moonX:1044,moonY:435,rotation:90})
  await waitText('phaseName','滿月')
  await waitText('moonAlt','90°')
  // Keep all three centres fixed. Only the direction of the Earth card changes.
  await click('#expand')
  await click('#peek')
  assert.ok(await page.locator('#observation').isHidden())
  await draw({rotation:-90})
  await waitText('moonAlt','-90°')
  await click('#peek')
  assert.ok(await page.locator('#below').isVisible())
  assert.equal(await read('phaseName'),'滿月')
  assert.equal(await read('fraction'),'100%')
  await draw({rotation:90})
  await waitText('moonAlt','90°')
  await click('#expand')
  await click('[data-mode="eclipse"]')
  await waitText('eventTitle','月全食')
  await draw({covered:true,rotation:-90})
  await waitText('notice','請露出地球卡')
  assert.equal(await read('day'),'暫停更新')
  assert.equal(await read('eventTitle'),'暫停判斷')
  assert.equal(await read('moonAlt'),'90°')
  assert.equal(await page.locator('#tracking .found').count(),2)
  await draw({covered:false})
  await waitText('day','白天')
  await waitText('moonAlt','-90°')
  assert.equal(await read('phaseName'),'滿月')
  assert.ok(await page.locator('#below').isVisible())
  assert.ok(await page.locator('#notice').isHidden())
  assert.match(await read('eventText'),/看不到月食/)
  await draw({moonX:440})
  await waitText('eventTitle','日全食')
  assert.equal(await read('phaseName'),'新月')
  await click('#camera')
  await waitText('inputMode','模擬操作')
  assert.ok(await released())
  assert.ok(await page.locator('#cameraDock').isHidden())

  await page.evaluate(()=>window.mockCamera.deny=true)
  await click('#camera')
  await page.waitForSelector('#warning[open]')
  assert.match(await read('fault'),/未取得相機權限/)
  assert.equal(await page.evaluate(()=>window.mockCamera.calls),2)
  assert.ok(await released())
  await click('#back')
  await click('[data-mode="phase"]')
  await click('[aria-label="滿月"]')
  await waitText('phaseName','滿月')
  assert.equal(await read('inputMode'),'模擬操作')
  assert.deepEqual(failures,[])
  console.log('Camera UI passed · simulated camera, partial & full detection, rotation, eclipses, occlusion, stop, denial and return to demo')
} catch(error) {
  if(page)console.error(await page.locator('body').innerText().catch(()=>''))
  throw error
} finally {
  await browser?.close()
  server?.close()
}
