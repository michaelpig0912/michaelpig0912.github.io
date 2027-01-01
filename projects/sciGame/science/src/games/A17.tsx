import {
  Quest,
  Board,
  Panel,
  Scene,
  Choices,
  Slide,
  Confirm,
  useGame,
  usePlay,
  Chip,
  Notebook,
  Inventory,
  Pulse,
} from './core'
import { unique, sum, addOrRemove } from '../lib/math'

const things = ['尿素', '葡萄糖', '水']
const labels = ['腎臟過濾', '回到血液', '輸尿管', '膀胱', '尿道']
const coordinates = [
  [177, 87],
  [488, 87],
  [177, 205],
  [335, 315],
  [508, 315],
]
const routes = [
  [0, 2, 3, 4],
  [0, 1],
  [0, 1],
]
function RecyclePath() {
  const { seed, say, win } = useGame(),
    [s, set] = usePlay({ i: (seed - 1) % 3, path: [] as number[], done: [] as number[], exit: 0 })
  const expected = routes[s.i],
    n = s.path.length
  function move(i: number) {
    if (expected.length === n) return say('這條路已經追到終點，換一件貨物再跟拍。')
    if (i !== expected[n])
      return say(i === 1 ? '這件正在跟拍的貨物要留在尿液裡。' : '出口還沒接上。看看哪些物質要回收。', 'miss')
    const path = [...s.path, i],
      done = path.length === expected.length ? unique([...s.done, s.i]) : s.done
    set({ ...s, path, done })
    if (path.length === expected.length)
      say(
        [
          '選中的一份尿素隨尿排出。',
          '在這個模型裡，葡萄糖被再吸收。',
          '這滴水被回收了。另一部分水可以隨尿排出。',
        ][s.i],
        'ok',
      )
  }
  const destinations = ['肺', '皮膚', '腎臟', '消化道']
  const items = ['呼出的二氧化碳', '汗水', '尿液', '未消化的殘渣']
  function send(i: number) {
    if (s.exit !== i) return say('這份紀錄放錯出口。', 'miss')
    set({ ...s, exit: s.exit + 1 })
    if (i === 3) win('三種排泄途徑都找到了。未消化的殘渣，走的是消化道。')
  }
  return (
    <Quest
      title="替尿素、葡萄糖與一滴被回收的水接好管線，最後把四份紀錄送到正確的出口。"
      theme="ocean"
      foot="示意圖只跟拍選定的小分子，省略分泌、濃縮和部分再吸收步驟。尿液還含有水和其他成分，並非只有尿素。"
    >
      <Board>
        <Scene h={389} label="腎臟、再吸收與尿路示意圖" role="group" color="#eaf4ea">
          <path d="M178 20V209Q178 315 337 315H522" strokeWidth="25" stroke="#e6bd65" fill="none" />
          <path d="M173 83H632" strokeWidth="29" stroke="#e58f79" />
          <path
            d="M115 24C15-12 7 133 78 146Q155 145 111 90Q154 67 115 24"
            fill="#b3554d"
            stroke="#763c37"
            strokeWidth="4"
          />
          <path
            d="M332 246Q266 236 276 305Q283 359 330 353Q382 357 395 302Q392 243 332 246"
            fill="#f9ce78"
            stroke="#9f6948"
            strokeWidth="4"
          />
          <polyline
            points={s.path.map((i) => coordinates[i].join(',')).join(' ')}
            stroke="#187960"
            strokeWidth="7"
            fill="none"
            strokeDasharray="8 5"
          />
          {labels.map((v, i) => (
            <Chip
              x={coordinates[i][0]}
              y={coordinates[i][1]}
              w={i <= 1 ? 177 : 132}
              h={54}
              key={v}
              label={v}
              action={() => move(i)}
              active={s.path.includes(i)}
            />
          ))}
          <text x="444" y="182" fontSize="22" textAnchor="middle">
            跟拍 · {things[s.i]}
          </text>
          <text x="444" y="221" fontSize="19" textAnchor="middle">
            {s.i === 0 ? '這一份留在濾液裡' : s.i === 1 ? '正常情況下再吸收' : '這一滴要回收'}
          </text>
          <Pulse
            x={n ? coordinates[s.path[n - 1]][0] - 57 : 174}
            y={n ? coordinates[s.path[n - 1]][1] - 28 : 22}
            color={['#a1771b', '#7e528e', '#2775bd'][s.i]}
            r={12}
          />
        </Scene>
      </Board>
      <Panel>
        <Choices
          items={things.map((v, i) => v + (s.done.includes(i) ? ' ✓' : ''))}
          value={s.i}
          onChange={(i) => set({ ...s, i, path: [] })}
        />
        <Notebook title="跟拍紀錄">
          {s.path.map((i) => labels[i]).join(' → ') || '從腎臟裡的血液開始，點圖上的下一站。'}
        </Notebook>
        {s.done.length === 3 && s.exit < 4 && (
          <>
            <strong>最後一站 · {items[s.exit]}</strong>
            <Inventory items={destinations} onChange={send} />
          </>
        )}
      </Panel>
    </Quest>
  )
}
const climate = ['涼爽', '炎熱', '運動後']
const budget = [
  [2, 2, 6],
  [5, 2, 3],
  [6, 3, 1],
]
function Water() {
  const { win, say, seed } = useGame(),
    [s, set] = usePlay({
      view: (seed - 1) % 3,
      marks: [] as number[],
      pred: 5,
      reveal: false,
      done: [] as number[],
    })
  const labels = ['汗水', '呼氣', '尿量'],
    colors = ['#218f88', '#7969b7', '#cc8035']
  const compare = () => {
    if (!s.marks.includes(0) || !s.marks.includes(1)) return say('有個出口漏算了。先把汗水和呼氣兩層打開。')
    const cur = budget[s.view][2],
      done = s.pred === cur ? unique([...s.done, s.view]) : s.done
    set({ ...s, reveal: true, done })
    if (s.pred !== cur) return say(s.pred < cur ? '有水沒記到。' : '出口比補進來的還多。', 'miss')
    if (done.length === 3) win('三本水帳都平衡了。在這些情境裡，流汗較多時，分到尿液的水較少。')
    else say('這一筆收支平衡了。換天氣再比對。', 'ok')
  }
  return (
    <Quest
      title="三段紀錄都補進 10 格水，總儲水量不變。疊出其他出口，再推算被遮住的尿量。"
      theme="ocean"
      foot="虛構的水量收支只計三個出口，省略食物與代謝產水等因素。圖示數值不代表人的實際飲水量或健康標準。"
    >
      <Board>
        <Scene label="三個相同起始總量的水量分配柱" color="#e9f3f5" h={351}>
          {budget.map((a, i) => (
            <g key={i} transform={'translate(' + (113 + i * 217) + ' 289)'}>
              <rect
                x="-73"
                y="-252"
                width="146"
                height="254"
                rx="13"
                stroke={i === s.view ? '#197864' : '#9fc4c7'}
                fill="#fffcf5"
                strokeWidth={i === s.view ? 5 : 2}
              />
              {a.map((v, j) => {
                const seen = j === 2 ? s.done.includes(i) || (s.reveal && i === s.view) : s.marks.includes(j),
                  y = -sum(a.slice(0, j + 1)) * 24
                return seen ? (
                  <g key={j}>
                    <rect x="-64" y={y} width="128" height={24 * v - 2} rx="7" fill={colors[j]} />
                    <text x="0" y={y + 12 * v + 6} fontSize="18" fill="white" textAnchor="middle">
                      {labels[j]} {v}
                    </text>
                  </g>
                ) : j === 2 ? (
                  <text key={j} y="-212" textAnchor="middle" fontSize="23" fill="#586d7a">
                    ？
                  </text>
                ) : null
              })}
              <text textAnchor="middle" y="37" fontSize="21">
                {climate[i]}
                {s.done.includes(i) ? ' ✓' : ''}
              </text>
            </g>
          ))}
        </Scene>
      </Board>
      <Panel>
        <Choices
          items={climate}
          value={s.view}
          onChange={(view) => set({ ...s, view, pred: 5, reveal: false })}
        />
        <Choices
          items={['汗水圖層', '呼氣圖層']}
          value={s.marks}
          onChange={(n) => set({ ...s, marks: addOrRemove(s.marks, n) })}
        />
        <Slide
          name="預估尿量"
          min={0}
          max={10}
          value={s.pred}
          unit=" 格"
          onChange={(pred) => set({ ...s, pred, reveal: false })}
        />
        <Confirm onClick={compare}>打開帳本</Confirm>
      </Panel>
    </Quest>
  )
}
export default function A17() {
  const { a } = useGame()
  return a === 'a' ? <RecyclePath /> : <Water />
}
