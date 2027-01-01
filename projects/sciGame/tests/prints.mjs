import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const browser = await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'})
const dir='build-cache/art/'
const url=pathToFileURL('build-cache/pages/sideProject/sciGame/index.html').href
const errors=[]
await mkdir(dir,{recursive:true})
try{
 const page=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'})
 page.on('pageerror',error=>errors.push(error.stack?.slice(0,365)))
 const snap=async name=>{
   await page.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))})
   await page.screenshot({path:dir+name+'.png'})
 }
 await page.goto(url)
 await snap('home')
 for(const key of ['grade7','grade8','grade9','cross']){
   await page.goto(url+'#'+key)
   await snap(key)
 }
 await page.setViewportSize({width:390,height:844})
 for(const key of ['grade7','grade7-B5','grade8','grade9','cross','']){
   await page.goto(url+'#'+key)
   await snap('phone-'+(key||'home'))
 }
 for(const [name,width,height,cols] of [['wide',236,133,5],['tall',116,151,9]]){
   const count=await page.evaluate(()=>Object.keys(Arcade.library.catalog).length)
   await page.setViewportSize({width:(width+4)*cols,height:Math.ceil(count/cols)*(height+23)})
   await page.evaluate(({width,height,cols})=>{
      const {catalog,courses}=Arcade.library
      document.body.replaceChildren()
      Object.assign(document.body.style,{display:'grid',gridTemplateColumns:'repeat('+cols+',1fr)',gap:'0'})
      for(const id of Object.values(courses).flat()){
        const block=document.createElement('div'),c=Arcade.picture(id)
        block.className='proof'
        Object.assign(c.style,{width:width+'px',height:height+'px'})
        Object.assign(block.style,{font:'12px/23px PingFang TC',width:width+'px',height:height+23+'px',overflow:'hidden',whiteSpace:'nowrap',textOverflow:'ellipsis'})
        block.append(c,document.createTextNode(id+' '+catalog[id].title))
        document.body.append(block)
      }
   },{width,height,cols})
   await snap(name)
   const missing=await page.evaluate(()=>[...document.querySelectorAll('.proof')].filter(el=>!el.firstChild.dataset.pixelScale).map(el=>el.innerText))
   console.log(name,count,'no drawing',missing)
   assert.deepEqual(missing,[])
 }
 console.log(errors.slice(0,4))
 assert.equal(errors.length,0)
}finally{await browser.close()}
