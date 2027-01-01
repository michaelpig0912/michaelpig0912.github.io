import { test, expect } from './game-session'
import { play } from './play'
import { shuffle, range } from '../../半導體計劃/biology/src/lib/math'
test('兩種染色體數，體細胞和配子', async ({ page }) => {
  const { start, hit, won } = play(page)
  for (const seed of [1, 2]) {
    await start('B01a', seed)
    await hit('根尖分生區', '複製染色體')
    const names = ['A', 'B', 'C'].slice(0, seed + 1)
    for (let i = 0; i < 2; i++) for (const k of names) await hit('搬' + k + '1', '搬' + k + '2')
    await won()
    await start('B01b', seed)
    await hit('比較體細胞分裂')
    for (const k of names) await hit('選' + k + '1')
    await hit('乙親代')
    for (const k of names) await hit('選' + k + '2')
    await hit('讓兩份配子會合')
    await won()
  }
})
test('五島、花田兩季、卵與照護', async ({ page }) => {
  const { start, hit, won, press, slide } = play(page)
  await start('B02a')
  await hit(
    '草履蟲',
    '分裂生殖',
    '水螅',
    '出芽生殖',
    '渦蟲',
    '斷裂再生',
    '草莓',
    '營養繁殖',
    '斷尾蜥蜴',
    '修補原個體',
  )
  await won()
  await start('B02b')
  await press('營養器官', 3)
  await press('受精後的種子', 3)
  await hit('換季', '花圃 4', '六瓣苗', '受精後的種子', '查看收成')
  await won()
  await start('B02c')
  await hit('卵細胞', '蛋白', '蛋殼')
  const animals = ['蛙', '鳥', '哺乳動物']
  for (const [k, p] of [
    [2, 3, 1],
    [1, 2, 3],
    [1, 1, 4],
  ].entries()) {
    await hit(animals[k])
    for (const [i, v] of p.entries()) await slide(['尋偶', '產卵或生產', '照護'][i], v)
    await hit('交出班表 · 6/6')
  }
  await won()
})
test('傳粉、授粉和受精的差距、果實與種子', async ({ page }) => {
  const { start, hit, won, slide, panel } = play(page)
  await start('B03a')
  for (const [i, type] of ['昆蟲異花', '昆蟲自花', '風媒異花'].entries()) {
    await hit(type)
    if (i !== 2) await hit('轉 90°')
    await hit('花藥取粉', i === 1 ? '左柱頭' : '右柱頭', '出發')
    await expect(panel).toContainText(type + ' ✓')
  }
  await won()
  await start('B03b')
  await hit('快拍', '剖面模型')
  await slide('時間格', 9)
  await hit('快拍')
  await won()
  await start('B03c')
  for (const [n, k] of [
    [3, 2],
    [5, 3],
  ]) {
    await hit('子房')
    for (let i = 1; i <= n; i++) await hit('位置 ' + i)
    await hit('快轉到果實', '果實')
    for (const p of shuffle(range(n), 837).slice(0, k)) await hit('位置 ' + (p + 1))
    await hit('核對標記')
  }
  await won()
})
test('器官路線與胚胎發育剪輯', async ({ page }) => {
  const { start, hit, won } = play(page)
  await start('B04a')
  await hit(
    '睪丸',
    '輸精管',
    '激素',
    '睪丸',
    '血液',
    '卵巢視角',
    '配子',
    '卵巢',
    '輸卵管',
    '激素',
    '卵巢',
    '血液',
  )
  await won()
  await start('B04b')
  for (const film of ['排卵', '受精', '早期細胞分裂', '著床', '胎盤交換']) await hit(film, '接上這一格')
  await hit('播放成片', '補回缺格', '早期細胞分裂', '補回缺格')
  await won()
})
