import { test } from './game-session'
import { play } from './play'
test('X01 · 倍率不見了', async ({ page }) => {
  const { start, hit, slide, won } = play(page)
  await start('X01a')
  await slide('照片倍率', 3)
  await slide('比例尺', 78)
  await hit('沖洗底片')
  await won()
  await start('X01b')
  for (const i of [5, 8, 10]) {
    await hit('變焦第 ' + i + ' 站')
    await slide('公尺指數', -i)
    await hit('拍攝樣本')
  }
  await won()
  await start('X01c')
  await hit('乙三')
  await slide('甲游標', 4)
  await slide('乙游標', 4)
  await hit('配對標本')
  await won()
})
