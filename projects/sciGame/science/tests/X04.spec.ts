import { test } from './game-session'
import { play } from './play'
test('X04 · 離島不斷電', async ({ page }) => {
  const { start, hit, slide, won } = play(page)
  await start('X04a')
  await slide('風機', 1)
  await hit('試跑一天')
  await won()
  await start('X04b')
  await slide('先選容量', 8)
  for (const t of [5, 5, 4, 4]) {
    await slide(t === 5 ? '充電量' : '放電量', t)
    await hit('交班')
  }
  await won()
  await start('X04c')
  await hit('汰換風機', '加蓋光電', '節電', '低發電', '簽下一季合約')
  await won()
})
