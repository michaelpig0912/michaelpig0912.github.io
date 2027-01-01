import { Camera, FastForward, Pause, Play, Rewind, Check, Undo2 } from 'lucide-react'
import {
  Quest,
  Board,
  Scene,
  Panel,
  Row,
  Choices,
  Btn,
  Slide,
  Trail,
  Stat,
  useGame,
  usePlay,
  useTick,
} from './core'
import { FishArt, Daphnia, Lotus } from './wildlife'
import { range, round } from '../lib/math'
import { chime } from '../lib/sound'
import {
  startPond,
  dayAfter,
  runDays,
  names,
  colors,
  lost,
  stop,
  used,
  forecasts,
  weather,
  possible,
  compare,
  type Day,
  type Adjust,
} from '../model/pond'
function Lake({
  day = 0,
  rain = false,
  h = 190,
  children,
}: {
  day?: number
  rain?: boolean
  h?: number
  children?: React.ReactNode
}) {
  return (
    <Scene h={h} label="池塘剖面與動態族群示意">
      <defs>
        <linearGradient id="water" x2="0" y2="1">
          <stop offset="0%" stopColor={rain ? '#a3cfd1' : '#caf8df'} />
          <stop offset="100%" stopColor={rain ? '#247491' : '#36a4ab'} />
        </linearGradient>
      </defs>
      <rect width="660" height={h} fill="url(#water)" />
      {range(8).map((i) => (
        <path
          key={i}
          d={'M' + (i * 100 - 35) + ' 1h55l-112 ' + h + 'h-26Z'}
          fill="#f7f9c0"
          opacity={rain ? 0 : 0.21}
        />
      ))}
      {range(24).map((i) => (
        <circle
          key={i}
          cx={(147 * i + day) % 650}
          cy={h - ((i * 33 + day * 5) % (h - 5))}
          r={2 + (i % 6)}
          stroke="#fff"
          fill="none"
          opacity=".65"
        />
      ))}
      <path d={'M0 ' + (h - 18) + 'q100 16 220 8t220 1t220-14v30H0Z'} fill="#448569" />
      {range(26).map((i) => (
        <path
          key={i}
          d={'M' + i * 27 + ' ' + h + 'q-18 -20 4 ' + (-25 - (i % 4) * 8) + 'q15 30 -4 ' + (25 + (i % 4) * 8)}
          fill={['#3e965f', '#227d5e', '#6eae4d'][i % 3]}
          opacity=".76"
        />
      ))}
      {range(11).map((i) => (
        <path key={i} d={'M' + i * 63 + ' 3q14 8 30 2t35-1'} stroke="#ecfffc" strokeWidth="3" fill="none" />
      ))}
      <Lotus x={62} y={23} k={0.9} />
      <Lotus x={579} y={29} />
      {children}
    </Scene>
  )
}
function Algae({ x, y, k = 1 }: { x: number; y: number; k?: number }) {
  return (
    <g
      transform={'translate(' + x + ' ' + y + ') scale(' + k + ')'}
      fill="#9bdb42"
      stroke="#346929"
      strokeWidth="1.4"
    >
      {[0, 52, 111].map((a, i) => (
        <ellipse key={a} transform={'rotate(' + a + ')'} cx={i % 2 ? -6 : 6} cy={i ? 3 : -4} rx="7" ry="4" />
      ))}
    </g>
  )
}
function Hunt() {
  const { win, say, mode, seed, discover } = useGame()
  const [s, set] = usePlay({
    t: 0,
    slot: (seed - 1) % 2,
    shots: [false, false],
    auto: true,
    slow: false,
    trail: [] as number[],
  })
  const step = () => set((q) => ({ ...q, t: (q.t + 1) % 60 }))
  useTick(s.auto, s.slow ? 190 : 92, step)
  const dinner = s.slot === 0,
    dx = Math.abs(s.t - (24 + (seed % 11))) * 10,
    close = dx < 47
  function shot() {
    chime('shot')
    if (!close) {
      say('還差一點！等食物進入取景框。可以用慢動作或逐格拍。', 'miss')
      return
    }
    if (!s.shots[0] && dinner) discover('feeding')
    const shots = s.shots.slice()
    shots[s.slot] = true
    set({ ...s, auto: false, shots })
    say(
      shots.every(Boolean) ? '兩張都到手了！照能量流動方向接起三張照片。' : '拍到了！換個鏡頭看另一頓午餐。',
      'ok',
    )
  }
  const items = ['小魚', '綠藻', '水蚤']
  return (
    <Quest
      title="拍下兩次開飯的瞬間，把三種生物照能量傳遞的方向接起來。"
      theme="ocean"
      foot="水蚤和食物放大示意。食物的部分能量會傳給吃牠的生物。"
    >
      <Board>
        <Lake h={300} day={s.t}>
          <g opacity=".65">
            {range(12).map((i) => (
              <Algae key={i} x={30 + i * 61} y={i % 2 ? 42 : 238} k={0.6} />
            ))}
          </g>
          <g transform={'translate(0 ' + Math.sin(s.t * 0.11) * 15 + ')'}>
            {dinner ? (
              <>
                <Daphnia x={388} y={154} k={2.05} />
                <Algae x={316 - dx} y={161} k={1.6} />
              </>
            ) : (
              <>
                <FishArt x={417} y={145} k={4.5} />
                <Daphnia x={304 - dx} y={145} k={0.53} flip />
              </>
            )}
          </g>
          <path
            d="M241 117V85h36m45 0h36v32m0 54v32h-36m-45 0h-36v-32"
            fill="none"
            stroke={close ? '#fff164' : 'white'}
            strokeWidth="6"
            strokeLinecap="round"
          />
          <text x="300" y="236" fontSize="21" textAnchor="middle" fontWeight="700" fill="#133d45">
            {close ? '快拍！' : '等待食物…'}
          </text>
        </Lake>
      </Board>
      <Panel>
        <Choices
          value={s.slot}
          items={['水蚤鏡頭', '小魚鏡頭'].map((t, i) => t + (s.shots[i] ? ' ✓' : ''))}
          onChange={(n) => set({ ...s, slot: n, t: 0, auto: true })}
        />
        <Row>
          <Btn onClick={() => set({ ...s, auto: !s.auto })}>{s.auto ? '暫停' : '播放'}</Btn>
          <Btn onClick={() => set({ ...s, auto: false, t: (s.t + 1) % 60 })}>逐格</Btn>
          <Btn active={s.slow} onClick={() => set({ ...s, slow: !s.slow })}>
            慢動作
          </Btn>
          <Btn kind="main" onClick={shot}>
            <Camera size={18} />
            拍照
          </Btn>
        </Row>
        {(s.shots.every(Boolean) || mode === 'free') && (
          <>
            <Row>
              <strong>{s.trail.map((i) => items[i]).join(' → ') || '能量從哪裡來？'}</strong>
              <Btn onClick={() => set({ ...s, trail: [] })}>
                <Undo2 size={15} />
                重接
              </Btn>
            </Row>
            <Scene h={92} label="三張觀察照片，從食物連到攝食者" color="#d2eae2">
              {[0, 1, 2].map((i) => (
                <g key={i} transform={'translate(' + (103 + 220 * i) + ' 46)'}>
                  <rect
                    x="-96"
                    y="-39"
                    width="192"
                    height="78"
                    rx="10"
                    fill={s.trail.includes(i) ? '#fff5c6' : '#f4fff9'}
                  />
                  {i === 0 ? (
                    <FishArt x={-39} y={0} k={1.7} />
                  ) : i === 1 ? (
                    <Algae x={-39} y={0} k={2.1} />
                  ) : (
                    <Daphnia x={-39} k={0.73} />
                  )}
                  <text x="43" fontSize="24" textAnchor="middle" y="8">
                    {s.trail.includes(i) ? s.trail.indexOf(i) + 1 + ' · ' : ''}
                    {items[i]}
                  </text>
                </g>
              ))}
            </Scene>
            <Choices
              items={items}
              disabled={s.trail}
              onChange={(n) => {
                const trail = [...s.trail, n]
                set({ ...s, trail })
                if (trail.length === 3)
                  trail.join('') === '120'
                    ? win('午餐路線完成了！綠藻 → 水蚤 → 小魚。')
                    : say('箭頭從食物指向吃牠的生物，再比對一次照片。', 'miss')
              }}
            />
          </>
        )}
      </Panel>
    </Quest>
  )
}
const actionText = (a: Adjust) => (a > 0 ? '移入小魚' : a < 0 ? '移走小魚' : '觀察')
function Pond() {
  const { a, seed, mode, say, win, done } = useGame(),
    free = mode === 'free',
    branch = a === 'c',
    scene = (seed - 1) % 3
  const [s, set] = usePlay(() => {
    const days = branch ? runDays(scene) : startPond(scene)
    return { days, ghost: [] as Day[], auto: false, fast: false, at: 0 }
  })
  const { days, ghost, auto, at } = s,
    day = days.length - 1,
    v = days[day].v,
    dead = lost(days),
    ended = stop(days),
    spent = used(days)
  const comparison = compare(days, ghost)

  const action = (act: Adjust) => {
    if (!possible(days, act, free)) return
    const next = dayAfter(days, scene, act),
      fail = lost(next),
      finish = stop(next),
      n = day + 1,
      comp = compare(next, ghost)
    set({
      ...s,
      days: next,
      at: finish ? 0 : Math.max(0, n - 4),
      auto: auto && !finish && !act,
      fast: finish || act ? false : s.fast,
    })
    if (branch && comp.valid && !done)
      win('這條新路線只改了一次決定。先看小魚，再比一比水蚤和綠藻。', ['branch'])
    else if (finish) {
      if (fail >= 0) say(names[fail] + '先掉到存續線下！可以倒帶，在更早的一天改變決定。', 'miss')
      else if (branch && !done) say('到了第 30 天。把時間往回拉，只改一個決定。')
      else if (!branch)
        win(
          '三群都留下來了！' +
            (used(next) === 0 ? '這回你讓池塘自己找到了平衡。' : '回到前幾天，也能試另一種管理方式。'),
          [...(used(next) === 0 ? ['calm'] : []), ...(comp.valid ? ['branch', 'B14c'] : [])],
        )
    } else if (act) say(actionText(act) + '後，小魚先變，接著留意水蚤。')
  }
  useTick(auto && !ended, s.fast ? 190 : 830, () => action(0))
  const dayInfo =
    scene === 0
      ? '小魚很多，水蚤大減。'
      : scene === 1
        ? '無風無雨，三群暫時平穩。'
        : '第 8～11 天陰雨，綠藻減產。'
  const toLine = (h: Day[], ghost = false) =>
    names.map((label, i) => ({ label, values: h.map((o) => o.v[i]), color: colors[i], ghost }))
  const exact = day > 0 && v.every((n) => n >= 7)
  return (
    <Quest
      title={
        branch
          ? '把時間往回拉，從同一天改一個決定，觀察三天以上。'
          : free
            ? '自由經營你的池塘，調整次數無上限。'
            : '讓三群生物一起活到第 30 天。每次移魚會過一天，只有兩次機會！'
      }
      theme="ocean"
      foot="玩具模型，數字是各族群的相對指數，低於 7 就判定該群無法存續。食物多寡對繁殖的影響會延後出現。水中圖像數量與尺寸為示意。"
    >
      <Board>
        <Lake rain={weather(scene, day)} day={day} h={180}>
          {range(Math.ceil(v[0] / 4)).map((i) => (
            <Algae key={i} x={((37 + i * 81 + day * 2) % 630) + 15} y={115 + ((i * 33) % 40)} k={0.68} />
          ))}
          {range(Math.ceil(v[1] / 6)).map((i) => (
            <Daphnia
              key={i}
              x={30 + ((i * 107 + 63 - day * 9 + 660) % 600)}
              y={72 + ((i * 41) % 57)}
              k={0.38}
              flip={i % 2 === 1}
            />
          ))}
          {range(Math.ceil(v[2] / 9)).map((i) => (
            <FishArt
              key={i}
              x={42 + ((i * 158 + 173 - day * 14 + 1200) % 560)}
              y={27 + ((i * 33) % 63)}
              k={1.04}
              flip={i % 3 === 0}
            />
          ))}
        </Lake>
        <Trail
          lines={[...toLine(days), ...toLine(ghost, true)]}
          max={Math.max(120, Math.ceil(Math.max(...[...days, ...ghost].flatMap((d) => d.v)) / 10) * 10)}
          xMax={30}
          xLabel="模擬日"
          cursor={at}
          h={169}
        />
      </Board>
      <Panel>
        <Row>
          <Stat name={forecasts[scene]} value={'第 ' + day + ' / 30 天'} />
          <Stat name="還能移魚" value={free ? '無上限' : 2 - spent + ' 次'} />
        </Row>
        <div className="brief">
          {ended
            ? dead >= 0
              ? names[dead] + '只剩 ' + round(v[dead], 1) + '，跌破存續線。'
              : '三群都活到月底！'
            : dayInfo}{' '}
          {exact && !ended && v.some((n) => n < 14) && '留意 ' + names[v.findIndex((n) => n < 14)] + '！'}
        </div>
        <Row>
          {([-1, 1] as Adjust[]).map((n) => (
            <Btn key={n} disabled={!possible(days, n, free)} onClick={() => action(n)}>
              {n > 0 ? '＋' : '－'}小魚 25
            </Btn>
          ))}
        </Row>
        <Row>
          <Btn
            disabled={ended}
            onClick={() => {
              set({ ...s, auto: false })
              action(0)
              set((p) => ({ ...p, auto: false }))
            }}
          >
            過一天
          </Btn>
          <Btn kind="main" disabled={ended} onClick={() => set({ ...s, auto: !auto })}>
            {auto ? <Pause size={17} /> : <Play size={17} />}
            {auto ? '暫停' : '播放'}
          </Btn>
          <Btn
            disabled={ended}
            active={auto && s.fast}
            onClick={() => set({ ...s, fast: auto ? !s.fast : true, auto: true })}
          >
            <FastForward size={18} />
            {auto && s.fast ? '原速' : '快轉'}
          </Btn>
        </Row>
        {day > 0 && (
          <div className="inset">
            <Slide
              name="倒帶到"
              value={at}
              max={day - 1}
              unit=" 天"
              disabled={day < 2}
              onChange={(at) => set({ ...s, at, auto: false })}
            />
            <Row>
              <Btn
                onClick={() => {
                  set({
                    ...s,
                    ghost: days,
                    days: days.slice(0, at + 1),
                    auto: false,
                    fast: false,
                    at: Math.max(0, at - 1),
                  })
                  say('原路線留在虛線。這一天原本選了「' + actionText(days[at + 1].change) + '」。')
                }}
              >
                <Rewind size={17} />
                從這天重走
              </Btn>
              {at > 0 && (
                <Btn
                  onClick={() => {
                    set({ ...s, days: days.slice(0, 1), ghost: days, auto: false, fast: false, at: 0 })
                    say('保留原路線，重新決定第一天。')
                  }}
                >
                  回開局
                </Btn>
              )}
              <small>退回 {spent - used(days.slice(0, at + 1))} 次</small>
            </Row>
          </div>
        )}
        {ghost.length > 0 && (
          <div className="brief">
            虛線是上一局。
            {ghost[day + 1]
              ? '當時接著選「' + actionText(ghost[day + 1].change) + '」。'
              : '當時記錄到第 ' + (ghost.length - 1) + ' 天。'}
            {comparison.diffs.length === 0
              ? '還沒有分歧。'
              : comparison.diffs.length === 1
                ? '第 ' + comparison.diffs[0] + ' 天開始不同。'
                : '改了多次，倒帶再試試。'}
          </div>
        )}
      </Panel>
    </Quest>
  )
}
const pairs = [
  ['寄居蟹甲', '寄居蟹乙', '貝殼不足', -1, -1, '兩邊都在搶同一批空殼。'],
  ['傳粉昆蟲', '開花植物', '花期重疊', 1, 1, '昆蟲取得食物，植物有更多授粉機會。'],
  ['蜱', '哺乳動物', '可接觸宿主', 1, -1, '蜱吸食血液，宿主受損。'],
  ['附生蕨類', '大樹', '樹幹有空位', 1, 0, '蕨類較易取得光，沒有觀察到大樹變化。'],
  ['石縫裡的蝦', '小魚', '新棲地', 1, null, '缺少小魚的記錄，先保留空白。'],
] as const
function Neighbors() {
  const { seed, win, say } = useGame(),
    [s, set] = usePlay({
      i: (seed - 1) % 5,
      resource: false,
      mix: false,
      before: false,
      after: false,
      notes: [-1, -1],
      done: [] as number[],
    })
  const pair = pairs[s.i],
    effects = s.resource && s.i !== 4 ? [0, 0] : [pair[3], pair[4]]
  const vary = ['補足空殼', '花期錯開', '隔開宿主', '不附著樹幹', '保留原樣']
  const labels = ['受損', '沒看出影響', '受益', '資料不足']
  const snapshot = () => {
    set({ ...s, [s.mix ? 'after' : 'before']: true })
    chime('shot')
  }
  function check() {
    if (!s.notes.every((n, i) => n === (effects[i] === null ? 3 : effects[i]! + 1)))
      return say('同一種生物要跟自己分開時的記錄比一比。', 'miss')
    if (s.resource) {
      say('條件改了，雙方數字都沒有明顯變化。恢復原來的條件，再找一次交互作用。')
      return
    }
    const done = [...new Set([...s.done, s.i])]
    set({ ...s, done })
    if (done.length >= 2) win('完成兩組觀察！' + pair[5])
    else say(pair[5] + ' 換一組繼續。', 'ok')
  }
  return (
    <Quest title="幫兩組新鄰居拍下分開與相遇時的紀錄，比較各自的變化。">
      <Board>
        <Scene h={298} color="#ecf6e9" label="兩組生物生活狀況比較圖">
          {[0, 1].map((i) => (
            <g key={i} transform={'translate(' + (i * 325 + 18) + ' 14)'}>
              <rect width="300" height="270" rx="18" fill="#fffdf3" />
              <text x="150" y="36" textAnchor="middle" fontSize="22" fontWeight="700">
                {pair[i]}
              </text>
              {[0, 1].map((n) => {
                const show = n ? s.mix || s.after : !s.mix || s.before,
                  miss = n && effects[i] === null,
                  count = 50 + (n ? (effects[i] || 0) * 26 : 0)
                return (
                  <g
                    key={n}
                    transform={'translate(' + (85 + n * 130) + ' 220)'}
                    opacity={s.mix === !!n ? 1 : 0.6}
                  >
                    <rect y="-130" x="-36" height="130" width="72" rx="10" fill="#ebf0eb" />
                    {show && !miss && (
                      <rect
                        y={-count * 1.5}
                        height={count * 1.5}
                        x="-36"
                        width="72"
                        rx="9"
                        fill={i ? '#e58f48' : '#4ca488'}
                      />
                    )}
                    <text textAnchor="middle" y={show && !miss ? -count * 1.5 - 8 : -46} fontSize="23">
                      {!show ? '？' : miss ? '缺測' : count}
                    </text>
                    <text y="31" textAnchor="middle" fontSize="18">
                      {n ? '相遇' : '分開'}
                    </text>
                  </g>
                )
              })}
            </g>
          ))}
        </Scene>
      </Board>
      <Panel>
        <Choices
          items={pairs.map((_p, i) => '組 ' + (i + 1) + (s.done.includes(i) ? ' ✓' : ''))}
          value={s.i}
          onChange={(i) =>
            set({ ...s, i, after: false, before: false, mix: false, resource: false, notes: [-1, -1] })
          }
        />
        <Row>
          <strong>{s.resource ? vary[s.i] : pair[2]}</strong>
          {s.i !== 4 && (
            <Btn onClick={() => set({ ...s, resource: !s.resource, after: false, notes: [-1, -1] })}>
              {s.resource ? pair[2] : vary[s.i]}
            </Btn>
          )}
          <Btn onClick={() => set({ ...s, mix: !s.mix })}>{s.mix ? '分開' : '讓牠們相遇'}</Btn>
          <Btn onClick={snapshot}>
            <Camera size={17} />
            {s.mix ? (s.after ? '已拍相遇' : '拍相遇') : s.before ? '已拍分開' : '拍分開'}
          </Btn>
        </Row>
        {s.before && s.after && (
          <>
            {[0, 1].map((i) => (
              <div key={i}>
                {pair[i]}
                <Choices
                  items={labels}
                  value={s.notes[i]}
                  onChange={(n) => set({ ...s, notes: s.notes.map((v, j) => (j === i ? n : v)) })}
                />
              </div>
            ))}
            <Btn kind="main" onClick={check}>
              <Check size={17} />
              收進觀察簿 {s.done.length}/2
            </Btn>
          </>
        )}
      </Panel>
    </Quest>
  )
}
export default function B14() {
  const { a } = useGame()
  return a === 'a' ? <Hunt /> : a === 'd' ? <Neighbors /> : <Pond />
}
