import { test } from './game-session'
import { play } from './play'
test('F03 · 磁力搬運站', async ({ page }) => {
  const { start, hit, slide, won, press } = play(page)
  await start('F03a')
  await hit('右端')
  await slide('線圈圈數', 2)
  await hit('吊起一箱')
  await won()
  await start('F03b')
  await press('開動一格', 2)
  await hit('向下')
  await press('開動一格', 6)
  await won()
  await start('F03c')
  await hit('靠近', '停住', '遠離')
  await won()
})
