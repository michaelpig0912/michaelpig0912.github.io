// node tests/camera-layout.mjs [https://deployed.example/]
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { mkdir } from 'node:fs/promises'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
import { staticHandler } from '../tools/serve.mjs'

const out = new URL('../../playtest/orbit-lab/', import.meta.url)
await mkdir(out, {recursive:true})
const server = process.argv[2] ? null : createServer(staticHandler()).listen(0, '127.0.0.1')
if (server) await once(server, 'listening')
const url = process.argv[2] || 'http://127.0.0.1:' + server.address().port + '/'

// Supply a portrait or landscape 4:3 tabletop. The real QR worker decodes it.
function setupCamera(portrait) {
  const mock = window.mockCamera = {calls:0}
  Object.defineProperty(navigator, 'mediaDevices', {value:{
    async getUserMedia() {
      mock.calls++
      const canvas = document.createElement('canvas')
      canvas.width = portrait ? 720 : 960
      canvas.height = portrait ? 960 : 720
      const ctx = canvas.getContext('2d')
      const cards = await Promise.all(['sun','earth','moon'].map(async id => {
        const image = new Image()
        image.src = 'cards/' + id + '.svg'
        await image.decode()
        return image
      }))
      mock.stream = canvas.captureStream(30)
      const wood = ctx.createLinearGradient(0, 0, canvas.width, canvas.height)
      wood.addColorStop(0, '#8d6954')
      wood.addColorStop(.5, '#b58868')
      wood.addColorStop(1, '#765442')
      ctx.fillStyle = wood
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      const poses = portrait ? [[222,195,-5],[222,600,128],[481,749,5]]
                             : [[155,420,-5],[535,420,34],[785,190,5]]
      poses.forEach(([x,y,angle],i) => {
        ctx.save()
        ctx.translate(x, y)
        ctx.rotate(angle * Math.PI / 180)
        ctx.shadowColor = '#27180d88'
        ctx.shadowBlur = 14
        ctx.drawImage(cards[i], -90, -90, 180, 180)
        ctx.restore()
      })
      return mock.stream
    }
  }})
}

async function check(browser, width, height) {
  const page = await browser.newPage({viewport:{width,height}, hasTouch:width<1200, locale:'zh-TW'})
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.setDefaultTimeout(8000)
  await page.addInitScript(setupCamera, height > width)
  await page.goto(url, {waitUntil:'networkidle'})
  const toggle = page.locator('#expand')
  const measure = async (large, name) => {
    await page.waitForSelector('#expand[aria-pressed="' + large + '"]')
    await page.waitForFunction(() => document.querySelectorAll('#tracking .found').length === 3)
    const result = await page.evaluate(async () => {
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      const video = document.querySelector('#feed')
      const {x,y,width:w,height:h} = document.querySelector('#stage').getBoundingClientRect()
      const outside = [...document.querySelectorAll('header, nav, .switches button, #camera, #tracking, .window, #eventBox, #stage, .lunar, #fraction, .local h2')].filter(el => {
        const r=el.getBoundingClientRect()
        return r.width && (r.left < -1 || r.right > innerWidth + 1 || r.top < -1 || r.bottom > innerHeight + 1)
      }).map(el=>el.id || el.className || el.tagName)
      const regions=['#tracking','.switches','#camera']
      if(!document.body.classList.contains('expanded'))regions.push('aside','#stage')
      for(const [i,selector] of regions.entries()){
        const a=document.querySelector(selector).getBoundingClientRect()
        for(const other of regions.slice(i+1)){
          const b=document.querySelector(other).getBoundingClientRect()
          if(a.left<b.right-1 && b.left<a.right-1 && a.top<b.bottom-1 && b.top<a.bottom-1)outside.push(selector+' overlaps '+other)
        }
      }
      return {
        outside,
        w, h, inside:x>=-1 && y>=-1 && x+w<=innerWidth+1 && y+h<=innerHeight+1,
        scale:Math.min(video.clientWidth/video.videoWidth, video.clientHeight/video.videoHeight),
        continuous:mockCamera.calls===1 && mockCamera.stream.active && video.srcObject===mockCamera.stream
      }
    })
    if (name) await page.screenshot({path:fileURLToPath(new URL('cam-'+width+'-'+name+'.png', out)), fullPage:true})
    assert.ok(result.continuous, 'Camera stream changed during resize')
    assert.deepEqual(result.outside, [], 'Off-screen controls at '+width+'×'+height+' — '+result.outside)
    assert.ok(result.inside, 'Camera stage outside viewport')
    return result
  }
  await page.locator('#camera').click()
  const normal = await measure(false, 'normal')
  await toggle.click()
  const large = await measure(true, 'large')
  console.log(width+'x'+height, normal.w+'×'+normal.h, '→', large.w+'×'+large.h,
    'video scale ×'+(large.scale/normal.scale).toFixed(2))
  assert.ok(large.w*large.h > normal.w*normal.h && large.scale >= normal.scale)
  const peek = page.locator('#peek')
  await peek.click()
  assert.ok(await page.locator('#observation').isHidden())
  assert.deepEqual(await measure(true),large)
  await peek.click()
  assert.ok(await page.locator('#sky').isVisible())
  await toggle.click()
  assert.deepEqual(await measure(false), normal)
  await toggle.click()
  await measure(true)
  await page.keyboard.press('Escape')
  assert.deepEqual(await measure(false), normal)
  await page.locator('[data-mode="eclipse"]').click()
  await measure(false)
  await toggle.click()
  await measure(true)
  await peek.click()
  await page.locator('#camera').click()
  assert.equal(await page.evaluate(() => mockCamera.stream.active), false)
  assert.ok(await page.locator('#observation').isVisible())
  assert.ok(await toggle.isHidden())
  assert.ok(await page.locator('#eclipseDock').isVisible())
  assert.deepEqual(errors, [])
  await page.close()
}

let browser
try {
  browser = await chromium.launch({channel:'chrome', headless:true, args:['--enable-unsafe-swiftshader','--no-first-run']})
  for (const [w,h] of [[1280,720],[320,568],[568,320],[390,844],[360,740],[844,390],[768,1024],[1024,768],[1440,900],[375,667],[667,375],[820,1180]]) {
    await check(browser, w, h)
  }
} finally {
  await browser?.close()
  server?.close()
}
