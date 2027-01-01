import {
  Lab,
  useLab,
  ink,
  teal,
  blue,
  lilac,
  sun,
  lime,
  cx,
  at,
  changeAt,
  T,
  Tag,
  Line,
  Ball,
  Readout,
  Pick,
  Go,
} from './lab'
import { Row, Slide, Btn, useTick, useGame } from './core'
import { range } from '../lib/math'
function Void() {
  return (
    <g>
      {range(95).map((i) => (
        <circle
          key={i}
          cx={(i * 213 + 91 * i * i) % 658}
          cy={(178 * i + 48 * i * i + 35) % 367}
          r={i % 3 ? 1 : 1.9}
          fill="#eef8ffab"
        />
      ))}
    </g>
  )
}
function Release() {
  const { s, set, variantNo: n, check } = useLab({ angle: 0, t: 0, run: false })
  const goal = [300, 45, 225, 120][n]
  const pos = (a: number, d: number) => {
    const [x, y] = at(a, 84, 330, 185)
    return at(a + 90, d, x, y)
  }
  const [x, y] = pos(s.angle, 0),
    [u, v] = pos(s.angle, s.t * 7),
    [endX, endY] = pos(s.angle, 90)
  const delta = Math.min(Math.abs(s.angle - goal), 360 - Math.abs(s.angle - goal))
  useTick(s.run, 70, () => set({ t: s.t + 1, run: s.t < 19 }))
  return (
    <Lab
      label="太空艙沿順時針繞行，在釋放點從切線離開，穿過兩個光環"
      theme="night"
      bg="#172349"
      h={370}
      stats={[
        ['釋放角度', s.angle + '°'],
        ['方向', '順時針'],
        ['通過光環', Number(s.t >= 9 && delta === 0) + Number(s.t >= 17 && delta === 0) + ' / 2'],
      ]}
      guide="從右側 0° 順時針轉。黃色箭頭表示當時的速度方向，藍色虛線是指向圓心的纜繩。"
      panel={
        <>
          <Readout>轉動起始角度，讓太空艙離開軌道時一口氣穿過兩個綠環。</Readout>
          <Slide
            name="釋放角度"
            value={s.angle}
            max={345}
            step={15}
            unit="°"
            onChange={(angle) => set({ angle, t: 0, run: false })}
          />
          <Row>
            <Btn onClick={() => set({ angle: (s.angle + 345) % 360, t: 0, run: false })}>退 15°</Btn>
            <Btn onClick={() => set({ angle: (s.angle + 15) % 360, t: 0, run: false })}>進 15°</Btn>
          </Row>
          <Btn onClick={() => set({ t: 0, run: true })} disabled={s.run}>
            釋放纜繩
          </Btn>
          <Go
            disabled={s.t !== 20}
            on={() =>
              check(
                delta === 0,
                '雙環通過！鬆開後維持的是切線速度，和半徑垂直。',
                '把兩個光環連成直線，看看它貼到軌道的哪一點。',
              )
            }
          >
            回收太空艙
          </Go>
        </>
      }
    >
      <Void />
      <circle
        cx="330"
        cy="185"
        r="84"
        fill="#445eab25"
        stroke="#abc5ee"
        strokeWidth="4"
        strokeDasharray="8 4"
      />
      <Ball x={330} y={185} r={44} c="#4366ae" />
      <ellipse
        cx="330"
        cy="185"
        rx="65"
        ry="13"
        transform="rotate(-18 330 185)"
        stroke="#c6afff"
        strokeWidth="6"
        fill="none"
      />
      {range(12).map((i) => {
        const [x, y] = at(i * 30, 84, 330, 185)
        return <circle key={i} cx={x} cy={y} r="4" fill="white" />
      })}
      {[63, 119].map((d) => {
        const [u, v] = pos(goal, d)
        return (
          <ellipse
            key={d}
            transform={cx(u, v, goal)}
            rx="20"
            ry="7"
            stroke={lime}
            fill="#6bebb51f"
            strokeWidth="6"
          />
        )
      })}
      {!s.t ? (
        <>
          <Line x={330} y={185} u={x} v={y} c="#8bcaf8" dash="4 3" />
          <Line x={x} y={y} u={endX} v={endY} arrow c={sun} d={5} />
        </>
      ) : (
        <Line x={x} y={y} u={u} v={v} c={sun} dash="8 6" />
      )}
      <g transform={cx(u, v, s.angle + 90)}>
        <rect x="-22" y="-12" width="34" height="24" fill="#f8f4da" rx="6" />
        <path d="M8 -12L28 0L8 12Z" fill="#ff8258" />
        <circle r="7" fill={blue} />
      </g>
    </Lab>
  )
}
function Planets() {
  const {
    s,
    set,
    variantNo: n,
    check,
    fail,
  } = useLab({ i: 0, mass: [0, 0], pull: [0, 0], landed: [false, false] })
  const M = [1, [2, 4, 3, 8][n]],
    R = [1, 2],
    weight = [8, 12, 16, 20][n]
  const gravity = M.map((k, i) => (10 * k) / R[i] ** 2),
    x = s.i,
    i = x
  function mark() {
    if (s.mass[x] !== weight) return fail('包裹沒有拆開，換個星球不會改變它的質量。')
    if (s.pull[x] !== gravity[x] * weight) return fail('表面引力跟星球質量成正比，半徑要平方後再除。')
    if (s.landed[1 - i]) {
      set({ landed: [true, true] })
      check(true, '兩站都校準完成。質量相同，秤上的重力讀數可以不同。', '')
    } else set({ landed: changeAt(s.landed, i, true), i: 1 - i })
  }
  return (
    <Lab
      label="比較兩顆星球的質量、半徑與彈簧秤重量"
      bg="#152246"
      theme="night"
      stats={[
        ['貨件質量', weight + ' kg'],
        ['星球質量倍率', M[x]],
        ['半徑倍率', R[x]],
      ]}
      panel={
        <>
          <Readout>
            第一站重力場強度取 10 N/kg。將同一件貨送到另一站，配好兩站各自的質量標籤和彈簧秤讀值。
          </Readout>
          <Pick name="降落" items={['藍星', '橘星']} value={s.i} onChange={(i) => set({ i })} />
          <Slide
            name="質量標籤"
            unit=" kg"
            max={24}
            value={s.mass[i]}
            onChange={(v) => set({ mass: changeAt(s.mass, i, v), landed: changeAt(s.landed, i, false) })}
          />
          <Slide
            name="彈簧秤"
            unit=" N"
            step={10}
            max={400}
            value={s.pull[i]}
            onChange={(v) => set({ pull: changeAt(s.pull, i, v), landed: changeAt(s.landed, i, false) })}
          />
          <Go on={mark}>校準這一站</Go>
        </>
      }
    >
      <Void />
      {R.map((r, k) => (
        <g key={k} transform={cx(164 + 333 * k, 165)}>
          <circle
            r={r * 52 + 12}
            fill="none"
            stroke={x === k ? sun : '#8493c8'}
            strokeDasharray="9 6"
            strokeWidth="3"
          />
          <Ball x={0} y={0} r={52 * r} c={k ? '#d96d47' : '#3786b4'} />
          <Line x={0} y={0} u={52 * r} v={0} c="white" />
          <T x={0} y={25} c="white" z={19}>
            {r} R
          </T>
          <Tag x={0} y={-133} w={190}>
            {k ? '橘星' : '藍星'}　{M[k]} M
          </Tag>
          <Tag x={0} y={147} w={243} c={s.landed[k] ? teal : 'white'} text={s.landed[k] ? 'white' : ink}>
            {s.landed[k] ? '✓ ' : ''}
            {s.mass[k]} kg · {s.pull[k]} N
          </Tag>
        </g>
      ))}
    </Lab>
  )
}
import { orbitPreview } from '../lib/motion'
function Orbit() {
  const { s, set, variantNo: n, check, fail } = useLab({ r: 0, v: 2, t: 0, run: false })
  const r = [4, 9, 16, 25][n],
    goal = [6, 4, 3, 2][n],
    mu = r * goal ** 2,
    r0 = s.r || Math.ceil(r * 0.75)
  const { points, e, result } = orbitPreview(mu, r0, s.v, r),
    end = points.length - 1
  const [x, y] = points[Math.min(end, s.t)],
    reset = { t: 0, run: false }
  useTick(s.run, 31, () => set({ t: Math.min(s.t + 2, end), run: s.t + 2 < end }))
  return (
    <Lab
      label="由半徑、切向初速算出圓錐曲線，青色帶是目標軌道"
      theme="night"
      bg="#16274b"
      stats={[
        ['引力參數', mu],
        ['初始半徑', r0],
        ['切向初速', s.v],
      ]}
      guide="以理想二體模型畫幾何軌道，不按真實時間播放。圓軌道滿足半徑 × 速率² ＝ 引力參數。"
      panel={
        <>
          <Readout>接上半徑 {r} 的太空城環道。調整初速，讓軌跡全程貼著青色環。</Readout>
          <Slide
            name="起始半徑"
            min={Math.ceil(0.4 * r)}
            max={Math.min(25, r * 2)}
            value={r0}
            onChange={(r) => set({ r, ...reset })}
          />
          <Slide name="切向初速" min={1} max={8} value={s.v} onChange={(v) => set({ v, ...reset })} />
          <Btn onClick={() => set({ run: true, t: 0 })} disabled={s.run}>
            預覽軌道
          </Btn>
          <Go
            disabled={s.t < end}
            on={() =>
              r0 !== r
                ? fail('先選對出發的半徑，才能接上太空城。')
                : check(
                    Math.abs(e) < 0.001,
                    '繞行一周！此刻引力提供了圓周運動需要的向心力。',
                    e < 0 ? '太慢，軌跡往內掉了。' : '太快，軌跡向外飄。',
                  )
            }
          >
            進入環道
          </Go>
        </>
      }
    >
      <Void />
      <circle cx="330" cy="175" r="114" fill="none" stroke="#84aec7" strokeWidth="19" opacity=".35" />
      <circle cx="330" cy="175" r="114" fill="none" stroke={lime} strokeWidth="3" strokeDasharray="6 5" />
      <path
        d={points
          .slice(0, s.t + 1)
          .map((p, j) => (j ? 'L' : 'M') + p.join(' '))
          .join(' ')}
        stroke={sun}
        strokeWidth="5"
        fill="none"
      />
      <Ball x={330} y={175} r={31} c={lilac} />
      {Math.hypot(x - 330, y - 175) > 32 && <Ball x={x} y={y} c="#ef7839" r={12} />}
      <Tag x={126} y={35} w={212} z={18}>
        {!s.t
          ? '等待發射'
          : s.t === end
            ? result
            : e >= 1
              ? '開放軌跡'
              : Math.abs(e) < 0.001
                ? '圓形軌道'
                : '橢圓軌道'}
      </Tag>
    </Lab>
  )
}
export default function Space() {
  const a = useGame().a
  return a === 'a' ? <Release /> : a === 'b' ? <Planets /> : <Orbit />
}
