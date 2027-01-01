import { Lab, useLab, ink, teal, cx, rad, changeAt, T, Tag, Line, Readout, Pick, Go } from './lab'
import { Slide, useGame } from './core'
import { range, clamp, round, addOrRemove } from '../lib/math'
const dirs = ['向東 →', '向西 ←', '向南 ↓', '向北 ↑']
function Chevron({ x, y, d }: { x: number; y: number; d: number }) {
  return (
    <g transform={cx(x, y, [0, 180, 90, 270][d])}>
      <Line x={-42} u={42} y={0} v={0} c="white" d={16} arrow />
      <Line x={-45} u={45} y={0} v={0} c={ink} d={7} arrow />
    </g>
  )
}
function Chart() {
  const { s, set, check, variantNo: n } = useLab({ pins: [2, 2, 2], show: [0], rated: false })
  const names = ['地形', '震央', '火山'],
    rows = ['北', '中', '南'],
    goal = [
      [4, 6, 5],
      [6, 4, 3],
      [3, 5, 7],
      [5, 3, 6],
    ][n]
  const x = (i: number) => 30 + i * 60,
    y = (i: number) => 84 + 112 * i,
    show = (i: number) => s.show.includes(i)
  const course = (columns: number[]) => columns.map((k, i) => x(k) + ',' + y(i)).join(' ')
  const move = (i: number, v: number) => set({ pins: changeAt(s.pins, i, v), rated: false })
  const aligned = goal.filter((k, i) => k === s.pins[i]).length
  return (
    <Lab
      label="三條緯線的海底地形與地震、火山帶，可拖曳三枚定位環"
      h={362}
      bg="#7fcbdb"
      theme="sea"
      onDrag={(u, v) => move(clamp(round((v - y(0)) / 112), 0, 2), clamp(round((u - 30) / 60), 1, 9))}
      stats={[
        ['圖層', s.show.length + ' / 3'],
        ['海溝定位', s.rated ? aligned + ' / 3' : '待驗證'],
      ]}
      guide="這段隱沒邊界靠近海溝。找深藍色凹槽和密集的震央，火山弧在陸地那側。拖動定位環或使用滑桿。"
      panel={
        <>
          <Pick
            name="疊圖"
            items={names}
            value={s.show}
            onChange={(i) => set({ show: addOrRemove(s.show, i), rated: false })}
          />
          {rows.map((r, i) => (
            <Slide
              name={r + '段位置'}
              min={1}
              max={9}
              key={r}
              value={s.pins[i]}
              onChange={(k) => move(i, k)}
            />
          ))}
          <Go
            on={() => {
              set({ rated: s.show.length === 3 })
              check(
                aligned === 3 && s.show.length === 3,
                '定位成功！從海圖上看，海溝和震央密集帶相鄰，火山帶大致和它們平行。',
                s.show.length < 3
                  ? '把三層線索都打開再描圖。'
                  : rows[goal.findIndex((k, i) => k !== s.pins[i])] + '段的定位環還沒套住海溝。',
              )
            }}
          >
            繪製航海圖
          </Go>
        </>
      }
    >
      {show(0) && (
        <>
          <path
            d={
              'M660 0 H' +
              (x(goal[0]) + 78) +
              'L' +
              goal.map((k, i) => x(k) + 83 + ' ' + y(i)).join('L') +
              'L' +
              (x(goal[2]) + 70) +
              ' 370H660Z'
            }
            fill="#87b580"
            stroke="#e8dd92"
            strokeWidth="14"
          />
          {[0, 1, 2].map((j) => (
            <polyline
              key={j}
              points={course(goal)}
              strokeDasharray="56 86 100 65"
              stroke={['#579bc1', '#37789c', '#22587d'][j]}
              fill="none"
              strokeWidth={72 - 24 * j}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </>
      )}
      {range(9).map((i) => (
        <g key={i}>
          <Line x={x(i + 1)} y={56} u={x(i + 1)} v={355} d={2} c="#ffffff60" />
          <T x={x(i + 1)} y={28}>
            {i + 1}
          </T>
        </g>
      ))}
      {rows.map((r, i) => (
        <g key={i}>
          <Line x={50} y={y(i)} u={646} v={y(i)} c="#ffffff75" dash="7 7" />
          <Tag x={31} y={y(i)} w={46}>
            {r}
          </Tag>
        </g>
      ))}
      {show(1) &&
        range(39).map((i) => {
          const t = i / 19,
            mid = t < 1 ? goal[0] + (goal[1] - goal[0]) * t : goal[1] + (goal[2] - goal[1]) * (t - 1)
          return (
            <circle
              key={i}
              cx={x(mid) + ((i * 47) % 44) - 8}
              cy={y(t) + ((i * 13) % 18) - 8}
              r={5 + (i % 4)}
              fill="#ffd04d"
              stroke="#6f3d2a"
              strokeWidth="2"
            />
          )
        })}
      {show(2) &&
        goal.map((k, i) => (
          <path
            key={i}
            transform={cx(x(k) + 128, y(i) - 12)}
            d="M-24 16L-9 -16H8L22 16Z"
            stroke="white"
            strokeWidth="3"
            fill="#ac422c"
          />
        ))}
      <polyline points={course(s.pins)} fill="none" stroke="#f8f7de" strokeWidth="6" strokeDasharray="11 6" />
      {s.pins.map((k, i) => (
        <g
          key={i}
          transform={cx(x(k), y(i))}
          stroke={s.rated && goal[i] === k ? teal : '#af2b5c'}
          strokeWidth={6}
        >
          <circle r={33} fill="none" stroke="white" strokeWidth="11" />
          <circle r="33" fill="#ffffff27" />
          <path d="M0 -43v16M0 27v16M-43 0h16M27 0h16" />
        </g>
      ))}
    </Lab>
  )
}
function Margin() {
  const {
    a,
    s,
    set,
    variantNo: n,
    check,
    good,
    win,
    fail,
  } = useLab({ left: 0, right: 0, angle: 15, dip: 0, scene: 0 })
  const B = a === 'b',
    target = [35, 50, 40, 30][n],
    side = n % 2 ? -1 : 1,
    dir = s.dip ? 1 : -1,
    k = (s.scene + n) % 3
  const seen = ['中央裂谷和新生海床', '被擠皺抬高的山脈', '被錯開的溪流']
  const collide = s.left === 0 && s.right === 1,
    shift = s.left === 2 + (n % 2) && s.right === 3 - (n % 2)
  const match = [s.left === 1 && s.right === 0, collide, shift][k]
  function record() {
    if (B)
      return check(
        collide && dir === side && s.angle === target,
        '斜向深入的板塊和震源排成了一列！',
        !collide
          ? '想讓兩塊相遇，箭頭應該指向哪裡？'
          : dir !== side
            ? '往更深的震源看，斜面向哪側延伸？'
            : s.angle < target
              ? '板塊比震源帶更平。'
              : '這個角度太陡了。',
      )
    if (!match)
      return fail(
        [
          '中央還要留出新海床的位置。',
          '推擠才能讓岩層起皺。',
          '把原本接在一起的溪流分開，左半段要移向' + (n % 2 ? '北' : '南') + '方。',
        ][k],
      )
    if (s.scene === 2) return win('三塊拼圖都動起來了！張裂、聚合和錯動各有不同的相對運動。')
    good(['兩側張開，出現新的海床。', '擠壓下的岩層拱了起來。', '溪谷被水平錯開了。'][k])
    set({ scene: s.scene + 1, left: 0, right: 0 })
  }
  return (
    <Lab
      label={B ? '隱沒剖面上沿斜線分布的震源與可調板塊' : '俯視南北走向的板塊邊界與兩側的運動箭頭'}
      bg="#acd4de"
      h={370}
      theme="sunset"
      stats={
        B
          ? [
              ['震源', 7],
              ['剖面', '深度向下'],
            ]
          : [
              ['地圖', s.scene + 1 + ' / 3'],
              ['北方', '向上'],
            ]
      }
      guide={
        B
          ? '兩側板塊相向時，一側會深入另一塊之下。讓淺色板塊上緣通過紅色震源。'
          : '從原本連續的地形出發，推動兩側重現地圖。向東是向右，向北是向上。'
      }
      panel={
        <>
          {!B && <Readout>還原地貌　{seen[k]}</Readout>}
          <Pick
            name="左板塊"
            items={dirs.slice(0, B ? 2 : 4).map((x) => '左 ' + x)}
            value={s.left}
            onChange={(left) => set({ left })}
          />
          <Pick
            name="右板塊"
            items={dirs.slice(0, B ? 2 : 4).map((x) => '右 ' + x)}
            value={s.right}
            onChange={(right) => set({ right })}
          />
          {B && (
            <>
              <Pick name="深入方向" items={['左下', '右下']} value={s.dip} onChange={(dip) => set({ dip })} />
              <Slide
                name="隱沒傾角"
                min={10}
                max={60}
                step={5}
                unit="°"
                value={s.angle}
                onChange={(angle) => set({ angle })}
              />
            </>
          )}
          <Go on={record}>{B ? '對準震源' : '推動拼圖'}</Go>
        </>
      }
    >
      {B ? (
        <>
          <rect y="97" width="660" height="273" fill="#a45c50" />
          <rect y="97" width="660" height="51" fill="#786055" />
          <g transform={'translate(330 97) scale(' + dir + ' 1)'}>
            <path d="M-330 0H0V33H-330Z" fill="#efd787" />
            <g transform={'rotate(' + s.angle + ')'}>
              <path d="M0 0H309V33H0Q-25 28 -25 0Z" fill="#efd787" />
              <path d="M0 0H309" stroke={ink} strokeWidth="4" />
            </g>
          </g>
          {range(7).map((i) => (
            <circle
              key={i}
              cx={330 + side * (30 + i * 42) * Math.cos(rad(target))}
              cy={97 + (30 + i * 42) * Math.sin(rad(target))}
              r="9"
              fill="#d7323a"
              stroke="#fffad3"
              strokeWidth="3"
            />
          ))}
          <Tag x={330 - side * 190} y={299} w={179}>
            震源剖面圖
          </Tag>
        </>
      ) : (
        <>
          <rect width="660" height="370" fill={k === 0 ? '#70b5ce' : '#a5cd87'} />
          {k === 2 ? (
            <path
              transform={n % 2 ? 'translate(0 370) scale(1 -1)' : undefined}
              d="M-40 248Q76 185 174 288T330 290M330 107Q441 59 495 119T690 87"
              stroke="#3589be"
              strokeWidth="34"
              fill="none"
            />
          ) : (
            range(8).map((i) => (
              <g key={i} transform={cx(330, 22 + 47 * i)}>
                {k === 0 ? (
                  <path
                    d="M-52 -24L-28 0L-50 26H52L27 0L49 -24Z"
                    fill="#4e8fb3"
                    stroke="#80dcce"
                    strokeWidth="4"
                  />
                ) : (
                  <path
                    d="M-56 17L-17 -26L4 -13L19 -19L52 17Z"
                    fill="#967a52"
                    stroke="#6f673e"
                    strokeWidth="3"
                  />
                )}
              </g>
            ))
          )}
          <Line x={330} y={4} u={330} v={370} d={5} dash="10 7" />
          <Tag x={330} y={329} w={263}>
            {seen[k]}
          </Tag>
        </>
      )}
      <Chevron x={157} y={B ? 48 : 169} d={s.left} />
      <Chevron x={503} y={B ? 48 : 169} d={s.right} />
    </Lab>
  )
}
export default function Island() {
  return useGame().a === 'a' ? <Chart /> : <Margin />
}
