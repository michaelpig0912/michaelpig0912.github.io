import {
  Quest,
  Board,
  Panel,
  Scene,
  Btn,
  Choices,
  Stat,
  Row,
  Meter,
  Confirm,
  useGame,
  usePlay,
  Hit,
  Inventory,
} from './core'
import { range, unique, sum, addOrRemove } from '../lib/math'

const tests = ['碘液卡', '本氏液卡', '蛋白質卡', '油斑卡']
const clues = ['澱粉', '還原糖', '蛋白質', '脂質']
const patterns = ['藍黑色 ◆', '磚紅色 ●', '紫色 ▲', '透光油斑 ◎']
const positives = [
  [0, 2],
  [1, 3],
  [0, 3],
  [1, 2],
]
const menus = ['米飯與蛋白', '果汁與油醋', '米餅與油', '蛋白與糖液']
function Box() {
  const { seed, mode, win, say } = useGame(),
    mix = (seed - 1) % 4,
    answer = positives[mix]
  const [s, set] = usePlay({ used: [] as number[], labels: [] as number[], look: 0, retest: 0 })
  const left = 3 - s.used.length,
    free = mode === 'free'
  function examine(i: number) {
    if (s.used.includes(i)) {
      set({ ...s, look: i })
      return
    }
    if (left <= 0 && !free) return say('檢測券已用完，換一份檢測券再試。')
    set({ ...s, look: i, used: [...s.used, i] })
    say(answer.includes(i) ? '樣本和陽性對照很像！' : '這一次沒有明顯反應，先留下問號。')
  }
  function tag() {
    if (s.labels.length !== 2 || s.labels.some((i) => !s.used.includes(i) || !answer.includes(i)))
      return say('只能貼有證據的成分，找兩個和對照圖紋吻合的結果。', 'miss')
    win('找回兩張標籤，用了 ' + (s.retest * 3 + s.used.length) + ' 張檢測券。其他成分仍待確認。')
  }
  return (
    <Quest
      title="便當裡有兩條明顯線索。選檢測卡、比對圖紋，用三張券找回兩個有證據的成分標籤。"
      theme="sunset"
      foot="檢測卡顯示虛構混合樣本的既有結果。一次陰性反應無法完全排除成分。顏色和符號一起標示結果。"
    >
      <Board>
        <Scene label="混合便當與模擬檢測卡結果" h={360} color="#f5dfbd">
          <rect
            x="21"
            y="18"
            width="247"
            height="324"
            rx="39"
            fill="#bb573b"
            stroke="#824627"
            strokeWidth="4"
          />
          <rect x="35" y="31" width="219" height="298" rx="27" fill="#ffedcd" />
          <rect
            x="47"
            y="47"
            width="195"
            height="150"
            rx="17"
            fill={answer.includes(0) ? '#fffef4' : '#ffa45b'}
          />
          {range(46).map((i) => (
            <ellipse
              key={i}
              cx={62 + ((i * 53) % 172)}
              cy={59 + ((i * 97) % 130)}
              rx="8"
              ry="4"
              transform={
                'rotate(' + (i % 4) * 35 + ' ' + (62 + ((i * 53) % 172)) + ' ' + (59 + ((i * 97) % 130)) + ')'
              }
              fill={answer.includes(0) ? '#fffdfa' : '#f3ad56'}
              stroke={answer.includes(0) ? '#dbc899' : '#fbd19d'}
              strokeWidth="2"
            />
          ))}
          <ellipse
            cx="145"
            cy="243"
            rx="85"
            ry="34"
            fill={answer.includes(2) ? '#fff' : '#fcc145'}
            stroke="#e0b675"
            strokeWidth="3"
          />
          <text x="145" y="308" textAnchor="middle" fontSize="20">
            線索 · {menus[mix]}
          </text>
          {[0, 1].map((i) => {
            const seen = !i || s.used.includes(s.look),
              yes = !i || answer.includes(s.look)
            return (
              <g key={i} transform={'translate(' + (367 + 184 * i) + ' 176)'}>
                <rect x="-83" y="-137" width="166" height="274" rx="20" fill="#fffdf4" />
                <text y="-92" fontSize="20" textAnchor="middle">
                  {i ? '便當結果' : '陽性對照'}
                </text>
                <circle
                  r="59"
                  stroke="#d7c8b2"
                  strokeWidth="6"
                  fill={
                    seen
                      ? yes
                        ? ['#262d58', '#b94929', '#89539e', '#e7c777'][s.look]
                        : '#e4dccc'
                      : '#e8e7de'
                  }
                />
                <text textAnchor="middle" y="15" fontSize="41" fill={seen && yes ? 'white' : '#725733'}>
                  {seen ? (yes ? '◆●▲◎'[s.look] : '—') : '?'}
                </text>
                <text y="105" fontSize="19" textAnchor="middle">
                  {seen ? (yes ? patterns[s.look] : '未見明顯反應') : '還沒檢測'}
                </text>
              </g>
            )
          })}
        </Scene>
      </Board>
      <Panel>
        <Row>
          <strong>
            {tests[s.look]} · {clues[s.look]}
          </strong>
          <Stat name="檢測券" value={free ? '不限' : left + ' 張'} />
        </Row>
        <Inventory
          items={tests.map((n, i) => n + (s.used.includes(i) ? (answer.includes(i) ? ' ✓' : ' ？') : ''))}
          value={s.look}
          onChange={examine}
        />
        <div>有證據的成分標籤</div>
        <Inventory
          items={clues}
          value={s.labels}
          onChange={(i) => set({ ...s, labels: addOrRemove(s.labels, i) })}
        />
        <Row>
          {left === 0 && !free && (
            <Btn onClick={() => set({ ...s, used: [], labels: [], retest: s.retest + 1 })}>換券重查</Btn>
          )}
          <Confirm onClick={tag}>貼回便當</Confirm>
        </Row>
      </Panel>
    </Quest>
  )
}
const nutrients = ['醣類', '脂質', '蛋白質', '維生素', '礦物質', '水']
const info = [
  '主要能量來源，提供 3 格能量。',
  '可儲存能量，提供 4 格能量。',
  '提供 1 格能量與 3 格修補。',
  '協助代謝，提供 2 格調節。',
  '提供 1 格修補和 1 格調節。',
  '幫助運輸和調溫，提供 2 格水分。',
]
const effect = [
  [3, 0, 0, 0],
  [4, 0, 0, 0],
  [1, 3, 0, 0],
  [0, 0, 2, 0],
  [0, 1, 1, 0],
  [0, 0, 0, 2],
]
const req = [
  [7, 0, 1, 4],
  [3, 6, 0, 2],
  [1, 2, 4, 2],
]
const routes = ['長程健行', '修補小屋', '調節營地']
const colors = ['#cc7c21', '#b5504c', '#268459', '#3584af']
function Pack() {
  const { seed, win, say } = useGame(),
    [s, set] = usePlay({ route: (seed - 1) % 3, pack: [] as number[], done: [] as number[], last: 0 })
  const need = req[s.route],
    have = need.map((_, i) => sum(s.pack.map((k) => effect[k][i])))
  const add = (i: number) => {
    if (s.pack.length === 5) {
      say('背包塞滿了。點上方的格子取出一件。', 'miss')
      return
    }
    set({ ...s, pack: [...s.pack, i], last: i })
  }
  const send = () => {
    const missing = have.findIndex((n, i) => n < need[i])
    if (missing !== -1)
      return say(['還少一些能量。', '修補材料不夠。', '調節配備不足。', '水壺還沒備齊。'][missing], 'miss')
    const done = unique([...s.done, s.route])
    set({ ...s, done })
    if (done.length === 3) win('三隊都出發！各自的任務不同，帶的物資也要換。')
    else say('配好一隊了，換下一條路線。', 'ok')
  }
  return (
    <Quest
      title="每隊的背包只能裝五件。補滿這趟缺少的功能，再送三隊出發。"
      theme="sunset"
      foot="背包格數表示虛構資源，隊員已有其他基本補給。遊戲只比較部分養分功能，不代表飲食建議或實際熱量。"
    >
      <Board>
        <Scene h={277} role="group" color="#fef3d8" label="五格背包，按格子可以取出">
          <path d="M0 110L120 16L243 112L410 4L660 120V277H0Z" fill="#def0d8" />
          <rect
            x="263"
            y="25"
            width="136"
            height="65"
            rx="23"
            stroke="#986a40"
            strokeWidth="12"
            fill="none"
          />
          <rect
            x="19"
            y="57"
            width="622"
            height="197"
            rx="42"
            fill="#bd8251"
            stroke="#885931"
            strokeWidth="5"
          />
          {range(5).map((i) => (
            <Hit
              key={i}
              label={s.pack[i] === undefined ? '空格 ' + (i + 1) : '取出第 ' + (i + 1) + ' 格'}
              disabled={s.pack[i] === undefined}
              x={91 + i * 119}
              y={153}
              on={() => set({ ...s, pack: s.pack.filter((_, j) => i !== j) })}
            >
              <rect
                x="-54"
                y="-73"
                width="108"
                height="150"
                rx="21"
                fill="#ffefca"
                stroke="#795338"
                strokeWidth="2"
              />
              {s.pack[i] !== undefined ? (
                <>
                  <circle
                    cy="-16"
                    r="33"
                    fill={['#d39634', '#f3c04e', '#bf5753', '#378554', '#77ad7b', '#338ac3'][s.pack[i]]}
                  />
                  <text textAnchor="middle" y="-8" fill="white" fontSize="23">
                    {nutrients[s.pack[i]][0]}
                  </text>
                  <text y="51" textAnchor="middle" fontSize="21">
                    {nutrients[s.pack[i]]}
                  </text>
                </>
              ) : (
                <text textAnchor="middle" y="6" fontSize="25">
                  ＋
                </text>
              )}
            </Hit>
          ))}
        </Scene>
        <div className="caption">移掉物資時，直接點背包裡的格子。</div>
      </Board>
      <Panel>
        <Choices
          items={routes.map((n, i) => n + (s.done.includes(i) ? ' ✓' : ''))}
          value={s.route}
          onChange={(route) => set({ ...s, route, pack: [] })}
        />
        {['能量', '修補', '調節', '水分'].map(
          (t, i) =>
            need[i] > 0 && (
              <Meter
                key={t}
                name={t}
                value={have[i]}
                max={need[i]}
                unit={' / ' + need[i]}
                color={colors[i]}
              />
            ),
        )}
        <Inventory cols={3} items={nutrients} onChange={add} />
        <div className="brief">
          {nutrients[s.last]} · {info[s.last]}
        </div>
        <Row>
          <Btn onClick={() => set({ ...s, pack: [] })}>清空</Btn>
          <Btn kind="main" onClick={send}>
            出發
          </Btn>
        </Row>
      </Panel>
    </Quest>
  )
}
export default function A06() {
  const { a } = useGame()
  return a === 'a' ? <Box /> : <Pack />
}
