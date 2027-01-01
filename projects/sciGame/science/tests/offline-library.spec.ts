import { test, expect, type Page } from '@playwright/test'
import { offlineTest } from './connectivity'
import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { readFileSync } from 'node:fs'
import type { Game } from '../src/lib/catalog'
const allMissions = (JSON.parse(readFileSync('src/content/catalog.json', 'utf8')).games as Game[]).flatMap(
  (g) => g.missions,
)
const playLink = (id: string, n: number) => '/play/' + id + '?scene=' + n + '&v=1'
const get = (page: Page, label: string) => page.getByRole('button', { name: label, exact: true }).first()
const artDir = process.env.BIO_CAPTURE
async function capture(page: Page, id: string, width: number) {
  if (!artDir) return
  const dir = join(artDir, String(width))
  await mkdir(dir, { recursive: true })
  await page
    .locator('.quest')
    .screenshot({ path: join(dir, id + '.png'), animations: 'disabled', timeout: 8000 })
}
offlineTest(
  '下載全部，斷網關閉重開，逐一載入全站任務、插圖、共用套件與任務碼',
  async ({ page, context, disconnect }) => {
    test.setTimeout(300000)
    const errors: string[] = [],
      remote: string[] = [],
      failures: string[] = [],
      issues: string[] = []
    const listen = (tab: Page) => {
      tab.on('pageerror', (e) => errors.push(tab.url() + ' ' + e.message))
      tab.on('console', (r) => {
        if (r.type() === 'error' && !r.text().includes('ERR_INTERNET_DISCONNECTED'))
          errors.push(tab.url() + ' ' + r.text().slice(0, 145))
      })
    }
    listen(page)
    context.on('request', (req) => {
      if (req.url().startsWith('http') && new URL(req.url()).hostname !== '127.0.0.1') remote.push(req.url())
    })
    await page.goto('/offline')
    await get(page, '全部下載').click()
    await get(page, '開始下載').click()
    await expect(page.locator('.page-heading')).toContainText('92 / 92', { timeout: 95000 })
    await expect(page.locator('.pack-row').filter({ hasText: '可離線' })).toHaveCount(92)
    await expect(page.locator('.offline-hub')).toContainText('儲存空間')
    await page.close()
    await disconnect()
    const local = await context.newPage()
    listen(local)
    local.on('requestfailed', (req) => {
      if (!req.failure()?.errorText.includes('ERR_ABORTED'))
        failures.push(req.url() + ' ' + req.failure()?.errorText)
    })
    await local.setViewportSize({ width: 360, height: 780 })
    await local.goto('/')
    await expect(local.locator('.cards article')).toHaveCount(92)
    // Wait for the offline manifest before changing pages. Decode every actual
    // cover so a missing pack cannot pass merely because its text was rendered.
    await expect(local.locator('.dl-mark').filter({ hasText: '已下載' })).toHaveCount(92)
    const ids = Array.from(new Set(allMissions.map((m) => m.id.slice(0, 3))))
    await local.evaluate(async (ids) => {
      await Promise.all(
        ids.flatMap((id) =>
          ['', '-min'].map(async (suffix) => {
            const img = new Image()
            img.src = '/art/' + id + suffix + '.webp'
            await img.decode()
            if (img.naturalWidth < 200) throw Error('Cover unavailable ' + id + suffix)
          }),
        ),
      )
    }, ids)
    await local.evaluate(async () => {
      await Promise.all(
        Array.from(document.querySelectorAll<HTMLImageElement>('img[src]')).map((img) => img.decode()),
      )
    })
    for (const [j, m] of allMissions.entries()) {
      await local.goto(playLink(m.id, j + 1))
      await expect(local.locator('.quest'), m.id).toBeVisible()
      await expect(local.locator('.stage').first(), m.id).toBeVisible()
      await expect(local.locator('.mission-picker'), m.id).toContainText(m.name)
      await local.evaluate(() => document.fonts.ready)
      const cover = local.locator('.run-cover img')
      await expect(cover).toHaveAttribute('src', '/art/' + m.id.slice(0, 3) + '-min.webp')
      await cover.evaluate((img: HTMLImageElement) => img.decode())
      for (const width of [360, 1280]) {
        await local.setViewportSize({ width, height: width === 360 ? 780 : 900 })
        await capture(local, m.id, width)
        const metrics = await local.evaluate(() => {
          const problem: string[] = []
          const pageWidth = document.documentElement.scrollWidth
          if (pageWidth > innerWidth + 1) problem.push('page width ' + pageWidth)
          const tags = document.querySelectorAll<SVGTextElement>('.quest .scene text')
          for (const t of tags) {
            if (!t.textContent?.trim() || t.closest('defs')) continue
            const parent = t.ownerSVGElement!.getBoundingClientRect(),
              rect = t.getBoundingClientRect()
            if (
              rect.width > 0 &&
              (rect.right > parent.right + 2 ||
                rect.left < parent.left - 2 ||
                rect.top < parent.top - 3 ||
                rect.bottom > parent.bottom + 3)
            )
              problem.push('out of view ' + t.textContent.slice(0, 38))
          }
          for (const n of document.querySelectorAll<HTMLElement>(
            '.deck button,.deck label,.mission-picker,.board-head,.stage,.game-btn,.slide,.inventory',
          )) {
            if (n.scrollWidth > n.clientWidth + 4 && n.clientWidth > 0)
              problem.push(
                n.className +
                  ' ' +
                  (n.innerText || '').slice(0, 32) +
                  ' ' +
                  n.scrollWidth +
                  '/' +
                  n.clientWidth,
              )
          }
          return problem
        })
        issues.push(...metrics.map((t) => m.id + ' ' + width + ' ' + t))
      }
      if (m.id === 'B10a') {
        await get(local, '標本照片').click()
        const shot = local.locator('.micro-photo img')
        await expect
          .poll(() => shot.evaluate((img: HTMLImageElement) => img.naturalWidth))
          .toBeGreaterThanOrEqual(500)
      }
      if (m.id === 'A11a') {
        await get(local, '投影模式').click()
        await get(local, '分享任務').click()
        await expect(local.getByAltText('本任務 QR Code')).toBeVisible()
        await get(local, '關閉').click()
      }
    }
    await local.goto('/missions')
    await expect(local.locator('.mission-group article')).toHaveCount(269)
    await local.getByRole('button', { name: '只看已下載' }).click()
    await expect(local.locator('.mission-group article')).toHaveCount(269)
    await local.goto('/offline')
    await expect(local.locator('.page-heading')).toContainText('92 / 92')
    await writeFile(
      'test-results/offline-audit.json',
      JSON.stringify({ issues, errors, remote, failures }, null, 2),
    )
    expect.soft(errors.slice(0, 10)).toEqual([])
    expect.soft(remote.slice(0, 10)).toEqual([])
    expect.soft(failures.slice(0, 10)).toEqual([])
    expect(issues.slice(0, 25)).toEqual([])
  },
)
