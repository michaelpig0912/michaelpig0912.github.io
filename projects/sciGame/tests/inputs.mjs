import assert from 'node:assert/strict'

/** The keyboard route runs with a controlled browser clock, including rAF.
 * The pointer and touch suites use the platform clock and actual hit testing. */
export async function keyboard(stage){
  const {page,load,press,store,snap}=await stage()
  const timer=page.clock
  const pass=ms=>timer.runFor(ms)
  const hold=async(key,ms)=>{
    await page.keyboard.down(key);await pass(ms);await page.keyboard.up(key)
  }
  const state=async(field,value)=>{
    const data=await store()
    assert.equal(data?.[field],value,'keyboard '+field+' should be '+value+' at '+await page.textContent('#goal')+' (got '+data?.[field]+')')
  }
  const leave=async(n)=>{
    await pass(1280);await state('area',n)
    console.log('Keyboard reached '+await page.textContent('#here'))
  }
  try{
    const firstTime=new Date('2026-01-01T09:04:00Z')
    await timer.install({time:firstTime})
    await timer.pauseAt(new Date(+firstTime+10000))
    await load()
    await pass(1050)
    await press('m');assert((await page.locator('#audio').getAttribute('aria-label')).includes('打開'))
    await press('Enter');await pass(150)
    await press('Space');await pass(680)
    await hold('d',5400);await leave(1)
    await pass(2150);await state('stage',3)
    await hold('e',620);await page.keyboard.down('w');await hold('d',1010);await page.keyboard.up('w');await pass(1450)
    await state('choices',1)
    await page.keyboard.down('Shift');await hold('ArrowRight',12400);await page.keyboard.up('Shift')
    await pass(250)
    if((await store()).area===1)await press('f')
    await leave(2)
    await hold('w',925);await press('Space');await pass(4260);await state('ball',1)
    await press('Space');await hold('a',895);await hold('w',447)
    await press('Space');await pass(6250);await state('ball',2)
    await press('Space');await hold('a',1060);await press('Space')
    await pass(6700);await state('ball',3)
    await press('Space');await hold('a',1340);await hold('w',600)
    await press('f');await leave(3)
    await press('f');await state('chart',1)
    await hold('d',3610);await press('f');await pass(240)
    assert(await page.locator('.chart').isVisible())
    for(const k of ['e','e','e',...Array(9).fill('ArrowRight'),...Array(6).fill('ArrowUp')]){
      await press(k)
      if((await store()).chart===2)break
    }
    await state('chart',2)
    await press('ArrowRight');await press('Space');await state('chart',2)
    await press('ArrowLeft');await press('Space');await state('chart',3)
    await press('Space');await hold('a',2050);await hold('w',330)
    await press('Space');await pass(1300)
    await snap('kb-reply')
    await pass(2112);await snap('kb-extra')
    await pass(4400);await state('done',true)
    assert.equal((await store()).circled.length,0)
    await snap('kb-finish')
    console.log('Silent keyboard journey passed without opening the journal')
  }catch(e){
    console.error('keyboard',await store())
    await snap('failed-keys').catch(()=>{})
    throw e
  }finally{await page.close()}
}

export async function mobile(stage,peekOnly=false){
  const view={width:390,height:844}
  const {page,load,wait,snap,store,note,saved,map,land}=await stage({
    isMobile:true,hasTouch:true,viewport:view,deviceScaleFactor:2,reducedMotion:'reduce'
  })
  const tap=sel=>page.locator(sel).tap()
  const hit=async(x,y,sel)=>page.touchscreen.tap(...await map(x,y,sel))
  const cdp=await page.context().newCDPSession(page)
  const slide=async(x,y,x1,y1,sel)=>{
    const [a,b]=await map(x,y,sel),[c,d]=await map(x1,y1,sel)
    for(let i=0;i<=10;i++)await cdp.send('Input.dispatchTouchEvent',{
      type:i?'touchMove':'touchStart',touchPoints:[{x:a+(c-a)*i/10,y:b+(d-b)*i/10}]
    })
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  }
  try{
    await load();await snap('touch-cover')
    await tap('#audio');await tap('#start');await wait(270)
    await snap('touch-start')
    await tap('#open');await note('friend');await wait(440)
    await snap('touch-open')
    await tap('#journal');await snap('touch-book')
    await tap('.note >> nth=0')
    assert.equal((await store()).circled.length,1)
    await tap('#flipside');await snap('touch-fact')
    await tap('.dismiss')
    await page.setViewportSize({width:view.height,height:view.width});await wait(520)
    await snap('touch-wide');await tap('#pause');await snap('touch-settings')
    assert(await page.locator('input#soft').isChecked())
    await tap('.dismiss')
    if(peekOnly)return
    await hit(1194,350);await land(1)
    await saved('stage',3);await hit(229,360);await saved('choices',2)
    for(const [x,y] of [[300,353],[406,367],[514,378],[616,355],[729,333],[837,311],[960,297]]) {
      await hit(x,y);await wait(1440)
    }
    await saved('stage',4,7600);await hit(1045,247);await land(2)
    await hit(847,360);await wait(1130);await tap('#open');await saved('ball',1)
    await tap('#open');await hit(669,292);await wait(1530);await tap('#open')
    await saved('ball',2);await tap('#open')
    await hit(444,333);await wait(1770);await tap('#open');await wait(560)
    await slide(624,383,540,431)
    await saved('ball',3);await hit(145,153);await land(3)
    await tap('#action');await saved('chart',1)
    await hit(1189,313);await page.locator('.chart').waitFor()
    await snap('touch-map')
    await tap('[data-map-help]')
    await slide(605,363,717,289,'.chart canvas');await saved('chart',2)
    await page.setViewportSize(view);await wait(280);await snap('touch-chart')
    await hit(742,357,'.chart canvas');await saved('chart',3);await tap('[data-map-back]')
    await hit(663,248);await saved('done',true,15000)
    await snap('touch-ending')
    assert.equal((await store()).circled.length,1)
    console.log('Touch journey passed, including rotation, notes and map drag')
  }catch(e){
    console.error('touch',await store())
    await snap('failed-touch').catch(()=>{})
    throw e
  }finally{await page.close()}
}
