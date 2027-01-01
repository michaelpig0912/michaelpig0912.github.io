import { test as standard, expect } from '@playwright/test'
import { offlineTest } from './connectivity'
// Online and offline playthroughs must use the same input and expected outcomes.
const installed = process.env.BIO_OFFLINE_GAMES === '1'
const disconnected = offlineTest.extend({
  page: async ({ page, disconnect, station }, use) => {
    await page.goto('/offline')
    expect(new URL(page.url()).origin).toBe(station.url)
    await page.getByRole('button', { name: '全部下載', exact: true }).click()
    await page.getByRole('button', { name: '開始下載', exact: true }).click()
    await expect(page.locator('.page-heading')).toContainText('92 / 92', { timeout: 60000 })
    await page.goto('about:blank')
    await disconnect()
    await use(page)
  },
})
const base: typeof standard = installed ? disconnected : standard
export const test = base.extend({
  page: async ({ page }, use) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await use(page)
    expect(errors).toEqual([])
  },
})
export { expect }
