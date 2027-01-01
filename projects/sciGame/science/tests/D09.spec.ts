import { test } from './game-session'
import { play } from './play'
test('D09 · 回收場大改造', async ({ page }) => {
  const { start, hit, slide, won } = play(page)
  await start('D09a')
  await hit(
    '測試樣品',
    '交付工件',
    'PP',
    '測試樣品',
    '交付工件',
    '熱固樹脂',
    '一次固化成形',
    '測試樣品',
    '交付工件',
  )
  await won()
  await start('D09b')
  for (const p of ['修復', '拒用', '回收', '重複用', '減量']) await hit(p, '放行這一批')
  await won()
  await start('D09c')
  await hit('耐用 9 枚')
  await slide('周轉次數', 12)
  await hit('開始供餐')
  await won()
})
