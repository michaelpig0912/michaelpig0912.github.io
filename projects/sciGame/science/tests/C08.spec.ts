import { test, expect } from './game-session'
import { play } from './play'
test('C08 · 彩光快線', async ({ page }) => {
  const { start, hit, slide, won, stage } = play(page)
  await start('C08a')
  await hit('乙 · 較大色散', '甲 · 較小色散')
  await slide('光路轉盤', 12)
  await hit('送入狹縫')
  await won()
  await start('C08b')
  await hit('紅燈', '綠燈', '左紅', '右綠', '亮燈')
  await won()
  await start('C08c')
  await slide('近端等候', 2)
  await hit('發送雙閃光')
  await expect(stage).toContainText('0 秒')
  await hit('同步校時')
  await won()
})
