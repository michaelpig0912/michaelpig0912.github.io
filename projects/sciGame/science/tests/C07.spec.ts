import { test } from './game-session'
import { play } from './play'
test('C07 · 修復放映機', async ({ page }) => {
  const { start, hit, slide, won } = play(page)
  await start('C07a')
  await slide('底片到鏡頭', 15)
  await slide('鏡頭到銀幕', 30)
  await hit('開演')
  await won()
  await start('C07b')
  await slide('橫向置中', 2)
  await slide('縱向置中', 1)
  await hit('拍全景', '40×', '拍特寫')
  await won()
  await start('C07c')
  await hit('右上斜', '右上斜 Ⅱ', '點亮舞台')
  await won()
})
