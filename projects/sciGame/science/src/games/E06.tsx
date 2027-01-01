import { Lab, useLab, ink, teal, blue, sun, lime, cx, T, Tag, Line, Ball, Readout, Pick, Go } from './lab'
import { Slide, Btn, useGame, useTick } from './core'
import { range } from '../lib/math'
function Balloon({ x, y, charge, k = 1 }: { x: number; y: number; charge: number; k?: number }) {
  const c = charge === 0 ? '#768998' : charge > 0 ? '#df5e65' : '#527ad5'
  return (
    <g transform={cx(x, y, 0, k)} stroke={ink} strokeWidth="3">
      <path d="M0 81q-29 29 -3 54t0 42" stroke="#8699ac" fill="none" />
      <path d="M0 76l-11 15h22Z" fill={c} />
      <ellipse rx="73" ry="84" fill={c} />
      <ellipse
        cx="-38"
        cy="-36"
        rx="16"
        ry="24"
        transform="rotate(24 -38 -36)"
        fill="#ffffff78"
        stroke="none"
      />
      <circle cx="-15" cy="21" r="5" fill={ink} />
      <circle cx="15" cy="21" r="5" fill={ink} />
      <path d="M-7 34q7 9 14 0" fill="none" strokeLinecap="round" />
      <g stroke="none">
        <T x={0} y={-19} c="white" z={30}>
          {charge > 0 ? '＋' + charge : charge < 0 ? '−' + -charge : '0'}
        </T>
      </g>
    </g>
  )
}
function Static() {
  const { s, set, variantNo: n, check, fail } = useLab({ transfer: 0, last: 0, decay: 0 })
  useTick(s.decay > 0, 180, () => set({ decay: s.decay - 1 }))
  const goal = [3, -2, 4, -5][n],
    v = s.transfer
  return (
    <Lab
      label="兩顆氣球間的電子庫存和淨電量"
      bg="#e0f1fa"
      theme="sky"
      h={369}
      stats={[
        ['甲的電子', 6 - v],
        ['乙的電子', 6 + v],
        ['總淨電量', 0],
      ]}
      guide="模型各有六個固定正電荷。能移動的是電子，每移動一個電子，兩邊的淨電量各改變一格，方向相反。"
      panel={
        <>
          <Readout>
            讓甲帶 {goal > 0 ? '＋' : ''}
            {goal} 格電量，乙帶 {goal < 0 ? '＋' : ''}
            {-goal} 格電量。
          </Readout>
          <Btn onClick={() => set({ transfer: v + 1, last: 1, decay: 4 })} disabled={v >= 6}>
            電子　甲 → 乙
          </Btn>
          <Btn onClick={() => set({ transfer: v - 1, last: -1, decay: 4 })} disabled={v <= -6}>
            電子　乙 → 甲
          </Btn>
          <Go
            on={() =>
              goal * v < 0
                ? fail('移走電子會讓那一側變得更正。換個方向試試。')
                : check(v === goal, '兩顆氣球電量一正一負，電子沒有消失。', '電子數量還沒配合訂單。')
            }
          >
            放開氣球
          </Go>
        </>
      }
    >
      {[1, -1].map((k, i) => (
        <g key={k} transform={cx(162 + 336 * i, 0)}>
          <Balloon x={0} y={132} charge={v * k} />
          <Tag x={0} y={255} w={90}>
            {i ? '乙' : '甲'}
          </Tag>
          {range(6 - v * k).map((j) => (
            <Ball
              x={-102 + (j % 6) * 40}
              y={299 + Math.floor(j / 6) * 40}
              key={j}
              c={blue}
              name="−"
              z={18}
              r={16}
            />
          ))}
        </g>
      ))}
      {s.decay > 0 && (
        <>
          <Line x={s.last > 0 ? 263 : 397} y={123} u={s.last > 0 ? 397 : 263} v={123} c={blue} arrow d={5} />
          <T x={330} y={87} c={blue}>
            電子
          </T>
          <Ball x={330 + s.last * (2.5 - s.decay) * 35} y={123} c={blue} r={16} name="−" />
        </>
      )}
    </Lab>
  )
}
function Maze() {
  const { s, set, variantNo: n, win, fail } = useLab({ trail: [2], polarity: 1, station: 1, hits: 0 })
  const step = s.trail.length - 1,
    col = s.trail[step],
    goals = [
      [1, 2, 3, 2, 1, 2],
      [3, 3, 2, 1, 2, 2],
      [2, 1, 0, 1, 1, 2],
      [3, 4, 3, 2, 1, 2],
    ][n]
  const q = (n + step) % 2 ? 1 : -1
  const dx = s.polarity === 0 ? 0 : (s.polarity === q ? -1 : 1) * s.station
  function move() {
    const next = col + dx
    if (next !== goals[step]) {
      set({ hits: s.hits + 1 })
      return fail(
        dx === 0
          ? '前面有刺球，打開吸引或排斥。'
          : next > goals[step]
            ? '偏右了。換一邊、換電性，或關閉電站。'
            : '偏左了，注意氣球的正負號會變。',
      )
    }
    set({ trail: [...s.trail, next], hits: 0 })
    if (step === 5) win('平安穿過六排刺球！異號吸引、同號排斥。')
  }
  const x = (i: number) => 170 + i * 80,
    y = (j: number) => 317 - j * 46
  return (
    <Lab
      label="選擇充電站的方向和電性，引導氣球逐步通過六排刺球"
      theme="night"
      bg="#121f40"
      h={370}
      stats={[
        ['抵達', step + ' / 6'],
        ['這一拍', q === 1 ? '正電球' : '負電球'],
        ['碰撞', s.hits],
      ]}
      panel={
        <>
          <Readout>每拍向上走一排。電站開啟時往左或右多移一格。每過一排，下一顆氣球換成相反電性。</Readout>
          <Pick
            name="充電站"
            items={['左側', '右側']}
            value={s.station < 0 ? 0 : 1}
            onChange={(i) => set({ station: i ? 1 : -1 })}
          />
          <Pick
            name="電站電性"
            items={['負電', '關閉', '正電']}
            value={s.polarity + 1}
            onChange={(i) => set({ polarity: i - 1 })}
          />
          <Go disabled={step >= 6} on={move}>
            前進一拍
          </Go>
          <Btn disabled={step < 1} onClick={() => set({ trail: s.trail.slice(0, -1) })}>
            後退一拍
          </Btn>
        </>
      }
    >
      {range(6).map((j) =>
        range(5).map((k) => (
          <g transform={cx(x(k), y(j + 1))} key={j * 5 + k}>
            {goals[j] === k ? (
              <rect
                x={-33}
                y={-19}
                width={66}
                height={38}
                rx="8"
                fill="#41688d"
                stroke={lime}
                strokeDasharray="7 4"
                strokeWidth="3"
              />
            ) : (
              <>
                <path
                  d="M-20 0L-12 -6L-15 -16L-5 -12L0 -20L6 -12L15 -16L12 -5L20 0L12 6L15 16L4 12L0 20L-6 11L-15 16L-12 5Z"
                  fill="#e57f95"
                />
                <circle r="8" fill="#ac354f" />
              </>
            )}
          </g>
        )),
      )}
      <path
        d={s.trail.map((v, i) => (i ? 'L' : 'M') + x(v) + ' ' + y(i)).join(' ')}
        stroke={sun}
        strokeWidth="5"
        strokeDasharray="6 4"
        fill="none"
      />
      <g transform={cx(x(col), y(step))}>
        <Ball x={0} y={0} r={20} c={q > 0 ? '#d95562' : blue} name={q > 0 ? '+' : '−'} z={29} />
      </g>
      <Ball
        x={s.station === 1 ? 594 : 66}
        y={y(step)}
        r={32}
        name={['−', '○', '+'][s.polarity + 1]}
        c={s.polarity === 0 ? '#698190' : s.polarity > 0 ? '#c93a55' : blue}
        z={31}
      />
    </Lab>
  )
}
function Paper() {
  const {
    s,
    set,
    variantNo: n,
    win,
    good,
    fail,
  } = useLab({ side: -1, d: 5, j: 0, read: false, complete: false, ready: 0 })
  const q = (s.j + n) % 2 === 0 ? 1 : -1
  const left = -q,
    lifted = s.read && s.d === 1,
    x = 261 + s.d * 46 - (lifted ? 29 : 0)
  useTick(s.ready > 0, 220, () => {
    if (s.ready === 1) set({ j: 1, d: 5, read: false, side: -1, ready: 0 })
    else set({ ready: s.ready - 1 })
  })
  function lift() {
    if (s.d !== 1) return fail('把氣球靠近紙屑，讓兩端感受到的電力差更大。')
    if (s.side < 0) return fail('先預測靠近氣球的一端。')
    set({ read: true })
    if (s.side !== (q > 0 ? 1 : 0)) return fail('靠近氣球的那一端應偏向相反電性，遠端才是同號。')
    if (s.j) {
      set({ complete: true })
      win('正、負氣球都能吸起中性紙屑。紙屑兩端的受力不一樣。')
    } else {
      set({ ready: 4 })
      good('換一顆相反電性的氣球，看看哪一端靠近。')
    }
  }
  return (
    <Lab
      label="一個中性紙片內的電荷偏移示意"
      bg="#e4f1f9"
      theme="sky"
      stats={[
        ['紙片淨電量', '0'],
        ['氣球', q > 0 ? '正電' : '負電'],
        ['記錄', (s.complete ? 2 : s.ready ? 1 : s.j) + ' / 2'],
      ]}
      guide="紙片為絕緣材料。正負電荷略為偏移，圖中誇大了位移，紙片整體仍維持電中性。"
      panel={
        <>
          <Readout>先猜近端偏哪種電性，再將紙屑靠近。按下測試可看到實際分布。</Readout>
          <Slide
            name="紙片距離"
            min={1}
            max={5}
            value={s.d}
            onChange={(d) => set({ d, read: false })}
            disabled={s.ready > 0}
          />
          <Pick
            disabled={s.ready ? [0, 1] : []}
            name="預測靠近氣球的一端"
            items={['偏正', '偏負']}
            value={s.side}
            onChange={(side) => set({ side })}
          />
          <Go disabled={s.complete || s.ready > 0} on={lift}>
            嘗試吸起
          </Go>
        </>
      }
    >
      <Balloon x={111} y={146} charge={q * 3} k={1.2} />
      <g transform={cx(x, lifted ? 138 : 219)}>
        <rect
          x="-71"
          y="-79"
          width="142"
          height="158"
          rx="9"
          fill="#fffaf2"
          stroke="#ccae84"
          strokeWidth="4"
        />
        {!s.read ? (
          <T x={0} y={0}>
            中性紙片
          </T>
        ) : (
          range(3).map((i) => (
            <g key={i} transform={cx(0, (i - 1) * 46)}>
              {[-1, 1].map((k) => (
                <Ball
                  x={k * 34}
                  y={0}
                  key={k}
                  r={19}
                  c={k === left ? blue : '#d74953'}
                  name={k === left ? '−' : '+'}
                />
              ))}
            </g>
          ))
        )}
      </g>
      <Line x={214} y={314} u={Math.max(244, x - 25)} v={314} c={teal} dash="7 6" />
    </Lab>
  )
}
export default function Charge() {
  const a = useGame().a
  return a === 'a' ? <Static /> : a === 'b' ? <Maze /> : <Paper />
}
