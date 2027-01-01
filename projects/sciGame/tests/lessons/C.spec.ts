import {test, expect} from './game-session'
import {play} from './play'
import {shuffle} from '../../半導體計劃/biology/src/lib/math'
const seed=Number(process.env.SCENE||1)
const letters=['a','b','c']
test('密度表、體積差與三件金屬',async({page})=>{
  const {start,hit,won,message}=play(page)
  for(const [level,m] of letters.entries()){
    await start('C1'+m,seed)
    await hit('送出鑑定')
    await message('先量到質量')
    for(const i of shuffle([0,1,2],seed*7919).slice(0,level+1)){
      await hit('放上天平','浸入量筒',['鋁','鐵','銅'][i],'送出鑑定')
    }
    await won()
  }
})
test('色帶、展開時間、辨別濃淡',async({page})=>{
  const {start,hit,slide,won,stage}=play(page)
  for(const [i,m] of letters.entries()){
    await start('C2'+m,seed)
    await slide('起點離紙底',28)
    await hit('開始展開')
    await expect(stage.locator('line[stroke-dasharray="4 6"]').first()).toBeAttached()
    await hit('停下觀察')
    await hit(i?'筆 '+['甲','乙','丙'][(seed-1)%(i+1)]:'兩條',i?'比對墨跡':'清點色帶')
    await won()
  }
})
test('回聲與雙向距離',async({page})=>{
  const {start,hit,slide,won}=play(page)
  for(const [i,m] of letters.entries()){
    await start('C3'+m,seed)
    const v=i?[330,350,340][(seed-1)%3]:340
    const t=i?6+2*((seed-1)%5):10+2*((seed-1)%4)
    await hit('發出訊號')
    await slide('定位旗',t*v/20)
    if(i===2){await hit('藍旗 · 遠');await slide('定位旗',(t+8)*v/20)}
    await hit('確定位置')
    await won()
  }
})
test('凸透鏡實像與放大倍率',async({page})=>{
  const {start,hit,slide,won}=play(page)
  for(const [i,m] of letters.entries()){
    await start('C4'+m,seed)
    const f=(i===2?12:10)+2*((seed-1)%3)
    if(i)await slide('物距',1.5*f)
    await slide('透鏡到銀幕',(i?3:2)*f)
    await hit('放映底片')
    await won()
  }
})
test('對照包材、日照、最熱天氣',async({page})=>{
  const {start,hit,won}=play(page)
  for(const [i,m] of letters.entries()){
    await start('C5'+m,seed)
    await hit(i===1?'背陰':'保冷套','一起發車','驗收')
    await won()
  }
})
test('結構異構、方向與室溫物態',async({page})=>{
  const {start,hit,won,message}=play(page)
  const meth='碳 C × 2',carbon='碳 C × 1',o='氧 O × 1'
  await start('C6a',seed)
  await hit(meth,...(seed%2?[carbon,o]:[o,carbon]),'存下模型')
  await won()
  await start('C6b',seed)
  await hit(meth,carbon,o,'存下模型','轉個方向','存下模型')
  await message('連接關係還是一樣')
  await hit('拆開重排',meth,o,carbon,'存下模型')
  await won()
  await start('C6c',seed)
  for(const item of (seed%2?['液態','氣態']:['氣態','液態']))await hit(item,'貼上標籤')
  await won()
})
