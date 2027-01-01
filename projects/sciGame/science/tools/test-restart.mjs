import { chromium, webkit } from '@playwright/test'
import { mkdtemp } from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { once } from 'node:events'
import { strict as assert } from 'node:assert'
const port = '4258'
const root = 'http://127.0.0.1:' + port
const catalog = JSON.parse(
  await (await import('node:fs/promises')).readFile('src/content/catalog.json', 'utf8'),
)
for (const engine of [chromium, webkit]) {
  if (process.env.BIO_ENGINE && engine.name() !== process.env.BIO_ENGINE) continue
  let server, ctx, browser
  const path = await mkdtemp(join(tmpdir(), 'bio-island-test-'))
  const options = {
    baseURL: root,
    viewport: { width: 768, height: 1024 },
    hasTouch: true,
    reducedMotion: 'reduce',
  }
  // The WebKit driver does not reliably persist Cache Storage on disk in this environment.
  const persistent = engine.name() !== 'webkit' || process.env.BIO_KEEP
  const open = async () => {
    if (persistent) return engine.launchPersistentContext(path, { headless: true, ...options })
    browser = await engine.launch()
    return browser.newContext(options)
  }
  const stop = async () => {
    if (server && server.exitCode === null && !server.killed) {
      server.kill()
      await once(server, 'exit')
    }
  }
  try {
    server = spawn(process.execPath, ['tools/serve.mjs'], {
      env: { ...process.env, BIO_PORT: port },
      stdio: ['ignore', 'pipe', 'inherit'],
    })
    await Promise.race([
      once(server.stdout, 'data'),
      once(server, 'exit').then(() => {
        throw Error('本機測試連接埠已在使用')
      }),
    ])
    ctx = await open()
    const page = ctx.pages()[0] || (await ctx.newPage())
    page.on('pageerror', (e) => console.log('error', e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') console.log(m.text().slice(0, 112))
    })
    await page.goto('/offline')
    const hit = (p, n) => p.getByRole('button', { name: n, exact: true }).first().click({ timeout: 20000 })
    await hit(page, '全部下載')
    await hit(page, '開始下載')
    await page
      .locator('.page-heading')
      .filter({ hasText: '92 / 92' })
      .or(page.locator('.warn').first())
      .first()
      .waitFor({ timeout: 90000 })
    assert.ok(
      (await page.locator('.page-heading').textContent()).includes('92 / 92'),
      await page.locator('.offline-hub').innerText(),
    )
    await page.goto('/play/A02d')
    await hit(page, '全景')
    await hit(page, '拍照')
    await page.locator('.finish-row').waitFor({ timeout: 5000 })
    console.log(
      engine.name(),
      'Before shutdown',
      await page.evaluate(async () => [!!navigator.serviceWorker.controller, await caches.keys()]),
    )
    await stop()
    const fresh = await ctx.newPage()
    await page.close()
    await fresh.goto('/guide', { timeout: 8000 })
    await fresh.locator('.entry.unlocked').first().waitFor({ timeout: 5000 })
    console.log(engine.name(), 'New tab with server stopped successfully loaded.')
    if (persistent) {
      await ctx.close()
      ctx = await open()
    } else await fresh.close()
    const restored = ctx.pages()[0] || (await ctx.newPage())
    const problems = []
    restored.on('pageerror', (err) => problems.push(String(err)))
    await restored.goto('/offline', { timeout: 8000 })
    await restored.locator('.page-heading').filter({ hasText: '92 / 92' }).waitFor({ timeout: 12000 })
    await restored.goto('/guide', { timeout: 8000 })
    await restored.locator('.entry.unlocked').filter({ hasText: '水蚤' }).first().waitFor({ timeout: 6000 })
    let count = 0
    for (const m of catalog.games.flatMap((g) => g.missions)) {
      await restored.goto('/play/' + m.id + '?scene=11&v=1', { timeout: 8000 })
      await restored.locator('.quest').waitFor({ timeout: 5000 })
      count++
    }
    assert.deepEqual(problems, [])
    console.log(
      engine.name(),
      persistent ? 'New browser process' : 'All tabs reopened',
      'server still offline, guest data and ' + count + ' tasks loaded.',
    )
  } finally {
    await stop()
    await ctx?.close()
    await browser?.close()
  }
}
