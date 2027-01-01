import { random, range, unique } from '../lib/math'
export function cross(p: string, q: string) {
  return p.split('').flatMap((a) => q.split('').map((b) => [a, b].sort().join('')))
}
export function peaBatch(seed: number, round: number, n = 120) {
  const r = random((seed * 937 + round * 607) * 457)
  return range(n).map(() => Number(r() >= 0.5) + Number(r() >= 0.5) === 2)
}
export const aboVariants = ['AA', 'AO', 'BB', 'BO', 'AB', 'OO']
export const bloodGroup = (pair: string) =>
  unique(pair.split('').filter((n) => n !== 'O'))
    .sort()
    .join('') || 'O'
export function possibleTypes(p: string, q: string) {
  return unique(cross(p, q).map(bloodGroup))
}
export const suspects = [
  ['YY', 'Yy'],
  ['Yy', 'Yy'],
  ['Yy', 'yy'],
  ['YY', 'yy'],
  ['yy', 'yy'],
]
export function evidence(pos: number, record: number) {
  const [p, q] = suspects[pos],
    children = cross(p, q)
  return [
    children.some((v) => v.includes('Y')),
    children.includes('yy'),
    p === 'Yy',
    !q.includes('Y'),
    q.includes('Y'),
    children.includes('YY'),
  ][record]
}
