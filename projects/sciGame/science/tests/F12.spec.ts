import { test } from './game-session'
import { play } from './play'
test('F12 · 發電島議會', async ({ page }) => {
  const { start, hit, slide, won } = play(page)
  await start('F12a')
  await hit('風場', '岬角', '光電', '屋頂', '機組', '舊廠', '提送選址')
  await won()
  await start('F12b')
  for (const [i, q] of [2, 4, 4].entries()) {
    await hit('用風力 ' + [3, 1, 2][i])
    if (i === 1) await hit('用光電 4')
    await slide('使用燃料', q)
    await hit('供應這一班')
  }
  await won()
  await start('F12c')
  await slide('儲能組', 1)
  await slide('節電組', 2)
  await slide('燃氣組', 2)
  await hit('表決第一案')
  await slide('風光組', 2)
  await slide('儲能組', 2)
  await slide('燃氣組', 1)
  await hit('表決第二案')
  await won()
})
