import assert from 'node:assert/strict'

export async function limits(stage){
  const {page,load,press,click,start,wait,snap,store}=await stage({reducedMotion:'reduce',hasTouch:true})
  try{
    await load()
    const duplicates=await page.evaluate(()=>{
      const ids=Array.from(document.querySelectorAll('[id]'),x=>x.id)
      return ids.filter((x,n)=>n!==ids.indexOf(x))
    })
    assert.deepEqual(duplicates,[])
    await click('#pause')
    await click('input#assist');await click('input#guide')
    await click('[data-do=help]');await press('Escape')
    assert(!await page.locator('input#assist').isChecked())
    await page.locator('#volume').fill('21')
    await press('Escape')
    await start()
    await press('j');await click('.note');await press('Escape')
    assert.deepEqual((await store()).circled,['rain'])
    await page.reload();await start()
    assert.deepEqual((await store()).circled,['rain'])
    assert(!await page.locator('#goal').isVisible())
    await press('Escape')
    assert.equal(await page.locator('#volume').inputValue(),'21')
    await click('input#guide');await press('Escape')
    await click('#open');await wait(720)
    const geometry=async selectors=>page.evaluate(sels=>{
      const boxes=sels.map(sel=>[sel,document.querySelector(sel).getBoundingClientRect()])
      return {
        hidden:boxes.filter(([,b])=>b.width<1||b.left< -1||b.top< -1||b.right>innerWidth+1||b.bottom>innerHeight+1).map(([name])=>name),
        overlap:boxes.flatMap(([sel,b],i)=>boxes.slice(i+1).flatMap(([other,a])=>
          b.right>a.left+3&&a.right>b.left+3&&b.bottom>a.top+3&&a.bottom>b.top+3 ? [sel+' × '+other]:[]))
      }
    },selectors)
    for(const [width,height] of [[320,568],[375,667],[568,320],[768,1024],[1024,768],[1440,900]]){
      await page.setViewportSize({width,height});await wait(150)
      const status=await geometry(['.where','#toolbar','#parasol','#stick'])
      if(status.overlap.length||status.hidden.length)await snap('layout-'+width)
      assert.deepEqual(status,{hidden:[],overlap:[]},'HUD at '+width+'×'+height+' '+JSON.stringify(status))
      await press('j');await wait(100)
      const book=await geometry(['.bookfoot','.openbook','.tabrow'])
      if(width<600)await snap('journal-'+width)
      assert.deepEqual(book.hidden,[],'Journal at '+width+'×'+height)
      await press('Escape')
      await press('Escape');await wait(100)
      if(width<600)await snap('settings-'+width)
      await press('Escape')
    }
    await page.evaluate(()=>localStorage.setItem('weiming.1.tidepool','{bad data'))
    await page.addInitScript(()=>localStorage.setItem('weiming.1.tidepool','{bad data'))
    await page.reload();await page.locator('#start:enabled').waitFor()
    assert(!await page.locator('#new').isVisible())
    await start()
    assert.equal((await store()).area,0)
    console.log('Small screens, notebook, settings, reload, corrupt save and unique IDs passed')
  }finally{await page.close()}
  const tab=await stage()
  try{
    await tab.page.addInitScript(()=>Object.defineProperty(window,'localStorage',{get(){throw new DOMException('disabled','SecurityError')}}))
    await tab.load();await tab.start()
    assert((await tab.page.locator('#msg').textContent()).includes('儲存'))
    await tab.press('Space');await tab.wait(750);await tab.press('j')
    assert(await tab.page.locator('.openbook').isVisible())
    console.log('Session play with storage blocked passed')
  }finally{await tab.page.close()}
}
