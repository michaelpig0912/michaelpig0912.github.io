import { readFile, writeFile } from 'node:fs/promises'
import { extname } from 'node:path'
const dir = 'dist-portable/'
const text = (path) => readFile(dir + path, 'utf8')
const manifest = JSON.parse(await text('.vite/manifest.json'))
const { games } = JSON.parse(await readFile('src/content/catalog.json', 'utf8'))
const mime = {
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain;charset=UTF-8',
}
const data = async (path) =>
  'data:' + mime[extname(path)] + ';base64,' + (await readFile(dir + path)).toString('base64')
const assets = {}
const paths = [
  ...games.map((g) => 'art/' + g.id + '.webp'),
  'art/daphnia.webp',
  'art/hero-small.webp',
  'art/hero.webp',
  'icons/frog.svg',
  'credits.txt',
  ...['paramecium', 'spirogyra', 'yeast', 'bacillus'].map((n) => 'art/' + n + '.jpg'),
]
for (const path of paths) assets['/' + path] = await data(path)
const font = await data('fonts/island.woff2')
const style = (await text(manifest['style.css'].file)).replaceAll('../fonts/island.woff2', font)
const app = await text(manifest['index.html'].file)
if (app.includes('import.meta') || app.includes('firebaseapp.com'))
  throw Error('Unexpected dependency in portable mode.')
const init =
  'window.__ISLAND_BUNDLE__={route:window.frameElement?.dataset.route || location.hash.slice(1),assets:' +
  JSON.stringify(assets) +
  '};'
const html = (await text('index.html'))
  .replace(/<link [^>]+>|<script[^>]+><\/script>/g, '')
  .replace('</head>', () => '<style>' + style + '</style></head>')
  .replace(
    '</body>',
    () => '<script>' + init + '\n' + app.replace(/<\/script/gi, '<\\/script') + '</script></body>',
  )
await writeFile(dir + 'portable.html', html)
console.log('離線攜帶版', Buffer.byteLength(html), 'bytes')
