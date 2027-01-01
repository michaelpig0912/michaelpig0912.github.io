import { ArrowRight, Undo2, Sun } from 'lucide-react'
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
  Trail,
  useGame,
  usePlay,
  Chip,
  Arrow,
  Notebook,
} from './core'
import { range, unique } from '../lib/math'

import { skies, account, reserve } from '../model/leaf'
import { start } from '../lib/nav'
function LeafArt({
  x,
  y,
  shade = 0,
  left = '#86b840',
  right = '#a3d04d',
  k = 1,
}: {
  x: number
  y: number
  shade?: number
  left?: string
  right?: string
  k?: number
}) {
  return (
    <g
      transform={'translate(' + x + ' ' + y + ') scale(' + k + ')'}
      stroke="#38754a"
      strokeWidth="3"
      strokeLinecap="round"
    >
      <path d="M0 113Q-115 64-91-16Q-84-80 0-124Z" fill={left} />
      <path d="M0 113Q115 64 91-16Q84-80 0-124Z" fill={right} />
      {[-1, 1].map((s) =>
        range(5).map((i) => (
          <path
            key={i}
            d={'M0 ' + (97 - i * 41) + 'l' + s * [52, 82, 87, 72, 37][i] + ' ' + [-40, -45, -46, -39, -21][i]}
            fill="none"
            stroke="#f1ee9f"
            opacity=".65"
          />
        )),
      )}
      <path d="M0 141V-123" stroke="#3f8239" strokeWidth="8" />
      {shade > 0 && (
        <g transform={'translate(' + (shade === 1 ? -105 : 0) + ' -135)'}>
          <rect width="105" height="265" rx="8" fill="#334c53" stroke="#163737" />
          <text x="52" y="141" stroke="none" textAnchor="middle" fill="white" fontSize="20">
            遮光
          </text>
        </g>
      )}
    </g>
  )
}
function Factory() {
  const { win, seed, say } = useGame(),
    [s, set] = usePlay({ l: seed % 3, w: 0, c: 1, sugar: 0, stock: 0, lunch: 0 })
  const speed = Math.min(s.l, s.w, s.c)
  function run() {
    if (!speed)
      return say(!s.l ? '光源還沒開。' : !s.w ? '根部還沒有水進來。' : '氣孔沒有收到二氧化碳。', 'miss')
    set({ ...s, sugar: s.sugar + speed })
    say('葉綠體製造了 ' + speed + ' 份醣，氧也釋出了。', 'ok')
  }
  const ship = (i: number) => {
    if (s.sugar < 1) return say('沒有醣可以出貨。')
    const stock = s.stock + Number(!i),
      lunch = s.lunch + i
    set({ ...s, sugar: s.sugar - 1, stock, lunch })
    if (stock >= 2 && lunch >= 1) win('葉片保留的醣能支持植物，另一份隨葉片進了取食者的肚子。')
  }
  return (
    <Quest
      title="把水、二氧化碳送進葉片，再補上日光。留下兩份醣，送一份給吃葉子的毛毛蟲。"
      foot="以概念單位顯示限制產量的因素，沒有使用化學反應的分子比例。植物也會持續進行細胞呼吸。"
    >
      <Board>
        <Scene h={355} color="#ddf1d1" label="日光、水、二氧化碳進入葉，醣和氧形成">
          <LeafArt x={304} y={173} k={1.1} />
          <g opacity={0.35 + (0.65 * s.l) / 3}>
            <circle cx="80" cy="68" r="31" fill="#ffca49" stroke="#e29b21" strokeWidth="3" />
            {range(10).map((i) => (
              <path
                key={i}
                d="M119 68h18"
                stroke="#e29b21"
                strokeWidth="4"
                transform={'rotate(' + i * 36 + ' 80 68)'}
              />
            ))}
          </g>
          <Arrow x={150} y={66} toX={235} toY={92} width={1 + s.l * 2} color="#e29221" dash={!s.l} />
          <Chip x={94} y={181} w={160} label={'CO₂ × ' + s.c} />
          <Arrow x={176} y={181} toX={230} toY={181} dash={!s.c} width={1 + 2 * s.c} />
          <Chip x={94} y={285} label={'水 × ' + s.w} bg="#cceefa" />
          <Arrow x={165} y={285} toX={271} toY={255} color="#266eab" dash={!s.w} width={1 + 2 * s.w} />
          <ellipse cx="304" cy="169" rx="69" ry="42" fill="#348753" stroke="#e2ff8d" strokeWidth="4" />
          <text x="304" y="176" fontSize="23" textAnchor="middle" fill="white">
            葉綠體
          </text>
          <Arrow x={378} y={134} toX={476} toY={75} dash={!speed} color="#337590" />
          <Chip label="氧氣" x={555} y={66} w={122} bg="#e1f9f3" />
          <Arrow x={413} y={178} toX={476} toY={176} dash={!speed} />
          <Chip label={'醣 × ' + s.sugar} x={555} y={176} w={128} bg="#fff2b1" />
          {[0, 1, 2, 3, 4].map((i) => (
            <circle
              key={i}
              cx={449 + i * 39}
              cy={293 + Math.sin(i * 1.4) * 8}
              r="25"
              stroke="#29763a"
              fill="#89d04c"
              strokeWidth="3"
            />
          ))}
          <path
            d="M600 272l-7-12m24 13 9-13m-30 24v4m19-4v4m-13 10q3 4 7 0"
            fill="none"
            stroke="#143d23"
            strokeWidth="3"
            strokeLinecap="round"
          />
        </Scene>
      </Board>
      <Panel>
        {(['l', 'w', 'c'] as const).map((k, i) => (
          <Slide
            key={k}
            name={['光量', '供水', '二氧化碳'][i]}
            max={3}
            value={s[k]}
            onChange={(v) => set({ ...s, [k]: v })}
          />
        ))}
        <Btn kind="main" onClick={run}>
          <Sun size={18} />
          開工 · 預計 {speed} 份
        </Btn>
        <Row>
          <Btn onClick={() => ship(0)}>留下 {s.stock}/2</Btn>
          <Btn onClick={() => ship(1)}>毛毛蟲吃 {s.lunch}/1</Btn>
        </Row>
        {s.stock >= 2 && s.lunch >= 1 && (
          <Btn kind="plain" onClick={() => start('A10b', seed)}>
            跟著糖去大樹搬家公司 <ArrowRight size={15} />
          </Btn>
        )}
      </Panel>
    </Quest>
  )
}
function Starch() {
  const { win, say, seed } = useGame(),
    [s, set] = usePlay({
      seen: false,
      shade: ((seed - 1) % 2) + 1,
      branch: 0,
      test: false,
      done: [] as number[],
    })
  const left = s.branch === 0 && s.shade !== 1,
    right = s.branch === 0 && s.shade !== 2
  const color = (has: boolean) => (!s.test ? '#92bf5a' : has ? '#353877' : '#c7994c')
  function test() {
    if (!s.seen) return say('先翻出光照前的澱粉紀錄。')
    if (s.shade === 0) return say('沒有遮光區可以對照，蓋住半邊再看。', 'miss')
    const done = unique([...s.done, s.branch])
    set({ ...s, test: true, done })
    if (done.length === 3) win('完成三組對照。半張葉子得到光，缺原料時仍看不到明顯新增的澱粉。')
    else
      say(s.branch ? '原料受限，兩邊都沒有明顯新增。' : '照到光的那一半變成藍黑色。繼續追查兩種原料。', 'ok')
  }
  return (
    <Quest title="找出半張葉子的證詞。先看起始紀錄，保留半邊對照，再比較光、水、二氧化碳三條支線。">
      <Board>
        <Scene label="起始、正常供應與本次條件的虛擬澱粉圖" h={320} color="#f1f4df">
          {[0, 1, 2].map((i) => (
            <g key={i} transform={'translate(' + (111 + i * 219) + ' 157)'}>
              <rect x="-102" y="-145" width="204" height="295" rx="18" fill="#fffbee" />
              <text y="-108" textAnchor="middle" fontSize="19">
                {['光照前', '原料充足', '本次葉片'][i]}
              </text>
              {i === 0 && !s.seen ? (
                <text fontSize="50" textAnchor="middle" y="19">
                  ？
                </text>
              ) : (
                <LeafArt
                  x={0}
                  y={0}
                  k={0.73}
                  shade={i !== 0 && !s.test ? s.shade : 0}
                  left={i === 0 ? '#c7994c' : color(i === 1 ? s.shade !== 1 : left)}
                  right={i === 0 ? '#c7994c' : color(i === 1 ? s.shade !== 2 : right)}
                />
              )}
              <text y="132" textAnchor="middle" fontSize="17">
                {i === 0
                  ? s.seen
                    ? '未見明顯澱粉'
                    : '紀錄封存'
                  : !s.test
                    ? '等待揭曉'
                    : i === 1 || left || right
                      ? '亮處出現澱粉'
                      : '兩側均未見'}
              </text>
            </g>
          ))}
        </Scene>
      </Board>
      <Panel>
        <Btn active={s.seen} onClick={() => set({ ...s, seen: true })}>
          查看光照前紀錄
        </Btn>
        <Choices
          items={['全開', '遮左半', '遮右半']}
          value={s.shade}
          onChange={(shade) => set({ ...s, shade, test: false })}
        />
        <Choices
          items={['只改光', '水不足', '缺 CO₂'].map((v, i) => v + (s.done.includes(i) ? ' ✓' : ''))}
          value={s.branch}
          onChange={(branch) => set({ ...s, branch, test: false })}
        />
        <Btn kind="main" onClick={test}>
          揭開虛擬澱粉圖
        </Btn>
        <div className="brief">黃色表示未見明顯澱粉，藍黑表示有澱粉反應。對照與本次的遮光範圍相同。</div>
      </Panel>
    </Quest>
  )
}
const periodNames = ['清晨', '上午', '中午', '午後', '入夜', '深夜']
function Stoma() {
  const { seed, win, say } = useGame(),
    pattern = (seed - 1) % 3,
    forecast = skies[pattern]
  const [s, set] = usePlay({ days: [reserve] })
  const d = s.days.length - 1,
    current = s.days[d],
    dead = current.water <= 0 || current.sugar < 0,
    period = Math.min(d, 5),
    sky = forecast[period]
  function move(n: number) {
    const next = account(current, pattern, d, n)
    set({ days: [...s.days, next] })
    if (next.water < 1 || next.sugar < 0)
      return say(next.water < 1 ? '葉片垂下來了，這時段失水太多。' : '呼吸消耗完存糧了。', 'miss')
    if (d === 5) {
      if (next.sugar >= 3) win('撐到明天了！夜間靠著白天存下來的糖繼續呼吸。')
      else say('日出了，存糧離三份還差一點。回到白天試試。', 'miss')
    }
  }
  return (
    <Quest
      title="六個時段，替葉片安排氣孔開度。水不能用完，明早要留下至少 3 份醣。"
      foot="以白天吸收二氧化碳的模型植物為例。氣孔開放時也會失水。每時段的呼吸都消耗 1 份醣，其他消耗省略。"
    >
      <Board>
        <Scene
          h={214}
          label={'氣孔與天氣，第 ' + (period + 1) + ' 時段'}
          color={sky.sun ? '#e6f1bd' : '#314a68'}
        >
          {[-1, 1].map((i) => (
            <g
              key={i}
              transform={
                'translate(' + (167 + i * Math.max(current.open, 0) * 20) + ' 110) scale(' + i + ' 1)'
              }
            >
              <path
                d="M5-75C110-134 116 143 5 75Q-5 65 10 34Q32 0 10-34Q-7-64 5-75Z"
                stroke="#305e3f"
                strokeWidth="4"
                fill="#82c562"
              />
              {range(5).map((n) => (
                <ellipse
                  key={n}
                  cx={33 + Math.sin(n * 0.8) * 19}
                  cy={n * 28 - 56}
                  rx="12"
                  ry="7"
                  fill="#43824a"
                />
              ))}
            </g>
          ))}
          {forecast.map(({ sun, loss }, i) => (
            <g key={i} transform={'translate(' + (334 + (i % 3) * 126) + ' ' + (i < 3 ? 56 : 158) + ')'}>
              <rect
                x="-57"
                y="-46"
                width="114"
                height="93"
                rx="14"
                fill={d === i ? '#ffe895' : d > i ? '#e5e9df' : '#fffffa'}
                stroke={d === i ? '#bb7322' : '#8caf87'}
                strokeWidth="2"
              />
              <text y="-17" fontSize="19" textAnchor="middle">
                {periodNames[i]}
              </text>
              <text y="10" fontSize="17" textAnchor="middle">
                光 {sun} · 失 {loss}
              </text>
              <text y="34" fontSize="16" textAnchor="middle">
                {s.days[i + 1] ? ['關', '半開', '全開'][s.days[i + 1].open] : d === i ? '現在' : '—'}
              </text>
            </g>
          ))}
        </Scene>
        <Trail
          lines={[
            { values: s.days.map((e) => e.water), label: '水', color: '#2876a7' },
            { values: s.days.map((e) => e.sugar), label: '醣' },
          ]}
          xMax={6}
          xLabel="時段"
          min={-2}
          max={12}
          h={165}
        />
      </Board>
      <Panel>
        <Row>
          <Stat name="水分" value={current.water} />
          <Stat name="存糧" value={current.sugar} />
        </Row>
        <Notebook title={d === 6 ? '隔天清晨' : periodNames[period] + ' · 每開一格失水 ' + sky.loss}>
          {d < 6
            ? '光照最多供應 ' + sky.sun + ' 份醣，氣孔每開一格最多製造 2 份。'
            : '看看整晚的醣怎麼變化。'}
        </Notebook>
        <Choices
          items={['關閉', '半開', '全開']}
          onChange={move}
          disabled={dead || d === 6 ? [0, 1, 2] : []}
        />
        <Btn
          disabled={!d}
          onClick={() => {
            set({ days: s.days.slice(0, -1) })
            say('')
          }}
        >
          <Undo2 size={17} />
          退一個時段
        </Btn>
      </Panel>
    </Quest>
  )
}
export default function A08() {
  const { a } = useGame()
  return a === 'a' ? <Factory /> : a === 'b' ? <Starch /> : <Stoma />
}
