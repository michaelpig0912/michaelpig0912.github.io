import { Send } from 'lucide-react'
import {
  Quest,
  Board,
  Panel,
  Scene,
  Btn,
  Choices,
  Slide,
  Row,
  Trail,
  useGame,
  usePlay,
  useTick,
  Notebook,
} from './core'
import { clamp, range, round, shuffle, unique } from '../lib/math'
import { chime } from '../lib/sound'

const shapeNames = ['雙圓件', '三角長鏈', '分開的圓件']
const products = ['兩個小圓件', '短三角件', '雙圓件']
const lineNames = ['圓形拆件', '三角拆件', '圓形組裝']
function Cargo({
  kind = 0,
  x = 0,
  y = 0,
  cut = false,
}: {
  kind?: number
  x?: number
  y?: number
  cut?: boolean
}) {
  const d = (kind === 2 ? !cut : cut) ? 49 : 24
  return (
    <g transform={'translate(' + x + ' ' + y + ')'} strokeWidth={3} strokeLinejoin="round">
      {[-1, 1].map((v, i) => (
        <g key={i} transform={'translate(' + v * d + ' 0)'}>
          {kind === 1 ? (
            <path d="M0-30L24 18H-24Z" fill="#e38f4d" stroke="#9d562e" />
          ) : (
            <circle r="23" fill={i ? '#ec9b8c' : '#f0b35c'} stroke="#a05b3b" />
          )}
        </g>
      ))}
      {d === 24 && <rect x="-5" y="-6" width="10" height="12" rx="3" fill="#9c552e" />}
    </g>
  )
}
function Sorting() {
  const { seed, say, win } = useGame(),
    order = shuffle([0, 1, 2, 0], seed * 1377)
  const [s, set] = usePlay({ i: 0, line: 0, t: 0, auto: false, bad: false, kept: [] as number[] })
  const item = order[s.i],
    ok = s.line === item
  useTick(s.auto, 65, () => {
    const t = s.t + 1
    if (t === 10 && !ok) {
      set({ ...s, t, auto: false, bad: true })
      say('包裹卡在凹槽外。換一條能接住它的路線。', 'miss')
      return
    }
    if (t >= 21) {
      const kept = [...s.kept, item]
      chime('found')
      set({ ...s, i: Math.min(s.i + 1, 3), t: 0, auto: false, kept })
      if (s.i >= 3) win('四份訂單都完成了，圓形拆件酵素還在原地待命。')
      else say('送出' + products[item] + '！原來的酵素還可以接下一件。', 'ok')
    } else set({ ...s, t })
  })
  return (
    <Quest
      title="替四件貨物選對催化路線。拆件和組裝要用不同的凹槽，送完再用一次。"
      theme="sunset"
      foot="以形狀表現酵素的專一性，模型省略了中間步驟與其他反應條件。酵素參與反應後仍可再次催化。"
    >
      <Board>
        <Scene label="組裝與分解的酵素運輸線" h={342} color="#ffefd5">
          <rect x="22" y="35" width="616" height="148" rx="29" fill="#fffdf3" />
          <text x="121" y="73" textAnchor="middle" fontSize="20">
            原料
          </text>
          <text x="525" y="73" textAnchor="middle" fontSize="20">
            產物
          </text>
          <path d="M60 190H600" stroke="#5f6960" strokeWidth="22" strokeLinecap="round" />
          {range(12).map((i) => (
            <circle key={i} cx={62 + i * 48} cy={190} r="8" fill="#d8dfc8" />
          ))}
          <g
            transform="translate(330 163)"
            fill={s.bad ? '#df8966' : '#71ba8d'}
            stroke="#356757"
            strokeWidth="3.5"
          >
            <path
              d={
                [
                  'M-113 0H-47a23 23 0 0 0 47 0a23 23 0 0 0 47 0H113V56Q0 98-113 56Z',
                  'M-113 0H-48l24 32 24-32 24 32 24-32H113V56Q0 98-113 56Z',
                  'M-113 0H-72a23 23 0 0 0 46 0H26a23 23 0 0 0 46 0H113V56Q0 98-113 56Z',
                ][s.line]
              }
            />
            <text textAnchor="middle" y="55" fontSize="19" fill="#12382e">
              {lineNames[s.line]}酵素
            </text>
          </g>
          <Cargo
            kind={item}
            x={105 + s.t * 22.5}
            y={s.bad ? 112 : 110 + 51 * Math.exp(-((s.t - 10) ** 2) / 4)}
            cut={s.t > 10}
          />
          <text x="55" y="297" fontSize="19">
            已送達
          </text>
          {s.kept.map((n, i) => (
            <g transform={'translate(' + (197 + i * 128) + ' 292) scale(.75)'} key={i}>
              <Cargo kind={n} cut />
            </g>
          ))}
        </Scene>
      </Board>
      <Panel>
        <Notebook title={'訂單 ' + Math.min(s.i + 1, 4) + ' / 4'}>
          {shapeNames[item]} → {products[item]}
        </Notebook>
        <Choices
          items={lineNames}
          value={s.line}
          disabled={s.auto ? [0, 1, 2] : []}
          onChange={(line) => set({ ...s, line, t: 0, bad: false })}
        />
        <Btn
          disabled={s.auto || s.kept.length >= 4}
          kind="main"
          onClick={() => set({ ...s, t: 0, auto: true, bad: false })}
        >
          <Send size={18} />
          送上輸送帶
        </Btn>
      </Panel>
    </Quest>
  )
}
const enzymes = ['唾液中的澱粉酶', '胃裡的蛋白酶']
const temps = ['冷', '涼', '溫暖', '高溫', '極熱']
const acid = ['酸', '弱酸', '近中性', '弱鹼', '鹼']
function curves(k: number, t: number, p: number) {
  const activity =
    [
      [0.16, 0.54, 1, 0.39, 0.025],
      [0.1, 0.41, 0.95, 0.45, 0.019],
    ][k][t] *
    [
      [0.02, 0.42, 1, 0.48, 0.09],
      [1, 0.46, 0.08, 0.025, 0.02],
    ][k][p]
  return range(11).map((i) => round(100 * (1 - Math.exp(-i * 0.25 * activity))))
}
function ProductRun({ a, b, k }: { a: number; b: number | undefined; k: number }) {
  return (
    <Scene label="兩條輸送帶，彩色箱子的數量隨產量指數一起變化" h={127} color="#eef1fa">
      {[a, b].map((v, j) => (
        <g key={j} transform={'translate(0 ' + (34 + 59 * j) + ')'}>
          <text x="45" y="6" fontSize="20" textAnchor="middle">
            {j ? '比較' : '基準'}
          </text>
          <rect x="85" y="-19" rx="18" width="458" height="39" fill="#526879" />
          {range(10).map((i) => {
            const amount = clamp((v ?? 0) / 10 - i)
            return (
              <g key={i} transform={'translate(' + (113 + i * 44) + ' 0)'}>
                <circle fill="#81959b" r="12" />
                <circle fill="#405461" r="5" />
                {amount > 0 && (
                  <g transform={'scale(' + (0.45 + 0.55 * amount) + ')'}>
                    <rect
                      x="-16"
                      y="-19"
                      width="32"
                      height="35"
                      rx="6"
                      fill={j ? '#ffb876' : '#98dbaf'}
                      stroke="#374b47"
                      strokeWidth="2.5"
                    />
                    {k ? <path d="M-9 4L0-8L9 4Z" fill="#87549d" /> : <circle fill="#247461" r="7" />}
                  </g>
                )}
              </g>
            )
          })}
          <text x="599" y="8" textAnchor="middle" fontSize="22">
            {v === undefined ? '待測' : v + ' 格'}
          </text>
        </g>
      ))}
    </Scene>
  )
}
function Rates() {
  const { win, seed, say } = useGame(),
    [s, set] = usePlay({
      k: (seed - 1) % 2,
      t: 1,
      p: 2,
      ref: [1, 2],
      current: [] as number[],
      n: 10,
      done: [] as number[],
      tests: [] as number[],
      records: [] as string[],
    })
  const base = curves(s.k, s.ref[0], s.ref[1]),
    changed = Number(s.ref[0] !== s.t) + Number(s.ref[1] !== s.p),
    out = curves(s.k, s.t, s.p)
  function plot() {
    if (changed !== 1)
      return say(changed ? '兩個旋鈕都動到了。先固定一項。' : '兩組還是一樣，動一個旋鈕。', 'miss')
    const tests = unique([
      ...s.tests,
      ...(s.t > 2 ? [4] : []),
      ...(s.t === 2 ? [2] : []),
      ...(s.p === 0 ? [8] : []),
    ])
    const ready = s.k === 0 ? tests.includes(4) && tests.includes(2) : tests.includes(8) && s.t === 2
    const records = [...s.records, temps[s.t] + '／' + acid[s.p] + '　' + out[10] + ' 格']
    if (ready && out[10] >= 85) {
      const done = unique([...s.done, s.k])
      set({ ...s, n: 10, current: out, tests, records, done })
      if (done.length === 2) win('兩條路線都調好了。同樣的條件，換一種酵素效果也會變。')
      else say('達標！換一種酵素，保留一個條件重新比較。', 'ok')
    } else {
      set({ ...s, n: 10, current: out, tests, records })
      say(
        out[10] < base[10]
          ? '產量降了。留下這條線，再對照其他條件。'
          : out[10] >= 85
            ? '產量夠了，還需要比較另一種溫度。'
            : '比比兩條線，還有提升的空間。',
      )
    }
  }
  return (
    <Quest
      title="比較一樣長的時間，讓兩種酵素產量都達 85 格。澱粉酶還要留下高溫紀錄，再回到高產量。"
      theme="night"
      foot="以虛構資料表模擬相對產量，未給出實際操作條件。不同酵素適合的溫度及酸鹼環境不同，過高的溫度可能使酵素失去活性。"
    >
      <Board>
        <div className="board-head">
          {enzymes[s.k]} <span>第 {s.n} 格 · 產量指數</span>
        </div>
        <ProductRun a={base[s.n]} b={s.current[s.n]} k={s.k} />
        <Trail
          lines={[
            { label: '基準', values: base },
            { label: '比較', values: s.current },
          ]}
          max={100}
          xMax={10}
          xLabel="等長時間"
          h={206}
          cursor={s.n}
          onPick={(n) => set({ ...s, n })}
          highlight={[85, 100]}
        />
        <p className="caption">
          {s.records.slice(-3).join('　·　') || '在圖上左右拖動，倒回輸送帶看看每一格的產量。'}
        </p>
      </Board>
      <Panel>
        <Choices
          items={enzymes.map((n, i) => n + (s.done.includes(i) ? ' ✓' : ''))}
          value={s.k}
          onChange={(k) =>
            set({ ...s, k, t: k ? 2 : 1, p: 2, ref: [k ? 2 : 1, 2], tests: [], records: [], current: [] })
          }
        />
        <div className="brief">
          基準 · {temps[s.ref[0]]}／{acid[s.ref[1]]}，產量 {base[10]} 格
        </div>
        <Slide
          name="溫度"
          max={4}
          value={s.t}
          display={temps[s.t]}
          onChange={(t) => set({ ...s, t, current: [] })}
        />
        <Slide
          name="酸鹼"
          max={4}
          value={s.p}
          display={acid[s.p]}
          onChange={(p) => set({ ...s, p, current: [] })}
        />
        <Row>
          <Btn onClick={() => set({ ...s, ref: [s.t, s.p], current: [] })}>設成基準</Btn>
          <Btn kind="main" onClick={plot}>
            畫出曲線
          </Btn>
        </Row>
      </Panel>
    </Quest>
  )
}
export default function A07() {
  const { a } = useGame()
  return a === 'a' ? <Sorting /> : <Rates />
}
