import { round, range } from '../lib/math'
export function fishery(low: boolean, quota: number, rest: boolean, protectedParts: number) {
  const stock = [low ? 38 : 88],
    birds = [60],
    yieldLog = [0]
  for (const year of range(5)) {
    const fish = stock[year]
    const removed = Math.min(0.58 * fish, quota * (1 - protectedParts / 10) * (rest ? 0.86 : 1))
    const parents = fish - removed,
      capacity = 100,
      rate = (rest ? 0.73 : 0.45) + 0.045 * protectedParts
    const grown = rate * parents * (1 - parents / capacity)
    stock.push(Math.min(capacity, parents + grown))
    birds.push(Math.min(100, Math.max(0, birds[year] + (parents - 43) / 7)))
    yieldLog.push(yieldLog[year] + removed)
  }
  const target = low ? [67, 42, 57] : [58, 78, 70]
  const series = [stock, yieldLog, birds].map((values) => values.map((n) => round(n)))
  const feasible = series.every((values, i) => values[5] >= target[i])
  return { series, target, feasible, take: series[1].map((n, i, log) => (i ? n - log[i - 1] : 0)) }
}
