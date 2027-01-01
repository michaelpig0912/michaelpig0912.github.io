import { test } from './game-session'
import { play } from './play'
test('X02 · 漫遊星系', async ({ page }) => {
  const { start, hit, slide, won } = play(page)
  await start('X02a')
  for (const i of [6, 7, 9]) {
    await slide('視野公尺指數', i)
    await hit('收進相簿')
  }
  await won()
  await start('X02b')
  for (const [lens, u] of [
    ['顯微鏡', 'μm'],
    ['空拍機', 'm'],
    ['衛星', 'km'],
  ])
    await hit(lens, u, '保留照片')
  await won()
  await start('X02c')
  await slide('每公尺代表百萬公里', 2)
  await slide('模型地月距離', 19.2)
  await hit('驗收走廊')
  await won()
})
