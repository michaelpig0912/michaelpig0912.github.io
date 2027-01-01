import { Camera, Sun, Moon } from 'lucide-react'
import {
  Quest,
  Board,
  Panel,
  Scene,
  Btn,
  Choices,
  Slide,
  Row,
  Trail,
  useGame,
  usePlay,
  useTick,
  Chip,
  Arrow,
  Notebook,
} from './core'
import { Cell, FishArt } from './wildlife'
import { range, unique } from '../lib/math'

function Lungs({ inward, lift }: { inward: number; lift: number }) {
  const area = (inward + lift) / 20,
    r = 58 + area * 25,
    h = 98 + area * 22
  return (
    <g transform="translate(317 177)" strokeLinejoin="round" strokeLinecap="round">
      <path
        d={
          'M-150-95Q-217 19-155 ' +
          (70 + inward * 5) +
          'Q0 ' +
          (36 + inward * 9) +
          ' 155 ' +
          (70 + inward * 5) +
          'Q217 19 150-95Q0-138-150-95Z'
        }
        fill="#fff7dc"
        stroke="#a2755a"
        strokeWidth="4"
      />
      <path d="M0-154v98M0-68l-72 51M0-68l72 51" fill="none" stroke="#8abaa7" strokeWidth="18" />
      {[-1, 1].map((i) => (
        <g key={i} transform={'scale(' + i + ' 1)'}>
          <ellipse
            cx="91"
            cy={-8 + inward * 2}
            rx={r}
            ry={h}
            fill="#ed9d99"
            fillOpacity=".81"
            stroke="#bd6060"
            strokeWidth="4"
          />
          <path
            d="M15-54L105-5M58-33l34-30M71-22l27 84M88 10l38 12"
            stroke="#bd6060"
            strokeWidth="6"
            fill="none"
          />
          {range(5).map((j) => (
            <path
              key={j}
              d={
                'M118 ' +
                (-71 + j * 31) +
                'q' +
                (89 + lift) +
                ' ' +
                (-4 - lift * 3) +
                ' ' +
                (68 + lift) +
                ' ' +
                (16 - 3 * lift)
              }
              fill="none"
              stroke="#ad8259"
              strokeWidth="8"
            />
          ))}
        </g>
      ))}
      <path
        d={'M-170 ' + (87 + inward * 4) + 'Q0 ' + (12 + inward * 12) + ' 170 ' + (87 + inward * 4)}
        stroke="#ad4058"
        strokeWidth="18"
        fill="none"
      />
    </g>
  )
}
function Mechanics() {
  const { win, say } = useGame()
  const [s, set] = usePlay({
    d: 4,
    r: 4,
    delta: 0,
    moving: false,
    shots: [] as number[],
    view: 0,
    zoom: false,
    samples: [] as number[],
  })
  const vol = s.d + s.r
  useTick(s.moving, 1100, () => set({ ...s, moving: false }))
  function move(d: number, r: number) {
    const delta = d + r - vol
    if (delta) set({ ...s, d, r, delta, moving: true })
  }
  function snap() {
    if (s.view === 0) {
      if (vol > 4 && vol < 16) return say('肋骨和橫膈還沒一起到位，試著讓胸腔再變大或變小。')
      if ((vol >= 16 && s.delta <= 0) || (vol <= 4 && s.delta >= 0))
        return say('胸腔大小和變化方向得一起看。試著由小變大拍吸氣、由大變小拍呼氣。', 'miss')
      const shots = unique([...s.shots, Number(s.delta > 0)])
      set({ ...s, shots })
      if (shots.length === 2) say('兩種動作都留下了，放大看看魚和昆蟲。', 'ok')
      else say(vol > 10 ? '吸氣鏡頭拍到了。換個方向。' : '呼氣鏡頭拍到了，看看吸氣。', 'ok')
      return
    }
    if (!s.zoom) return say('放大後才能看到細小的交換表面。')
    if (s.shots.length < 2) return say('相簿裡還缺胸腔吸氣、呼氣的鏡頭。')
    const samples = unique([...s.samples, s.view])
    set({ ...s, samples })
    if (samples.length === 2) win('魚鰓的薄片和昆蟲氣管末端都讓氣體更容易交換。')
    else say('交換面入鏡，換另一位乘客。', 'ok')
  }
  return (
    <Quest
      title="拉動肋骨與橫膈，拍齊吸氣和呼氣。再把魚鰓和昆蟲氣管的交換面放大拍下來。"
      theme="ocean"
      foot="胸腔只表現兩個主要動作和相對空間變化，箭頭表示本次調整引起的氣流，停下後可拍下剛才的動作。交換面薄、濕潤，有利氣體擴散。"
    >
      <Board>
        <Scene label="胸腔與其他交換構造比較" h={362} color="#dfeff1">
          {s.view === 0 ? (
            <>
              <Lungs inward={s.d} lift={s.r} />
              <text fontSize="21" x="330" y="347" textAnchor="middle">
                胸腔空間 {vol}　·　{s.delta > 0 ? '剛才增大' : s.delta < 0 ? '剛才減小' : '等待調整'}
              </text>
              {s.moving && (
                <Arrow
                  x={355}
                  y={s.delta > 0 ? 15 : 85}
                  toX={355}
                  toY={s.delta > 0 ? 85 : 15}
                  color="#28779b"
                  width={7}
                />
              )}
              <text fontSize="19" x="383" y="49">
                {s.moving ? (s.delta > 0 ? '氣流入' : '氣流出') : '靜止'}
              </text>
            </>
          ) : s.view === 1 ? (
            <>
              <FishArt x={292} y={160} k={7} />
              <circle cx="234" cy="153" r="56" stroke="#eaf9ff" strokeWidth="5" fill="none" />
              {s.zoom && (
                <g transform="translate(475 158)">
                  <circle r="130" fill="#fff9d7" stroke="#45768c" strokeWidth="6" />
                  {range(12).map((i) => (
                    <path
                      key={i}
                      d={'M-71 ' + (-81 + 15 * i) + 'q90 24 148 3'}
                      stroke="#c66065"
                      strokeWidth="9"
                      fill="none"
                    />
                  ))}
                </g>
              )}
              <text x="330" y="332" textAnchor="middle" fontSize="21">
                {s.zoom ? '鰓上的細薄構造增加接觸水的面積' : '魚鰓 · 近看鰓蓋附近'}
              </text>
            </>
          ) : (
            <>
              <ellipse cx="308" cy="174" rx="205" ry="105" stroke="#715026" strokeWidth="5" fill="#ebc966" />
              {range(6).map((i) => (
                <g key={i} transform={'translate(' + (156 + i * 58) + ' 200)'}>
                  <circle r={s.zoom ? 13 : 7} fill="#5b4426" />
                  {s.zoom && (
                    <path
                      d="M0 0V-60m0 33 -23-19m23-8 14-13M0-60l-21-31m21 31 4-32"
                      fill="none"
                      stroke="#467f92"
                      strokeWidth="6"
                    />
                  )}
                </g>
              ))}
              <text x="330" y="324" fontSize="21" textAnchor="middle">
                {s.zoom ? '空氣經氣門和分支氣管靠近組織' : '昆蟲腹部 · 找找氣門'}
              </text>
            </>
          )}
        </Scene>
      </Board>
      <Panel>
        <Choices
          items={['胸腔', '魚鰓', '昆蟲氣管'].map(
            (n, i) => n + ((i === 0 ? s.shots.length === 2 : s.samples.includes(i)) ? ' ✓' : ''),
          )}
          value={s.view}
          onChange={(view) => set({ ...s, view, zoom: false })}
        />
        {s.view === 0 ? (
          <>
            <Slide name="橫膈下降" value={s.d} max={10} onChange={(d) => move(d, s.r)} />
            <Slide name="肋骨上抬" value={s.r} max={10} onChange={(r) => move(s.d, r)} />
            <div>
              呼氣 {s.shots.includes(0) ? '✓' : '○'}　吸氣 {s.shots.includes(1) ? '✓' : '○'}
            </div>
          </>
        ) : (
          <Btn active={s.zoom} onClick={() => set({ ...s, zoom: !s.zoom })}>
            放大交換面
          </Btn>
        )}
        <Btn kind="main" onClick={snap}>
          <Camera size={17} />
          拍下來
        </Btn>
      </Panel>
    </Quest>
  )
}
const stations = ['肺泡', '肺部血液', '組織血液', '細胞']
function Tickets() {
  const { seed, win, say } = useGame(),
    [s, set] = usePlay({ gas: (seed - 1) % 2, n: 0, done: [] as number[], ref: -1 })
  const path = s.gas ? [3, 2, 1, 0] : [0, 1, 2, 3],
    at = path[s.n]
  const move = (i: number) => {
    if (s.n >= 3) return
    if (path[s.n + 1] !== i) return say('這張票暫時到不了那一站。比一比氣體在哪側較多。', 'miss')
    const n = s.n + 1,
      done = n === 3 ? unique([...s.done, s.gas]) : s.done
    set({ ...s, n, done })
    if (n === 3)
      say(done.length === 2 ? '兩張票用完了！替呼出氣找一個對照。' : '這一張票到站，換另一種氣體。', 'ok')
  }
  return (
    <Quest
      title="各用一張氧氣和二氧化碳車票，點下一站追到另一端。再找出呼出氣的對照樣本。"
      theme="sky"
      foot="箭頭表示主要淨移動方向，圖中兩段血液之間省略心臟。氣體比例隨狀態而變化，畫面只比較相對多寡。"
    >
      <Board>
        <Scene label="氣體交換及運輸路線圖" role="group" h={328} color="#dff0ed">
          <path d="M96 155H565" stroke="#fffbec" strokeWidth="58" strokeLinecap="round" />
          <rect
            x="179"
            y="87"
            width="308"
            height="121"
            rx="55"
            fill="#edada3"
            stroke="#a85153"
            strokeWidth="4"
          />
          {range(8).map((i) => (
            <ellipse key={i} cx={210 + i * 34} cy={i % 2 ? 174 : 127} rx="18" ry="12" fill="#c64949" />
          ))}
          {range(6).map((i) => (
            <circle
              key={i}
              cx={89 + Math.cos(i * 1.05) * 35}
              cy={145 + Math.sin(i * 1.05) * 41}
              r="36"
              fill="#deeeff"
              stroke="#4b8db3"
              strokeWidth="3"
            />
          ))}
          <Cell x={568} y={152} scale={1.34} />
          {stations.map((v, i) => (
            <Chip
              key={v}
              x={84 + i * 164}
              y={256}
              w={148}
              label={v}
              action={() => move(i)}
              active={path.slice(0, s.n + 1).includes(i)}
            />
          ))}
          <g
            style={{
              transform: 'translate(' + (84 + 164 * at) + 'px, 145px)',
              transition: 'transform .4s ease',
            }}
          >
            <circle r="34" fill={s.gas ? '#694878' : '#266d92'} stroke="white" strokeWidth="4" />
            <text textAnchor="middle" y="9" fontSize="22" fill="white">
              {s.gas ? 'CO₂' : 'O₂'}
            </text>
          </g>
          <text textAnchor="middle" x="330" y="47" fontSize="21">
            {s.gas ? '細胞產生二氧化碳，送往肺泡' : '肺泡的氧進入血液，送往組織'}
          </text>
        </Scene>
      </Board>
      <Panel>
        <Choices
          items={['氧氣票', '二氧化碳票'].map((t, i) => t + (s.done.includes(i) ? ' ✓' : ''))}
          value={s.gas}
          onChange={(gas) => set({ ...s, gas, n: 0 })}
        />
        <Notebook title="目前路線">
          {path
            .slice(0, s.n + 1)
            .map((i) => stations[i])
            .join(' → ')}
        </Notebook>
        {s.done.length === 2 && (
          <>
            <span>與呼出氣比較，選一個對照。</span>
            <Choices
              items={['等量吸入氣', '另一口呼出氣', '較少的吸入氣']}
              value={s.ref}
              onChange={(ref) => {
                set({ ...s, ref })
                if (!ref) win('呼出氣測到較多二氧化碳，氧氣較少，仍然含有氧氣。')
                else say('選起點的空氣，兩份氣體的量要相同。', 'miss')
              }}
            />
            {s.ref === 0 && (
              <Notebook title="氣體檢測紀錄">
                吸入氣　氧較多，二氧化碳較少
                <br />
                呼出氣　仍有氧，二氧化碳較多
              </Notebook>
            )}
          </>
        )}
      </Panel>
    </Quest>
  )
}
function Night() {
  const { say, win } = useGame(),
    [s, set] = usePlay({ control: -1, cell: 0, dark: false, track: -1, done: [] as number[] })
  function look(i: number) {
    if (!s.dark) return say('還是白天，先關燈追查入夜的情況。')
    if (i !== 1) {
      set({ ...s, track: i })
      return say(i === 0 ? '這是光合作用的場所，現在關燈了。' : '這裡儲存遺傳資訊。', 'miss')
    }
    const done = unique([...s.done, s.cell])
    set({ ...s, done, track: i })
    if (done.length === 3 && s.control === 0)
      win('葉、根和動物細胞都拍到了！入夜後，細胞仍消耗養分釋放能量。')
    else say('在粒線體找到釋放能量的線索。', 'ok')
  }
  return (
    <Quest
      title="先替發芽種子的二氧化碳紀錄選一組對照，再拍下三種細胞入夜後仍在工作的釋能場所。"
      theme="night"
      foot="虛擬紀錄只追蹤有氧呼吸的主要角色。細胞呼吸包含多個階段，圖中省略細胞質中的步驟。"
    >
      <Board>
        <Scene label="細胞與放大的粒線體示意" h={265} color={s.dark ? '#243d58' : '#efefc8'}>
          <Cell x={193} y={135} plant={s.cell !== 0} green={s.cell === 2} scale={2.7} />
          <path d="M258 175L406 99M272 189L405 205" stroke="#e99745" strokeWidth="4" strokeDasharray="5 7" />
          <circle cx="500" cy="132" r="110" fill="#fff6d7" stroke="#eda757" strokeWidth="5" />
          <ellipse cx="500" cy="133" rx="87" ry="49" fill="#faaf57" stroke="#a05029" strokeWidth="3" />
          <path
            d="M426 136q14-75 25-1t21 0t21 0t21 0t21 0t21 0t18 1"
            fill="none"
            stroke="#a4552a"
            strokeWidth="5"
          />
          {s.track === 1 && (
            <text x="500" y="214" textAnchor="middle" fontSize="19">
              可用能量
            </text>
          )}
        </Scene>
        {s.control >= 0 && (
          <Trail
            lines={[
              { label: '發芽種子 CO₂', values: [10, 19, 34, 42, 61] },
              { label: '對照', values: s.control === 0 ? [10, 11, 10, 11, 10] : [21, 40, 50, 70, 99] },
            ]}
            max={100}
            h={140}
            xLabel="相同觀察時間"
          />
        )}
      </Board>
      <Panel>
        <Choices
          items={['同條件空容器', '另一次不同條件']}
          value={s.control}
          onChange={(control) => {
            set({ ...s, control })
            say(!control ? '空容器的紀錄可以用來比較。' : '兩段起點不同，無法確認差異。')
          }}
        />
        <Row>
          <Btn active={s.dark} onClick={() => set({ ...s, dark: !s.dark, track: -1 })}>
            {s.dark ? <Moon size={17} /> : <Sun size={17} />}
            {s.dark ? '開燈' : '關燈'}
          </Btn>
        </Row>
        <Choices
          items={['動物細胞', '根細胞', '葉肉細胞'].map((n, i) => n + (s.done.includes(i) ? ' ✓' : ''))}
          value={s.cell}
          onChange={(cell) => set({ ...s, cell, track: -1 })}
        />
        <Choices
          items={['葉綠體', '粒線體', '細胞核']}
          disabled={s.cell === 2 ? [] : [0]}
          value={s.track}
          onChange={look}
        />
        {s.done.length === 3 && s.control !== 0 && <small>補上正確的種子對照，再拍一張粒線體。</small>}
      </Panel>
    </Quest>
  )
}
export default function A16() {
  const { a } = useGame()
  return a === 'a' ? <Mechanics /> : a === 'b' ? <Tickets /> : <Night />
}
