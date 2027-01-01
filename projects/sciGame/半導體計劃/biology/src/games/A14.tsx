import { Undo2, Send } from 'lucide-react'
import {
  Quest,
  Board,
  Panel,
  Scene,
  Btn,
  Choices,
  Row,
  Confirm,
  Trail,
  useGame,
  usePlay,
  useTick,
  Chip,
  Arrow,
  Notebook,
  Inventory,
  Pulse,
} from './core'
import { clamp, range, shuffle, unique, addOrRemove } from '../lib/math'

const names = ['耳朵受器', '中樞神經', '運動神經', '腿部肌肉', '腎上腺', '血液', '心臟']
const stops = [
  [83, 72],
  [298, 74],
  [304, 187],
  [156, 303],
  [524, 76],
  [519, 188],
  [516, 303],
]
const correct = [
  [0, 1, 2, 3],
  [1, 4, 5, 6],
]
function Mail() {
  const { seed, win, say } = useGame(),
    [s, set] = usePlay({
      which: (seed - 1) % 2,
      path: [] as number[],
      t: 0,
      auto: false,
      done: [] as number[],
    })
  const route = correct[s.which]
  function connect(n: number) {
    if (s.auto) return
    const path = addOrRemove(s.path, n)
    set({ ...s, t: 0, path })
  }
  const play = () => {
    if (s.path.length !== 4) return say('一條路線需要四個站，依序點上去。')
    set({ ...s, auto: true, t: 0 })
  }
  useTick(s.auto, s.which ? 620 : 320, () => {
    if (s.path[s.t] !== route[s.t]) {
      set({ ...s, auto: false, path: s.path.slice(0, s.t) })
      say('信件在這一站走丟了。留住接對的部分，換個方向。', 'miss')
      return
    }
    const t = s.t + 1,
      done = t === 4 ? unique([...s.done, s.which]) : s.done
    set({ ...s, t, done, auto: t < 4 })
    if (t === 4) {
      if (done.length === 2) win('腿動了，心臟也收到訊息！神經訊號和激素可以一起調節。')
      else say('第一封送到，另一路還沒接通。', 'ok')
    }
  })
  return (
    <Quest
      title="哨聲響起！依序點四個站，把立刻起跑和後續心臟調節的訊息都送到。"
      theme="night"
      foot="只追蹤這個情境中的兩條簡化路徑。神經訊號可促使腎上腺釋放激素。不同反應的速度和維持時間會有差異。"
    >
      <Board>
        <Scene h={368} label="神經與激素的送信路線" role="group" color="#e7eff4">
          <path
            d="M80 72H305V191L155 303M305 72H520V303"
            fill="none"
            stroke="#fff"
            strokeWidth="21"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polyline
            strokeDasharray="7 5"
            points={s.path.map((i) => stops[i].join(',')).join(' ')}
            fill="none"
            stroke="#8795a3"
            strokeWidth="6"
          />
          <polyline
            points={s.path
              .slice(0, s.t)
              .map((i) => stops[i].join(','))
              .join(' ')}
            fill="none"
            stroke={s.which ? '#c55160' : '#27795c'}
            strokeWidth="9"
          />
          {stops.map(([x, y], i) => (
            <g key={i}>
              <Chip
                label={names[i]}
                x={x}
                y={y}
                w={151}
                h={60}
                action={() => connect(i)}
                active={s.path.includes(i)}
              />
              {s.path.includes(i) && (
                <g transform={'translate(' + (x + 53) + ' ' + (y - 30) + ')'}>
                  <circle r="17" fill="#fff0a8" stroke="#bb7a2e" strokeWidth="2" />
                  <text y="6" textAnchor="middle" fontSize="19">
                    {s.path.indexOf(i) + 1}
                  </text>
                </g>
              )}
            </g>
          ))}
          {s.t > 0 && s.path[s.t - 1] !== undefined && (
            <Pulse
              x={stops[s.path[s.t - 1]][0] - 58}
              y={stops[s.path[s.t - 1]][1] - 28}
              color="#e6852f"
              r={14}
            />
          )}
        </Scene>
      </Board>
      <Panel>
        <Choices
          items={['起跑快線', '心臟廣播'].map((n, i) => n + (s.done.includes(i) ? ' ✓' : ''))}
          disabled={s.auto ? [0, 1] : []}
          value={s.which}
          onChange={(which) => set({ ...s, which, path: [], t: 0 })}
        />
        <Notebook title={s.which ? '從中樞的命令開始' : '從聽見哨聲開始'}>
          {s.path.map((i) => names[i]).join(' → ') || '選第一站。再點同一站可以取消。'}
        </Notebook>
        <Row>
          <Btn disabled={s.auto} onClick={() => set({ ...s, t: 0, path: [] })}>
            拆掉路線
          </Btn>
          <Btn disabled={s.auto} kind="main" onClick={play}>
            <Send size={17} />
            試送
          </Btn>
        </Row>
      </Panel>
    </Quest>
  )
}
const scenes = ['早餐後', '運動中', '休息時', '空腹時'],
  changes = [34, -26, 1, -22]
const switches = ['胰島素作用', '升糖素作用', '保持觀察']
function Glucose() {
  const { seed, win, say } = useGame(),
    [s, set] = usePlay({
      level: 50,
      history: [50],
      draft: [] as number[],
      turn: 0,
      loops: [] as number[],
      seen: [] as number[],
    })
  const cycle = seed % 2 ? [0, 1, 2, 3] : [3, 0, 2, 1],
    scene = cycle[s.turn % 4],
    value = s.level + changes[scene]
  function apply(i: number) {
    const correct = value > 62 ? 0 : value < 38 ? 1 : 2
    const level = clamp(value + [-29, 23, 0][i], 0, 100),
      history = [...s.history, value, level],
      ok = i === correct
    const loops = ok ? [...s.loops, i] : s.loops
    set({
      ...s,
      level: ok ? level : s.level,
      history: ok ? history : s.history,
      draft: ok ? [] : history,
      loops,
      turn: s.turn + Number(ok),
      seen: unique([...s.seen, scene]),
    })
    if (!ok) return say('虛線試算偏離綠帶。回到同一時刻，再接一次回饋。', 'miss')
    if (s.turn === 3) win('四段回饋都接好了。血糖維持在一定範圍內，仍會小幅起伏。')
    else
      say(['細胞攝取、儲存葡萄糖的作用增加。', '肝臟釋出更多葡萄糖。', '仍在目標區間，繼續觀察。'][i], 'ok')
  }
  const complete = s.turn === 4
  return (
    <Quest
      title="補上四段遺失的回饋。看曲線往哪裡跑，接回能讓血糖往綠帶移動的作用。"
      theme="heart"
      foot="胰臟的兩種激素在體內自動調節。這是虛構的相對指數，無醫療單位，遊戲選擇只用來還原紀錄。"
    >
      <Board>
        <div className="board-head">
          模擬血糖指數<span>{Math.min(4, s.turn + 1)} / 4</span>
        </div>
        <Trail
          lines={[
            { values: complete ? s.history : [...s.history, value], label: '變化與回饋', color: '#b94443' },
            ...(s.draft.length ? [{ values: s.draft, label: '試算', color: '#5c4a9d', ghost: true }] : []),
          ]}
          max={100}
          highlight={[38, 62]}
          h={240}
          xLabel="回放順序"
        />
        <Scene h={108} label="血糖回饋訊號" color="#fff5e5">
          <Chip x={100} y={54} label={complete ? '結束' : scenes[scene]} w={148} />
          <Arrow x={181} y={54} toX={237} toY={54} />
          <Chip
            x={330}
            y={54}
            label={'指數 ' + (complete ? s.level : value)}
            w={170}
            bg="#ffdac8"
            color="#ab4730"
          />
          <Arrow x={424} y={54} toX={469} toY={54} />
          <Chip x={553} y={54} label="胰臟" bg="#f9e19f" />
        </Scene>
      </Board>
      <Panel>
        <Notebook title={complete ? '回放結束' : scenes[scene] + ' · 從 ' + s.level + ' 到 ' + value}>
          目標綠帶 38～62。{complete ? '四段都修復了。' : '選擇當時能把數值帶回來的生理作用。'}
        </Notebook>
        <Inventory cols={1} items={switches} disabled={complete ? [0, 1, 2] : []} onChange={apply} />
      </Panel>
    </Quest>
  )
}
const glands = ['腦垂腺', '甲狀腺', '腎上腺'],
  signals = ['生長紀錄', '代謝紀錄', '緊急反應']
const hints = [
  ['生長激素訊號連續出現', '能量使用有些波動', '未測量'],
  ['這段時間身形沒有紀錄', '甲狀腺素調節能量使用', '未測量'],
  ['身形維持原狀', '能量使用短暫改變', '緊急時腎上腺素訊號升起'],
]
const curves = [
  [1, 4, 10, 12, 18, 28, 45, 58, 69, 87, 89],
  [12, 21, 33, 48, 60, 61, 56, 54, 52, 58, 59],
  [10, 14, 17, 28, 90, 60, 36, 22, 17, 15, 13],
]
function Clock() {
  const { seed, say, win } = useGame(),
    [s, set] = usePlay({
      order: shuffle(range(3), seed * 97),
      i: 0,
      look: -1,
      candidates: [0, 1, 2],
      rewinds: 0,
    })
  const target = s.order[s.i]
  function choose(n: number) {
    if (s.look !== -1) return say('觀察窗用完了，可以倒帶換一條紀錄。')
    set({ ...s, look: n })
  }
  function keep() {
    if (s.look !== target) {
      if (s.candidates.length < 2) return say('這份資料還分不出唯一來源，先保留其他候選。', 'miss')
      return say('證據不足的判斷已保留。倒帶換一項紀錄，再找找能辨認的訊號。')
    }
    if (s.candidates.length !== 1 || s.candidates[0] !== target)
      return say('再看看這次的激素線索，點掉不相符的候選。', 'miss')
    if (s.i === 2) win('三條訊號都找到各自的來源了。只看時間長短還不夠。')
    else {
      set({ ...s, i: s.i + 1, look: -1, candidates: [0, 1, 2] })
      say('這一段修好了，來看下一段。', 'ok')
    }
  }
  return (
    <Quest
      title="舊紀錄每次只能補查一項。找出三段訊號的來源，點掉不相符的候選。線索不足可倒帶。"
      theme="night"
      foot="波形僅供遊戲辨識，沒有真實時間或濃度尺度。生長、代謝和緊急反應實際由多種激素和神經共同調節。"
    >
      <Board>
        <div className="board-head">
          紀錄 {s.i + 1} / 3 <span>時間長度相同</span>
        </div>
        <Trail
          lines={[
            { label: '訊號指數', values: curves[target], color: '#744981' },
            { label: '參考', values: curves[(target + 1) % 3], color: '#377571' },
          ]}
          h={247}
          xLabel="記錄時間"
        />
        <div className="caption">{s.look < 0 ? '等待觀察窗資料。' : hints[target][s.look]}</div>
      </Board>
      <Panel>
        <Choices items={signals} value={s.look} onChange={choose} />
        <Notebook title="保留的候選">
          <Choices
            items={glands}
            value={s.candidates}
            onChange={(n) => set({ ...s, candidates: addOrRemove(s.candidates, n) })}
          />
        </Notebook>
        <Row>
          <Btn onClick={() => set({ ...s, look: -1, rewinds: s.rewinds + 1, candidates: range(3) })}>
            <Undo2 size={17} />
            倒帶
          </Btn>
          <Confirm disabled={s.look < 0} onClick={keep}>
            存檔
          </Confirm>
        </Row>
      </Panel>
    </Quest>
  )
}
export default function A14() {
  const { a } = useGame()
  return a === 'a' ? <Mail /> : a === 'b' ? <Glucose /> : <Clock />
}
