import { test, expect } from './game-session'
import { play } from './play'
test('E06 · 靜電躲避球', async ({ page }) => {
  const { start, hit, slide, won, press, surface } = play(page)
  await start('E06a')
  await press('電子　甲 → 乙', 3)
  await hit('放開氣球')
  await won()
  await start('E06b')
  for (const v of ['負電', '負電', '正電', '正電', '負電', '負電']) await hit(v, '前進一拍')
  await won()
  await start('E06c')
  await slide('紙片距離', 1)
  await hit('偏負', '嘗試吸起')
  await expect(surface.getByRole('slider', { name: '紙片距離' })).toHaveValue('5')
  await slide('紙片距離', 1)
  await hit('偏正', '嘗試吸起')
  await won()
})
