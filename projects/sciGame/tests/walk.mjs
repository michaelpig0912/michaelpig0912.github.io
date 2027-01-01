import {chromium,webkit} from 'playwright-core'
import {pathToFileURL,fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {keyboard,mobile} from './inputs.mjs'
import {limits} from './resume.mjs'

process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const useWK=process.env.ENGINE==='webkit'
const folder=useWK?'playtest/webkit':'playtest'
await mkdir(folder,{recursive:true})
const url=pathToFileURL(resolve('tidepool/index.html')).href
const launch={headless:true,args:['--disable-background-networking','--no-first-run']}
if (process.env.CHROME_BIN) launch.executablePath=process.env.CHROME_BIN
else launch.channel='chrome'
const browser=useWK?await webkit.launch({headless:true}):await chromium.launch(launch)
const errors=[]
const {log}=console
const size={width:1280,height:720}
const stage=async (opts={})=>{
  const page=await browser.newPage({viewport:size,locale:'zh-TW',...opts})
  page.setDefaultTimeout(9000)
  page.on('pageerror',e=>errors.push(e.message.slice(0,200)))
  page.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,200))})
  page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push('remote '+req.url().slice(0,120))})
  // WebKit's offline emulation also rejects file URLs. Abort all HTTP(S)
  // requests in that engine while keeping the local document accessible.
  if(useWK)await page.route(/^https?:/,route=>route.abort())
  else await page.context().setOffline(true)
  const wait=ms=>page.waitForTimeout(ms)
  const snap=async(name)=>{
    if (await page.locator('.card').count()) await wait(270)
    await page.screenshot({path:folder+'/'+name+'.png',timeout:8000,scale:'css'})
  }
  const press=key=>page.keyboard.press(key)
  const click=sel=>page.locator(sel).click()
  const waitFor=sel=>page.locator(sel).first().waitFor()
  const store=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('weiming.1.tidepool')))
  const saved=(k,v,timeout=10000)=>page.waitForFunction(([field,n])=>JSON.parse(localStorage.getItem('weiming.1.tidepool'))?.[field]===n,[k,v],{timeout})
  const note=n=>page.waitForFunction(entry=>JSON.parse(localStorage.getItem('weiming.1.tidepool'))?.seen?.includes(entry),n)
  const map=async(x,y,sel='#world')=>{
    const b=await page.locator(sel).boundingBox()
    return [b.x+x*b.width/1280,b.y+y*b.height/720]
  }
  const point=async(x,y,sel)=>page.mouse.click(...await map(x,y,sel))
  const drag=async(x,y,tx,ty,sel)=>{
    await page.mouse.move(...await map(x,y,sel))
    await page.mouse.down()
    await page.mouse.move(...await map(tx,ty,sel),{steps:10})
    await page.mouse.up()
  }
  const land=async id=>{
    await saved('area',id,16000)
    await page.locator('#veil').waitFor({state:'hidden'})
    await wait(150)
    log('Landed at',await page.textContent('#here'))
  }
  const load=async()=>{
    await page.goto(url)
    await waitFor('#start:enabled')
    await wait(1040)
  }
  const start=async()=>{await click('#start');await waitFor('#hud');await wait(220)}
  return {page,wait,snap,press,click,waitFor,store,saved,note,map,point,drag,land,load,start}
}

async function hike(secret=false){
  const {page,wait,snap,press,click,waitFor,store,saved,note,point,drag,land,load,start}=await stage()
  try{
    // Observe output from this tab's own WebAudio graph, without recording
    // microphone, system sound or other tabs.
    await page.addInitScript(()=>{
      const connect=AudioNode.prototype.connect
      AudioNode.prototype.connect=function(dest,...rest){
        if(dest instanceof AudioDestinationNode){
          const probe=this.context.createAnalyser()
          probe.fftSize=2048
          connect.call(this,probe)
          const data=new Float32Array(probe.fftSize)
          window.peak=0
          setInterval(()=>{
            probe.getFloatTimeDomainData(data)
            for(const x of data)window.peak=Math.max(window.peak,Math.abs(x))
          },38)
        }
        return connect.call(this,dest,...rest)
      }
    })
    await load()
    await snap('00-cover')
    await click('#pause')
    await snap('01-settings')
    await press('Escape')
    await start()
    await snap('02-begin')
    await press('Space')
    await note('friend')
    await wait(600)
    await snap('03-moon')
    await point(445,359)
    await wait(1470)
    await snap('04-flower')
    await press('j')
    await snap('05-book')
    await press('j')
    if(secret){
      await point(775,291);await wait(2550)
      await drag(825,283,775,291);await note('shell0')
      await snap('secret-beach')
    }
    await point(1195,348)
    await land(1)
    await saved('stage',3)
    await snap('06-fork')
    await point(230,360)
    await saved('choices',2)
    if(secret){
      await point(474,478);await wait(1830)
      await drag(474,384,474,478);await note('shell1')
      await snap('secret-shore')
    }
    for (const [x,y] of [[300,353],[406,367],[514,378],[616,355],[729,333],[837,311],[960,297]]) {
      await point(x,y)
      await wait(1430)
      if(x===514||x===960)await snap('07-crossing'+x)
    }
    await saved('stage',4,6200)
    await point(1050,245)
    await land(2)
    await wait(700)
    await snap('08-pool')
    if(secret){
      await point(297,320);await wait(4510)
      await drag(381,274,297,320);await note('shell2');await note('choir')
      await snap('secret-pool')
      await press('Space');await point(847,360);await wait(3690);await press('Space')
    }else{
      await point(847,360);await wait(1010);await press('Space')
    }
    await saved('ball',1)
    if(secret){
      await page.reload();await waitFor('#start:enabled');await start()
      await saved('ball',1);await snap('secret-checkpoint')
      await press('Space')
    }
    await snap('09-stream')
    await press('Space')
    await point(674,213);await wait(1460);await press('Space')
    await note('round')
    await snap('10-loop')
    await press('Space');await point(669,292);await wait(720);await press('Space')
    await saved('ball',2)
    await press('Space')
    await point(444,333);await wait(1670);await press('Space')
    await press('h');await wait(336);await snap('11-puzzle')
    await drag(624,383,540,431)
    await wait(1180)
    await snap('12-moon')
    await saved('ball',3)
    await point(145,156)
    await land(3)
    await snap('13-pier')
    await point(201,508);await saved('chart',1)
    await point(1189,313);await waitFor('.chart')
    await snap('14-chart')
    for(let i=0;i<3;i++)await press('e')
    await drag(605,363,717,289,'.chart canvas')
    await saved('chart',2)
    await snap('15-aligned')
    await point(742,357,'.chart canvas');await saved('chart',3)
    await snap('16-solved')
    await click('[data-map-back]')
    await point(663,248)
    await wait(4050)
    await snap('17-distance')
    await saved('done',true)
    await waitFor('.bigend');await snap('18-ending')
    await click('.menu [data-do=journal]');await snap('19-journal')
    await press('Escape');await waitFor('.bigend')
    if(secret){
      await click('.menu [data-do=music]');await waitFor('#tune')
      await click('[data-do=tune0]');await wait(225);await press('3')
      await wait(500);await click('[data-do=tune1]');await wait(380)
      await snap('secret-song')
      await wait(1440);await snap('secret-answer')
      await note('duet')
      const score=(await store()).score
      assert.deepEqual(score.map(x=>x.n),[0,2,1])
      assert(score[1].t<score[2].t-score[1].t)
      await click('[data-do=repeat]');await wait(430)
      await press('Escape');await page.locator('#tune').waitFor({state:'hidden'})
      await press('j');await snap('secret-note');await press('Escape')
      await press('Escape')
    }
    const peak=await page.evaluate(()=>window.peak)
    assert(peak>.003&&peak<1,'Invalid WebAudio peak '+peak)
    console.log('WebAudio peak',peak.toFixed(3))
    await click('.menu [data-do=home]')
    await page.reload();await waitFor('#start:enabled')
    assert((await store()).done)
    if(secret)assert.equal((await store()).score.length,3)
    await start();await press('Escape')
    await click('[data-do=visit]');await click('[data-do=land2]');await land(2)
    await saved('ball',3)
    await press('Escape');await click('[data-do=visit]');await click('[data-do=again]')
    await saved('ball',0);await land(2)
    assert((await store()).seen.includes('echo'))
    await press('Escape');await click('[data-do=home]')
    await click('#new');await press('Escape');assert((await store()).done)
    await click('#new');await click('[data-do=reset-confirmed]');assert.equal((await store()).area,0)
    log('Desktop journey OK')
  }catch(err){
    await snap('failed').catch(()=>{})
    log('Saved data before failure:',await store().catch(()=>null))
    throw err
  }finally{await page.close()}
}
async function inspect(){
  const {page,wait,snap,press,click,start,load}=await stage()
  await load();await snap('00-cover')
  const pixels=await page.evaluate(()=>{
    const c=document.querySelector('#world').getContext('2d')
    return Array.from(c.getImageData(400,200,4,4).data)
  })
  assert(pixels.filter((_,n)=>n%4!==3).some(v=>v>70),'Empty cover image')
  await start();await press('Space');await wait(690);await snap('03-moon')
  await press('j');await snap('05-book')
  await click('#flipside');await snap('05-biology');await press('Escape')
  await press('Escape');await snap('01-settings')
  await page.close()
}
try{
  const what=process.argv[2]||'all'
  if(what==='inspect'||what==='all')await inspect()
  if(what==='limits'||what==='all')await limits(stage)
  if(what==='hike'||what==='secret'||what==='all')await hike(what!=='hike')
  if(!useWK&&(what==='touch'||what==='peek'||what==='all'))await mobile(stage,what==='peek')
  if(what==='keys'||what==='all')await keyboard(stage)
  assert.deepEqual(errors,[])
} catch(err){
  console.error(String(err.stack||err).slice(0,1200),errors.slice(0,4))
  process.exitCode=1
}finally{await browser.close()}
