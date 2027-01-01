import { test, expect } from './game-session'
import { play } from './play'
test('B08 多處化石證據和原色遺傳', async ({ page }) => {
  const { hit, slide, start, won } = play(page)
  await start('B08a')
  for (const lab of ['淺海', '待查', '陸地']) await hit('轉岩塊', '比對外形', '查保存地點', lab, '貼上標籤')
  await won()
  await start('B08b')
  await hit('打開乙地')
  await slide('移動乙地', -1)
  await hit('乙地紀錄 4', '補回一格', '馬科甲', '馬科乙', '並列分支', '展出')
  await won()
  await start('B08c')
  for (let i = 0; i < 4; i++) await hit('開始覓食', '昆蟲 1', '昆蟲 5', '昆蟲 9', '讓倖存者繁殖')
  await won()
})
test('B09 檢索可保留多解、雙名會合、最近共用房間', async ({ page }) => {
  const { start, hit, won, message } = play(page)
  await start('B09a')
  await hit('拍步足', '六隻腳', '拍翅膀', '有翅', '封存候選')
  await won()
  await start('B09a', 4)
  await hit('拍步足', '八隻腳', '拍尾部', '被遮住，兩邊都留', '封存候選')
  await won()
  await start('B09b')
  await hit('打開雙名', '北站大花', '南站大花', '合併這兩筆')
  await message('種小名不同')
  for (const [a, b] of [
    ['大花', '金紋'],
    ['斑點', '大花'],
    ['花臉', '小虎'],
    ['灰影', '月影'],
  ])
    await hit('北站' + a, '南站' + b, '合併這兩筆')
  await won()
  await start('B09c')
  await hit('種', '屬', '全員同住這層', '屬', '科', '全員同住這層')
  await won()
})

import { shuffle, range } from '../../半導體計劃/biology/src/lib/math'
test('B10 四種標本真照、宿主證據、真菌和發現史', async ({ page }) => {
  const { start, hit, won, stage } = play(page)
  await start('B10a')
  for (const i of shuffle(range(4), 391)) {
    await hit('1000×', '標本照片')
    const pic = stage.locator('img')
    await expect
      .poll(() => pic.evaluate((el: HTMLImageElement) => el.naturalWidth))
      .toBe([960, 500, 960, 500][i])
    await hit('構造模型', ['草履蟲', '水綿', '酵母', '細菌'][i], '貼標籤留影')
  }
  await won()
  await start('B10b')
  for (const id of shuffle(range(3), 529))
    await hit('微生物', '宿主反應', ['有益', '有害', '線索不足'][id], '投遞紀錄')
  await won()
  await start('B10c')
  for (const id of shuffle(range(3), 117))
    await hit('翻看第二張', ...[['酵母'], ['酵母', '麴菌（黴菌）', '乳酸菌'], ['蕈類']][id], '掛回招牌')
  await won()
  await start('B10d')
  for (const id of shuffle(range(3), 87))
    await hit(['早期的意外觀察', '跨領域合作', '使用的界線'][id], '補上缺頁')
  await won()
})

test('B11 繁殖構造與雨季展窗', async ({ page }) => {
  const { start, hit, slide, won } = play(page)
  await start('B11a')
  for (const i of shuffle(range(4), 521)) {
    await hit(i < 2 ? '繁殖期' : '後期')
    if (i === 1) await hit('翻到葉背', '放大一堆', '再進一層')
    await hit(['蘚苔植物', '蕨類植物', '裸子植物', '被子植物'][i])
  }
  await won()
  await start('B11b')
  for (const [i, p] of ['窗邊', '中排'].entries()) {
    await hit(p)
    await slide('水量', i + 1)
    await hit(
      '快轉到發芽',
      '子葉',
      i ? '兩枚子葉' : '一枚子葉',
      '根系',
      i ? '明顯主根' : '鬚根',
      i ? '雙子葉' : '單子葉',
    )
  }
  await won()
})

test('B12 七櫃證據、六個脊椎動物、窄閘改造', async ({ page }) => {
  const { start, hit, slide, won, message, panel } = play(page)
  await start('B12a')
  for (const i of shuffle(range(7), 431))
    await hit(
      '細部',
      '留一張',
      ['刺絲胞動物', '扁形動物', '線形動物', '環節動物', '軟體動物', '節肢動物', '棘皮動物'][i],
    )
  await won()
  await start('B12b')
  for (const i of [0, ...shuffle([1, 2, 4, 5], 115), 3])
    await hit('體表', '育幼', ['哺乳類', '鳥類', '爬蟲類', '哺乳類', '魚類', '兩生類'][i])
  await won()
  await start('B12c')
  await hit('參考魚形', '圓頭')
  await slide('船寬', 3)
  await slide('尾部過渡', 2)
  await hit('出發比賽')
  await expect(panel).toContainText('第 2 段')
  await hit('出發比賽')
  await message('過不了閘門')
  await slide('船寬', 2)
  await hit('出發比賽')
  await won()
})
