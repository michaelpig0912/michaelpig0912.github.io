import {chromium} from 'playwright-core'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {mkdir} from 'node:fs/promises'
import {once} from 'node:events'
import {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import {serve} from '../tools/serve.mjs'
const {malt}=createRequire(import.meta.url)('../半導體計劃/pilot/js/rules.js')

process.chdir(fileURLToPath(new URL('..',import.meta.url)))
await mkdir('playtest',{recursive:true})
const errors=[]
const browser=await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'})
const base=pathToFileURL('index.html').href
const server=serve(0)
await once(server,'listening')
const url='http://127.0.0.1:'+server.address().port+'/'
const ids=['tide','malt','wire','orbit','A02','B14','A15','fab','compute']
import {shelves,byTerm,switchTo,named,totals,units,school,courseFor,termFor,hrefs} from './terms.mjs'
const idForSlot=slot=>slot.replace(/^([A-FX]\d{1,2})[a-d](?:\/free)?$/,'$1').split('/')[0]
async function pageAt(address,options={}){
  const page=await browser.newPage({viewport:{width:1440,height:900},locale:'zh-TW',reducedMotion:'reduce',...options})
  page.setDefaultTimeout(6000)
  page.on('pageerror',error=>errors.push(error.message.slice(0,180)))
  page.on('request',r=>{
    if(/^https?:/.test(r.url())&&!r.url().startsWith(url))errors.push(r.url().slice(0,130))
  })
  if(address.startsWith('file:'))await page.context().setOffline(true)
  await page.goto(address)
  return page
}
const frameOf=p=>p.frameLocator('#screen iframe')
async function enter(p,id) {
  await p.locator('[data-id="'+id+'"] a').click()
  const frame=frameOf(p)
  const ready={tide:'#start:enabled',fab:'#start',compute:'#start',wire:'#circuit-1',malt:'#hold',orbit:'#phaseDock [aria-label="滿月"]'}
  await frame.locator(ready[id]||(named[id]?.extended?'.quest .stage':'#station .quest')).first().waitFor()
  return frame
}
async function home(p){
  await p.locator('#home').click()
  await p.locator('#lobby').waitFor()
  assert.equal(p.frames().length,1)
}
async function exercise(p,id){
  const f=await enter(p,id)
  const click=sel=>f.locator(sel).click()
  const btn=name=>f.getByRole('button',{name,exact:true})
  // Returning to a saved biology scene can open it paused.
  const resume=btn('繼續這一刻')
  if(await resume.isVisible())await resume.click()
  switch(id){
    case 'tide':
      await click('#start')
      await f.locator('#hud').waitFor()
      await p.keyboard.press('Space')
      await p.waitForFunction(()=>JSON.parse(localStorage.getItem('weiming.1.tidepool'))?.seen?.includes('friend'))
      break
    case 'malt':
      await p.keyboard.down('Space')
      await f.locator('#hold[aria-pressed=true]').waitFor()
      await p.keyboard.up('Space')
      await click('#pause')
      await f.locator('#resume').waitFor()
      break
    case 'wire':
      await click('#circuit-1');await click('#pair-2')
      assert.equal(await f.locator('#pair-2').getAttribute('data-seen'),'true')
      break
    case 'orbit':
      await click('#phaseDock [aria-label="滿月"]')
      await f.locator('#phaseName:text-is("滿月")').waitFor()
      assert.equal(await f.locator('#fraction').innerText(),'100%')
      await click('[data-mode="eclipse"]')
      for(const [mode,result] of [['solar','日全食'],['lunar','月全食']]){
        await click('[data-align='+mode+']')
        await f.locator('#eventTitle:text-is("'+result+'")').waitFor()
      }
      assert.equal(await f.locator('#camera').getAttribute('aria-pressed'),'false')
      break
    case 'A02':
      await btn('裝複式鏡頭').click()
      assert.equal(await btn('裝複式鏡頭').getAttribute('aria-pressed'),'true')
      break
    case 'B14':
      await btn('逐格').click()
      await btn('播放').waitFor()
      break
    case 'A15':
      await btn('長一天').click()
      assert(await btn('退一天').isEnabled())
      break
    case 'compute':
    case 'fab':
      await click('#start')
      await click('#modal.show #card button.on')
      if(id==='compute'){
        await click('#wAdd button[data-v="1"]')
        assert.match(await f.locator('#wTot').textContent(),/^47/)
      }else{
        await f.locator('#wHold').waitFor()
        await p.keyboard.down('Space')
        await f.locator('#wHold.held').waitFor()
        await p.keyboard.up('Space')
      }
  }
  await home(p)
  console.log('✓ '+id)
}
async function atStart(p){
  await p.locator('#choices').waitFor()
  assert.equal(new URL(p.url()).hash,'')
  assert.equal(await p.locator('#selection').textContent(),'選擇年級或課程')
  assert.deepEqual(await p.locator('#choices a').allTextContents(),['國一','國二','國三','跨領域課程'])
  assert.deepEqual(await p.locator('#choices a').evaluateAll(as=>as.map(a=>a.hash.slice(1))),Object.keys(shelves))
  assert.equal(await p.locator('#choices canvas:visible').count(),4)
  assert.equal(await p.locator('.game,.preview,.launch,#screen iframe').count(),0)
  assert.equal(await p.locator('#library:visible,.tools:visible,#random:visible,[data-view=all]').count(),0)
}
async function pick(p,view,touch=false){
  const link=p.locator('#choices [data-view='+view+']')
  if(touch)await link.tap()
  else await link.click()
  await p.locator('#library').waitFor()
  assert.equal(new URL(p.url()).hash,'#'+view)
  assert(await p.locator('#choices').isHidden())
  assert.deepEqual(await hrefs(p),shelves[view])
}
async function backToStart(p,touch=false){
  const back=p.locator('#return')
  assert.equal(await back.innerText(),'回首頁')
  if(touch)await back.tap()
  else await back.click()
  await atStart(p)
}
async function layout(p,width,height){
  await p.setViewportSize({width,height})
  await p.locator('h1.ready').waitFor()
  await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  assert(await p.evaluate(()=>{
    const sign=document.querySelector('#sign').getBoundingClientRect()
    return [...document.querySelectorAll('.settings button')].every(n=>{
      const r=n.getBoundingClientRect()
      return r.bottom<=sign.top||r.top>=sign.bottom||r.right<=sign.left||r.left>=sign.right
    })
  }),width+'px 工具鈕遮住招牌')
  assert.deepEqual(await p.locator('#choices a').evaluateAll(links=>links.filter(link=>{
    const box=link.getBoundingClientRect()
    const label=link.querySelector('span'),r=label.getBoundingClientRect()
    const range=document.createRange()
    range.selectNodeContents(label)
    const text=range.getBoundingClientRect()
    const arrow=getComputedStyle(label,'::after')
    const gap=arrow.display==='none'?0:parseFloat(arrow.right)+parseFloat(arrow.width)
    return box.bottom>innerHeight || r.bottom>box.bottom+1 || text.right+gap>r.right ||
      text.left<r.left || link.scrollWidth>link.clientWidth+1 || link.scrollHeight>link.clientHeight+1
  }).map(link=>link.textContent)),[],width+'px 首頁按鈕或文字超出邊界')
  if(width===1024 && height===1366){
    const rows=await p.locator('#choices a').evaluateAll(nodes=>nodes.map(n=>n.offsetTop))
    assert.equal(new Set(rows).size,2,'直向平板首頁兩列')
  }
  await p.screenshot({path:'playtest/lobby-'+width+'x'+height+'.png',fullPage:true})
}
async function checkCourses(p,device){
  const touch=device==='mobile'
  await atStart(p)
  for(const [term,expected] of Object.entries(byTerm)){
    const view=term.split('-')[0]
    await pick(p,view,touch)
    await switchTo(p,term)
    await p.reload()
    await p.locator('h1.ready').waitFor()
    assert.equal(await p.locator('#games').getAttribute('data-list'),view)
    assert.equal(await p.locator('#selection').textContent(),
      (await p.locator('#choices [data-view='+view+']').textContent())+' ・ '+totals[view]+' 款遊戲')
    assert.deepEqual(await hrefs(p),expected)
    const single=expected.length===1
    assert.deepEqual(await p.locator('#games .grade:visible').allTextContents(),expected.map(school))
    assert.deepEqual(await p.locator('#games .unit:visible').allTextContents(),expected.map(units).filter(Boolean))
    assert.equal(await p.locator('.mission:visible').count(),expected.length)
    assert.equal(await p.locator('.start-here:visible').count(),single?0:1)
    assert.equal(await p.locator('.game:first-child .start-here').isVisible(),!single)
    assert.equal(await p.locator('#random').isVisible(),!single)
    assert.equal(await p.locator('.play-label:visible').count(),single?1:expected.length-1)
    assert.deepEqual(await p.evaluate(()=>{
      const nodes=document.querySelectorAll('.tools,.tools button,.caption,.name,.subject,.mission,.card-foot,.play-label,.progress')
      return [...nodes].filter(n=>n.getBoundingClientRect().right>innerWidth+1||
        n.scrollWidth>n.clientWidth+1||n.scrollHeight>n.clientHeight+1).map(n=>n.innerText)
    }),[],device+' 選單或課程說明超出邊界')
    if(view!=='cross'){
      assert.equal(await p.locator('#unit option').count(),7)
      assert.equal(await p.locator('[data-half][aria-pressed=true]').getAttribute('data-half'),/[BDF]$/.test(term)?'1':'0')
      await p.locator('#search').fill('沒有這款遊戲zzz')
      assert.deepEqual(await hrefs(p),[])
      assert(await p.locator('#empty').isVisible())
      await p.locator('#empty button').click()
      assert.deepEqual(await hrefs(p),expected)
      if(term==='grade9'){
        await p.locator('#unit').selectOption('E1')
        assert.deepEqual(await hrefs(p),['E1','E02'])
        assert(await p.locator('#random').isVisible())
        assert.equal(await p.locator('.play-label:visible').count(),1)
        const original=p.viewportSize()
        if(touch)for(const [width,height] of [[320,480],[320,568],[375,667],[568,320],[844,390],[768,550],[844,390],[390,844]]){
          await p.setViewportSize({width,height})
          // Allow mobile visualViewport and the layout viewport to settle after rotation.
          await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))
          await p.locator('.play-label:visible').scrollIntoViewIfNeeded()
          const position=await p.evaluate(()=>{
            const box=sel=>document.querySelector(sel).getBoundingClientRect()
            const sign=box('#sign'),settings=box('.settings'),button=box('.start-here[hidden]~.play-label')
            return {title:Math.max(sign.top-settings.bottom,settings.left-sign.right),
              text:box('.hero').bottom-box('#selection').bottom,top:button.top,bottom:innerHeight-button.bottom,right:innerWidth-button.right,
              main:innerWidth-box('main').right,page:innerWidth-document.documentElement.scrollWidth}
          })
          assert(Object.values(position).every(d=>d>=0)&&position.right>0,
            view+' '+width+'×'+height+' 課程標題和開始按鈕應完整可見 '+JSON.stringify(position))
        }
        await p.setViewportSize(original)
        await p.locator('#search').fill('日地月')
        assert((await hrefs(p)).includes('orbit'))
        await p.locator('#search').press('Escape')
        assert.deepEqual(await hrefs(p),['E1','E02'])
        await p.locator('#unit').selectOption('E')
        await p.evaluate(()=>window.scrollTo(0,0))
      }
    }
    await p.mouse.move(0,0)
    await p.screenshot({path:'playtest/lobby-'+device+'-'+term+'.png',fullPage:true})
    for(const game of expected){
      const frame=await enter(p,game).catch(error=>{console.error('Error opening',game,p.url().split('#')[1]);throw error})
      const hash=new URL(p.url()).hash.slice(1)
      assert.equal(hash,named[game]?named[game].missions[0]:game)
      if(named[game]?.extended){
        assert.equal(await frame.locator('body').getAttribute('data-scene'),game)
        assert(await frame.getByRole('button',{name:'分享任務'}).isVisible())
      }else if(!['orbit','fab','compute','tide'].includes(game)){
        const scope=expected.filter(id=>!named[id]?.extended&&!['orbit','fab','compute','tide'].includes(id))
        await p.locator('#actions button').first().click()
        await frame.locator('#dialog[open]').waitFor()
        const groups=await frame.locator('#dialog .choose-game option').evaluateAll(els=>els.map(el=>el.value))
        assert.deepEqual(groups,scope.length===1?[]:scope)
        if(scope.length===1){
          const practice=game==='malt'?'malt/gourd':'wire/bell'
          assert(await frame.locator('[data-action="pick-'+practice+'"]').isVisible())
        }
        await frame.locator('[data-action=dismiss]').click()
        for(const index of [1,2]){
          await p.locator('#actions button').nth(index).click()
          await frame.locator('#dialog[open]').waitFor()
          const picks=await frame.locator('#dialog [data-action^="pick-"]').evaluateAll(nodes=>nodes.map(el=>el.dataset.action.slice(5)))
          assert(picks.length && picks.every(slot=>scope.includes(idForSlot(slot))),view+' 圖鑑或紀錄出現其他年級')
          await frame.locator('[data-action=dismiss]').click()
        }
      }
      if(game===expected[0])await p.goBack()
      else await home(p)
      await p.locator('#lobby').waitFor()
      assert.equal(new URL(p.url()).hash,'#'+term)
      assert.deepEqual(await hrefs(p),expected)
      assert.equal(await p.locator('#games a:focus').getAttribute('href'),'#'+game)
    }
    if(!single){
      await p.locator('#random').click()
      await p.locator('#screen iframe').waitFor()
      const random=new URL(p.url()).hash.slice(1)
      assert(expected.includes(idForSlot(random)),view+' 抽到 '+random)
      await home(p)
      assert.equal(new URL(p.url()).hash,'#'+term)
    }
    await backToStart(p,touch)
    assert.equal(await p.locator('#choices a:focus').getAttribute('data-view'),view)
  }
  await p.reload()
  await atStart(p)
  console.log('✓ '+device+' 四類課程、學期、單元、選關、圖鑑、紀錄、隨機、網址重載及返回')
}
async function checkUnits(){
  const lab=await pageAt(base)
  await pick(lab,'grade8')
  const frame=await enter(lab,'malt')
  const get=selector=>frame.locator(selector)
  await lab.keyboard.down('Space')
  await get('#measure').waitFor()
  await lab.keyboard.up('Space')
  assert.equal(await get('[data-global=other]').count(),0)
  const sim=malt.fresh('classic')
  malt.input(sim,true)
  while(sim.status==='pulling')malt.tick(sim)
  assert.equal(sim.status,'broke')
  const saved=()=>lab.evaluate(()=>JSON.stringify({...localStorage}))
  const before=await saved()
  const fit=await get('.malt-status strong').innerText()
  await get('#measure').click()
  const reading=get('#width-reading'),feedback=get('#ruler-message')
  const submit=async value=>{
    await reading.fill(value)
    await get('#candy-ruler form button').click()
  }
  await submit('5')
  assert.match(await feedback.innerText(),/一位小數/)
  await submit('20.0')
  assert.match(await feedback.innerText(),/偏大/)
  await submit('０．０')
  assert.match(await feedback.innerText(),/偏小/)
  const segments=get('.ruler-parts button')
  assert.deepEqual(await segments.allTextContents(),['前段','中段','後段'])
  for(const [i,[width,height]] of [[320,568],[390,844],[844,390]].entries()){
    await lab.setViewportSize({width,height})
    await segments.nth(i).click()
    assert.equal(await get('.ruler-parts [aria-pressed=true]').count(),1)
    assert.equal(await reading.inputValue(),'')
    assert.equal(await feedback.innerText(),'')
    const radius=sim.samples[Math.round((sim.samples.length-1)*(i+1)/4)]/1000
    const mm=radius*2*10
    const transform=await get('#candy-edge').getAttribute('transform')
    const end=Number(transform.match(/^translate\(([\d.]+)/)[1])
    assert(Math.abs((end-18)/15-mm)<1e-6)
    await submit(mm.toFixed(1))
    assert.equal(await feedback.getAttribute('data-correct'),'true')
    assert((await feedback.innerText()).includes(mm.toFixed(1)+' 毫米'))
    assert(await get('#dialog').evaluate(d=>d.clientWidth>=d.scrollWidth-1 && d.clientHeight>=d.scrollHeight-1),width+'px 讀尺對話框溢出')
  }
  await get('[data-action=ok]').click()
  assert.equal(await get('.malt-status strong').innerText(),fit)
  assert.equal(await saved(),before)
  await lab.reload()
  await get('#measure').waitFor()
  assert.equal(await get('.malt-status strong').innerText(),fit)
  assert.equal(await get('[data-global=other]').count(),0)
  await get('.actions [data-global=levels]').click()
  await get('[data-action="pick-malt/gourd"]').click()
  await lab.waitForURL('**#malt/gourd')
  await home(lab)
  assert.deepEqual(await hrefs(lab),shelves.grade8)
  await backToStart(lab)
  await lab.setViewportSize({width:1280,height:800})
  await pick(lab,'grade9')
  await enter(lab,'wire')
  for(const circuit of [1,0,2]){
    await get('#circuit-'+circuit).click()
    await get('#w-action').click()
    if(circuit!==2){
      await get('#w-note strong').waitFor()
      await get('#w-action').click()
    }
  }
  await get('#w-again').waitFor()
  assert.equal(await get('[data-global=other]').count(),0)
  assert.equal(await get('.job-report article').count(),3)
  await get('.actions [data-global=levels]').click()
  await get('[data-action="pick-wire/bell"]').click()
  await lab.waitForURL('**#wire/bell')
  await home(lab)
  assert.deepEqual(await hrefs(lab),shelves.grade9)
  for(const [slot,title] of [['wire/bell',/門鈴/],['malt/gourd',/小葫蘆/]]){
    await lab.goto(base+'#'+slot)
    await get('.station-header .sub').waitFor()
    assert.equal(await get('.station-header .sub').innerText(),'單關練習')
    assert.match(await get('.station-header h2').innerText(),title)
    await home(lab)
    await atStart(lab)
  }
  await lab.close()
  console.log('✓ 估讀三段糖棒直徑、分數與存檔、驗收三張工單、同年級選關和原有書籤')
}
try{
  await checkUnits()
  const p=await pageAt(base)
  await layout(p,1440,900)
  await checkCourses(p,'desktop')
  await p.locator('#music').click()
  assert.equal(await p.locator('#music').getAttribute('aria-pressed'),'true')
  await p.locator('#music').click()
  await p.locator('#choices a').first().focus()
  await p.keyboard.press('ArrowRight')
  await p.keyboard.press('Enter')
  await p.locator('#games[data-list=grade8]').waitFor()
  await p.keyboard.press('ArrowRight')
  assert.equal(await p.locator('.launch:focus').getAttribute('href'),'#C1')
  await p.keyboard.press('Escape')
  await atStart(p)
  await p.goForward()
  await p.locator('#library').waitFor()
  await p.goBack()
  await atStart(p)
  await pick(p,'grade8')
  await p.locator('[data-id=malt] .save').click()
  await p.reload()
  await p.locator('[data-view=saved]').click()
  assert.equal(await p.locator('.launch').count(),1)
  await p.locator('#random').click()
  await frameOf(p).locator('#hold').waitFor()
  await home(p)
  await p.locator('[data-id=malt] .save').click()
  assert(await p.locator('#random').isDisabled())
  assert(await p.locator('#empty').isVisible())
  await p.locator('#empty button').click()
  await p.waitForURL('**#grade8')
  await backToStart(p)
  for(const id of ids){
    await pick(p,courseFor(id))
    await switchTo(p,termFor(id))
    await exercise(p,id)
    await backToStart(p)
  }
  await pick(p,'cross')
  await p.locator('[data-view=recent]').click()
  await p.locator('[data-view=saved]').click()
  assert(await p.locator('#empty').isVisible())
  await p.locator('[data-view=recent]').click()
  assert.deepEqual(await p.locator('.game').evaluateAll(nodes=>nodes.map(n=>n.dataset.id).filter(id=>['tide','malt','wire','orbit','A02','B14','A15','fab','compute'].includes(id))),[...ids].reverse())
  await enter(p,'wire')
  const f=frameOf(p)
  await f.locator('#circuit-1[aria-pressed=true]').waitFor()
  await p.locator('#actions button').first().click()
  await f.locator('.choose-game').selectOption('A02')
  await f.locator('[data-action=pick-A02d]').click()
  await p.waitForURL('**#A02d')
  await p.reload()
  await f.locator('body[data-scene=A02]').waitFor()
  await p.goBack()
  await p.locator('#lobby').waitFor()
  await p.goForward()
  await f.locator('body[data-scene=A02]').waitFor()
  await home(p)
  await p.locator('#random').click()
  await p.locator('#screen iframe').waitFor()
  await home(p)
  await p.locator('#return').click()
  await p.waitForURL('**#cross')
  await backToStart(p)
  await p.close()
  console.log('✓ 離線遊玩、收藏、最近玩過、隨機玩、讀檔、跨款選關、上一頁與下一頁')
  const m=await pageAt(url,{hasTouch:true,isMobile:true,viewport:{width:390,height:844}})
  const sizes=[
    [320,568],[320,480],[375,812],[430,932],[430,561],[450,380],[568,320],
    [660,590],[520,932],[516,415],[731,541],[768,1024],[844,390],[901,700],
    [930,980],[1024,768],[1024,1366],[1120,750],[1280,720],[1600,789],[1920,1080],[390,844]
  ]
  for(const [w,h] of sizes)await layout(m,w,h)
  await checkCourses(m,'mobile')
  for(const id of ids){
    await pick(m,courseFor(id),true)
    await switchTo(m,termFor(id))
    await enter(m,id)
    assert(await frameOf(m).locator('body').evaluate(b=>b.scrollWidth<=b.ownerDocument.documentElement.clientWidth+1),id+' 手機寬度')
    await home(m)
    await backToStart(m,true)
  }
  await m.goto(url+'#grade9')
  await m.reload()
  assert.deepEqual(await hrefs(m),shelves.grade9)
  await backToStart(m,true)
  await m.goto(url+'#wire/lamp')
  await frameOf(m).locator('#circuit-1').waitFor()
  await home(m)
  await atStart(m)
  await m.close()
  console.log('✓ 本機 HTTP、直接連結與觸控尺寸')
  assert.deepEqual(errors,[])
}finally{
  await browser.close()
  server.close()
}
