import { random, range, clamp } from '../lib/math'
export type Dot = { x: number; y: number }
export function swarm(seed: number) {
  const r = random(701 * seed)
  return range(40).map((i) => ({
    x: 27 + 275 * r() + (i < 34 === (seed % 2 === 1) ? 0 : 305),
    y: 43 + r() * 212,
  }))
}
function bounce(v: number, low: number, hi: number) {
  return v <= low ? 2 * low - v : v > hi ? 2 * hi - v : v
}
export function disperse(dots: Dot[], seed: number, t: number, open: boolean) {
  const frame = Math.imul(t + 1, 0x9e3779b9)
  const r = random((frame ^ (frame >>> 16)) + seed * 33387)
  return dots.map((p) => {
    const angle = r() * 2 * Math.PI,
      radius = 12 + r() * 53
    const x = p.x + Math.cos(angle) * radius,
      y = bounce(p.y + Math.sin(angle) * radius, 35, 260)
    return { x: open ? bounce(x, 26, 634) : p.x < 330 ? bounce(x, 26, 323) : bounce(x, 337, 634), y }
  })
}
export function left(dots: Dot[]) {
  return dots.filter((p) => p.x < 330).length
}
export function volume(out: number, plant: boolean) {
  const base = 1 + (50 - out) * 0.009
  return plant ? clamp(base, 0.62, 1.045) : clamp(base, 0.55, 1.45)
}
