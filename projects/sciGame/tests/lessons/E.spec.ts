import {test} from './game-session'
import {play} from './play'
const seed=Number(process.env.SCENE||1)
const letters=['a','b','c']
test('推力與滑行，終速為零',async({page})=>{
  const {start,hit,press,won}=play(page)
  for(const [i,m] of letters.entries()){
    const x=6+2*((seed-1)%3)
    await start('E1'+m,seed)
    await hit('右推 →')
    await press('滑行',x/(i===2?1:2)-1)
    await hit('← 左推')
    await won()
  }
})
test('吊貨拉力、繩長與等功',async({page})=>{
  const {start,hit,slide,won,message}=play(page)
  const load=120+((seed-1)%3)*40,h=2+((seed-1)%3)
  const lift=async(n:number)=>{
    await hit(n+' 段')
    await slide('拉力',load/n)
    await slide('拉繩長度',h*n)
    await hit('起吊')
  }
  for(const [i,m] of letters.entries()){
    await start('E2'+m,seed)
    await lift(i===1?2:1)
    if(i===2){await message('記下一種吊法');await lift(4)}
    await won()
  }
})
test('並聯通斷與兩種斷點',async({page})=>{
  const {start,hit,won,message}=play(page)
  await start('E3a',seed)
  await hit(seed%2?'只有甲亮':'只有乙亮','接通測試')
  await won()
  for(const m of ['b','c']){
    const name=['甲','乙'][(seed+(m==='c'?0:1))%2],part=m==='b'?'燈泡':'導線'
    await start('E3'+m,seed)
    await hit(name+part,'送出維修')
    await message('先記下')
    await hit(name+'支路','支路電流',part+'電壓','送出維修')
    await won()
  }
})
test('露頭、斷層、時序未定',async({page})=>{
  const {start,hit,slide,won,nth}=play(page)
  await start('E4a',seed)
  await slide('右側高度修正',[-1,1,-2,2][(seed-1)%4])
  await hit('對照化石')
  await won()
  await start('E4b',seed)
  const seq=['砂岩沉積','頁岩沉積']
  await hit(...(seed%2?seq:seq.reverse()),'斷層發生','凝灰岩形成','核對地史')
  await won()
  await start('E4c',seed)
  await nth('未定',0);await nth('較早',1);await nth('較晚',2)
  await hit('核對地史')
  await won()
})
test('海溝、震央、缺測',async({page})=>{
  const {start,hit,won,nth}=play(page)
  for(const [i,m] of letters.entries()){
    await start('E5'+m,seed)
    await hit('震央')
    if(i)await hit('海溝','火山')
    const nums=[[0,1,2],[2,1,0],[1,2,2],[0,1,0]][(seed-1)%4]
    for(const [j,n] of nums.entries())await nth(i===2&&j===seed%3?'待補測':['北','中','南'][n],j)
    await hit('提交邊界圖')
    await won()
  }
})
test('地月相對位置與日期預測',async({page})=>{
  const {start,hit,slide,won}=play(page)
  for(const [i,m] of letters.entries()){
    await start('E6'+m,seed)
    if(i===2)await hit(['上弦月','虧凸月','殘月','眉月','滿月','下弦月','盈凸月','新月'][(seed-1)%8],'切回太空核對')
    else{
      await slide('月球位置',i?seed%2?6:2:[3,1,5,7,4][(seed-1)%5])
      await hit('放映月相')
    }
    await won()
  }
})
