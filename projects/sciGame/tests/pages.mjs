// Usage: node tests/pages.mjs [Hexo public directory | deployed project URL]
import {chromium} from 'playwright-core'
import {once} from 'node:events'
import {createServer} from 'node:http'
import {mkdir,readFile} from 'node:fs/promises'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {staticHandler} from '../orbit-lab/tools/serve.mjs'

const path='/sideProject/sciGame/'
const target=process.argv[2],remote=target?.startsWith('https://')
const checkBlog=Boolean(target)
const local=target||'build-cache/pages'
const out='playtest/pages/'
await mkdir(out,{recursive:true})
let server
if(!remote){
  const handler=staticHandler(local)
  server=createServer((req,res)=>{
    req.url=req.url.replace(/\/(?=\?|$)/,'/index.html')
    return handler(req,res)
  }).listen(0,'127.0.0.1')
  await once(server,'listening')
}
const url=remote?target:'http://127.0.0.1:'+server.address().port+path
const origin=new URL(url).origin
const browser=await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'})
const errors=[]
import {byTerm,switchTo} from './terms.mjs'
const ready={wire:'#circuit-1',malt:'#hold',tide:'#start:enabled',fab:'#start',compute:'#start',orbit:'#phaseDock button'}
const frame=p=>p.frameLocator('#screen iframe')
const snap=async(p,name)=>{
  if(!name.startsWith('menu'))await p.mouse.move(0,0)
  await p.evaluate(()=>new Promise(cb=>requestAnimationFrame(()=>requestAnimationFrame(cb))))
  await p.screenshot({path:out+name+'.png',fullPage:!name.startsWith('menu')})
}
async function open(url,phone=false){
  const p=await browser.newPage({locale:'zh-TW',reducedMotion:'reduce',viewport:phone?
    {width:390,height:844}:{width:1366,height:860},isMobile:phone,hasTouch:phone})
  p.setDefaultTimeout(remote?22000:9000)
  if(url.startsWith('file:'))await p.context().setOffline(true)
  const external=r=>/^https?:/.test(r.url())&&!r.url().startsWith(origin+'/')
  const isProject=()=>p.url().startsWith(origin+path)||p.url().startsWith('file:')
  await p.route('**/*',route=>{
    if(!isProject()&&route.request().url().startsWith('https://cdn.jsdelivr.net/'))return route.continue()
    if(external(route.request()))return route.abort()
    return route.continue()
  })
  p.on('pageerror',e=>{
    if(isProject())errors.push(e.message.slice(0,110))
    else console.warn('Blog:',e.message.slice(0,110))
  })
  p.on('request',r=>{if(isProject()&&external(r))errors.push(r.url().slice(0,120))})
  p.on('response',r=>{if(r.url().startsWith(origin+path)&&r.status()>=400)errors.push(r.status()+' '+r.url())})
  // Use the shipped QR card artwork and a simulated stream, never a real camera.
  await p.addInitScript(()=>{
    const camera=window.testCamera={calls:0,denied:false,available:
      isSecureContext&&!!navigator.mediaDevices?.getUserMedia&&document.featurePolicy?.allowsFeature('camera')!==false}
    Object.defineProperty(navigator,'mediaDevices',{value:{async getUserMedia(opts){
      camera.calls++
      if(opts.audio!==false||opts.video.facingMode.ideal!=='environment')throw Error('Unexpected capture')
      if(camera.denied)throw new DOMException('Mock denial','NotAllowedError')
      const canvas=document.createElement('canvas')
      canvas.width=1280;canvas.height=800
      const ctx=canvas.getContext('2d'),cards=[...document.querySelectorAll('.mini img')]
      await Promise.all(cards.map(img=>img.decode()))
      const stream=canvas.captureStream(20)
      window.top.testVideoTrack=stream.getVideoTracks()[0]
      camera.paint=(moonX=1040)=>{
        ctx.fillStyle='#8c6944';ctx.fillRect(0,0,1280,800)
        for(const [i,x] of [174,700,moonX].entries()){
          ctx.save()
          ctx.translate(x,420)
          if(i===1)ctx.rotate(moonX>700?Math.PI/2:-Math.PI/2)
          ctx.drawImage(cards[i],-100,-100,200,200)
          ctx.restore()
        }
      }
      camera.paint()
      return stream
    }}})
  })
  await p.goto(url,{waitUntil:'domcontentloaded'})
  return p
}

async function fromBlog(p,phone){
  const menu=p.locator(phone?'#sidebar-menus':'#nav')
  const group=menu.locator('.site-page.group').filter({hasText:'小小測試'})
  const link=menu.locator('a[href="'+path+'"]')
  assert.equal((await link.textContent()).trim(),'放學遊戲社')
  if(phone){
    await p.locator('#toggle-menu').tap()
    await p.locator('#sidebar-menus.open').waitFor()
    await p.waitForFunction(()=>document.getElementById('sidebar-menus').getBoundingClientRect().right<=innerWidth+1)
    if(!await link.isVisible())await group.click()
  }else await group.hover()
  await link.waitFor()
  await link.scrollIntoViewIfNeeded()
  await snap(p,phone?'menu-mobile':'menu')
  await link.click()
  await p.locator('#choices').waitFor()
  assert.equal(new URL(p.url()).pathname,path)
  console.log('✓ '+(phone?'手機':'桌機')+' 小小測試 → 放學遊戲社')
}

async function checkOrbit(p,label){
  const f=frame(p),get=s=>f.locator(s),click=s=>get(s).click()
  await get('#phaseDock button').first().waitFor()
  const lab=p.frames().find(fr=>fr.parentFrame()===p.mainFrame())
  const waitFor=(id,text)=>lab.waitForFunction(([id,text])=>document.getElementById(id)?.textContent===text,[id,text])
  const status=await lab.evaluate(()=>window.testCamera)
  assert.equal(status.calls,0)
  if(!p.url().startsWith('file:'))assert(status.available,'嵌入式頁面未開放使用相機')
  await click('[aria-label="滿月"]')
  await waitFor('phaseName','滿月')
  await waitFor('fraction','100%')
  const pdf=await get('a.print').evaluate(async a=>{
    const r=await fetch(a.href)
    const bytes=new Uint8Array(await r.arrayBuffer())
    return [r.status,r.headers.get('content-type').split(';')[0],bytes.length,new TextDecoder().decode(bytes.slice(0,5))]
  })
  assert.deepEqual(pdf,[200,'application/pdf',(await readFile('orbit-lab/web/cards/orbit-cards.pdf')).length,'%PDF-'])
  await click('[data-mode=eclipse]')
  for(const [type,value] of [['solar','日全食'],['partial','日偏食'],['lunar','月全食']]){
    await click('[data-align='+type+']')
    await waitFor('eventTitle',value)
  }
  await click('[data-mode=phase]')
  await click('#camera')
  try{
    await lab.waitForFunction(()=>document.querySelectorAll('#tracking .found').length===3||document.querySelector('#warning').open)
    assert(!await get('#warning').isVisible(),await get('#fault').textContent())
    await waitFor('phaseName','滿月')
    await click('[data-mode=eclipse]')
    await waitFor('eventTitle','月全食')
    await lab.evaluate(()=>window.testCamera.paint(438))
    await waitFor('eventTitle','日全食')
    await snap(p,label+'-cards')
  }catch(err){
    console.error('Camera',await get('#fault').textContent(),await get('#notice').textContent(),errors)
    throw err
  }
  await click('#camera')
  await p.waitForFunction(()=>window.testVideoTrack.readyState==='ended')
  await lab.evaluate(()=>window.testCamera.denied=true)
  await click('#camera')
  await get('#warning[open]').waitFor()
  await click('#back')
  await waitFor('inputMode','模擬操作')
  await lab.evaluate(()=>window.testCamera.denied=false)
  await click('#camera')
  await get('#track-moon.found').waitFor()
  await p.locator('#home').click()
  await p.locator('#lobby').waitFor()
  await p.waitForFunction(()=>window.testVideoTrack.readyState==='ended')
  console.log('✓ '+label+' 日地月、PDF、三張卡辨識、日月食、拒絕權限、退出時釋放鏡頭')
}

try{
  const p=await open(checkBlog?origin+'/':url)
  if(checkBlog)await fromBlog(p,false)
  await p.locator('h1.ready').waitFor()
  assert.equal(await p.locator('#games .launch').count(),0)
  const src=await p.locator('#doc-pilot').getAttribute('data-src')
  assert.match(src,/^games\/pilot\.html\?v=[a-f0-9]{12}$/)
  assert(!await p.evaluate(()=>performance.getEntriesByType('resource').some(r=>/\/games\/|\/orbit-lab\//.test(r.name))))
  for(const [term,ids] of Object.entries(byTerm)){
    const grade=term.split('-')[0]
    await p.locator('#choices [data-view='+grade+']').click()
    await switchTo(p,term)
    for(const id of ids){
      await p.locator('[data-id="'+id+'"] .launch').click()
      const f=frame(p)
      const classroom=/^[C-FX]\d\d$/.test(id)
      await f.locator(ready[id]||(classroom?'.quest .stage':'#station .quest')).first().waitFor()
      if(!ready[id]){
        assert.equal(await p.locator('#screen iframe').getAttribute('src'),classroom?'science/#/play/'+id+'a?scene=1&v=1':src)
        assert.equal(await f.locator('body').getAttribute('data-scene'),id)
      }
      if(id==='orbit'){
        await snap(p,'lab-desktop')
        await checkOrbit(p,'online')
      }else await p.locator('#home').click()
      await p.locator('#library').waitFor()
      assert.equal(new URL(p.url()).hash,'#'+term)
    }
    await p.locator('#return').click()
    console.log('✓ '+term+' '+ids.join(' '))
  }
  await p.close()
  const phone=await open(checkBlog?origin+'/':url,true)
  if(checkBlog)await fromBlog(phone,true)
  await phone.locator('#choices [data-view=grade9]').tap()
  await snap(phone,'grade9')
  await phone.locator('[data-id=orbit] .launch').tap()
  await frame(phone).locator('#phaseDock button').first().waitFor()
  await frame(phone).locator('[aria-label="上弦月"]').tap()
  await frame(phone).locator('#phaseName:text-is("上弦月")').waitFor()
  for(const [width,height] of [[390,844],[320,568],[844,390],[768,1024]]){
    await phone.setViewportSize({width,height})
    await snap(phone,'lab-'+width)
    assert(await frame(phone).locator('body').evaluate(el=>el.scrollWidth<=el.ownerDocument.documentElement.clientWidth+1))
  }
  await phone.reload()
  await frame(phone).locator('#phaseDock button').first().waitFor()
  await phone.goBack()
  await phone.locator('#games[data-list=grade9]').waitFor()
  await phone.close()
  console.log('✓ 觸控、重載和返回國三清單')
  if(!remote){
    const offline=await open(pathToFileURL('index.html').href+'#orbit')
    await checkOrbit(offline,'offline')
    await offline.close()
  }
  assert.deepEqual(errors,[])
}catch(err){
  console.log(errors.slice(0,4))
  throw err
}finally{
  await browser.close()
  server?.close()
}
