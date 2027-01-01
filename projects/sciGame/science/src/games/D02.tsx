import {
  Lab,
  useLab,
  ink,
  teal,
  blue,
  tangerine,
  lilac,
  sun,
  cx,
  changeAt,
  T,
  Tag,
  Bars,
  Ball,
  Readout,
  Go,
} from './lab'
import { Row, Slide, Btn, useGame } from './core'
import { range, sum } from '../lib/math'
const letters = ['H', 'C', 'O', 'N'],
  weight = [1, 12, 16, 14]
const names = ['H₂O', 'CO₂', 'NH₃', 'O₂'],
  atoms = [
    [2, 0, 1, 0],
    [0, 1, 2, 0],
    [3, 0, 0, 1],
    [0, 0, 2, 0],
  ]
const paint = [blue, ink, '#c64b58', lilac]
function weigh(atoms: number[]) {
  return sum(atoms.map((v, i) => v * weight[i]))
}
function Tiles({ counts, y }: { counts: number[]; y: number }) {
  return (
    <g>
      {counts.map((k, i) => (
        <g transform={cx(96 + i * 156, y)} key={i}>
          <rect x="-70" y="-82" width="140" height="164" rx="15" fill="white" />
          <T x={0} y={-49} c={paint[i]}>
            {letters[i]} × {k}
          </T>
          {range(k).map((j) => (
            <Ball
              key={j}
              x={(j % 2) * 56 - 28}
              y={-3 + 54 * Math.floor(j / 2)}
              name={String(weight[i])}
              c={paint[i]}
              r={22}
            />
          ))}
        </g>
      ))}
    </g>
  )
}
function Weights() {
  const { s, set, variantNo: n, win, good, fail } = useLab({ step: 0, counts: [0, 0, 0, 0], mass: 0 })
  const index = (n + s.step) % 4
  return (
    <Lab
      label="依化學式放到四格秤上的相對質量砝碼"
      bg="#efeadd"
      theme="sunset"
      stats={[
        ['清單', s.step + 1 + '/3'],
        ['分子式', names[index]],
        ['砝碼總數', sum(s.counts)],
      ]}
      panel={
        <>
          <Readout>
            找齊 {names[index]} 的原子，再設定相對分子質量。相對原子質量為 H 1、C 12、O 16、N 14。
          </Readout>
          <Row>
            {letters.map((v, i) => (
              <Btn key={i} onClick={() => set({ counts: changeAt(s.counts, i, (s.counts[i] + 1) % 5) })}>
                {v} ＋
              </Btn>
            ))}
          </Row>
          <small>每格按到 4 後歸零</small>
          <Slide name="相對分子質量" max={60} value={s.mass} onChange={(mass) => set({ mass })} />
          <Go
            on={() => {
              if (atoms[index].join() !== s.counts.join())
                return fail('原子數還沒配齊。符號右下沒有數字就是一顆。')
              if (s.mass !== weigh(atoms[index])) return fail('加總每個球上的數字，這裡算的是相對質量。')
              if (s.step === 2) win('三筆紀錄都吻合！相對分子質量可以由相對原子質量加總得到。')
              else {
                set({ step: s.step + 1, counts: [0, 0, 0, 0], mass: 0 })
                good('這一件相對質量正確。')
              }
            }}
          >
            秤重出貨
          </Go>
        </>
      }
    >
      <Tag x={330} y={50} w={144} z={29} text="white" c={ink}>
        {names[index]}
      </Tag>
      <Tiles counts={s.counts} y={180} />
      <rect x={24} y={270} width={612} height="16" fill="#6b8798" rx="8" />
      <Tag x={330} y={307} w={242} text={teal}>
        登記值 {s.mass}
      </Tag>
    </Lab>
  )
}
const systems = [
  {
    formula: ['H₂', 'O₂', 'H₂O'],
    letters: ['H', 'O'],
    factors: [2, 2, 2, 1],
    stoich: [2, 1, 2],
    weight: [2, 32, 18],
  },
  {
    formula: ['N₂', 'H₂', 'NH₃'],
    letters: ['N', 'H'],
    factors: [2, 2, 1, 3],
    stoich: [1, 3, 2],
    weight: [28, 2, 17],
  },
  {
    formula: ['CO', 'O₂', 'CO₂'],
    letters: ['C', 'O'],
    factors: [1, 2, 1, 2],
    stoich: [2, 1, 2],
    weight: [28, 32, 44],
    extra: 1,
  },
  {
    formula: ['Mg', 'O₂', 'MgO'],
    letters: ['Mg', 'O'],
    factors: [1, 2, 1, 1],
    stoich: [2, 1, 2],
    weight: [24, 32, 40],
  },
]
function Balance() {
  const { s, set, variantNo: n, a, check, fail } = useLab({ nums: [1, 1, 1], runs: 0, stock: [0, 0] })
  const recipe = systems[n],
    b = a === 'b',
    f = recipe.factors,
    k = recipe.stoich,
    w = recipe.weight
  const left = [s.nums[0] * f[0], s.nums[1] * f[1] + (recipe.extra || 0) * s.nums[0]],
    right = [s.nums[2] * f[2], s.nums[2] * f[3]]
  const supplies = [
      [7, 5],
      [5, 10],
      [9, 4],
      [10, 4],
    ][n],
    max = Math.min(...supplies.map((v, i) => Math.floor(v / k[i])))
  const remaining = supplies.map((v, i) => v - k[i] * s.runs),
    mass = w[0] * supplies[0] + w[1] * supplies[1],
    product = s.runs * k[2],
    record = product * w[2] + s.stock[0] * w[0] + s.stock[1] * w[1]
  const nums = b ? s.nums : k
  return (
    <Lab
      label="左右兩側原子數的對照條或倉庫批次清單"
      bg="#dceff1"
      stats={
        b
          ? recipe.letters.map((v, i) => [
              v + ' 左／右',
              left[i] + ' ／ ' + right[i],
              left[i] === right[i] ? teal : tangerine,
            ])
          : [
              ['原料相對總量', mass],
              ['登記總量', record],
              ['組出分子式單位', product],
            ]
      }
      guide={
        b
          ? '保持每個化學式不變，把式子前面的份數改到左右兩邊一樣多。'
          : '每批照上方配方取料。下方三條顯示剩下的兩種原料和組出來的成品。'
      }
      panel={
        <>
          {b ? (
            <>
              {recipe.formula.map((v, i) => (
                <Slide
                  name={v + ' 係數'}
                  key={i}
                  min={1}
                  max={6}
                  value={s.nums[i]}
                  onChange={(k) => set({ nums: changeAt(s.nums, i, k) })}
                />
              ))}
              <Go
                on={() => {
                  if (left.join() !== right.join()) return fail('還有不同高度的原子條，先平衡那個元素。')
                  check(
                    s.nums.join() === k.join(),
                    '兩側都能逐一配對，原子沒有增加也沒有消失。',
                    '數量平了，三個數還可以一起約小！',
                  )
                }}
              >
                檢查係數
              </Go>
            </>
          ) : (
            <>
              <Readout>
                庫存　{recipe.formula[0]} × {supplies[0]}、{recipe.formula[1]} × {supplies[1]}。相對式量依序為{' '}
                {w.join('、')}。
              </Readout>
              <Slide name="生產批次" value={s.runs} max={max + 3} onChange={(runs) => set({ runs })} />
              {s.stock.map((v, i) => (
                <Slide
                  key={i}
                  name={recipe.formula[i] + ' 留在倉庫'}
                  value={v}
                  max={supplies[i]}
                  onChange={(x) => set({ stock: changeAt(s.stock, i, x) })}
                />
              ))}
              <Go
                on={() => {
                  if (s.runs !== max) return fail(s.runs > max ? '有一種原料不夠了。' : '還能再做一批！')
                  check(
                    remaining.join() === s.stock.join(),
                    '生產量達到上限，剩餘物也全部回倉。',
                    '數清沒用到的原料，再把它們的相對質量算回來。',
                  )
                }}
              >
                核對庫存
              </Go>
            </>
          )}
        </>
      }
    >
      <rect width="628" x="16" y="18" rx="17" height="76" fill={ink} />
      {recipe.formula.map((v, i) => (
        <T x={116 + i * 207} y={55} key={i} c="white" z={30}>
          {nums[i]} {v}
        </T>
      ))}
      <T x={213} y={56} c={sun} z={29}>
        ＋
      </T>
      <T x={430} y={56} c={sun} z={32}>
        →
      </T>
      {b ? (
        <Bars
          values={[left[0], right[0], left[1], right[1]]}
          labels={recipe.letters.flatMap((k) => ['左 ' + k, '右 ' + k])}
          paints={[blue, teal, blue, teal]}
          max={Math.max(...left, ...right)}
          h={124}
          y={290}
        />
      ) : (
        <Bars
          values={[...remaining.map((x) => Math.max(x, 0)), product]}
          labels={['餘 ' + recipe.formula[0], '餘 ' + recipe.formula[1], '成品']}
          max={14}
          h={128}
          y={287}
        />
      )}
      {!b && s.runs > max && (
        <Tag x={258} y={178} text="white" c={tangerine}>
          缺料
        </Tag>
      )}
    </Lab>
  )
}
export default function Team() {
  return useGame().a === 'a' ? <Weights /> : <Balance />
}
