import { test } from './game-session'
import { play } from './play'
test('D04 · 爐火守門員', async ({ page }) => {
  const { start, hit, won, press } = play(page)
  await start('D04a')
  await press('移交一批氧', 2)
  await hit('右車氧化', '左車還原', '結清兩車')
  await won()
  await start('D04b')
  for (const name of ['燃料', '熱量', '氧氣']) await hit('關掉' + name, '檢查房間')
  await won()
  await start('D04c')
  for (const [i, cart] of ['鎂車', '鋅車', '鎂車'].entries()) {
    await hit(cart)
    await press('移交一批氧', 2 + i)
    await hit('放行')
  }
  await won()
})
