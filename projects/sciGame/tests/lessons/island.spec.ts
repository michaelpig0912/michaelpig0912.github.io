import { test, expect } from './game-session'
import { play } from './play'
import { citizenBatch } from '../../半導體計劃/biology/src/model/land'
import { range, shuffle } from '../../半導體計劃/biology/src/lib/math'
test('B16 林間廊道、引入種判斷和公民觀察', async ({ page }) => {
  const { start, hit, won } = play(page)
  await start('B16a')
  await hit('西林', '林帶', '東林', '確認保護區', '重畫', '西林', '溪谷', '沙洲', '確認保護區')
  await won()
  await start('B16b')
  for (const i of shuffle(range(3), 177))
    await hit(
      '數量變化',
      i === 2 ? '體色照片' : '競爭調查',
      ['優先防堵擴散', '暫無危害，例行觀察', '原因未明，加做對照'][i],
      '派出小隊',
    )
  await won()
  await start('B16c')
  for (const n of [1, 2]) {
    const { reports, gap } = citizenBatch(n)
    const dupe = reports.findIndex((r, i) => reports.indexOf(r) !== i)
    await hit(
      '投稿 ' + (dupe + 1),
      '合併觀察',
      ...gap.map((i) => ['花圃', '小池', '操場'][i % 3] + ['清晨', '中午', '傍晚'][Math.floor(i / 3)]),
      '各區定時觀察，記下空結果',
      '派出小隊',
    )
  }
  await won()
})
test('B17 五年漁場和蘭嶼訪談導覽', async ({ page }) => {
  const { start, hit, slide, won, panel } = play(page)
  await start('B17a')
  await slide('捕撈上限', 25)
  await slide('保護範圍', 2)
  await hit('繁殖期休漁', '推演五年')
  await expect(panel).toContainText('換一片漁場')
  await hit('換一片漁場')
  await slide('捕撈上限', 15)
  await hit('推演五年')
  await won()
  await start('B17b')
  await hit(
    '漁場界線',
    '加入導覽',
    '歲時規範',
    '加入導覽',
    '生態提問',
    '加入導覽',
    '兩段地方經驗與一個待查問題',
    '預覽導覽',
    '完成導覽',
  )
  await won()
})

test('B18 雙坡控水、兩時段樹蔭和過濾容量', async ({ page }) => {
  const { start, hit, won } = play(page)
  await start('B18a')
  await hit(
    '坡格 1',
    '坡格 2',
    '坡格 4',
    '同時下雨',
    '換坡度',
    '坡格 1',
    '坡格 4',
    '坡格 5',
    '坡格 6',
    '同時下雨',
    '再下一場暴雨',
    '收好紀錄',
  )
  await won()
  await start('B18b')
  for (const i of [1, 4])
    await hit('屋頂 ' + i, '路邊 ' + i, '地表溫度', '氣溫', '懸浮微粒', '風向與通風', '巡完街區')
  await won()
  await start('B18c')
  for (const device of ['植被緩衝', '人工濕地']) await hit(device, '同時放水', '保留試車紀錄')
  await hit(
    '植被緩衝',
    '人工濕地',
    '同時放水',
    '懸浮物',
    '硝酸鹽',
    '交出對照',
    '同時放水',
    '檢查上限',
    '源頭減量',
    '同時放水',
    '懸浮物',
    '硝酸鹽',
    '交出對照',
  )
  await won()
})

test('B19 多個時間尺度、能量收支與跨年份候鳥', async ({ page }) => {
  const { start, hit, slide, won, message } = play(page)
  await start('B19a')
  await hit('單日天氣', '氣溫', '收進相簿')
  await message('不代表百年')
  await hit('古環境', '化石', '棲地', '收進相簿', '百年紀錄', '植被', '氣候', '收進相簿', '拍下參考值')
  await slide('溫室氣體增量', 3)
  await hit('記下變化')
  await slide('升溫回應', 9)
  await hit('比對新平衡')
  await won()
  await start('B19b')
  await slide('起始日', 12)
  await hit('打開另外兩年', '確定保護期')
  await message('不到兩天')
  await hit('山麓')
  await slide('起始日', 10)
  await hit('確定保護期')
  await won()
})

test('B20 跨年生質載運與兩種土地限制', async ({ page }) => {
  const { start, hit, slide, won, press, message } = play(page)
  await start('B20a')
  await hit('打開 2022 供應單')
  await press('稻草加一車', 4)
  await press('能源作物加一車', 2)
  await hit('送供熱站', '派車出發', '打開 2023 供應單', '送發電站', '派車出發')
  await message('超過這一年')
  await press('稻草減一車', 3)
  await press('修枝剩材加一車', 3)
  await hit('派車出發')
  await won()
  await start('B20b')
  for (const [i, set] of [
    [3, 2, 3, 2],
    [3, 4, 1, 2],
  ].entries()) {
    for (const [j, v] of set.entries()) await slide(['節能', '太陽能', '生質能', '燃氣'][j], v)
    await hit(i ? '糧地需保留給作物' : '可用日照地塊減少', '檢查供需', '尖峰時段的供需', '交付議會')
  }
  await won()
})
