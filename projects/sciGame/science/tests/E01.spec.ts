import { test } from './game-session'
import { play } from './play'
test('E01 · 月球快遞', async ({ page }) => {
  const { start, hit, slide, won } = play(page)
  await start('E01a')
  await hit('右推 →', '右推 →', '滑行', '← 左推', '← 左推', '交付包裹')
  await won()
  await start('E01b')
  await hit('右推 →', '右推 →', '滑行', '滑行', '← 左推', '← 左推', '交付包裹')
  await won()
  await start('E01c')
  await slide('右車質量', 4)
  await slide('彈簧衝量', 4)
  await hit('同時放開', '確認回收')
  await won()
})
