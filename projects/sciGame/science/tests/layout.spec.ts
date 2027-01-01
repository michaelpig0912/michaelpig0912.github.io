import { test, expect, type Page } from '@playwright/test'
const hit = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true }).first().click({ timeout: 4500 })
test('小手機、橫向平板和投影版的選單、課堂碼及主要操作沒有橫向溢出', async ({ page }) => {
  test.setTimeout(82000)
  const issues: string[] = []
  async function check(label: string) {
    const current = await page.evaluate(() => {
      const out: string[] = []
      if (document.documentElement.scrollWidth > innerWidth + 1)
        out.push('body ' + document.documentElement.scrollWidth)
      for (const elt of document.querySelectorAll<HTMLElement>(
        'dialog[open],.page-heading,.toolbar,.game-btn,.btn,.field-stamp,.nav,.pack-title,.game-box,.profile,.share-box,.feedback',
      )) {
        if (elt.clientWidth <= 0) continue
        const rect = elt.getBoundingClientRect()
        if (rect.right > innerWidth + 2 || rect.left < -2 || elt.scrollWidth > elt.clientWidth + 4)
          out.push(elt.className + ' ' + elt.innerText.slice(0, 12))
      }
      const hero = document.querySelector('.hero h1')?.getBoundingClientRect(),
        cta = document.querySelector('.hero-actions')?.getBoundingClientRect()
      if (hero && cta && cta.top - hero.bottom < 3) out.push('heading touches CTA')
      if (
        document.querySelector('.playing') &&
        getComputedStyle(document.querySelector('nav.nav')!).position === 'fixed'
      )
        out.push('covered controls')
      return out
    })
    issues.push(...current.map((t) => label + ' ' + t))
  }
  for (const width of [320, 390, 768, 1024]) {
    await page.setViewportSize({ width, height: width < 700 ? 800 : 900 })
    await page.goto('/')
    await page.locator('.hero').waitFor()
    await page.evaluate(() => document.fonts.ready)
    await page.locator('.hero img').evaluate((img: HTMLImageElement) => img.decode())
    await check(width + ' 大廳')
    if ([320, 390, 768].includes(width))
      await page.screenshot({ path: 'test-results/home-' + width + '.png' })
    if (width < 800) {
      await hit(page, '單元')
      await check(width + ' 目錄')
      await hit(page, '關閉')
    }
    await hit(page, '訪客')
    await check(width + ' 記錄')
    await hit(page, '關閉')
    await page.goto('/missions')
    await expect(page.locator('.mission-group article')).toHaveCount(269)
    await check(width + ' 任務索引')
    await page.goto('/offline')
    await expect(page.getByRole('button', { name: '全部下載' })).toBeEnabled({ timeout: 14000 })
    await check(width + ' 下載')
    for (const id of ['A02b', 'B14b', 'B18c', 'A18b', 'A12b', 'A07b', 'B20b']) {
      await page.goto('/play/' + id + '?scene=2&v=1')
      await expect(page.locator('.quest')).toBeVisible()
      await check(width + ' ' + id)
      if (id === 'A02b') {
        await hit(page, '自由探索')
        await hit(page, '在這裡插旗')
        await hit(page, '投影模式')
        await hit(page, '分享任務')
        await expect(page.getByAltText('本任務 QR Code')).toBeVisible()
        await check(width + ' 投影與 QR')
        await hit(page, '關閉')
      }
    }
  }
  expect(issues.slice(0, 18)).toEqual([])
})
