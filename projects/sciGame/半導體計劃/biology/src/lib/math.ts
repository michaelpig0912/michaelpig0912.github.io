export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(v, min))
export function random(seed: number) {
  let x = seed | 0 || 19
  return () => {
    x = (Math.imul(1664525, x) + 1013904223) >>> 0
    return x / 4294967296
  }
}
export function shuffle<T>(a: readonly T[], seed: number) {
  const r = random(seed),
    out = [...a]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}
export const unique = <T>(a: T[]) => [...new Set(a)]
export const range = (n: number) => Array.from({ length: n }, (_, i) => i)
export const sum = (a: number[]) => a.reduce((x, y) => x + y, 0)
export function round(n: number, k = 0) {
  const v = Math.pow(10, k)
  return Math.round(n * v) / v
}
export const avg = (a: number[]) => sum(a) / Math.max(a.length, 1)
export function pathFor(values: number[], x: number, y: number, w: number, h: number, hi = 100) {
  return values
    .map(
      (v, i) =>
        (i ? 'L' : 'M') +
        round(x + (i * w) / Math.max(1, values.length - 1), 2) +
        ',' +
        round(y + h * (1 - clamp(v / hi)), 2),
    )
    .join(' ')
}
export const dist = (x: number, y: number, a: number, b: number) => Math.hypot(a - x, b - y)
export const addOrRemove = <T>(a: T[], v: T) => (a.includes(v) ? a.filter((k) => k !== v) : [...a, v])
