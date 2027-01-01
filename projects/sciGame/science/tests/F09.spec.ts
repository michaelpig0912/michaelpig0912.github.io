import { test } from './game-session'
import { play } from './play'
test('F09 · 會呼吸的校園', async ({ page }) => {
  const { start, hit, slide, won } = play(page)
  await start('F09a')
  await hit(
    '滯洪池 · 4',
    '校地 1',
    '草地 · 2',
    '校地 2',
    '校地 3',
    '透水磚 · 1',
    '校地 4',
    '校地 5',
    '校地 6',
    '模擬降雨',
    '驗收校園',
  )
  await won()
  await start('F09b')
  await slide('步行人數', 6)
  await slide('共乘車數', 3)
  await hit('校門放行')
  await won()
  await start('F09c')
  await slide('樹冠 每區 2 點', 3)
  await slide('省電照明 每區 1 點', 5)
  await hit('送出校園提案')
  await won()
})
