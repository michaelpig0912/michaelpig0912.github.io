export const trackNames = ['烈日', '悶熱', '寒風']
export const shelters = ['看臺', '樹蔭', '緩跑', '風道', '防風棚']
export const loads = [
  [3, 4, 6, 4, 3, -1],
  [2, 4, 6, 4, 2, -1],
  [-3, -5, -3, -4, -3, 1],
]
export function runTrack(k: number, plan: number[]) {
  const h = [50],
    w = [20],
    events: string[] = []
  for (let i = 0; i < 6; i++) {
    const slot = plan[i],
      sun = i > 0 && i < 5,
      load = loads[k][i]
    const cooling = k === 2 ? [0, 1, 2, 5, sun ? -6 : -4] : [0, sun ? 5 : 1, 6, k ? 2 : 6, -2]
    let heat = h[i] + load - cooling[slot]
    const loss =
      k === 2
        ? 1
        : Math.max(1, (k === 1 ? 4 : 3) - (slot === 1 ? 1 : slot === 2 ? 2 : 0) + (slot === 3 ? 1 : 0))
    let event = k === 1 ? '濕度高，蒸發較慢' : slot === 3 ? '蒸發帶走熱' : '沿賽道前進'
    if (heat < 43) {
      heat += 1
      event = '顫抖使產熱增加'
    }
    if (heat > 57) {
      heat -= 1
      event = '皮膚血流增加，促進散熱'
    }
    h.push(heat)
    w.push(w[i] - loss)
    events.push(event)
  }
  const final = h[6]
  return {
    heat: h,
    water: w,
    events,
    ok: h.every((v) => v >= 39 && v <= 61) && final >= 44 && final <= 56 && w[6] >= 0,
    final,
  }
}
