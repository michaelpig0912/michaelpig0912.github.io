import { readFile, writeFile, readdir } from 'node:fs/promises'
const photos = JSON.parse(await readFile('src/content/photos.json', 'utf8'))
const groups = new Map()
for (const name of [
  'react',
  'react-dom',
  'scheduler',
  'lucide-react',
  'qrcode',
  'dijkstrajs',
  '@fontsource/huninn',
  'firebase',
  '@firebase/app',
  '@firebase/component',
  '@firebase/auth',
  '@firebase/firestore',
  '@firebase/logger',
  '@firebase/util',
  'idb',
  'tslib',
]) {
  const root = 'node_modules/' + name + '/'
  const meta = JSON.parse(await readFile(root + 'package.json', 'utf8'))
  const candidates = (await readdir(root)).filter((file) =>
    /^(?:license|copyrightnotice)(?:\.txt|\.md)?$/i.test(file),
  )
  const notice =
    meta.license === 'Apache-2.0'
      ? await readFile('node_modules/typescript/LICENSE.txt', 'utf8')
      : (await Promise.all(candidates.map((file) => readFile(root + file, 'utf8')))).join('\n')
  if (notice.length < 150) throw Error('Missing license ' + name)
  if (!groups.has(notice)) groups.set(notice, [])
  groups.get(notice).push(name + ' ' + meta.version + ' (' + meta.license + ')')
}
const lines = [
  '自然探險島　製作與授權資料',
  '自然探險島的主視覺和遊戲封面由內建 imagegen 生成。原始插圖與提示詞保留在專案 artwork 目錄。遊戲內示意圖由程式繪製。',
  '網站自存 Huninn 粉圓體的標題字元子集。手繪封面和示意圖不用於物種鑑定。',
  'B10 標本照片來自 Wikimedia Commons，保留原作者及原始授權。網站使用縮尺寸圖檔。\n',
  ...photos.map((p) => [p.title, p.by, p.url, p.license + '  ' + p.ref].join('\n')),
  '以下為網站與選用登入功能所用的開源元件。Firebase JavaScript SDK 由 Google 提供，採 Apache License 2.0。未設定 Google 登入的發行版不載入 Firebase。',
  ...[...groups.entries()].map(([notice, names]) => names.join(', ') + '\n\n' + notice.trim()),
]
await writeFile('public/credits.txt', lines.join('\n\n') + '\n')
