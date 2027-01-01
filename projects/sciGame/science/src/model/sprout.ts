export type Way = -1 | 0 | 1
export type Shoot = { x: number; lag: Way; light: Way; changes: number }
export const mazes = [
  { first: 3, second: 7, top: 10, side: -1 },
  { first: 4, second: 8, top: 11, side: 1 },
]
export const root: Shoot = { x: 0, lag: 0, light: 0, changes: 0 }
export function grow(last: Shoot, light: Way) {
  return { x: last.x + last.lag, lag: light, light, changes: last.changes + Number(last.light !== light) }
}
export function status(x: number, y: number, maze: number) {
  const { first, second, top, side } = mazes[maze]
  if (Math.abs(x) > 3) return 'wall'
  if ((y === first && x !== 2 * side) || (y === second && x !== -2 * side)) return 'gate'
  if (y >= top) return x === 0 ? 'win' : 'exit'
  return 'growing'
}
