import { Lab, useLab, teal, tangerine, sun, lime, cx, T, Tag, Line, Plot, Sky, Readout, Go } from './lab'
import { Row, Slide, Btn, useTick, useGame } from './core'
import { range, clamp, round, pathFor } from '../lib/math'
function Pod({
  x,
  y,
  dir = 1,
  lit = 0,
  c = tangerine,
  mass,
}: {
  x: number
  y: number
  dir?: number
  lit?: number
  c?: string
  mass: number
}) {
  return (
    <g transform={cx(x, y)}>
      <g transform={'scale(' + dir + ' 1)'}>
        {lit !== 0 && (
          <path
            transform={'scale(' + Math.sign(lit) + ' 1)'}
            d="M-26 -15L-55 -5L-48 2L-63 14L-24 10Z"
            fill={sun}
            stroke="#f48746"
            strokeWidth="3"
          />
        )}
        <path
          d="M-22 17L-34 31H-12L-4 17M20 17L32 31H12L3 17"
          fill="#7c86a1"
          stroke="#252338"
          strokeWidth="4"
        />
        <path
          d="M-26 15V-15Q-24 -27 -11 -27H16L31 -11V16L17 23H-17Z"
          fill={c}
          stroke="#181f34"
          strokeWidth="3"
        />
        <rect x="-21" y="-15" width="45" height="26" rx="9" fill="#fff6d8" />
      </g>
      <T x={0} y={-2} z={16}>
        {mass} kg
      </T>
    </g>
  )
}
function Track() {
  const { s, set, variantNo: n, a, fail, check } = useLab({ x: [0], v: [0], moves: [] as number[], last: 0 })
  const heavy = a === 'b',
    mass = heavy ? 4 : 2,
    goal = (heavy ? [4, 5, 6, 7] : [6, 8, 10, 9])[n],
    x = s.x.at(-1)!,
    v = s.v.at(-1)!,
    used = s.moves.filter(Boolean).length,
    limit = heavy ? 4 : 6,
    moveLimit = 10
  const screen = (v: number) => 72 + 44 * v
  function step(k: number) {
    const vel = v + (2 * k) / mass,
      next = round(x + vel, 2)
    if (next < -0.5 || next > 12) return fail('會撞到緩衝區，改用反向推力或撤回前一步。')
    set({ x: [...s.x, next], v: [...s.v, vel], moves: [...s.moves, k], last: k })
  }
  function undo() {
    set({ x: s.x.slice(0, -1), v: s.v.slice(0, -1), moves: s.moves.slice(0, -1), last: 0 })
  }
  const stop = () =>
    check(
      x === goal && v === 0,
      '剛好停在收件區！沒施力時留住速度，反推才會煞住。',
      x === goal
        ? '到站了但還在滑動。提前一格減速試試。'
        : x > goal
          ? '滑過頭！退一步，算進減速時還會前進的距離。'
          : '還沒到收件區，看看還能滑幾格。',
    )
  return (
    <Lab
      label="月球基地的無阻力快遞車，底下分別記錄位置與速度"
      theme="night"
      bg="#152847"
      h={411}
      stats={[
        ['位置', x + ' m'],
        ['速度', v + ' m/s'],
        ['推力餘額', limit - used + ' 次'],
      ]}
      guide={
        '每回合開始時可給一次衝量，接著等速走 1 秒。圖表左邊畫位置、右邊畫速度。' +
        (heavy ? '虛線是套用相同指令的 2 kg 輕箱。' : '')
      }
      panel={
        <>
          <Readout>
            在 {moveLimit} 回合內停在 {goal} m。每次推動讓 {mass} kg 貨箱的速度改變 {2 / mass}{' '}
            m/s。滑行不花推力。
          </Readout>
          <Row>
            {[-1, 0, 1].map((k, i) => (
              <Btn
                kind={k ? '' : 'main'}
                key={i}
                disabled={s.moves.length >= moveLimit || (!!k && used >= limit)}
                onClick={() => step(k)}
              >
                {['← 左推', '滑行', '右推 →'][i]}
              </Btn>
            ))}
          </Row>
          <Readout>
            第 {s.moves.length} 回合　
            {s.moves.map((k) => (k > 0 ? '→' : k < 0 ? '←' : '○')).join(' ') || '等待出發'}
          </Readout>
          <Row>
            <Btn disabled={!s.moves.length} onClick={undo}>
              退一步
            </Btn>
            <Btn onClick={() => set({ x: [0], v: [0], moves: [], last: 0 })}>回起點</Btn>
          </Row>
          <Go on={stop}>交付包裹</Go>
        </>
      }
    >
      <Sky night h={206} base={148} />
      <circle cx={523} cy="56" r="31" fill="#74c9ee" />
      <path d="M505 40l27 -8 16 18 -18 9 -8 16 -12 -12Z" fill="#7dc090" />
      <rect
        x={screen(goal) - 30}
        y="70"
        width="60"
        height="87"
        rx="7"
        fill="#51ffc326"
        stroke={lime}
        strokeWidth="4"
        strokeDasharray="7 6"
      />
      <T x={screen(goal)} y={47} c="white" z={19}>
        收件
      </T>
      <Line x={31} y={155} u={639} v={155} c="#ccd3e4" d={7} />
      {range(13).map((i) => (
        <g key={i}>
          <Line x={screen(i)} y={159} u={screen(i)} v={169} c="#bed3eb" />
          <T x={screen(i)} y={186} z={18} c="white">
            {i}
          </T>
        </g>
      ))}
      <Pod x={screen(x)} y={119} lit={s.last} mass={mass} />
      {v !== 0 && (
        <Line x={screen(x)} y={79} u={clamp(screen(x) + v * 38, 14, 644)} v={79} c={sun} arrow d={5} />
      )}
      {[s.x, s.v].map((list, i) => {
        const left = 43 + i * 320,
          high = i ? 6 : heavy ? 24 : 12,
          low = i ? -6 : 0
        const path = (k: number) =>
          pathFor(
            list.map((p) => p * k - low),
            left,
            259,
            s.moves.length * 25.4,
            111,
            high - low,
          )
        return (
          <g key={i}>
            <T x={left + 127} y={229} c="white" z={20}>
              {i ? '速度 m/s' : '位置 m'}
            </T>
            <Plot x={left} y={259} w={254} h={111} lines={[]} end={false} bg="#e1edf2" />
            {i === 1 && <Line x={left} y={314} u={left + 254} v={314} c="#648699" dash="5 6" d={2} />}
            {heavy && <path d={path(2)} stroke="#778b9d" strokeWidth="3" strokeDasharray="5 3" fill="none" />}
            <path
              d={path(1)}
              stroke={i ? tangerine : teal}
              strokeWidth="5"
              fill="none"
              strokeLinejoin="round"
            />
            <T x={left + 127} y={394} z={17} c="#d1e5fb">
              0　→　10 秒
            </T>
          </g>
        )
      })}
    </Lab>
  )
}
function Push() {
  const { s, set, variantNo: n, check } = useLab({ left: 2, right: 2, imp: 2, t: 0, run: false })
  const L = [2, 3, 4, 2][n],
    R = [4, 2, 3, 3][n],
    J = [4, 6, 6, 3][n],
    d1 = (2 * J) / L,
    d2 = (2 * J) / R,
    t = s.t / 10
  const x1 = clamp(284 - (39 * s.imp * t) / s.left, 27, 284),
    x2 = clamp(376 + (39 * s.imp * t) / s.right, 376, 633),
    reset = { t: 0, run: false }
  useTick(s.run, 80, () => set({ t: s.t + 1, run: s.t < 19 }))
  return (
    <Lab
      label="彈簧釋放，兩台車朝相反方向滑動"
      theme="night"
      bg="#182845"
      h={330}
      stats={[
        ['左速率', round(s.imp / s.left, 2) + ' m/s'],
        ['右速率', round(s.imp / s.right, 2) + ' m/s'],
        ['總質量', s.left + s.right + ' kg'],
      ]}
      guide="兩車受到的衝量大小相同、方向相反。用衝量除以各自質量得到速率，再乘上滑行時間。兩端設有緩衝區。"
      panel={
        <>
          <Readout>
            分配 {L + R} kg，讓兩車在兩秒後分別往左滑 {d1} m、往右滑 {d2} m。
          </Readout>
          <Slide
            name="左車質量"
            min={2}
            max={5}
            unit=" kg"
            value={s.left}
            onChange={(left) => set({ left, ...reset })}
          />
          <Slide
            name="右車質量"
            min={2}
            max={5}
            unit=" kg"
            value={s.right}
            onChange={(right) => set({ right, ...reset })}
          />
          <Slide
            name="彈簧衝量"
            min={1}
            max={7}
            unit=" N·s"
            value={s.imp}
            onChange={(imp) => set({ imp, ...reset })}
          />
          <Btn onClick={() => set({ t: 0, run: true })} disabled={s.run}>
            同時放開
          </Btn>
          <Go
            disabled={s.t < 20}
            on={() =>
              check(
                s.left + s.right === L + R && (s.imp * 2) / s.left === d1 && (s.imp * 2) / s.right === d2,
                '同樣大的推力，讓較輕的車滑得更遠。兩個力分別作用在不同車上。',
                s.left + s.right !== L + R
                  ? '分配的總質量不對。'
                  : '質量較輕，得到的速率較大。再比較左右兩段距離。',
              )
            }
          >
            確認回收
          </Go>
        </>
      }
    >
      <Sky night h={330} base={200} />
      {[284 - d1 * 39, 376 + d2 * 39].map((x, i) => (
        <g key={i}>
          <rect
            x={x - 36}
            y="103"
            width="72"
            height="113"
            rx="12"
            fill="#78eac636"
            stroke={lime}
            strokeWidth="4"
            strokeDasharray="6 6"
          />
          <Tag x={clamp(x, 67, 592)} y={73} w={111}>
            {i ? d2 : d1} m
          </Tag>
        </g>
      ))}
      <Pod x={x1} y={173} dir={-1} mass={s.left} />
      <Pod x={x2} y={173} c={teal} mass={s.right} />
      <Line x={33} y={208} u={627} v={208} c="#bfcdda" d={7} />
      {s.t === 0 && (
        <path d="M314 174l5 -12 5 24 6 -24 6 24 6 -24 5 12" stroke={sun} strokeWidth="4" fill="none" />
      )}
      <Tag x={330} y={273} w={330}>
        {round((s.imp * t) / s.left, 2)} m　←　→　{round((s.imp * t) / s.right, 2)} m
      </Tag>
    </Lab>
  )
}
export default function Courier() {
  return useGame().a === 'c' ? <Push /> : <Track />
}
