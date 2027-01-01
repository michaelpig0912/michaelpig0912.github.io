import { sum } from '../lib/math'
export const fuelLoads = [
  { year: 2022, cap: [4, 2, 3] },
  { year: 2023, cap: [2, 2, 4] },
]
export const km = [8, 4, 11]
export function feedstock(n: number, loads: number[]) {
  const { year, cap } = fuelLoads[n],
    tons = sum(loads) * 3
  const transport = sum(loads.map((v, i) => km[i] * v * 3))
  const land = loads[1] * 0.5,
    over = loads.findIndex((v, i) => v > cap[i])
  return { tons, transport, land, over, year, cap, ok: over === -1 && tons === 18 && transport <= 150 }
}
export const units = ['節能', '太陽能', '生質能', '燃氣']
export const factors = [
  [3, 2, 1, 2],
  [0, 1, 2, 4],
  [0, 1, 2, 0],
  [0, 2, 1, 1],
]
export const targets = [22, 18, 9, 12]
export function energyMix(s: number, parts: number[]) {
  const supply = sum(parts.slice(1)),
    demand = 10 - parts[0],
    balance = supply - demand
  const totals = factors.map((cost) => sum(cost.map((v, i) => v * parts[i])))
  const breach = totals.findIndex((v, i) => v > targets[i]),
    land = s === 0 ? parts[1] > 2 : parts[2] > 1
  return { totals, breach, land, supply, demand, balance, feasible: breach === -1 && balance === 0 && !land }
}
