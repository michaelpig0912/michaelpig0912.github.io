import { Lab, useLab, ink, sun, lime, cx, at, T, Tag, Line, Readout, Pick, Go } from './lab'
import { Slide, Hit, useGame } from './core'
import { range, clamp, round } from '../lib/math'
import { useId } from 'react'
function Film({ x, y, k, sharp = 1 }: { x: number; y: number; k: number; sharp?: number }) {
  return (
    <g opacity={sharp} transform={cx(x, y, 0, k)}>
      <path
        d="M-22 -5V-38L-14 -49L-5 -40H7L16 -49L22 -36V-5Q0 4 -22 -5"
        fill="#ffab4d"
        stroke={ink}
        strokeWidth="2"
      />
      <path d="M-7 -39V-32M0 -39V-29M7 -39V-32" stroke="#bd5640" strokeWidth="3" />
      <ellipse cy="-14" rx="14" ry="8" fill="#fffadf" />
      <path d="M-10 -25v5M10 -25v5M-3 -17h6l-3 4Z" stroke={ink} strokeWidth="3" strokeLinecap="round" />
    </g>
  )
}
function Projector() {
  const { s, set, variantNo: n, fail, check } = useLab({ u: 24, v: 19 })
  const f = 10,
    u = s.u,
    v = s.v,
    image = u > f ? (u * f) / (u - f) : Infinity,
    mag = v / u,
    x = 276,
    y = 170,
    k = 8,
    h = 47,
    screen = x + v * k,
    obj = x - u * k,
    offset = h * (1 - v * (1 / f - 1 / u)),
    pred = h * mag,
    sharp = Math.abs(offset) < 2
  const goal = [2, 1, 2, 1][n]
  return (
    <Lab
      label="同一束光穿過凸透鏡後在銀幕上會合，橘貓影像隨著移動變清楚"
      bg="#1b3149"
      theme="night"
      h={360}
      onDrag={(p) =>
        p < x ? set({ u: clamp(round((x - p) / k), 8, 30) }) : set({ v: clamp(round((p - x) / k), 8, 40) })
      }
      stats={[
        ['焦距', '10 cm'],
        ['預計成像', !isFinite(image) ? '無實像' : image > 40 ? '超出軌道' : round(image, 1) + ' cm'],
        ['銀幕', sharp ? '清楚' : '失焦'],
      ]}
      panel={
        <>
          <Readout>拖動底片或銀幕。讓貓倒立、清楚，大小為原圖的 {goal} 倍。</Readout>
          <Slide name="底片到鏡頭" value={u} min={8} max={30} onChange={(u) => set({ u })} unit=" cm" />
          <Slide name="鏡頭到銀幕" value={v} min={8} max={40} onChange={(v) => set({ v })} unit=" cm" />
          <Go
            on={() =>
              !sharp
                ? fail(
                    u <= f
                      ? '底片在焦點內或焦點上，銀幕接不到清楚實像。'
                      : '讓兩條光線的交會點剛好碰到銀幕。',
                  )
                : check(
                    Math.abs(mag - goal) < 0.03,
                    '戲院開場！遠近不同的清晰倒像，大小也會不同。',
                    '清楚了，但是倍率不對。底片越靠近焦點，清晰影像越大。',
                  )
            }
          >
            開演
          </Go>
        </>
      }
    >
      <Line x={14} y={y} u={646} v={y} c="#f3e4d568" dash="5 6" />
      <rect x="25" y="314" width="608" height="13" rx="6" fill="#8899af" />
      {[obj, x, screen].map((p, i) => (
        <g key={i}>
          <rect x={p - 5} y={y} width="10" height={149} fill="#879ab0" />
          <rect x={p - 17} y={305} width="34" height="21" rx="5" fill="#e4ebeb" />
        </g>
      ))}
      <path
        d={'M' + x + ' 46q-51 123 0 246q51 -123 0 -246'}
        fill="#8de4f980"
        stroke="#ace6fb"
        strokeWidth="4"
      />
      {[-1, 1].map((i) => (
        <g key={i}>
          <circle cx={x + i * f * k} cy={y} r={6} fill={sun} />
          <T x={x + i * f * k} y={y + 21} z={17} c="white">
            F
          </T>
        </g>
      ))}
      <rect x={screen - 11} y="38" height="252" width="22" rx="6" fill="#fff3d1" />
      <Film x={obj} y={y} k={1} />
      <Line x={obj} y={y - h} u={x} v={y - h} c={sun} />
      <Line x={x} y={y - h} u={screen} v={y + pred - offset} c={sun} />
      <Line x={obj} y={y - h} u={screen} v={y + pred} c={lime} />
      {sharp ? (
        <Film x={screen} y={y} k={-mag} />
      ) : (
        <ellipse
          cx={screen}
          cy={clamp(y + pred - offset / 2, 85, 248)}
          rx={clamp(Math.abs(offset) * 0.6, 8, 38)}
          ry={clamp(Math.abs(offset), 13, 61)}
          fill="#ffb348bf"
        />
      )}
      <Tag x={clamp(obj, 68, 212)} y={75} w={106}>
        底片
      </Tag>
      <Tag x={clamp(screen, 342, 587)} y={33} w={130}>
        {sharp ? '倒像 × ' + round(mag, 1) : '銀幕'}
      </Tag>
    </Lab>
  )
}
function Scope() {
  const { s, set, variantNo: n, check, fail } = useLab({ x: 0, y: 0, objective: 0, eye: 0, memo: false })
  const dx = [2, -2, 1, -1][n],
    dy = [1, 2, -2, -1][n],
    mag = [4, 10, 40][s.objective] * [10, 15][s.eye],
    scale = mag / 40
  const id = useId(),
    seen = Math.hypot(dx - s.x, dy - s.y) * 25 * scale < 118
  return (
    <Lab
      label="顯微鏡的低倍視野與待置中的星形標記"
      theme="sky"
      bg="#21354c"
      stats={[
        ['總倍率', mag + ' ×'],
        ['低倍照片', s.memo ? '已留存' : '待拍攝'],
        ['標記', !seen ? '視野外' : dx === s.x && dy === s.y ? '正中央' : '在視野內'],
      ]}
      panel={
        <>
          <Readout>先用 40 倍將橙星移到十字中央並拍照，再放大到 {n % 2 ? 600 : 400} 倍。</Readout>
          <Pick
            name="物鏡"
            items={['4×', '10×', '40×']}
            value={s.objective}
            onChange={(objective) => set({ objective })}
          />
          <Pick name="目鏡" items={['10 倍', '15 倍']} value={s.eye} onChange={(eye) => set({ eye })} />
          <Slide name="橫向置中" min={-3} max={3} value={s.x} onChange={(x) => set({ x })} />
          <Slide name="縱向置中" min={-3} max={3} value={s.y} onChange={(y) => set({ y })} />
          <Go
            on={() => {
              if (s.x !== dx || s.y !== dy) return fail('橙星還沒對上十字。視野太小時先退回低倍。')
              if (!s.memo) {
                if (mag !== 40) return fail('先在 40 倍拍一張全景。')
                set({ memo: true })
                return
              }
              check(
                mag === (n % 2 ? 600 : 400),
                '高倍照片到手！總倍率是物鏡與目鏡倍率的乘積。',
                '兩個鏡頭的倍率相乘，看看還差多少。',
              )
            }}
          >
            {s.memo ? '拍特寫' : '拍全景'}
          </Go>
        </>
      }
    >
      <defs>
        <clipPath id={id}>
          <circle cx={330} cy={175} r="144" />
        </clipPath>
      </defs>
      <circle cx={330} cy={175} r="155" fill="#acc3d6" />
      <g clipPath={'url(#' + id + ')'}>
        <rect width="660" height="350" fill="#c0e8ed" />
        <g transform={cx(330 - s.x * 25 * scale, 175 - s.y * 25 * scale, 0, scale)}>
          {range(49).map((i) => (
            <ellipse
              key={i}
              cx={((i % 7) - 3) * 55 + 4}
              cy={(Math.floor(i / 7) - 3) * 51 - 8}
              rx={25}
              ry={22}
              fill="#bee4d8"
              stroke="#7db5b7"
              strokeWidth="2"
            />
          ))}
          <path
            transform={cx(dx * 25, dy * 25)}
            d="M0 -11L3 -4L11 -4L5 2L7 10L0 6L-7 10L-5 2L-11 -4L-3 -4Z"
            fill="#f99831"
            stroke="#a85416"
          />
        </g>
        <Line x={330} y={31} u={330} v={319} dash="5 6" d={2} />
        <Line x={186} y={175} u={474} v={175} dash="5 6" d={2} />
      </g>
      <Tag x={89} y={58} w={142}>
        × {mag}
      </Tag>
    </Lab>
  )
}
function Mirror() {
  const { s, set, variantNo: n, check } = useLab({ left: 0, right: 0 })
  const up = n % 2 === 0,
    y = up ? 257 : 95,
    goal = 352 - y,
    k = up ? 1 : 2
  const names = ['水平', '右上斜', '右下斜', '垂直']
  const dir = (idx: number) => [0, -45, 45, 90][idx],
    first = dir(s.left) * 2,
    second = 2 * dir(s.right) - first
  const [u, v] = at(first, 550, 204, y),
    [p, q] = at(second, 540, 204, goal)
  return (
    <Lab
      label="兩面可轉動的反光鏡和右邊的燈箱"
      theme="night"
      bg="#142d48"
      h={352}
      panel={
        <>
          <Readout>光從左邊出發，第一面鏡子繞開牆壁，第二面把光導向右邊的金色燈箱。</Readout>
          <Pick name="第一面鏡子" items={names} value={s.left} onChange={(left) => set({ left })} />
          <Pick
            name="第二面鏡子"
            items={names.map((x) => x + ' Ⅱ')}
            value={s.right}
            onChange={(right) => set({ right })}
          />
          <Go
            on={() =>
              check(
                s.left === k && s.right === k,
                '燈箱亮了！每次反射角都和入射角相同。',
                s.left === k ? '第二面鏡子要把直行的光折回水平。' : '先讓第一條反射光通過第二面鏡子。',
              )
            }
          >
            點亮舞台
          </Go>
        </>
      }
    >
      <Line x={28} y={y} u={204} v={y} c={sun} d={6} arrow />
      <Line
        x={204}
        y={y}
        u={s.left === k ? 204 : s.left === 0 ? 323 : u}
        v={s.left === k ? goal : v}
        c={sun}
        d={6}
        arrow
      />
      {s.left === k && <Line x={204} y={goal} u={s.right === k ? 586 : p} v={q} c={sun} d={6} />}
      <rect x="318" y={up ? 162 : 0} width="56" height="190" fill="#68869b" rx="8" />
      <rect
        x="580"
        y={goal - 43}
        width="54"
        height="86"
        rx="12"
        fill={s.left === k && s.right === k ? sun : '#46596a'}
        stroke={sun}
        strokeWidth="4"
      />
      {[y, goal].map((v, i) => (
        <Hit
          key={i}
          x={204}
          y={v}
          label={'轉動鏡子' + (i + 1)}
          on={() => (i ? set({ right: (s.right + 1) % 4 }) : set({ left: (s.left + 1) % 4 }))}
        >
          <circle r="55" fill="#aad7fb24" stroke="#8fc1eb" strokeDasharray="6 5" />
          <rect
            x="-49"
            y="-6"
            width="98"
            height="12"
            rx="6"
            transform={'rotate(' + dir(i ? s.right : s.left) + ')'}
            fill="#c1f3ff"
          />
          <T x={-80} y={-40} c="white">
            {i + 1}
          </T>
        </Hit>
      ))}
    </Lab>
  )
}
export default function Lens() {
  const { a } = useGame()
  return a === 'a' ? <Projector /> : a === 'b' ? <Scope /> : <Mirror />
}
