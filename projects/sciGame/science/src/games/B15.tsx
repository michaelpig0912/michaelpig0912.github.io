import { Camera } from 'lucide-react'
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
  Chip,
  Hit,
  Arrow,
  Notebook,
} from './core'
import { Daphnia, FishArt, Seedling } from './wildlife'
import { range, round, shuffle, unique, sum, addOrRemove } from '../lib/math'

import { nextCarbon, budget, masses, intake, concentration, succession, clearing } from '../model/flow'
const stations = ['空氣 CO₂', '植物', '取食者', '殘體', '分解者'],
  xy = [
    [330, 57],
    [114, 175],
    [543, 173],
    [330, 333],
    [330, 222],
  ]
function ReturnTrip() {
  const { win, say } = useGame(),
    [s, set] = usePlay({ track: [0], round: 0 })
  const current = s.track.at(-1)!,
    next = nextCarbon(current, s.round === 1)
  function hop(j: number) {
    if (!next.includes(j)) return say('這段沒有可以運送碳的路。沿這一站的箭頭前進。', 'miss')
    const track = [...s.track, j]
    if (j === 0) {
      if (current !== (s.round ? 4 : 2)) {
        set({ ...s, track: [0] })
        return say('這也是碳回到空氣的方法！這張任務票要經過' + stations[s.round ? 4 : 2] + '的呼吸。')
      }
      if (s.round === 1) {
        set({ ...s, track })
        return win('取食線斷掉，碳仍可從殘體到分解者，再經呼吸回到空氣。')
      }
      set({ track: [0], round: 1 })
      return say('第一張票蓋好章。取食線斷了，這次改搭殘體線。', 'ok')
    }
    if (track.length > 10) return say('繞了好幾圈，找一條能釋出二氧化碳的路。')
    set({ ...s, track })
  }
  return (
    <Quest
      title={
        s.round
          ? '取食路線暫停。讓植物裡的碳經過殘體和分解者，再跟著呼吸回空氣。'
          : '點站名，跟著一顆碳從空氣進入植物，搭上取食者的呼吸回到起點。'
      }
      theme="sky"
      foot="這裡只畫幾條短期路徑。植物、取食者和分解者都進行細胞呼吸。碳可以在生物與非生物環境間循環。"
    >
      <Board>
        <Scene label="碳原子旅行地圖" h={398} role="group" color="#d8eeea">
          <circle cx="90" cy="56" r="36" fill="#ffdb76" />
          <path d="M0 269Q178 208 315 300Q441 239 660 214V399H0Z" fill="#b3d589" />
          {next.map((j) => {
            const [ax, ay] = xy[current],
              [bx, by] = xy[j],
              dx = bx - ax,
              dy = by - ay,
              end = Math.min(0.45, Math.min(94 / Math.abs(dx || 0.01), 38 / Math.abs(dy || 0.01)))
            return (
              <Arrow
                key={j}
                x={ax}
                y={ay}
                toX={bx - end * dx}
                toY={by - end * dy}
                width={6}
                color="#56876e"
              />
            )
          })}
          {stations.map((v, i) => (
            <g key={i}>
              <Chip
                x={xy[i][0]}
                y={xy[i][1]}
                w={179}
                h={64}
                label={v}
                active={i === current}
                color={i === current ? '#7b5533' : next.includes(i) ? '#1e7758' : '#758c76'}
                action={() => hop(i)}
              />
              {i === current && (
                <g>
                  <circle
                    cx={xy[i][0] + 73}
                    cy={xy[i][1] - 31}
                    r="20"
                    fill="#ffd466"
                    stroke="#805522"
                    strokeWidth="3"
                  />
                  <text x={xy[i][0] + 73} y={xy[i][1] - 24} fontSize="21" textAnchor="middle">
                    C
                  </text>
                </g>
              )}
            </g>
          ))}
          <Seedling x={97} y={264} k={1.4} />
          <Daphnia x={561} y={282} k={1.14} />
          <text x="330" y="386" fontSize="18" textAnchor="middle">
            {s.round ? '取食暫停' : '取食暢通'}
          </text>
        </Scene>
      </Board>
      <Panel>
        <Notebook title={'第 ' + (s.round + 1) + ' 張票'}>
          {s.track.map((n) => stations[n]).join(' → ')}
        </Notebook>
        <Notebook title="下一段">
          {
            [
              '光合作用固定碳。',
              '呼吸、被取食，或留下殘體。',
              '呼吸或留下殘體。',
              '有機物中的碳進入分解者。',
              '呼吸或留下殘體。',
            ][current]
          }
        </Notebook>
        <Row>
          <Btn disabled={s.track.length < 2} onClick={() => set({ ...s, track: s.track.slice(0, -1) })}>
            退一站
          </Btn>
          <Btn onClick={() => set({ ...s, track: [0] })}>回起點</Btn>
        </Row>
      </Panel>
    </Quest>
  )
}
function Energy() {
  const { say, win } = useGame()
  const [s, set] = usePlay({ season: 0, sun: false, heat: -1, food: 45, history: [] as number[] })
  const data = budget(s.season, s.sun ? s.food : 0),
    val = (n: number) => (s.sun ? String(round(n, 2)) : '—')
  function lock() {
    if (!s.sun) return say('從圖上把日光接進植物。')
    if (s.heat !== 0) return say('熱散到環境，無法直接把它接回陽光。', 'miss')
    if (!data.ok)
      return say(
        data.predator < data.prey
          ? '前面消耗得多，下一層拿到的能量不足。'
          : '留給分解者的能量不夠。看看枯落物還有多少。',
        'miss',
      )
    if (s.season === 1) return win('兩份能量帳都結清。能量進了食物網，有些以熱散失，要持續補進日光。')
    set({ ...s, season: 1, history: [s.food], food: Math.min(90, s.food), heat: -1 })
    say('日照變少，下一層需求也改了。重排一次。', 'ok')
  }
  return (
    <Quest
      title="點日光為植物接上來源，分配被取食的份量。同時達到下一層和分解者需求，替散失的熱找去處。"
      theme="sunset"
      foot="每局從植物扣除自身呼吸後的能量開始，單位和比例只供遊戲使用。圖中只繼續分配一層，分解者也會呼吸散熱。熱量無法在這個食物網自行循環回日光。"
    >
      <Board>
        <Scene label="能量流向與分流數值" h={385} role="group" color="#edf3d4">
          <Hit x={94} y={65} label="日光" active={s.sun} on={() => set({ ...s, sun: !s.sun })}>
            {range(10).map((i) => (
              <path
                key={i}
                d="M0-41V-52"
                stroke="#d8a123"
                strokeWidth="7"
                strokeLinecap="round"
                transform={'rotate(' + 36 * i + ')'}
              />
            ))}
            <circle r="39" fill={s.sun ? '#ffd940' : '#fff1bd'} stroke="#ca8b14" strokeWidth="3" />
            <text fontSize="20" y="6" textAnchor="middle">
              日光
            </text>
          </Hit>
          <Arrow x={153} y={65} toX={220} toY={65} dash={!s.sun} />
          <Chip x={331} y={65} label={'植物 ' + val(data.stock)} w={198} h={55} active={s.sun} />
          <Seedling x={515} y={65} k={1.3} />
          <Arrow x={295} y={94} toX={160} toY={152} />
          <Arrow x={371} y={94} toX={525} toY={152} />
          <Chip x={151} y={184} label={'取食 ' + val(data.eaten)} w={223} h={56} />
          <Chip x={526} y={184} label={'枯落 ' + val(data.litter)} w={210} h={56} />
          <Arrow x={263} y={181} toX={312} toY={181} color="#ae5c32" />
          <Chip x={361} y={182} w={110} label={'熱 ' + val(data.heat)} size={17} color="#a24c26" />
          <Arrow x={151} y={214} toX={151} toY={297} />
          <Arrow x={525} y={214} toX={525} toY={297} />
          <Arrow x={228} y={215} toX={441} toY={302} dash />
          <rect x="241" y="235" width="168" height="43" rx="12" fill="#fffbd9" />
          <text x="324" y="264" textAnchor="middle" fontSize="19">
            排遺 {val(data.remains)}
          </text>
          <Chip
            x={151}
            y={331}
            label={'下一層 ' + val(data.predator)}
            w={252}
            h={58}
            active={s.sun && data.predator >= data.prey}
          />
          <Chip
            x={511}
            y={331}
            label={'分解者 ' + val(data.detritus)}
            w={257}
            h={58}
            active={s.sun && data.detritus >= data.decomposers}
          />
        </Scene>
      </Board>
      <Panel>
        <Notebook title={s.season ? '低日照 · 上次取食 ' + s.history[0] : '日照充足'}>
          下一層至少 {data.prey} 份，分解者至少 {data.decomposers} 份。
        </Notebook>
        <Slide
          name="取食份量"
          min={0}
          max={data.stock}
          step={5}
          value={s.food}
          onChange={(food) => set({ ...s, food })}
          disabled={!s.sun}
        />
        <div className="brief">這一層散出的熱，下一站呢？</div>
        <Choices items={['散到環境', '回收成日光']} value={s.heat} onChange={(heat) => set({ ...s, heat })} />
        <Confirm onClick={lock}>封存能量帳</Confirm>
      </Panel>
    </Quest>
  )
}

function Alarm() {
  const { seed, win, say } = useGame(),
    [s, set] = usePlay({ page: 0, measure: 0, study: 0, seen: [] as number[], findings: [] as number[] })
  const i = shuffle(range(3), seed * 133)[s.page],
    levels = concentration[i],
    v = levels.map((n, j) => (s.measure ? n : n * masses[j])),
    labels = ['藻類', '水蚤', '小魚']
  function snap() {
    if (!s.seen.includes(0) || !s.seen.includes(1))
      return say('拍下個體時間線，還要看同一時期各層單位質量的資料。')
    const target = [...(i < 2 ? [0] : []), ...(i === 0 ? [1] : [])]
    if (s.findings.length !== target.length || s.findings.some((n) => !target.includes(n)))
      return say('同一個體的總量持續上升嗎？同一時間，每單位質量的濃度也隨層次上升嗎？兩條路分開看。', 'miss')
    if (s.page === 2) return win('三種物質都查過了。個體累積與跨營養階層的放大需要不同的證據。')
    set({ page: s.page + 1, measure: 0, study: 0, seen: [], findings: [] })
    say('紀錄已封存。換另一種物質。', 'ok')
  }
  function keep() {
    if (s.study === 1 && !s.measure) return say('標本質量不同，只有總量能公平比較嗎？')
    set({ ...s, seen: unique([...s.seen, s.study]) })
  }
  return (
    <Quest
      title="每種物質各拍兩份證據。追同一隻魚，再橫比三層食物網。只勾有持續上升證據的警報，都沒有就留空。"
      theme="ocean"
      foot="虛構監測資料。個體曲線看同一個體的物質總量。食物網比較同一時間各層樣本的平均濃度，濃度為每單位質量所含的量。這兩套樣本互相獨立。"
    >
      <Board>
        <div className="board-head">
          物質 {['甲', '乙', '丙'][s.page]}
          <span>{s.study ? '同一時間 · 各層樣本' : '五個時點 · 同一隻魚'}</span>
        </div>
        {s.study === 0 ? (
          <>
            <Scene h={139} label="同一個體依時間排列" color="#cde9e4">
              {intake[i].map((n, j) => (
                <g key={j} transform={'translate(' + (70 + j * 130) + ' 50)'}>
                  <FishArt x={0} y={0} k={1.88} />
                  {range(n).map((k) => (
                    <circle key={k} cx={k * 10 - (n - 1) * 5} cy="44" r="4.2" fill="#764e9a" />
                  ))}
                  <text fontSize="19" y="76" textAnchor="middle">
                    {n} 份
                  </text>
                </g>
              ))}
            </Scene>
            <Trail
              lines={[{ label: '個體總量', values: intake[i], color: '#744999' }]}
              h={198}
              max={8}
              xLabel="時間"
            />
          </>
        ) : (
          <Scene label="不同質量的食物網樣本" h={350} color="#d5ece3">
            {v.map((a, j) => (
              <g key={j} transform={'translate(' + (118 + 213 * j) + ' 261)'}>
                <text y="37" fontSize="22" textAnchor="middle">
                  {labels[j]}
                </text>
                <text y="69" fontSize="18" textAnchor="middle">
                  質量 {masses[j]} g
                </text>
                <rect
                  x="-48"
                  width="96"
                  height={(a * 209) / Math.max(...v)}
                  y={(-a * 209) / Math.max(...v)}
                  fill={s.measure ? '#377e68' : '#885b96'}
                  rx="9"
                />
                <text y={(-a * 209) / Math.max(...v) - 14} fontSize="21" textAnchor="middle">
                  {a}
                  {s.measure ? ' 份/g' : ' 份'}
                </text>
                {j < 2 && <Arrow x={59} y={-17} toX={146} toY={-17} />}
              </g>
            ))}
          </Scene>
        )}
      </Board>
      <Panel>
        <Choices
          items={['個體時間線', '各營養階層'].map((n, j) => n + (s.seen.includes(j) ? ' ✓' : ''))}
          value={s.study}
          onChange={(study) => set({ ...s, study })}
        />
        {!!s.study && (
          <Choices
            items={['總量', '每克濃度']}
            value={s.measure}
            onChange={(measure) => set({ ...s, measure })}
          />
        )}
        <Btn onClick={keep}>
          <Camera size={18} />
          留存證據
        </Btn>
        <div className="brief">有證據的警報可複選</div>
        <Choices
          items={['個體累積', '跨層放大']}
          value={s.findings}
          onChange={(j) => set({ ...s, findings: addOrRemove(s.findings, j) })}
        />
        <Confirm onClick={snap}>核對警報</Confirm>
      </Panel>
    </Quest>
  )
}
const greens = ['草本', '灌木', '喬木', '裸露地']
const shine = ['#92bc42', '#528c52', '#1f6455', '#b88c68']
function Years() {
  const { seed, win, say } = useGame(),
    [s, set] = usePlay({ y: 0, dry: !(seed % 2), clips: [] as number[], stage: 0, plot: -1 })
  const { place: correct, year: at } = clearing(seed, s.stage)
  const scene = (n: number, j: number) => succession(n, s.dry, j === correct, at)
  function shoot() {
    if (s.clips.length >= 3 && !s.clips.includes(s.y))
      return say('底片用完了。再點一個年份，就能抽出那張照片。')
    set({ ...s, clips: addOrRemove(s.clips, s.y).sort((a, b) => a - b) })
  }
  function judge() {
    if (
      !s.clips.some((n) => n >= at - 2 && n < at) ||
      !s.clips.some((n) => n >= at && n <= at + 1) ||
      !s.clips.some((n) => n >= 9)
    )
      return say('需要第 ' + at + ' 年前後各一張，還有接近第 10 年的長期照片。')
    if (s.plot !== correct) return say('哪一塊地的灌木和樹木突然變少，又從低矮植物開始？', 'miss')
    if (s.stage === 1) return win('兩次擾動都找到了。乾濕不同、是否再次受擾，都會讓群集走往不同方向。')
    set({ ...s, dry: !s.dry, stage: 1, clips: [], plot: -1, y: 0 })
    say('換一處乾濕不同的地點，重看一次十年。', 'ok')
  }
  return (
    <Quest
      title={'找出第 ' + at + ' 年再度受擾的樣地。三張底片要拍到緊鄰前後，以及十年末。再訪另一種氣候。'}
      foot="這是演替的一種模擬，用主要植被覆蓋面積描述群集變化。不同棲地可能維持在不同狀態，不一定都往森林發展。"
    >
      <Board>
        <Scene h={375} label="兩塊地的植被演替照片" color="#deefea">
          {[0, 1].map((j) => {
            const data = scene(s.y, j)
            return (
              <g key={j} transform={'translate(0 ' + j * 186 + ')'}>
                <rect x="11" y="11" width="638" height="167" rx="17" fill={s.dry ? '#f5e4ba' : '#c9e6ed'} />
                <path d="M19 111H640V143H19Z" fill="#bd9060" />
                <text fontSize="21" x="30" y="42">
                  {j ? '乙地' : '甲地'}
                </text>
                {range(20).map((n) => {
                  const a = n * 5 + 2,
                    v = a < data[0] ? 0 : a < data[0] + data[1] ? 1 : a < data[0] + data[1] + data[2] ? 2 : 3
                  return (
                    <g key={n} transform={'translate(' + (40 + n * 30) + ' ' + (120 + (n % 3) * 6) + ')'}>
                      {v === 0 ? (
                        <Seedling x={0} y={-6} k={0.47} />
                      ) : v === 1 ? (
                        <g>
                          <circle cy="-18" r="22" fill="#528c52" />
                          <circle cx="9" cy="-36" r="17" fill="#71a251" />
                        </g>
                      ) : v === 2 ? (
                        <g>
                          <path d="M0 0V-60" stroke="#895437" strokeWidth="8" />
                          <ellipse cy="-76" rx="22" ry="33" fill="#1f6455" />
                        </g>
                      ) : null}
                    </g>
                  )
                })}
                {data.map((n, i) => (
                  <rect
                    key={i}
                    x={20 + sum(data.slice(0, i)) * 6.2}
                    y="148"
                    width={n * 6.2}
                    height="16"
                    fill={shine[i]}
                  />
                ))}
              </g>
            )
          })}
        </Scene>
        <div className="caption">
          {greens.map((n, i) => (
            <span key={i}>
              {' '}
              <b style={{ color: shine[i] }}>■</b> {n}
            </span>
          ))}
        </div>
        {s.clips.map((y) => (
          <div key={y} className="brief">
            第 {y} 年　草／灌／喬 %　甲 {scene(y, 0).slice(0, 3).join('／')}　乙{' '}
            {scene(y, 1).slice(0, 3).join('／')}
          </div>
        ))}
      </Board>
      <Panel>
        <Row>
          <Stat name="環境" value={s.dry ? '較乾燥' : '較濕潤'} />
          <Stat name="已拍" value={s.clips.length + ' / 3'} />
        </Row>
        <Slide name="第幾年" max={10} unit=" 年" value={s.y} onChange={(y) => set({ ...s, y })} />
        <Btn kind="amber" onClick={shoot}>
          <Camera size={17} />
          {s.clips.includes(s.y) ? '抽掉這張' : '拍下這年'}
        </Btn>
        <Choices
          items={['甲地再受擾', '乙地再受擾']}
          value={s.plot}
          onChange={(plot) => set({ ...s, plot })}
        />
        <Confirm onClick={judge}>放進相簿</Confirm>
      </Panel>
    </Quest>
  )
}
export default function B15() {
  const { a } = useGame()
  return a === 'a' ? <ReturnTrip /> : a === 'b' ? <Energy /> : a === 'c' ? <Alarm /> : <Years />
}
