import { ZoomIn } from 'lucide-react'
import {
  Quest,
  Board,
  Panel,
  Scene,
  Btn,
  Choices,
  Row,
  useGame,
  usePlay,
  useTick,
  Chip,
  Arrow,
  Notebook,
  Inventory,
  Pulse,
} from './core'
import { range, shuffle, unique } from '../lib/math'

const origin = ['睪丸', '卵巢'],
  goals = ['輸精管', '輸卵管', '血液', '子宮']
function Passage() {
  const { win, say, seed } = useGame(),
    [s, set] = usePlay({ src: (seed - 1) % 2, layer: 0, mark: false, done: [] as number[], dest: -1 })
  const ov = s.src === 1,
    kind = s.src * 2 + s.layer
  function send(i: number) {
    if (!s.mark) return say('先把標記放在產生訊息或配子的器官上。')
    const next = s.layer === 1 ? 2 : s.src
    if (i !== next) {
      set({ ...s, dest: i })
      say(s.layer ? '這是激素，會隨循環到達其他地方。' : '這一個配子不會沿著這條路離開。', 'miss')
      return
    }
    const done = unique([...s.done, kind])
    set({ ...s, done, dest: i })
    if (done.length === 4) win('四段接好了。配子各有路線，激素都藉血液傳遞。')
    else say((s.layer ? '激素' : ov ? '卵細胞' : '精細胞') + '抵達' + goals[i] + '。切換另一層再看看。', 'ok')
  }
  return (
    <Quest
      title="切換器官，點一下來源放上標記。替兩種配子和兩段激素訊息選對去路。"
      theme="heart"
      foot="以中性的局部構造圖比較配子和激素的路線。卵巢釋出的卵細胞有機會進入輸卵管。精細胞路線中省略副睪等細部構造。"
    >
      <Board>
        <Scene label="器官與兩種運送方向的局部示意" role="group" h={355} color="#f9e8df">
          {ov ? (
            <g strokeLinecap="round" stroke="#a95255" strokeWidth="4">
              <path
                d="M265 85Q329 98 395 85Q398 152 361 182L355 238H305L300 182Q261 143 265 85"
                fill="#f5a395"
              />
              <path
                d="M289 112Q333 128 371 112Q363 149 341 162L335 214L324 214L319 162Q293 151 289 112"
                fill="#ffdac9"
              />
              {[-1, 1].map((a) => (
                <g key={a} transform={'translate(330 0) scale(' + a + ' 1)'}>
                  <path d="M57 101C99 40 215 37 198 99" fill="none" strokeWidth="14" />
                  <path d="M195 98l18 21M194 98l3 31M194 98l-13 21" strokeWidth="6" />
                  <ellipse cx="166" cy="149" rx="33" ry="23" fill="#ffd18e" />
                </g>
              ))}
            </g>
          ) : (
            <g>
              <ellipse cx="171" cy="190" rx="47" ry="61" fill="#efbd83" stroke="#b77642" strokeWidth="5" />
              <path
                d="M134 216Q76 128 188 85T416 122V184L485 235"
                stroke="#b55f54"
                strokeWidth="17"
                strokeLinecap="round"
                fill="none"
              />
              <text x="497" y="218" fontSize="18">
                尿道
              </text>
            </g>
          )}
          <Chip
            label={origin[s.src]}
            x={ov ? 162 : 173}
            y={ov ? 149 : 190}
            w={105}
            h={43}
            active={s.mark}
            action={() => set({ ...s, mark: true })}
          />
          {ov ? (
            <>
              <Chip x={330} y={137} w={106} label="子宮" action={() => send(3)} />
              <Chip x={222} y={53} w={130} label="輸卵管" action={() => send(1)} />
            </>
          ) : (
            <Chip x={312} y={73} w={148} label="輸精管" action={() => send(0)} />
          )}
          <path d="M30 292H628" stroke="#d4706b" strokeWidth="44" strokeLinecap="round" />
          <Arrow x={202} y={292} toX={344} toY={292} color="#fff" />
          <Chip x={488} y={292} label="血液" action={() => send(2)} w={130} />
          {s.dest >= 0 && (
            <Pulse
              x={[311, 220, 410, 331][s.dest]}
              y={[105, 90, 294, 101][s.dest]}
              color={s.layer ? '#563882' : '#1a765e'}
              r={11}
            />
          )}
        </Scene>
      </Board>
      <Panel>
        <Choices
          items={origin.map((t) => t + '視角')}
          value={s.src}
          onChange={(src) => set({ ...s, src, mark: false, dest: -1 })}
        />
        <Choices
          items={['配子', '激素'].map((n, i) => n + (s.done.includes(s.src * 2 + i) ? ' ✓' : ''))}
          value={s.layer}
          onChange={(layer) => set({ ...s, layer, dest: -1, mark: false })}
        />
        <Notebook title={(s.layer ? '激素訊息' : ov ? '卵細胞' : '精細胞') + ' · ' + s.done.length + '/4'}>
          {s.mark ? '點畫面中的去處，找出傳遞路線。' : '先點畫面中的來源。'}
        </Notebook>
      </Panel>
    </Quest>
  )
}
const reels = ['排卵', '受精', '早期細胞分裂', '著床', '胎盤交換']
const spots = ['卵巢附近', '輸卵管', '輸卵管往子宮', '子宮內膜', '子宮內']
const facts = [
  '卵細胞離開卵巢',
  '卵細胞與精細胞結合',
  '小細胞數量增加，整體大小相近',
  '胚胎附著並進入子宮內膜',
  '胎盤讓部分物質在兩側之間交換',
]
function Editing() {
  const { seed, win, say } = useGame(),
    [s, set] = usePlay({
      placed: [] as number[],
      preview: 0,
      zoom: false,
      t: 0,
      auto: false,
      restore: false,
      gap: 1 + (seed % 3),
    })
  const order = shuffle(range(5), seed * 292),
    view = s.auto ? s.t : s.preview
  function add() {
    if (s.placed.length !== s.preview) return say('這格的地點或細胞數接不上前一格。', 'miss')
    const placed = [...s.placed, s.preview]
    set({ ...s, placed })
    if (placed.length === 5) say('接好了！播放成片，找一格掉出的鏡頭。', 'ok')
  }
  useTick(s.auto, 620, () => {
    if (s.t === 4) {
      set({ ...s, t: 0, auto: false, restore: true, preview: 0 })
      say('剪片機跳掉了一格，看看時間線缺什麼。')
      return
    }
    set({ ...s, t: s.t + 1 })
  })
  return (
    <Quest
      title="照地點與細胞變化剪出五格成片。播放後找回掉出來的一格。"
      theme="heart"
      foot="人類發育的概念圖，省略許多中間階段。胎盤可交換氣體、養分和部分廢物。兩側的血液通常維持分隔。"
    >
      <Board>
        <Scene h={337} label="從排卵、受精到子宮的發育紀錄" color="#fcecdf">
          <rect x="14" y="13" width="632" height="230" rx="22" fill="#fffdf5" />
          {s.zoom || view === 4 ? (
            <g transform="translate(330 108)">
              {view < 4 ? (
                <>
                  <circle r="76" fill="#ffdcc6" stroke="#c67678" strokeWidth="5" />
                  {range([1, 1, 4, 7][view]).map((i) => (
                    <circle
                      key={i}
                      cx={view < 2 ? 0 : Math.cos(i * (view === 2 ? Math.PI / 2 : 0.898)) * 40}
                      cy={view < 2 ? 0 : Math.sin(i * (view === 2 ? Math.PI / 2 : 0.898)) * 40}
                      r={view < 2 ? 46 : view === 2 ? 25 : 15}
                      fill="#e8a39f"
                      stroke="#a65176"
                      strokeWidth="3"
                    />
                  ))}
                  {view === 1 && (
                    <>
                      <ellipse cx="-38" rx="13" ry="10" fill="#7b598c" />
                      <path d="M-51 0q-24-31-49-14t-55-2" stroke="#7b598c" strokeWidth="4" fill="none" />
                    </>
                  )}
                </>
              ) : (
                <>
                  {['母體側', '胎兒側'].map((t, i) => (
                    <g key={i} transform={'translate(' + (i ? 159 : -159) + ' 0)'}>
                      <rect
                        x="-51"
                        y="-63"
                        width="102"
                        height="126"
                        rx="35"
                        fill={i ? '#edb2a7' : '#e27d7b'}
                      />
                      <text textAnchor="middle" fontSize="20" y="6">
                        {t}
                      </text>
                    </g>
                  ))}
                  <Arrow x={-101} y={-19} toX={104} toY={-19} />
                  <Arrow x={102} y={38} toX={-102} toY={38} color="#904868" />
                  <text y="-35" textAnchor="middle" fontSize="18">
                    氧和養分
                  </text>
                  <text y="21" textAnchor="middle" fontSize="18">
                    二氧化碳
                  </text>
                </>
              )}
            </g>
          ) : (
            <>
              <path
                d="M435 56Q308 20 218 62Q165 82 157 122"
                stroke="#cf7677"
                strokeWidth="22"
                fill="none"
                strokeLinecap="round"
              />
              <path
                d="M401 45Q461 66 537 43Q544 133 485 157V186H446V158Q393 121 401 45"
                fill="#e69786"
                stroke="#a83d54"
                strokeWidth="5"
              />
              <ellipse cx="125" cy="148" rx="49" ry="29" fill="#f5bf6f" stroke="#c57f43" strokeWidth="4" />
              <Pulse x={[158, 253, 387, 426][view]} y={[130, 52, 46, 100][view]} r={13} color="#895499" />
            </>
          )}
          <text x="330" y="219" fontSize="21" textAnchor="middle">
            {spots[view]} · {reels[view]}
          </text>
          {range(5).map((i) => (
            <Chip
              key={i}
              x={70 + i * 130}
              y={287}
              w={123}
              h={55}
              active={s.auto && i === s.t}
              label={s.restore && i === s.gap ? '？' : s.placed[i] != null ? reels[i] : String(i + 1)}
              size={17}
            />
          ))}
        </Scene>
      </Board>
      <Panel>
        <Inventory
          items={order.map((i) => reels[i])}
          value={order.indexOf(s.preview)}
          disabled={s.auto ? range(5) : []}
          onChange={(n) => set({ ...s, preview: order[n] })}
        />
        <Notebook title="剪接線索">{facts[view]}</Notebook>
        <Row>
          <Btn active={s.zoom} onClick={() => set({ ...s, zoom: !s.zoom })}>
            <ZoomIn size={17} />
            {s.zoom ? '看器官' : '看細胞'}
          </Btn>
          {s.restore ? (
            <Btn
              kind="main"
              onClick={() => {
                if (s.preview === s.gap) {
                  set({ ...s, restore: false })
                  win('缺少的是' + reels[s.gap] + '。完整的發育紀錄接好了。')
                } else say('時間線上的地點跳得太遠。', 'miss')
              }}
            >
              補回缺格
            </Btn>
          ) : s.placed.length < 5 ? (
            <Btn kind="main" onClick={add}>
              接上這一格
            </Btn>
          ) : (
            <Btn kind="main" disabled={s.auto} onClick={() => set({ ...s, auto: true, t: 0 })}>
              播放成片
            </Btn>
          )}
        </Row>
      </Panel>
    </Quest>
  )
}
export default function B04() {
  const { a } = useGame()
  return a === 'a' ? <Passage /> : <Editing />
}
