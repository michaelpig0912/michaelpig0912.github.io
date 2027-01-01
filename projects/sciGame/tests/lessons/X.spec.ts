import {test} from './game-session'
import {play} from './play'
const seed=Number(process.env.SCENE||1)
const letters=['a','b','c']
test('同一細胞三個倍率與尺度排序',async({page})=>{
  const {start,hit,slide,won}=play(page)
  for(const [i,m] of letters.entries()){
    await start('X1'+m,seed)
    const size=25+5*((seed-1)%3)
    if(i===2)await hit('原子 · 0.1 nm','細胞 · 25 μm','行星 · 1.2 萬 km','星系 · 10 萬光年','完成排序')
    else for(const k of i?[4,6,8]:[4]){
      await slide('移動紅線',85+size*k)
      await slide('實際長度',size)
      await hit('記下量測')
    }
    await won()
  }
})
test('兩段能源損耗與等電量比較',async({page})=>{
  const {start,hit,slide,won}=play(page),d=seed%2?1:2
  for(const [i,m] of letters.entries()){
    await start('X2'+m,seed)
    for(const k of i===2?[4,2]:[4]){
      await slide('能源投入',k*d)
      await slide('發電散熱',(k-1)*d)
      if(i)await slide('電器散熱',.2*d)
      await hit(k===4&&i===2?'記錄並換能源':'核對能量')
    }
    await won()
  }
})
test('食物高峰、異常年與候鳥花期',async({page})=>{
  const {start,hit,slide,won}=play(page)
  await start('X3a',seed)
  await slide('晚到天數',6+seed%3)
  await hit('記下發現')
  await won()
  await start('X3b',seed)
  await slide('觀測年',seed%2?3:4)
  await hit('變大','記下發現')
  await won()
  await start('X3c',seed)
  await hit('早花 ＋0 天','晚花 ＋6 天','送出配置')
  await won()
})
