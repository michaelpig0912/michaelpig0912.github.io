import { test } from './game-session'
import { play } from './play'
test('F10 · 河口巡查隊', async ({ page }) => {
  const { start, hit, won } = play(page)
  await start('F10a')
  await hit('甲下游', '乙下游', '丙下游', '乙上游', '乙支流', '收集並送污水廠', '交巡查報告')
  await won()
  await start('F10b')
  await hit(
    '1 11 格',
    '2 2 格',
    '2 11 格',
    '3 6 格',
    '個體累積',
    '送回檔案室',
    '1 6 格',
    '3 1 格',
    '2 24 格',
    '3 6 格',
    '食物鏈放大',
    '送回檔案室',
  )
  await won()
  await start('F10c')
  await hit('生活區 · 有機物處理 3', '加工區 · 金屬回收 4', '源頭減量 2', '追蹤監測 1', '啟動河口計畫')
  await won()
})
