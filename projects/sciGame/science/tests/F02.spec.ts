import { test } from './game-session'
import { play } from './play'
test('F02 · 遠山送電所', async ({ page }) => {
  const { start, hit, slide, won } = play(page)
  await start('F02a')
  await slide('發電端升壓', 2)
  await slide('港口降壓', 2)
  await hit('接上港口')
  await won()
  await start('F02b')
  await hit('海線 8 段')
  await slide('導線截面', 4)
  await hit('鋪設電網')
  await won()
  await start('F02c')
  await hit('移動 2 A', '移動 6 A', '確認班表')
  await won()
})
