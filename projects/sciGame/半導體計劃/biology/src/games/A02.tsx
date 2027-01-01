import { memo, useRef, useId } from 'react'
import { Camera, Crosshair, Search, PencilLine, Ruler } from 'lucide-react'
import {
  Quest,
  Board,
  Panel,
  Choices,
  Btn,
  Slide,
  Arrows,
  Row,
  Scene,
  useGame,
  usePlay,
  localPoint,
  useKeys,
} from './core'
import { clamp, range, dist, random, addOrRemove } from '../lib/math'
import { Daphnia, Cell } from './wildlife'
import { chime } from '../lib/sound'

const Tissue = memo(function Tissue() {
  const r = random(241)
  return (
    <>
      {range(99).map((i) => {
        const row = Math.floor(i / 9) - 5,
          col = (i % 9) - 4
        const x = col * 66 + (row % 2) * 28,
          y = row * 36
        return (
          <g key={i} transform={'translate(' + x + ',' + y + ')'}>
            <rect
              x="-32.5"
              y="-17.7"
              width="65"
              height="35.4"
              rx="4"
              stroke="#428797"
              strokeWidth="1.8"
              fill={['#a9e1df', '#9bd5e5', '#b0e1f3', '#a3dce8'][i % 4]}
            />
            <rect x="-29" y="-14" width="58" height="28" rx="3" stroke="#e0f5eb" fill="none" opacity=".8" />
            <ellipse cx={r() * 38 - 19} cy={r() * 14 - 7} rx="7.1" ry="5" fill="#7b81aa" stroke="#395b81" />
            {range(8).map((n) => (
              <circle
                key={n}
                cx={r() * 56 - 28}
                cy={r() * 26 - 13}
                r={r() * 1.5 + 0.75}
                fill="#369092"
                opacity=".43"
              />
            ))}
          </g>
        )
      })}
    </>
  )
})
function PhotoScale() {
  const { seed, say, win } = useGame(),
    [s, set] = usePlay({ a: 0, b: 0, match: false })
  const bigA = seed % 2 === 0,
    sizes = bigA ? [34, 25] : [24, 32],
    scales = s.match ? [5, 5] : bigA ? [4, 6.4] : [6.4, 4]
  function put(i: number, n: number) {
    set({ ...s, [i ? 'b' : 'a']: n })
  }
  return (
    <Quest title="照片看起來一樣大嗎？把兩張標尺推到細胞左端，量好後挑出實際較長的細胞。">
      <Board>
        <Scene label="兩張有比例尺的細胞照片" color="#183e46" h={306}>
          {[0, 1].map((i) => {
            const w = sizes[i] * scales[i],
              x = 165 + 330 * i,
              unit = 10 * scales[i],
              delta = i ? s.b : s.a
            return (
              <g key={i}>
                <rect x={x - 150} y="15" width="300" height="275" rx="18" fill={i ? '#f5d8ca' : '#b1e5e2'} />
                <text x={x - 127} y="50" fontSize="25" fontWeight="700">
                  {i ? '乙' : '甲'}
                </text>
                <g transform={'translate(' + x + ' 132) scale(' + w / 104 + ')'}>
                  <ellipse
                    rx="52"
                    ry="25"
                    fill={i ? '#e78488' : '#65bcc5'}
                    stroke={i ? '#883945' : '#245d70'}
                    strokeWidth="2"
                  />
                  <circle cx="-19" r="12" fill="#755883" stroke="#4b4768" strokeWidth="2" />
                  <circle cx="-21" cy="-1" r="4" fill="#453452" />
                </g>
                <path
                  d={'M' + (x - w / 2) + ' 130V233 M' + (x + w / 2) + ' 130V233'}
                  stroke="#294553"
                  strokeDasharray="5 6"
                />
                <g transform={'translate(' + (x + delta) + ' 214)'}>
                  {range(5).map((j) => (
                    <g key={j}>
                      {j < 4 && delta + (j + 1) * unit < 149 && (
                        <path d={'M' + j * unit + ' 0h' + unit} stroke="#324843" strokeWidth="4" />
                      )}
                      {delta + j * unit < 149 && (
                        <path d={'M' + j * unit + '-8v16'} stroke="#324843" strokeWidth="4" />
                      )}
                    </g>
                  ))}
                  <text y="40" x={unit / 2} fontSize="18" textAnchor="middle">
                    每格 10 μm
                  </text>
                  <circle r="5" fill="#d95227" />
                </g>
              </g>
            )
          })}
        </Scene>
      </Board>
      <Panel>
        <Row>
          {['甲', '乙'].map((v, i) => (
            <Slide
              key={v}
              name={v + ' 標尺'}
              value={i ? s.b : s.a}
              min={-135}
              max={5}
              display={<Ruler size={18} />}
              onChange={(n) => put(i, n)}
            />
          ))}
        </Row>
        <Row>
          <Btn
            active={s.match}
            onClick={() => {
              const next = s.match ? (bigA ? [4, 6.4] : [6.4, 4]) : [5, 5]
              const v = [s.a, s.b].map((n, i) =>
                Math.abs(n + (sizes[i] * scales[i]) / 2) < 12 ? -Math.round((sizes[i] * next[i]) / 2) : n,
              )
              set({ ...s, match: !s.match, a: v[0], b: v[1] })
            }}
          >
            統一照片比例
          </Btn>
          {['甲', '乙'].map((v, i) => (
            <Btn
              key={i}
              kind="main"
              onClick={() => {
                if ([s.a, s.b].some((a, j) => Math.abs(a + (sizes[j] * scales[j]) / 2) > 11)) {
                  say('標尺起點還沒貼上兩條左虛線，試著滑動標尺。')
                  return
                }
                if (i === (bigA ? 0 : 1)) win('破案！甲約 ' + sizes[0] + ' μm、乙約 ' + sizes[1] + ' μm。')
                else say('再看看兩側的標尺各有多長。', 'miss')
              }}
            >
              {v}比較長
            </Btn>
          ))}
        </Row>
      </Panel>
    </Quest>
  )
}
function Scope() {
  const { a, seed, say, win } = useGame(),
    pond = a === 'd',
    focus = a === 'a',
    plant = seed % 2 === 1
  const dir = (seed - 1) % 4
  const target = [
    [-84, -72],
    [94, -62],
    [-94, 68],
    [91, 65],
  ][dir]
  const [s, set] = usePlay({
    x: pond ? target[0] * 0.27 : 0,
    y: pond ? target[1] * 0.22 : 0,
    power: pond ? 1 : 0,
    focus: focus ? 17 : 60,
    light: 68,
    shots: 0,
    scope: 0,
    draw: [] as number[],
    captured: false,
    help: false,
  })
  const clip = useId().replace(/:/g, ''),
    drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null)
  const tx = focus || pond ? 0 : target[0],
    ty = focus || pond ? 0 : target[1]
  const zoom = pond || focus ? [1, 1.7, 2.5][s.power] : [1, 2.5, 10][s.power]
  const px = (tx - s.x) * zoom,
    py = (ty - s.y) * zoom
  const correct = !focus || s.scope === (plant ? 1 : 2)
  const edge = plant ? [0, 2, 4] : [1, 2, 3]
  const dots = plant
    ? [
        [-54, -30],
        [20, -22],
        [54, 2],
        [-31, 12],
        [9, 37],
      ]
    : [
        [-16, 3],
        [0, -86],
        [50, 45],
        [-49, 46],
        [19, -20],
      ]
  function trace(i: number) {
    if (!sharp || !correct) return say('先裝好合適的鏡頭，把影像調清楚。')
    if (!edge.includes(i)) {
      say('這一點在標本裡面，找找最外緣。', 'miss')
      return
    }
    set({ ...s, draw: addOrRemove(s.draw, i) })
    say('')
  }
  const sharp = Math.abs(s.focus - 60) <= 8 && s.light > 26 && s.light < 94,
    hide = dist(px, py, 0, 0) > 163
  const move = (x: number, y: number) =>
    set((q) => ({
      ...q,
      x: clamp(q.x + (x * 10) / zoom, -165, 165),
      y: clamp(q.y + (y * 10) / zoom, -155, 155),
    }))
  const moveKeys = useKeys(move)
  function shoot() {
    chime('shot')
    set({ ...s, shots: s.shots + 1 })
    if (!correct)
      return say(
        plant ? '細胞很小，換一台適合看薄玻片的顯微鏡。' : '想看整隻昆蟲和它的表面，需要更大的立體視野。',
        'miss',
      )
    if (!sharp)
      return say(
        s.light < 27
          ? '光線太暗，影像很難辨認。'
          : s.light > 93
            ? '太亮了，輪廓快看不見了。'
            : '影像有些模糊，轉一轉焦距。',
        'miss',
      )
    if (pond) {
      if (s.power === 2 || dist(px, py, 0, 0) + 104 * zoom > 155)
        return say('只拍到局部，試著放大觀察範圍。', 'miss')
      set({ ...s, captured: true, shots: s.shots + 1 })
      win('拍到整隻水蚤！再放大看看眼睛，也可以到池塘找牠。')
    } else if (focus) {
      if (s.draw.length < 3) return say('影像清晰了！試著標出標本外緣的三個點。')
      if (hide || s.power > 0 || dist(px, py, 0, 0) > 47) return say('照片裁掉了標本邊緣，試試全景。', 'miss')
      win('找到標本了，照片和輪廓都很清楚！')
    } else {
      if (s.power !== 2) return say('委託人想要 400× 的照片。先把橘色目標移到十字中央。')
      if (hide || dist(px, py, 0, 0) > 73) return say('鏡頭撲了個空！退回低倍讓目標回到視野。', 'miss')
      win('找到它了！橘色標記安穩地留在高倍視野。', s.shots === 0 ? ['precise'] : [])
    }
  }
  const powers = pond || focus ? ['全景', '近看', '特寫'] : ['40×', '100×', '400×']
  const title = pond
    ? '這裡有隻水蚤！拍一張從觸角到尾端都在畫面裡的全身照。'
    : focus
      ? '替' + (plant ? '植物表皮薄片' : '立體的小甲蟲') + '裝好合適的鏡頭，調清楚，標出三個輪廓點再拍照。'
      : '找出橘色標記的細胞，把它移到正中央，換成 400× 拍照。'
  return (
    <Quest
      title={title}
      theme="ocean"
      foot={
        pond
          ? '水蚤是多細胞動物。切換特寫時，右側的方框會標出放大的部位。'
          : focus
            ? '虛擬儀器示意。實際操作請依老師的安全指引。'
            : '拖曳玻片或按方向鍵。複式顯微鏡下，影像移動方向與玻片相反。'
      }
    >
      <Board className="scope">
        <Scene
          h={370}
          label="顯微鏡視野，可以拖動玻片"
          onKeyDown={moveKeys}
          tabIndex={0}
          style={{ touchAction: 'none', cursor: 'grab' }}
          onPointerDown={(e) => {
            const p = localPoint(e)
            e.currentTarget.setPointerCapture(e.pointerId)
            drag.current = { x: p.x, y: p.y, ox: s.x, oy: s.y }
          }}
          onPointerMove={(e) => {
            if (!drag.current) return
            const p = localPoint(e),
              q = drag.current
            set({
              ...s,
              x: clamp(q.ox + (p.x - q.x) / zoom, -165, 165),
              y: clamp(q.oy + (p.y - q.y) / zoom, -155, 155),
            })
          }}
          onPointerUp={() => (drag.current = null)}
          onPointerCancel={() => (drag.current = null)}
          onLostPointerCapture={() => (drag.current = null)}
        >
          <defs>
            <clipPath id={clip}>
              <circle cx="266" cy="185" r="156" />
            </clipPath>
            <radialGradient id={clip + 'v'}>
              <stop offset=".8" stopColor="#123342" stopOpacity="0" />
              <stop offset="1" stopColor="#052e40" stopOpacity=".34" />
            </radialGradient>
          </defs>
          <rect width="660" height="370" fill="#183f47" />
          <circle cx="266" cy="185" r="172" fill="#0c242f" stroke="#86a9a7" strokeWidth="3" />
          {range(60).map((i) => (
            <path
              key={i}
              transform={'rotate(' + i * 6 + ' 266 185)'}
              d={'M266 16v' + (i % 5 ? 4 : 8)}
              stroke="#7fa4a5"
              strokeWidth={i % 5 ? 1 : 2}
            />
          ))}
          <g clipPath={'url(#' + clip + ')'}>
            <rect width="660" height="370" fill={pond ? '#abdedb' : '#e2efe1'} />
            <g
              style={{
                filter:
                  'blur(' +
                  Math.min(7, Math.abs(s.focus - 60) * 0.137) +
                  'px) brightness(' +
                  (0.36 + s.light * 0.0093) +
                  ')',
              }}
            >
              <g
                style={{
                  transform:
                    'translate(' +
                    (266 - s.x * zoom) +
                    'px,' +
                    (185 - s.y * zoom) +
                    'px) scale(' +
                    zoom +
                    ')',
                  transition: drag.current ? 'none' : 'transform .35s ease',
                }}
              >
                {pond ? (
                  <>
                    {range(22).map((i) => (
                      <ellipse
                        key={i}
                        cx={((i * 119) % 360) - 180}
                        cy={((i * 97) % 360) - 180}
                        rx="7"
                        ry="4"
                        fill="#78b752"
                        opacity=".7"
                      />
                    ))}
                    <Daphnia k={1.8} />
                  </>
                ) : focus ? (
                  <>
                    {plant ? (
                      <Cell x={0} y={0} scale={1.65} plant green />
                    ) : (
                      <g stroke="#25473b" strokeWidth="5" strokeLinecap="round">
                        {[-1, 1].flatMap((f) =>
                          [-1, 0, 1].map((d) => (
                            <path
                              key={f + ':' + d}
                              d={
                                'M' +
                                f * 20 +
                                ' ' +
                                d * 40 +
                                'l' +
                                f * 45 +
                                ' ' +
                                d * 17 +
                                'l' +
                                f * 16 +
                                ' 21'
                              }
                              fill="none"
                            />
                          )),
                        )}
                        <ellipse cy="-45" rx="39" ry="40" fill="#213637" />
                        <ellipse cy="14" rx="57" ry="67" fill="#df6340" />
                        <path d="M0-51V82" />
                        {range(6).map((i) => (
                          <circle
                            key={i}
                            cx={i % 2 ? 22 : -22}
                            cy={Math.floor(i / 2) * 33 - 21}
                            r="9"
                            fill="#243437"
                          />
                        ))}
                      </g>
                    )}
                    {sharp && correct && (
                      <g transform={plant ? 'scale(1.65)' : ''}>
                        {dots.map(([x, y], i) => (
                          <g
                            key={i}
                            transform={'translate(' + x + ' ' + y + ') scale(' + (plant ? 0.64 : 1) + ')'}
                          >
                            <circle
                              r="12"
                              stroke="#fff"
                              strokeWidth="1.8"
                              fill={s.draw.includes(i) ? '#038253' : '#244753'}
                            />
                            <text textAnchor="middle" y="5" fontSize="15" fill="white">
                              {String.fromCharCode(65 + i)}
                            </text>
                          </g>
                        ))}
                      </g>
                    )}
                    {s.draw.map((i) => (
                      <ellipse
                        key={i}
                        rx={plant ? 96 : 63}
                        ry={plant ? 69 : 89}
                        stroke="#ef8617"
                        strokeWidth="4"
                        pathLength="3"
                        strokeDasharray="1 2"
                        strokeDashoffset={-edge.indexOf(i)}
                        fill="none"
                      />
                    ))}
                  </>
                ) : (
                  <>
                    <Tissue />
                    <g transform={'translate(' + tx + ' ' + ty + ')'}>
                      <circle r="9" fill="#fc8d32" stroke="#993e17" strokeWidth="1.6" />
                      <circle cx="-2" cy="-2" r="3" fill="#fff3c7" />
                      <circle r="15" fill="none" stroke="#f37324" strokeWidth="2" strokeDasharray="8 5" />
                    </g>
                  </>
                )}
              </g>
            </g>
            <circle cx="266" cy="185" r="156" fill={'url(#' + clip + 'v)'} />
            <path d="M233 185h22m22 0h22M266 152v22m0 22v22" stroke="#173b3d" strokeWidth="2.5" />
            <circle
              cx="266"
              cy="185"
              r="11"
              fill="none"
              stroke="#244340"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
          </g>
          <g fill="#d0e9e0" fontSize="19" textAnchor="middle">
            <text x="535" y="65">
              鏡頭視野
            </text>
            <text x="535" y="102" fontSize="30" fill="#fff4ad" fontWeight="bold">
              {powers[s.power]}
            </text>
            {pond ? (
              <>
                <Daphnia x={535} y={193} k={1.25} />
                <rect
                  x={535 - 67 / zoom + s.x * 0.66}
                  y={193 - 67 / zoom + s.y * 0.66}
                  width={134 / zoom}
                  height={134 / zoom}
                  stroke="white"
                  fill="none"
                  strokeDasharray="5 3"
                />
              </>
            ) : (
              <>
                <circle cx="535" cy="186" r="60" stroke="#619d9a" fill="#14383d" strokeWidth="2" />
                <circle cx="535" cy="186" r={60 / zoom} stroke="#aff9d5" fill="#528877" />
                {!focus && s.help && (
                  <circle cx={535 + (tx - s.x) * 0.36} cy={186 + (ty - s.y) * 0.36} r="6" fill="#ffaf53" />
                )}
              </>
            )}
            <text x="535" y="281" fontSize="17">
              {focus
                ? '標本觀察'
                : pond
                  ? '局部定位'
                  : hide
                    ? '目標離開視野'
                    : dist(px, py, 0, 0) <= 7.3 * zoom
                      ? '目標已置中'
                      : '橘點是目標'}
            </text>
            <text x="535" y="312" fill="#b8d9ce" fontSize="17">
              {!pond && !focus ? '10× 目鏡 × ' + [4, 10, 40][s.power] + '×' : sharp ? '輪廓清楚' : '調整焦距'}
            </text>
          </g>
        </Scene>
      </Board>
      <Panel>
        {focus && (
          <Choices
            name="顯微鏡"
            value={s.scope - 1}
            items={['裝複式鏡頭', '裝解剖鏡頭']}
            onChange={(n) => set({ ...s, scope: n + 1 })}
          />
        )}
        <Row>
          <Choices
            name="倍率"
            items={powers}
            value={s.power}
            onChange={(n) => {
              set({ ...s, power: n })
              say('')
            }}
          />
          {!focus && !pond && <Arrows move={move} />}
          {!focus && !pond && (
            <Btn active={s.help} onClick={() => set({ ...s, help: !s.help })}>
              <Search size={16} />
              定位提示
            </Btn>
          )}
          <Btn onClick={() => set({ ...s, x: 0, y: 0, power: 0 })}>
            <Crosshair size={17} />
            回原位
          </Btn>
        </Row>
        <Row>
          <Slide name="焦距" value={s.focus} onChange={(n) => set({ ...s, focus: n })} />
          {focus && <Slide name="光量" value={s.light} onChange={(n) => set({ ...s, light: n })} />}
          {focus && (
            <div className="ctrl-row" style={{ width: '100%' }}>
              <PencilLine size={17} />
              外緣 {s.draw.length}/3
              <Choices items={['A', 'B', 'C', 'D', 'E']} value={s.draw} onChange={trace} />
            </div>
          )}
          <Btn kind="main" onClick={shoot}>
            <Camera size={19} />
            拍照
          </Btn>
        </Row>
      </Panel>
    </Quest>
  )
}
export default function Microscope() {
  const { a } = useGame()
  return a === 'c' ? <PhotoScale /> : <Scope />
}
