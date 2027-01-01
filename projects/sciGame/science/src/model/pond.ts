import { clamp } from '../lib/math'
export type Pop = [number, number, number]
export type Adjust = -1 | 0 | 1
export type Day = { v: Pop; change: Adjust }
export const opening: Pop[] = [
  [55, 14, 86],
  [57, 44, 32],
  [62, 79, 11],
]
export const forecasts = ['水蚤警報', '晴朗平衡', '梅雨將近']
export const names = ['綠藻', '水蚤', '小魚']
export const colors = ['#358118', '#a6571d', '#2166ac']
export const weather = (scenario: number, day: number) => scenario === 2 && day >= 8 && day <= 11
export const startPond = (scenario: number): Day[] => [{ v: [...opening[scenario]], change: 0 }]
export const lost = (days: Day[]) => days.at(-1)!.v.findIndex((v) => v < 7)
export const stop = (days: Day[]) => lost(days) >= 0 || days.length >= 31
// 三個無量綱族群指數。攝食壓力先變，食物對消費者的繁殖作用落後兩天。
// 陰雨額外抑制綠藻淨增長。所有參數為遊戲設定，不能預測真實族群。
export function possible(h: Day[], act: Adjust, free = false) {
  if (stop(h)) return false
  if (act === 0) return true
  const fish = h.at(-1)!.v[2]
  return (free || used(h) < 2) && (act === -1 ? fish >= 25 : fish <= 135)
}
export function dayAfter(h: Day[], scenario: number, act: Adjust = 0): Day[] {
  if (!possible(h, act, true)) return h
  const [algae, flea, fish] = h.at(-1)!.v,
    lag = h[Math.max(0, h.length - 3)].v
  const f = clamp(fish + act * 25, 0, 150)
  const v: Pop = [
    algae * (1 + 0.3 * (1 - algae / 118) - 0.00355 * flea - (weather(scenario, h.length) ? 0.485 : 0)),
    flea * (1 + 0.006 * (lag[0] - 57) - 0.008 * (f - 32) - 0.003 * (flea - 44)),
    f * (1 + 0.003 * (lag[1] - 44) - 0.0016 * (f - 32)),
  ]
  return [...h, { v: v.map((n) => clamp(n, 0, 160)) as Pop, change: act }]
}
export const used = (days: Day[]) => days.filter((d) => d.change !== 0).length
export function runDays(scenario: number, actions: Record<number, Adjust> = {}) {
  let h = startPond(scenario)
  while (!stop(h)) {
    const a = actions[h.length - 1] || 0
    if (!possible(h, a)) throw Error('不合法的移魚次數或魚量。')
    h = dayAfter(h, scenario, a)
  }
  return h
}
export function compare(a: Day[], b: Day[]) {
  const n = Math.min(a.length, b.length),
    diffs = []
  for (let i = 1; i < n; i++) if (a[i].change !== b[i].change) diffs.push(i)
  return {
    diffs,
    elapsed: diffs.length ? a.length - diffs[0] : 0,
    valid: diffs.length === 1 && a.length - diffs[0] >= 3,
  }
}
