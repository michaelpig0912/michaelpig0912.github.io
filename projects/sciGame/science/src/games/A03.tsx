import { Camera, ZoomIn } from 'lucide-react'
import {
  Quest,
  Board,
  Panel,
  Scene,
  Btn,
  Choices,
  Stat,
  Row,
  Confirm,
  useGame,
  usePlay,
  Chip,
  Arrow,
  Notebook,
  Inventory,
} from './core'
import { Cell, Seedling } from './wildlife'
import { range, shuffle, unique, addOrRemove } from '../lib/math'

const overlays = ['細胞核', '細胞質', '細胞膜', '細胞壁']
function Portrait() {
  const { win, say, seed } = useGame(),
    [s, set] = usePlay({
      plant: seed % 2 === 0,
      layer: [] as number[],
      edge: false,
      trace: -1,
      done: [] as number[],
    })
  const ok = [0, 1, 2, ...(s.plant ? [3] : [])],
    has = (n: number) => s.layer.includes(n)
  const shape = s.plant ? 'M-101-66H101V66H-101Z' : 'M-99-10Q-74-76-13-62Q74-69 99 3Q68 79 6 60Q-99 74-99-10Z'
  function submit() {
    if (ok.some((v) => !has(v)) || s.layer.length !== ok.length)
      return say(has(3) && !s.plant ? '外層多出一個方形硬框。' : '疊圖還缺一層，看看共通的構造。', 'miss')
    if (s.trace !== Number(s.plant)) return say('把描邊線貼在照片輪廓上，不必猜測看不清楚的細節。', 'miss')
    if (s.plant && !s.edge) return say('細胞膜和壁靠得很近。照片裡真的分得開嗎？')
    const done = unique([...s.done, Number(s.plant)])
    set({ ...s, done })
    if (done.length === 2) win('兩張圖層都修好了！核、質、膜兩者都有，植物還有細胞壁。')
    else say('照片已存，接著換一張標本。', 'ok')
  }
  return (
    <Quest
      title="輪流替兩張觀察圖描邊，疊回模型構造，標記看不清楚的地方。"
      theme="sky"
      foot="觀察圖是示意。植物表皮以洋蔥鱗葉內表皮為例，細胞膜可能緊貼細胞壁。未呈現所有胞器。"
    >
      <Board>
        <Scene label="左側觀察圖與右側彩色模型" color="#c6e5ec" h={340}>
          {[0, 1].map((i) => (
            <g key={i} transform={'translate(' + (165 + i * 330) + ' 166)'}>
              <rect x="-154" y="-154" width="308" height="316" rx="18" fill={i ? '#fff8ea' : '#e1f0ff'} />
              <text textAnchor="middle" fontSize="22" y="-100">
                {i ? '模型疊圖' : '玻片觀察圖'}
              </text>
              <g transform="scale(1.29)">
                {i ? (
                  <>
                    {has(3) && (
                      <rect
                        x="-105"
                        y="-70"
                        width="210"
                        height="140"
                        rx="4"
                        stroke="#59843c"
                        strokeWidth="8"
                        fill="none"
                      />
                    )}
                    <path
                      d={shape}
                      fill={has(1) ? '#f5d889' : 'none'}
                      stroke={has(2) ? '#097663' : '#9fafa5'}
                      strokeWidth={has(2) ? 3 : 1}
                      strokeDasharray={has(2) ? undefined : '4 4'}
                    />
                    {has(0) && (
                      <g transform={'translate(' + (s.plant ? -47 : 0) + ' 7)'}>
                        <circle r="24" stroke="#925ca0" fill="#bc8fc9" strokeWidth="4" />
                        <circle cx={-5} r="8" fill="#683b80" />
                      </g>
                    )}
                  </>
                ) : (
                  <>
                    <path d={shape} stroke="#5487a1" strokeWidth={s.plant ? 5 : 3} fill="#bcd8e9" />
                    {range(42).map((n) => (
                      <circle
                        key={n}
                        cx={((n * 87) % 162) - 81}
                        cy={((n * 55) % 79) - 39}
                        r={1.2 + (n % 3) * 0.4}
                        fill="#85a9cf"
                      />
                    ))}
                    <ellipse
                      cx={s.plant ? -47 : 0}
                      cy="7"
                      rx="23"
                      ry="20"
                      fill="#6c86b7"
                      stroke="#4f6595"
                      strokeWidth="2"
                    />
                    {s.trace !== -1 &&
                      (s.trace === 1 ? (
                        <rect
                          x="-101"
                          y="-66"
                          width="202"
                          height="132"
                          fill="none"
                          stroke="#e57123"
                          strokeWidth="4"
                          strokeDasharray="8 4"
                        />
                      ) : (
                        <path
                          d="M-99-10Q-74-76-13-62Q74-69 99 3Q68 79 6 60Q-99 74-99-10Z"
                          fill="none"
                          stroke="#e57123"
                          strokeWidth="4"
                          strokeDasharray="8 4"
                        />
                      ))}
                  </>
                )}
              </g>
              <text y="132" fontSize="19" textAnchor="middle">
                {i ? s.layer.length + ' 層構造' : s.plant ? '洋蔥鱗葉表皮' : '口腔上皮'}
              </text>
            </g>
          ))}
        </Scene>
      </Board>
      <Panel>
        <Choices
          items={['口腔上皮', '洋蔥表皮'].map((a, i) => a + (s.done.includes(i) ? ' ✓' : ''))}
          value={Number(s.plant)}
          onChange={(n) => set({ ...s, plant: !!n, trace: -1, edge: false })}
        />
        <Choices
          items={['描不規則形', '描方格']}
          value={s.trace}
          onChange={(trace) => set({ ...s, trace })}
        />
        <Inventory
          items={overlays}
          value={s.layer}
          onChange={(n) => set({ ...s, layer: addOrRemove(s.layer, n) })}
        />
        {s.plant && (
          <Btn active={s.edge} onClick={() => set({ ...s, edge: !s.edge })}>
            把膜和壁標為難分辨
          </Btn>
        )}
        <Confirm onClick={submit}>存下這張</Confirm>
      </Panel>
    </Quest>
  )
}
function ColorHunt() {
  const { seed, say, win } = useGame(),
    [s, set] = usePlay({ part: (seed - 1) % 3, shots: [] as number[], zoom: false, ref: false })
  const green = s.part === 1
  const film = (type: number) => {
    if (!s.zoom) return say('像點太小，放大再找找。')
    if (green !== (type === 0))
      return say(
        green ? '細胞邊緣，還有幾顆橢圓的小東西。' : '這裡沒有看到綠色小顆粒，再看其他部位。',
        'miss',
      )
    const shots = unique([...s.shots, s.part])
    set({ ...s, shots })
    if (shots.length === 3 && s.ref) win('同株植物拍齊了。能看見細胞壁，卻不一定找到葉綠體。')
    else
      say(
        shots.length === 3 ? '三張拍齊了。疊上細胞壁模型，看看共同特徵。' : '照片入袋！再點另一個部位。',
        'ok',
      )
  }
  return (
    <Quest
      title="點植株切換玻片。留下有、沒有拍到綠色顆粒的紀錄，疊圖比對同株的細胞壁。"
      theme="leaf"
      foot="葉片表皮取一般表皮細胞，不含保衛細胞。觀察不到顆粒不能證明所有該部位的細胞都沒有葉綠體。"
    >
      <Board>
        <Scene h={348} label="根、葉肉與葉片表皮顯微示意" role="group" color="#e1f3e1">
          <rect x="0" y="242" width="283" height="106" fill="#dcb486" />
          <path d="M107 248Q145 164 99 60" stroke="#549058" fill="none" strokeWidth="12" />
          <path d="M109 254l-37 61m31-43 23 53m-26-57 -53 2m52 10 -6 42" stroke="#f6ebc3" strokeWidth="6" />
          <Seedling x={107} y={96} k={2.6} />
          <Seedling x={119} y={184} k={2.1} />
          {['根部', '葉肉', '葉片表皮'].map((x, i) => (
            <Chip
              key={i}
              x={205}
              y={[284, 165, 57][i]}
              w={133}
              label={x}
              active={s.part === i}
              action={() => set({ ...s, part: i })}
            />
          ))}
          <circle cx="463" cy="174" r="161" fill="#173f39" />
          <defs>
            <clipPath id="scope-3">
              <circle cx="463" cy="174" r="149" />
            </clipPath>
          </defs>
          <g clipPath="url(#scope-3)">
            <rect x="305" width="318" height="348" fill="#f2f9d4" />
            <g transform={'translate(463 175) scale(' + (s.zoom ? 2.1 : 0.8) + ')'}>
              {range(25).map((i) => (
                <g
                  key={i}
                  transform={'translate(' + ((i % 5) - 2) * 110 + ' ' + (Math.floor(i / 5) - 2) * 75 + ')'}
                >
                  <Cell x={0} y={0} plant green={green} />
                  {s.ref && (
                    <rect
                      x="-55"
                      y="-37"
                      width="110"
                      height="74"
                      rx="7"
                      fill="none"
                      stroke="#df611b"
                      strokeDasharray="8 4"
                      strokeWidth="4"
                    />
                  )}
                </g>
              ))}
            </g>
          </g>
        </Scene>
      </Board>
      <Panel>
        <Row>
          <Stat name="鏡頭" value={['根部', '葉肉', '一般表皮'][s.part]} />
          <Stat name="已拍" value={s.shots.length + ' / 3'} />
        </Row>
        <Row>
          <Btn active={s.zoom} onClick={() => set({ ...s, zoom: !s.zoom })}>
            <ZoomIn size={17} />
            放大
          </Btn>
          <Btn
            active={s.ref}
            onClick={() => {
              set({ ...s, ref: !s.ref })
              if (!s.ref && s.shots.length === 3) win('三種細胞都有壁，照片卻只有葉肉有綠色顆粒。')
            }}
          >
            疊細胞壁
          </Btn>
        </Row>
        <Choices items={['拍到綠色顆粒', '沒有拍到']} onChange={film} />
        <div className="brief">
          {s.shots.map((i) => ['根部 ○', '葉肉 ●', '一般表皮 ○'][i]).join('　') || '相簿尚無照片'}
        </div>
      </Panel>
    </Quest>
  )
}
const story = [
  ['軟木薄片', '虎克在軟木看見很多小室，留下圖畫。', 1665],
  ['水裡的微小個體', '早期顯微觀察者見到會動的微小生物。', 1670],
  ['植物、動物的組織', '許多植物和動物都能找到細胞。', 1838],
  ['分裂的細胞', '新細胞可以由原有的細胞分裂而來。', 1850],
] as const
function History() {
  const { seed, win, say } = useGame(),
    [s, set] = usePlay({ t: 0, kept: [] as number[], stage: 0, frame: 0 })
  const order = shuffle(range(4), seed * 997),
    current = order[s.t]
  function pin() {
    if (s.t === -1) return say('挑選一張尚未釘上的底片。')
    if (current !== s.kept.length) return say('時間線中間留了一個洞，先找更早的畫面。', 'miss')
    const kept = [...s.kept, current]
    set({ ...s, kept, t: -1, stage: Number(kept.length === 4) })
    say(
      kept.length === 4 ? '接好時間線了。接下來，用一格鏡頭拍下完整的單細胞個體。' : '這段證據接上了。',
      'ok',
    )
  }
  return (
    <Quest
      title={
        s.stage
          ? '用一格鏡頭拍下完整的單細胞個體，再換一格拍到許多細胞一起分工。'
          : '把四張底片按年代釘上時間軸，再找出哪些小傢伙自己就是一個個體。'
      }
      theme="sky"
      foot="畫面是歷史簡圖。虎克的軟木薄片主要留下細胞壁，單靠這張圖還無法知道活細胞如何運作。"
    >
      <Board>
        <Scene color="#244756" h={312} label="觀察史縮時與細胞比較">
          {!s.stage ? (
            <>
              {range(4).map((i) => (
                <g key={i} transform={'translate(' + (88 + i * 161) + ' 144)'} opacity={i === s.t ? 1 : 0.76}>
                  <rect
                    x="-76"
                    y="-105"
                    rx="13"
                    width="152"
                    height="211"
                    fill={i === s.t ? '#fff8e1' : '#d6e9de'}
                    stroke={s.kept.includes(order[i]) ? '#6ee09a' : '#2b5766'}
                    strokeWidth="4"
                  />
                  {order[i] === 0 ? (
                    range(20).map((n) => (
                      <rect
                        key={n}
                        x={-55 + (n % 4) * 27}
                        y={-77 + Math.floor(n / 4) * 27}
                        width="27"
                        height="27"
                        rx="5"
                        stroke="#906338"
                        strokeWidth="3"
                        fill="#edd19c"
                      />
                    ))
                  ) : order[i] === 1 ? (
                    <Cell x={0} y={-14} scale={1.1} />
                  ) : order[i] === 2 ? (
                    range(6).map((n) => (
                      <Cell
                        key={n}
                        x={(n % 2) * 60 - 30}
                        y={Math.floor(n / 2) * 43 - 54}
                        plant={n < 4}
                        scale={0.52}
                      />
                    ))
                  ) : (
                    <>
                      <Cell x={0} y={-51} scale={0.62} />
                      <Arrow x={0} y={-26} toX={0} toY={7} />
                      <Cell x={-28} y={31} scale={0.49} />
                      <Cell x={28} y={31} scale={0.49} />
                    </>
                  )}
                  <text y="89" fontSize="21" textAnchor="middle">
                    {['1665', '1670 年代', '1838–39', '1850 年代'][order[i]]}
                  </text>
                  <text y="137" textAnchor="middle" fill="#fff" fontSize="21">
                    {['甲', '乙', '丙', '丁'][i]}
                  </text>
                </g>
              ))}
            </>
          ) : (
            <>
              <rect x="18" width="304" height="250" y="16" rx="14" fill="#b4dcdd" />
              <rect x="338" width="304" height="250" y="16" rx="14" fill="#f9eacc" />
              <g transform="translate(165 135) rotate(-30)">
                <ellipse
                  rx="70"
                  ry="111"
                  fill="#b6dc80"
                  stroke="#467543"
                  strokeWidth="6"
                  strokeDasharray="2 3"
                />
                <ellipse rx="27" ry="38" fill="#6479a7" />
                {range(7).map((i) => (
                  <circle
                    key={i}
                    cx={Math.sin(i * 2) * 42}
                    cy={Math.cos(i * 2) * 70}
                    r="9"
                    fill="#9bc3a3"
                    stroke="#43956b"
                    strokeWidth="2"
                  />
                ))}
              </g>
              {range(16).map((i) => (
                <Cell
                  key={i}
                  x={384 + (i % 4) * 71}
                  y={58 + Math.floor(i / 4) * 53}
                  scale={0.65}
                  plant
                  green={i < 12}
                />
              ))}
              <rect
                x={s.frame === 0 ? 15 : 335}
                y="14"
                width="309"
                height="253"
                rx="14"
                stroke="#ffe15c"
                strokeWidth="6"
                fill="none"
              />
              <text x="168" y="299" textAnchor="middle" fill="white" fontSize="21">
                草履蟲
              </text>
              <text x="490" y="299" textAnchor="middle" fill="white" fontSize="21">
                葉片的一部分
              </text>
            </>
          )}
        </Scene>
      </Board>
      <Panel>
        {!s.stage ? (
          <>
            <Choices
              items={['甲', '乙', '丙', '丁']}
              value={s.t}
              disabled={order.map((v, i) => (s.kept.includes(v) ? i : -1))}
              onChange={(t) => set({ ...s, t })}
            />
            <Notebook title={s.t < 0 ? '還有空格' : story[current][0]}>
              {s.t < 0 ? '再挑一張底片。' : story[current][1]}
            </Notebook>
            <Btn kind="main" onClick={pin}>
              釘上時間軸 {s.kept.length}/4
            </Btn>
          </>
        ) : (
          <>
            <Choices items={['草履蟲', '葉片']} value={s.frame} onChange={(frame) => set({ ...s, frame })} />
            <Notebook title={s.stage === 1 ? '任務一 · 單一個體' : '任務二 · 一起分工'}>
              {s.frame ? '葉肉細胞製造養分，表皮可以保護植物。' : '這一個細胞能運動、取食和排出廢物。'}
            </Notebook>
            <Btn
              kind="main"
              onClick={() => {
                if (s.stage === 1 && s.frame === 0) {
                  set({ ...s, stage: 2 })
                  say('個體入鏡了！再找一起分工的細胞。', 'ok')
                } else if (s.stage === 2 && s.frame === 1)
                  win('一個細胞可以是完整個體，也可能只是整株植物中的一小部分。')
                else say('拍到的不是委託對象。', 'miss')
              }}
            >
              <Camera size={18} />
              拍下證據
            </Btn>
          </>
        )}
      </Panel>
    </Quest>
  )
}
export default function A03() {
  const { a } = useGame()
  return a === 'a' ? <Portrait /> : a === 'b' ? <ColorHunt /> : <History />
}
