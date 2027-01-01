// The test server reports aggregate response body sizes. No URL or identity is logged.
import { chromium } from '@playwright/test'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import assert from 'node:assert/strict'
const port = 4387
const url = 'http://127.0.0.1:' + port
const server = spawn(process.execPath, ['tools/serve.mjs', '--measure'], {
  env: { ...process.env, BIO_PORT: String(port) },
  stdio: ['ignore', 'pipe', 'inherit'],
})
let browser,
  sum = 0,
  count = 0
server.stdout.on('data', (b) => {
  for (const m of String(b).matchAll(/PAYLOAD (\d+) (\d+)/g)) {
    count = +m[1]
    sum = +m[2]
  }
})
async function settle(page) {
  await page.waitForLoadState('networkidle')
  await page.evaluate(() => navigator.serviceWorker.ready.then(() => true))
  await page.waitForFunction(() => !!navigator.serviceWorker.controller)
  await page.waitForTimeout(300)
}
try {
  await Promise.race([
    once(server.stdout, 'data'),
    once(server, 'exit').then(() => {
      throw Error('本機測試連接埠已在使用')
    }),
  ])
  browser = await chromium.launch()
  for (const [width, height] of [
    [390, 844],
    [1366, 900],
  ]) {
    const before = sum,
      requests = count,
      external = []
    const ctx = await browser.newContext({
      baseURL: url,
      viewport: { width, height },
      deviceScaleFactor: width === 390 ? 3 : 1,
      reducedMotion: 'reduce',
    })
    ctx.on('request', (r) => {
      if (/^https?:/.test(r.url()) && new URL(r.url()).origin !== url) external.push(r.url())
    })
    const page = await ctx.newPage()
    await page.goto('/')
    await page.locator('.hero').waitFor()
    await settle(page)
    const initial = sum - before
    console.log('First lobby incl. worker', width, initial, 'bytes', count - requests, 'requests')
    await page.getByRole('link', { name: '離線遊戲' }).click()
    await page.getByRole('button', { name: '全部下載' }).click()
    await page.getByRole('button', { name: '開始下載' }).click()
    await page.locator('.page-heading').filter({ hasText: '92 / 92' }).waitFor({ timeout: 60000 })
    await settle(page)
    console.log(
      'All downloads incl. initial lobby',
      width,
      sum - before,
      'bytes',
      count - requests,
      'requests',
    )
    const done = sum
    await page.goto('/play/A02b?scene=3&v=1')
    const reset = page.getByRole('button', { name: '重設', exact: true })
    await page.getByRole('button', { name: '400×', exact: true }).click()
    const start = performance.now()
    await reset.click()
    await page.locator('.stage').getByText('40×', { exact: true }).waitFor()
    console.log('Reset', Math.round(performance.now() - start), 'ms')
    await settle(page)
    console.log('Extra network for installed game', sum - done, 'bytes')
    assert.deepEqual(external, [])
    assert.ok(initial < 1000000, 'cold lobby over 1 MB at ' + width)
    assert.ok(sum - before < 9500000, 'full 92-game library over 9.5 MB')
    assert.equal(sum - done, 0, 'reopening a downloaded game must cost zero bytes')
    await ctx.close()
  }
} finally {
  await browser?.close()
  if (!server.killed && server.exitCode === null) server.kill()
}
