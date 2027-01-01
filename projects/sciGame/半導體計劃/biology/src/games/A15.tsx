import { Camera, Undo2, MoveUp, MoveUpLeft, MoveUpRight, StepForward, Play, Pause } from 'lucide-react'
import {
  Notebook,
  Quest,
  Panel,
  Board,
  Btn,
  Scene,
  Row,
  Choices,
  Stat,
  Slide,
  useGame,
  usePlay,
  useTick,
} from './core'
import { grow, status, root, mazes, type Way } from '../model/sprout'
import { Seedling } from './wildlife'
import { clamp, range } from '../lib/math'
import { chime } from '../lib/sound'
function Sunshine({ x, y = 33, k = 1 }: { x: number; y?: number; k?: number }) {
  return (
    <g
      transform={'translate(' + x + ' ' + y + ') scale(' + k + ')'}
      stroke="#ce7a00"
      strokeWidth="2"
      strokeLinecap="round"
    >
      {range(8).map((i) => (
        <path key={i} d="M18 0h5" transform={'rotate(' + i * 45 + ')'} />
      ))}
      <circle r="13" fill="#ffdc51" />
      <path d="M-4-2v2m8-2v2m-6 3q2 2 4 0" fill="none" />
    </g>
  )
}
function Escape() {
  const { mode, seed, say, win } = useGame(),
    free = mode === 'free',
    maze = (seed - 1) % 2
  const { first, second, top, side } = mazes[maze]
  const [s, set] = usePlay({ buds: [root], old: [root], aim: 0 as Way, test: 0, power: 70, auto: false })
  const { buds, aim } = s,
    d = buds.length - 1,
    last = buds[d],
    result = status(last.x, d, maze)
  const blocked = result !== 'growing',
    budget = 5 - last.changes
  const x = (n: number) => 220 + 47 * n,
    y = (n: number) => 398 - (328 / top) * n
  function step() {
    if (blocked) return
    const t = grow(last, aim),
      st = status(t.x, d + 1, maze)
    set({ ...s, buds: [...buds, t], auto: st === 'growing' && s.auto })
    if (st === 'win') win('穿過兩道遮板，剛好抵達天窗！', t.changes <= 4 ? ['corners'] : [])
    else if (st !== 'growing')
      say(
        (st === 'gate' ? '撞到遮板了。' : st === 'wall' ? '碰到玻璃了。' : '錯過天窗了。') +
          '退回幾天，換燈後要再等一天才看得出轉彎。',
        'miss',
      )
    else if (d + 1 === first || d + 1 === second) say('鑽過去啦！', 'ok')
    else if (d === 0) say('光已經照過來了。看看接下來新長的一段。')
  }
  useTick(s.auto && !blocked, 950, step)
  const choices = [
    <>
      <MoveUpLeft size={17} />
      左燈
    </>,
    <>
      <MoveUp size={17} />
      頂燈
    </>,
    <>
      <MoveUpRight size={17} />
      右燈
    </>,
  ]
  const p = buds.map((b, i) => x(b.x) + ',' + y(i)).join(' ')
  return (
    <Quest
      title={'移動燈，引導新芽穿過兩道缺口，抵達天窗。' + (free ? '' : '最多換五次方向。')}
      theme="leaf"
      foot="幼苗新長的部位會逐漸向光彎曲。遊戲把這個過程簡化成延遲一天，實際速度依環境與植物而異。"
    >
      <Board>
        <Scene h={440} label="兩道遮板的溫室迷宮與另一株比較幼苗">
          <defs>
            <linearGradient id="growth" x2="0" y2="1">
              <stop stopColor="#bfecf4" />
              <stop offset="1" stopColor="#f5f5c9" />
            </linearGradient>
          </defs>
          <rect width="660" height="440" fill="url(#growth)" />
          <rect
            x="39"
            y="59"
            width="362"
            height="353"
            fill="#faffef"
            rx="12"
            opacity=".63"
            stroke="#71ba9b"
            strokeWidth="4"
          />
          {range(7).map((i) => (
            <line
              key={i}
              x1={x(i - 3)}
              x2={x(i - 3)}
              y1="66"
              y2="404"
              stroke="#a1cdb0"
              strokeDasharray="3 5"
            />
          ))}
          {range(top + 1).map((i) => (
            <line key={i} x1="45" x2="395" y1={y(i)} y2={y(i)} stroke="#a1cdb0" strokeDasharray="4 5" />
          ))}
          <path
            d={'M' + x(aim * 3) + ' 41L' + (x(last.x) + 40) + ' ' + y(d) + 'h-80Z'}
            fill="#ffd755"
            opacity=".28"
          />
          <Sunshine x={x(aim * 3)} y={28} />
          <rect x="174" y="49" width="91" height="29" rx="15" fill="#ffe292" />
          <text x="220" y="70" textAnchor="middle" fontSize="18">
            天窗
          </text>
          <path d="M0 388q20-9 42 6h363q13-4 25-1v50H0Z" fill="#9d6738" />
          <path d="M0 388q20-9 42 6h363q13-4 25-1" fill="none" stroke="#7cb043" strokeWidth="8" />
          {[first, second].map((n, i) => {
            const hole = x((i === 0 ? 2 : -2) * side)
            return (
              <g key={i} fill="#668491" stroke="#455e64" strokeWidth="3">
                <rect x="39" y={y(n) - 7} height="14" width={hole - 68} rx="6" />
                <rect x={hole + 29} y={y(n) - 7} height="14" width={372 - hole} rx="6" />
                <path
                  d={'M48 ' + (y(n) - 3) + 'H' + (hole - 37) + ' M' + (hole + 37) + ' ' + (y(n) - 3) + 'H393'}
                  stroke="#b7d2dc"
                  strokeWidth="2"
                />
              </g>
            )
          })}
          <polyline
            points={s.old.map((b, i) => x(b.x) + ',' + y(i)).join(' ')}
            stroke="#b17762"
            strokeDasharray="6 5"
            strokeWidth="9"
            strokeOpacity=".54"
            fill="none"
          />
          <polyline points={p} stroke="#245d34" strokeWidth="14" strokeLinejoin="round" fill="none" />
          <polyline points={p} stroke="#8dc64c" strokeWidth="9" strokeLinejoin="round" fill="none" />
          {buds.map((b, i) => (
            <circle key={i} cx={x(b.x)} cy={y(i)} r="4.1" fill="#d0ee79" />
          ))}
          <Seedling x={x(last.x)} y={y(d) - 5} angle={last.lag * 15} k={0.77} />
          {blocked && result !== 'win' && (
            <circle
              cx={x(last.x)}
              cy={y(d)}
              r="24"
              fill="none"
              stroke="#d74635"
              strokeWidth="4"
              strokeDasharray="4 4"
            />
          )}
          <rect x="439" y="12" width="208" height="416" rx="19" fill="#fffef4" opacity=".94" />
          <text x="543" y="51" textAnchor="middle" fontSize="21" fontWeight="700">
            比較株
          </text>
          <Sunshine x={543 + s.test * 63} y={96} k={0.6 + s.power / 170} />
          <path d="M482 354h122l-18 51h-86Z" fill="#e79b66" stroke="#985938" strokeWidth="3" />
          <path
            d={
              'M543 354Q543 ' +
              (334 - d * 7) +
              ' ' +
              (543 + (s.test * 6 * Math.max(d - 1, 0) * s.power) / 100) +
              ' ' +
              (334 - d * 15)
            }
            strokeWidth="10"
            fill="none"
            stroke="#65a443"
          />
          <Seedling
            x={543 + (s.test * 6 * Math.max(d - 1, 0) * s.power) / 100}
            y={330 - d * 15}
            k={0.85}
            angle={(s.test * Math.min(d * 3, 29) * s.power) / 100}
          />
          <text x="543" y="387" textAnchor="middle" fill="#432d20" fontSize="19">
            {s.power}% 亮度
          </text>
        </Scene>
      </Board>
      <Panel>
        <Row>
          <Stat name={'溫室 ' + (maze + 1)} value={'第 ' + d + ' 天'} />
          <Stat name="可換方向" value={free ? '不限' : budget + ' 次'} />
        </Row>
        {blocked && result !== 'win' && (
          <Btn
            kind="amber"
            onClick={() => {
              const buds = s.buds.slice(0, -2)
              set({ ...s, old: s.buds, buds, aim: buds.at(-1)!.light, auto: false })
              say('虛線是上一次的路。')
            }}
          >
            回到轉彎前
          </Btn>
        )}
        <Choices
          name="迷宮燈光"
          value={aim + 1}
          items={choices}
          disabled={free || budget > 0 ? [] : [0, 1, 2].filter((i) => i !== last.light + 1)}
          onChange={(i) => {
            if (!blocked) set({ ...s, aim: (i - 1) as Way })
          }}
        />
        <Row>
          <Btn
            disabled={d === 0}
            onClick={() => {
              const b = buds.slice(0, -1)
              set({ ...s, buds: b, aim: b.at(-1)!.light, auto: false })
              say('')
            }}
          >
            <Undo2 size={16} />
            退一天
          </Btn>
          <Btn kind="main" disabled={blocked} onClick={step}>
            <StepForward size={17} />
            長一天
          </Btn>
          <Btn disabled={blocked} onClick={() => set({ ...s, auto: !s.auto })}>
            {s.auto ? <Pause size={18} /> : <Play size={18} />}
            {s.auto ? '暫停' : '連播'}
          </Btn>
        </Row>
        <details className="inset">
          <summary>比較另一株的光照</summary>
          <Choices
            name="比較株燈光"
            items={choices}
            value={s.test + 1}
            onChange={(i) => set({ ...s, test: i - 1 })}
          />
          <Slide
            name="比較株亮度"
            value={s.power}
            onChange={(n) => set({ ...s, power: n })}
            min={20}
            unit="%"
          />
          <small>比較株會依新條件從第一天重算。</small>
        </details>
      </Panel>
    </Quest>
  )
}
function Mimosa({
  x,
  y,
  closed = 0,
  k = 1,
  root = false,
  age = 0,
}: {
  x: number
  y: number
  closed: number
  k?: number
  root?: boolean
  age?: number
}) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + k + ')'}>
      {root ? (
        <>
          <ellipse rx="21" ry="14" fill="#ac7849" stroke="#5e3e28" strokeWidth="2" />
          <path
            d={'M10 8q' + (10 + age * 27) + ' 0 ' + (18 + 48 * age - 39 * closed) + ' ' + closed * 68}
            stroke="#996d4c"
            strokeWidth="8"
            fill="none"
            strokeLinecap="round"
          />
          <Seedling x={-14} y={-9} k={0.65} />
        </>
      ) : (
        <>
          <path d="M0-66V56" stroke="#46763b" strokeWidth="4" />
          {[-1, 1].map((f) =>
            range(6).map((i) => (
              <g
                key={i + ':' + f}
                transform={'translate(0 ' + (35 - i * 18) + ') rotate(' + (19 + 65 * closed) * -f + ')'}
              >
                <ellipse
                  cx={f * (28 - i * 1.8)}
                  cy="0"
                  rx={28 - i * 1.8}
                  ry="8.4"
                  fill={i % 2 ? '#82bc40' : '#539951'}
                  stroke="#326729"
                  strokeWidth="1.4"
                />
              </g>
            )),
          )}
        </>
      )}
    </g>
  )
}
const plantNames = ['含羞草遇碰觸', '豆科植物入夜', '橫放幼根']
const intervals = [0.5, 60, 3600, 21600],
  times = ['0.5 秒', '1 分鐘', '1 小時', '6 小時']
function CameraLab() {
  const { seed, say, win } = useGame(),
    [s, set] = usePlay({
      kind: (seed - 1) % 3,
      interval: 1,
      on: true,
      shots: 0,
      done: [] as number[],
      ref: false,
    })
  const speed = [1.5, 12000, 84000][s.kind]
  const close = (j: number) => (s.on ? clamp((j * intervals[s.interval]) / speed) : 0)
  const shoot = () => {
    const shots = s.shots + 1
    let done = s.done,
      ref = s.ref
    if (shots === 6) {
      if (
        (intervals[s.interval] * 5) / speed < 0.97 ||
        !range(5).some(
          (j) => (j * intervals[s.interval]) / speed > 0.05 && (j * intervals[s.interval]) / speed < 0.94,
        )
      )
        say(
          close(5) < 0.97 ? '六張用完，變化還不明顯。放慢一點拍。' : '兩張之間就變完了，縮短間隔再試。',
          'miss',
        )
      else if (s.on) {
        done = [...new Set([...done, s.kind])]
        say(
          done.length < 3 ? '中間過程也拍到了！換個主角試試。' : '按「無刺激」在相同間隔補拍一組對照。',
          'ok',
        )
      } else if (done.includes(s.kind)) {
        ref = true
        say('同一種植物、同一間隔，只有刺激不同。', 'ok')
      } else say('先拍同一株接受刺激的變化。')
      if (done.length === 3 && ref) win('三段不同速度的縮時，加上一組對照。收工！')
    }
    chime('shot')
    set({ ...s, shots, done, ref })
  }
  useTick(s.shots > 0 && s.shots < 6, 280, shoot)
  const busy = s.shots > 0 && s.shots < 6
  return (
    <Quest
      title="相機一次只存六張。替三株植物拍下完整的變化過程，再挑一株補拍無刺激對照。"
      foot="畫面是縮時示意。含羞草的快速運動和睡眠運動會受膨壓變化影響，根朝向重力的生長則要花更久。"
    >
      <Board>
        <Scene h={350} label="六格縮時底片" color="#294744">
          {range(6).map((i) => (
            <g
              key={i}
              transform={'translate(' + (113 + (i % 3) * 217) + ' ' + (87 + Math.floor(i / 3) * 171) + ')'}
            >
              <rect
                x="-101"
                y="-77"
                width="202"
                height="155"
                rx="12"
                fill={s.shots > i ? (s.kind === 1 && close(i) > 0.5 ? '#bcd3eb' : '#fff9d5') : '#42605a'}
              />
              {s.shots > i ? (
                <Mimosa
                  x={s.kind === 2 ? -20 : 0}
                  y={-4}
                  closed={close(i)}
                  age={clamp((i * intervals[s.interval]) / speed)}
                  k={0.82}
                  root={s.kind === 2}
                />
              ) : (
                <text textAnchor="middle" y="8" fill="#b8d4c9" fontSize="24">
                  {i + 1}
                </text>
              )}
              {s.shots > i && (
                <text y="64" textAnchor="middle" fontSize="18">
                  {i === 0
                    ? '開始'
                    : intervals[s.interval] < 60
                      ? i * 0.5 + ' 秒'
                      : intervals[s.interval] < 3600
                        ? i + ' 分'
                        : (i * intervals[s.interval]) / 3600 + ' 時'}
                </text>
              )}
            </g>
          ))}
        </Scene>
      </Board>
      <Panel>
        <Choices
          items={plantNames.map((v, i) => v + (s.done.includes(i) ? ' ✓' : ''))}
          disabled={busy ? [0, 1, 2] : []}
          value={s.kind}
          onChange={(kind) => set({ ...s, kind, shots: 0, on: true })}
        />
        <div className="brief">每隔多長時間拍一張？</div>
        <Choices
          items={times}
          value={s.interval}
          disabled={busy ? range(4) : []}
          onChange={(interval) => set({ ...s, interval, shots: 0 })}
        />
        <Choices
          items={['有刺激', '無刺激' + (s.ref ? ' ✓' : '')]}
          disabled={busy ? [0, 1] : []}
          value={s.on ? 0 : 1}
          onChange={(n) => set({ ...s, on: !n, shots: 0 })}
        />
        <Row>
          <Btn
            kind="main"
            disabled={busy}
            onClick={() => {
              chime('shot')
              set({ ...s, shots: 1 })
            }}
          >
            <Camera size={18} />
            拍一組
          </Btn>
          <strong>{s.shots} / 6 張</strong>
        </Row>
      </Panel>
    </Quest>
  )
}
function Shade() {
  const { seed, say, win } = useGame(),
    hot = (seed - 1) % 3
  const [s, set] = usePlay({
    cover: 0,
    water: 1,
    visits: [] as number[],
    sun: hot,
    old: -1,
    route: [] as number[],
    history: [] as number[][],
    auto: false,
  })
  const cool = (i: number) => 42 - (i !== s.sun ? 4 : 0) - (s.cover === i ? 6 : 0) - (s.water === i ? 3 : 0)
  const aim = range(3).sort((a, b) => cool(a) - cool(b))[0],
    pos = s.route.at(-1)
  const roundNo = s.visits.length
  function walk() {
    const trial =
      roundNo === 0
        ? [s.sun, (s.sun + 1) % 3, (s.sun + 2) % 3]
        : roundNo === 1
          ? [(s.sun + 2) % 3, s.visits[0]]
          : [aim]
    const i = trial[Math.min(s.route.length, trial.length - 1)],
      arrive = i === aim,
      route = [...s.route, i]
    if (!arrive) {
      set({ ...s, route })
      return
    }
    if (cool(i) > 30) {
      set({ ...s, route, auto: false, visits: [] })
      say('小獸還是太熱。把水和涼亭移到遠離熱源的同一區。', 'miss')
      return
    }
    if (roundNo === 2) {
      if (s.old >= 0 && s.old !== i) {
        set({ ...s, route, auto: false, visits: [...s.visits, i], history: [...s.history, route] })
        win('小獸看到涼亭標誌就走捷徑。躲熱只要一次，學會捷徑要多次觀察。')
        return
      }
      set({ ...s, old: i, sun: i, route: [], visits: [], auto: false, history: [...s.history, route] })
      say('熱源換位置了！搬好涼亭後，再看看小獸走幾步。')
      return
    }
    set({ ...s, visits: [...s.visits, i], route: [], auto: true, history: [...s.history, route] })
  }
  useTick(s.auto, 620, walk)
  const labels = ['草地', '石坡', '河畔']
  return (
    <Quest
      title="把涼亭和水放到合適的位置，讓小獸找到涼快的地方。熱源移動後再觀察三次。"
      foot="這是虛構小獸的模擬紀錄。涼亭符號和舒適地點一起重複出現，遊戲設定第三次就認得。"
    >
      <Board>
        <Scene color="#def2db" label="三個棲地，熱源、水與涼亭" h={301}>
          {labels.map((v, i) => (
            <g key={i} transform={'translate(' + (112 + 218 * i) + ' 0)'}>
              <rect
                x="-104"
                y="8"
                width="208"
                height="283"
                rx="21"
                fill={['#bcd98e', '#e3d1ae', '#9cdcd3'][i]}
              />
              <text fontSize="21" y="43" textAnchor="middle">
                {v}
              </text>
              {s.sun === i && <Sunshine x={0} y={80} />}
              {s.cover === i && (
                <g fill="#c76043" stroke="#95472c" strokeWidth="4">
                  <path d="M-72 154L0 108L72 154ZM-55 154v56m110 0v-56" />
                  <circle cy="138" r="9" fill="#ffe3a2" />
                </g>
              )}
              {s.water === i && (
                <ellipse cy="215" rx="72" ry="13" fill="#479ccd" stroke="#e6f8ff" strokeWidth="4" />
              )}
              {pos === i && (
                <g transform="translate(0 189)" stroke="#6e4527" strokeWidth="3" fill="#f1a959">
                  <path d="M-22 0Q-66-45-67-1Q-56 18-22 14" />
                  <circle cx="-16" cy="-15" r="11" />
                  <circle cx="16" cy="-15" r="11" />
                  <ellipse rx="29" ry="23" />
                  <path d="M-10-2v5m20-5v5M-3 6q3 5 6 0" fill="none" />
                </g>
              )}
              <text textAnchor="middle" fontSize="24" y="268">
                {cool(i)} °C
              </text>
            </g>
          ))}
        </Scene>
      </Board>
      <Panel>
        {(['cover', 'water'] as const).map((k, i) => (
          <div key={k}>
            {i ? '飲水池' : '小涼亭'}
            <Choices
              name={k === 'cover' ? '涼亭位置' : '水源位置'}
              items={labels}
              disabled={s.auto ? [0, 1, 2] : []}
              value={s[k]}
              onChange={(n) => set({ ...s, [k]: n, route: [], visits: [] })}
            />
          </div>
        ))}
        <div className="brief">
          {s.old === -1 ? '原熱源' : '新熱源'} · 造訪 {roundNo} / 3 次　
          {pos !== undefined ? '走了 ' + s.route.length + ' 步' : '準備出發'}
        </div>
        {s.history.length > 0 && (
          <Notebook title="前幾次出沒地點">
            {s.history.slice(-3).map((route, i) => (
              <div key={i}>
                第 {s.history.length - Math.min(3, s.history.length) + i + 1} 次　
                {route.map((k) => labels[k]).join(' → ')}
              </div>
            ))}
          </Notebook>
        )}
        <Btn
          kind="main"
          disabled={s.auto}
          onClick={() => set({ ...s, auto: true, visits: [], route: [], history: [] })}
        >
          <Play size={18} />
          追蹤三次
        </Btn>
      </Panel>
    </Quest>
  )
}
export default function A15() {
  const { a } = useGame()
  return a === 'a' ? <Escape /> : a === 'b' ? <CameraLab /> : <Shade />
}
