import {chromium} from 'playwright-core'
import {createServer} from 'node:http'
import {once} from 'node:events'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {staticHandler} from '../orbit-lab/tools/serve.mjs'
const dir='build-cache/art/'
await mkdir(dir,{recursive:true})
const server=createServer(staticHandler('build-cache/pages/sideProject/sciGame')).listen(0,'127.0.0.1')
await once(server,'listening')
const browser=await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'})
const errors=[]
try{
 for(const density of [1,1.25,1.5,2,2.625,3]){
  const page=await browser.newPage({viewport:{width:870,height:830},reducedMotion:'reduce',deviceScaleFactor:density})
  page.on('pageerror',e=>errors.push(e.message.slice(0,160)))
  await page.goto('http://127.0.0.1:'+server.address().port+'/#A01a')
  const f=page.frames().find(frame=>frame.parentFrame())
  await f.locator('.quest').waitFor()
  await page.locator('#actions button').nth(1).click()
  await f.locator('#dialog[open]').waitFor()
  if(density===1)await page.screenshot({path:dir+'journal.png'})
  const r=await f.evaluate(async()=>{
    const {pic,bake,token,journal}=Arcade.pixel
    const ids=['malt','wire','daphnia',...Arcade.bio.games.map(x=>x.id)]
    const issues=[]
    const body=document.createElement('div')
    body.style='background:#fff9e6;position:fixed;inset:0;display:grid;grid-template-columns:repeat(9,1fr);grid-auto-rows:90px;z-index:99;color:#352445'
    document.querySelector('#dialog').close()
    document.body.append(body)
    for(const id of ids){
      const source=bake(28,28,q=>q.move(5,5,()=>{
        if(['A02','A15','B14','malt','wire','daphnia'].includes(id))token(q,9,9,id)
        else journal(q,id)
      }))
      const data=source.getContext('2d').getImageData(0,0,28,28).data
      let left=28,right=0,top=28,bottom=0
      for(let j=0;j<28;j++)for(let i=0;i<28;i++)if(data[(i+28*j)*4+3]){
        left=Math.min(i-5,left);right=Math.max(i-5,right);top=Math.min(j-5,top);bottom=Math.max(j-5,bottom)
      }
      const cell=document.createElement('div')
      cell.style='display:flex;align-items:center;justify-content:center;flex-direction:column;gap:4px;font-size:15px'
      cell.innerHTML=pic(id,56)+'<span>'+id+'</span>'
      body.append(cell)
      for(const n of [35,36,37,40,56]){
        const px=Math.round(n*devicePixelRatio),k=Math.floor(px/16),x=Math.round((px-k*18)/2)
        if(x+left*k<0||x+(right+1)*k>px||x+top*k<0||x+(bottom+1)*k>px)issues.push([id,n,left,right,top,bottom])
      }
    }
    const images=[...body.querySelectorAll('img')]
    await Promise.all(images.map(i=>i.decode()))
    return {count:images.length,unique:new Set(images.map(img=>img.src)).size,issues}
  })
  if(density===1)await page.screenshot({path:dir+'icons.png'})
  if(r.issues.length||r.count!==r.unique)errors.push([density,r.count,r.unique,r.issues.slice(0,5)])
  console.log(density,r.unique,'unique icons',r.issues.length,'edge losses')
  await page.close()
 }
 console.log(JSON.stringify(errors).slice(0,700))
 assert.equal(errors.length,0)
}finally{await browser.close();server.close()}
