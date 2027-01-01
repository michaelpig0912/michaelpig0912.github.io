import { test, expect } from './game-session'
import { play } from './play'
test('C03 · 顏色去哪了', async ({ page }) => {
  const { start, hit, slide, won, stage, message } = play(page)
  await start('C03a')
  await hit('開始展開')
  await message('碰到')
  await slide('液面高度', 2)
  await hit('開始展開')
  await expect(stage).toContainText('到達前緣')
  await hit('3 條', '記錄色帶')
  await won()
  await start('C03b')
  await hit('一起展開')
  await expect(stage).toContainText('到達前緣')
  await hit('條件乙', '一起展開')
  await expect(stage).toContainText('到達前緣')
  await hit('甲筆', '比對指紋')
  await won()
  await start('C03c')
  await hit(
    '查溶解性',
    '查氯離子反應',
    '糖粉',
    '乙',
    '查氯離子反應',
    '食鹽',
    '丙',
    '查溶解性',
    '碳酸鈣粉',
    '送回展覽櫃',
  )
  await won()
})
