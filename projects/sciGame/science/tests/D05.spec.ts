import { test } from './game-session'
import { play } from './play'
test('D05 · 變色調度室', async ({ page }) => {
  const { start, hit, slide, won } = play(page)
  await start('D05a')
  await hit(
    '導電燈',
    '糖水',
    '乙',
    '酸鹼色卡',
    '食鹽水',
    '丙',
    '酸鹼色卡',
    '酸性液',
    '丁',
    '酸鹼色卡',
    '鹼性液',
    '派送四瓶',
  )
  await won()
  await start('D05b')
  await hit('播放水滴變化', 'pH 計', '氧化鈣', '播放水滴變化')
  await slide('二氧化碳 紀錄', 5)
  await slide('氧化鈣 紀錄', 11)
  await hit('封存讀數')
  await won()
  await start('D05c')
  await slide('鹼性代幣', 4)
  await slide('鹽的式量單位數', 4)
  await hit('交接水槽')
  await won()
})
