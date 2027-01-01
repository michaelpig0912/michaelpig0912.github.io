import { test, expect } from './game-session'
import { play } from './play'
test('科展，圍欄位置、生命證據、盆栽變因', async ({ page }) => {
  const { start, hit, slide, won, nth } = play(page)
  await start('A01a')
  await hit('直尺 · cm', '暫停展示', '乙桌', '急救箱', '通知老師')
  await won()
  await start('A01b')
  await hit('感應鏡')
  await slide('觀察日', 4)
  await hit('種子', '有生命活動', '晶體', '還看不出來', '小蝸牛', '感應鏡 · 改變光線', '有生命活動')
  await won()
  await start('A01c')
  await nth('1 格', 1)
  for (let i = 0; i < 3; i++) await hit('觀察一回 ' + i + '/3')
  await hit('乙盆的葉片比甲盆多', '或許是光的影響')
  await won()
})
test('細胞描圖、顆粒和時間線', async ({ page }) => {
  const { start, hit, won, stage } = play(page)
  await start('A03a')
  await hit(
    '描不規則形',
    '細胞核',
    '細胞質',
    '細胞膜',
    '存下這張',
    '洋蔥表皮',
    '描方格',
    '細胞壁',
    '把膜和壁標為難分辨',
    '存下這張',
  )
  await won()
  await start('A03b')
  await hit('放大', '沒有拍到', '葉肉', '拍到綠色顆粒', '葉片表皮', '沒有拍到', '疊細胞壁')
  await won()
  await start('A03c')
  const tags = await stage.locator('svg > g').allTextContents()
  for (const [i, v] of ['1665', '1670', '1838', '1850'].entries()) {
    await hit(['甲', '乙', '丙', '丁'][tags.findIndex((t) => t.startsWith(v))], '釘上時間軸 ' + i + '/4')
  }
  await hit('草履蟲', '拍下證據', '葉片', '拍下證據')
  await won()
})
test('分子擴散混合、滲透和選擇性', async ({ page }) => {
  const { start, hit, slide, won, panel } = play(page)
  await start('A04a')
  await hit('打開隔板')
  for (let i = 0; i < 4; i++) {
    await expect
      .poll(() => panel.textContent(), { intervals: [50], timeout: 12500 })
      .toContain('進入拍攝範圍')
    await hit('定格')
    if ((await panel.textContent())?.includes('進入拍攝範圍')) break
    await hit('播放')
  }
  await hit('拍照')
  await won()
  await start('A04b')
  for (const v of [20, 50, 75]) {
    await slide('外液溶質濃度', v)
    await hit('拍下對照')
  }
  await hit('另一張膜', '水', '甲粒子', '放行')
  await won()
})
test('兩種組成路徑、行李中的元素和相片刻度', async ({ page }) => {
  const { start, hit, slide, won, stage } = play(page)
  for (const [i, path] of [
    ['心肌組織', '心臟', '循環系統', '人體'],
    ['葉肉組織', '葉片', '整株植物'],
  ].entries()) {
    await start('A05a', i + 1)
    for (const stop of path) await hit(stop, '接回鏡頭')
    await won()
  }
  await start('A05b')
  for (const [i, k] of ['葡萄糖', '三酸甘油酯', '蛋白質片段'].entries()) {
    await hit(k, '打開行李', '碳 C', '氫 H', '氧 O')
    if (i === 2) await hit('氮 N')
    await hit('封裝')
  }
  await won()
  await start('A05c')
  for (let loop = 0; loop < 4; loop++) {
    const label = await stage.textContent()
    const pos = ['樹蛙', '小水蚤', '細胞', '小顆粒'].findIndex((s) => label?.includes(s))
    await hit(['mm', 'mm', 'μm', 'nm'][pos])
    await slide('刻度', [40, 2, 50, 80][pos])
    await hit('接回照片')
  }
  await won()
})
