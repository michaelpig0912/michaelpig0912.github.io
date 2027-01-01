import {
  Quest,
  Board,
  Panel,
  Scene,
  Choices,
  Confirm,
  useGame,
  usePlay,
  Chip,
  Hit,
  Notebook,
  Inventory,
} from './core'
import { Seedling } from './wildlife'
import { range, shuffle, addOrRemove } from '../lib/math'

const planNames = ['選育品種', '基改品種', '小區試行']
const metrics = ['收成', '成本', '棲地壓力']
const comments = [
  ['收成至少 7 籃才夠交貨。', '農戶的預算最多 5 枚。', '壓力要在 4 格以內。'],
  ['選育田遇旱，預估少 1 籃。', '受灌溉限制，基改田補水多花 1 枚。', '試行區留下綠帶，壓力少 1 格。'],
  [
    '基改田靠近新發現的繁殖地，壓力多 3 格。',
    '兩個大田改用共用管線，都能省 1 枚。',
    '試行規模小，全年收成估計只有 6 籃。',
  ],
  ['選育田遭冰雹，少收 2 籃。', '基改田旁保留綠帶，壓力降到 2 格。', '試行區也受損，少收 2 籃。'],
]
export function Farm() {
  const { seed, say, win } = useGame(),
    [s, set] = usePlay({ ready: false, plan: 1, checks: [] as number[], old: -1, tag: -1, harm: -1 })
  const report = s.ready ? 1 + ((seed - 1) % 3) : 0
  const data = [
    [
      [8, 3, 3],
      [10, 5, 3],
      [7, 4, 2],
    ],
    [
      [7, 3, 3],
      [10, 6, 3],
      [7, 4, 1],
    ],
    [
      [8, 2, 3],
      [10, 4, 6],
      [6, 4, 2],
    ],
    [
      [6, 3, 3],
      [10, 5, 2],
      [5, 4, 2],
    ],
  ][report]
  const vals = data[s.plan],
    ok = vals[0] >= 7 && vals[1] <= 5 && vals[2] <= 4
  function read(i: number) {
    if (!s.checks.includes(i) && s.checks.length === 2)
      return say('兩枚訪查券都用完了。再點一筆已選的訪查可退回。')
    set({ ...s, checks: addOrRemove(s.checks, i) })
  }
  function next() {
    if (s.checks.length !== 2) return say('先用兩枚券選兩份旁證。')
    if (!ok)
      return say(
        vals[0] < 7
          ? '貨不夠，消費者等不到這麼多籃。'
          : vals[1] > 5
            ? '費用超出農戶負擔。'
            : '棲地壓力太大。看看另一塊田。',
        'miss',
      )
    if (!s.ready) {
      set({ ...s, ready: true, checks: [], old: s.plan })
      return say('新調查到了！讀兩份旁證，重新評估剛才的提案。', 'ok')
    }
    if (s.tag !== [1, 0, 2][s.plan] || s.harm !== [0, 1, 2][s.plan])
      return say('比較三塊田。找出這項方案的優勢和必須承擔的代價。', 'miss')
    win(
      '決議通過！' +
        planNames[s.plan] +
        '符合這季的條件。' +
        (s.plan === 2 ? '以局部試行換取監測時間。' : '下季仍需追蹤棲地和收成。'),
    )
  }
  return (
    <Quest
      title="兩張訪查券。看兩則消息，選一塊田交貨。新資料抵達後，再替農場作一次決定。"
      theme="sunset"
      foot="情境和數值均為虛構。選育品種與基因改造品種來自不同改良途徑，不能據此比較兩類作物的一般風險。試行包含原有田區與持續監測。"
    >
      <Board>
        <Scene role="group" label="三塊候選田與預估指標" h={387} color="#d5f0ea">
          <circle cx="584" cy="40" r={32} fill="#ffdf7d" />
          <path d="M0 115Q220-15 392 85Q490 17 660 51V200H0Z" fill="#93c986" />
          <path d="M0 115L660 95V390H0Z" fill="#cbdd90" />
          {data.map((row, i) => (
            <Hit
              key={i}
              x={112 + i * 218}
              y={0}
              active={i === s.plan}
              label={planNames[i]}
              on={() => set({ ...s, plan: i, tag: -1, harm: -1 })}
            >
              <rect
                x="-101"
                y="35"
                width="202"
                height="331"
                rx="21"
                fill={s.plan === i ? '#fff7c5' : '#fffdf2'}
                stroke={s.plan === i ? '#267056' : '#93ab78'}
                strokeWidth={s.plan === i ? 6 : 2}
              />
              <text x="0" y="76" fontSize="24" textAnchor="middle">
                {planNames[i]}
              </text>
              <rect x="-88" y="96" width="176" height="97" fill="#bb7243" rx="18" />
              {range(10).map((n) => (
                <Seedling
                  key={n}
                  x={((n % 5) - 2) * 33}
                  y={125 + Math.floor(n / 5) * 46}
                  k={n < row[0] ? 0.5 : 0.19}
                  angle={n % 2 ? 6 : -6}
                />
              ))}
              {row.map((v, j) => (
                <g key={j} transform={'translate(0 ' + (231 + 50 * j) + ')'}>
                  <text textAnchor="start" fontSize="20" x="-84">
                    {metrics[j]}
                  </text>
                  <text x="80" fontSize="23" textAnchor="end">
                    {v}
                  </text>
                  <rect x="-83" y="9" width="166" height="10" rx="4" fill="#e4dac8" />
                  <rect
                    x="-83"
                    y="9"
                    width={v * 16.6}
                    height="10"
                    rx="4"
                    fill={j === 0 ? '#39875d' : j === 1 ? '#bf742a' : '#436c9a'}
                  />
                </g>
              ))}
            </Hit>
          ))}
        </Scene>
        <div className="brief">目標　收成 ≥ 7 籃　成本 ≤ 5 枚　棲地壓力 ≤ 4 格</div>
      </Board>
      <Panel>
        <Notebook title={s.ready ? '新調查 · 原提案 ' + planNames[s.old] : '選兩份消息帶進議場'}>
          {s.checks.map((i) => comments[report][i]).join(' ') || '點一下取閱，再點一下退回。'}
        </Notebook>
        <Choices
          items={
            report === 3
              ? ['雹害', '綠帶', '試行區']
              : report === 2
                ? ['棲地', '管線', '供應']
                : report === 1
                  ? ['旱情', '水費', '綠帶']
                  : ['市場', '農戶', '保育站']
          }
          value={s.checks}
          onChange={read}
        />
        {s.ready && (
          <>
            <div className="brief">最有利的一點</div>
            <Choices
              items={['供應最多', '農戶最省', '獨享最低壓力']}
              value={s.tag}
              onChange={(tag) => set({ ...s, tag })}
            />
            <div className="brief">要向大家交代的代價</div>
            <Choices
              items={['壓力高於試行', '成本最高', '試行需續監測']}
              value={s.harm}
              onChange={(harm) => set({ ...s, harm })}
            />
          </>
        )}
        <Confirm onClick={next}>{s.ready ? '投下決定票' : '送交初案'}</Confirm>
      </Panel>
    </Quest>
  )
}
const notes = [
  ['豌豆子葉的顏色', '黃色與綠色約三比一', '看不到的性狀消失了嗎？', '成對的因子能彼此分離'],
  ['玉米的性狀變化', '對照染色體片段重排', '遺傳片段永遠固定嗎？', '某些遺傳元件能換位置'],
]
const names = ['孟德爾', '芭芭拉・麥克林托克']
function Museum() {
  const { seed, win, say } = useGame(),
    [s, set] = usePlay({ order: Array(4).fill(-1) as number[], i: 0, signature: -1 })
  const who = (seed - 1) % 2
  const finish = () => {
    if (s.order.some((x) => x < 0) || s.signature === -1)
      return say('展品正反兩邊都要有說明，最後再加上署名。')
    const wrong = s.order.findIndex((x) => x !== who)
    if (wrong >= 0) {
      set({ ...s, i: wrong })
      return say(
        '「' + ['研究材料', '關鍵證據', '重新追問', '發現'][wrong] + '」和標本對不上。點兩列可以互換。',
        'miss',
      )
    }
    if (s.signature !== who) return say('署名顛倒了。再核對兩位研究者的紀錄。', 'miss')
    win('兩座展櫃都找回了作者！從顏色數量追到因子分離，從玉米與染色體追到可移動的遺傳元件。')
  }
  return (
    <Quest
      title="兩座展櫃弄混了！點一列，再挑屬於左邊的紙條，另一張會自動移到右邊。最後找回兩人的署名。"
      theme="sunset"
      foot="史料轉述與遊戲提問，非本人引言。參考孟德爾豌豆資料與美國國家人類基因組研究所的 Jumping Genes 歷史資料。"
    >
      <Board>
        <Scene role="group" label="兩座博物館展櫃" color="#eee1c6" h={427}>
          {[who, 1 - who].map((v, j) => (
            <g key={j} transform={'translate(' + (168 + j * 324) + ' 0)'}>
              <rect
                x="-155"
                y="10"
                width="310"
                height="406"
                rx="20"
                fill="#fffdf6"
                stroke="#a98a57"
                strokeWidth="3"
              />
              {!v ? (
                <g transform="translate(0 70) rotate(-12)">
                  <path
                    d="M-109 13Q-18-54 101-6Q35 67-109 13"
                    fill="#73ae56"
                    stroke="#436934"
                    strokeWidth="4"
                  />
                  {range(4).map((i) => (
                    <circle
                      key={i}
                      cx={-61 + i * 40}
                      cy={6 - Math.sin(i) * 5}
                      r="18"
                      fill={i === 3 ? '#a5d848' : '#ffdd66'}
                      stroke="#587628"
                      strokeWidth="2"
                    />
                  ))}
                </g>
              ) : (
                <g transform="translate(0 69) rotate(-11)">
                  <rect x="-87" y="-36" width="174" height="73" rx="35" fill="#df9a42" />
                  {range(30).map((i) => (
                    <rect
                      key={i}
                      x={-77 + (i % 10) * 16}
                      y={-28 + Math.floor(i / 10) * 20}
                      rx="7"
                      width="14"
                      height="18"
                      fill={i % 4 ? '#ffda62' : '#975471'}
                    />
                  ))}
                  <path d="M-87 17Q-35 4 53 49Q-30 64-87 17" fill="#7cac4f" />
                </g>
              )}
              {range(4).map((i) => (
                <Chip
                  key={i}
                  x={0}
                  y={155 + i * 61}
                  w={293}
                  h={54}
                  size={20}
                  active={s.i === i}
                  label={
                    s.order[i] < 0
                      ? ['研究材料', '關鍵證據', '重新追問', '發現'][i]
                      : notes[(s.order[i] + j) % 2][i]
                  }
                  aria={(j ? '右' : '左') + '展櫃 ' + (i + 1)}
                  action={() => set({ ...s, i })}
                />
              ))}
              <text x="0" y="392" textAnchor="middle" fontSize="20">
                {s.signature < 0 ? '署名　？' : names[(s.signature + j) % 2]}
              </text>
            </g>
          ))}
        </Scene>
      </Board>
      <Panel>
        <Notebook title={'左櫃 · ' + ['研究材料', '關鍵證據', '重新追問', '發現'][s.i]}>
          挑一張紙條放在左櫃，點其他列可返回修改。
        </Notebook>
        <Inventory
          cols={1}
          items={shuffle([0, 1], (s.i + 1) * 193 + seed).map((v) => notes[v][s.i])}
          value={shuffle([0, 1], (s.i + 1) * 193 + seed).indexOf(s.order[s.i])}
          onChange={(j) => {
            const order = s.order.slice()
            order[s.i] = shuffle([0, 1], (s.i + 1) * 193 + seed)[j]
            const empty = order.indexOf(-1)
            set({ ...s, order, i: empty < 0 ? s.i : empty })
          }}
        />
        <div className="brief">左櫃署名</div>
        <Choices items={names} value={s.signature} onChange={(signature) => set({ ...s, signature })} />
        <Confirm onClick={finish}>打開展廳</Confirm>
      </Panel>
    </Quest>
  )
}
export default function B07() {
  const { a } = useGame()
  return a === 'a' ? <Farm /> : <Museum />
}
