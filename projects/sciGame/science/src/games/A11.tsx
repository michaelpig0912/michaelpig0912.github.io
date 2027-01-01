import { Camera, Undo2, ZoomIn } from 'lucide-react'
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
  Inventory,
} from './core'
import { Cell } from './wildlife'
import { range, shuffle, unique } from '../lib/math'
import { chime } from '../lib/sound'

export const flowLabels = [
  '右心房',
  '右心室',
  '肺動脈',
  '肺部微血管',
  '肺靜脈',
  '左心房',
  '左心室',
  '主動脈',
  '全身微血管',
  '大靜脈',
]
const coord = [
  [209, 184],
  [209, 273],
  [71, 75],
  [330, 48],
  [589, 75],
  [451, 184],
  [451, 273],
  [589, 363],
  [330, 390],
  [71, 363],
]
const vessels = [
  'M209 184V273',
  'M209 273H155Q136 273 136 254V129Q136 118 125 118H84Q71 118 71 103V75',
  'M71 75Q71 48 104 48H330',
  'M330 48H562Q589 48 589 75',
  'M589 75V184H451',
  'M451 184V273',
  'M451 273H589V363',
  'M589 363Q589 390 562 390H330',
  'M330 390H98Q71 390 71 363',
  'M71 363V204Q71 184 92 184H209',
]
function RBC({
  x = 0,
  y = 0,
  k = 1,
  oxy = true,
  angle = 0,
}: {
  x?: number
  y?: number
  k?: number
  oxy?: boolean
  angle?: number
}) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') rotate(' + angle + ') scale(' + k + ')'}>
      <ellipse rx="28" ry="20" fill={oxy ? '#ff7352' : '#b74853'} stroke="#8d273c" strokeWidth="2" />
      <ellipse rx="16" ry="10" fill={oxy ? '#c84636' : '#803541'} />
      <ellipse cy="2" rx="13" ry="7.5" fill={oxy ? '#f48f72' : '#ac5562'} />
      <path d="M-22-5Q-16-15 1-15" stroke="#ffd8c7" strokeWidth="3" fill="none" strokeLinecap="round" />
    </g>
  )
}
function Delivery() {
  const { seed, win, say } = useGame(),
    start = seed % 2 ? 0 : 4
  const [s, set] = usePlay({ count: 0, camera: -1, miss: false, last: -1 })
  const i = (start + s.count) % 10,
    j = (i + 1) % 10,
    display = s.miss ? j : i,
    oxy = display >= 3 && display < 8
  function install(n: number) {
    if (s.count >= 10 || n === i) return
    set({ ...s, camera: n, miss: false })
    say('')
  }
  function follow() {
    if (s.camera < 0 || s.count >= 10) return
    chime('shot')
    if (s.camera !== j) {
      set({ ...s, miss: true, last: j })
      say('撲空了！鏡頭拍到的是空路口。看看外送員跑去了哪一站。', 'miss')
      return
    }
    set({ ...s, count: s.count + 1, camera: -1, miss: false, last: i })
    if (s.count === 9) win('跟拍成功！這一圈經過肺部和全身兩組微血管。')
    else
      say(
        j === 3
          ? '經過肺，裝上氧。'
          : j === 8
            ? '抵達組織，卸下部分氧。'
            : [1, 2, 6, 7].includes(j)
              ? '穿過單向瓣膜！'
              : '拍到了，現在在' + flowLabels[j] + '。',
        'ok',
      )
  }
  return (
    <Quest
      title="先把相機架到下一站，再按跟拍。沿著血流追同一顆紅血球一圈。"
      theme="heart"
      foot="循環路線簡圖，左右以人體本身為準。動脈和靜脈依血流方向命名，血液呈不同深淺的紅色。"
    >
      <Board>
        <Scene h={435} label="心臟四腔與肺、全身循環圖。按地名架設相機。" color="#fff3eb" role="group">
          <path
            d="M331 156C258 77 131 105 126 200Q119 295 330 345Q537 304 533 202C528 108 405 80 331 156"
            fill="#ffc7c0"
            stroke="#df8c84"
            strokeWidth="4"
          />
          {vessels.map((d, k) => (
            <g key={d} strokeLinecap="round" strokeLinejoin="round" fill="none">
              <path d={d} stroke="#fffcf6" strokeWidth="24" />
              <path d={d} stroke={k >= 3 && k < 8 ? '#f09a86' : '#b39cbb'} strokeWidth="15" />
              {((k - start + 10) % 10 < s.count || (s.miss && i === k)) && (
                <path
                  d={d}
                  stroke={k >= 3 && k < 8 ? '#c1382f' : '#783e60'}
                  strokeDasharray="7 7"
                  strokeWidth="5"
                />
              )}
            </g>
          ))}
          <path
            d="M197 216l12 10 12-10m218 0 12 10 12-10M157 263l-10 10 10 10m390-20 10 10-10 10"
            fill="none"
            stroke="#6c334a"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <text x="330" y="113" textAnchor="middle" fontSize="20" fill="#85434e">
            肺
          </text>
          <text x="330" y="192" fontSize="19" textAnchor="middle" fill="#7f3844">
            心臟
          </text>
          <text x="330" y="232" fontSize="17" textAnchor="middle">
            瓣膜
          </text>
          {coord.map(([x, y], k) => (
            <g key={k}>
              <Chip
                x={x}
                y={y}
                w={k === 3 || k === 8 ? 172 : 118}
                h={51}
                color={k === display ? '#962842' : k === s.camera ? '#136b53' : '#995953'}
                active={display === k || s.camera === k}
                label={flowLabels[k]}
                aria={'架在' + flowLabels[k]}
                action={() => install(k)}
              />
              {s.camera === k && (
                <g transform={'translate(' + (x - 14) + ' ' + (y + 25) + ')'}>
                  <rect x="-4" y="0" width="38" height="26" rx="7" fill="#164b3e" />
                  <circle cx="15" cy="13" r="7" fill="#bfe6f9" stroke="white" strokeWidth="2" />
                </g>
              )}
            </g>
          ))}
          <g
            style={{
              transform:
                'translate(' + coord[s.miss ? j : i][0] + 'px,' + (coord[s.miss ? j : i][1] - 27) + 'px)',
              transition: 'transform .34s ease-out',
            }}
          >
            <RBC k={0.84} oxy={oxy} />
            {oxy && (
              <g fill="#f4fbff" stroke="#3b809b" strokeWidth="1.3">
                {[0, 1, 2].map((a) => (
                  <circle key={a} cx={14 + a * 6} cy={-7 + a * 4} r="6" />
                ))}
              </g>
            )}
          </g>
        </Scene>
      </Board>
      <Panel>
        <Row>
          <Stat name="外送員在" value={flowLabels[display]} />
          <Stat name="連續跟拍" value={s.count + ' / 10'} />
        </Row>
        <Notebook title={oxy ? '● 氧較多' : '○ 氧較少'}>
          {s.miss
            ? '牠從 ' + flowLabels[j] + ' 溜走了。下一次架鏡會自動倒帶。'
            : s.camera < 0
              ? '在路線圖上點一個站名。'
              : '相機已架在 ' + flowLabels[s.camera]}
        </Notebook>
        <Row>
          <Btn kind="main" disabled={s.camera < 0} onClick={follow}>
            <Camera size={18} />
            跟拍
          </Btn>
          <Btn
            onClick={() => {
              set({ ...s, count: s.miss ? s.count : Math.max(0, s.count - 1), camera: -1, miss: false })
              say('')
            }}
            disabled={!s.count && !s.miss}
          >
            <Undo2 size={16} />
            倒帶
          </Btn>
        </Row>
        <div className="brief">
          {s.count
            ? '鏡頭紀錄　' +
              range(s.count + 1)
                .map((n) => flowLabels[(start + n) % 10])
                .join(' → ')
            : '紅血球沿著血管前進。心房通往心室的瓣膜只能單向通過。'}
        </div>
      </Panel>
    </Quest>
  )
}
function Capillaries() {
  const { win, say, seed } = useGame()
  const [s, set] = usePlay({
    t: 0,
    focus: 0,
    kind: (seed - 1) % 2,
    shots: [] as number[],
    still: false,
    power: false,
  })
  useTick(!s.still, 92, () => set((q) => ({ ...q, t: (q.t + 1) % 100 })))
  const order = shuffle([0, 1, 2], seed * 2789 + s.kind * 188),
    z = order[s.focus],
    exchange = s.t % 30 >= 9 && s.t % 30 <= 23
  const selected = ['流入端', '最窄的路口', '流出端'][z]
  function shot() {
    chime('shot')
    if (z !== 1 || !s.power) {
      say(z !== 1 ? '紅血球還能並排，換個較窄的路口。' : '再放大，看看紅血球如何排隊。', 'miss')
      return
    }
    if (!exchange) {
      say('再等一下，氧氣點剛好游出畫面了。')
      return
    }
    const shots = unique([...s.shots, s.kind])
    set({ ...s, shots, still: true })
    if (shots.length === 2) win('兩張都到手了！在最細的路口，紅血球一個一個通過。')
    else say('單列的紅血球和交換中的小分子都入鏡了。再換一個觀察對象。', 'ok')
  }
  return (
    <Quest
      title="找出紅血球排成單列的路口。放大後拍下魚尾和人體組織各一次氣體交換。"
      theme="heart"
      foot="這裡只比較局部微血管。魚類與人類完整的循環路徑不同。氧的移動以藍色小點表示。"
    >
      <Board>
        <Scene h={310} label={selected + ' 紅血球動態示意'} color="#fce3ce" role="group">
          {range(15).map((i) => (
            <ellipse
              key={i}
              cx={(i * 97) % 690}
              cy={i % 2 ? 90 : 290}
              rx="43"
              ry="29"
              stroke="#e8b49b"
              strokeWidth="3"
              fill="#f9d0bc"
            />
          ))}
          {order.map((_val, i) => (
            <Chip
              key={i}
              y={40}
              x={133 + 196 * i}
              w={160}
              label={'路口 ' + ['甲', '乙', '丙'][i]}
              action={() => set({ ...s, focus: i, still: false })}
              active={s.focus === i}
            />
          ))}
          <g transform={s.power ? 'translate(-155 -90) scale(1.47)' : ''}>
            <path d="M-10 185H670" stroke="#c45d65" strokeWidth={z === 1 ? 47 : 120} />
            <path d="M-10 185H670" stroke="#ffe4d3" strokeWidth={z === 1 ? 36 : 101} />
            {range(z === 1 ? 11 : 24).map((n) => (
              <RBC
                key={n}
                x={((n * 66 + s.t * (z === 1 ? 6 : 12)) % 720) - 32}
                y={185 + (z === 1 ? 0 : [-28, -14, 13, 28][n % 4])}
                k={z === 1 ? 0.81 : 0.86}
                angle={z === 1 ? 0 : Math.sin(n) * 20}
                oxy={z !== 2}
              />
            ))}
            {z === 1 &&
              exchange &&
              [0, 1, 2].map((j) => (
                <g
                  key={j}
                  transform={'translate(' + (238 + j * 83) + ' ' + (185 + ((s.t % 30) - 9) * 5) + ')'}
                >
                  <circle r="6" fill="#5199bc" />
                  <circle cx="8" r="6" fill="#458aac" />
                </g>
              ))}
          </g>
          <text x="330" y="101" fontSize="19" textAnchor="middle">
            {z === 1 ? '一次一個' : z === 0 ? '從心臟方向流來' : '往心臟方向回流'} →
          </text>
          <text x="330" y="295" fontSize="19" textAnchor="middle">
            {s.kind ? '人體組織' : '魚的尾鰭'}
            {z === 1 && exchange ? ' · 氧正在移動' : ''}
          </text>
        </Scene>
      </Board>
      <Panel>
        <Choices
          items={['魚尾鰭', '人體組織'].map((a, i) => a + (s.shots.includes(i) ? ' ✓' : ''))}
          value={s.kind}
          onChange={(kind) => set({ ...s, kind, still: false, power: false })}
        />
        <Row>
          <Btn active={s.power} onClick={() => set({ ...s, power: !s.power })}>
            <ZoomIn size={18} />
            放大
          </Btn>
          <Btn onClick={() => set({ ...s, still: !s.still })}>{s.still ? '讓血液流動' : '定格'}</Btn>
          <Btn kind="main" onClick={shot}>
            <Camera size={17} />
            拍照
          </Btn>
        </Row>
        <div className="brief">點甲、乙或丙換一個路口。{s.shots.length} / 2 張</div>
      </Panel>
    </Quest>
  )
}
function Rhythm() {
  const { say, win, seed } = useGame(),
    [s, set] = usePlay({ t: 0, auto: true, speed: (seed - 1) % 2, delay: 30, done: [] as number[] })
  const beat = s.speed ? 30 : 45,
    beat2 = Math.round(beat * 0.38),
    target = s.speed ? 6 : 8
  useTick(s.auto, 22, () => {
    const t = (s.t + 1) % (3 * beat)
    if (t % beat === 0) chime('pulse')
    else if (t % beat === beat2) chime('second')
    set({ ...s, t })
  })
  function keep() {
    if (Math.abs(s.delay - target) > 1) {
      say(s.delay < target ? '腕部脈搏搶拍了！' : '腕部脈搏慢了幾格。', 'miss')
      return
    }
    const done = unique([...s.done, s.speed])
    set({ ...s, done, auto: false })
    if (done.length === 2) win('兩段都對上了。一組主要心音，對應腕部一次稍晚的脈動。')
    else say('合拍了！換個節奏，再對一次。', 'ok')
  }
  const drag = s.delay,
    spacing = 177,
    px = (t: number) => 102 + (t / beat) * spacing
  const bumps = (t: number) => Array.from({ length: 7 }, (_, i) => px(t + (i - 2) * beat))
  return (
    <Quest
      title="把腕部脈搏的波峰推到錄音留下的黃點。集齊兩種節奏的三拍合奏。"
      theme="heart"
      foot="示意錄音，每個週期標出兩個主要心音和一次腕部脈搏。實際聲音、脈波形狀與延遲因人而異。"
    >
      <Board>
        <Scene h={314} label="心音、心室收縮和脈搏節奏軌" color="#fff9ef">
          {['心音', '心室收縮', '腕部脈搏'].map((n, i) => (
            <g key={i}>
              <rect
                x={91}
                y={20 + i * 93}
                width={548}
                height="82"
                fill={i === 1 ? '#f7e1d9' : '#ffedd8'}
                rx="10"
              />
              <text x="47" y={70 + i * 93} textAnchor="middle" fontSize="17">
                {n}
              </text>
              <path d={'M94 ' + (71 + i * 93) + 'H638'} stroke="#c99590" />
            </g>
          ))}
          <defs>
            <clipPath id="beat">
              <rect x="92" width="546" height="300" />
            </clipPath>
          </defs>
          <g clipPath="url(#beat)">
            {bumps(0)
              .filter((x) => x >= 90 && x < 600)
              .map((x, i) => (
                <g key={i}>
                  {[0, beat2].map((t, j) => (
                    <g key={j} transform={'translate(' + (x + (t * spacing) / beat) + ' 71)'}>
                      <path
                        d="M-11 0l4-12 3 22 4-38 4 47 4-29 4 10"
                        fill="none"
                        stroke={j ? '#8d5592' : '#ab3e44'}
                        strokeWidth="4"
                      />
                      <text x="12" y="-20" fontSize="17">
                        {j ? '答' : '咚'}
                      </text>
                    </g>
                  ))}
                  <rect x={x} y="141" width={(spacing * beat2) / beat} height="32" rx="8" fill="#de795e" />
                  <circle
                    cx={x + (target * spacing) / beat}
                    cy="221"
                    r="8"
                    fill="#ffcc35"
                    stroke="#a0630c"
                    strokeWidth="1.4"
                  />
                </g>
              ))}
            {bumps(drag).map((x, i) => (
              <path
                key={i}
                d={'M' + (x - 21) + ' 257q13 0 21-36q16 27 27 26l5-6q10 16 31 16'}
                stroke="#167965"
                strokeWidth="4"
                fill="none"
              />
            ))}
            <line x1={px(s.t)} x2={px(s.t)} y1="12" y2="296" stroke="#174b47" strokeWidth="3" />
          </g>
        </Scene>
      </Board>
      <Panel>
        <Choices
          items={['慢節奏', '快節奏'].map((n, i) => n + (s.done.includes(i) ? ' ✓' : ''))}
          value={s.speed}
          onChange={(speed) => set({ ...s, speed, t: 0, delay: 0, auto: true })}
        />
        <Slide
          name="脈搏向右移"
          value={s.delay}
          max={beat - 1}
          unit=" 格"
          onChange={(delay) => set({ ...s, delay })}
        />
        <Row>
          <Btn onClick={() => set({ ...s, auto: !s.auto })}>{s.auto ? '停拍' : '聽節拍'}</Btn>
          <Confirm onClick={keep}>合奏</Confirm>
        </Row>
      </Panel>
    </Quest>
  )
}
const tracker = ['血漿', '紅血球', '白血球', '血小板', '組織液', '淋巴']
const packages = [
  '溶在血液裡的養分',
  '從肺來的大部分氧',
  '巡邏的防禦細胞',
  '破洞旁的修補碎片',
  '離開微血管的部分液體',
  '從組織間回流的這部分液體',
]
function Tracing() {
  const { seed, win, say } = useGame(),
    [s, set] = usePlay({ selected: -1, n: 0, t: 0, auto: true })
  const order = [...shuffle([0, 1, 2, 3], seed * 710), 4, 5, 0],
    now = order[s.n],
    focus = s.selected
  useTick(s.auto, 110, () => set((q) => ({ ...q, t: (q.t + 1) % 100 })))
  const record = () => {
    if (focus !== now) {
      say(
        focus === 5
          ? '這條路會通往靜脈。'
          : focus === 4
            ? '這裡是細胞間的空間。'
            : '鏡頭對錯人了，查看這一層的線索。',
        'miss',
      )
      return
    }
    chime('shot')
    if (s.n === 6) {
      win('追完了！部分組織液進入淋巴管，最後回到靜脈血液。')
      return
    }
    set({ ...s, n: s.n + 1, selected: -1 })
    say('找到' + tracker[now] + '，繼續追蹤。', 'ok')
  }
  return (
    <Quest
      title="尋找每份委託的主角。切換跟拍層，沿著血液與淋巴找回失物。"
      theme="heart"
      foot="不同血球大小與數量是示意。血小板是細胞碎片，除血小板外還有其他凝血成分參與修補。"
    >
      <Board>
        <Scene label="血管、組織細胞和淋巴回流" h={336} color="#fae2d6">
          <rect
            x="-10"
            y="31"
            width="690"
            height="121"
            fill={focus === 0 ? '#ffe778' : '#ffe3a1'}
            stroke="#c65c60"
            strokeWidth="9"
          />
          <path d="M465 31h43" stroke="#fae2d6" strokeWidth="15" />
          <g opacity={focus === -1 || focus === 1 ? 1 : 0.34}>
            {range(12).map((i) => (
              <RBC
                key={i}
                x={((i * 58 + s.t * 6.6) % 715) - 31}
                y={84 + Math.sin(i * 2) * 28}
                angle={i * 22}
                k={0.78}
              />
            ))}
          </g>
          <g
            transform={'translate(' + (100 + s.t * 4) + ' 93)'}
            opacity={focus === -1 || focus === 2 ? 1 : 0.46}
          >
            <circle r="36" fill="#f5f5f6" stroke="#b878ad" strokeWidth="3" />
            {range(3).map((i) => (
              <circle key={i} cx={i * 15 - 15} cy={i === 1 ? -7 : 6} r="12" fill="#804886" />
            ))}
          </g>
          <g opacity={focus === -1 || focus === 3 ? 1 : 0.35}>
            {range(13).map((i) => (
              <ellipse
                key={i}
                cx={463 + ((i * 13) % 52)}
                cy={25 + ((i * 7) % 19)}
                rx="8"
                ry="6"
                fill="#b48358"
                stroke="#784334"
              />
            ))}
          </g>
          {range(6).map((i) => (
            <Cell key={i} x={49 + i * 110} y={206 + (i % 2) * 12} scale={0.76} />
          ))}
          <path
            d="M50 301H628V145"
            stroke={focus === 5 ? '#238957' : '#72bb90'}
            strokeWidth="32"
            strokeLinejoin="round"
            fill="none"
            strokeLinecap="round"
          />
          <Arrow x={124} y={138} toX={117} toY={271} color="#478598" dash />
          <Arrow x={275} y={262} toX={275} toY={300} color="#478598" />
          <Arrow x={518} y={301} toX={588} toY={301} color="white" />
          <Arrow x={628} y={198} toX={628} toY={135} color="#1d664f" />
          {(focus === 4 || focus === 5) &&
            range(8).map((i) => (
              <circle
                key={i}
                cx={focus === 5 ? 67 + ((i * 86 + s.t * 6) % 550) : 20 + i * 81}
                cy={focus === 5 ? 301 : 253}
                r="7"
                fill="#87eaf4"
                stroke="#3e8093"
                strokeWidth="2"
              />
            ))}
          <text x="85" y="308" fontSize="20" fill="#063e32">
            淋巴管
          </text>
          <text x="567" y="24" fontSize="18">
            靜脈端
          </text>
        </Scene>
      </Board>
      <Panel>
        <Notebook title={'委託 ' + (s.n + 1) + ' / 7'}>
          {s.n === 6 ? '淋巴管送回靜脈後，液體加入哪一層？' : packages[now]}
        </Notebook>
        <Inventory items={tracker} value={focus} onChange={(selected) => set({ ...s, selected })} />
        {focus >= 0 && (
          <div className="brief">
            {
              [
                '金黃色的液體',
                '紅色雙凹圓盤',
                '有核的巡邏員',
                '聚在破口的小碎片',
                '細胞間的液體',
                '沿著淋巴管流動',
              ][focus]
            }
          </div>
        )}
        <Row>
          <Btn onClick={() => set({ ...s, auto: !s.auto })}>{s.auto ? '停格' : '流動'}</Btn>
          <Btn kind="main" onClick={record} disabled={focus < 0}>
            <Camera size={17} />
            跟拍這一層
          </Btn>
        </Row>
      </Panel>
    </Quest>
  )
}
export default function A11() {
  const { a } = useGame()
  return a === 'a' ? <Delivery /> : a === 'b' ? <Capillaries /> : a === 'c' ? <Rhythm /> : <Tracing />
}
