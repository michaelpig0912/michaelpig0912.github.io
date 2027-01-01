import { asset } from './paths'
import raw from '../content/catalog.json'
export const { games, units } = raw
export type Game = (typeof games)[number]
export type Unit = (typeof units)[number]
export type Mission = Game['missions'][number]
export const allMissions = games.flatMap((g) => g.missions)
export const gameFor = (id: string) => games.find((g) => g.id === id.slice(0, 3))
export const missionFor = (id: string) => allMissions.find((m) => m.id === id)
export const unitFor = (g: Game) => units.find((u) => u.id === g.unit)!
export const terms = { A: '七上', B: '七下', C: '八上', D: '八下', E: '九上', F: '九下', X: '跨科' } as const
export const semester = (unit: string) => terms[unit[0] as keyof typeof terms]
export const byGrade = { 七年級: 'AB', 八年級: 'CD', 九年級: 'EF', 跨科: 'X' } as const
export const gradeOf = (id: string) =>
  Object.entries(byGrade).find(([, s]) => s.includes(id[0]))?.[0] || '跨科'
export const gradeKey = (key: string) =>
  /^[ABCDEFX]/.test(key) ? Object.values<string>(byGrade).find((k) => k.includes(key[0])) || '' : ''
export const inGrade = (id: string, filter: string) => !filter || filter.includes(id[0])
export const gradeWords = (id: string) => {
  const name = gradeOf(id),
    n = ['七年級', '八年級', '九年級'].indexOf(name)
  return n < 0
    ? '跨科 跨領域'
    : name +
        ' 國' +
        '一二三'[n] +
        ' ' +
        semester(id) +
        ' ' +
        '國' +
        '一二三'[n] +
        semester(id)[1] +
        ' ' +
        semester(id)[1] +
        '學期'
}
export const art = (id: string, min = false) => asset('/art/' + id + (min ? '-min' : '') + '.webp')
export const picks = [
  'A02',
  'C01',
  'E11',
  'B14',
  'D11',
  'F05',
  'X05',
  'A15',
  'A11',
  'B05',
  'B08',
  'A08',
  'B03',
  'B12',
  'B16',
  'A06',
  'A03',
  'B10',
  'B09',
  'A17',
  'B13',
  'B01',
  'B02',
  'B06',
  'A01',
  'A04',
  'A05',
  'A07',
  'A09',
  'A10',
  'A12',
  'A13',
  'A14',
  'A16',
  'A18',
  'B04',
  'B07',
  'B11',
  'B15',
  'B17',
  'B18',
  'B19',
  'B20',
  ...games
    .filter((g) => /^[CDEFX]/.test(g.id) && !['C01', 'E11', 'D11', 'F05', 'X05'].includes(g.id))
    .map((g) => g.id),
]
export const defaultMission = (g: Game) =>
  (({ A02: 'A02b', B14: 'B14b' }) as Record<string, string>)[g.id] || g.missions[0].id
export function matched(g: Game, q: string) {
  const s = (
    gradeWords(g.id) +
    ' ' +
    g.name +
    g.id +
    g.genre +
    g.tag +
    g.tease +
    g.story +
    unitFor(g).name +
    unitFor(g).keys +
    g.missions.map((m) => [m.id, m.name, m.how, m.check, ...m.codes].join(' ')).join(' ')
  )
    .toLowerCase()
    .normalize('NFKC')
  return q
    .normalize('NFKC')
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .every((w) => s.includes(w))
}
export function boundedSeed(value: unknown, initial = 1) {
  const n = Number(value)
  return Number.isInteger(n) && n >= 1 && n <= 99999 ? n : initial
}
export const playLink = (mission: string, seed = 1) =>
  '/play/' + mission + '?scene=' + String(boundedSeed(seed)) + '&v=1'
export const directCode = (id: string, seed: number) => id + '-' + String(boundedSeed(seed)).padStart(2, '0')
export function fromCode(input: string) {
  const m = input
    .normalize('NFKC')
    .trim()
    .match(/^([ABCDEFX]\d{2})([a-z])(?:[- ](\d{1,5}))?$/i)
  if (!m) return null
  const id = m[1].toUpperCase() + m[2].toLowerCase()
  return missionFor(id) && Number(m[3] || 1) > 0 ? playLink(id, boundedSeed(m[3])) : null
}
export const slug = (s: string) => s.trim().toLowerCase().normalize('NFKC')
