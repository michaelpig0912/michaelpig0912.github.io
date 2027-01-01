import { test } from './game-session'
import { play } from './play'
test('E05 · 看不見的斷路', async ({ page }) => {
  const { start, hit, slide, won } = play(page)
  await start('E05a')
  await hit('甲燈', '接通驗證', '接上乙', '下一張工單', '都不亮', '接通驗證', '接上乙', '完成工單')
  await won()
  await start('E05b')
  await hit('量甲電流', '甲線 · 測', '甲燈 · 測', '換甲燈', '更換並試燈')
  await won()
  await start('E05c')
  await hit('12 V')
  await slide('替換電阻', 2)
  await hit('送出量測')
  await won()
})
