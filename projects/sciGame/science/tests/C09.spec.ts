import { test } from './game-session'
import { play } from './play'
test('C09 · 冰棒最後一站', async ({ page }) => {
  const { start, hit, slide, won } = play(page)
  await start('C09a')
  await hit('隔熱層 · 傳導', '發車', '保存對照')
  await won()
  await start('C09b')
  await hit('隔熱層 · 傳導', '關車廂 · 對流', '發車')
  await slide('開始融化', 4.6)
  await hit('簽收冰棒')
  await won()
  await start('C09c')
  await slide('套環溫度變化', 17)
  await hit('試轉套環')
  await won()
})
