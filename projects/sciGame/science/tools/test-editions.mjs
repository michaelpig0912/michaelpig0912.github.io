// Exercise a genuine static subdirectory (no fallback rewrites), as well as a file: document.
import { createServer } from 'node:http'
import { readFile, mkdir } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { extname, resolve } from 'node:path'
import { once } from 'node:events'
import { strict as assert } from 'node:assert'
import { chromium, webkit, expect } from '@playwright/test'
import sharp from 'sharp'
import jsQR from 'jsqr'
const mount = '/sideProject/sciGame/science/'
const root = fileURLToPath(new URL('../dist-pages/', import.meta.url))
const types = {
  '.html': 'text/html;charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.txt': 'text/plain',
}
const publicURL = 'https://michaelpig0912.github.io' + mount
const live = process.argv.includes('--live')
const problems = []
async function serverForTest() {
  if (live) return { base: publicURL }
  const server = createServer(async (req, res) => {
    try {
      const path = new URL(req.url, 'http://test.invalid').pathname
      if (!path.startsWith(mount)) throw Error('outside ' + path)
      const file = resolve(root, decodeURIComponent(path.slice(mount.length)) || 'index.html')
      if (!file.startsWith(root) || !types[extname(file)]) throw Error('unavailable ' + file)
      const bytes = await readFile(file)
      res.writeHead(200, { 'Content-Type': types[extname(file)], 'Cache-Control': 'no-cache' })
      res.end(bytes)
    } catch (err) {
      problems.push(err.message)
      res.writeHead(404).end()
    }
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  return { server, base: 'http://127.0.0.1:' + server.address().port + mount }
}
async function verifyQR(page, link) {
  const btn = (name) => page.getByRole('button', { name, exact: true }).first()
  await btn('投影模式').click()
  await btn('分享任務').click()
  const code = page.getByAltText('本任務 QR Code')
  await expect(code).toBeVisible({ timeout: 12000 })
  const { data, info } = await sharp(Buffer.from((await code.getAttribute('src')).split(',')[1], 'base64'))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  assert.equal(jsQR(new Uint8ClampedArray(data), info.width, info.height)?.data, link)
  await btn('關閉').click()
  await btn('退出投影').click()
}
const views = [
  ['mobile', 390, 844],
  ['small', 320, 640],
  ['laptop', 1366, 900],
]
const out = 'test-results-editions'
await mkdir(out, { recursive: true })
const button = (page, name) => page.getByRole('button', { name, exact: true }).first()
for (const engine of [chromium, webkit]) {
  if (process.env.BIO_ENGINE && process.env.BIO_ENGINE !== engine.name()) continue
  const browser = await engine.launch()
  const { server, base } = await serverForTest()
  try {
    for (const standalone of live ? [false] : [true, false]) {
      const entry = standalone ? new URL('../dist-portable/portable.html', import.meta.url).href : base
      const tag = engine.name() + (standalone ? '-portable' : live ? '-live' : '-pages')
      const context = await browser.newContext({
        reducedMotion: 'reduce',
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 2,
      })
      context.on('request', (r) => {
        if (/^https?:/.test(r.url()) && (standalone || !r.url().startsWith(base)))
          problems.push('unexpected ' + r.url())
      })
      const page = await context.newPage()
      page.on('pageerror', (error) => problems.push(error.message))
      page.setDefaultTimeout(12000)
      await page.goto(entry + '#/play/F11a?scene=4&v=1')
      await expect(page.locator('.stage')).toBeVisible({ timeout: 25000 })
      await verifyQR(page, (standalone ? publicURL : base) + '#/play/F11a?scene=4&v=1')
      await page.getByRole('link', { name: '遊戲大廳' }).click()
      for (const [view, width, height] of views) {
        await page.setViewportSize({ width, height })
        await expect(page.locator('.cards article')).toHaveCount(92)
        await page.evaluate(async () => {
          await document.fonts.ready
          await Promise.all(
            Array.from(document.querySelectorAll('img[src]'), (img) => img.decode().catch(() => {})),
          )
        })
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
        await page.screenshot({ path: out + '/' + tag + '-' + view + '.png', scale: 'css' })
      }
      await button(page, '八年級').click()
      await button(page, '八上').click()
      await expect(page.locator('.cards article')).toHaveCount(12)
      await button(page, '玩金屬塊鑑識所').click()
      for (const name of ['鋁', '鐵', '銅'])
        for (const cmd of ['放上秤', '浸入水中', name]) await button(page, cmd).click()
      await expect(page.locator('.finish-row')).toBeVisible()
      await page.getByRole('link', { name: '自然圖鑑' }).click()
      await expect(page.locator('.entry.unlocked')).toHaveCount(1)
      await page.getByRole('link', { name: '離線遊戲' }).click()
      if (!standalone) {
        await button(page, '全部下載').click({ timeout: 50000 })
        await button(page, '開始下載').click()
      }
      await expect(page.locator('.page-heading')).toContainText('92 / 92', { timeout: live ? 240000 : 90000 })
      await page.close()
      if (!standalone && server) await new Promise((r) => server.close(r))
      if (engine === chromium) await context.setOffline(true)
      const restored = await context.newPage()
      restored.on('pageerror', (err) => problems.push(err.message))
      if (engine === webkit && !standalone)
        await restored.addInitScript(() => Object.defineProperty(navigator, 'onLine', { get: () => false }))
      await restored.goto(entry + '#/guide')
      await expect(restored.locator('.entry.unlocked')).toHaveCount(1, { timeout: 15000 })
      for (const id of ['A02d', 'B10a', 'C04b', 'D11c', 'E11b', 'F06a', 'X06c']) {
        await restored.goto(entry + '#/play/' + id + '?scene=2&v=1')
        if (standalone) await restored.reload()
        await expect(restored.locator('.stage')).toBeVisible({ timeout: 12000 })
        await expect(restored.locator('.mission-picker')).toContainText('任務 ' + (id.charCodeAt(3) - 96))
        await restored.locator('.run-cover img').evaluate((img) => img.decode())
        if (id === 'B10a') {
          await button(restored, '標本照片').click()
          await restored.locator('.micro-photo img').evaluate((img) => img.decode())
        }
      }
      await verifyQR(restored, (standalone ? publicURL : base) + '#/play/X06c?scene=2&v=1')
      await context.close()
      console.log(tag, '檢查完畢')
    }
  } finally {
    await browser.close()
    if (server?.listening) server.close()
  }
}
assert.deepEqual(problems.slice(0, 5), [])
