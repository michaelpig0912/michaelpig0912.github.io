import { test } from './game-session'
import { play } from './play'
test('E12 · 四季星球號', async ({ page }) => {
  const { start, hit, slide, won } = play(page)
  await start('E12a')
  await hit('銀河系', '放大鏡頭', '太陽', '放大鏡頭', '地球', '投遞郵件')
  await won()
  await start('E12b')
  for (const i of [1, 3, 0, 2]) {
    await slide('軌道', i + 1)
    await hit(['極稀薄的外氣層', '濃密二氧化碳', '主要是氮和氧', '稀薄二氧化碳'][i], '傳送紀錄')
  }
  await won()
  await start('E12c')
  await hit('六月至')
  await slide('地軸傾角', 23.5)
  await slide('兩站緯度', 30)
  await hit('接收兩站訊號')
  await won()
})
