import { test, expect, type Page, type Locator } from '@playwright/test'
export type Driver = ReturnType<typeof play>
export function play(page: Page) {
  const stage = page.frameLocator('#screen iframe').locator('.stage'),
    panel = page.frameLocator('#screen iframe').locator('.deck'),
    surface = page.frameLocator('#screen iframe').locator('.play-surface')
  const scope = (name: string, area: Locator = surface) =>
    area.getByRole('button', { name, exact: true }).first()
  const hit = async (...names: string[]) => {
    for (const n of names) await scope(n).click({ timeout: 3500 })
  }
  const start = async (id: string, seed = 1) => {
    // A scenario in the original classroom exercises starts fresh. Repeated visits in
    // the arcade resume instead, so advance only the difference from the saved seed.
    await page.goto('/?attempt='+Date.now()+'#'+id)
    const frame=page.frameLocator('#screen iframe')
    await expect(frame.locator('.quest')).toBeVisible()
    const prior=await page.evaluate(id=>JSON.parse(localStorage.getItem('after-school-arcade.pilot.v1.'+id)||'{}').save?.seed||1,id)
    for (let i=prior;i<seed;i++) {
      await frame.getByRole('button',{name:'換情境',exact:true}).click()
      const yes=frame.locator('[data-action="new"]')
      if(await yes.isVisible())await yes.click()
    }
    await expect(stage.first()).toBeVisible()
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
    await expect(page.frameLocator('#screen iframe').locator('.prize')).toBeVisible({ timeout: ms })
    const id=page.url().split('#')[1]
    await expect.poll(()=>page.evaluate(id=>JSON.parse(localStorage.getItem('after-school-arcade.pilot.v1.'+id)||'{}').plays||0,id)).toBeGreaterThan(0)
    test.info().annotations.push({type:'cleared',description:id})
  }
  const message = async (t: string, ms = 4500) => {
    await expect(page.frameLocator('#screen iframe').locator('.feedback')).toContainText(t, { timeout: ms })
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
