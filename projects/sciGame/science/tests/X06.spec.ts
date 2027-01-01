import { test } from './game-session'
import { play } from './play'
test('X06 · 碳的捉迷藏', async ({ page }) => {
  const { start, hit, slide, won } = play(page)
  await start('X06a')
  await slide('反射短波', 10)
  await slide('二氧化碳吸收', 30)
  await hit('結算一回合')
  await won()
  await start('X06b')
  await hit('光合作用', '光合作用', '海洋吸收', '燃燒', '燃燒', '清點四庫')
  await won()
  await start('X06c')
  await slide('減少年排放', 4)
  await slide('增加年吸收', 2)
  await slide('增設遮蔭', 2)
  await hit('播放十年', '驗收第十年')
  await won()
})
