import {test} from './game-session'
import {play} from './play'
import {shuffle} from '../../半導體計劃/biology/src/lib/math'
const seed=Number(process.env.SCENE||1)
const letters=['a','b','c']
test('守恆的邊界含集氣袋',async({page})=>{
  const {start,hit,slide,won}=play(page)
  const base=148+(seed%4)*4
  for(const [i,m] of letters.entries()){
    await start('D1'+m,seed)
    if(i)await hit(i===2?'放上秤盤':'密閉')
    await slide('預測最後秤重',base+(i===2?5:i?0:-2-2*(seed%3)))
    await hit('播放反應')
    await won()
  }
})
test('鐵鏽試片只改一個條件',async({page})=>{
  const {start,hit,won}=play(page)
  for(const [i,m] of letters.entries()){
    await start('D2'+m,seed)
    const dim=seed%2?'水分':'氧氣'
    await hit('甲'+dim,'乙'+dim,'甲'+['水分','氧氣','鹽分'][i],'經過八天',i===2?'甲鏽斑多':'乙鏽斑多','提交觀察')
    await won()
  }
})
test('導電和 pH 交叉證據',async({page})=>{
  const {start,hit,won}=play(page)
  for(const [i,m] of letters.entries()){
    await start('D3'+m,seed)
    const set=shuffle(i===0?[0,1]:i===1?[2,3]:[0,1,2,3],seed*13571)
    for(const [j,k] of set.entries()){
      await hit(['甲杯','乙杯','丙杯','丁杯'][j],i?'測 pH':'測導電')
      if(i===2&&k<2)await hit('測導電')
      await hit(['糖水','食鹽水','酸性液','鹼性液'][k])
    }
    await hit('完成分流')
    await won()
  }
})
test('等量雙向人流且三回合穩定',async({page})=>{
  const {start,hit,slide,won}=play(page)
  for(const [i,m] of letters.entries()){
    await start('D4'+m,seed)
    const L=seed%2?40:20,R=60-L+(i===2?10:0)
    await slide('甲往乙',i?R:4)
    await slide('乙往甲',i?L:4)
    await hit('發車三回合')
    await won()
  }
})
test('拆包、分流、耐重、重用次數',async({page})=>{
  const {start,hit,won}=play(page)
  for(const [i,m] of letters.entries()){
    await start('D5'+m,seed)
    if(i===2)await hit('硬箱','增加件數','確認出貨')
    else for(const k of shuffle(i?[3,4,1]:[0,1,2],seed*3001)){
      if(k===4)await hit('拆下紙套','紙類','塑膠')
      else await hit(['紙類','金屬','塑膠','複合專線'][k])
    }
    await won()
  }
})
test('水線、兩種水域、最大載重',async({page})=>{
  const {start,hit,slide,won,press}=play(page)
  for(const [i,m] of letters.entries()){
    await start('D6'+m,seed)
    const density=i===0?1:i===1||seed%2?1.2:1
    const n=i===2?Math.floor(((30+2*(seed%3))*5*density-60)/30):1+((seed-1)%3)
    await press('增加貨箱',n)
    await slide('預測吃水',(60+30*n)/(5*density))
    await hit('放船')
    await won()
  }
})
