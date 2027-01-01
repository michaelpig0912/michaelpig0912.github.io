import { test } from './game-session'
import { play } from './play'
import { clearing } from '../../半導體計劃/biology/src/model/flow'
import { meadow, estimate, recapture } from '../../半導體計劃/biology/src/model/sampling'
import { range, shuffle } from '../../半導體計劃/biology/src/lib/math'
test('B13 四個尺度、三種調查、兩季樣區資料', async ({ page }) => {
  const { start, hit, slide, won, message } = play(page)
  await start('B13a')
  for (const [main, second, third] of [
    ['瓢蟲', '小草', '野花'],
    ['小魚', '水蚤', '浮葉植物'],
  ])
    await hit(
      main + ' 1',
      '合照',
      '全部' + main,
      '合照',
      '全部' + second,
      '全部' + third,
      '合照',
      '環境資料',
      '合照',
    )
  await hit('小池塘', '草地', '森林', '河口', '合照')
  await won()
  await start('B13b')
  await hit('直接計數', ...range(6).map((n) => '鳥 ' + (n + 1)), '完成點名', '樣區取樣')
  const ids = [0, 5, 11, 14, 19],
    delta = estimate(meadow(1), ids).bias,
    re = recapture(1, 1)
  await hit(
    ...ids.map((i) => '樣區 ' + (i + 1)),
    '揭開全圖',
    ['低估', '相同', '高估'][Math.sign(delta) + 1],
    '交出比較',
    '標記再捕',
    '重捕一次',
    '估計魚數',
  )
  await message('沒有重捕')
  await hit(
    '資料不足，重抽',
    '重捕一次',
    ...re.ids.flatMap((v, i) => (v < re.marked ? ['重捕魚 ' + (i + 1)] : [])),
    '估計魚數',
    '收進調查簿',
  )
  await won()
  await start('B13c')
  await hit('西草地', '東草地', '記下兩站', '下一季', '記下兩站', '族群帳本', '移入減移出')
  await slide('新數量', 34)
  await hit('送出調查')
  await won()
})
test('B15 碳與能量分流、濃度換算、演替情境', async ({ page }) => {
  const { start, hit, won, slide, message } = play(page)
  await start('B15a')
  await hit('植物', '取食者', '空氣 CO₂', '植物', '取食者')
  await message('沒有可以運送')
  await hit('殘體', '分解者', '空氣 CO₂')
  await won()
  await start('B15b')
  await hit('日光')
  await slide('取食份量', 70)
  await hit('散到環境', '封存能量帳')
  await slide('取食份量', 35)
  await hit('散到環境', '封存能量帳')
  await won()
  await start('B15c')
  for (const i of shuffle(range(3), 133)) {
    await hit('留存證據', '各營養階層', '每克濃度', '留存證據')
    if (i < 2) await hit('個體累積')
    if (i === 0) await hit('跨層放大')
    await hit('核對警報')
  }
  await won()
  await start('B15d')
  for (const n of [0, 1]) {
    const event = clearing(1, n)
    const seat = event.place ? '乙地再受擾' : '甲地再受擾'
    for (const y of [event.year - 1, event.year, 10]) {
      await slide('第幾年', y)
      await hit('拍下這年')
    }
    await hit(seat, '放進相簿')
  }
  await won()
})
