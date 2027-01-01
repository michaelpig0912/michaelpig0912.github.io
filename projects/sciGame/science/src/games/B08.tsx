import { Pickaxe, Target, RotateCw } from 'lucide-react'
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
  Trail,
  useGame,
  usePlay,
  useTick,
  Chip,
  Hit,
  Arrow,
  Notebook,
} from './core'
import { range, random, round, shuffle, addOrRemove } from '../lib/math'

function Trilobite({
  x,
  y,
  k = 1,
  turn = 0,
  broken = false,
}: {
  x: number
  y: number
  k?: number
  turn?: number
  broken?: boolean
}) {
  return (
    <g
      transform={'translate(' + x + ' ' + y + ') scale(' + k + ') rotate(' + turn * 90 + ')'}
      fill="#bd915c"
      stroke="#694f3f"
      strokeWidth="3.2"
      strokeLinejoin="round"
    >
      {!broken && (
        <>
          <path d="M-69-21Q-80-86-24-101Q0-110 24-101Q80-86 69-21L41-44H-41Z" fill="#cba374" />
          <path d="M-21-42Q-39-97 0-94Q39-97 21-42Z" fill="#a88053" />
          {[-1, 1].map((n) => (
            <ellipse key={n} cx={42 * n} cy="-65" rx="8" ry="12" fill="#705139" />
          ))}
        </>
      )}
      {range(broken ? 4 : 9).map((i) => (
        <g
          key={i}
          transform={
            'translate(0 ' + (i * 13 - (broken ? 20 : 37)) + ') scale(' + (1 - (i * i) / 150) + ' 1)'
          }
        >
          <path d="M-11-4Q-51-8-65 16Q-21 5-11 12M11-4Q51-8 65 16Q21 5 11 12" fill="#d1ab73" />
          <rect x="-20" y="-6" width="40" height="14" rx="7" />
        </g>
      ))}
      {!broken && <path d="M-29 81Q0 126 29 81Q0 74-29 81Z" fill="#b38450" />}
    </g>
  )
}
const strata = [
  [
    '山腰甲層',
    '頭、胸、尾都在，胸部分成很多節。可比對三葉蟲。',
    '保存在原岩層，旁邊有原地生長的淺海珊瑚化石。',
  ],
  ['坡腳碎石', '只有幾條分節殘片，頭和尾都找不到。', '碎石滑落，原層位不詳。缺少共存生物的紀錄。'],
  ['山腰乙層', '可見植物的葉脈印痕。', '根系保存在原土層，附近另有陸生植物化石。'],
]
function Fossil() {
  const { win, say, seed } = useGame(),
    [s, set] = usePlay({ n: 0, r: 0, turned: false, site: false, shape: false, mark: -1 })
  const i = seed % 2 ? s.n : [2, 0, 1][s.n],
    v = strata[i]
  function file() {
    if (!s.turned || !s.shape || !s.site) return say('還沒檢查完。轉動岩塊，再讀外形和保存地點。')
    if (s.mark !== i)
      return say(
        i === 1 ? '一塊滾到坡腳的碎石，能代表原本地層嗎？' : '結合原地保存的線索。只看現在的高度不夠。',
        'miss',
      )
    if (s.n === 2) return win('山地也留有海洋的線索。掉出原層位的碎片先留在待查箱。')
    set({ n: s.n + 1, r: 0, turned: false, site: false, shape: false, mark: -1 })
    say('標籤貼好了。換一塊岩石。', 'ok')
  }
  return (
    <Quest
      title="轉動岩石，核對外形與保存地點。替三筆紀錄掛上能支持的棲地標籤。"
      theme="sunset"
      foot="虛構露頭的手繪標本。三葉蟲是古代海生節肢動物。推測淺海還需其他證據，不能單靠一小片外形判斷水深與原產地。"
    >
      <Board>
        <Scene label="山坡地層與放大的化石" h={364} color="#ffefd3">
          <path d="M0 170L80 47L231 171L286 225V364H0Z" fill="#c29970" />
          <path d="M0 189L113 128L245 201L280 265L163 208L0 276Z" fill="#956e55" />
          <path d="M0 316L162 237L286 291V364H0" fill="#d7b984" />
          <path
            d="M0 159L80 37L231 161"
            fill="none"
            stroke="#91b25d"
            strokeWidth="14"
            strokeLinecap="round"
          />
          {['甲層', '坡腳', '乙層'].map((lab, j) => (
            <Chip
              key={j}
              x={[119, 216, 68][j]}
              y={[167, 316, 259][j]}
              label={lab}
              w={114}
              active={i === j}
              color="#794929"
            />
          ))}
          <g transform={'translate(464 184) rotate(' + s.r * 90 + ')'}>
            <path
              d="M-153-36L-125-139L26-157L139-100L162 4L118 121L2 150L-106 126L-154 49Z"
              fill="#d2b98f"
              stroke="#997953"
              strokeWidth="7"
              strokeLinejoin="round"
            />
            {range(18).map((n) => (
              <circle
                key={n}
                cx={Math.cos(n * 1.8) * (127 - (n % 5) * 7)}
                cy={Math.sin(n * 1.8) * 132}
                r={(n % 4) + 1}
                fill="#96765c"
                opacity=".55"
              />
            ))}
            {i === 2 ? (
              <g transform="rotate(34)" stroke="#886549" strokeWidth="5" fill="#be9767">
                <path d="M0-120Q-129-13 0 83Q129-13 0-120" />
                <path d="M0 123V-99" />
                {range(6).map((n) => (
                  <path
                    key={n}
                    transform={'translate(0 ' + (-45 + 21 * n) + ')'}
                    d="M-47-33L0 0L47-33"
                    fill="none"
                  />
                ))}
              </g>
            ) : (
              <Trilobite x={0} y={0} k={1.25} broken={i === 1} />
            )}
          </g>
        </Scene>
      </Board>
      <Panel>
        <Row>
          <Stat name={'標本 ' + (s.n + 1) + ' / 3'} value={v[0]} />
          <Btn onClick={() => set({ ...s, r: (s.r + 1) % 4, turned: true })}>
            <RotateCw size={18} />
            轉岩塊
          </Btn>
        </Row>
        <Row>
          <Btn active={s.shape} onClick={() => set({ ...s, shape: true })}>
            比對外形
          </Btn>
          <Btn active={s.site} onClick={() => set({ ...s, site: true })}>
            查保存地點
          </Btn>
        </Row>
        {(s.site || s.shape) && (
          <Notebook title="勘查紀錄">
            {s.shape && v[1]} {s.site && v[2]}
          </Notebook>
        )}
        <Choices items={['淺海', '待查', '陸地']} value={s.mark} onChange={(mark) => set({ ...s, mark })} />
        <Confirm onClick={file}>貼上標籤</Confirm>
      </Panel>
    </Quest>
  )
}
function LayersGame() {
  const { win, say, seed } = useGame(),
    gap = 2 + (seed % 3),
    offset = seed % 2 ? 1 : -1
  const [s, set] = usePlay({
    show: false,
    shift: 0,
    found: -1,
    horse: false,
    branch: false,
    selected: [] as number[],
  })
  function trace() {
    if (!s.show) return say('甲地沒找到，不代表其他地方也沒有。')
    if (s.shift !== -offset) return say('把兩條橘色的火山灰標記層對齊。', 'miss')
    if (s.found !== gap) return say('回頭看甲地缺了哪格，再用乙地同時期的紀錄補上。', 'miss')
    set({ ...s, horse: true })
    say('在別處找到了！再看看馬科的化石能不能排成單獨一條線。', 'ok')
  }
  function verify() {
    if (s.selected.length !== 2 || !s.selected.includes(0) || !s.selected.includes(1))
      return say('找有重疊時間的兩條色帶，一起釘到展板上。', 'miss')
    if (!s.branch) return say('同個時期存在不同馬科動物。試著拉出分支。', 'miss')
    win('紀錄補齊了。不同馬科可在同一時期並存，不能把所有化石排成一條祖先接力線。')
  }
  return (
    <Quest
      title={
        s.horse
          ? '釘選兩條時間有重疊的馬科紀錄，替牠們排一張能並存的關係圖。'
          : '水平接起兩地的紀錄，讓橘色標記層對齊。點乙地的化石，補上甲地的空格。'
      }
      theme="sunset"
      foot="露頭和色帶均為簡化示意，同色標記已確認來自同一次事件。參考佛羅里達自然史博物館的中新世馬科多樣性，圖中長度與枝條不代表確切年代或祖先關係。"
    >
      <Board>
        <Scene label="由古到今的時間帶" role="group" h={347} color="#f3e8ce">
          <Arrow x={85} y={33} toX={602} toY={33} />
          <text x="50" y="40" fontSize="20">
            古
          </text>
          <text x="616" y="40" fontSize="20">
            今
          </text>
          {!s.horse ? (
            [0, 1].map((j) => (
              <g
                key={j}
                transform={
                  'translate(' + (160 + (j ? s.shift + offset : 0) * 55) + ' ' + (103 + 143 * j) + ')'
                }
              >
                {j === 0 || s.show ? (
                  <>
                    {range(7).map((i) => (
                      <Hit
                        x={i * 55}
                        key={i}
                        label={(j ? '乙' : '甲') + '地紀錄 ' + (i + 1)}
                        on={() => (j ? set({ ...s, found: i }) : say('在乙地找對應的位置。'))}
                      >
                        <rect
                          x="-26"
                          y="-49"
                          width="52"
                          height="98"
                          rx="10"
                          fill={
                            s.found === i && j
                              ? '#ffd265'
                              : i === gap && !j
                                ? '#fffaf1'
                                : i % 2
                                  ? '#dcb486'
                                  : '#c8a473'
                          }
                          stroke="#b08764"
                          strokeWidth="1.5"
                        />
                        {i === gap && j === 0 ? (
                          <text fontSize="33" textAnchor="middle" y="11">
                            ？
                          </text>
                        ) : i < 6 ? (
                          <Trilobite x={0} y={0} k={0.39} />
                        ) : (
                          <text x="0" y="8" fontSize="20" textAnchor="middle">
                            缺錄
                          </text>
                        )}
                      </Hit>
                    ))}
                    {[0.5, 4.5].map((i) => (
                      <path key={i} d={'M' + i * 55 + ' -55v110'} stroke="#ce551e" strokeWidth="7" />
                    ))}
                  </>
                ) : (
                  <text x="165" y="9" textAnchor="middle" fontSize="24">
                    還有另一處露頭…
                  </text>
                )}
              </g>
            ))
          ) : (
            <>
              {['馬科甲', '馬科乙', '較晚的丙'].map((name, i) => (
                <Hit
                  key={i}
                  x={88}
                  y={99 + i * 76}
                  label={name}
                  on={() => set({ ...s, selected: addOrRemove(s.selected, i) })}
                  active={s.selected.includes(i)}
                >
                  <rect
                    x="-72"
                    y="-29"
                    width="624"
                    height="58"
                    rx="13"
                    fill={s.selected.includes(i) ? '#ffdf83' : '#fffdf6'}
                  />
                  <text fontSize="19" textAnchor="middle" y="7">
                    {name}
                  </text>
                  <rect
                    x={[92, 190, 394][i]}
                    width={[221, 176, 136][i]}
                    y="-15"
                    height="30"
                    rx="9"
                    fill={['#2c806c', '#a97649', '#865899'][i]}
                  />
                </Hit>
              ))}
              {s.branch ? (
                <path d="M240 99H185V175H276" stroke="#27674d" fill="none" strokeWidth="6" />
              ) : (
                <path d="M402 99L276 175" stroke="#953f35" strokeDasharray="9 7" strokeWidth="4" />
              )}
              <text x="330" y="322" fontSize="20" textAnchor="middle">
                中新世曾同時有多個馬科屬
              </text>
            </>
          )}
          {!s.horse && (
            <>
              <text x="25" y="111" fontSize="20">
                甲
              </text>
              <text x="9" y="252" fontSize="19">
                乙
              </text>
            </>
          )}
        </Scene>
      </Board>
      <Panel>
        {s.horse ? (
          <>
            <Notebook title="第二站 · 馬科展板">
              色帶是不同類群生存的時段。兩張同時期的紀錄，怎麼放得下？
            </Notebook>
            <Choices
              items={['直線接力', '並列分支']}
              value={Number(s.branch)}
              onChange={(v) => set({ ...s, branch: !!v })}
            />
            <Confirm onClick={verify}>展出</Confirm>
          </>
        ) : (
          <>
            <Btn active={s.show} onClick={() => set({ ...s, show: true })}>
              <Pickaxe size={17} />
              打開乙地
            </Btn>
            <Slide
              name="移動乙地"
              min={-1}
              max={1}
              value={s.shift}
              disabled={!s.show}
              onChange={(shift) => set({ ...s, shift, found: -1 })}
            />
            <Stat name="乙地標本" value={s.found < 0 ? '尚未選取' : '第 ' + (s.found + 1) + ' 格'} />
            <Confirm onClick={trace}>補回一格</Confirm>
          </>
        )}
      </Panel>
    </Quest>
  )
}
function Beetle({ x, y, turn, green }: { x: number; y: number; turn: number; green: boolean }) {
  return (
    <g
      transform={'translate(' + x + ' ' + y + ') rotate(' + turn + ')'}
      stroke={green ? '#466d32' : '#8c6734'}
      strokeWidth="3"
      strokeLinecap="round"
      fill={green ? '#85ad50' : '#ca9d56'}
    >
      <path d="M-16-12l-12-8M16-12l12-8M-17-2H-31M17-2H31M-15 10l-13 13M15 10l13 13M-4-25l-7-12M4-25l7-12" />
      <circle cy="-21" r="12" />
      <ellipse rx="20" ry="24" />
      {green ? <path d="M0-24V24" /> : <path d="M-20 0H20M-15 12H15" />}
    </g>
  )
}
function Hunt() {
  const { win, say, seed, mode } = useGame(),
    [s, set] = usePlay({
      gen: 0,
      count: 6,
      kills: [] as number[],
      left: 9,
      fast: true,
      on: false,
      after: false,
      record: [50],
    })
  const grass = s.gen < 2,
    arr = shuffle(
      range(12).map((n) => n < s.count),
      seed * 1373 + s.gen * 195,
    )
  const rng = random(seed * 109 + s.gen * 1129),
    slots = shuffle(range(18), seed * 7153 + s.gen * 339).slice(0, 12),
    over = s.gen >= 4 && mode !== 'free'
  useTick(s.fast && s.on, 1000, () => {
    if (s.left === 1) {
      set({ ...s, left: 0, on: false, after: false })
      say(
        s.kills.length
          ? '已經捉到 ' + s.kills.length + ' 隻。可以接著找，也能換成慢慢找。'
          : '沒捉到，換成慢慢找再試一趟。',
      )
    } else set({ ...s, left: s.left - 1 })
  })
  function catchIt(i: number) {
    if (!s.on || s.kills.includes(i)) return
    const kills = [...s.kills, i]
    set({ ...s, kills, on: kills.length < 3, after: kills.length === 3 })
    if (kills.length === 3) say('鳥吃飽了！看看留在草地的昆蟲。', 'ok')
  }
  const survivors = arr.filter((_, i) => !s.kills.includes(i)),
    nextCount = round((12 * survivors.filter(Boolean).length) / survivors.length)
  function breed() {
    if (!s.after) return
    const record = [...s.record, round((100 * nextCount) / 12)]
    set({ ...s, record, count: nextCount, kills: [], gen: s.gen + 1, on: false, after: false, left: 9 })
    if (s.gen === 3) win('四代紀錄收齊了。改變的是各代比例，每隻昆蟲一生的顏色都沒換過。')
    else if (s.gen === 1) say('草地變黃了！牠們的體色沒有跟著換。', 'ok')
  }
  return (
    <Quest
      title="扮演鳥，點三隻昆蟲填飽肚子。倖存者留下同色後代。草地兩代後換色，一共追四代。"
      foot="選玩延伸。固定每代 12 隻，依倖存者比例取整數產生同色後代。直紋為綠，橫紋為褐。模型省略其他差異與隨機效應，結果由你的捕食方式改變。"
    >
      <Board>
        <Scene label="鳥眼裡的保護色草地" role="group" color={grass ? '#92b950' : '#d4ab67'} h={318}>
          {range(250).map((i) => (
            <path
              key={i}
              transform={'translate(' + rng() * 660 + ' ' + rng() * 330 + ') rotate(' + rng() * 360 + ')'}
              d="M-4 20Q-10 0 8-25Q1-3-4 20"
              fill={(grass ? ['#60933c', '#cbe27a', '#669648'] : ['#ab7c42', '#dbbe77', '#eec781'])[i % 3]}
              opacity=".62"
            />
          ))}
          {arr.map((v, i) => {
            const x = ((slots[i] % 6) + 0.5) * 110 + (rng() - 0.5) * 20,
              y = 53 + Math.floor(slots[i] / 6) * 106 + (rng() - 0.5) * 15,
              r = rng() * 360
            return s.kills.includes(i) ? (
              <g key={i} transform={'translate(' + x + ' ' + y + ')'}>
                <circle r="29" fill="#fffadc" opacity=".65" />
                <path d="M-14-13L14 13M14-13L-14 13" stroke="#874730" strokeWidth="5" />
              </g>
            ) : (
              <Hit key={i} label={'昆蟲 ' + (i + 1)} x={x} y={y} disabled={!s.on} on={() => catchIt(i)}>
                <circle r="45" fill="transparent" />
                <Beetle x={0} y={0} green={v} turn={r} />
              </Hit>
            )
          })}
          {!s.on && !s.after && (
            <g pointerEvents="none">
              <rect width="660" height="318" fill={grass ? '#43622a' : '#794c16'} opacity=".55" />
              <text x="330" y="169" fontSize="30" textAnchor="middle" fill="#fff">
                {over
                  ? '四代完成 · 綠色 ' + s.count + ' 隻'
                  : '第 ' + (s.gen + 1) + ' 代 · ' + (grass ? '綠草地' : '枯草地')}
              </text>
            </g>
          )}
        </Scene>
        <Trail
          lines={[
            { label: '綠色 %', values: s.record },
            { label: '褐色 %', values: s.record.map((n) => 100 - n) },
          ]}
          h={143}
          xLabel="繁殖次數"
          xMax={Math.max(4, s.gen)}
        />
      </Board>
      <Panel>
        {over ? (
          <Notebook title="四次捕食後">
            綠 {s.count} 隻，褐 {12 - s.count} 隻。重播可以比較每一代。
          </Notebook>
        ) : (
          <>
            <Row>
              <Stat name="捉到" value={s.kills.length + ' / 3'} />
              <Stat name="時間" value={s.fast ? s.left + ' 秒' : '不限'} />
            </Row>
            <Choices
              items={['慢慢找', '限時 9 秒']}
              disabled={s.on || s.after ? [0, 1] : []}
              value={Number(s.fast)}
              onChange={(i) => set({ ...s, fast: !!i, left: 9 })}
            />
            {s.after ? (
              <>
                <Notebook title="倖存者">
                  綠 {survivors.filter(Boolean).length} 隻，褐 {survivors.filter((v) => !v).length} 隻。
                </Notebook>
                <Btn kind="main" onClick={breed}>
                  讓倖存者繁殖
                </Btn>
              </>
            ) : (
              <Btn kind="main" disabled={s.on} onClick={() => set({ ...s, left: 9, on: true })}>
                <Target size={17} />
                {s.on ? '啄食中' : s.kills.length ? '繼續覓食' : '開始覓食'}
              </Btn>
            )}
          </>
        )}
      </Panel>
    </Quest>
  )
}
export default function B08() {
  const { a } = useGame()
  return a === 'a' ? <Fossil /> : a === 'b' ? <LayersGame /> : <Hunt />
}
