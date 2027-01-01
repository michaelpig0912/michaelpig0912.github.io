import { chromium, webkit } from 'playwright'
import { createServer } from 'vite'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import sharp from 'sharp'
const select = new RegExp(process.argv[2] || '^[ABCDEFX]')
const width = Number(process.argv[3] || 390),
  engine = process.argv[4] === 'webkit' ? webkit : chromium
const dir = '../playtest/scene-' + engine.name() + '-' + width
const { games } = JSON.parse(await readFile('src/content/catalog.json'))
const dev = await createServer({ server: { port: 4295, strictPort: false, host: '127.0.0.1' } })
await dev.listen()
const url = dev.resolvedUrls.local[0]
const browser = await engine.launch()
try {
  await mkdir(dir, { recursive: true })
  const page = await browser.newPage({
    viewport: { width, height: width < 600 ? 844 : 900 },
    deviceScaleFactor: 1,
    reducedMotion: 'reduce',
    hasTouch: true,
    locale: 'zh-TW',
  })
  const report = [],
    sheets = []
  let row
  page.on('pageerror', (e) => row?.push(e.message.slice(0, 120)))
  for (const g of games)
    for (const m of g.missions) {
      if (!select.test(m.id)) continue
      row = []
      await page.goto(url + 'play/' + m.id + '?scene=1&v=1')
      try {
        await page.waitForSelector('.quest .stage', { timeout: 5400 })
        await page.evaluate(async () => {
          await document.fonts.ready
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))
        })
        const layout = await page.evaluate(() => {
          const fail = []
          const rect = (e) => e.getBoundingClientRect()
          const intersect = (a, b) =>
            Math.min(a.right, b.right) - Math.max(a.left, b.left) > Math.min(a.width, b.width) * 0.14 &&
            Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > Math.min(a.height, b.height) * 0.34
          const visible = (e) => e.getClientRects().length > 0 && rect(e).width > 0 && rect(e).height > 0
          if (document.documentElement.scrollWidth > innerWidth + 1) fail.push('外溢')
          for (const el of document.querySelectorAll(
            '.quest,.stage,.deck,.game-btn,.precision,.lab-stats,.mission-line',
          )) {
            if (visible(el) && el.scrollWidth > el.clientWidth + 2)
              fail.push(el.className + ' ' + (el.scrollWidth - el.clientWidth))
          }
          for (const scene of document.querySelectorAll('.stage svg.scene')) {
            const texts = [...scene.querySelectorAll('text')].filter(visible),
              box = rect(scene)
            for (const [i, el] of texts.entries()) {
              const a = rect(el)
              if (
                a.x < box.x - 1 ||
                a.right > box.right + 1 ||
                a.top < box.top - 1 ||
                a.bottom > box.bottom + 1
              )
                fail.push('越界 ' + el.textContent)
              for (const item of texts.slice(i + 1))
                if (intersect(a, rect(item))) fail.push('重疊 ' + el.textContent + '/' + item.textContent)
            }
          }
          return fail
        })
        row.push(...layout)
        const png = await page
          .locator('.stage')
          .first()
          .screenshot({
            path: dir + '/' + m.id + '.png',
            scale: 'css',
            animations: 'disabled',
            timeout: 4000,
          })
        if (m.id.endsWith('a') || m.id === 'A02c')
          await page.locator('.quest').screenshot({
            path: dir + '/' + m.id + '-screen.png',
            scale: 'css',
            animations: 'disabled',
            timeout: 4500,
          })
        const image = await sharp(png)
          .resize(338, 256, { fit: 'contain', background: '#f6f8fb' })
          .png()
          .toBuffer()
        sheets.push({ id: m.id, image })
      } catch (e) {
        row.push(e.message.slice(0, 160))
      }
      if (row.length) report.push([m.id, row])
    }
  const name = select.source.replace(/[^a-z0-9]/gi, '')
  for (let i = 0; i < sheets.length; i += 12) {
    const batch = sheets.slice(i, i + 12)
    const tiles = batch.flatMap(({ id, image }, j) => {
      const top = Math.floor(j / 3) * 282,
        left = (j % 3) * 342
      return [
        { input: image, top: top + 24, left },
        {
          input: Buffer.from(
            '<svg xmlns="http://www.w3.org/2000/svg" width="330" height="24"><text x="10" y="19" fill="#234" font-size="18">' +
              id +
              '</text></svg>',
          ),
          top,
          left,
        },
      ]
    })
    await sharp({
      create: { width: 1026, height: Math.ceil(batch.length / 3) * 282, channels: 3, background: '#e4eeee' },
    })
      .composite(tiles)
      .png()
      .toFile(dir + '/' + name + '-' + (1 + i / 12) + '.png')
  }
  await writeFile(dir + '/' + name + '.json', JSON.stringify(report, null, 2))
  console.log(sheets.length + ' scenes', report.length + ' suspects', JSON.stringify(report).slice(0, 850))
} finally {
  await browser.close()
  await dev.close()
}
