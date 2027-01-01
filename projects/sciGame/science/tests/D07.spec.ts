import { test } from './game-session'
import { play } from './play'
test('D07 · 雙向列車', async ({ page }) => {
  const { start, hit, slide, won } = play(page)
  await start('D07a')
  await slide('左往右', 20)
  await slide('右往左', 20)
  await hit('連發十班', '核對時刻表')
  await won()
  await start('D07b')
  await hit('左站增加 24', '往右', '連發十班', '核對時刻表')
  await won()
  await start('D07c')
  await slide('雙向加班倍率', 5)
  await hit('連發十班', '核對時刻表')
  await won()
})
