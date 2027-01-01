import { Wind } from 'lucide-react'
import {
  Quest,
  Board,
  Panel,
  Scene,
  Btn,
  Choices,
  Slide,
  Meter,
  Trail,
  useGame,
  usePlay,
  useTick,
  Chip,
  Arrow,
  Notebook,
  Pulse,
} from './core'
import { Seedling } from './wildlife'
import { range, round, unique } from '../lib/math'

import { profile, usePlayer } from '../lib/storage'
function Tree({
  n,
  x = 200,
  route = 0,
  highlight = 0,
}: {
  n: number
  x?: number
  route?: number
  highlight?: number
}) {
  return (
    <g transform={'translate(' + x + ' 0)'}>
      <path d="M-31 339Q-12 260-23 108L15 88L32 343Z" stroke="#754535" strokeWidth="6" fill="#b97f4b" />
      <path
        d="M-12 312Q-43 354-122 364M-7 314Q38 374 100 369M-4 298V382M-16 239L-113 166M10 166L102 103"
        fill="none"
        stroke="#986335"
        strokeWidth="17"
        strokeLinecap="round"
      />
      {range(11).map((i) => (
        <circle
          key={i}
          cx={-111 + ((i * 71) % 232)}
          cy={((i * 31) % 130) + 58}
          r={41 + (i % 3) * 6}
          fill={['#70b456', '#92c960', '#59a455'][i % 3]}
          stroke="#52924d"
          strokeWidth="2"
        />
      ))}
      <Seedling x={-2} y={43} k={1.1} />
      <g fill="#ea8b3d" stroke="#9b5b30" strokeWidth="3">
        <circle cx="101" cy="113" r="25" />
        <path d="M100 93l2-20" />
      </g>
      <Seedling x={-115} y={163} k={1.4} />
      <path d="M-8 310V107M9 300V107" fill="none" stroke="#eeeac1" strokeWidth="12" opacity=".8" />
      {!route && (
        <>
          {n > 0 && <path d="M-119 365Q-46 353-8 312" stroke="#246891" strokeWidth="8" fill="none" />}
          {n > 1 && <path d="M-8 313V118" stroke="#246891" strokeWidth="8" fill="none" />}
          {n > 2 && <path d="M-8 234L-116 167M-8 171L100 108" stroke="#246891" strokeWidth="8" fill="none" />}
        </>
      )}
      {route > 0 && (
        <path
          d={
            highlight === 2
              ? 'M12 365V47'
              : highlight === 0
                ? 'M-116 164L10 234V170L101 115'
                : 'M-116 164L10 234V360'
          }
          stroke={route === 1 ? '#a16a26' : '#a12058'}
          strokeWidth="9"
          fill="none"
          strokeDasharray={route === 1 ? '6 11' : undefined}
        />
      )}
      {route === 2 && (
        <Arrow
          x={10}
          y={highlight === 1 ? 249 : 225}
          toX={10}
          toY={highlight === 1 ? 318 : 174}
          color="#a12058"
          width={6}
        />
      )}
    </g>
  )
}
function WaterLine() {
  const { win, say, seed } = useGame(),
    [s, set] = usePlay({ n: 0, section: (seed - 1) % 2, done: [] as number[], mark: -1 })
  const labels = ['根毛', '木質部', '葉脈與果實', '韌皮部']
  function point(k: number) {
    if (s.n === 3) {
      say('這條水線已接通，換一個橫切面吧。')
      return
    }
    if (k !== s.n) {
      set({ ...s, mark: k })
      say(k === 3 ? '這條路主要運送糖等有機養分。' : '水線還沒到這裡，看看藍線末端。', 'miss')
      return
    }
    if (s.n === 2) {
      const done = unique([...s.done, s.section])
      set({ ...s, done, n: 3, mark: k })
      if (done.length === 2) win('排列不同，根毛吸收的水與礦物質都沿木質部上行。')
      else say('這支水線接通了。換個莖橫切面再追一次。', 'ok')
    } else {
      set({ ...s, n: s.n + 1, mark: k })
      say(k === 0 ? '水和溶解的礦物質進入根。接到橫切面裡的管道。' : '看到藍色水線了！繼續追到樹梢。', 'ok')
    }
  }
  return (
    <Quest
      title="把水從地下送上樹梢。先點根部，再對照兩種莖的橫切面，接好各自的藍色水線。"
      foot="用兩種草本植物的莖橫切面示意維管束排列，旁邊的植株只是路線圖。有些植物的維管束構造更複雜。"
    >
      <Board>
        <Scene role="group" label="水線縱剖示意與維管束橫切圖" h={398} color="#ddf1d6">
          <rect y="322" width="369" height="76" fill="#d6ae7d" />
          <Tree x={183} n={s.n} />
          <Chip x={92} y={340} w={102} active={s.n > 0} action={() => point(0)} label={labels[0]} />
          <Chip x={220} y={68} w={171} active={s.n > 2} action={() => point(2)} label={labels[2]} />
          <rect x="377" y="14" width="268" height="370" rx="21" fill="#fff9df" />
          <text fontSize="20" x="510" y="52" textAnchor="middle">
            {s.section ? '散生排列' : '環狀排列'}
          </text>
          <g transform="translate(510 188)">
            <circle r="116" fill="#cbea9b" stroke="#58934a" strokeWidth="5" />
            {range(12).map((i) => {
              const rad = s.section ? 30 + ((i * 53) % 65) : 83
              return (
                <g
                  key={i}
                  transform={'rotate(' + i * (s.section ? 137.5 : 30) + ') translate(0 ' + -rad + ')'}
                >
                  <ellipse ry="20" rx="13" fill="#f7f6d8" stroke="#7ca862" strokeWidth="2" />
                  <circle cy="7" r="8" fill={s.n > 1 ? '#2375a4' : '#83bec8'} />
                  <circle cy="-9" r="6" fill="#c36782" />
                </g>
              )
            })}
          </g>
          <Chip
            x={447}
            y={342}
            w={122}
            label="木質部"
            color="#267290"
            bg="#ddf3fa"
            active={s.mark === 1}
            action={() => point(1)}
          />
          <Chip
            x={577}
            y={342}
            w={122}
            label="韌皮部"
            color="#9b3b59"
            bg="#ffe1eb"
            active={s.mark === 3}
            action={() => point(3)}
          />
        </Scene>
      </Board>
      <Panel>
        <Choices
          items={['環狀', '散生'].map((n, i) => n + (s.done.includes(i) ? ' ✓' : ''))}
          value={s.section}
          onChange={(section) => set({ ...s, n: 0, section, mark: -1 })}
        />
        <Notebook title={'接通 ' + s.done.length + ' / 2 種'}>
          {['起點在土中。', '選一條能沿莖送水的管道。', '送到葉和果實。', '水線已到站。'][s.n]}
        </Notebook>
        <Btn onClick={() => set({ ...s, n: 0, mark: -1 })}>重新染色</Btn>
      </Panel>
    </Quest>
  )
}
const depot = ['成熟葉', '果實', '儲藏根', '新芽']
function Sugar() {
  const { seed, say, win } = useGame(),
    player = usePlayer(),
    carry = profile(player).found.includes('A08a')
  const [s, set] = usePlay({
    season: (seed - 1) % 2,
    done: [] as number[],
    from: -1,
    to: -1,
    pipe: -1,
    travel: false,
  })
  const from = s.season === 2 ? 2 : 0,
    to = [1, 2, 3][s.season]
  function choose(i: number) {
    if (s.from < 0 || s.to >= 0) set({ ...s, from: i, to: -1, travel: false })
    else set({ ...s, to: i, travel: false })
  }
  function ship() {
    if (s.from !== from || s.to !== to) return say('糖從有供應的器官出發，送往正在生長或儲藏的地方。', 'miss')
    if (s.pipe !== 1) return say('路線選對了，管道還差一點。', 'miss')
    const done = unique([...s.done, s.season])
    set({ ...s, done, travel: true })
    if (done.length === 3) win('果實、儲藏根和新芽都收到了。沿韌皮部運糖可以向上也可以向下。')
    else say('收貨成功，試試換季。', 'ok')
  }
  return (
    <Quest
      title="先點供貨處，再點收貨處。選對管道，替三個不同時節送糖。"
      foot="以韌皮部中的糖由來源輸送到需求處為例。不同路線可以朝不同方向移動。"
    >
      <Board>
        <Scene role="group" label="葉、果實、根與新芽間的運輸圖" color="#dcf4d9" h={398}>
          <rect width="660" height="80" y="318" fill="#debc8a" />
          <Tree x={316} n={0} highlight={s.season} route={s.travel ? 2 : 0} />
          {[
            [113, 181],
            [527, 120],
            [148, 352],
            [495, 41],
          ].map(([x, y], i) => (
            <Chip
              key={i}
              x={x}
              y={y}
              w={173}
              label={(i === s.from ? '起 · ' : i === s.to ? '終 · ' : '') + depot[i]}
              aria={depot[i]}
              action={() => choose(i)}
              active={s.from === i || s.to === i}
            />
          ))}
          {s.travel && (
            <Pulse x={[428, 324, 316][s.season]} y={[115, 359, 47][s.season]} r={12} color="#a12058" />
          )}
        </Scene>
      </Board>
      <Panel>
        <Choices
          items={['結果期', '儲藏期', '萌芽期'].map((v, i) => v + (s.done.includes(i) ? ' ✓' : ''))}
          value={s.season}
          onChange={(season) => set({ ...s, season, from: -1, to: -1, travel: false })}
        />
        <Notebook title={carry ? '太陽能工廠的糖已貼上標記' : '甜味訂單'}>
          {
            ['成熟葉有餘糧，果實正長大。', '成熟葉製造的糖要存到地下。', '春天來了，儲藏的養分供應嫩芽。'][
              s.season
            ]
          }
        </Notebook>
        <div>
          {depot[s.from] || '供貨處'} → {depot[s.to] || '收貨處'}
        </div>
        <Choices
          items={['木質部', '韌皮部']}
          value={s.pipe}
          onChange={(pipe) => set({ ...s, pipe, travel: false })}
        />
        <Btn kind="main" onClick={ship} disabled={s.to < 0 || s.from < 0 || s.pipe < 0}>
          發車
        </Btn>
      </Panel>
    </Quest>
  )
}
function WindTunnel() {
  const { say, win } = useGame(),
    [s, set] = usePlay({ wind: 1, wet: 1, day: 0, seen: [] as number[], auto: false })
  const loss = (f: number, w: number, n: number) => round(n * (1.2 + 0.45 * f) * (1.3 - 0.31 * w), 1)
  const ticks = range(s.day + 1),
    cases = [
      [1, 1],
      [s.wind, s.wet],
    ]
  const out = cases.map(([f, w]) => ticks.map((n) => loss(f, w, n)))
  const fill = cases.map(([f, w]) =>
    ticks.map((n) => round(Math.min(9, loss(f, w, Math.max(0, n - 1)) * 0.8), 1)),
  )
  function next() {
    const day = s.day + 1,
      kind = s.wind === 1 ? 1 : 0
    const evaporated = loss(s.wind, s.wet, day),
      drawn = round(Math.min(9, loss(s.wind, s.wet, day - 1) * 0.8), 1)
    if (evaporated - drawn > 4) {
      set({ ...s, day, auto: false })
      say('水分緩衝用完了。看看兩條線為什麼越離越遠，換一種設定。', 'miss')
      return
    }
    const seen = day === 6 ? unique([...s.seen, kind]) : s.seen
    set({ ...s, day, seen, auto: day < 6 })
    if (day === 6) {
      if (seen.length === 2) win('風和濕度都試過了。補水的曲線落後，吸水量和蒸散量可以不同。')
      else say('第一組曲線收好。把設定調回中間，再單獨改另一項。', 'ok')
    }
  }
  useTick(s.auto, 350, next)
  function run() {
    if (Number(s.wind !== 1) + Number(s.wet !== 1) !== 1)
      return say('這回要固定一個條件，讓它和甲枝的 1 格相同。', 'miss')
    set({ ...s, day: 0, auto: true })
  }
  return (
    <Quest
      title="甲枝固定，兩枝葉面積相同。乙枝分兩次各改風量和濕度，讓失水與補水的差距不超過 4 格。"
      theme="ocean"
      foot="假設光照和溫度相同，氣孔開度固定。圖為相對量。植物可暫時動用體內水分，蒸散不必總等於根部吸水。"
    >
      <Board>
        <Scene h={187} label="甲乙兩枝葉片、吹風與補水" color="#d8f0ea">
          {out.map((v, i) => (
            <g key={i} transform={'translate(' + (165 + i * 330) + ' 92)'}>
              <rect x="-150" y="-81" rx="14" width="300" height="162" fill="#fffdf3" />
              <path d="M0-31V46" stroke="#528837" strokeWidth="9" />
              <Seedling x={0} y={-23} k={1.6} angle={(v[s.day] - fill[i][s.day]) * 4} />
              <rect x="-62" y="21" width="124" height="39" fill="#addef5" stroke="#548ea4" strokeWidth="3" />
              <text x="-120" y="-47" fontSize="20">
                {i ? '乙' : '甲'}
              </text>
              {range(cases[i][0] + 1).map((k) => (
                <Arrow
                  x={-134}
                  y={-18 + k * 20}
                  key={k}
                  toX={-64}
                  toY={-18 + k * 20}
                  color="#479896"
                  width={2}
                />
              ))}
              {range(cases[i][1] + 1).map((k) => (
                <circle key={k} cx={96 + (k % 2) * 18} cy={k * 24 - 36} r="6" fill="#438aba" />
              ))}
            </g>
          ))}
        </Scene>
        <Trail
          lines={[
            { label: '甲失水', values: out[0] },
            { label: '乙失水', values: out[1] },
            { label: '乙補水', values: fill[1] },
          ]}
          xLabel="時間"
          max={18}
          xMax={6}
          h={174}
        />
      </Board>
      <Panel>
        <div>甲枝 · 風 1 格，濕度 1 格</div>
        <Meter
          name="乙剩餘緩衝"
          max={4}
          value={Math.max(0, 4 - out[1][s.day] + fill[1][s.day])}
          color="#267294"
        />
        <Slide
          name="乙枝風量"
          max={2}
          value={s.wind}
          disabled={s.auto}
          onChange={(wind) => set({ ...s, wind, day: 0 })}
        />
        <Slide
          name="乙枝濕度"
          max={2}
          value={s.wet}
          disabled={s.auto}
          onChange={(wet) => set({ ...s, wet, day: 0 })}
        />
        <Btn kind="main" onClick={run} disabled={s.auto}>
          <Wind size={17} />
          開始比較
        </Btn>
        <div>
          風量 {s.seen.includes(0) ? '✓' : '○'}　濕度 {s.seen.includes(1) ? '✓' : '○'}
        </div>
      </Panel>
    </Quest>
  )
}
export default function A10() {
  const { a } = useGame()
  return a === 'a' ? <WaterLine /> : a === 'b' ? <Sugar /> : <WindTunnel />
}
