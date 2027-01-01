import { test } from './game-session'
import { play } from './play'
test('E11 · 月相放映場', async ({ page }) => {
  const { start, hit, slide, won } = play(page)
  await start('E11a')
  await hit('月球位置 2', '拍照', '月球位置 6', '拍照')
  await won()
  await start('E11b')
  await hit('朔 · 靠太陽')
  await slide('離開交點的偏移', 0)
  await hit('收藏底片', '望 · 背太陽', '收藏底片')
  await slide('離開交點的偏移', -1)
  await hit('收藏底片')
  await won()
  await start('E11c')
  await hit('移到第 6 晚', '接上底片')
  await won()
})
