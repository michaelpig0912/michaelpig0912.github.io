import { test } from './game-session'
import { play } from './play'
test('D03 · 鏽蝕偵探', async ({ page }) => {
  const { start, hit, slide, won } = play(page)
  await start('D03a')
  await hit('乙', '丁', '快轉十天', '拍下對照')
  await won()
  await start('D03b')
  await hit('鋅')
  await slide('補片規格', 2)
  await hit('播放海風', '巡查鐵門')
  await won()
  await start('D03c')
  for (const p of [
    ['鎂', '鋅'],
    ['鋅', '鐵'],
    ['鐵', '銅'],
  ])
    await hit(...p, '查看對戰紀錄')
  await hit('1 鐵', '2 鎂', '2 鐵', '4 鋅', '3 銅', '4 鐵', '發表排名')
  await won()
})
