// Render a before/after contact sheet from the actual cover painters.
// Supply the old lobby HTML exported from the website's source branch.
import {chromium} from '../science/node_modules/playwright/index.mjs'
import {pathToFileURL} from 'node:url'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const before=process.argv[2]||'build-cache/release-cover-before.html'
const dir='preview'
await mkdir(dir,{recursive:true})
const browser=await chromium.launch()
const page=await browser.newPage({viewport:{width:1096,height:742},locale:'zh-TW',reducedMotion:'reduce'})
try{
 const samples=[]
 const names=['A02','wire','orbit','A08','E1','tide']
 for(const path of [before,'build-cache/pages/sideProject/sciGame/index.html']){
  await page.goto(pathToFileURL(path).href)
  await page.waitForSelector('h1.ready')
  const data=await page.evaluate(async ids=>{
   document.body.replaceChildren()
   const canvases=ids.map(id=>{
     const c=Arcade.picture(id)
     c.style='width:81px;height:71px;padding:0;border:none;display:block;position:static;flex:none'
     document.body.append(c)
     return c
   })
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
   return canvases.map(c=>[c.toDataURL(),c.width,c.height,c.dataset.pixelScale])
  },names)
  for(const row of data)assert.deepEqual(row.slice(1),[81,71,'1'])
  samples.push(data)
 }
 await page.evaluate(async samples=>{
   document.head.replaceChildren()
   document.body.removeAttribute('style')
   document.body.replaceChildren()
   const style=document.createElement('style')
   style.textContent='*{box-sizing:border-box}body{background:#10172f;color:#fcf8e7;margin:0;font:16px/1.5 system-ui;padding:26px 32px}h1{font-size:28px;margin:0}header{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:18px}header span{color:#aec4db}main{display:grid;grid-template-columns:repeat(2,1fr);gap:20px 36px}section{display:grid;grid-template-columns:243px 243px;gap:5px 12px}h2{font-size:18px;margin:0 0 2px;grid-column:span 2;display:flex;justify-content:space-between;align-items:center}em{font-weight:500;color:#a3b1d1;font-size:14px;font-style:normal}b{font-size:15px;color:#aebcdd}b:last-of-type{color:#79e0af}img{display:block;width:243px;height:213px;image-rendering:pixelated}'
   document.head.append(style)
   document.body.innerHTML='<header><h1>窄版封面檢查</h1><span>81 × 71 格　每格 3 × 3 像素　同一瀏覽器等比放大</span></header><main></main>'
   const main=document.querySelector('main')
   for(const [i,[name,note]] of [['顯微鏡','目鏡和底座保留完整'],['水電工單','扳手不穿過桌面'],['日地月','太陽和軌道都在畫面內'],['葉片與陽光','收回太陽光線'],['月面推車','調整月面陰影的弧度'],['月牙潮池','傘頂和腳底留白']].entries()){
     const box=document.createElement('section')
     box.innerHTML='<h2>'+name+'<em>'+note+'</em></h2><b>修正前</b><b>修正後</b>'
     for(const source of samples){
      const img=new Image()
      img.src=source[i][0]
      box.append(img);await img.decode()
     }
     main.append(box)
   }
   await document.fonts.ready
 },samples)
 await page.screenshot({path:dir+'/pixel-comparison.png',fullPage:true})
 console.log('Six paired crops at 243 by 213 physical pixels')
}finally{await browser.close()}
