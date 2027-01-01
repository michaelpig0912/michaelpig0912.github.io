import { test, expect, type Page, type BrowserContext } from '@playwright/test'
import { play } from './play'
const click = async (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true }).first().click({ timeout: 7000 })
async function isolate(ctx: BrowserContext) {
  // The emulator's optional third-party styles are not needed for the account picker.
  await ctx.route('https://**/*', (r) => {
    const u = new URL(r.request().url())
    // Firebase Auth still loads Google's public iframe library in emulator mode.
    if (u.hostname === 'apis.google.com' && r.request().resourceType() === 'script') return r.continue()
    return r.abort()
  })
}
const account = async (page: Page) => page.locator('.profile').click()
const close = async (page: Page) => click(page, '關閉')
const history = (page: Page) => page.locator('.player-card')
const picture = async (page: Page) => {
  const { start, hit, won } = play(page)
  await start('A02d')
  await hit('全景', '拍照')
  await won()
}
const booth = async (page: Page) => {
  const { start, hit, won } = play(page)
  await start('A01a')
  await hit('直尺 · cm', '暫停展示', '乙桌', '急救箱', '通知老師')
  await won()
}
async function choose(page: Page, who: string, action = '使用 Google 帳號登入') {
  const waiting = page.context().waitForEvent('page', { timeout: 16500 })
  if (action === '使用 Google 帳號登入') await page.locator('button.google').click({ timeout: 5500 })
  else await click(page, action)
  const idp = await waiting
  await idp.waitForURL(/127\.0\.0\.1:9098/, { timeout: 8000 })
  if (!who) {
    await idp.close()
    return
  }
  const mail = who + '@example.test'
  await idp.locator('#add-account-button').waitFor({ timeout: 7000 })
  const seen = idp.getByText(mail, { exact: true }).first()
  const closed = idp.waitForEvent('close', { timeout: 12000 })
  if (await seen.isVisible()) await seen.click()
  else {
    await idp.locator('#add-account-button').click()
    await idp.locator('#email-input').fill(mail, { timeout: 4500 })
    await idp.locator('#display-name-input').fill(who)
    await idp.locator('#sign-in').click()
  }
  await closed
}
async function login(page: Page, name: string) {
  await account(page)
  await choose(page, name)
  await expect(history(page)).toContainText('Google 玩家', { timeout: 9000 })
  await expect(history(page)).toContainText('已同步', { timeout: 9000 })
}
const logout = async (page: Page) => {
  await click(page, '登出')
  await click(page, '登出')
  await expect(page.locator('.profile')).toContainText('訪客')
}
test.beforeEach(async ({ context, page }) => {
  await isolate(context)
  page.on('pageerror', (e) => console.log('App error', e.message.slice(0, 145)))
})
test('Google 模擬器取消登入，原來的任務與訪客發現仍保留', async ({ page }) => {
  await picture(page)
  await account(page)
  await choose(page, '')
  await expect(page.locator('dialog')).toContainText('已取消登入', { timeout: 13500 })
  await close(page)
  await expect(page.locator('.finish-row')).toBeVisible()
  await page.reload()
  await account(page)
  await expect(history(page)).toContainText('1 個任務')
})
test('合併先預覽，離線保留待確認副本，重開後同步，第二台讀回並拒絕重領', async ({
  page,
  context,
  browser,
}) => {
  await picture(page)
  await login(page, 'tide')
  await expect(history(page)).toContainText('0 個任務')
  await click(page, '合併訪客進度')
  await expect(page.locator('dialog')).toContainText('新增 1 項')
  await context.setOffline(true)
  await click(page, '合併進度')
  await expect(history(page)).toContainText('等待同步')
  await expect(page.locator('dialog')).toContainText('等待雲端確認')
  await close(page)
  await page.goto('/guide')
  await account(page)
  await expect(history(page)).toContainText('1 個任務')
  await context.setOffline(false)
  await expect(history(page)).toContainText('已同步', { timeout: 13000 })
  await expect(page.locator('dialog')).not.toContainText('等待雲端確認')
  await close(page)
  await booth(page)
  await account(page)
  await expect(history(page)).toContainText('已同步', { timeout: 10000 })
  const other = await browser.newContext({ baseURL: new URL(page.url()).origin })
  try {
    await isolate(other)
    const second = await other.newPage()
    await picture(second)
    await login(second, 'tide')
    await expect(history(second)).toContainText('2 個任務')
    await click(second, '合併訪客進度')
    await expect(second.locator('dialog')).toContainText('新增 0 項')
    await click(second, '合併進度')
    await expect(history(second)).toContainText('2 個任務')
    await expect(second.locator('dialog')).not.toContainText('合併訪客進度')
  } finally {
    await other.close()
  }
})
test('切換玩家，其他分頁還原，收藏和記錄依帳號隔離，登出不會把訪客合併', async ({ page, context }) => {
  await picture(page)
  await login(page, 'pond')
  await click(page, '先不要')
  await close(page)
  await page.goto('/')
  await click(page, '收藏細胞失蹤案')
  const other = await context.newPage()
  await other.goto('/play/A02d')
  await expect(other.locator('.profile')).toContainText('我的紀錄')
  await account(page)
  await logout(page)
  await expect(other.locator('.profile')).toContainText('訪客')
  await expect(other.locator('.quest')).toHaveCount(0)
  await login(page, 'reed')
  await expect(history(page)).toContainText('0 個任務')
  await expect(page.locator('dialog')).toContainText('1 項訪客發現')
  await close(page)
  await expect(page.getByRole('button', { name: '收藏細胞失蹤案', exact: true })).toHaveAttribute(
    'aria-pressed',
    'false',
  )
  await account(page)
  await logout(page)
  await login(page, 'pond')
  await close(page)
  await expect(page.getByRole('button', { name: '取消收藏細胞失蹤案', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await account(page)
  await click(page, '設為共用裝置')
  await click(page, '清除並啟用')
  await expect(other.locator('.profile')).toContainText('共用訪客')
  await other.reload()
  await account(other)
  await expect(history(other)).toContainText('0 個任務')
  await expect(other.locator('button.google')).toHaveCount(0)
})
test('刪除站內帳號會再次要求驗證，另一台離線舊副本不能重建存檔', async ({ page, browser }) => {
  await page.goto('/')
  await login(page, 'gale')
  const ctx = await browser.newContext({ baseURL: new URL(page.url()).origin })
  try {
    await isolate(ctx)
    const second = await ctx.newPage()
    await second.goto('/')
    await login(second, 'gale')
    await close(second)
    await second.goto('/play/A02d')
    await second.locator('.quest').waitFor()
    await ctx.setOffline(true)
    await play(second).hit('全景', '拍照')
    await play(second).won()
    await click(page, '刪除本站帳號')
    await choose(page, 'gale', '驗證並刪除')
    await expect(page.locator('.profile')).toContainText('訪客', { timeout: 9000 })
    await ctx.setOffline(false)
    await account(second)
    await expect(history(second)).toContainText(/同步暫停|需要重新登入/, { timeout: 13000 })
    await login(page, 'gale')
    await expect(history(page)).toContainText('0 個任務')
  } finally {
    await ctx.close()
  }
})

test('送達雲端但遺失回應時自動核對，合併不重領', async ({ page }) => {
  await picture(page)
  await login(page, 'coral')
  await click(page, '合併訪客進度')
  let dropped = 0
  await page.route('http://127.0.0.1:8186/**', async (route) => {
    const req = route.request()
    if (!dropped && req.method() === 'POST' && req.url().includes(':commit')) {
      const res = await route.fetch()
      expect(res.ok()).toBe(true)
      dropped++
      await route.abort('failed')
      return
    }
    await route.continue()
  })
  await click(page, '合併進度')
  await expect.poll(() => dropped, { timeout: 6000 }).toBe(1)
  await expect(history(page)).toContainText('等待同步', { timeout: 2800 })
  await expect(history(page)).toContainText('已同步', { timeout: 15000 })
  await expect(history(page)).toContainText('1 個任務')
  await expect(page.locator('dialog')).not.toContainText('等待雲端確認')
  await logout(page)
  await login(page, 'coral')
  await expect(history(page)).toContainText('1 個任務')
  await expect(page.locator('dialog')).not.toContainText('合併訪客進度')
})
test('換人會清除離線裝置的登入狀態，強制捨棄前保有重試選擇', async ({ page, context }) => {
  await page.goto('/')
  await login(page, 'brook')
  await close(page)
  await page.goto('/play/A02d')
  await page.locator('.quest').waitFor()
  await context.setOffline(true)
  await play(page).hit('全景', '拍照')
  await play(page).won()
  await page.goto('/guide')
  await account(page)
  await expect(history(page)).toContainText('1 個任務')
  await click(page, '登出')
  await expect(page.locator('dialog')).toContainText('放棄未同步')
  await click(page, '取消')
  await context.setOffline(false)
  await expect(history(page)).toContainText('已同步', { timeout: 12000 })
  await context.setOffline(true)
  await page.reload()
  await account(page)
  await click(page, '設為共用裝置')
  await click(page, '清除並啟用')
  await expect(page.locator('.profile')).toContainText('共用訪客')
  const retained = await page.evaluate(() =>
    Object.keys(localStorage).some((key) => key.startsWith('firebase:authUser:')),
  )
  expect(retained).toBe(false)
  await context.setOffline(false)
  await account(page)
  await click(page, '改回個人裝置')
  await click(page, '改回個人裝置')
  await expect(page.locator('.profile')).toHaveText('訪客')
  await login(page, 'brook')
  await expect(history(page)).toContainText('1 個任務')
})
