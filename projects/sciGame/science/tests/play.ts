import { test, expect, type Page, type Locator } from '@playwright/test'
export type Driver = ReturnType<typeof play>
export function play(page: Page) {
  const stage = page.locator('.stage'),
    panel = page.locator('.deck'),
    surface = page.locator('.play-surface')
  const scope = (name: string, area: Locator = surface) =>
    area.getByRole('button', { name, exact: true }).first()
  const hit = async (...names: string[]) => {
    for (const n of names) await scope(n).click({ timeout: 3500 })
  }
  const start = async (id: string, seed = 1) => {
    await page.goto('/play/' + id + '?scene=' + seed + '&v=1')
    await expect(page.locator('.quest')).toBeVisible()
    await expect(page.locator('.stage').first()).toBeVisible()
  }
  const slide = async (label: string, value: number, index = 0) => {
    const slider = surface.getByRole('slider', { name: label, exact: true }).nth(index)
    await slider.evaluate((input: HTMLInputElement, v) => {
      const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!
      set.call(input, String(v))
      input.dispatchEvent(new Event('input', { bubbles: true }))
      input.dispatchEvent(new Event('change', { bubbles: true }))
    }, value)
    await expect(slider).toHaveValue(String(value))
  }
  const won = async (ms = 5000) => {
    await expect(page.locator('.finish-row')).toBeVisible({ timeout: ms })
    if (process.env.BIO_OFFLINE_GAMES === '1') {
      const status = await page.evaluate(() => ({
        id: location.pathname.split('/').pop(),
        online: navigator.onLine,
        controlled: !!navigator.serviceWorker.controller,
      }))
      expect(status.online).toBe(false)
      expect(status.controlled).toBe(true)
      test.info().annotations.push({ type: 'offline-win', description: status.id })
    }
  }
  const message = async (t: string, ms = 4500) => {
    await expect(page.locator('.feedback')).toContainText(t, { timeout: ms })
  }
  const press = async (name: string, n = 1) => {
    for (let i = 0; i < n; i++) await hit(name)
  }
  const nth = async (name: string, n: number) => {
    await surface.getByRole('button', { name, exact: true }).nth(n).click()
  }
  const one = async (n: number = 0) => {
    await panel.locator('.game-btn').nth(n).click()
  }
  return { hit, scope, stage, panel, surface, start, slide, won, message, press, nth, one, page }
}
