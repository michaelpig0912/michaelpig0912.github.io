import { chromium } from 'playwright-core'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

// The fixture responds from files. It never opens a camera or a listening port.
const browser = await chromium.launch({
  ...(process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : { channel: 'chrome' }),
  headless: true, args: ['--disable-background-networking', '--no-first-run']
})
try {
  const page = await browser.newPage({ viewport: { width: 628, height: 765 }, deviceScaleFactor: 2 })
  const errors = []
  page.on('pageerror', e => errors.push(e.message))
  await page.route('**/*', async route => {
    const url = new URL(route.request().url())
    if (url.origin !== 'https://localhost') return route.abort()
    if (url.pathname === '/') return route.fulfill({
      contentType: 'text/html', body: '<style>body{background:#14202f;display:flex;gap:4px;margin:4px;flex-wrap:wrap;align-items:center}</style>'
    })
    if (!['/assets/2k_moon.jpg', '/model.js', '/resources.js', '/sky.js'].includes(url.pathname)) return route.abort()
    return route.fulfill({
      contentType: url.pathname.endsWith('.js') ? 'text/javascript' : 'image/jpeg',
      body: await readFile(new URL('../web' + url.pathname, import.meta.url))
    })
  })
  await page.goto('https://localhost/')
  await page.evaluate(async () => {
    const { drawMoon, drawSky } = await import('./sky.js')
    const { calculate, layout } = await import('./model.js')
    function canvas(w,h) {
      const c=document.createElement('canvas')
      c.style.width=w+'px'
      c.style.height=h+'px'
      document.body.append(c)
      return c
    }
    const first = calculate(layout(750,580),'phase')
    const night = { ...first, moonSide:1, moonAlt:Math.PI/2, phase:Math.PI }
    const day = { ...night, sunAlt:Math.PI/2, moonAlt:-1, phase:0 }
    const sky = (state,width=308,height=175) => {
      const c=canvas(width,height)
      drawSky(c,state)
      return c
    }
    const assert = (ok,msg) => { if (!ok) throw Error(msg) }
    const sample = (c,x,y) => c.getContext('2d').getImageData(Math.round(x*2),Math.round(y*2),1,1).data
    const upper = sky(first)
    assert(upper.width===616 && upper.height===350, 'DPR scaling')
    const unloaded=upper.toDataURL()
    const image=new Image()
    image.src='./assets/2k_moon.jpg'
    await image.decode()
    for(let i=0;i<50 && upper.toDataURL()===unloaded;i++) await new Promise(resolve=>setTimeout(resolve,10))
    assert(upper.toDataURL()!==unloaded, 'moon texture repaint')
    const full = sky(night)
    const sunrise=sky({ ...day, sunAlt:.045, sunSide:-1 })
    const midday=sky(day)
    assert(sample(midday,154,43)[0]>230, 'unobstructed sun')
    assert(sample(sunrise,60,106)[0]>230, 'morning sun on the left')
    drawSky(sunrise, { ...day, sunAlt:.045, sunSide:-1, moonAlt:.045, moonSide:-1 })
    assert(sample(sunrise,60,106)[0]>230, 'no unintended eclipse at new moon')
    const partial=sky({...day,moonAlt:Math.PI/2,solar:{x:.84,r:1.05},solarCover:.52})
    const total=sky({...day,moonAlt:Math.PI/2,solar:{x:0,r:1.15},solarCover:1})
    assert(sample(partial,138,43)[0]>200 && sample(partial,167,43)[0]<50, 'solar occluder on right')
    assert(sample(total,154,43)[0]<30, 'totality')
    drawSky(total,{...day,moonAlt:Math.PI/2,solar:{x:0,r:.7},solarCover:.49})
    assert(sample(total,154,43)[0]<30 && sample(total,176,43)[0]>230, 'annular eclipse')
    drawSky(total,{...day,moonAlt:Math.PI/2,solar:{x:0,r:1.15},solarCover:1})
    const lunar=sky({...night,lunar:{x:0,r:1.8,soft:.27}},190,148)
    assert(lunar.width===380 && lunar.height===296, 'compact canvas')
    assert(sample(lunar,95,36)[0]>sample(lunar,95,36)[1]*2, 'lunar umbra')
    const hidden=sky({...night,moonAlt:-.1},190,148)
    const empty=hidden.toDataURL()
    drawSky(hidden,{...night,moonAlt:0})
    assert(hidden.toDataURL()===empty, 'moon disappears at the horizon')
    assert(sample(full,154,43)[0]>100, 'visible full moon')
    sky({...night,moonAlt:.54,moonSide:-1,phase:.24*Math.PI},190,148)
    for (let i=0;i<8;i++) {
      const c=canvas(64,64)
      drawMoon(c, i*Math.PI/4)
      assert(sample(c,0,0)[3]===0,'transparent corners')
      const mean = x => [19,24,29,34,39,44].reduce((sum,y)=>sum+sample(c,x,y)[0],0)/6
      const left=mean(16), right=mean(48)
      if (i===2) assert(left<55 && right>left*3,'first quarter')
      if (i===4) assert(left>90 && right>90,'phase icon stays full during a lunar eclipse')
      if (i===6) assert(left>right*3 && right<55,'third quarter')
    }
  })
  assert.deepEqual(errors, [])
  if (process.argv.includes('--preview')) console.log((await page.screenshot({scale:'css',type:'jpeg', quality:94})).toString('base64'))
  else console.log('Sky, lunar phases, horizon, eclipses and texture redraw passed')
} finally {
  await browser.close()
}
