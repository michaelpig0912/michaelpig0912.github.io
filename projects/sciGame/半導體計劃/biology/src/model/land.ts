import { range, unique, shuffle } from '../lib/math'
export const reserves = [
  { name: '西林', terrain: 0, species: ['霧蛙', '山鳥'], trait: '斑紋' },
  { name: '林帶', terrain: 0, species: ['山鳥'], trait: '' },
  { name: '東林', terrain: 0, species: ['霧蛙', '山鳥'], trait: '素色' },
  { name: '溪谷', terrain: 1, species: ['溪蝦', '小魚'], trait: '' },
  { name: '村落', terrain: 3, species: [], trait: '' },
  { name: '水塘', terrain: 1, species: ['小魚', '蓮花'], trait: '' },
  { name: '沙洲', terrain: 2, species: ['沙蟹', '海鳥'], trait: '' },
  { name: '漁港', terrain: 3, species: [], trait: '' },
  { name: '潮間帶', terrain: 2, species: ['沙蟹', '海星'], trait: '' },
]
export function reserveScore(ids: number[]) {
  const keep = ids.map((i) => reserves[i])
  const link = (i: number, j: number) =>
    Math.abs(i - j) === 3 || (Math.floor(j / 3) === Math.floor(i / 3) && Math.abs(i - j) === 1)
  const visited = new Set(ids.slice(0, 1))
  for (const i of visited)
    ids.forEach((j) => {
      if (link(i, j)) visited.add(j)
    })
  const source = unique(keep.map((x) => x.trait).filter(Boolean)).length
  const habitats = unique(keep.map((x) => x.terrain)).length
  const connected = ids.length === 3 && visited.size === 3
  const access = !ids.some((i) => reserves[i].terrain === 3)
  const kinds = unique(keep.flatMap((v) => v.species)).length
  return {
    source,
    habitats,
    kinds,
    connected,
    access,
    forest: connected && source === 2 && access,
    coast: connected && source >= 1 && habitats === 3 && access,
  }
}
export function citizenBatch(seed: number) {
  const gap = shuffle(range(9), seed * 797).slice(0, 2)
  const cells = range(9).filter((i) => !gap.includes(i)),
    twice = cells[seed % cells.length]
  const reports = shuffle([...cells, twice], seed * 351)
  return { gap, reports }
}
