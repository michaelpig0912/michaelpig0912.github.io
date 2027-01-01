// Bring a discovery from the downloadable edition to a separate phone profile.
// File and text travel as data, never in a web address or classroom QR code.
import { chromium, webkit, expect } from '@playwright/test'
import { createServer } from 'node:http'
import { once } from 'node:events'
import { pathToFileURL } from 'node:url'
import { readFile, mkdir } from 'node:fs/promises'
import { staticHandler } from '../orbit-lab/tools/serve.mjs'
const root = 'build-cache/pages'
const server = createServer(staticHandler(root)).listen(0, '127.0.0.1')
await once(server, 'listening')
const online = process.argv.includes('--live')
const base = online
  ? 'https://michaelpig0912.github.io/sideProject/sciGame/'
  : 'http://127.0.0.1:' + server.address().port + '/sideProject/sciGame/'
const portable = pathToFileURL('index.html').href
const output = 'build-cache/guest-transfer'
await mkdir(output, { recursive: true })
const btn = (scope, name) => scope.getByRole('button', { name, exact: true }).first()
const open = async (scope) => {
  await btn(scope, '訪客').click()
  await scope.getByText('備份與帶回進度', { exact: true }).click()
}
try {
  for (const type of [chromium, webkit]) {
    const b = await type.launch()
    const source = await b.newPage({
      locale: 'zh-TW',
      viewport: { width: 1280, height: 825 },
      reducedMotion: 'reduce',
    })
    const phone = await b.newPage({
      locale: 'zh-TW',
      hasTouch: true,
      isMobile: true,
      viewport: { width: 360, height: 740 },
      reducedMotion: 'reduce',
    })
    const problems = []
    for (const p of [source, phone]) {
      p.setDefaultTimeout(online ? 32000 : 11000)
      p.on('pageerror', (e) => problems.push(e.message.slice(0, 125)))
    }
    try {
      source.on('request', (req) => {
        if (/^https?:/.test(req.url())) problems.push('network access from file')
      })
      if (type === webkit) await source.route(/^https?:/, (r) => r.abort())
      else await source.context().setOffline(true)
      await source.goto(portable + '#science/A02d')
      const frame = source.frameLocator('#screen iframe')
      await btn(frame, '全景').click()
      await btn(frame, '拍照').click()
      await frame.locator('.finish-row').waitFor()
      await btn(frame, '遊戲大廳').click()
      await btn(frame, '收藏細胞失蹤案').click()
      await btn(frame, '取消收藏細胞失蹤案').waitFor()
      await open(frame)
      const [d] = await Promise.all([source.waitForEvent('download'), btn(frame, '下載備份').click()])
      const raw = await readFile(await d.path(), 'utf8')
      expect(JSON.parse(raw).found).toContain('A02d')
      expect(JSON.parse(raw).favorites).toEqual(['A02'])
      await btn(frame, '顯示備份文字').click()
      expect(await frame.getByLabel('備份文字', { exact: true }).inputValue()).toBe(raw)
      await phone.goto(base + 'science/', { waitUntil: 'domcontentloaded' })
      await open(phone)
      await phone.context().setOffline(true)
      await expect(phone.locator('.player-card')).toContainText('0 個任務')
      await btn(phone, '貼上文字').tap()
      await phone.getByLabel('備份文字', { exact: true }).fill(raw)
      await btn(phone, '預覽合併').tap()
      await expect(phone.locator('.backup-block')).toContainText('2 張圖鑑')
      await phone.screenshot({ path: output + '/' + type.name() + '-confirm.png' })
      await btn(phone, '確認合併').tap()
      await expect(phone.locator('.player-card')).toContainText('1 個任務')
      await expect(phone.locator('.backup-block')).toContainText('已合併到這台裝置')
      expect(phone.url()).toBe(base + 'science/')
      await phone.context().setOffline(false)
      await phone.reload({ waitUntil: 'domcontentloaded' })
      await btn(phone, '取消收藏細胞失蹤案').waitFor()
      await btn(phone, '訪客').tap()
      await expect(phone.locator('.player-card')).toContainText('1 個任務 · 1 項成就')
      await btn(phone, '關閉').click()
      await phone.goto(base + '#grade7')
      await expect(phone.locator('[data-id="A02"] .progress')).toHaveText('1 / 4 關', { timeout: 9000 })
      expect(problems).toEqual([])
      console.log(
        '通過',
        type.name(),
        online ? '線上站' : 'Pages 模擬',
        '離線包 → 獨立手機，斷網合併、進度、圖鑑、成就、收藏、重開',
      )
    } catch (e) {
      for (const [p, tag] of [
        [phone, 'phone'],
        [source, 'desktop'],
      ])
        await p.screenshot({ path: output + '/' + type.name() + '-' + tag + '-fail.png' }).catch(() => {})
      throw e
    } finally {
      await b.close()
    }
  }
} finally {
  server.close()
}
