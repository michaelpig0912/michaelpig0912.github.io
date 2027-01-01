import { test } from './game-session'
import { play } from './play'
import { peaBatch } from '../../半導體計劃/biology/src/model/genes'
import { random, shuffle } from '../../半導體計劃/biology/src/lib/math'
test('B05 隱性線索、重分袋及多解家系', async ({ page }) => {
  const { hit, press, start, won, message } = play(page)
  await start('B05a')
  for (let n = 0; n < 4; n++)
    await hit('甲' + (1 + Math.floor(n / 2)), '乙' + (1 + (n % 2)), '配成一格 ' + n + '/4')
  await hit('棋格 4', '翻開孟德爾紀錄')
  await press('放大一層', 2)
  await won()
  await start('B05b')
  const peas = peaBatch(1, 0)
  let i = 0
  while (peas.slice(4 * i, 4 * i + 4).filter(Boolean).length === 1) i++
  await hit('第 ' + (i + 1) + ' 袋', '留一張', '120', '留一張', '換一批', '留一張')
  await won()
  await start('B05c')
  await hit('子代顏色紀錄', '檔案 1', '排除這組', '檔案 4', '排除這組', '檔案 5', '排除這組')
  await hit('檔案 2', '排除這組', '保留 1 組')
  await message('排除太多')
  await hit('放回這組', '保留 2 組')
  await won()
})
test('B06 ABO 多解、可重轉配子與三條變化路徑', async ({ page }) => {
  const { hit, start, won, message } = play(page)
  await start('B06a')
  await hit('開箱 1', 'A 型', 'AB 型', 'O 型', '掛上標籤')
  await message('箱裡沒有')
  await hit('O 型', '掛上標籤', '開箱 3', 'A 型', 'B 型', 'AB 型', 'O 型', '掛上標籤')
  await won()
  await start('B06b')
  for (let i = 0; i < 3; i++)
    await hit('轉動', '停格', '卵 · X', random(1031 + i * 811)() > 0.5 ? '精子 · Y' : '精子 · X', '收進檔案')
  await hit('XY', '保留路徑')
  await message('封起來')
  await hit('XX', '保留路徑')
  await won()
  await start('B06c')
  for (const i of shuffle([0, 1, 2], 347))
    await hit(
      '找第二筆紀錄',
      ['環境差異', '體細胞突變', '配子有突變'][i],
      ['未證實突變', '停在這一代', '可能傳下去'][i],
      '封存路徑',
    )
  await won()
})

test('B07 調查改案與史料重建', async ({ page }) => {
  const { hit, start, won, message } = play(page)
  await start('B07a')
  await hit('市場', '農戶', '送交初案', '旱情', '水費', '投下決定票')
  await message('超出農戶')
  await hit('小區試行', '獨享最低壓力', '試行需續監測', '投下決定票')
  await won()
  await start('B07a', 2)
  await hit(
    '市場',
    '保育站',
    '送交初案',
    '棲地',
    '管線',
    '選育品種',
    '農戶最省',
    '壓力高於試行',
    '投下決定票',
  )
  await won()
  await start('B07b')
  await hit(
    '豌豆子葉的顏色',
    '黃色與綠色約三比一',
    '看不到的性狀消失了嗎？',
    '成對的因子能彼此分離',
    '孟德爾',
    '打開展廳',
  )
  await won()
})
