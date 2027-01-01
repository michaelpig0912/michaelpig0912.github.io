import { test } from './game-session'
import { play } from './play'
test('F05 · 雨帶追蹤員', async ({ page }) => {
  const { start, hit, slide, won } = play(page)
  await start('F05a')
  await hit('15:10 紫', '港灣')
  await slide('預測框', 6)
  await hit('接上下一張')
  await won()
  await start('F05b')
  await slide('吹往角度', 150)
  await hit('送出水氣')
  await slide('吹往角度', 60)
  await hit('送出水氣')
  await won()
  await start('F05c')
  await hit('7 月', '8 月', '9 月', '調出個案', '地形', '雨量', '風 · 濱海鎮', '雨 · 林口坡', '完成個案')
  await won()
})
