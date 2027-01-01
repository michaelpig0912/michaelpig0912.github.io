import { test } from './game-session'
import { play } from './play'
test('E08 · 石頭轉生站', async ({ page }) => {
  const { start, hit, won } = play(page)
  await start('E08a')
  for (const step of ['64%', '0.2%', '92%', '23%']) await hit(step, '取回紀錄')
  await won()
  await start('E08b')
  await hit('冷卻取樣', '乙', '保溫慢冷', '冷卻取樣', '交付對照組')
  await won()
  await start('E08c')
  await hit('風化侵蝕', '沉積固結')
  await won()
})
