import { readFile, writeFile } from 'node:fs/promises'
const read = async (path) => JSON.parse(await readFile(path, 'utf8'))
const [{ units, games }, standards, notes] = await Promise.all(
  ['src/content/catalog.json', 'src/content/standards.json', 'docs/玩法資料.json'].map(read),
)
const all = games.flatMap((g) => g.missions)
const out = [
  '# 自然探險島遊戲手冊',
  '',
  '備課時可在網站的「課堂任務索引」搜尋任務名稱、知識點或代碼，按「分享」就能顯示第一個情境的 QR Code。要換情境，先進遊戲調整，再分享。以下表格第一欄也可以直接輸入遊戲大廳的「輸入任務碼」。',
  '',
  '本手冊按遊戲大廳的 39 個共通主題整理。課綱標記參照[國家教育研究院的自然科學領域課綱](https://stv.naer.edu.tw/data/course_outline/pta_18538_240851_60502.pdf)，教學順序參考[七年級](https://course.cyc.edu.tw/upfile/course114/sub1/15937393490240072.pdf)、[八年級](https://course.cyc.edu.tw/upfile/course114/sub1/15937393353740196.pdf)、[九年級](https://course.cyc.edu.tw/upfile/course114/sub1/15937392862310554.pdf)的課程計畫。年級與學期是平台建議的安排，同一條目可能由不同遊戲共同涵蓋。代碼屬第四學習階段，沒有強制指定每個主題的學期。',
  '',
  '「探究」「課堂」「延伸」等是平台標籤。所有任務都能先玩。建議先讓學生試一次，再開啟觀察筆記對照圖像與規則。表格的「再試一次」是給帶領者觀察操作的線索，不作自動評分。',
  '',
  '## 全站目錄',
  '',
  '| 單元 | 遊戲 | 任務數 |',
  '|---|---|---:|',
]
const term = (u) => ({ A: '七上', B: '七下', C: '八上', D: '八下', E: '九上', F: '九下', X: '跨科' })[u.id[0]]
for (const u of units) {
  const row = games.filter((g) => g.unit === u.id)
  out.push(
    '| ' +
      term(u) +
      ' · ' +
      u.name +
      ' | ' +
      row.map((g) => g.name).join('、') +
      ' | ' +
      row.flatMap((g) => g.missions).length +
      ' |',
  )
}
for (const u of units) {
  out.push('', '## ' + term(u) + ' · ' + u.name, '', u.keys, '')
  for (const g of games.filter((g) => g.unit === u.id)) {
    const note = notes[g.id]
    out.push(
      '### ' + g.id + '　' + g.name,
      '',
      g.genre + '　約 ' + g.minutes + ' 分鐘　' + g.story,
      '',
      '**投影時可以這樣問**　' + g.pause,
      '',
      '**自由探索**　' + note.free,
      '',
      '**留意模型限制**　' + note.limit,
      '',
    )
    if (note.sources)
      out.push(
        '參考資料見' + note.sources.map(([title, url]) => '[' + title + '](' + url + ')').join('、') + '。',
        '',
      )
    out.push('| 任務碼 | 任務 | 玩家操作 | 再試一次 | 課綱或標籤 |', '|---|---|---|---|---|')
    for (const m of g.missions)
      out.push('| ' + [m.id + '-01', m.name, m.how, m.check, m.codes.join('、')].join(' | ') + ' |')
    out.push('')
  }
}
const direct = all.filter((m) => m.codes.some((c) => Object.hasOwn(standards, c)))
out.push(
  '## 課綱反查',
  '',
  '平台挑選 ' +
    Object.keys(standards).length +
    ' 個條目。' +
    direct.length +
    ' 個任務直接對應條目，其餘 ' +
    (all.length - direct.length) +
    ' 個任務用於探究、課堂或延伸。這份對照用來備課，仍需教師依實際進度與教材校訂。',
  '',
  '| 代碼 | 主題摘要 | 可觀察的操作 | 任務 |',
  '|---|---|---|---|',
)
for (const [id, [title, action]] of Object.entries(standards)) {
  const refs = all.filter((m) => m.codes.includes(id))
  if (!refs.length) throw Error('Missing tasks ' + id)
  out.push('| ' + [id, title, action, refs.map((m) => m.id).join('、')].join(' | ') + ' |')
}
await writeFile('docs/遊戲手冊與課綱對照.md', out.join('\n') + '\n')
console.log(games.length + ' 款，' + all.length + ' 個任務，' + direct.length + ' 個有對應代碼。')
