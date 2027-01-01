import { range, sum, round } from '../lib/math'
export function rain(slope: number, trees: number[], storm = false) {
  const paths = [
    [10, 9, 8, 4, 3, 2],
    [2, 3, 4, 8, 10, 9],
  ][slope]
  const roots = [
    [5, 7, 1, 10, 9, 3],
    [3, 9, 10, 1, 7, 5],
  ][slope]
  const hold = sum(trees.map((i) => paths[i])),
    heldSoil = sum(trees.map((i) => roots[i]))
  const total = storm ? 150 : 100,
    base = slope ? 88 : 78
  const infiltration = 100 - base + hold,
    runoff = total - infiltration
  const soil = (slope ? 44 : 36) - heldSoil + (storm ? 22 : 0)
  const limit = slope ? 67 : 57,
    soilLimit = slope ? 24 : 16
  return {
    paths,
    roots,
    hold,
    heldSoil,
    total,
    infiltration,
    runoff,
    soil,
    limit,
    soilLimit,
    ok: runoff <= limit && soil <= soilLimit,
  }
}
export function street(evening: boolean, tree: number, roof: number) {
  const hot = evening ? [1, 2, 6, 9] : [9, 6, 2, 1]
  const lanes = range(4).map((i) => {
    const sun = hot[i],
      shade = tree === i ? 6 : 0,
      green = roof === i
    const roadTemp = 32 + sun - Math.min(sun, shade),
      roofTemp = 34 + sun - (green ? 5 : 0)
    const breeze = i + (evening ? 1 : -1)
    const air = round(
      29 + (roadTemp + roofTemp - 60) * 0.15 - (tree === i ? 0.6 : 0) - (roof === breeze ? 0.45 : 0),
      1,
    )
    const particles =
      14 + (evening ? 2 * i : 2 * (3 - i)) + (tree === i && sun === 9 ? 1 : tree === i ? -2 : 0)
    return { sun, roadTemp, roofTemp, air, particles }
  })
  return { lanes, ok: lanes.every((row) => row.roadTemp <= 38 && row.roofTemp <= 40) }
}
export function filterWater(high: boolean, actions: number[], trial?: number) {
  const upstream = high && actions.includes(2)
  const raw = trial === 0 ? [52, 22, 38] : trial === 1 ? [32, 39, 38] : high ? [95, 61, 38] : [63, 42, 38]
  const input = upstream ? [63, 39, 38] : raw
  const buffer = input.map((n, i) => n - (actions.includes(0) ? [31, 5, 0][i] : 0))
  const out = buffer.map((n, i) => n - (actions.includes(1) ? [10, 21, 0][i] : 0))
  return { input, raw, buffer, out, ok: out[0] <= 25 && out[1] <= 20 }
}
