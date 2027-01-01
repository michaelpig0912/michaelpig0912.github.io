import { range } from '../lib/math'
export function balance(gas: number, response: number) {
  const input = 100,
    reflected = 30,
    absorbed = input - reflected,
    output = 70 - 3 * gas + response
  return { input, reflected, absorbed, output, net: absorbed - output }
}
export function stopover(seed: number, site: number, start: number) {
  const offset = (seed - 1) % 4,
    early = Math.floor((seed - 1) / 4) % 2 === 0 ? 0 : 1
  const records = [2021, 2022, 2023].map((year, i) => {
    const peak = (site === early ? [15, 5, 7] : [12, 10, 12])[i] + offset
    const arrival = [15, 10, 12][i] + offset
    const stay = range(5).map((x) => x + arrival - 2)
    const available = stay.filter((day) => Math.abs(day - peak) <= 2)
    const meals = available.filter((day) => start <= day && day < start + 6)
    return { year, peak, arrival, available, meals, missed: stay.length - meals.length }
  })
  return { records, first: records[0].meals.length >= 4, ok: records.every((r) => r.meals.length >= 2) }
}
