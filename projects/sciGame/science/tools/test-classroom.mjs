// No school network, accounts, or physical devices. Route a synthetic HTTP origin
// to a loopback-only copy of the release. Keep at most six tablets open at a time.
import { chromium, expect } from '@playwright/test'
import { once } from 'node:events'
import { spawn } from 'node:child_process'
import assert from 'node:assert/strict'
import jsQR from 'jsqr'
import sharp from 'sharp'

const lab = 'http://classroom.invalid:4188',
  port = '4266',
  local = 'http://127.0.0.1:' + port
const server = spawn(process.execPath, ['tools/serve.mjs'], {
  env: { ...process.env, BIO_PORT: port },
  stdio: ['ignore', 'pipe', 'inherit'],
})
const errors = [],
  requestCounts = []
let browser
const hit = async (page, name) =>
  page.getByRole('button', { name, exact: true }).first().tap({ timeout: 9000 })
async function device(i) {
  const [width, height] =
    i < 0
      ? [1366, 900]
      : [
          [360, 780],
          [390, 844],
          [768, 1024],
          [1024, 768],
          [430, 932],
          [1280, 800],
        ][i % 6]
  const context = await browser.newContext({
    hasTouch: true,
    viewport: { width, height },
    reducedMotion: 'reduce',
  })
  let count = 0
  await context.route('**/*', async (route) => {
    const url = new URL(route.request().url())
    if (url.origin !== lab || route.request().method() !== 'GET') {
      errors.push([i, url.host, route.request().method()])
      return route.abort()
    }
    const response = await context.request.get(local + url.pathname + url.search)
    count++
    if (response.status() !== 200) errors.push([i, url.pathname, response.status()])
    await route.fulfill({ response })
  })
  const page = await context.newPage()
  page.on('pageerror', (e) => errors.push([i, e.message]))
  return { page, context, requests: () => count }
}
const expectPower = async (p, value) =>
  expect(p.locator('.stage').getByText(value, { exact: true })).toBeVisible({ timeout: 9000 })
try {
  await Promise.race([
    once(server.stdout, 'data'),
    once(server, 'exit').then(() => {
      throw Error('教室測試埠已使用')
    }),
  ])
  browser = await chromium.launch()
  const path = '/play/A02b?scene=2&v=1'
  // Exercise one simultaneous burst separately from the UI test.
  const burst = await Promise.all(
    Array.from({ length: 30 }, async () => {
      const r = await fetch(local + path)
      assert.equal(r.status, 200)
      return r.text()
    }),
  )
  assert.equal(new Set(burst).size, 1)
  assert.match(burst[0], /island-release/)
  const { page: teacher } = await device(-1)
  await teacher.goto(lab + path)
  await hit(teacher, '投影模式')
  await hit(teacher, '400×')
  await hit(teacher, '暫停')
  await hit(teacher, '分享任務')
  await expect(teacher.locator('.share-code')).toHaveText('A02b-02')
  const qr = teacher.getByAltText('本任務 QR Code')
  await expect(qr).toBeVisible()
  const uri = await qr.getAttribute('src')
  const { data, info } = await sharp(Buffer.from(uri.split(',')[1], 'base64'))
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true })
  const decoded = jsQR(new Uint8ClampedArray(data), info.width, info.height)?.data
  assert.equal(decoded, lab + path)
  await hit(teacher, '關閉')
  for (let group = 0; group < 5; group++) {
    if (group) {
      await hit(teacher, '400×')
      await hit(teacher, '暫停')
    }
    const peers = await Promise.all(
      Array.from({ length: 6 }, async (_, j) => {
        const student = await device(group * 6 + j),
          p = student.page
        await p.goto(decoded)
        await expectPower(p, '40×')
        await expect(p.locator('.scene-btn')).toContainText('右上角')
        await expect(p.locator('.profile')).toContainText('訪客')
        assert.equal(await p.evaluate(() => window.isSecureContext), false)
        const power = ['40×', '100×', '400×'][j % 3]
        if (power !== '40×') await hit(p, power)
        await expectPower(p, power)
        return { ...student, power }
      }),
    )
    await expectPower(teacher, '400×')
    await expect(teacher.locator('.play-surface')).toHaveAttribute('inert', '')
    await hit(teacher, '繼續')
    await hit(teacher, '重設')
    await expectPower(teacher, '40×')
    await Promise.all(
      peers.map(async ({ page, context, power, requests }) => {
        await expectPower(page, power)
        assert.equal(page.url(), decoded)
        requestCounts.push(requests())
        await context.close()
      }),
    )
    console.log('學生獨立操作', requestCounts.length, '/ 30')
  }
  assert.deepEqual(errors, [])
  assert.equal(requestCounts.length, 30)
  console.log('30 筆並行頁面讀取，1 位投影與 30 個獨立訪客情境，5 批每批 6 個，QR 及倍率互不影響。')
} finally {
  await browser?.close()
  if (server.exitCode === null && !server.killed) {
    server.kill()
    await once(server, 'exit')
  }
}
