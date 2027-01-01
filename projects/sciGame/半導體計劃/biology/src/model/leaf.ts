// Fictional resource units over four daylight periods and two night periods.
export const skies = [
  [
    { sun: 1, loss: 1 },
    { sun: 3, loss: 2 },
    { sun: 3, loss: 3 },
    { sun: 2, loss: 1 },
    { sun: 0, loss: 1 },
    { sun: 0, loss: 1 },
  ],
  [
    { sun: 1, loss: 4 },
    { sun: 3, loss: 1 },
    { sun: 1, loss: 3 },
    { sun: 3, loss: 1 },
    { sun: 0, loss: 1 },
    { sun: 0, loss: 1 },
  ],
  [
    { sun: 3, loss: 1 },
    { sun: 1, loss: 4 },
    { sun: 3, loss: 2 },
    { sun: 1, loss: 1 },
    { sun: 0, loss: 1 },
    { sun: 0, loss: 1 },
  ],
]
export const reserve = { water: 11, sugar: 2, open: -1 }
export function account(day: typeof reserve, index: number, period: number, open: number) {
  const { sun, loss } = skies[index][period]
  const gain = Math.min(sun, open * 2)
  return { water: day.water - open * loss, sugar: day.sugar - 1 + gain, open }
}
export function canSurvive(index: number, choice: number[]) {
  let d = reserve
  for (let i = 0; i < 6; i++) {
    d = account(d, index, i, choice[i])
    if (d.water < 1 || d.sugar < 0) return false
  }
  return d.sugar >= 3
}
