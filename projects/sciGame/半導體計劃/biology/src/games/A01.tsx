import { Camera } from 'lucide-react'
import {
  Quest,
  Board,
  Panel,
  Scene,
  Btn,
  Choices,
  Slide,
  Row,
  useGame,
  usePlay,
  Chip,
  Arrow,
  Notebook,
  Inventory,
  Pulse,
} from './core'
import { Seedling } from './wildlife'
import { range, unique, addOrRemove } from '../lib/math'

const gear = ['直尺', '量筒', '碼表', '天平']
const jobs = ['花梗長度', '水的體積', '擺動時間', '石子的質量']
function Exhibit() {
  const { seed, win, say } = useGame(),
    [s, set] = usePlay({ gear: -1, phase: 0, barrier: -1, exit: false })
  const job = (seed - 1) % 4,
    side = seed % 2 === 1 ? 1 : 0,
    sideX = side === 1 ? 472 : 188
  function act(n: number) {
    if (s.phase === 0) {
      if (n !== job)
        return say('這件器材讀到的是' + ['長度', '體積', '時間', '質量'][n] + '，再看看委託。', 'miss')
      set({ ...s, gear: n, phase: 1 })
      say('哐啷！有人打翻玻璃杯，先顧展場。', 'miss')
      return
    }
    if (n === 0) {
      set({ ...s, phase: 2 })
      say('人群停下來了。把圍欄架在碎片外，讓綠色通道保持暢通。')
      return
    }
    if (n === 1 && s.phase >= 2) {
      if (s.barrier !== side) return say('先把碎片那一區隔開，留好通道。', 'miss')
      if (!s.exit) return say('找到安全設備標示，確認通道沒有被圍欄擋住。')
      set({ ...s, phase: 3 })
      win('老師到場處理了。展覽暫停，出口也保持暢通。')
    }
  }
  return (
    <Quest
      title={
        s.phase === 0
          ? '幫小蛙量「' + jobs[job] + '」。打開器材櫃，挑一件適合的工具。'
          : '暫停展示、隔開碎片、找到安全設備，通知老師。'
      }
      foot="這是展場安全情境演練。遇到危險請遠離，交由現場教師依學校規範處理。"
    >
      <Board>
        <Scene role="group" h={365} label="科展攤位與緊急通道平面圖" color="#dae9dd">
          <rect
            x="25"
            y="18"
            width="610"
            height="324"
            rx="15"
            stroke="#708672"
            strokeWidth="5"
            fill="#fff9dc"
          />
          <rect x="296" y="15" width="68" height="330" fill="#b7e6b8" />
          <path d="M308 316V75M350 316V75" stroke="#579375" strokeDasharray="5 5" strokeWidth="3" />
          <Arrow x={330} y={240} toX={330} toY={86} />
          <Chip label="出口" x={330} y={30} w={92} h={42} active />
          {[0, 1].map((i) => (
            <g key={i} transform={'translate(' + (188 + i * 284) + ' 158)'}>
              <rect x="-94" y="-72" width="188" height="127" rx="15" fill="#9f6c41" />
              <rect
                x="-94"
                y="-77"
                width="188"
                height="121"
                rx="15"
                fill="#e6b778"
                stroke="#875323"
                strokeWidth="3"
              />
              {s.phase > 0 && i === side ? (
                <>
                  {range(11).map((n) => (
                    <path
                      key={n}
                      transform={
                        'translate(' +
                        (((n * 43) % 136) - 64) +
                        ' ' +
                        (((n * 61) % 81) - 51) +
                        ') rotate(' +
                        n * 51 +
                        ')'
                      }
                      d="M-11-9L14-4L0 14Z"
                      fill="#e0fbfc"
                      stroke="#327b88"
                      strokeWidth="2"
                    />
                  ))}
                  <text x="0" textAnchor="middle" fontSize="19" y="93" fill="#9d3c27">
                    玻璃碎片
                  </text>
                </>
              ) : (
                <>
                  <Seedling x={0} y={-28} />
                  <path d="M-30-16h60L21 22H-21Z" fill="#c56237" />
                  <text y="87" textAnchor="middle" fontSize="20">
                    {i ? '乙桌' : '甲桌'}
                  </text>
                </>
              )}
            </g>
          ))}
          {s.phase === 0 && <Chip label={jobs[job]} x={330} y={301} w={170} bg="#fff" />}
          {s.barrier >= 0 && (
            <rect
              x={[82, 366, 267][s.barrier]}
              y={68}
              width={s.barrier === 2 ? 126 : 212}
              height={161}
              rx={15}
              stroke="#c96220"
              fill="none"
              strokeWidth="9"
              strokeDasharray="16 8"
            />
          )}
          {s.phase >= 1 && (
            <>
              <Chip
                label="急救箱"
                w={123}
                x={110}
                y={302}
                active={s.exit}
                action={() => {
                  if (s.phase >= 2 && s.barrier === side) {
                    set({ ...s, exit: true })
                    say('安全設備和出口都能到達。')
                  } else say('先讓人群停下，圍好危險區。')
                }}
              />
              <Chip
                x={534}
                y={302}
                w={134}
                label={s.phase === 1 ? '人群靠近' : '人群停下'}
                bg={s.phase === 1 ? '#ffbca8' : '#dff1c4'}
              />
              {s.phase === 1 && <Pulse x={sideX} y={160} r={16} />}
            </>
          )}
        </Scene>
      </Board>
      <Panel>
        {s.phase === 0 ? (
          <>
            <strong>器材櫃</strong>
            <Inventory
              items={gear.map((v, i) => (
                <span key={v}>
                  {v} · {['cm', 'mL', 's', 'g'][i]}
                </span>
              ))}
              onChange={act}
            />
          </>
        ) : (
          <>
            <Row>
              <Btn kind="amber" disabled={s.phase !== 1} onClick={() => act(0)}>
                {s.phase === 1 ? '暫停展示' : '展示已暫停'}
              </Btn>
              <Btn kind="main" disabled={s.phase === 1 || s.phase === 3} onClick={() => act(1)}>
                通知老師
              </Btn>
            </Row>
            {s.phase > 1 && (
              <>
                <span>圍欄放在哪？</span>
                <Choices
                  value={s.barrier}
                  items={['甲桌', '乙桌', '中間通道']}
                  onChange={(n) => {
                    set({ ...s, barrier: n, exit: false })
                    say(
                      n === side
                        ? '危險區圍好了。點圖上的安全設備，檢查通道。'
                        : n === 2
                          ? '通道被堵住了！'
                          : '碎片還沒隔開。',
                      n === side ? 'ok' : 'miss',
                    )
                  }}
                />
              </>
            )}
          </>
        )}
      </Panel>
    </Quest>
  )
}
const objects = ['種子', '晶體', '小蝸牛'],
  tools = ['標尺', '縮時相機', '感應鏡', '顏色卡', '記號貼']
function Life() {
  const { win, say, seed } = useGame(),
    [s, set] = usePlay({ tools: [0, 1], day: 0, lit: false, logs: [] as number[], object: (seed - 1) % 3 })
  const sprout = s.day >= 3,
    alive = s.object === 0 ? sprout : s.object === 2 && s.lit
  const note =
    s.object === 0
      ? sprout
        ? '長出根和嫩芽'
        : '外觀沒有明顯變化'
      : s.object === 1
        ? '體積變大，沒有其他紀錄'
        : s.lit
          ? '觸角收回，爬向陰影'
          : '目前縮在殼裡'
  const file = (n: number) => {
    if (!s.tools.includes(1) || !s.tools.includes(0) || (s.object === 2 && !s.tools.includes(2)))
      return say('缺少證據。能量大小、記下前後變化、觀察反應的工具有帶齊嗎？')
    if (s.day < 1) return say('目前只有一張照片。')
    if (n !== Number(!alive)) return say('這張標籤和你手上的證據對不起來。', 'miss')
    if (!alive && s.object !== 1) {
      say('留在待查區。試試觀察更久，或開啟感應鏡。')
      return
    }
    const logs = unique([...s.logs, s.object])
    set({ ...s, logs })
    if (logs.length === 3) win('三份觀察都收好了。光是變大，還不能判定有生命。')
    else say(objects[s.object] + '的紀錄夾好了。再看另一件展品。', 'ok')
  }
  return (
    <Quest title="只能帶三件工具。翻看三件展品的縮時影像，保留能支持判斷的證據。">
      <Board>
        <Scene label="種子、晶體與蝸牛的縮時片段" color="#e6f3e5" h={323}>
          {[0, 1, 2].map((i) => (
            <g key={i} transform={'translate(' + (110 + 220 * i) + ' 150)'}>
              <rect
                x="-99"
                y="-135"
                rx="22"
                width="198"
                height="292"
                fill="#fffbec"
                stroke={i === s.object ? '#229372' : '#d9e6cd'}
                strokeWidth="4"
              />
              <text y="-98" textAnchor="middle" fontSize="20">
                {objects[i]}
                {s.logs.includes(i) ? ' ✓' : ''}
              </text>
              <ellipse cy="68" rx="75" ry="17" fill="#c8b183" opacity=".48" />
              {i === 0 ? (
                <>
                  <ellipse cy="47" rx="34" ry="19" fill="#bf7546" stroke="#734224" strokeWidth="3" />
                  {sprout && (
                    <>
                      <path
                        d="M-11 44Q-24 60-11 77Q-13 87-20 90"
                        stroke="#b59663"
                        strokeWidth="5"
                        fill="none"
                      />
                      <path d="M8 39Q-3 14 0-20" stroke="#52873a" strokeWidth="8" fill="none" />
                      <Seedling x={0} y={-25} k={1.35} />
                    </>
                  )}
                </>
              ) : i === 1 ? (
                <g transform={'translate(0 64) scale(' + (1 + s.day * 0.32) + ')'}>
                  {[-1, 0, 1].map((n) => (
                    <path
                      key={n}
                      transform={'rotate(' + n * 26 + ')'}
                      d="M-9 0v-37L0-46L9-37V0Z"
                      fill={n ? '#8fb3dd' : '#99deeb'}
                      stroke="#3f7093"
                      strokeWidth="2"
                    />
                  ))}
                </g>
              ) : (
                <g
                  transform={'translate(' + (s.lit ? 26 : -12) + ' 14)'}
                  stroke="#78422e"
                  strokeWidth="3"
                  fill="#e3b15f"
                >
                  <path d="M-61 50Q-45 45 7 30L33 1Q60-20 46 31L39 48Z" />
                  <circle cx="-14" r="38" fill="#cb7753" />
                  <path d="M-25 35C-67-12-1-46 12-7S-37 21-10-3" fill="none" />
                  {!s.lit && <path d="M34 3L30-32M43 0L64-30" fill="none" />}
                </g>
              )}
              {s.tools.includes(0) && (
                <path
                  d="M-60 115h120M-60 109v12m40-12v12m40-12v12m40-12v12"
                  stroke="#745c3e"
                  strokeWidth="3"
                />
              )}
            </g>
          ))}
        </Scene>
      </Board>
      <Panel>
        <Choices
          items={tools}
          value={s.tools}
          onChange={(i) => {
            const tools = addOrRemove(s.tools, i)
            if (tools.length > 3) return say('背包滿囉，先放回一件。')
            set({ ...s, tools, lit: tools.includes(2) && s.lit })
          }}
        />
        <Choices items={objects} value={s.object} onChange={(object) => set({ ...s, object })} />
        <Slide
          name="觀察日"
          value={s.day}
          max={5}
          disabled={!s.tools.includes(1)}
          onChange={(day) => set({ ...s, day })}
        />
        <Btn disabled={!s.tools.includes(2)} active={s.lit} onClick={() => set({ ...s, lit: !s.lit })}>
          感應鏡 · 改變光線
        </Btn>
        <Notebook title={objects[s.object] + ' · 已收 ' + s.logs.length + '/3'}>{note}</Notebook>
        <Choices items={['有生命活動', '還看不出來']} onChange={file} />
      </Panel>
    </Quest>
  )
}
function Twins() {
  const { seed, win, say } = useGame(),
    light = seed % 2 === 1
  const [s, set] = usePlay({
    l: 2,
    w: 2,
    log: [] as number[][],
    locked: false,
    notes: [] as number[],
    guess: -1,
  })
  const left = [1, 1],
    right = [s.l, s.w],
    n = s.log.length
  const same = light ? s.w === 1 && s.l !== 1 : s.l === 1 && s.w !== 1
  function observe() {
    const day = n + 1,
      log = [...s.log, [2 + day * 1.5, 2 + day * (s.l * 0.7 + s.w * 0.8)]]
    set({ ...s, log })
    if (!same) say('這組資料還不能拆開光和水的影響。調整乙盆，先保留一個差異。', 'miss')
    else if (day >= 3) say('兩盆差距看得見了。把一張紀錄貼到「觀察」，另一張貼到「推測」。')
  }
  const lines = ['乙盆的葉片比甲盆多', '或許是' + (light ? '光' : '水分') + '的影響', '甲、乙是同一品種']
  const ys = s.log.at(-1) || [2, 2]
  return (
    <Quest
      title={'只改變「' + (light ? '光量' : '水量') + '」，觀察三回，分清眼前的現象和推測。'}
      foot="虛構盆栽在這段觀察範圍內的示意值，不能推廣為任何植物都隨光量或水量增加而長得更好。"
    >
      <Board>
        <Scene label="同品種植物的兩組光水比較" h={340} color="#edf7e9">
          {[left, right].map(([l, w], i) => (
            <g key={i} transform={'translate(' + (165 + 330 * i) + ' 0)'}>
              <rect x="-152" y="15" width="304" height="310" rx="18" fill={l === 1 ? '#e6f0e0' : '#fff6c9'} />
              <text textAnchor="middle" fontSize="22" y="54">
                {i ? '乙' : '甲'} · 光 {l}　水 {w}
              </text>
              <path d="M-54 241H54L40 297H-40Z" fill="#ba7945" stroke="#8c562e" strokeWidth="3" />
              <path d={'M0 242V' + (239 - ys[i] * 13)} stroke="#659446" strokeWidth="8" />
              {range(Math.floor(ys[i] / 2)).map((k) => (
                <Seedling key={k} x={0} y={216 - k * 24} k={0.72 + k * 0.1} />
              ))}
              <text textAnchor="middle" y="279" fill="white" fontSize="21">
                {Math.floor(ys[i] / 2) * 2} 葉
              </text>
            </g>
          ))}
        </Scene>
      </Board>
      <Panel>
        <RadioBar text="乙盆的光" v={s.l} set={(l) => set({ ...s, l, locked: false, log: [], notes: [] })} />
        <RadioBar text="乙盆的水" v={s.w} set={(w) => set({ ...s, w, locked: false, log: [], notes: [] })} />
        <Btn kind="main" disabled={n >= 3} onClick={observe}>
          <Camera size={18} />
          觀察一回 {n}/3
        </Btn>
        {n === 3 && same && (
          <>
            <strong>{s.notes.length ? '再選一張推測' : '挑一張你拍到的現象'}</strong>
            <Choices
              items={lines}
              value={s.notes}
              onChange={(i) => {
                if (i !== s.notes.length) {
                  say(i === 2 ? '這是原本設定的條件。' : '找找能從照片直接看出的現象。', 'miss')
                  return
                }
                set({ ...s, notes: [...s.notes, i] })
                if (i === 1) win('展板修復成功！觀察和推測各貼對了位置。')
              }}
            />
          </>
        )}
      </Panel>
    </Quest>
  )
}
function RadioBar({ text, v, set }: { text: string; v: number; set: (n: number) => void }) {
  return (
    <Row>
      <span>{text}</span>
      <Choices name={text} items={['1 格', '2 格']} value={v - 1} onChange={(n) => set(n + 1)} />
    </Row>
  )
}
export default function A01() {
  const { a } = useGame()
  return a === 'a' ? <Exhibit /> : a === 'b' ? <Life /> : <Twins />
}
