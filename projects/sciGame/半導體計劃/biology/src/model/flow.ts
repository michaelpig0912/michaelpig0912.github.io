import { clamp, round, random } from '../lib/math'
export const links = [[1], [0, 2, 3], [0, 3], [4], [0, 3]]
export function nextCarbon(v: number, broken: boolean) {
  return links[v].filter((j) => !broken || j !== 2)
}
export const energyStage = [
  { stock: 120, prey: 16, decomposers: 55 },
  { stock: 90, prey: 7, decomposers: 58 },
]
// Game-specific partition of net production. Units are arbitrary.
// Leaf litter + grazer waste enter the detrital path. Energy transferred is not double-counted.
export function budget(season: number, grazed: number) {
  const { stock, prey, decomposers } = energyStage[season]
  const eaten = clamp(grazed, 0, stock),
    litter = stock - eaten,
    heat = eaten * 0.55,
    remains = eaten * 0.2,
    predator = eaten * 0.25
  const detritus = litter + remains
  return {
    stock,
    eaten,
    litter,
    heat,
    remains,
    predator,
    detritus,
    prey,
    decomposers,
    ok: predator >= prey && detritus >= decomposers,
  }
}
export const masses = [1, 4, 12],
  intake = [
    [1, 2, 4, 5, 7],
    [2, 4, 5, 6, 7],
    [2, 4, 2, 3, 2],
  ]
export const concentration = [
  [1, 3, 7],
  [5, 4, 2],
  [2, 2, 2],
]
export function clearing(seed: number, stage: number) {
  const r = random(seed * 38111 + stage * 8139)
  return { place: Math.floor(r() * 2), year: 4 + Math.floor(r() * 4) }
}
export function succession(year: number, dry: boolean, pulse: boolean, event = 5) {
  const age = pulse && year >= event ? year - event : year
  const wood = (dry ? 2 : 6) * age,
    shrubs = round((dry ? 50 : 42) * Math.sin((age / 10) * 2.4)),
    grass = Math.max(0, Math.min(age * 34 + 6, 95 - wood - shrubs))
  return [grass, shrubs, wood, 100 - grass - shrubs - wood]
}
