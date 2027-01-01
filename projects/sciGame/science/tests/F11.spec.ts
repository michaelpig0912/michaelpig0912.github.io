import { test } from './game-session'
import { play } from './play'
test('F11 · 供電值夜班', async ({ page }) => {
  const { start, hit, slide, won } = play(page)
  await start('F11a')
  await slide('基載', 17.9)
  await slide('燃氣', 14)
  await slide('風光', 9)
  await hit('送電')
  await won()
  for (const n of [1, 2, 3]) {
    await start('F11a', n + 1)
    await slide('基載', Number((17.9 - n / 2).toFixed(1)))
    await slide('燃氣', 14 + n)
    await slide('風光', 9 - n * 0.5)
    await hit('送電')
    await won()
  }
  await start('F11b')
  await slide('白天充入', 5)
  await hit('等到日落')
  await slide('夜間放出', 4)
  await hit('點亮夜市')
  await won()
  await start('F11c')
  await hit('燃氣', '需量反應', '風場', '完成調度')
  await won()
})
