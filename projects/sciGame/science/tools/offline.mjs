import { readFile, writeFile, stat } from 'node:fs/promises'
import { createHash } from 'node:crypto'
const dir = process.argv.includes('--account-test')
  ? 'dist-account/'
  : process.argv.includes('--pages')
    ? 'dist-pages/'
    : 'dist/'
const read = (path) => readFile(dir + path)
const manifest = JSON.parse(await read('.vite/manifest.json'))
const { games } = JSON.parse(await readFile('src/content/catalog.json'))
const source = await readFile('tools/worker.js', 'utf8')
const files = {}
function closure(start, seen = new Set()) {
  const chunk = manifest[start]
  if (!chunk || seen.has(chunk.file)) return seen
  seen.add(chunk.file)
  for (const file of [...(chunk.css || []), ...(chunk.assets || [])]) seen.add(file)
  for (const n of chunk.imports || []) closure(n, seen)
  return seen
}
const core = new Set([
  ...closure('index.html'),
  'icons/frog.svg',
  'icons/island-180.png',
  'icons/island-192.png',
  'icons/island-512.png',
  'fonts/island.woff2',
  'island.webmanifest',
  'credits.txt',
  'art/hero-small.webp',
])
const extra = new Set()
for (const k of Object.keys(manifest)) {
  if (k.includes('src/games/') || k === 'index.html') continue
  if (manifest[k].isDynamicEntry) for (const f of closure(k)) extra.add(f)
}
for (const file of extra) core.add(file)
const base = [...core].map((p) => '/' + p)
const packs = {}
for (const g of games) {
  const path = Object.keys(manifest).find((k) => k.endsWith('/' + g.id + '.tsx'))
  if (!path) throw Error('Missing game module ' + g.id)
  // Installed games already have the large version. The worker also serves it for thumbnail requests.
  const set = new Set(['art/' + g.id + '.webp', ...closure(path)])
  if (['A02', 'B14'].includes(g.id)) set.add('art/daphnia.webp')
  if (g.id === 'B10')
    for (const key of ['paramecium', 'spirogyra', 'yeast', 'bacillus']) set.add('art/' + key + '.jpg')
  packs[g.id] = [...set].filter((k) => !core.has(k)).map((k) => '/' + k)
}
const digest = (bytes) => createHash('sha256').update(bytes).digest('hex')
for (const key of new Set([...base, ...Object.values(packs).flat()])) {
  const buf = await read(key.slice(1))
  if (buf.length > 25 * 1024 * 1024) throw Error('File too large for Pages ' + key)
  files[key] = { bytes: buf.length, hash: digest(buf) }
}
const version = digest(source + JSON.stringify({ files, packs }) + (await read('index.html'))).slice(0, 12)
let html = (await read('index.html'))
  .toString()
  .replace('</head>', '<meta name="island-release" content="' + version + '"></head>')
await writeFile(dir + 'index.html', html)
base.unshift('/index.html')
files['/index.html'] = { bytes: Buffer.byteLength(html), hash: digest(html) }
const config = { version, base, packs, files }
await writeFile(dir + 'sw.js', 'const BUILD=' + JSON.stringify(config) + ';\n' + source)
const sizes = (a) => a.reduce((n, p) => n + files[p].bytes, 0)
console.log(
  'Core bytes (raw)',
  sizes(base),
  'Largest game',
  Math.max(...Object.values(packs).map(sizes)),
  'All files',
  sizes(Object.keys(files)),
  'Version',
  version,
)
if (Object.values(packs).some((p) => sizes(p) > 5000000)) throw Error('Over 5 MB per game.')
