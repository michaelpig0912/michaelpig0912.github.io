import { test } from './game-session'
import { play } from './play'
test('X05 · 候鳥日曆', async ({ page }) => {
  const { start, hit, slide, won } = play(page)
  await start('X05a')
  await slide('同時照到兩地', 40)
  await slide('雪面反射率', 80)
  await hit('記下融雪日')
  await won()
  await start('X05b')
  await hit('昆蟲', '開花')
  for (const [k, d] of [6, 4, 1].entries()) {
    await hit(['早期', '中期', '近期'][k])
    for (let i = 8; i < 8 + d; i++) await hit('框選第 ' + i + ' 天')
    await hit('記錄這段')
  }
  await hit('選近期')
  await slide('重疊天數', 1)
  await hit('送出日曆')
  await won()
  await start('X05c')
  await hit('早花草甸 2', '中花林地 3', '設監測器 1', '守護候鳥')
  await won()
})
