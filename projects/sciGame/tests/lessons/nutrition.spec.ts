import { test, expect } from './game-session'
import { play } from './play'
test('便當混合結果、背包組合', async ({ page }) => {
  const { start, hit, won } = play(page)
  await start('A06a')
  await hit('碘液卡', '蛋白質卡', '澱粉', '蛋白質', '貼回便當')
  await won()
  await start('A06b')
  await hit('水', '水', '脂質', '醣類', '礦物質', '出發')
  await hit('修補小屋', '水', '蛋白質', '蛋白質', '醣類', '出發')
  await hit('調節營地', '水', '維生素', '維生素', '蛋白質', '出發')
  await won()
})
test('酵素路線和條件比較', async ({ page }) => {
  const { start, hit, slide, won, panel } = play(page)
  await start('A07a')
  for (let i = 0; i < 4; i++) {
    const card = await panel.locator('.mini-note').innerText()
    const line = card.includes('分開的') ? '圓形組裝' : card.includes('三角長鏈') ? '三角拆件' : '圓形拆件'
    await hit(line, '送上輸送帶')
    if (i < 3) await expect(panel).toContainText('訂單 ' + (i + 2))
  }
  await won()
  await start('A07b')
  await slide('溫度', 4)
  await hit('畫出曲線')
  await slide('溫度', 2)
  await hit('畫出曲線', '胃裡的蛋白酶')
  await slide('酸鹼', 0)
  await hit('畫出曲線')
  await won()
})
test('糖的兩條去路，葉片對照，氣孔六時段', async ({ page }) => {
  const { start, hit, slide, won } = play(page)
  await start('A08a')
  for (const k of ['光量', '供水', '二氧化碳']) await slide(k, 3)
  await hit('開工 · 預計 3 份', '留下 0/2', '留下 1/2', '毛毛蟲吃 0/1')
  await won()
  await hit('跟著糖去大樹搬家公司')
  await expect(page.frameLocator('#screen iframe').locator('.head h2')).toContainText('甜味往哪送')
  await start('A08b')
  await hit('查看光照前紀錄', '揭開虛擬澱粉圖', '水不足', '揭開虛擬澱粉圖', '缺 CO₂', '揭開虛擬澱粉圖')
  await won()
  await start('A08c')
  await hit('半開', '半開', '半開', '半開', '關閉', '關閉')
  await won()
})
test('消化的顆粒與分子、消化液、腸壁', async ({ page }) => {
  const { start, hit, slide, won, panel, message } = play(page)
  await start('A09a')
  await hit('牙齒磨碎', '小腸', '試著吸收')
  await message('分子卡在通道口')
  await hit(
    '消化液作用',
    '試著吸收',
    '蛋白團',
    '胃',
    '胃攪拌',
    '消化液作用',
    '小腸',
    '消化液作用',
    '試著吸收',
  )
  await won()
  await start('A09b')
  await hit('唾液腺', '口腔', '胃腺', '胃', '肝臟的膽汁', '小腸', '胰液', '小腸')
  await hit('重播食物')
  await expect(panel).toContainText('重播食物 ✓')
  await hit('重播消化液')
  await expect(panel).toContainText('重播消化液 ✓')
  await hit('跟拍膽汁', '跟拍脂肪酶')
  await won()
  await start('A09c')
  await slide('乙的摺疊', 4)
  await hit('讓養分通過', '大腸回收', '由肛門排出')
  await won()
})
test('木質部和韌皮部方向、蒸散與吸水比較', async ({ page }) => {
  const { start, hit, slide, won, panel } = play(page)
  await start('A10a')
  await hit('根毛', '木質部', '葉脈與果實', '散生', '根毛', '木質部', '葉脈與果實')
  await won()
  await start('A10b')
  await hit(
    '成熟葉',
    '果實',
    '韌皮部',
    '發車',
    '儲藏期',
    '成熟葉',
    '儲藏根',
    '發車',
    '萌芽期',
    '儲藏根',
    '新芽',
    '發車',
  )
  await won()
  await start('A10c')
  await slide('乙枝風量', 0)
  await hit('開始比較')
  await expect(panel).toContainText('風量 ✓')
  await slide('乙枝風量', 1)
  await slide('乙枝濕度', 2)
  await hit('開始比較')
  await won()
})
