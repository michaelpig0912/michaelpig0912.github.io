// Generate the public bookmark list from the same routing table as the lobby.
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
import {rows as courses} from './catalog.mjs'

process.chdir(fileURLToPath(new URL('..',import.meta.url)))
const root='https://michaelpig0912.github.io/sideProject/sciGame/'
const read=path=>JSON.parse(readFileSync('半導體計劃/biology/src/'+path,'utf8')).games
const tasks=new Map([...read('content/catalog.json'),...read('science/catalog.json')].map(g=>[g.id,g.missions]))
const island=JSON.parse(readFileSync('science/src/content/catalog.json','utf8')).games
const teachers=new Map(island.map(g=>[g.id,g.missions]))
const Arcade={lessons:courses}
runInNewContext(readFileSync('portal/courses.js','utf8'),{Arcade},{timeout:1000})
const {catalog,levels,courses:grades}=Arcade.library
const link=(title,slot)=>'['+title+']('+root+'#'+slot+')'
const standalone={
 wire:[['前後門的門鈴','bell'],['雙鑰匙保險箱','safe'],['兩層樓的樓梯燈','lamp']],
 malt:[['原味糖棒','classic'],['小葫蘆','gourd']]
}
const journeys = [['fab','一粒沙的千層樓',8],['compute','算到盡頭',7]]
function roundNames(name,count){
 const dir='半導體計劃/'+name+'/'
 const html=readFileSync(dir+'index.html','utf8')
 const names=[]
 for(const [,path] of html.matchAll(/<script src="(js\/[svwc]\d\w+\.js)"><\/script>/g)){
   const js=readFileSync(dir+path,'utf8')
   const warm=js.match(/G\.stages\[(\d+)\]\.warm\s*=\s*\{[\s\S]*?title:\s*'([^']+)'/)
   if(warm)names[+warm[1]].warm=warm[2]
   else names.push({stage:js.match(/G\.stages\.push\(\{[\s\S]*?name:\s*'([^']+)'/)[1]})
 }
 assert.equal(names.length,count)
 assert(names.every(m=>m.stage&&m.warm))
 return names
}
const halves=[
 ['國一上學期','grade7','A'],['國一下學期','grade7','B'],
 ['國二上學期','grade8','C'],['國二下學期','grade8','D'],
 ['國三上學期','grade9','E'],['國三下學期','grade9','F'],
 ['跨領域課程','cross','']
]
let lines=['# 放學遊戲社課程索引','',
 '從[四個課程入口]('+root+')開始，或點下表中的關卡名稱進入指定任務。遊戲名稱會開啟該遊戲目前的進度。連結不會夾帶個人的操作或成績。','',
 '六學期和跨領域課程合計 98 款。[自然探險島]('+root+'science/) 收錄 92 款課堂遊戲的 269 關。27 款另有共 81 關的快玩版。同名遊戲在目錄只列一次。另有 6 款沿用自己的玩法。挑戰與自由探索分開保存，網址加上 `/free` 可直接開啟該關的探索模式，例如 '+link('顯微鏡自由探索','A02d/free')+'。','',
 '學期以本專案的課程對照為準。各校選書、授課順序和節次可能不同。']
let listed=0,missionCount=0
for(const [title,grade,term] of halves){
 const ids=grades[grade].filter(id=>term===''||catalog[id].group[0]===term)
 const hash=grade+(term?'-'+term:'')
 lines.push('','## '+link(title,hash)+'（'+ids.length+' 款）','','| 單元 | 遊戲 | 直接進入關卡或活動內容 |','| --- | --- | --- |')
 for(const id of ids){
   const {unit,topic,group,title,hint}=catalog[id]
   const ms=tasks.get(id)||teachers.get(id)||[]
   const game=catalog[id]
   const alternate=game.long&&game.island!==id ?teachers.get(game.island):[]
   for(const m of alternate)assert.equal(Arcade.library.islandSlots.get(m.id)?.id,id)
   for(const m of ms)assert.equal(levels.get(m.id),id)
   const shortcuts=ms.length?ms.map(m=>link(m.name,m.id)):standalone[id]?.map(([name,sub])=>link(name,id+'/'+sub))
   const info=alternate.length?'快玩版　'+shortcuts.join('、')+'<br>課堂版　'+alternate.map(m=>link(m.name,m.id)).join('、'):shortcuts?.join('、')||(id==='orbit'?hint+' [下載 A4 定位卡]('+root+'orbit-lab/cards/orbit-cards.pdf)':hint)
   const course=term?link(unit,grade+'-'+group):unit||topic
   lines.push('| '+course+' | '+link(title,id)+' | '+info+(journeys.some(j=>j[0]===id)?' '+link('直接選關',id+'/stages'):'')+' |')
   listed++;missionCount+=ms.length+alternate.length
 }
}
assert.equal(listed,98);assert.equal(missionCount,350)
lines.push('','## 3D 旅程的 30 個單關入口','',
 '一站有兩種玩法。生活挑戰可以先玩，正式關也能直接進入。按遊戲名稱可接著上次旅程繼續，表內的連結會開啟練習，兩種紀錄分開儲存。')
for(const [id,name,count] of journeys){
 lines.push('','### '+link(name,id)+'　'+link('打開選關畫面',id+'/stages'),'',
  '| 順序 | 生活挑戰 | 正式關卡 |','| --- | --- | --- |')
 roundNames(name,count).forEach(({stage,warm},j)=>{
  const n=j+1
  lines.push('| '+n+' | '+link(warm,id+'/warm-'+n)+' | '+link(stage,id+'/main-'+n)+' |')
 })
 if(id==='fab') lines.push('','單獨練習針測時，以前六站各 70 分估算。單練封裝則用兩顆練習晶片。完整旅程會使用這一批實際的良率和切法。')
}
mkdirSync('docs',{recursive:true})
writeFileSync('docs/課程遊戲索引.md',lines.join('\n')+'\n')
console.log('已輸出 '+listed+' 款遊戲、'+missionCount+' 關的課程索引和兩條旅程的 30 個單關入口')
