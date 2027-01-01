import { test, expect } from './game-session'
import { play } from './play'
test('顯微鏡 4 個任務，含實際比例與四個角落', async ({ page }) => {
  const { hit, start, slide, won, press } = play(page)
  await start('A02a')
  await hit('裝複式鏡頭')
  await slide('焦距', 60)
  await hit('A', 'C', 'E', '拍照')
  await won()
  for (let n = 1; n <= 4; n++) {
    await start('A02b', n)
    await press(n % 2 ? '往左' : '往右', n === 1 ? 8 : 9)
    await press(n <= 2 ? '往上' : '往下', n === 2 ? 6 : 7)
    await hit('400×', '拍照')
    await won()
  }
  await start('A02c')
  await hit('統一照片比例')
  await slide('甲 標尺', -60)
  await slide('乙 標尺', -80)
  await hit('乙比較長')
  await won()
  await start('A02d')
  await hit('全景', '拍照')
  await won()
})
test('水蚤圖鑑可以跨遊戲解鎖，池塘四個任務', async ({ page }) => {
  const { hit, scope, start, won, nth } = play(page)
  await start('A02d')
  await hit('全景', '拍照')
  await won()
  await start('B14a')
  for (let i = 0; i < 2; i++) {
    if (i) await hit('小魚鏡頭')
    else await hit('慢動作')
    await expect
      .poll(() => page.frameLocator('#screen iframe').locator('.stage').textContent(), { intervals: [120], timeout: 7900 })
      .toContain('快拍！')
    await hit('拍照')
  }
  await hit('綠藻', '水蚤', '小魚')
  await won()
  await page.locator('#actions button').nth(1).click()
  await expect(page.frameLocator('#screen iframe').locator('.badge-line.got').filter({ hasText: '又見面了' })).toBeVisible()
  await start('B14b', 2)
  await hit('快轉')
  await won(8200)
  await start('B14c')
  await hit('從這天重走', '－小魚 25', '過一天', '過一天')
  await won()
  await start('B14d')
  for (let i = 1; i < 3; i++) {
    if (i === 2) await hit('組 2')
    await hit('拍分開', '讓牠們相遇', '拍相遇')
    for (const n of [0, 1]) await nth(i === 1 ? '受損' : '受益', n)
    await scope('收進觀察簿 ' + (i - 1) + '/2').click()
  }
  await won()
})
test('幼苗第二座、快拍對照、小獸換避暑地', async ({ page }) => {
  const { hit, start, won, press, message, nth } = play(page)
  await start('A15a', 2)
  await hit('長一天', '右燈')
  await press('長一天', 2)
  await hit('左燈')
  await press('長一天', 4)
  await hit('右燈')
  await press('長一天', 2)
  await hit('頂燈')
  await press('長一天', 2)
  await won()
  await start('A15b')
  for (const [a, b] of [
    ['含羞草遇碰觸', '0.5 秒'],
    ['豆科植物入夜', '1 小時'],
    ['橫放幼根', '6 小時'],
  ]) {
    await hit(a, b, '拍一組')
    await expect(page.frameLocator('#screen iframe').locator('.deck')).toContainText('6 / 6 張')
  }
  await hit('無刺激', '拍一組')
  await won()
  await start('A15c')
  await nth('石坡', 0)
  await hit('追蹤三次')
  await message('熱源換位置', 6000)
  await nth('河畔', 0)
  await nth('河畔', 1)
  await hit('追蹤三次')
  await won(6100)
})
test('紅血球兩個起點、血管、脈搏與淋巴', async ({ page }) => {
  const { start, hit, won, slide, stage, panel } = play(page)
  const route = [
    '右心房',
    '右心室',
    '肺動脈',
    '肺部微血管',
    '肺靜脈',
    '左心房',
    '左心室',
    '主動脈',
    '全身微血管',
    '大靜脈',
  ]
  for (const i of [0, 4]) {
    await start('A11a', i === 0 ? 1 : 2)
    for (let j = 1; j <= 10; j++) await hit('架在' + route[(i + j) % 10], '跟拍')
    await won()
  }
  await start('A11b')
  for (const name of ['魚尾鰭', '人體組織']) {
    await hit(name, '放大')
    for (const place of ['甲', '乙', '丙']) {
      await hit('路口 ' + place)
      if ((await stage.textContent())?.includes('一次一個')) break
    }
    await expect.poll(() => stage.textContent(), { intervals: [100] }).toContain('氧正在移動')
    await hit('拍照')
  }
  await won()
  await start('A11c')
  await slide('脈搏向右移', 8)
  await hit('合奏', '快節奏')
  await slide('脈搏向右移', 6)
  await hit('合奏')
  await won()
  await start('A11d')
  const targets = ['養分', '大部分氧', '防禦', '碎片', '離開微血管', '從組織間', '加入哪一層']
  for (let i = 0; i < 7; i++) {
    const s = await panel.locator('.mini-note').innerText()
    await hit(
      ['血漿', '紅血球', '白血球', '血小板', '組織液', '淋巴', '血漿'][
        targets.findIndex((k) => s.includes(k))
      ],
      '跟拍這一層',
    )
  }
  await won()
})
