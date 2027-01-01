import { test, expect, type Page } from '@playwright/test'
import { offlineTest } from './connectivity'
const select = (p: Page, name: string) =>
  p.locator('.browse').getByRole('button', { name, exact: true }).click()
test('六個學期和跨科的目錄、任務、圖鑑都依年級和代碼篩選', async ({ page }) => {
  await page.goto('/')
  for (const [grade, terms] of [
    ['七年級', ['七上', '七下']],
    ['八年級', ['八上', '八下']],
    ['九年級', ['九上', '九下']],
    ['跨科', []],
  ] as const) {
    await select(page, grade)
    await expect(page.locator('.cards article')).toHaveCount(
      grade === '七年級' ? 38 : grade === '跨科' ? 6 : 24,
    )
    for (const term of terms) {
      await select(page, term)
      await expect(page.locator('.cards article')).toHaveCount(
        term === '七上' ? 18 : term === '七下' ? 20 : 12,
      )
      expect((await page.locator('.card-end').allTextContents()).every((v) => v.includes(term))).toBe(true)
    }
  }
  await select(page, '全部')
  const query = page.getByRole('searchbox')
  await query.fill('國三下 尖峰')
  await expect(page.getByRole('button', { name: '玩供電值夜班' })).toBeVisible()
  await page.goto('/missions')
  await select(page, '八年級')
  await expect(page.locator('.mission-group article')).toHaveCount(72)
  await select(page, '八上')
  await expect(page.locator('.mission-group article')).toHaveCount(36)
  await page.getByRole('searchbox').fill('Ｃ０１ａ')
  await expect(page.locator('.mission-group article')).toHaveCount(1)
  await page.getByRole('button', { name: /進入/ }).first().click()
  await page.locator('.notes summary').click()
  await page.locator('.related button').first().click()
  await expect(page).toHaveURL(/play\/A02c/)
  await page.goto('/guide')
  await select(page, '九年級')
  await select(page, '九下')
  await expect(page.locator('.entry')).toHaveCount(12)
  await select(page, '跨科')
  await expect(page.locator('.entry')).toHaveCount(6)
})
offlineTest('只下載九下，允許取消，離線任務碼可進入，未下載的學期明確告知', async ({ page, disconnect }) => {
  await page.goto('/offline')
  await select(page, '九年級')
  await select(page, '九下')
  const download = page.getByRole('button', { name: /下載九下/ })
  await download.click()
  await page.getByRole('button', { name: '取消' }).click()
  await expect(page.locator('.page-heading')).toContainText('0 / 92')
  await download.click()
  await page.getByRole('button', { name: '開始下載' }).click()
  await expect(page.locator('.page-heading')).toContainText('12 / 92', { timeout: 30000 })
  await expect(page.locator('.pack-row').filter({ hasText: '可離線' })).toHaveCount(12)
  await page.goto('about:blank')
  await disconnect()
  await page.goto('/')
  await page.getByRole('button', { name: '輸入任務碼' }).click()
  await page.getByLabel('任務碼', { exact: true }).fill('ｆ１１ａ－０４')
  await page.getByRole('button', { name: '出發' }).click()
  await expect(page).toHaveURL(/F11a\?scene=4/)
  await expect(page.locator('.stage')).toBeVisible()
  await page.goto('/play/C01b')
  await expect(page.locator('.stage')).toHaveCount(0)
  await expect(page.locator('.play-page')).toContainText('下載')
})
