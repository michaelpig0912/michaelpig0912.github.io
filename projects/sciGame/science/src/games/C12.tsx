import { Lab, useLab, ink, blue, cx, changeAt, T, Tag, Line, Ball, Readout, Pick, Go } from './lab'
import { Slide, Hit, useGame } from './core'
import { range, sum } from '../lib/math'
const symbols = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar'.split(' '),
  names = '氫氦鋰鈹硼碳氮氧氟氖鈉鎂鋁矽磷硫氯氬'
const groups = [1, 2, 13, 14, 15, 16, 17, 18],
  period = (i: number) => (i < 2 ? 0 : i < 10 ? 1 : 2),
  column = (i: number) => (i < 2 ? i * 7 : (i - 2) % 8)
const colorsByCol = ['#c47545', '#b89231', '#5b8e85', '#408c9e', '#417aab', '#5c62ab', '#905d9b', '#ad526a']
function Postal() {
  const {
    s,
    set,
    a,
    variantNo: n,
    win,
    good,
    fail,
  } = useLab({ round: 0, x: 0, y: 0, marked: [] as number[], sel: -1 })
  const team = a === 'c',
    route = team
      ? [
          [1, 9, 17],
          [2, 10],
          [8, 16],
          [4, 12],
        ][n]
      : [
          [5, 10, 17],
          [6, 13, 16],
          [7, 11, 14],
          [2, 9, 15],
        ][n],
    id = route[s.round],
    target = names[id],
    ready = s.x === column(id) && s.y === period(id)
  const choices = team ? [id, (id + 2) % 18, (id + 3) % 18, (id + 5) % 18].sort((l, r) => l - r) : []
  function mail() {
    if (!ready)
      return fail(
        s.y !== period(id)
          ? '週期是一橫排，先用原子序找到哪一排。'
          : '檢查信箱上面的族，第二族和第十三族之間有省略。',
      )
    if (team && s.sel !== id) return fail('地址對了，元素符號還沒有貼對。別忘了第二個字母要小寫。')
    if (s.round === route.length - 1)
      win(
        team
          ? '同族接力完成。從同一縱列找到了它們的家！'
          : '包裹全送達了！元素依原子序排好，重新找到自己的地址。',
      )
    else {
      set({ round: s.round + 1, marked: [...s.marked, id], sel: -1 })
      good('已送達 ' + target + '！下一件準備上車。')
    }
  }
  return (
    <Lab
      label="前十八號元素週期表，可直接點選週期和族的位置"
      theme="sky"
      bg="#e4eff3"
      guide="只列出前三週期。中間斷線代表略過的第 3 到 12 族，前十八種元素在這些欄沒有信箱。"
      stats={[
        ['送件進度', s.round + 1 + ' / ' + route.length],
        ['指定元素', target],
        ['原子序', id + 1],
      ]}
      panel={
        <>
          <Readout>
            {team
              ? '沿第 ' + groups[column(id)] + ' 族拜訪「' + target + '」，先選信箱再貼上符號。'
              : '替 ' + target + ' ' + symbols[id] + ' 找家。點信箱或用下方選擇器。'}
          </Readout>
          <Pick
            name="週期"
            items={['第一週期', '第二週期', '第三週期']}
            value={s.y}
            onChange={(y) => set({ y })}
          />
          <Pick name="族" items={groups.map((i) => i + ' 族')} value={s.x} onChange={(x) => set({ x })} />
          {team && (
            <Pick
              name="郵票"
              items={choices.map((i) => symbols[i])}
              value={choices.indexOf(s.sel)}
              onChange={(j) => set({ sel: choices[j] })}
            />
          )}
          <Go on={mail}>投遞</Go>
        </>
      }
    >
      {groups.map((v, i) => (
        <T key={i} x={60 + 76 * i} y={32} c={colorsByCol[i]} z={19}>
          {v} 族
        </T>
      ))}
      <Line x={173} y={47} u={173} v={307} dash="6 6" d={3} c="#85aab6" />
      <Tag x={330} y={99} w={336} text={blue}>
        尋找 {target}　原子序 {id + 1}
      </Tag>
      {symbols.map((v, i) => {
        const x = column(i),
          y = period(i),
          on = x === s.x && y === s.y,
          seen = s.marked.includes(i)
        return (
          <Hit
            key={v}
            label={'信箱 ' + (i + 1)}
            x={60 + x * 76}
            y={93 + y * 88}
            active={on}
            on={() => set({ x, y })}
          >
            <rect
              x="-32"
              y="-39"
              width="64"
              height="77"
              rx="9"
              fill={on ? colorsByCol[x] : seen ? '#cdf5da' : 'white'}
              stroke={colorsByCol[x]}
              strokeWidth="3"
            />
            <T x={0} y={-20} z={17} c={on ? 'white' : ink}>
              {i + 1}
            </T>
            <T x={0} y={11} z={24} c={on ? 'white' : ink}>
              {seen ? '✓' : team && route.includes(i) ? '?' : v}
            </T>
          </Hit>
        )
      })}
      <T x={330} y={326} z={18}>
        沿橫排讀週期，沿直行找同族
      </T>
    </Lab>
  )
}
const orders = [
  ['H₂O', [2, 0, 1]],
  ['CO₂', [0, 1, 2]],
  ['O₂', [0, 0, 2]],
  ['CH₄', [4, 1, 0]],
] as const
function Ship() {
  const { s, set, variantNo: n, win, good, fail } = useLab({ j: 0, p: [0, 0, 0], boxes: 1 })
  const [formula, need] = orders[(n + s.j) % 4],
    many = 2 + ((n + s.j) % 2)
  const cols = [blue, ink, '#c44d5b']
  return (
    <Lab
      label="化學式的係數決定箱數，每箱都有同樣的分子"
      theme="sky"
      bg="#e7f1fa"
      stats={[
        ['每箱', sum(s.p) + ' 顆'],
        ['總顆數', s.boxes * sum(s.p)],
        ['出貨單', s.j + 1 + ' / 3'],
      ]}
      panel={
        <>
          <Readout>
            訂單　{many}
            {formula}。一箱一個分子，前面的數字是箱數，小字是每個分子裡的顆數。
          </Readout>
          <Slide name="箱數" min={1} max={4} value={s.boxes} onChange={(boxes) => set({ boxes })} />
          {['氫', '碳', '氧'].map((k, i) => (
            <Slide
              key={k}
              name={k + '原子'}
              max={4}
              value={s.p[i]}
              onChange={(v) => set({ p: changeAt(s.p, i, v) })}
            />
          ))}
          <Go
            on={() => {
              if (s.boxes !== many) return fail('箱數和化學式前面的數字不一樣。')
              if (s.p.join() !== need.join()) return fail('每個符號沒有寫下標時是一顆，沒出現的元素不放。')
              if (s.j === 2) win('出貨完成！確認了單一分子與整批訂單的顆數。')
              else {
                good(need.filter(Boolean).length === 1 ? '這一箱只含一種元素。' : '不同元素組成了化合物。')
                set({ j: s.j + 1, p: [0, 0, 0], boxes: 1 })
              }
            }}
          >
            寄出包裹
          </Go>
        </>
      }
    >
      <Tag x={330} y={45} w={190} z={29} c={ink} text="white">
        {many}
        {formula}
      </Tag>
      {range(s.boxes).map((i) => (
        <g key={i} transform={cx(168 + 324 * (i % 2), 141 + 131 * Math.floor(i / 2))}>
          <rect
            x="-151"
            y="-55"
            width="302"
            height="110"
            rx="14"
            fill="#fff4dc"
            stroke="#b2814d"
            strokeWidth="4"
          />
          {s.p.flatMap((q, k) =>
            range(q).map((j) => (
              <Ball
                key={k + '-' + j}
                x={-90 + 90 * k + (j % 2) * 41 - 20}
                y={-19 + Math.floor(j / 2) * 42}
                c={cols[k]}
                r={19}
                name={['H', 'C', 'O'][k]}
                z={17}
              />
            )),
          )}
        </g>
      ))}
    </Lab>
  )
}
export default function Elements() {
  return useGame().a === 'b' ? <Ship /> : <Postal />
}
