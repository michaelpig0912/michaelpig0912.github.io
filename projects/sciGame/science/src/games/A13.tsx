import { Undo2, Eye, Hand } from 'lucide-react'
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
  useTick,
  Chip,
  Arrow,
  Notebook,
} from './core'
import { range, random, round, unique, avg, addOrRemove } from '../lib/math'
import { chime } from '../lib/sound'

function Ruler() {
  const { seed, win, say } = useGame()
  const [s, set] = usePlay({
    phase: 0,
    t: 0,
    attempt: 0,
    results: [] as number[],
    marks: [] as number[],
    rounds: [] as number[],
  })
  const delay = 52 + Math.round(69 * random(19712 * (s.attempt + seed))())
  const measure = s.phase === 2 ? s.t * 20 : s.results.at(-1) || 0
  const fall = s.phase === 2 ? Math.min(242, Math.round((measure / 65) ** 2)) : 0
  function stop() {
    if (s.phase === 0) return
    const ms = s.phase === 1 ? -1 : s.t >= 51 ? -2 : Math.max(20, s.t * 20)
    set({
      ...s,
      phase: 0,
      results: [...s.results, ms],
      attempt: s.attempt + 1,
      marks: ms < 0 ? [...s.marks, s.results.length] : s.marks,
      t: 0,
    })
    if (ms === -1) say('提早接了，這次保留為預按。', 'miss')
    else if (ms === -2) say('尺落到底了，記作未接住。這筆不算入平均。', 'miss')
    else say('接到了！這一回約 ' + ms + ' ms。', 'ok')
  }
  useTick(s.phase !== 0, 20, () => {
    if (s.phase === 1 && s.t >= delay) {
      set({ ...s, t: 0, phase: 2 })
      chime('pulse')
    } else if (s.phase === 2 && s.t >= 51) stop()
    else set({ ...s, t: s.t + 1 })
  })
  const valid = s.results.filter((r, i) => r >= 0 && !s.marks.includes(i)),
    mean = round(avg(valid))
  function finish() {
    if (valid.length < 3) return say('需要三次確實接住的紀錄，剛才的也都會留在圖上。')
    win('同一個裝置的 ' + valid.length + ' 筆紀錄，平均約 ' + mean + ' ms。不同次會有差異。')
  }
  return (
    <Quest
      title="按準備，看到尺動就接住。留下至少三次有效紀錄，點選數值能標出特殊的一次。"
      theme="sky"
      foot="這是模擬計時。毫秒數取自遊戲更新格數，受螢幕、系統和操作方式影響，不能用來診斷或替同學排名。"
    >
      <Board>
        <Scene
          h={322}
          label={s.phase === 2 ? '尺正在下落，快接住' : '虛擬落尺'}
          color={s.phase === 2 ? '#e3f5c7' : '#d9edf5'}
        >
          <g transform={'translate(127 ' + (fall - 137) + ')'}>
            <rect
              x="-40"
              y="-211"
              width="81"
              height="500"
              rx="10"
              fill="#ffd35c"
              stroke="#9c5c23"
              strokeWidth="3"
            />
            {range(49).map((i) => (
              <g key={i}>
                <path
                  d={'M-39 ' + (275 - i * 10) + 'h' + (i % 5 ? 14 : 27)}
                  stroke="#6a5828"
                  strokeWidth="2"
                />
                {i % 5 === 0 && 143 - i * 10 + fall >= 16 && 143 - i * 10 + fall <= 317 && (
                  <text y={280 - i * 10} fontSize="17">
                    {i / 5}
                  </text>
                )}
              </g>
            ))}
          </g>
          <g fill="#e7a26e" stroke="#94472b" strokeWidth="3">
            <rect y="151" x={s.phase === 0 && s.results.length ? 22 : 2} width="95" height="49" rx="24" />
            <rect y="151" x={s.phase === 0 && s.results.length ? 136 : 160} width="95" height="49" rx="24" />
          </g>
          <text fontSize="26" x="450" y="72" textAnchor="middle">
            {['準備好了嗎？', '等尺動再按', '接住！'][s.phase]}
          </text>
          {s.results.slice(-10).map((r, i) => (
            <rect
              key={i}
              x={289 + i * 32}
              width="22"
              height={Math.max(6, r * 0.13)}
              y={268 - Math.max(6, r * 0.13)}
              rx="5"
              fill={r < 0 || s.marks.includes(i + Math.max(0, s.results.length - 10)) ? '#b98455' : '#2c897c'}
            />
          ))}
          <path d="M282 270H622" stroke="#386b6c" strokeWidth="3" />
          <text fontSize="18" x="450" y="301" textAnchor="middle">
            最近十次 · 柱高為遊戲計時
          </text>
        </Scene>
      </Board>
      <Panel>
        <Row>
          <Stat name="保留" value={valid.length + ' 次'} />
          <Stat name="平均" value={valid.length ? mean + ' ms' : '—'} />
        </Row>
        <Btn
          kind={s.phase === 2 ? 'amber' : 'main'}
          style={{ minHeight: 66, fontSize: 20 }}
          onClick={() => {
            if (!s.phase) {
              say('')
              set({ ...s, phase: 1, t: 0 })
            } else stop()
          }}
        >
          <Hand size={22} />
          {s.phase ? '接住' : '準備'}
        </Btn>
        <Choices
          items={s.results.map(
            (n, i) => i + 1 + ' · ' + (n === -1 ? '預按' : n === -2 ? '未接住' : n + ' ms'),
          )}
          value={s.marks}
          disabled={s.results.map((n, i) => (n < 0 ? i : -1))}
          onChange={(i) => set({ ...s, marks: addOrRemove(s.marks, i) })}
        />
        {s.results.length > 2 && (
          <Confirm disabled={s.phase > 0} onClick={finish}>
            收進測量簿
          </Confirm>
        )}
      </Panel>
    </Quest>
  )
}
const stops = ['受器', '感覺神經', '脊髓', '大腦', '運動神經', '肌肉', '小腦', '腦幹']
const xy = [
  [93, 62],
  [271, 63],
  [319, 176],
  [501, 61],
  [274, 292],
  [91, 292],
  [563, 170],
  [543, 278],
]
const routes = [
  [0, 1, 2, 4, 5],
  [0, 1, 3, 2, 4, 5],
]
function Nerve() {
  const { seed, win, say } = useGame(),
    [s, set] = usePlay({
      k: (seed - 1) % 2,
      path: [] as number[],
      done: [] as number[],
      zoom: false,
      close: false,
      region: -1,
    })
  const line = routes[s.k],
    next = line[s.path.length],
    go = (i: number) => {
      if (i === 6 || i === 7 || (i === 3 && s.k === 0)) {
        set({ ...s, region: i })
        say(
          i === 6
            ? '小腦會參與協調動作和平衡。'
            : i === 7
              ? '腦幹參與調節呼吸等活動。'
              : '訊號也會送到大腦，這一路先追縮手反射。',
        )
        return
      }
      if (i !== next) return say('訊號斷掉了，沿著受器到肌肉的方向重新接。', 'miss')
      const path = [...s.path, i]
      if (path.length === line.length) {
        const done = unique([...s.done, s.k])
        set({ ...s, path, done })
        if (done.length === 2 && s.close) win('縮手反射的路線先經脊髓，主動伸手有大腦參與。')
        else say(s.close ? '一條路線拍完，換一個動作。' : '拍完這條，記得放大神經元再換動作。', 'ok')
      } else set({ ...s, path })
    }
  return (
    <Quest
      title="從受器出發，按站名接到肌肉。拍齊縮手反射和主動伸手兩條路，再放大看一次神經元。"
      theme="night"
      foot="這是簡化路徑。脊髓反射的訊號也會往腦傳遞。主動動作圖以視覺訊號至大腦、運動指令經脊髓下傳為例，省略中間細節。"
    >
      <Board>
        <Scene h={356} label={s.zoom ? '神經元近景' : '點選神經路線各站'} role="group" color="#e2e9f6">
          {s.zoom ? (
            <>
              <g stroke="#744c91" fill="none" strokeLinecap="round" strokeWidth="5">
                {range(9).map((i) => (
                  <path
                    key={i}
                    d={'M150 166Q103 ' + (64 + i * 31) + ' ' + (32 + (i % 2) * 46) + ' ' + (28 + i * 34)}
                  />
                ))}
                <circle cx="155" cy="166" r="54" fill="#b18ed0" />
                <circle cx="138" cy="168" r="20" fill="#e6c5ea" />
                <path d="M209 166H535M535 166l80-45m-80 45 76 4m-76-4 77 54" />
                {range(5).map((i) => (
                  <rect key={i} x={224 + i * 60} y="149" width="44" height="34" rx="12" fill="#c3a4db" />
                ))}
              </g>
              <Arrow x={201} y={103} toX={518} toY={103} color="#ad5e2c" />
              <text x="360" y="83" fontSize="20" textAnchor="middle">
                訊息傳遞方向
              </text>
              {['細胞體', '軸突', '末端'].map((v, i) => (
                <text key={v} textAnchor="middle" fontSize="20" x={[163, 368, 569][i]} y={288}>
                  {v}
                </text>
              ))}
            </>
          ) : (
            <>
              {[
                [0, 1],
                [1, 2],
                [1, 3],
                [2, 3],
                [2, 4],
                [4, 5],
                [3, 6],
                [3, 7],
              ].map(([a, b]) => (
                <line
                  key={a + '-' + b}
                  x1={xy[a][0]}
                  y1={xy[a][1]}
                  x2={xy[b][0]}
                  y2={xy[b][1]}
                  stroke="#bcc7d4"
                  strokeWidth="8"
                  strokeDasharray="9 8"
                />
              ))}
              <polyline
                points={s.path.map((n) => xy[n].join(',')).join(' ')}
                stroke="#2f966c"
                strokeWidth="9"
                fill="none"
              />
              {stops.map((v, i) => (
                <Chip
                  key={v}
                  x={xy[i][0]}
                  y={xy[i][1]}
                  label={v}
                  active={s.path.includes(i)}
                  w={150}
                  h={59}
                  action={() => go(i)}
                />
              ))}
            </>
          )}
        </Scene>
      </Board>
      <Panel>
        <Choices
          items={['縮手反射', '看到球伸手'].map((n, i) => n + (s.done.includes(i) ? ' ✓' : ''))}
          value={s.k}
          onChange={(k) => set({ ...s, k, path: [], zoom: false })}
        />
        <Notebook title="已接通">{s.path.map((i) => stops[i]).join(' → ') || '從受器開始'}</Notebook>
        <Row>
          <Btn onClick={() => set({ ...s, path: s.path.slice(0, -1) })}>
            <Undo2 size={17} />
            退一站
          </Btn>
          <Btn
            active={s.zoom}
            onClick={() => {
              set({ ...s, zoom: !s.zoom, close: true })
              if (s.done.length === 2) win('反射和主動兩條路線都拍好了，還看見訊息沿著軸突移動。')
            }}
          >
            {s.zoom ? '回路線圖' : '放大神經元'}
          </Btn>
        </Row>
      </Panel>
    </Quest>
  )
}
const areas = ['左側', '中間', '右側']
function Signal() {
  const { seed, win, say } = useGame(),
    [s, set] = usePlay({
      spot: (seed - 1) % 3,
      contrast: 45,
      duration: 5,
      t: 0,
      map: [] as { p: number[]; found: number }[],
      answer: false,
    })
  const active = s.t > 0,
    options = [s.spot, s.contrast, s.duration]
  useTick(active, 100, () => {
    if (s.t >= s.duration + 10) set({ ...s, t: 0, answer: true })
    else set({ ...s, t: s.t + 1 })
  })
  function store(found: number) {
    const base = s.map.at(-1)?.p
    const same = base && base.filter((n, i) => n !== options[i]).length
    if (base && same !== 1) return say('上一筆和這一筆只要改一個條件，讓兩次可以比較。', 'miss')
    const map = [...s.map, { p: options, found }]
    set({ ...s, map, answer: false })
    if (map.length >= 3) win('留下三次觀察。沒看見也是一筆紀錄，這張圖只代表你的這幾次觀察。')
    else say('記下來了。只改一個條件再看。', 'ok')
  }
  return (
    <Quest
      title="看著中央十字，出現一次小光點後留下偵測地圖。每次只動一項，試三次。"
      theme="night"
      foot="單次、低對比目標，沒有連續閃爍或音訊要求。結果也受螢幕、環境和視線影響，不能當成視力檢查。"
    >
      <Board>
        <Scene label="深藍觀察窗和中央十字" color="#284757" h={310}>
          <path d="M316 149h28M330 135v28" stroke="white" strokeWidth="4" strokeLinecap="round" />
          {s.t >= 10 && (
            <circle
              cx={[100, 330, 560][s.spot]}
              cy="97"
              r="15"
              fill="#fff8ac"
              fillOpacity={s.contrast / 100}
            />
          )}
          <text x="330" y="254" textAnchor="middle" fill="#e3f2e8" fontSize="20">
            {s.answer ? '這一次，哪裡有光點？' : active ? '目光停在十字' : '準備觀察'}
          </text>
        </Scene>
        <div className="caption">
          {s.map.slice(-3).map((v, i) => (
            <div key={i}>
              {areas[v.p[0]]} · 對比 {v.p[1]}% · {v.p[2] * 100} ms →{' '}
              {v.found === 3 ? '未看到' : areas[v.found]}
            </div>
          ))}
        </div>
      </Board>
      <Panel>
        <Choices
          value={s.spot}
          disabled={active || s.answer ? range(3) : []}
          items={areas}
          onChange={(spot) => set({ ...s, spot })}
        />
        <Slide
          name="對比"
          value={s.contrast}
          min={5}
          max={85}
          step={5}
          disabled={active || s.answer}
          unit="%"
          onChange={(contrast) => set({ ...s, contrast })}
        />
        <Slide
          name="停留時間"
          min={3}
          max={15}
          value={s.duration}
          disabled={active || s.answer}
          display={s.duration * 100 + ' ms'}
          onChange={(duration) => set({ ...s, duration })}
        />
        {s.answer ? (
          <Choices items={['看到左側', '看到中間', '看到右側', '沒看到']} onChange={store} />
        ) : (
          <Btn
            kind="main"
            disabled={active}
            onClick={() => {
              const base = s.map.at(-1)?.p
              if (base && base.filter((n, i) => n !== options[i]).length !== 1)
                return say('只動一項，和上次的紀錄比一比。')
              set({ ...s, t: 1 })
            }}
          >
            <Eye size={18} />
            開始觀察
          </Btn>
        )}
      </Panel>
    </Quest>
  )
}
export default function A13() {
  const { a } = useGame()
  return a === 'a' ? <Ruler /> : a === 'b' ? <Nerve /> : <Signal />
}
