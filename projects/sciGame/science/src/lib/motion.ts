import { clamp, range } from './math'

/** Geometry preview. The signed eccentricity chooses which apsis is at launch.
 * Stop at the first contact or the edge of the view. An unbound trajectory
 * never wraps around the second, nonphysical branch of the conic. */
export function orbitPreview(mu: number, radius: number, speed: number, target: number) {
  const e = (speed * speed * radius) / mu - 1
  const points: number[][] = []
  let result = '一周完成'
  for (let i = 0; i <= 72; i++) {
    const a = (i * Math.PI) / 36,
      d = 1 + e * Math.cos(a)
    const rho = d > 0 ? (((114 * radius) / target) * (1 + e)) / d : Infinity
    const limit = Math.min(
      315 / Math.max(0.00001, Math.abs(Math.cos(a))),
      160 / Math.max(0.00001, Math.abs(Math.sin(a))),
    )
    const r = clamp(rho, 42, limit)
    points.push([330 + r * Math.cos(a), 175 + r * Math.sin(a)])
    if (rho <= 42) {
      result = '碰到行星'
      break
    }
    if (rho >= limit) {
      result = e >= 1 ? '已逃逸' : '移出畫面'
      break
    }
  }
  return { points, e, result }
}

/** One tick is a quarter of a simulated second, shown at 4x speed. */
export function liftState(rope: number, strands: number, speed: number, limit: number, tick: number) {
  const seconds = Math.min(tick / 4, limit, rope / speed)
  return {
    height: (speed * seconds) / strands,
    distance: speed * seconds,
    seconds,
    steps: Math.ceil(4 * Math.min(limit, rope / speed)),
  }
}

/** Release from rest, h in metres, m g = 100 N. The carpet covers the last
 * length metres of the 14 m platform. Solve the stop location before sampling
 * for display, so a stop between grid lines can't leave kinetic energy. */
export function parkPath(height: number, rise: number, length: number, braking: boolean) {
  const level = (p: number) =>
    p < 0.45
      ? (height * (1 + Math.cos((p / 0.45) * Math.PI))) / 2
      : p < 0.77
        ? (rise * (1 - Math.cos(((p - 0.45) / 0.32) * Math.PI))) / 2
        : rise
  const start = 1 - (length / 14) * 0.23
  const loss = (p: number) => clamp(((p - start) / 0.23) * 14, 0, length) * 50
  const left = 100 * (height - rise)
  const stop =
    left <= 0
      ? 0.45 + (0.32 * Math.acos(1 - (2 * height) / rise)) / Math.PI
      : braking && left <= length * 50
        ? start + (left / 50 / 14) * 0.23
        : braking
          ? 1.085
          : 1
  const at = (p: number) => {
    const h = level(p),
      l = loss(p),
      k = 100 * (height - h) - l
    return { p, h, l, k: k < 1e-7 ? 0 : k }
  }
  return {
    terrain: range(101).map((i) => at(i / 100)),
    track: range(Math.ceil(stop * 100) + 1).map((i) => at(Math.min(stop, i / 100))),
  }
}
