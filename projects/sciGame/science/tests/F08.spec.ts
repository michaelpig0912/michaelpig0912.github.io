import { test } from './game-session'
import { play } from './play'
test('F08 · 海龜漂流記', async ({ page }) => {
  const { start, hit, slide, won } = play(page)
  await start('F08a')
  await slide('乙溫度', 24)
  await hit('乙樣本', '釋放探頭', '換鹽度對照')
  await slide('乙鹽度', 36)
  await hit('甲樣本', '釋放探頭')
  await won()
  await start('F08b')
  await hit('搭上海流', '往東游', '搭上海流', '順流漂', '搭上海流')
  await won()
  await start('F08c')
  await slide('洋流影響', 3)
  await hit('連接兩港')
  await won()
})
