import {test,expect} from './game-session'
import {play} from './play'
const seed=Number(process.env.SCENE||1)
const letters=['a','b','c']
test('額定功率、時段與累積電量',async({page})=>{
 const {start,hit,won}=play(page)
 for (const [i,m] of letters.entries()){
   await start('F1'+m,seed)
   await hit('照明18 時','照明19 時','照明20 時','照明21 時')
   if(i===2)await hit('低功率','加熱器18 時','加熱器19 時')
   else{
     await hit('風扇18 時')
     if(i)await hit('風扇19 時','幫浦20 時')
   }
   await hit('確認供電')
   await won()
 }
})
test('磁極反轉與限次配送',async({page})=>{
  const {start,scope,hit,won}=play(page)
  for(const [i,m] of letters.entries()){
    await start('F2'+m,seed)
    let x=2,magnet=i===1?1:(seed-1)%2
    const d=seed%2?1:-1
    for(const mark of i===2?[2+2*d,2-d,2]:[2+(i===0?2:1)*d]){
      while(mark!==x){
        const dir=Math.sign(mark-x)
        await hit((dir===1?1-magnet:magnet)?'順時針':'逆時針')
        if(i===1)await hit(dir===1?'向右':'向左')
        await hit('送出脈衝')
        x+=dir
        if(i===2)magnet=1-magnet
        if(mark!==x||i===2&&x!==2)await expect(scope('送出脈衝')).toBeEnabled()
      }
    }
    await won()
  }
})
test('平移與轉向，分開圈選地面積水',async({page})=>{
  const {start,hit,won,stage}=play(page)
  for(const [i,m] of letters.entries()){
    await start('F3'+m,seed)
    await stage.getByRole('button',{name:/14:10/}).click()
    if(i)await stage.getByRole('button',{name:/14:20/}).click()
    const mark=async(n:number)=>hit('ABCDE'[n%5],String(1+Math.floor(n/5)))
    await mark(12+[1,5,-1,-5][(seed-1)%4])
    if(i===2){await hit('積水感測器');await mark([0,4,20,24][(seed-1)%4])}
    await hit('送出預報')
    await won()
  }
})
test('潮位單窗與兩次不同低潮',async({page})=>{
  const {start,hit,slide,won,message}=play(page)
  for(const [i,m] of letters.entries()){
    await start('F4'+m,seed)
    const t=2+(seed-1)%3+[0,1,3][i]
    await slide('開始攝影',t)
    await hit('預約拍攝')
    if(i===2){
      await hit('預約拍攝')
      await message('同一次低潮')
      await slide('開始攝影',t+12)
      await hit('預約拍攝')
    }
    await won()
  }
})
test('校園預算、溢流、樹蔭與用電排放',async({page})=>{
  const {start,hit,won}=play(page)
  for(const [i,m] of letters.entries()){
    await start('F5'+m,seed)
    await hit('草地 · 1 點','校地 1','校地 2','校地 3','校地 4')
    if(i<2)await hit('校地 5')
    await hit('滯洪池 · 3 點','校地 6')
    if(i===2)await hit('校地 5')
    if(i)await hit('樹蔭 · 2 點','校地 7','校地 8')
    await hit('模擬降雨')
    await won()
  }
})
test('供需、低日照日、成本與排放點數',async({page})=>{
  const {start,hit,slide,won}=play(page)
  for(const [i,m] of letters.entries()){
    await start('F6'+m,seed)
    if(i===1)await hit('午班缺電')
    for(const [t,k] of ['早班','午班','晚班'].entries()){
      await hit(k)
      await slide('水力',[0,3,3][t])
      await slide('備用',[2+(seed-1)%3,i?4:0,4][t])
    }
    await hit('交接班表')
    await won()
  }
})
