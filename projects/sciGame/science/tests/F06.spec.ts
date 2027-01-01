import { test } from './game-session'
import { play } from './play'
test('F06 · 追風氣球號', async ({ page }) => {
  const { start, hit, slide, won } = play(page)
  await start('F06a')
  await slide('氮氣格數', 78)
  await slide('氧氣格數', 21)
  await hit('封存乾樣本')
  await slide('水氣', 3)
  await hit('帶上氣球')
  await won()
  await start('F06b')
  await slide('氣球高度', 12)
  await hit('標對流層頂')
  await slide('氣球高度', 20)
  await hit('採平流層', '回收探空儀')
  await won()
  await start('F06c')
  for (const [w, m, h] of [
    ['東北', 1, 1200],
    ['西南', 2, 800],
  ] as const) {
    await hit(w)
    await slide('水氣等級', m)
    await slide('雲底高度', h)
    await hit('放氣球', '標記雨區')
  }
  await won()
})
