import { shuffle, range, sum, round, random } from '../lib/math'
export function meadow(seed: number) {
  const group = seed % 4
  const base = shuffle([3, 3, 4, 4, 2, 3, 4, 2, 4, 3, 2, 3, 3, 4, 4, 2, 3, 4, 1, 3], seed * 178)
  return base.map((n, i) => (group === Math.floor(i / 5) ? n + 6 : n - 1))
}
export function estimate(plot: number[], sample: number[]) {
  const n = sum(sample.map((i) => plot[i])),
    actual = sum(plot)
  const total = round((n * plot.length) / sample.length)
  return { n, total, actual, density: round(n / sample.length, 2), bias: total - actual }
}
export function recapture(seed: number, pass: number) {
  const r = random(seed * 301 + pass * 127)
  const count = 30 + 2 * (seed % 5),
    marked = 8,
    caught = 10
  // Deliberately include a no-overlap sample, then a sample with known overlap.
  const overlap = pass === 0 ? 0 : pass === 1 ? 2 + (seed % 2) : 1 + Math.floor(r() * 5)
  const ids = shuffle(
    [...range(overlap), ...range(caught - overlap).map((i) => marked + i)],
    seed * 494 + pass * 123,
  )
  return {
    count,
    marked,
    caught,
    ids,
    overlap,
    total: overlap === 0 ? null : round((marked * caught) / overlap),
  }
}
export function sampleSites(seed: number) {
  const west = seed % 2 === 1
  return range(4).map((i) => {
    const lamp = i === (west ? 0 : 1)
    const water = i >= 2
    const natural = seed % 3 === 2
    const birth = water ? 3 : lamp && natural ? 8 + (seed % 2) : 4,
      death = water ? 2 : 1,
      arrive = lamp ? (natural ? 2 : 7 + (seed % 5)) : water ? 1 : 2,
      leave = lamp ? 1 : 3
    const begin = water ? 18 : 24,
      end = begin + birth - death + arrive - leave
    return {
      lamp,
      water,
      birth,
      death,
      arrive,
      leave,
      begin,
      end,
      area: water ? 4 : 6,
      climate: water
        ? [
            [26, 26, 80, 7],
            [27, 29, 75, 6],
          ]
        : [
            [10, 24, 63, null],
            [lamp ? 79 : 11, 25, 65, null],
          ],
    }
  })
}
