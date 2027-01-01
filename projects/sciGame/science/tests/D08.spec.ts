import { test } from './game-session'
import { play } from './play'
test('D08 · 碰撞競速', async ({ page }) => {
  const { start, hit, slide, won } = play(page)
  await start('D08a')
  await slide('溫度檔位', 4)
  await hit('同時起跑', '比對紀錄')
  await won()
  await start('D08b')
  await slide('每邊分成', 2)
  await slide('預估時間', 30)
  await hit('切塊出貨')
  await won()
  await start('D08c')
  await slide('能量門檻', 3)
  await hit('同時起跑', '比對紀錄')
  await won()
})
