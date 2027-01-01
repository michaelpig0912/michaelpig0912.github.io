// Relative scores for a single design puzzle. These are not measured drag coefficients.
export const course = [
  { span: 4, goal: 34 },
  { span: 2, goal: 42 },
]
export function subRun(nose: number, width: number, tail: number, track: number) {
  const drag = 32 + [23, 1, 0][nose] + 5 * (width - 3) ** 2 + 4 * (tail - 2) ** 2
  const { span, goal } = course[track]
  return { drag, span, goal, fit: width <= span, success: width <= span && drag <= goal }
}
