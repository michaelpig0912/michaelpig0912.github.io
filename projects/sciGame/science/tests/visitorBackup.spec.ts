import { test, expect, type Page } from '@playwright/test'
import { play } from './play'
import { readFile } from 'node:fs/promises'
const controls = (p: Page) => {
  const card = p.locator('.player-card')
  const click = async (name: string) => p.getByRole('button', { name, exact: true }).first().click()
  const dialog = async () => {
    await p.goto('/')
    await p.locator('.profile').click()
    await expect(card).toBeVisible()
  }
  const open = async () => {
    await dialog()
    await p.getByText('備份與帶回進度', { exact: true }).click()
  }
  const file = async (data: Buffer) => {
    const [select] = await Promise.all([p.waitForEvent('filechooser'), click('讀取備份')])
    await select.setFiles({ name: '探險島.json', mimeType: 'application/json', buffer: data })
  }
  return { card, click, dialog, open, file }
}
test('兩台裝置在無外部網路下匯出、預覽、取消、合併、重複讀取、重開及收藏', async ({
  page,
  browser,
  baseURL,
}) => {
  const first = controls(page)
  const task = play(page)
  await task.start('A02d')
  await task.hit('全景', '拍照')
  await task.won()
  await page.goto('/')
  await first.click('收藏細胞失蹤案')
  await expect(page.getByRole('button', { name: '取消收藏細胞失蹤案', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await first.open()
  await expect(first.card).toContainText('1 個任務')
  await page.context().setOffline(true)
  const [download] = await Promise.all([page.waitForEvent('download'), first.click('下載備份')])
  expect(download.suggestedFilename()).toMatch(/^自然探險島.*\.json$/)
  const data = await readFile(await download.path())
  const contents = JSON.parse(data.toString())
  expect(Object.keys(contents).sort()).toEqual(['favorites', 'found', 'kind', 'version'])
  expect(contents.found).toContain('A02d')
  expect(contents.favorites).toEqual(['A02'])
  const b = await browser.newContext({
    serviceWorkers: 'block',
    baseURL,
    hasTouch: true,
    viewport: { width: 320, height: 580 },
  })
  try {
    const phone = await b.newPage(),
      second = controls(phone)
    const fresh = play(phone)
    await fresh.start('A01a')
    await fresh.hit('直尺 · cm', '暫停展示', '乙桌', '急救箱', '通知老師')
    await fresh.won()
    await second.open()
    // WebKit's offline emulator rejects local files as well as HTTP. For the
    // file-only path block all HTTP instead. Text restore is tested fully offline below.
    const webkit = browser.browserType().name() === 'webkit'
    if (webkit) await b.route(/^https?:/, (route) => route.abort())
    else await b.setOffline(true)
    await expect(second.card).toContainText('1 個任務')
    await second.file(data)
    await expect(phone.getByRole('group', { name: '確認備份內容' })).toContainText('1 個收藏')
    await second.click('取消')
    await expect(second.card).toContainText('1 個任務')
    await second.file(data)
    await second.click('確認合併')
    await expect(second.card).toContainText('2 個任務')
    await expect(phone.locator('.backup-block')).toContainText('已合併到這台裝置')
    await second.file(data)
    await expect(phone.locator('.backup-block')).toContainText('都已經有了')
    await expect(phone.getByRole('button', { name: '確認合併', exact: true })).toHaveCount(0)
    await second.click('完成')
    if (webkit) await b.unrouteAll()
    else await b.setOffline(false)
    await second.dialog()
    await expect(second.card).toContainText('2 個任務')
    await second.click('關閉')
    await expect(phone.getByRole('button', { name: '取消收藏細胞失蹤案', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  } finally {
    await b.close()
  }
})
test('無法讀取的進度檔不改變訪客資料，共用模式隱藏備份', async ({ page }) => {
  const a = controls(page)
  await a.open()
  await expect(page.getByRole('button', { name: '下載備份' })).toBeDisabled()
  for (const bytes of [Buffer.from('{'), Buffer.from('{"kind":"other"}'), Buffer.alloc(16385)]) {
    await a.file(bytes)
    await expect(page.locator('.backup-block [role=alert]')).toBeVisible()
    await expect(a.card).toContainText('0 個任務')
  }
  await a.click('設為共用裝置')
  await a.click('清除並啟用')
  await expect(page.locator('.dialog')).toHaveCount(0)
  await a.dialog()
  await expect(a.card).toContainText('共用訪客')
  await expect(page.locator('.backup-block')).toHaveCount(0)
})

test('完全離線時用備份文字帶回進度，確認前維持原樣', async ({ page, browser, baseURL }) => {
  const a = controls(page),
    t = play(page)
  await t.start('A02d')
  await t.hit('全景', '拍照')
  await t.won()
  await a.open()
  await page.context().setOffline(true)
  await a.click('顯示備份文字')
  const data = await page.getByLabel('備份文字', { exact: true }).inputValue()
  expect(JSON.parse(data).found).toContain('A02d')
  const b = await browser.newContext({ baseURL, hasTouch: true, viewport: { width: 320, height: 568 } })
  try {
    const phone = await b.newPage(),
      second = controls(phone)
    await second.open()
    await b.setOffline(true)
    expect(await phone.evaluate(() => navigator.onLine)).toBe(false)
    await second.click('貼上文字')
    const field = phone.getByLabel('備份文字', { exact: true })
    await field.fill('bad data')
    await second.click('預覽合併')
    await expect(phone.locator('.backup-block [role=alert]')).toBeVisible()
    await field.fill(data)
    await second.click('預覽合併')
    await expect(phone.getByRole('group', { name: '確認備份內容' })).toContainText('2 張圖鑑和 1 項成就')
    await expect(second.card).toContainText('0 個任務')
    await expect(phone.getByRole('button', { name: '確認合併' })).toBeInViewport()
    await second.click('確認合併')
    await expect(second.card).toContainText('1 個任務')
    await expect(phone.locator('.backup-block')).toContainText('已合併到這台裝置')
  } finally {
    await b.close()
  }
})
