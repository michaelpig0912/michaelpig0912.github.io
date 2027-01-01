import { Undo2 } from 'lucide-react'
import {
  Quest,
  Board,
  Panel,
  Scene,
  Btn,
  Choices,
  Slide,
  Stat,
  Row,
  Confirm,
  useGame,
  usePlay,
  Arrow,
  Notebook,
  Inventory,
  Pulse,
} from './core'
import { Daphnia, Cell, Seedling } from './wildlife'
import { clamp, range, shuffle, unique, addOrRemove } from '../lib/math'

type Feature = 'heart' | 'muscle' | 'cell' | 'blood' | 'human' | 'leaf' | 'leafCell' | 'layer' | 'plant'
function ZoomArt({ kind }: { kind: Feature }) {
  const cell = kind === 'cell' || kind === 'leafCell',
    green = ['plant', 'leaf', 'leafCell', 'layer'].includes(kind)
  if (cell) return <Cell x={0} y={0} scale={2.12} plant={green} green={green} />
  if (kind === 'layer' || kind === 'muscle')
    return (
      <>
        {range(12).map((n) => (
          <g
            key={n}
            transform={'translate(' + ((n % 3) - 1) * 91 + ' ' + (Math.floor(n / 3) - 1.5) * 64 + ')'}
          >
            <Cell x={0} y={0} scale={0.85} plant={green} green={green} />
            {!green &&
              range(5).map((i) => (
                <path
                  key={i}
                  d={'M' + (i * 15 - 30) + '-17v32'}
                  stroke="#cc7a80"
                  strokeWidth="4"
                  opacity=".52"
                />
              ))}
          </g>
        ))}
      </>
    )
  if (kind === 'plant')
    return (
      <g>
        <path d="M0 104V-94" stroke="#5c923d" strokeWidth="12" />
        <path d="M0 96l-51 33m51-33 35 29M2 95v37" stroke="#a48147" strokeWidth="7" />
        {range(3).map((i) => (
          <Seedling key={i} x={0} y={50 - i * 65} k={2.3} />
        ))}
      </g>
    )
  if (kind === 'leaf')
    return (
      <g transform="rotate(19)">
        <path d="M-18 116Q-165-30 8-127Q130 48-18 116" fill="#97c959" stroke="#467334" strokeWidth="6" />
        <path
          d="M-25 136L7-110M-16 71l-47-62M-3 26l51-65M-5-23l-51-38"
          fill="none"
          stroke="#548b3f"
          strokeWidth="5"
        />
      </g>
    )
  const heart = (
    <g fill="#dc5854" stroke="#9d3033" strokeWidth="6">
      <path d="M-20-46V-102H2V-62Q7-108 26-106Q63-109 67-61L37-55V-72L31-44" />
      <path d="M6 104Q-116 16-68-45Q-19-72 0-30Q26-84 70-43Q118 20 6 104Z" />
    </g>
  )
  if (kind === 'heart') return heart
  return (
    <g fill="#ffcd95" stroke="#9b5c35" strokeWidth="3.5" strokeLinecap="round">
      <circle cy="-97" r="29" />
      <path
        d="M-32 27L-38-47L-77 14L-95 4L-46-70H46L95 4L77 14L38-47L32 27L50 118H15L0 53L-16 118H-50Z"
        fill="#8dccbe"
      />
      <g transform="translate(6 -36) scale(.18)">{heart}</g>
      {kind === 'blood' && (
        <>
          <path
            d="M6-45V-59M6-30L12 21L31 97M11 18L-28 100M6-40H-35L-77 2M6-40H37L77 2"
            stroke="#d0484a"
            fill="none"
            strokeWidth="6"
          />
          <path
            d="M-4-51V26L-19 108M-1 20L23 109M-3-47H-43L-86-2M-3-47H42L85 0"
            stroke="#8d4767"
            strokeWidth="4"
            fill="none"
          />
        </>
      )}
    </g>
  )
}
function Lift() {
  const { seed, say, win } = useGame(),
    plant = seed % 2 === 0
  const path: Feature[] = plant
    ? ['leafCell', 'layer', 'leaf', 'plant']
    : ['cell', 'muscle', 'heart', 'blood', 'human']
  const labels = plant
    ? ['葉肉細胞', '葉肉組織', '葉片', '整株植物']
    : ['心肌細胞', '心肌組織', '心臟', '循環系統', '人體']
  const [s, set] = usePlay({ at: 0, inspect: 0, marked: false, previous: 0 })
  const order = shuffle(range(path.length), seed * 237)
  function ride(i: number) {
    const before = s.at
    if (i !== s.at + 1) {
      set({ ...s, inspect: i })
      say(i === s.at ? '就在這一層。' : '跳太遠就看不到原來的標記了。', 'miss')
      return
    }
    set({ ...s, at: i, inspect: i, previous: before })
    if (i === path.length - 1)
      win('找到完整個體了！' + (plant ? '同一片葉子也是整株植物的一部分。' : '一路保留著心臟裡的小標記。'))
    else say(labels[before] + '是' + labels[i] + '的一部分。', 'ok')
  }
  return (
    <Quest
      title="電梯故障了！把鏡頭逐層拉遠，不能跳過相鄰的一層。按站名預覽，再接回影像。"
      theme={plant ? 'leaf' : 'heart'}
      foot="採用國中常見的組成層次簡圖。不同組織會一起構成器官。模型只強調其中一條路徑。"
    >
      <Board>
        <Scene h={350} label="組成層次電梯" color="#edf4e5">
          {[s.at, s.inspect].map((k, i) => (
            <g key={i} transform={'translate(' + (165 + i * 330) + ' 154)'}>
              <rect x="-150" y="-141" width="300" height="278" rx="17" fill="#fffcf0" />
              <g transform="scale(.92)">
                <ZoomArt kind={path[k]} />
                <Pulse
                  x={k === path.length - 1 ? 6 : 0}
                  y={k >= 3 && !plant ? -36 : 0}
                  r={k < 3 ? 10 : 5}
                  color="#f6b331"
                />
              </g>
              <text fontSize="20" y="173" textAnchor="middle">
                {i ? '預覽　' : '目前　'}
                {labels[k]}
              </text>
            </g>
          ))}
          <Arrow x={299} y={156} toX={360} toY={156} />
        </Scene>
      </Board>
      <Panel>
        <Notebook title="已接回的鏡頭">{labels.slice(0, s.at + 1).join(' → ')}</Notebook>
        <Inventory
          items={order.map((i) => labels[i])}
          value={order.indexOf(s.inspect)}
          onChange={(n) => set({ ...s, inspect: order[n] })}
        />
        <Row>
          <Btn disabled={!s.at} onClick={() => set({ ...s, at: s.at - 1, inspect: s.at - 1 })}>
            <Undo2 size={16} />
            退一層
          </Btn>
          <Btn kind="main" onClick={() => ride(s.inspect)}>
            接回鏡頭
          </Btn>
        </Row>
      </Panel>
    </Quest>
  )
}
const molecules = ['葡萄糖', '三酸甘油酯', '蛋白質片段']
const elements = ['碳 C', '氫 H', '氧 O', '氮 N']
const color = ['#454c56', '#f4f8ed', '#dd6554', '#6395dc']
function Molecule() {
  const { seed, win, say } = useGame(),
    [s, set] = usePlay({ k: (seed - 1) % 3, picked: [] as number[], open: false, complete: [] as number[] })
  const atoms = [
    [0, 1, 2, 0, 1, 0, 1, 2, 1, 0, 2],
    [0, 1, 1, 0, 1, 0, 1, 0, 2, 0, 1],
    [0, 1, 3, 2, 0, 3, 0, 2, 1, 0, 1],
  ][s.k]
  const marked = unique(atoms)
  const verify = () => {
    if (!s.open) return say('拉開行李，找一找有哪些元素。')
    if (s.picked.length !== marked.length || !marked.every((i) => s.picked.includes(i)))
      return say('行李格還沒完全對上。相同元素只要一格。', 'miss')
    const complete = unique([...s.complete, s.k])
    set({ ...s, complete })
    if (complete.length === 3) win('三件行李都還原了，這次只在蛋白質片段裡找到氮。')
    else say('封裝成功！換一件行李。', 'ok')
  }
  return (
    <Quest
      title="把三件分子行李打開，找出組成元素。相同的元素只用一格。"
      theme="night"
      foot="只標示這些例子中出現的元素種類，圖中的排列與數量不代表實際結構式或比例。不同脂質或蛋白質也可能含有其他元素。"
    >
      <Board>
        <Scene label="分子行李內的元素" h={330} color="#283e55">
          <rect
            x="254"
            y="15"
            width="152"
            height="51"
            rx="14"
            stroke="#bb944d"
            strokeWidth="12"
            fill="none"
          />
          <rect
            x="40"
            y="38"
            width="580"
            height="266"
            rx="40"
            stroke="#bd773c"
            strokeWidth="6"
            fill="#df9f58"
          />
          <rect x="60" y="57" width="540" height="226" rx="29" fill="#ffedc8" />
          {s.open ? (
            atoms.map((n, i) => (
              <g
                key={i}
                transform={
                  'translate(' + (112 + (i % 6) * 86 + (i > 5 ? 37 : 0)) + ' ' + (i < 6 ? 120 : 217) + ')'
                }
              >
                <circle
                  r="32"
                  fill={color[n]}
                  stroke={s.picked.includes(n) ? '#119564' : '#6c5b50'}
                  strokeWidth={s.picked.includes(n) ? 6 : 2}
                />
                <text textAnchor="middle" y="8" fill={n === 1 ? '#30474e' : 'white'} fontSize="24">
                  {'CHON'[n]}
                </text>
              </g>
            ))
          ) : (
            <text x="330" y="185" textAnchor="middle" fontSize="43" fill="#8c5a2f">
              {molecules[s.k]}
            </text>
          )}
        </Scene>
      </Board>
      <Panel>
        <Choices
          items={molecules.map((t, i) => t + (s.complete.includes(i) ? ' ✓' : ''))}
          value={s.k}
          onChange={(k) => set({ ...s, k, open: false, picked: [] })}
        />
        <Btn active={s.open} onClick={() => set({ ...s, open: !s.open })}>
          {s.open ? '合起行李' : '打開行李'}
        </Btn>
        <Inventory
          items={elements}
          value={s.picked}
          onChange={(i) => set({ ...s, picked: addOrRemove(s.picked, i) })}
        />
        <Confirm onClick={verify}>封裝</Confirm>
      </Panel>
    </Quest>
  )
}
const scaleList = [
  ['樹蛙', '4 cm', 0.04, '4 × 10⁻² m'],
  ['小水蚤', '2 mm', 0.002, '2 × 10⁻³ m'],
  ['細胞', '50 μm', 0.00005, '5 × 10⁻⁵ m'],
  ['小顆粒', '80 nm', 0.00000008, '8 × 10⁻⁸ m'],
] as const
function Scale() {
  const { seed, win, say } = useGame()
  const [s, set] = usePlay({ n: 0, unit: 1, value: 1, powers: seed % 2 === 0, marks: [] as number[] })
  const order = shuffle(range(4), seed * 89),
    i = order[s.n],
    sample = scaleList[i],
    size = sample[2],
    units = ['m', 'mm', 'μm', 'nm']
  const actual = size * 10 ** (s.unit * 3),
    ratio = actual / s.value
  function file() {
    if (Math.abs(s.value - actual) > 1e-6) {
      say(ratio > 1 ? '標尺還比目標短，換個刻度。' : '標尺太長了。', 'miss')
      return
    }
    const marks = unique([...s.marks, i])
    if (marks.length === 4) {
      set({ ...s, marks })
      win('四張照片對上了，同一個長度可以有不同寫法。')
      return
    }
    set({ ...s, n: s.n + 1, marks, value: 1 })
  }
  return (
    <Quest
      title="每張照片只剩一支伸縮尺。選刻度單位，讓橘色標尺和照片的兩端對齊。"
      theme="sky"
      foot="以假想樣本的長度練習。1 m 等於 1,000 mm，1 mm 等於 1,000 μm，1 μm 等於 1,000 nm。"
    >
      <Board>
        <Scene label="照片與可更換單位的標尺" color="#d7eced" h={330}>
          <text textAnchor="middle" fontSize="24" x="330" y="40">
            {sample[0]}　{s.powers ? sample[3] : sample[1]}
          </text>
          <g transform="translate(330 151)">
            {i === 0 ? (
              <>
                <ellipse rx="173" ry="67" fill="#79b140" stroke="#487843" strokeWidth="4" />
                {[-1, 1].map((a) => (
                  <g key={a}>
                    <circle cx={a * 111} cy="-44" r="35" fill="#fff9d6" stroke="#426f36" strokeWidth="6" />
                    <circle cx={a * 111} cy="-42" r="21" fill="#17272c" />
                  </g>
                ))}
                <path d="M-78 0Q0 45 78 0" fill="none" stroke="#294c31" strokeWidth="6" />
              </>
            ) : i === 1 ? (
              <Daphnia k={1.87} />
            ) : i === 2 ? (
              <Cell x={0} y={0} plant scale={2.1} />
            ) : (
              <circle r="73" fill="#966dcc" stroke="#684097" strokeWidth="5" />
            )}
          </g>
          <path d="M92 57V274M568 57V274" stroke="#418798" strokeDasharray="6 5" strokeWidth="3" />
          <path d="M92 70H568" stroke="#30585b" strokeWidth="5" />
          <path
            d={'M92 268h' + clamp(476 / ratio, 2, 600)}
            stroke="#e88439"
            strokeWidth="13"
            strokeLinecap="round"
          />
          <text textAnchor="middle" fontSize="20" x="330" y="310">
            {s.value + ' ' + units[s.unit]}
            {ratio > 240 ? ' · 太小' : ratio < 0.83 ? ' · 超出畫面' : ''}
          </text>
        </Scene>
      </Board>
      <Panel>
        <Row>
          <Stat name="照片" value={s.n + 1 + ' / 4'} />
          <Btn onClick={() => set({ ...s, powers: !s.powers })}>切換表示法</Btn>
        </Row>
        <Choices items={units} value={s.unit} onChange={(unit) => set({ ...s, unit })} />
        <Slide
          value={s.value}
          min={1}
          max={100}
          name="刻度"
          unit={' ' + units[s.unit]}
          onChange={(value) => set({ ...s, value })}
        />
        <Btn kind="main" onClick={file}>
          接回照片
        </Btn>
      </Panel>
    </Quest>
  )
}
export default function A05() {
  const { a } = useGame()
  return a === 'a' ? <Lift /> : a === 'b' ? <Molecule /> : <Scale />
}
