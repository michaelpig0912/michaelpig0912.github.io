import { range } from '../lib/math'
export function Daphnia({
  x = 0,
  y = 0,
  k = 1,
  flip = false,
}: {
  x?: number
  y?: number
  k?: number
  flip?: boolean
}) {
  return (
    <g
      transform={'translate(' + x + ' ' + y + ') scale(' + (flip ? -k : k) + ' ' + k + ')'}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path
        d="M-19-16Q-18-34-2-29C12-28 28-15 27 3Q26 21 45 34L22 25C-4 34-30 14-19-16Z"
        fill="#ffdeb1"
        opacity=".94"
        stroke="#9a602a"
        strokeWidth="1.5"
      />
      <path d="M-13-12Q-7 9 19 20Q-5 7 0-17" stroke="#e59634" strokeWidth="5" fill="none" opacity=".7" />
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i}>
          <path d={'M-8 ' + (-5 + i * 4) + 'q-7 7 -18 10'} fill="none" stroke="#ad7444" strokeWidth="1.2" />
          <circle
            cx={9 + Math.sin(i * 0.6) * 9}
            cy={-15 + i * 6.5}
            r={3.7}
            fill="#e69542"
            stroke="#b0561e"
            strokeWidth=".7"
          />
        </g>
      ))}
      <path
        d="M-18-17l-17-8-16 6m16-6-12-9M-13-23l-10-19-20-5m20 5-17 4"
        fill="none"
        stroke="#875830"
        strokeWidth="1.7"
      />
      <path
        d="M-48-33l-8-6m10 7-8-1m12-13-8-3m16 4-6-7m-3 30-10 1m13 0-9 6m11-24-9 5"
        fill="none"
        stroke="#b88343"
      />
      <circle cx="-12" cy="-21" r="5.8" stroke="#ffe8be" strokeWidth="2" fill="#152925" />
      <circle cx="-13" cy="-23" r="1.6" fill="white" />
      <path d="M-1-25Q22-18 23 6" fill="none" stroke="white" strokeWidth="2.3" opacity=".85" />
    </g>
  )
}
export function FishArt({
  x,
  y,
  k = 1,
  flip = false,
  color = '#ff984f',
}: {
  x: number
  y: number
  k?: number
  flip?: boolean
  color?: string
}) {
  return (
    <g
      transform={'translate(' + x + ' ' + y + ') scale(' + (flip ? -k : k) + ' ' + k + ')'}
      stroke="#824b28"
      strokeWidth="1.3"
      strokeLinejoin="round"
    >
      <path d="M12 0Q27-14 32-11Q28-1 33 11Q27 15 12 0 M-7-7Q4-21 14-6 M-3 5Q9 19 14 6" fill="#ffba55" />
      <path d="M-24 0Q-13-22 19 0Q-13 21-24 0Z" fill={color} />
      <path d="M-17 4Q-7 1 11 3Q-6 14-17 4" fill="#ffe5ae" stroke="none" />
      <circle cx="-13" cy="-2" r="4.8" fill="#fffbed" />
      <circle cx="-14" cy="-2" r="2.5" fill="#253d3f" stroke="none" />
      <path d="M-3-1Q-2 2 6 4Q6-1-3-1" fill="#f68236" />
      <path d="M-21 1q3 3 6 1" fill="none" />
    </g>
  )
}
export function Lotus({ x, y, k = 1 }: { x: number; y: number; k?: number }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + k + ')'} stroke="#285b42" strokeWidth="1.8">
      <path d="M1 0L-14 11A37 12 0 1 1 12 11Z" fill="#8cc84e" />
      <path d="M-27-3L20 3M-4 0L16-8" opacity=".4" stroke="#e1fa93" />
      <g fill="#ffafb6" stroke="#b6506a" strokeWidth="1.3">
        {[-58, -29, 0, 29, 58].map((r) => (
          <path key={r} transform={'rotate(' + r + ')'} d="M0-26Q-16-8 0-3Q15-8 0-26Z" />
        ))}
      </g>
      <ellipse cy="-6" rx="7" ry="3" fill="#ffd352" stroke="none" />
    </g>
  )
}
export function Seedling({ x, y, k = 1, angle = 0 }: { x: number; y: number; k?: number; angle?: number }) {
  return (
    <g
      transform={'translate(' + x + ' ' + y + ') rotate(' + angle + ') scale(' + k + ')'}
      fill="#a6d83b"
      stroke="#255c32"
      strokeWidth="2.4"
      strokeLinejoin="round"
    >
      <path d="M0 6Q-4-20-35-17Q-33 8 0 6Z" />
      <path d="M0 6Q7-26 35-21Q34 5 0 6Z" />
      <path d="M-22-9L0 6L22-12" fill="none" strokeWidth="1.4" />
      <circle cy="6" r="10.4" fill="#b8e153" />
      <path d="M-4 4v2M4 4v2M-2 9q2 3 4 0" fill="none" strokeLinecap="round" />
    </g>
  )
}
export function Cell({
  x,
  y,
  scale = 1,
  plant = false,
  green = false,
}: {
  x: number
  y: number
  scale?: number
  plant?: boolean
  green?: boolean
}) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + scale + ')'}>
      {plant && (
        <rect
          x="-55"
          y="-37"
          width="110"
          height="74"
          rx="7"
          fill="#bee788"
          stroke="#477c3b"
          strokeWidth="5"
        />
      )}
      {plant ? (
        <rect
          x="-50"
          y="-32"
          width="100"
          height="64"
          rx="7"
          fill="#e5f9b1"
          stroke="#217960"
          strokeWidth="2"
        />
      ) : (
        <path
          fill="#fdd3cc"
          stroke="#ad5962"
          strokeWidth="2.5"
          d="M-51-4Q-47-31-17-36Q34-46 48-10Q56 25 24 33Q-35 46-51-4Z"
        />
      )}
      {plant && <rect x="-17" y="-22" width="51" height="45" rx="12" fill="#b8e1df" />}
      {green &&
        range(10).map((i) => (
          <ellipse key={i} cx={-36 + (i % 5) * 18} cy={i < 5 ? -26 : 26} rx="6" ry="3" fill="#599f33" />
        ))}
      <circle cx={plant ? -31 : 3} r="13" fill="#9966b0" stroke="#724480" strokeWidth="2" />
      <circle cx={plant ? -28 : 6} cy="1" r="5" fill="#713787" />
      {[-22, 27].map((x, i) => (
        <ellipse key={i} cx={x} cy={i ? 15 : -18} rx="9" ry="4" fill="#f9a351" stroke="#9f5741" />
      ))}
    </g>
  )
}
