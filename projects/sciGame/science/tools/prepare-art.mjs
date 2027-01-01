import sharp from 'sharp'
import subset from 'subset-font'
import { readFile, writeFile, readdir, mkdir, copyFile } from 'node:fs/promises'
import { join } from 'node:path'

await mkdir('public/art', { recursive: true })
await mkdir('public/fonts', { recursive: true })
await sharp('artwork/hero.png').resize(1840).webp({ quality: 84 }).toFile('public/art/hero.webp')
await sharp('artwork/hero.png').resize(1080).webp({ quality: 82 }).toFile('public/art/hero-small.webp')
// Atlas dividers are measured in source coordinates. In particular the last
// biology sheet has an asymmetric bottom row. Equal thirds leak into the cards.
const dividers = {
  sheet: [
    [557, 1114, 313, 626],
    [557, 1114, 312, 627],
    [557, 1115, 313, 627],
    [557, 1116, 313, 626],
    [557, 1114, 313, 597],
  ],
  atlas: [
    [558, 1115, 313, 627],
    [557, 1115, 313, 627],
    [557, 1115, 314, 626],
    [557, 1115, 312, 626],
    [557, 1115, 312, 626],
    [557, 1115, 313, 627],
  ],
}
const cuts = {}
for (const name of ['sheet', 'atlas']) {
  const groups = JSON.parse(
    await readFile('artwork/atlas' + (name === 'sheet' ? '' : '-secondary') + '.json', 'utf8'),
  )
  for (const [s, ids] of groups.entries()) {
    const file = name + '-' + (s + 1) + '.png'
    const img = sharp('artwork/' + file)
    const {
      data,
      info: { width, height },
    } = await img.clone().removeAlpha().raw().toBuffer({ resolveWithObject: true })
    if (width !== 1672 || height !== 941 || ids.length !== 9) throw Error('重新量測分隔線 ' + file)
    const [a, b, c, d] = dividers[name][s]
    const xx = [0, a, b, width],
      yy = [0, c, d, height]
    for (const vertical of [true, false]) {
      const stride = vertical ? 3 : width * 3,
        len = vertical ? height : width,
        step = vertical ? width * 3 : 3
      for (const edge of vertical ? [a, b] : [c, d]) {
        let diff = 0
        for (let i = 0; i < len; i++)
          for (let channel = 0; channel < 3; channel++) {
            const idx = edge * stride + i * step + channel
            diff += Math.abs(data[idx] - data[idx - stride])
          }
        if (diff / (len * 3) < 28) throw Error('缺少預期分隔線 ' + file + ' ' + edge)
      }
    }
    for (const [i, id] of ids.entries()) {
      if (cuts[id]) throw Error('重複封面 ' + id)
      const x = i % 3,
        y = Math.floor(i / 3),
        pad = 6
      const rect = {
        left: xx[x] + pad,
        top: yy[y] + pad,
        width: xx[x + 1] - xx[x] - 2 * pad,
        height: yy[y + 1] - yy[y] - 2 * pad,
      }
      const cut = img.clone().extract(rect)
      const main = await cut
        .clone()
        .webp({ quality: 92, smartSubsample: true, effort: 5 })
        .toFile('public/art/' + id + '.webp')
      cuts[id] = { file, rect, bytes: main.size }
      if (/^[ABCDEFX][0-9]{2}$/.test(id)) {
        const mini = await cut
          .clone()
          .resize(320, null, { kernel: sharp.kernel.lanczos3 })
          .webp({ quality: 86, smartSubsample: true, effort: 5 })
          .toFile('public/art/' + id + '-min.webp')
        cuts[id].thumbnail = mini.size
      }
    }
  }
}
await writeFile('artwork/crops.json', JSON.stringify(cuts, null, 2) + '\n')
console.log(Object.keys(cuts).length + ' 幅圖，已驗證所有分隔線並保留 6 px 安全邊界')
for (const size of [180, 192, 512]) {
  const image = await sharp('public/icons/frog.svg', { density: 650 })
    .resize(Math.floor(size * 0.78))
    .png()
    .toBuffer()
  await sharp({ create: { width: size, height: size, channels: 4, background: '#fff9df' } })
    .composite([{ input: image, gravity: 'centre' }])
    .png()
    .toFile('public/icons/island-' + size + '.png')
}
async function characters(dir) {
  const set = new Set()
  async function scan(folder) {
    for (let item of await readdir(folder, { withFileTypes: true })) {
      const path = join(folder, item.name)
      if (item.isDirectory()) await scan(path)
      else if (/\.(ts|tsx|json|css)$/.test(path)) {
        let s = await readFile(path, 'utf8')
        for (const ch of s) if (ch.codePointAt(0) > 127) set.add(ch)
      }
    }
  }
  // Only display type (brand and h1–h3) uses Huninn. The body and game labels use the system font.
  await scan(join(dir, 'ui'))
  const catalog = JSON.parse(await readFile(join(dir, 'content/catalog.json'), 'utf8'))
  const named = (await readFile(join(dir, 'content/field.ts'), 'utf8'))
    .split('\n')
    .map((row) => row.match(/(?:name:\s*|\[\s*)'([^']+)'/)?.[1] || '')
  const extra = [
    await readFile(join(dir, 'main.tsx'), 'utf8'),
    ...named,
    ...catalog.games.map((g) => g.name),
    ...catalog.units.flatMap((u) => [u.short, u.name]),
  ]
  for (const ch of extra.join('')) if (ch.codePointAt(0) > 127) set.add(ch)
  return [...set].sort().join('')
}
const folder = 'node_modules/@fontsource/huninn/'
const font = await readFile(folder + 'files/huninn-chinese-traditional-400-normal.woff2')
await writeFile(
  'public/fonts/island.woff2',
  await subset(font, await characters('src'), { targetFormat: 'woff2' }),
)
await copyFile(folder + 'LICENSE', 'public/fonts/OFL.txt')
