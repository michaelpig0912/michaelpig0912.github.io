import { test } from './game-session'
import { play } from './play'
test('D10 · 香味研究社', async ({ page }) => {
  const { start, hit, won } = play(page)
  await start('D10a')
  await hit('碳氫化合物', '醇', '有機酸', '含碳無機物', '含碳無機物', '醇')
  await won()
  await start('D10b')
  await hit('CH₃COOH', 'HOCH₂CH₃', 'OH 和 H', '展出模型')
  await won()
  await start('D10c')
  await hit('脂肪酸鹽', '拿取粒子', '轉 1', '轉 2', '轉 6', '沖水')
  await won()
})
