export const floorOrders = [8, 15, 12, 17.5]
export function slideBox(force: number, resistance: number, t: number) {
  const a = force > resistance + 1 ? (force - resistance) / 2 : 0
  const v = a * 2,
    brake = resistance / 2,
    coast = Math.min(Math.max(0, t - 2), v / brake)
  const x = t <= 2 ? 0.5 * a * t * t : 2 * a + v * coast - 0.5 * brake * coast * coast
  const speed = t <= 2 ? a * t : Math.max(0, v - brake * coast)
  return {
    x,
    speed,
    a,
    end: 2 + v / brake,
    friction: !a && t < 2 ? force : speed > 0 || t < 2 ? resistance : 0,
  }
}
export function hydraulic(ratio: number, weight: number, force: number, stroke: number) {
  const capacity = force * ratio,
    actual = capacity >= weight ? stroke : 0
  return { capacity, actual, height: actual / ratio }
}
