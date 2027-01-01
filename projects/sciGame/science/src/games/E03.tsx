import { Lab, useLab, ink, tangerine, lime, cx, T, Tag, Line, Sky, Ball, Readout, Go } from './lab'
import { Slide, Btn, useTick, useGame } from './core'
import { range, clamp, round } from '../lib/math'
function Balance() {
  const { s, set, variantNo: n, check, fail } = useLab({ left: 1, right: 1, count: 1 })
  const weight = [6, 8, 4, 9][n],
    distance = [4, 3, 6, 4][n],
    budget = [3, 2, 4, 3][n]
  const a = weight * s.left,
    b = 2 * s.count * s.right,
    angle = clamp((b - a) * 0.8, -13, 13)
  return (
    <Lab
      label="槓桿兩邊的貨箱和可以移動的掛點"
      theme="sunset"
      bg="#eee9d5"
      h={369}
      stats={[
        ['左力矩', a + ' N·m'],
        ['右力矩', b + ' N·m'],
        ['支點支持力', weight + 2 * s.count + ' N'],
      ]}
      guide="圖中的傾斜是提示方向。水平時力臂為掛點到支點的距離，以力的大小乘垂直力臂核對兩邊。"
      panel={
        <>
          <Readout>
            左箱重 {weight} N，必須離支點 {distance} m。右邊每塊 2 N，最多用 {budget}{' '}
            塊。先移動左箱，再讓架子水平。
          </Readout>
          <Slide name="左掛點" min={1} max={6} unit=" m" value={s.left} onChange={(left) => set({ left })} />
          <Slide
            name="右掛點"
            min={1}
            max={6}
            unit=" m"
            value={s.right}
            onChange={(right) => set({ right })}
          />
          <Slide
            name="右邊配重"
            min={1}
            max={budget}
            unit=" 塊"
            value={s.count}
            onChange={(count) => set({ count })}
          />
          <Go
            on={() =>
              s.left !== distance
                ? fail('左箱還沒掛到指定的位置。')
                : check(
                    a === b,
                    '架子平了！左右力矩相等，支點也向上撐住兩邊的重量。',
                    a > b ? '左邊下沉。增加右側力臂或配重。' : '右邊力矩太大，把右掛點靠近支點。',
                  )
            }
          >
            交貨
          </Go>
        </>
      }
    >
      <Sky base={289} h={369} />
      <path d="M330 146L268 312H392Z" fill="#b47444" stroke={ink} strokeWidth="5" />
      <g transform={cx(330, 149, angle)}>
        <rect x="-291" y="-13" width="582" height="26" rx="9" fill="#f5d18d" stroke={ink} strokeWidth="4" />
        {range(13).map((i) => (
          <circle key={i} cx={(i - 6) * 44} r="5" fill={ink} />
        ))}
        {[-s.left, s.right].map((p, i) => (
          <g key={i} transform={cx(p * 44, 0, -angle)}>
            <path d="M0 0L-26 45H26Z" stroke={ink} strokeWidth="3" fill="none" />
            {range(i ? s.count : 1).map((j) => (
              <rect
                key={j}
                x="-34"
                y={43 + j * 22}
                width="68"
                height={i ? 21 : 49}
                rx="4"
                stroke={ink}
                strokeWidth="3"
                fill={i ? '#63b3b9' : '#ed9d5c'}
              />
            ))}
            <Tag x={0} y={-45} w={101}>
              {i ? 2 * s.count : weight} N
            </Tag>
          </g>
        ))}
      </g>
      <circle cx="330" cy="149" r="12" fill={ink} />
      <Line x={330} y={285} u={330} v={175} c={lime} d={9} arrow />
      <Tag x={330} y={336} w={234}>
        {a === b ? '水平' : '較低的一邊是' + (a > b ? '左邊' : '右邊')}
      </Tag>
    </Lab>
  )
}
import { liftState } from '../lib/motion'
function Hoist() {
  const { a, s, set, variantNo: n, check, fail } = useLab({ count: 1, rope: 0, speed: 1, t: 0, run: false })
  const pro = a === 'c',
    load = [120, 160, 200, 240][n],
    height = [4, 5, 3, 6][n],
    target = [3, 2, 4, 3][n]
  const maxForce = load / target,
    limit = height * (target + 1) - 1,
    force = load / s.count
  const rope = pro ? height * s.count : s.rope,
    power = force * s.speed,
    time = rope / s.speed,
    powerCap = load,
    allowed = height
  const drive = liftState(rope, s.count, pro ? s.speed : 4, pro ? allowed : Infinity, s.t),
    actual = drive.height
  const y = 278 - actual * 20,
    x1 = 278 - (s.count - 1) * 35,
    reset = { run: false, t: 0 }
  useTick(s.run, 63, () => set({ t: s.t + 1, run: s.t + 1 < drive.steps }))
  function run() {
    if (!rope) return fail('先設定拉繩行程。')
    if (force > maxForce + 0.0001) return fail('拉力不足，多一段承重繩可以分攤重量。')
    if (rope > limit) return fail('繩子不夠長，減少段數或行程。')
    if (pro && power > powerCap) return fail('超出馬達功率，拉繩速度得慢一些。')
    set({ run: true, t: 0 })
  }
  return (
    <Lab
      label="山屋吊車，有幾段繩子在垂直方向支撐同一個貨箱"
      bg="#e2eff4"
      theme="sky"
      h={392}
      stats={[
        ['所需拉力', round(force, 1) + ' N'],
        ['提升', round(actual, 2) + ' m'],
        [pro ? '馬達功率' : '輸入功', pro ? round(power, 1) + ' W' : round(rope * force, 1) + ' J'],
      ]}
      guide="用四倍速播放。承重繩段採用等效示意，省略繞線。手把移動距離除以承重段數，等於貨物上升高度。"
      panel={
        <>
          <Readout>
            {load} N 貨物要上升 {height} m。拉力上限 {round(maxForce, 1)} N，繩長最多 {limit} m。
            {pro ? '馬達 ' + powerCap + ' W，限時 ' + allowed + ' 秒。' : ''}
          </Readout>
          <Slide
            name="承重段數"
            min={1}
            max={5}
            value={s.count}
            onChange={(count) => set({ count, ...reset })}
          />
          {pro ? (
            <>
              <Slide
                name="拉繩速度"
                min={1}
                max={6}
                unit=" m/s"
                value={s.speed}
                onChange={(speed) => set({ speed, ...reset })}
              />
              <Readout>
                行程 {rope} m · 預計 {round(time, 2)} 秒
              </Readout>
            </>
          ) : (
            <Slide
              name="拉繩行程"
              max={25}
              value={s.rope}
              unit=" m"
              onChange={(rope) => set({ rope, ...reset })}
            />
          )}
          <Btn onClick={run} disabled={s.run}>
            升起貨箱
          </Btn>
          <Go
            disabled={s.t === 0 || s.run}
            on={() =>
              check(
                Math.abs(actual - height) < 0.01 && (!pro || time <= allowed),
                '補給到達！每多一段繩分攤拉力，手把就要走更遠。',
                pro
                  ? '時間到了！增加拉繩速度，但別超過功率上限。'
                  : actual > height
                    ? '拉過頭了，減少繩長。'
                    : '還沒到平台，再多拉一段。',
              )
            }
          >
            對接平台
          </Go>
        </>
      }
    >
      <Sky base={335} h={392} snow />
      <path d="M47 354V40H470V83M48 148L150 41" stroke="#7a6457" strokeWidth="20" fill="none" />
      <rect x="436" y={342 - height * 20} width="224" height="19" rx="3" fill={tangerine} />
      <Tag x={540} y={304 - height * 20} w={172}>
        山屋 {height} m
      </Tag>
      <Line x={55} y={342 - height * 20} u={438} v={342 - height * 20} c={tangerine} dash="5 6" />
      {range(s.count).map((i) => (
        <g key={i}>
          <Line x={x1 + i * 70} y={54} u={x1 + i * 70} v={Math.max(58, y - 27)} d={6} c="#a26a36" />
          <Ball x={x1 + i * 70} y={52} r={16} c={ink} />
        </g>
      ))}
      <g transform={cx(278, Math.max(y, 87))}>
        <rect x={x1 - 301} y="-29" width={46 + (s.count - 1) * 70} height="21" rx="7" fill={ink} />
        <rect x="-62" y="-12" width="124" height="76" rx="9" fill="#edbf74" stroke={ink} strokeWidth="4" />
        <T x={0} y={24} z={24}>
          {load} N
        </T>
      </g>
      <Tag x={511} y={365} w={280} c={ink} text="white">
        {round(drive.seconds, 2)} 秒 · {round(drive.distance, 1)} m
      </Tag>
    </Lab>
  )
}
export default function Supply() {
  return useGame().a === 'b' ? <Balance /> : <Hoist />
}
