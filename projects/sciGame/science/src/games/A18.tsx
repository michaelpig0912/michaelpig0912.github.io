import { Camera, Play } from 'lucide-react'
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
  useTick,
  Chip,
  Hit,
  Notebook,
  Inventory,
} from './core'
import { range, round, unique, addOrRemove } from '../lib/math'

import { loads, runTrack, shelters, trackNames } from '../model/relay'
function Race() {
  const { seed, win, say, mode } = useGame(),
    k = (seed - 1) % 3,
    free = mode === 'free'
  const [s, set] = usePlay({ plan: [0, 0, 0, 0, 0, 0], item: 1, auto: false, t: 0, ghost: [] as number[] })
  const run = runTrack(k, s.plan),
    left = 3 - s.plan.filter(Boolean).length
  function place(i: number) {
    if (s.auto) return
    const plan = s.plan.slice()
    if (!free && !left && !plan[i] && s.item !== 0)
      return say('三個位置已用完。再點同一個位置可移除。', 'miss')
    plan[i] = plan[i] === s.item ? 0 : s.item
    set({ ...s, plan, t: 0, ghost: s.t === 6 ? run.heat : s.ghost })
  }
  useTick(s.auto, 440, () => {
    const t = s.t + 1
    set({ ...s, t, auto: t < 6 })
    if (t === 6) {
      if (run.ok) win('衝過終點，體溫指數回到綠帶，也沒有超出水分預算。')
      else
        say(
          run.water[6] < 0
            ? '水分預算超支。試試哪種設施能減少失水。'
            : run.final < 44
              ? '越跑越冷，風道讓熱量散失得更快。'
              : run.final > 56
                ? '抵達時還是太熱。看看哪些區段特別曬。'
                : '有一段跑出了 39～61 的安全區。',
          'miss',
        )
    }
  })
  return (
    <Quest
      title="在六段賽道配置最多三處設施。跑完全程，水分不透支，體溫指數回到 44～56。"
      theme="sunset"
      foot="虛構角色和相對指數。體溫指數途中需維持 39～61。不同天氣下，蒸發、皮膚血流和顫抖的效果以簡化規則表示。"
    >
      <Board>
        <Scene
          label="六段賽道，點選一段放置或移除設施"
          h={206}
          color={k === 2 ? '#d4ecfc' : '#f7e4bc'}
          role="group"
        >
          <path d="M0 132H660" stroke="#b86042" strokeWidth="55" />
          <path d="M0 132H660" stroke="#f4c8ab" strokeDasharray="23 12" strokeWidth="4" />
          {s.plan.map((v, i) => (
            <Hit
              key={i}
              x={55 + i * 110}
              y={66}
              label={'第 ' + (i + 1) + ' 段'}
              on={() => place(i)}
              active={v > 0}
            >
              <rect
                x="-49"
                y="-54"
                width="98"
                height="180"
                rx="16"
                fill={v ? '#fffdee' : '#ffffffac'}
                stroke={v ? '#277760' : '#997049'}
                strokeWidth={v ? 3 : 1.8}
              />
              <text fontSize="19" textAnchor="middle" y="-24">
                第 {i + 1} 段
              </text>
              <text fontSize="19" textAnchor="middle" y="6">
                {v ? shelters[v] : '＋'}
              </text>
              <text fontSize="18" textAnchor="middle" y="108">
                {loads[k][i] > 0 ? '+' : ''}
                {loads[k][i]}
              </text>
            </Hit>
          ))}
          <g
            style={{
              transform: 'translate(' + (s.t === 0 ? 25 : 55 + (s.t - 1) * 110) + 'px, 102px)',
              transition: 'transform .35s ease-out',
              pointerEvents: 'none',
            }}
            stroke="#285246"
            strokeLinecap="round"
            strokeWidth="7"
          >
            <circle r="11" fill="#ffcb78" strokeWidth="3" />
            <path d="M0 15l-10 19m1-13 21-2m-22 14 -18 8m19-7 15 15" fill="none" />
          </g>
        </Scene>
        <Trail
          lines={[
            { values: run.heat.slice(0, s.t + 1), label: '體溫指數', color: '#b65529' },
            { values: run.water.slice(0, s.t + 1), label: '剩餘水分', color: '#20729f' },
            { values: s.ghost, label: '上局', ghost: true },
          ]}
          highlight={[44, 56]}
          min={-6}
          max={74}
          h={185}
          xLabel="經過路段"
          xMax={6}
        />
      </Board>
      <Panel>
        <Row>
          <Stat name="天氣" value={trackNames[k]} />
          <Stat name="空位" value={free ? '不限' : left + ' 處'} />
        </Row>
        <Inventory
          items={shelters.slice(1)}
          value={s.item - 1}
          onChange={(i) => set({ ...s, item: i + 1 })}
        />
        <Notebook title={s.t ? '第 ' + s.t + ' 段' : '路段下方是環境影響'}>
          {s.t ? run.events[s.t - 1] : '先選設施，再點賽段。樹蔭在中間四段最有效。'}
        </Notebook>
        <Row>
          <Btn disabled={s.auto} onClick={() => set({ ...s, plan: [0, 0, 0, 0, 0, 0], t: 0 })}>
            清空
          </Btn>
          <Btn kind="main" disabled={s.auto} onClick={() => set({ ...s, t: 0, auto: true })}>
            <Play size={17} />
            開始接力
          </Btn>
        </Row>
      </Panel>
    </Quest>
  )
}
const measures = ['心跳', '呼吸', '血壓', '呼出氣 CO₂']
const ink = ['#b94b46', '#16765a', '#5c5aab', '#a46023']
function Recovery() {
  const { seed, win, say } = useGame(),
    hard = seed % 2 === 0
  const [s, set] = usePlay({ selected: [0, 1], span: 3, kept: [] as number[] })
  const series = measures.map((_, i) =>
    range(16).map((t) =>
      round(
        50 +
          (hard ? 43 : 26) * Math.exp(-t / ([2, 3.2, 1.5, 3.9][i] * (hard ? 1.39 : 1))) +
          Math.sin(1.4 * t + i),
      ),
    ),
  )
  const target = series.map((line) =>
    line.findIndex((n, t) => t > 0 && n >= 45 && n <= 55 && line[t - 1] >= 45 && line[t - 1] <= 55),
  )
  function collect() {
    if (s.selected.length !== 2) return say('同時架起兩台記錄器。')
    const kept = unique([...s.kept, ...s.selected.filter((i) => s.span === target[i])])
    set({ ...s, kept })
    if (kept.length === 4)
      win('四條曲線入鏡。首次連續兩點回到綠帶的時間分別是 ' + target.join('、') + ' 格。')
    else if (kept.length > s.kept.length) say('抓到第一次連續回到綠帶的時刻了。另一條可能不同。', 'ok')
    else
      say(
        s.selected.every((i) => s.span > target[i])
          ? '已經在綠帶裡一陣子了。把時間往回拉。'
          : '前一格和這一格都要在綠帶，而且要是第一次。',
        'miss',
      )
  }
  const ids = s.selected
  return (
    <Quest
      title="每次用兩台記錄器。替四個指標各補拍到第一次連續兩點都回到綠帶的畫面。"
      theme="sky"
      foot="每條線都以自身的休息狀態作為比較基準。綠帶和回復速度為遊戲設定，時間刻度及數字沒有醫療意義。"
    >
      <Board>
        <div className="board-head">
          {hard ? '高強度' : '低強度'}運動後 <span>已收 {s.kept.length} / 4</span>
        </div>
        <Trail
          lines={ids.map((i) => ({ label: measures[i], color: ink[i], values: series[i] }))}
          min={40}
          max={100}
          xMax={15}
          cursor={s.span}
          from={2}
          onPick={(span) => set({ ...s, span })}
          xLabel="時間格"
          h={259}
          highlight={[45, 55]}
        />
        <div className="caption">
          相鄰兩格　
          {ids.map((n) => measures[n] + ' ' + series[n].slice(s.span - 1, s.span + 1).join(' → ')).join('　')}
        </div>
        <div className="brief">{s.kept.map((i) => measures[i] + ' 第 ' + target[i] + ' 格').join('　')}</div>
      </Board>
      <Panel>
        <Inventory
          items={measures.map((t, i) => t + (s.kept.includes(i) ? ' ✓' : ''))}
          value={s.selected}
          onChange={(n) => {
            const selected = addOrRemove(s.selected, n)
            if (selected.length > 2) return say('記錄器已滿，點掉一台再換。')
            set({ ...s, selected })
          }}
        />
        <Slide name="記到第幾格" min={2} max={15} value={s.span} onChange={(span) => set({ ...s, span })} />
        <div className="brief">綠帶為指數 45～55，拖動時間線，在最早的那一對拍下第二格。</div>
        <Btn kind="main" onClick={collect}>
          <Camera size={18} />
          補拍
        </Btn>
      </Panel>
    </Quest>
  )
}
const events = ['空氣指標', '環境溫度', '活動量', '調節紀錄']
function Interference() {
  const { seed, win, say } = useGame()
  const other = seed % 2 ? 1 : 2
  const edge = 3 + (seed % 3)
  const [s, set] = usePlay({
    views: [0, 3],
    marks: [] as number[],
    ref: -1,
    compare: false,
    choice: -1,
    time: 2,
  })
  const sources = range(4).map((i) =>
    range(11).map((t) => {
      const pulse = [0, 2, 3, 1, 2, 0, 2, 1, 2, 1, 3][t],
        lag = t - edge
      if (lag < 0 || lag > 4) return 18 + pulse + i
      return i === 3
        ? [41, 64, 70, 42, 22][lag]
        : i === other || i === 0
          ? [68, 76, 68, 40, 26][lag] + i
          : 18 + pulse
    }),
  )
  const refs = ['空氣相近，活動不同', '只改空氣，其他相同', '空氣與溫度都不同']
  function note() {
    const peer = s.views.find((n) => n !== 3)
    if (!s.views.includes(3) || peer === undefined) return say('一個觀察窗要留給調節紀錄。', 'miss')
    if (peer !== other && peer !== 0) return say('這條線跟著起伏了嗎？試試另一個因素。', 'miss')
    if (s.time !== edge) return say('圈出兩條線一起開始明顯上升的那一格。', 'miss')
    const marks = unique([...s.marks, peer])
    set({ ...s, marks, compare: marks.length === 2 })
    say(
      marks.length === 1
        ? '配對存好了。保留調節紀錄，再找另一個同時上升的因素。'
        : '兩份配對都找到了，補一組對照。',
      'ok',
    )
  }
  function check(i: number) {
    set({ ...s, choice: i })
    if (s.ref !== 1 || !s.marks.includes(other))
      return say('再觀察一條同時變動的線，找出只改一項的對照。', 'miss')
    if (i === 1) win('找到干擾了！空氣污染可能影響調節，單靠兩條線重疊不足以確定原因。')
    else say('這兩條線同時變動，還有其他可能的因素。', 'miss')
  }
  return (
    <Quest
      title="兩個觀察窗，把空氣和另一項同步變化的因素，各與調節紀錄配對。補一組對照，再替這份報告下標題。"
      theme="night"
      foot="這是虛構的環境和生理紀錄。不同線條使用各自的相對指數，僅比較變化時段。"
    >
      <Board>
        <Scene label="拖動時間線，查看該時段的觀察站" color="#d9f0f2" h={126}>
          <circle cx="566" cy="42" r="30" fill="#ffcd59" />
          <path d="M0 72L125 34L270 89L367 52L578 94L660 71V126H0Z" fill="#86bb8c" />
          <rect y="93" width="660" height="33" fill="#7e9770" />
          {s.views.includes(0) &&
            range(Math.round(sources[0][s.time] / 2)).map((i) => (
              <circle
                key={i}
                r={(i % 4) + 3}
                cx={11 + ((i * 77) % 630)}
                cy={9 + ((i * 17) % 77)}
                fill="#645861"
                opacity=".51"
              />
            ))}
          {s.views.includes(1) && (
            <g>
              <rect x="71" y="15" width="17" height="83" fill="#fff" rx="7" />
              <rect
                x="75"
                y={96 - sources[1][s.time]}
                width="9"
                height={sources[1][s.time]}
                fill="#ce503c"
                rx="5"
              />
              <circle cx="79" cy="98" r="13" fill="#ce503c" />
            </g>
          )}
          {s.views.includes(2) && (
            <g
              transform={'translate(' + (148 + s.time * 31) + ' 61)'}
              stroke="#174833"
              strokeWidth="7"
              fill="none"
              strokeLinecap="round"
            >
              <circle cy="-23" r="11" fill="#ffcf85" />
              <path
                d={
                  sources[2][s.time] > 30
                    ? 'M0-7L-6 19L-24 41M-6 19L11 22L11 45M-4 6L10 11L24-2M-4 6L-18 0L-27 12'
                    : 'M0-7V22L-10 46M0 22L9 46M-13 16L0 3L14 16'
                }
              />
            </g>
          )}
          <Chip label={'第 ' + s.time + ' 格'} x={581} y={93} w={130} h={46} />
        </Scene>
        <Trail
          lines={s.views.map((i) => ({ label: events[i], color: ink[i], values: sources[i] }))}
          max={90}
          h={255}
          xLabel="觀察時段"
          cursor={s.time}
          from={1}
          until={9}
          onPick={(time) => set({ ...s, time })}
        />
        {s.ref !== -1 && (
          <Trail
            lines={[
              { label: '原調節紀錄', values: sources[3] },
              { label: '另一組', values: sources[3].map((n) => (s.ref === 1 ? round(n * 0.77 + 4) : n + 2)) },
            ]}
            max={90}
            xLabel="對照組"
            h={147}
          />
        )}
      </Board>
      <Panel>
        <Inventory
          items={events}
          value={s.views}
          onChange={(n) => {
            const views = s.views.includes(n) ? s.views.filter((i) => i !== n) : [...s.views.slice(-1), n]
            set({ ...s, views })
          }}
        />
        <Slide
          name="一起上升的起點"
          min={1}
          max={9}
          value={s.time}
          onChange={(time) => set({ ...s, time })}
        />
        <div className="brief">
          {s.marks.map((i) => events[i] + ' ＋ 調節 ✓').join('　') ||
            '先對照空氣和調節紀錄，找到一起上升的起點。'}
        </div>
        <Btn onClick={note} disabled={s.views.length !== 2}>
          記下這兩條線
        </Btn>
        {s.compare && (
          <>
            <Choices items={refs} value={s.ref} onChange={(ref) => set({ ...s, ref })} />
            <Choices
              items={['只有空氣影響', '可能相關，還需查證', '完全沒有影響']}
              value={s.choice}
              onChange={check}
            />
          </>
        )}
      </Panel>
    </Quest>
  )
}
export default function A18() {
  const { a } = useGame()
  return a === 'a' ? <Race /> : a === 'b' ? <Recovery /> : <Interference />
}
