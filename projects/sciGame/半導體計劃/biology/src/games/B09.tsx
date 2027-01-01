import { Undo2, ZoomIn, ZoomOut, Flag } from 'lucide-react'
import {
  Quest,
  Board,
  Panel,
  Scene,
  Btn,
  Choices,
  Stat,
  Row,
  Confirm,
  useGame,
  usePlay,
  Chip,
  Hit,
  Notebook,
} from './core'
import { range, shuffle, unique } from '../lib/math'

const animals = ['蜻蜓成蟲', '無翅工蟻', '蜘蛛', '蠍子']
const features = ['步足', '翅膀', '尾部']
const marks = [
  ['六隻腳', '八隻腳'],
  ['無翅', '有翅'],
  ['無螫針尾', '有螫針尾'],
]
const grid = [
  [0, 1, 0],
  [0, 0, 0],
  [1, 0, 0],
  [1, 0, 1],
]
function Arthropod({ type, x, y, k = 1 }: { type: number; x: number; y: number; k?: number }) {
  const n = grid[type][0] ? 4 : 3
  return (
    <g
      transform={'translate(' + x + ' ' + y + ') scale(' + k + ')'}
      fill={['#398d8b', '#af603b', '#73536a', '#c57437'][type]}
      stroke="#513c32"
      strokeWidth="3.5"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {!type && (
        <g fill="#b9e1e6" stroke="#488f9e">
          {[-1, 1].map((f) => (
            <g key={f} transform={'scale(' + f + ' 1)'}>
              <path d="M0-17Q107-94 106-52Q115-23 0-13 M0-11Q116-27 102 8Q92 36 0-4" />
            </g>
          ))}
        </g>
      )}
      {range(n).map((i) => (
        <g key={i} transform={'translate(0 ' + (i * 12 - 18) + ')'}>
          <path
            d={
              'M0 0L-35 ' +
              (i * 8 - 13) +
              'l-18 ' +
              (i * 13 - 20) +
              'M0 0L35 ' +
              (i * 8 - 13) +
              'l18 ' +
              (i * 13 - 20)
            }
            fill="none"
          />
        </g>
      ))}
      {type === 3 && (
        <>
          <path
            d="M0 30C8 96 95 63 71 27"
            fill="none"
            stroke="#a8622c"
            strokeWidth="15"
            strokeDasharray="14 3"
          />
          <path d="M72 35Q89 5 55 3Q68 12 64 32ZM-9-29Q-63-81-56-36L-42-43L-42-29ZM9-29Q63-81 56-36L42-43L42-29Z" />
        </>
      )}
      {type === 1 && <path d="M-3-44L-24-68H-48M3-44L24-68H48" fill="none" />}
      <ellipse cy={type ? 27 : 39} rx={[8, 23, 32, 23][type]} ry={type ? 27 : 52} />
      <ellipse cy="-10" rx={type === 2 ? 24 : 16} ry="23" />
      <circle cy="-38" r={type ? 16 : 21} />
      {[-1, 1].map((f) => (
        <circle key={f} cx={f * 8} cy="-43" r="4" fill="#ffeabc" stroke="none" />
      ))}
    </g>
  )
}
function SearchTree() {
  const { seed, say, win } = useGame(),
    target = (seed - 1) % 4,
    masked = seed % 4 === 0 ? 2 : -1
  const [s, set] = usePlay({ log: [] as number[], pending: -1 })
  const pool = s.log.reduce(
    (left, i) => (i === masked ? left : left.filter((n) => grid[n][i] === grid[target][i])),
    range(4),
  )
  const canSplit = (i: number) => unique(pool.map((n) => grid[n][i])).length > 1
  function photo(i: number) {
    if (!canSplit(i)) return say('這些候選在這裡都一樣，換一個真能分成兩邊的特徵。', 'miss')
    if (s.log.length >= 2) return say('只剩兩格底片。退一步就能重拍。')
    set({ ...s, pending: i })
  }
  function branch(j: number) {
    const i = s.pending
    if (j !== (i === masked ? 2 : grid[target][i]))
      return say('回到放大鏡，找出和這張底片相符的特徵。', 'miss')
    set({ pending: -1, log: [...s.log, i] })
  }
  function finish() {
    if (s.pending !== -1 || !s.log.length) return say('選一個拍攝部位，到分岔口選路。')
    if (pool.length === 1) return win('找到' + animals[pool[0]] + '！你的二分線索每一步都排除了候選。')
    if (s.log.includes(masked) && features.every((_, i) => i === masked || !canSplit(i)))
      return win('關鍵部位被擋住了。留下 ' + pool.map((n) => animals[n]).join('、') + '，等下一張照片。')
    say('還有能區分牠們的部位。可以退一步換條路。', 'miss')
  }
  const active = s.pending
  return (
    <Quest
      title="只有兩張底片。自己選能把候選分成兩群的部位，再沿新照片走到分岔的另一頭。看不清就保留候選。"
      foot="只比較這四個代表標本，不把單一特徵當成整個類群的通則。蠍子的螯為觸肢，這裡只數步足。"
    >
      <Board>
        <Scene h={354} label="候選標本和分岔觀察" role="group" color="#e3eed1">
          {range(4).map((n) => (
            <g
              key={n}
              transform={'translate(' + (87 + n * 162) + ' 88)'}
              opacity={pool.includes(n) ? 1 : 0.32}
            >
              <rect
                x="-75"
                y="-73"
                width="150"
                height="163"
                fill="#fffdf5"
                stroke="#8daf87"
                strokeWidth="2.5"
                rx="19"
              />
              <Arthropod type={n} x={0} y={-17} k={0.56} />
              <text y="72" fontSize="20" textAnchor="middle">
                {animals[n]}
              </text>
              {!pool.includes(n) && <path d="M-61-48L63 67" stroke="#95432d" strokeWidth="9" />}
            </g>
          ))}
          <rect x="20" y="198" width="620" height="137" rx="22" fill="#fffef4" />
          {active < 0 ? (
            <>
              <text x="330" y="249" fontSize="23" textAnchor="middle">
                底片　{s.log.length} / 2
              </text>
              <text x="330" y="301" fontSize="21" textAnchor="middle">
                {s.log.map((i) => (i === masked ? '被遮住' : marks[i][grid[target][i]])).join(' → ') ||
                  '點部位補拍，找下一個分岔'}
              </text>
            </>
          ) : (
            <>
              <circle cx="106" cy="267" r="61" fill="#d4e6d0" />
              {active === masked ? (
                <path d="M69 315Q26 220 147 216Q185 304 69 315" fill="#629347" />
              ) : active === 0 ? (
                <g transform="translate(106 267)" stroke="#503e32" strokeWidth="5">
                  <rect x="-10" y="-38" width="20" height="76" rx="10" fill="#90643f" />
                  {range(grid[target][0] ? 4 : 3).map((i) => (
                    <path key={i} d={'M-45 ' + (i * 22 - 34) + 'h90'} />
                  ))}
                </g>
              ) : (
                <text x="106" y="276" textAnchor="middle" fontSize="20">
                  {marks[active][grid[target][active]]}
                </text>
              )}
              {marks[active].map((word, i) => (
                <g key={i}>
                  <text x={290 + i * 218} y="226" fontSize="16" textAnchor="middle">
                    {pool.filter((n) => grid[n][active] === i).length} 個候選
                  </text>
                  <Chip x={290 + i * 218} y={274} h={65} w={192} label={word} action={() => branch(i)} />
                </g>
              ))}
            </>
          )}
        </Scene>
      </Board>
      <Panel>
        <Notebook title={'還有 ' + pool.length + ' 個候選'}>
          {pool.map((n) => animals[n]).join('、')}
        </Notebook>
        <Choices
          items={features.map((t) => '拍' + t)}
          value={active}
          disabled={active >= 0 ? range(3) : s.log}
          onChange={photo}
        />
        {active >= 0 && <Btn onClick={() => branch(2)}>被遮住，兩邊都留</Btn>}
        <Row>
          <Btn onClick={() => set({ pending: -1, log: active >= 0 ? s.log : s.log.slice(0, -1) })}>
            <Undo2 size={17} />
            退一步
          </Btn>
          <Btn kind="main" onClick={finish}>
            封存候選
          </Btn>
        </Row>
      </Panel>
    </Quest>
  )
}
const specimens = [
  ['虎', 'Panthera', 'tigris'],
  ['豹', 'Panthera', 'pardus'],
  ['家貓', 'Felis', 'catus'],
  ['狼', 'Canis', 'lupus'],
]
const alias = [
  ['大花', '斑點', '花臉', '灰影'],
  ['金紋', '大花', '小虎', '月影'],
]
function Names() {
  const { seed, say, win } = useGame(),
    [s, set] = usePlay({ l: -1, r: -1, open: false, paired: [] as number[] })
  const right = shuffle(range(4), 398 * seed)
  const match = () => {
    if (s.l < 0 || s.r < 0) return say('左右各選一筆紀錄。')
    if (!s.open) return say('俗名可能誤導，打開雙名資料再合併。')
    if (s.l !== s.r)
      return say(
        specimens[s.l][1] === specimens[s.r][1] ? '屬名一樣，種小名不同。' : '同一個綽號可能指向不同物種。',
        'miss',
      )
    const paired = [...s.paired, s.l]
    set({ ...s, paired, l: -1, r: -1 })
    if (paired.length === 4) win('四組都歸檔了。學名的第一個字是屬名，搭配種小名才能定位到種。')
  }
  return (
    <Quest
      title="兩地觀察員各有四筆紀錄。打開雙名資料，選左右各一筆把同種紀錄合在一起。小心同名的「大花」。"
      theme="sky"
      foot="大花等是遊戲中的在地暱稱。物種學名採 ITIS 所列雙名，屬名開頭大寫，種小名小寫，以斜體標示。"
    >
      <Board>
        <Scene label="兩地生物簿的俗名和雙名" role="group" h={402} color="#e1eee4">
          {[range(4), right].map((rows, j) => (
            <g key={j} transform={'translate(' + (167 + 326 * j) + ' 0)'}>
              <text fontSize="21" textAnchor="middle" y="40">
                {j ? '南站' : '北站'}
              </text>
              {rows.map((n, i) => {
                const selected = (j ? s.r : s.l) === n,
                  done = s.paired.includes(n)
                return (
                  <Hit
                    key={i}
                    x={0}
                    y={95 + 85 * i}
                    label={(j ? '南站' : '北站') + alias[j][n]}
                    disabled={done}
                    active={selected}
                    on={() => set(j ? { ...s, r: n } : { ...s, l: n })}
                  >
                    <rect
                      x="-153"
                      y="-38"
                      width="306"
                      height="76"
                      rx="16"
                      fill={done ? '#d5e1c0' : selected ? '#ffdf84' : '#fffcf1'}
                      stroke={selected ? '#945920' : '#6d9c7c'}
                      strokeWidth="2"
                    />
                    <text fontSize="21" textAnchor="middle" y={s.open ? -9 : 6}>
                      {done ? '✓ ' + specimens[n][0] + ' · ' : ''}
                      {alias[j][n]}
                    </text>
                    {s.open && (
                      <text
                        fontSize="21"
                        textAnchor="middle"
                        y="21"
                        style={{ fontFamily: 'Georgia, serif', fontStyle: 'italic' }}
                      >
                        {specimens[n][1] + ' ' + specimens[n][2]}
                      </text>
                    )}
                  </Hit>
                )
              })}
            </g>
          ))}
        </Scene>
      </Board>
      <Panel>
        <Row>
          <Stat name="已合併" value={s.paired.length + ' / 4'} />
          <Btn onClick={() => set({ ...s, open: !s.open })}>{s.open ? '只看暱稱' : '打開雙名'}</Btn>
        </Row>
        <Notebook title="左右對照">
          {[s.l, s.r].map((n, j) => (
            <div key={j}>
              {j ? '南' : '北'}　
              {n < 0 ? (
                '？'
              ) : s.open ? (
                <i>
                  {specimens[n][1]} {specimens[n][2]}
                </i>
              ) : (
                alias[j][n]
              )}
            </div>
          ))}
        </Notebook>
        <Confirm onClick={match}>合併這兩筆</Confirm>
      </Panel>
    </Quest>
  )
}
const levels = ['界', '門', '綱', '目', '科', '屬', '種']
const locationOf = (v: number) => [
  '動物界',
  '脊索動物門',
  '哺乳綱',
  '食肉目',
  v === 3 ? '犬科' : '貓科',
  ['豹屬', '豹屬', '貓屬', '犬屬'][v],
  specimens[v][0],
]
function Hotel() {
  const { seed, say, win } = useGame(),
    [s, set] = usePlay({ third: false, level: 0, proof: [] as number[] })
  const list = s.third ? [0, 1, seed % 2 ? 2 : 3] : [0, 1],
    labels = list.map(locationOf)
  const target = levels.findIndex((_, i) => unique(labels.map((row) => row[i])).length > 1) - 1
  function change(level: number) {
    set({ ...s, level, proof: unique([...s.proof, level]) })
  }
  function submit() {
    if (s.level !== target)
      return say(
        s.level > target
          ? '這一層已經分開了。放大前的哪一層仍然同住？'
          : '還有更小的共同房間，試試往裡面走。',
        'miss',
      )
    if (!s.proof.includes(target + 1)) return say('進下一層看看牠們真的分開了沒，再回來插旗。')
    if (!s.third) {
      set({ ...s, third: true, proof: [] })
      return say('第三位房客來了。哪裡放得下全部房客？', 'ok')
    }
    win('房間找齊了！虎和豹同屬，第三位房客要在' + labels[0][target] + '才會和牠們同住。')
  }
  return (
    <Quest
      title="縮放旅館地圖。進到房客分開的一層，再回到最靠近的共同房間插旗。第三位房客也要住進來。"
      theme="sunset"
      foot="依 ITIS 的分類資料簡化成七個主要階層，略去中間層級。分類依據更新時可能調整。共享階層是這組標本的分類比較依據，不直接量測分歧年代。"
    >
      <Board>
        <Scene h={378} label="分類旅館的七層巢狀房間" role="group" color="#f7eed5">
          {levels.map((l, i) => (
            <Chip
              x={54 + i * 92}
              y={43}
              w={77}
              h={63}
              key={l}
              active={s.level === i}
              label={l}
              action={() => change(i)}
            />
          ))}
          {range(s.level + 1).map((i) => (
            <rect
              key={i}
              x={12 + i * 7}
              y={90 + i * 7}
              width={636 - i * 14}
              height={274 - i * 14}
              rx={29 - i}
              fill={i === s.level ? '#fffdf2' : '#dfcb9d'}
              stroke="#ac8955"
              strokeWidth="2"
            />
          ))}
          {unique(labels.map((row) => row[s.level])).map((val, i, all) => {
            const w = 533 / all.length,
              x = 330 + (i - (all.length - 1) / 2) * w
            return (
              <g key={val} transform={'translate(' + x + ' 225)'}>
                <rect
                  x={-w / 2 + 4}
                  y="-86"
                  width={w - 8}
                  height="175"
                  rx="19"
                  fill={['#d9eac8', '#f9dfc7', '#d1e7ef'][i]}
                />
                <text fontSize="25" textAnchor="middle" y="-33">
                  {val}
                </text>
                <text fontSize="22" textAnchor="middle" y="35">
                  {list
                    .filter((_n, j) => labels[j][s.level] === val)
                    .map((n) => specimens[n][0])
                    .join(' · ')}
                </text>
              </g>
            )
          })}
        </Scene>
      </Board>
      <Panel>
        <Notebook title={(s.third ? '三' : '兩') + ' 位房客'}>
          {labels[0].slice(0, s.level + 1).join(' → ')}（虎的路線）
        </Notebook>
        <Row>
          <Btn disabled={s.level === 0} onClick={() => change(s.level - 1)}>
            <ZoomOut size={17} />
            往外
          </Btn>
          <Btn disabled={s.level === 6} onClick={() => change(s.level + 1)}>
            <ZoomIn size={17} />
            往內
          </Btn>
        </Row>
        <Btn kind="main" onClick={submit}>
          <Flag size={17} />
          全員同住這層
        </Btn>
      </Panel>
    </Quest>
  )
}
export default function B09() {
  const { a } = useGame()
  return a === 'a' ? <SearchTree /> : a === 'b' ? <Names /> : <Hotel />
}
