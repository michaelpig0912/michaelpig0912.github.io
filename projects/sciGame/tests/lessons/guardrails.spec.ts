import { test, expect } from './game-session'
import { play } from './play'
test('A13 落底不能算作有效反應，量測可以重新開始', async ({ page }) => {
  const { start, hit, panel, message } = play(page)
  await start('A13a')
  for (let i = 1; i <= 3; i++) {
    await hit('準備')
    await expect(panel).toContainText(i + ' · 未接住', { timeout: 7000 })
  }
  await hit('收進測量簿')
  await message('三次確實接住')
  await expect(panel).toContainText('0 次')
  await expect(page.frameLocator('#screen iframe').locator('.prize')).toHaveCount(0)
})
test('A13b 主動伸手需經脊髓傳下去', async ({ page }) => {
  const { start, hit, panel, message } = play(page)
  await start('A13b', 2)
  await hit('受器', '感覺神經', '大腦', '運動神經')
  await message('訊號斷掉了')
  await hit('脊髓', '運動神經', '肌肉')
  await expect(panel).toContainText('看到球伸手 ✓')
})
test('A16a 胸腔仍大但縮小時，不會認成吸氣', async ({ page }) => {
  const { start, hit, panel, slide, message, stage } = play(page)
  await start('A16a')
  await slide('橫膈下降', 10)
  await slide('肋骨上抬', 10)
  await slide('橫膈下降', 6)
  await expect(stage).toContainText('氣流出')
  await hit('拍下來')
  await message('變化方向')
  await expect(panel).not.toContainText('吸氣 ✓')
  await expect(stage).toContainText('靜止')
})
test('B03b 拍到外觀後再切剖面不會改掉已拍的視角', async ({ page }) => {
  const { start, hit, slide, message, won, panel } = play(page)
  await start('B03b')
  await slide('時間格', 9)
  await hit('快拍')
  await slide('時間格', 0)
  await hit('剖面模型', '快拍')
  await message('微觀細節')
  await expect(page.frameLocator('#screen iframe').locator('.prize')).toHaveCount(0)
  await expect(panel).toContainText('格 9 · 外觀')
  await hit('抽掉照片 2')
  await slide('時間格', 9)
  await hit('快拍')
  await won()
})
test('A14b 失敗後只留下試算，A18b 拉到底無法替代找恢復點', async ({ page }) => {
  const { start, hit, stage, slide, message } = play(page)
  await start('A14b')
  await hit('升糖素作用')
  await expect(stage.locator('polyline')).toHaveCount(2)
  await hit('胰島素作用')
  await expect(stage.locator('polyline')).toHaveCount(1)
  const trace = await stage.locator('polyline').first().getAttribute('points')
  expect(trace?.split(' ')).toHaveLength(4)
  await start('A18b', 2)
  await slide('記到第幾格', 15)
  await hit('補拍')
  await expect(stage).toContainText('已收 0 / 4')
  await start('A18c', 2)
  await hit('環境溫度', '活動量', '記下這兩條線')
  await message('調節紀錄')
})
test('B02b 種子序號不倒退，花圃有兩次替換預算', async ({ page }) => {
  const { start, hit, scope, press, panel, won } = play(page)
  await start('B02b')
  await press('營養器官', 3)
  await press('受精後的種子', 3)
  await hit('花圃 4', '受精後的種子')
  await expect(scope('花圃 4')).toContainText('4 瓣')
  await expect(scope('花圃 5')).toContainText('5 瓣')
  await hit('換季', '花圃 4', '花圃 5', '花圃 6')
  await expect(scope('花圃 6')).toContainText('6 瓣')
  await expect(panel).toContainText('0 格')
  await hit('六瓣苗', '受精後的種子', '營養器官', '查看收成')
  await won()
})
test('B05b 跨批不能拼湊同批反例，B07a 第三情境可以選基改品種', async ({ page }) => {
  const { start, hit, stage, won } = play(page)
  await start('B05b')
  for (let i = 1; i <= 30; i++) {
    await hit('第 ' + i + ' 袋')
    if (!(await stage.textContent())?.includes('黃 3　綠 1')) break
  }
  await hit('留一張', '換一批', '120', '留一張')
  await expect(page.frameLocator('#screen iframe').locator('.prize')).toHaveCount(0)
  await start('B07a', 3)
  await hit('市場', '保育站', '送交初案', '雹害', '試行區', '基改品種', '供應最多', '成本最高', '投下決定票')
  await won()
})

test('B13 任意種類都能當第一個個體，方框先選完才揭曉，第二局自然增加較多', async ({ page }) => {
  const { start, hit, slide, won, stage, panel } = play(page)
  await start('B13a')
  for (const [focus, b, c] of [
    ['野花', '瓢蟲', '小草'],
    ['水蚤', '小魚', '浮葉植物'],
  ]) {
    await hit(
      focus + ' 3',
      '合照',
      '全部' + focus,
      '合照',
      '全部' + b,
      '全部' + c,
      '合照',
      '環境資料',
      '合照',
    )
  }
  await hit('小池塘', '草地', '森林', '河口', '合照')
  await won()
  await start('B13b')
  await hit('直接計數', '鳥 1', '鳥 2', '鳥 3', '鳥 4', '鳥 5', '鳥 6', '完成點名', '樣區取樣', '樣區 1')
  await expect(panel).toContainText('尚未揭曉')
  await expect(stage.locator('circle')).toHaveCount(0)
  await start('B13c', 2)
  await hit('西草地', '東草地', '記下兩站', '下一季', '記下兩站', '族群帳本', '出生減死亡')
  await slide('新數量', 32)
  await hit('送出調查')
  await won()
})
