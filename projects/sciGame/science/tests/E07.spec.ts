import { test } from './game-session'
import { play } from './play'
test('E07 · 斷崖拼圖', async ({ page }) => {
  const { start, hit, slide, won } = play(page)
  await start('E07a')
  await slide('右岸移動', -29)
  await hit('接合兩岸')
  await won()
  await start('E07b')
  await hit(
    '1 斷層切開',
    '2 下層沉積',
    '2 斷層切開',
    '4 魚化石層沉積',
    '3 最上層覆蓋',
    '4 斷層切開',
    '重播地史',
  )
  await won()
  await start('E07c')
  await hit('樹葉')
  await slide('接觸面下方有幾層', 1)
  await hit('補回缺頁')
  await won()
})
