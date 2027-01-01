import { Camera, Play } from 'lucide-react'
import {
  Quest,
  Board,
  Panel,
  Scene,
  Btn,
  Choices,
  Slide,
  Trail,
  useGame,
  usePlay,
  useTick,
  Hit,
  Notebook,
} from './core'
import { range, unique, addOrRemove } from '../lib/math'

const zones = ['左側', '中央', '右側']
function Patrol() {
  const { seed, say, win } = useGame(),
    hole = (seed - 1) % 3
  const [s, set] = usePlay({ open: false, end: 0, cameras: [1], photos: [] as number[], auto: false })
  const good = s.cameras.includes(hole)
  useTick(s.auto, 390, () => {
    const end = s.end + 1
    if (end < 6) {
      set({ ...s, end })
      return
    }
    if (!good) {
      set({ ...s, end, auto: false })
      say('拍到旁邊的街道了！把觀察窗移到外來物落下的地方。', 'miss')
      return
    }
    const photos = unique([...s.photos, Number(s.open)])
    set({ ...s, end, auto: false, photos })
    if (photos.length === 2) win('完整皮膚擋在外面，破口內側則能拍到巡邏的白血球。')
    else
      say(
        s.open
          ? '在皮下找到白血球的身影。回到相同位置看看完整皮膚。'
          : '被表面擋住了！改看同一處有破口的舊錄影。',
        'ok',
      )
  })
  const px = 110 + hole * 220,
    py = 29 + Math.min(s.end * 36, s.open ? 190 : 52)
  return (
    <Quest
      title="選兩個以內的觀察窗，拍下同一處表面完整和有破口時的防禦鏡頭。"
      theme="heart"
      foot="播放虛構的觀察紀錄。外來物、白血球、組織的比例和反應時間均經簡化，不同防禦方式可以同時作用。"
    >
      <Board>
        <Scene label="皮膚城三段觀察窗" role="group" color="#fdefcd" h={360}>
          <rect y="111" width="660" height="249" fill="#f4b5a9" />
          {range(30).map((n) => (
            <ellipse
              key={n}
              cx={(n % 10) * 72}
              cy={182 + Math.floor(n / 10) * 56}
              rx="28"
              ry="17"
              fill="#f3a79d"
              opacity=".63"
              stroke="#d57871"
              strokeWidth="2"
            />
          ))}
          {range(18).map((i) =>
            s.open && i % 9 === 1 + hole * 3 ? null : (
              <rect
                key={i}
                x={(i % 9) * 73.4}
                y={101 + Math.floor(i / 9) * 30}
                width="73"
                height="32"
                rx="12"
                fill={i < 9 ? '#f4b56b' : '#ef986a'}
                stroke="#9d5539"
                strokeWidth="3"
              />
            ),
          )}
          <g transform={'translate(' + px + ' ' + py + ')'} fill="#9761a2" stroke="#5c3568" strokeWidth="3">
            <path d="M0-24L7-10L20-16L14 0L24 9L8 10L0 24L-9 10L-24 9L-14-2L-20-16L-7-10Z" />
            <circle r="7" fill="#f6bcf8" />
          </g>
          {[0, 1, 2].map((i) => (
            <g
              key={i}
              transform={
                'translate(' + (110 + 220 * i) + ' ' + (i === hole && s.open && s.end >= 4 ? 244 : 279) + ')'
              }
            >
              <circle r="31" fill="#ffeadf" stroke="#a86680" strokeWidth="3" />
              <path d="M-14-15Q8-25 14-1T-11 12Z" fill="#b16f98" />
            </g>
          ))}
          {zones.map((z, i) => (
            <Hit
              key={i}
              label={z}
              x={i * 220}
              y={0}
              active={s.cameras.includes(i)}
              on={() => {
                if (s.auto) return
                const cameras = addOrRemove(s.cameras, i)
                if (cameras.length > 2) return say('只有兩格底片，先點一下取消別處的鏡頭。')
                set({ ...s, cameras, end: 0 })
              }}
            >
              <rect
                x="6"
                y="8"
                width="208"
                height="343"
                rx="15"
                stroke={s.cameras.includes(i) ? '#235a46' : '#8e6053'}
                strokeDasharray={s.cameras.includes(i) ? '' : '9 7'}
                strokeWidth={s.cameras.includes(i) ? 6 : 2}
                fill={s.cameras.includes(i) ? 'transparent' : '#47393e4d'}
              />
              <text x="110" y="335" textAnchor="middle" fontWeight="700" fontSize="20">
                {z}
                {s.cameras.includes(i) ? ' · 錄影窗' : ''}
              </text>
            </Hit>
          ))}
        </Scene>
      </Board>
      <Panel>
        <Choices
          name="錄影來源"
          items={['完整皮膚', '破口'].map((v, i) => v + (s.photos.includes(i) ? ' ✓' : ''))}
          disabled={s.auto ? [0, 1] : []}
          value={+s.open}
          onChange={(i) => set({ ...s, open: !!i, end: 0 })}
        />
        <Notebook title={'第 ' + s.end + ' 格 · 已選 ' + s.cameras.length + '/2 個窗'}>
          {s.end === 0
            ? '點圖上左、中、右三區放置鏡頭。'
            : s.open && s.end >= 4
              ? '外來物越過表面，白血球靠近。'
              : !s.open && s.end >= 2
                ? '外來物被擋在表面。'
                : '外來物正在靠近。'}
        </Notebook>
        <Btn
          kind="main"
          disabled={s.auto || !s.cameras.length}
          onClick={() => set({ ...s, auto: true, end: 0 })}
        >
          <Camera size={17} />
          跟拍這一段
        </Btn>
      </Panel>
    </Quest>
  )
}
const first = [0, 1, 2, 6, 15, 31, 42, 54, 57, 52, 42],
  second = [0, 9, 28, 64, 90, 95, 87, 74, 62, 53, 44]
function Familiar() {
  const { seed, say, win } = useGame()
  const [s, set] = usePlay({
    kind: (seed - 1) % 2,
    slot: 1,
    played: 0,
    auto: false,
    cards: [] as number[],
    note: false,
  })
  const known = s.kind === 0,
    ref = known ? second : first
  const diffs = ref.map((n, i) => n - first[i]),
    best = Math.max(...diffs)
  useTick(s.auto, 170, () => {
    const played = s.played + 1
    if (played < 10) {
      set({ ...s, played })
      return
    }
    const ok = known ? Math.abs(diffs[s.slot] - best) < 13 : s.note
    const cards = ok ? unique([...s.cards, s.kind]) : s.cards
    set({ ...s, played, cards, auto: false })
    if (cards.length === 2) win('同一份記憶不能套到每個新面孔。這次只在相符時看到較早的反應。')
    else if (ok) say('這一段拍到了，換另一種外來物試試。', 'ok')
    else say(known ? '兩條線還有分得更開的時段。' : '兩條線疊在一起，沒有可標的高差。', 'miss')
  })
  return (
    <Quest
      title="已有甲的免疫記憶。先選觀察窗，再播放抗體反應，找出兩段差最多的時刻。重疊時可不設窗。"
      theme="night"
      foot="概念模型以相對量和任意時段呈現，並非個人的疫苗保護力預測。淋巴系統中的免疫細胞會參與反應，預防接種可協助形成特定免疫記憶。"
    >
      <Board>
        <div className="board-head">
          相對抗體量 <span>{s.played ? '第 ' + s.played + ' 段' : '等待播放'}</span>
        </div>
        <Scene label="兩次反應的抗體相對量，以 Y 形符號表示" h={115} color="#edf1fa">
          {[first, ref].map((line, j) => {
            const frame = s.auto || s.note ? s.played : Math.min(s.slot, s.played)
            return (
              <g key={j} transform={'translate(0 ' + (30 + j * 54) + ')'}>
                <rect x="9" y="-24" width="642" height="47" rx="16" fill="#fffdf6" />
                <text x="70" y="7" fontSize="19" textAnchor="middle">
                  {j ? '甲的記憶' : '初遇'}
                </text>
                <g transform="translate(155 0)">
                  {known ? (
                    <circle r="14" fill="#ecbb54" stroke="#945939" strokeWidth="3" />
                  ) : (
                    <path d="M-16 12L0-15L16 12Z" fill="#b199db" stroke="#735694" strokeWidth="3" />
                  )}
                </g>
                {range(12).map((i) => (
                  <g key={i} transform={'translate(' + (208 + i * 34) + ' 0)'}>
                    <path
                      d="M-9-12L0-2L9-12M0-2V11"
                      strokeWidth="6"
                      strokeLinecap="round"
                      fill="none"
                      stroke={i < Math.round(line[frame] * 0.12) ? (j ? '#ce5938' : '#087d61') : '#e6e9ea'}
                    />
                  </g>
                ))}
                <text x="609" y="7" textAnchor="middle" fontSize="21">
                  {line[frame]}
                </text>
              </g>
            )
          })}
        </Scene>
        <Trail
          lines={[
            { label: '初遇', values: first.slice(0, s.played + 1) },
            { label: '已有甲的記憶', values: ref.slice(0, s.played + 1) },
          ]}
          cursor={s.note ? undefined : s.slot}
          from={1}
          onPick={s.auto || s.note ? undefined : (slot) => set({ ...s, slot })}
          xLabel="觀察時段"
          xMax={10}
          h={218}
        />
        <div className="caption">
          當前紀錄 · {known ? '遇到甲' : '遇到乙'}　
          {s.played >= s.slot && !s.note ? '觀察窗差距 ' + diffs[s.slot] + ' 格' : ''}
        </div>
      </Board>
      <Panel>
        <Choices
          items={['遇到甲', '遇到乙'].map((n, i) => n + (s.cards.includes(i) ? ' ✓' : ''))}
          value={s.kind}
          disabled={s.auto ? [0, 1] : []}
          onChange={(kind) => set({ ...s, kind, played: 0, note: false })}
        />
        <Slide
          name="觀察窗"
          value={s.slot}
          max={10}
          min={1}
          disabled={s.auto || s.note}
          onChange={(slot) => set({ ...s, slot })}
        />
        <Btn active={s.note} disabled={s.auto} onClick={() => set({ ...s, note: !s.note })}>
          沒有明顯差異
        </Btn>
        <Btn
          kind="main"
          disabled={s.auto}
          onClick={() => {
            if (s.note && known) {
              say('先看看這兩條曲線有沒有分開。')
              return
            }
            set({ ...s, played: 0, auto: true })
          }}
        >
          <Play size={17} />
          播放並留影
        </Btn>
      </Panel>
    </Quest>
  )
}
export default function A12() {
  const { a } = useGame()
  return a === 'a' ? <Patrol /> : <Familiar />
}
