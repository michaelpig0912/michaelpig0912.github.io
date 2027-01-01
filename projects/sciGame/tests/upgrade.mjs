// Feed Chrome a real earlier release, make saves through its UI, then update
// the same local origin while the old game document remains in the HTTP cache.
import {readFileSync} from 'node:fs'
import {once} from 'node:events'
import {createServer} from 'node:http'
import {chromium} from 'playwright-core'
import {staticHandler} from '../orbit-lab/tools/serve.mjs'
import assert from 'node:assert/strict'
const oldIndex=readFileSync(process.argv[2]||'build-cache/public-index.html')
const oldPlayer=readFileSync(process.argv[3]||'build-cache/public-pilot.html')
const live=staticHandler('build-cache/pages/sideProject/sciGame')
const requested=[]
let updated=false
const server=createServer((req,res)=>{
 if(req.url.startsWith('/games/pilot.html'))requested.push(req.url)
 if(updated)return live(req,res)
 const pilot=req.url.startsWith('/games/pilot.html')
 if(!pilot&&req.url!=='/')return res.writeHead(404).end()
 res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':pilot?'max-age=600':'no-store'})
 res.end(pilot?oldPlayer:oldIndex)
}).listen(0,'127.0.0.1')
await once(server,'listening')
const url='http://127.0.0.1:'+server.address().port+'/'
const browser=await chromium.launch(process.env.CHROME_BIN?{executablePath:process.env.CHROME_BIN}:{channel:'chrome'})
try{
 const p=await browser.newPage({locale:'zh-TW',reducedMotion:'reduce'})
 p.setDefaultTimeout(5500)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message.slice(0,100)))
 const f=p.frameLocator('#screen iframe')
 const button=name=>f.getByRole('button',{name,exact:true})
 const save=slot=>p.evaluate(slot=>JSON.parse(localStorage.getItem('after-school-arcade.pilot.v1.'+slot)||'{}'),slot)
 await p.goto(url+'#grade7')
 await p.locator('[data-id="A02"] .save').click()
 await p.goto(url+'#A02d')
 await button('全景').click()
 await button('拍照').click()
 await f.locator('.prize').waitFor()
 assert.equal((await save('A02d')).plays,1)
 await p.goto(url+'#A02a/free')
 await button('裝複式鏡頭').click()
 await p.goto(url+'#A15a')
 await button('長一天').click()
 await p.goto(url+'#wire/bell')
 await f.locator('#circuit-1').click()
 await p.locator('#actions button').last().click()
 const keys=['A02d','A02a/free','A15a','wire/bell']
 const before=await Promise.all(keys.map(save))
 assert(before.every(x=>x.save))
 assert.equal(await save('sound'),false)
 assert.deepEqual(requested,['/games/pilot.html'])
 updated=true
 await p.reload()
 await f.locator('#circuit-1[aria-pressed=true]').waitFor()
 assert.equal(requested.length,2)
 assert.match(requested[1],/^\/games\/pilot\.html\?v=[\da-f]+$/)
 assert.equal(await p.locator('#actions button').last().getAttribute('aria-pressed'),'false')
 await p.goto(url+'#A15a')
 await button('退一天').waitFor()
 assert(await button('退一天').isEnabled())
 await p.goto(url+'#A02a/free')
 await f.locator('.quest').waitFor()
 assert.equal(await button('裝複式鏡頭').getAttribute('aria-pressed'),'true')
 await p.goto(url+'#A02d')
 await f.locator('.prize').waitFor()
 assert.equal((await save('A02d')).plays,1)
 await p.goto(url+'#grade7')
 await p.locator('[data-id="A02"] .save[aria-pressed=true]').waitFor()
 assert.equal(await p.locator('[data-id="A02"] .progress').innerText(),'1 / 4 關')
 await p.goto(url+'#F6c')
 await f.locator('body[data-scene="F6"] .quest').waitFor()
 assert.deepEqual(errors,[])
 console.log('✓ 前一版快取、收藏、音效、單關開關、植物生長、顯微鏡挑戰及探索紀錄都能延續，並可進入國三下學期。')
}finally{await browser.close();server.close()}
