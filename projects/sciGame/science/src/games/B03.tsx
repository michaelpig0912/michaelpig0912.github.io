import { Camera, RotateCw } from 'lucide-react'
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
  useGame,
  usePlay,
  useTick,
  Chip,
  Hit,
  Arrow,
  Notebook,
} from './core'
import { range, shuffle, unique, addOrRemove } from '../lib/math'
import { chime } from '../lib/sound'

function Blossom({
  x = 0,
  y = 0,
  turn = 0,
  k = 1,
  mark = -1,
  thin = false,
}: {
  x?: number
  y?: number
  turn?: number
  k?: number
  mark?: number
  thin?: boolean
}) {
  const count = thin ? 4 : 6
  return (
    <g
      transform={'translate(' + x + ' ' + y + ') scale(' + k + ') rotate(' + turn + ')'}
      strokeWidth="2.3"
      strokeLinejoin="round"
    >
      {range(count).map((i) => (
        <ellipse
          key={i}
          transform={'rotate(' + (i * 360) / count + ')'}
          cy="-51"
          rx={thin ? 13 : 37}
          ry="54"
          fill={thin ? '#adcf80' : i % 2 ? '#ffd2cf' : '#f9a1aa'}
          stroke={thin ? '#498854' : '#b85174'}
        />
      ))}
      <circle r="39" fill="#ffda65" stroke="#d69231" />
      {range(5).map((i) => (
        <g key={i} transform={'rotate(' + i * 72 + ')'}>
          <path d="M0-30L0-65" stroke="#a87d28" strokeWidth="5" />
          <ellipse cy="-65" rx="15" ry="9" fill={mark === 0 ? '#fffa87' : '#ec9933'} stroke="#914914" />
        </g>
      ))}
      <circle r="18" fill={mark === 1 ? '#fffaba' : '#87c058'} stroke="#497735" />
      <circle cx="-5" cy="-4" r="4" fill="#efffb4" stroke="none" />
    </g>
  )
}
function Pollen() {
  const { seed, win, say } = useGame(),
    [s, set] = usePlay({
      type: 0,
      angle: 0,
      pick: -1,
      dest: -1,
      auto: false,
      t: 0,
      done: [] as number[],
      wind: seed % 2 === 0 ? 1 : 0,
    })
  const breeze = s.type === 2,
    target = s.type === 1 ? 0 : 1,
    source = breeze ? s.wind : 0
  const from = source === 1 ? 494 : 161,
    to = breeze ? 655 - from : target ? 494 : 161
  const heading = (s.angle * Math.PI) / 180,
    px = from + Math.sin(heading) * 71,
    py = 165 - Math.cos(heading) * 71
  const start = () => {
    if (s.pick !== 0) return say('花粉要從花藥搭車。點花藥取粉。', 'miss')
    if (s.type !== 2 && s.angle !== 90 && s.angle !== 270)
      return say('訪花路線從側邊經過。轉動花朵讓黃色花藥碰到牠。', 'miss')
    const ok = s.dest === (breeze ? 1 - s.wind : target)
    if (!ok)
      return say(
        breeze ? '風把花粉吹往另一邊。' : s.type === 1 ? '這趟需要回到同一朵花。' : '另一朵相容的花也在等。',
        'miss',
      )
    set({ ...s, auto: true, t: 0 })
  }
  useTick(s.auto, 105, () => {
    const t = s.t + 1,
      done = t >= 12 ? unique([...s.done, s.type]) : s.done
    set({ ...s, auto: t < 12, t, done })
    if (t >= 12) {
      if (done.length === 3) win('花粉到了相容的柱頭！這一步叫授粉，接下來才有機會受精。')
      else
        say(s.type === 1 ? '回到同一朵花，留下自花授粉的紀錄。' : '抵達另一朵花的柱頭，異花授粉完成。', 'ok')
    }
  })
  return (
    <Quest
      title="搭上訪花昆蟲或順風車。旋轉花朵、點花藥取粉、選一個相容柱頭，完成三趟授粉。"
      theme="leaf"
      foot="兩株是同種植物，第一種假設可自花授粉。果實不會在授粉瞬間形成。角度與傳粉路徑是遊戲規則。"
    >
      <Board>
        <Scene h={350} role="group" label="花藥、柱頭與訪花路徑" color="#ddf1e2">
          <text x="330" y="36" textAnchor="middle" fontSize="20">
            {breeze ? (s.wind ? '風向 ← 由右往左' : '風向 → 由左往右') : '昆蟲沿虛線經過側面'}
          </text>
          <Blossom x={161} y={165} k={1.1} thin={breeze} turn={s.angle} />
          <Blossom x={494} y={165} k={1.1} thin={breeze} turn={s.angle} />
          <Arrow
            x={s.wind && breeze ? 611 : 43}
            y={165}
            toX={s.wind && breeze ? 43 : 611}
            toY={165}
            dash
            color="#92653b"
            width={3}
          />
          <Hit x={px} y={py} label="花藥取粉" active={s.pick === 0} on={() => set({ ...s, pick: 0, t: 0 })}>
            <circle r="25" stroke="#793d18" strokeWidth="3" fill="#ffdf6c" />
            <text textAnchor="middle" fontSize="17" y="6">
              花藥
            </text>
          </Hit>
          {[0, 1].map((i) => (
            <g key={i}>
              <line
                x1={161 + i * 333}
                y1="185"
                x2={161 + i * 333}
                y2="288"
                stroke="#136849"
                strokeDasharray="5 6"
                strokeWidth="3"
              />
              <Chip
                label={(i ? '右' : '左') + '柱頭'}
                x={161 + i * 333}
                w={154}
                y={306}
                active={s.dest === i}
                action={() => set({ ...s, dest: i, t: 0 })}
              />
            </g>
          ))}
          {s.t > 0 && (
            <g
              transform={
                'translate(' +
                (px + ((to - px) * s.t) / 12) +
                ' ' +
                (py + ((165 - py) * s.t) / 12 - 66 * Math.sin((s.t / 12) * Math.PI)) +
                ')'
              }
            >
              {!breeze && (
                <g stroke="#66451d" strokeWidth="2">
                  <ellipse cy="-25" rx="13" ry="12" fill="#def5ff" />
                  <ellipse cy="-11" rx="22" ry="14" fill="#ffb830" />
                  <path d="M-6-24v26m14-26v26" strokeWidth="6" />
                </g>
              )}
              <circle cy="4" r="9" fill="#ffe444" stroke="#955612" strokeWidth="2" />
            </g>
          )}
        </Scene>
      </Board>
      <Panel>
        <Choices
          items={['昆蟲異花', '昆蟲自花', '風媒異花'].map((n, i) => n + (s.done.includes(i) ? ' ✓' : ''))}
          value={s.type}
          disabled={s.auto ? range(3) : []}
          onChange={(type) => set({ ...s, type, t: 0, angle: 0, pick: -1, dest: -1 })}
        />
        <Row>
          <Btn disabled={s.auto} onClick={() => set({ ...s, angle: (s.angle + 90) % 360, t: 0, pick: -1 })}>
            <RotateCw size={17} />轉 90°
          </Btn>
          <Stat name="花藥" value={s.pick === 0 ? '花粉上車' : '等待取粉'} />
        </Row>
        <div className="brief">{breeze ? '花粉從上風處出發。' : '從左邊出發，找找沿線的花藥。'}</div>
        <Btn kind="main" disabled={s.auto} onClick={start}>
          出發
        </Btn>
      </Panel>
    </Quest>
  )
}
function Section({ t = 0, detail = false }: { t?: number; detail?: boolean }) {
  return (
    <g transform="translate(330 104)" strokeLinejoin="round" strokeWidth="3">
      {[-1, 1].map((n) => (
        <g key={n} transform={'scale(' + n + ' 1)'}>
          <path d="M0 97Q-155 66-168-41Q-109-40-18 71" fill="#ffb7ad" stroke="#c35576" />
          <path d="M25 68Q64 45 76-40" stroke="#7b9942" fill="none" strokeWidth="7" />
          <ellipse cx="77" cy="-43" rx="26" ry="12" fill="#f7bb35" stroke="#a85b2c" />
        </g>
      ))}
      <path d="M-21-15V70C-105 110-96 211 0 214C96 210 105 110 21 70V-15Z" fill="#bbe18e" stroke="#4d8740" />
      <ellipse cy="-19" ry="13" rx="41" fill="#87c35c" stroke="#488040" />
      <circle cy="-39" r="13" fill="#fac535" stroke="#b65c35" />
      {[0, 1, 2].map((i) => (
        <ellipse
          key={i}
          cx={[-42, 33, -1][i]}
          cy={[130, 142, 181][i]}
          rx="24"
          ry="19"
          fill="#ffefb5"
          stroke="#6c9943"
        />
      ))}
      {detail && (
        <>
          <circle cx="33" cy="142" r="9" fill="#e6797d" stroke="#a34753" />
          <path
            d="M0-31V90Q0 109 30 129"
            stroke="#be7229"
            strokeWidth="10"
            strokeLinecap="round"
            pathLength="100"
            strokeDasharray={Math.min(100, t * 12.5) + ' 150'}
            fill="none"
          />
          {t > 0 && (
            <circle
              cx={Math.max(0, t - 6) * 8}
              cy={Math.min(138, -28 + t * 18)}
              r="7"
              stroke="#564878"
              fill="#9b7dce"
            />
          )}
        </>
      )}
    </g>
  )
}
function Journey() {
  const { seed, win, say } = useGame(),
    [s, set] = usePlay({
      time: 0,
      shots: [] as { frame: number; model: boolean }[],
      model: false,
      auto: false,
    })
  const lag = seed % 2 ? 0 : 2,
    t = Math.max(0, s.time - lag),
    phase = t === 0 ? '花粉落上柱頭' : t < 7 ? '花粉管生長' : t < 9 ? '精細胞接近胚珠' : '精細胞與卵細胞結合'
  useTick(s.auto, 420, () => set({ ...s, time: s.time + 1, auto: s.time < 10 + lag }))
  function shoot() {
    if (s.shots.length >= 2) return say('兩張底片用完了，抽掉一張再試。')
    const shots = [...s.shots, { frame: s.time, model: s.model }].sort((a, b) => a.frame - b.frame)
    set({ ...s, shots, auto: false })
    chime('shot')
    if (shots.some((n) => n.frame <= lag) && shots.some((n) => n.frame >= 9 + lag && n.model))
      win('第一張是授粉。另一張在胚珠內看到受精的模型。')
    else if (shots.length === 2) say('檢查兩格底片。花粉到柱頭和細胞結合是不同時刻。微觀細節要切剖面模型。')
  }
  return (
    <Quest
      title="兩格底片，分別捕捉授粉和受精。切換外觀與剖面，排出時間點。"
      foot="遊戲中的影像為示意圖。剖面用模型呈現外觀無法直接證實的部分，只追蹤一個精細胞與卵細胞的結合。"
    >
      <Board>
        <Scene h={365} label="花粉管沿花柱通往胚珠的剖面" color="#f6f1db">
          <Section detail={s.model} t={t} />
          <text x="330" y="32" textAnchor="middle" fontSize="21">
            {s.model ? '剖面模型' : '花朵外觀示意'}
          </text>
          {!s.model && (
            <path
              d="M180 105Q330 237 480 105Q459 342 330 331Q201 342 180 105"
              fill="#ffaeac"
              stroke="#ce6265"
              strokeWidth="3"
            />
          )}
          <Chip label="花粉粒" x={541} y={66} w={123} />
          <Arrow x={470} y={64} toX={355} toY={64} />
          {s.model && (
            <>
              <Chip x={107} y={211} label="花粉管" />
              <Arrow x={175} y={209} toX={310} toY={155} />
              <Chip x={532} y={258} label="卵細胞" />
              <Arrow x={464} y={258} toX={382} toY={251} />
            </>
          )}
          <text x="330" y="352" textAnchor="middle" fontSize="21">
            {s.model ? phase : t ? '柱頭下方看不清楚' : phase}
          </text>
        </Scene>
      </Board>
      <Panel>
        <Choices
          items={['外觀', '剖面模型']}
          value={Number(s.model)}
          onChange={(n) => set({ ...s, model: !!n })}
        />
        <Slide
          name="時間格"
          max={11 + lag}
          value={s.time}
          onChange={(time) => set({ ...s, time, auto: false })}
        />
        <Row>
          <Btn onClick={() => set({ ...s, auto: !s.auto, time: s.time === 11 + lag ? 0 : s.time })}>
            {s.auto ? '停格' : '播放'}
          </Btn>
          <Btn kind="main" onClick={shoot}>
            <Camera size={19} />
            快拍
          </Btn>
        </Row>
        <Notebook title={'已用 ' + s.shots.length + ' / 2'}>
          {s.shots.map(({ frame, model }, i) => (
            <Btn
              key={i}
              aria-label={'抽掉照片 ' + (i + 1)}
              onClick={() => set({ ...s, shots: s.shots.filter((_, j) => j !== i) })}
            >
              {'格 ' + frame + ' · ' + (model ? '剖面' : '外觀')} ×
            </Btn>
          ))}
        </Notebook>
      </Panel>
    </Quest>
  )
}
function Fruits() {
  const { win, say, seed } = useGame(),
    [s, set] = usePlay({ n: 3, k: 2, time: false, chosen: [] as number[], match: [] as number[], old: false })
  const success = shuffle(range(s.n), seed * 837).slice(0, s.k)
  const click = (n: number) => {
    if (s.time) set({ ...s, match: addOrRemove(s.match, n) })
    else set({ ...s, chosen: addOrRemove(s.chosen, n) })
  }
  function check() {
    if (!s.time) {
      if (s.chosen.length < s.n + 1) return say('還有地方沒有標記。標上子房和每個胚珠。')
      set({ ...s, time: true })
      return
    }
    if (
      !s.match.includes(-1) ||
      !success.every((n) => s.match.includes(n)) ||
      s.match.length !== success.length + 1
    )
      return say('要標整個果實和發育出的種子。找找哪些胚珠最後沒有發育。', 'miss')
    if (s.old) win('子房發育成果實，胚珠發育成種子。這兩次的種子數不一定相同。')
    else {
      set({ ...s, old: true, n: 5, k: 3, time: false, chosen: [], match: [] })
      say('這箱找齊了，換一朵胚珠較多的花。', 'ok')
    }
  }
  const labels = s.time ? s.match : s.chosen
  return (
    <Quest
      title="先標出子房和全部胚珠。快轉後點果實和真正發育成的種子，完成兩箱。"
      theme="sunset"
      foot="簡化為由一個子房形成的果實，只有成功受精並繼續正常發育的胚珠長成種子。"
    >
      <Board>
        <Scene label="子房與胚珠發育剖面" role="group" h={352} color="#fff1d4">
          <path d="M330 90Q310 34 379 22" fill="none" stroke="#538446" strokeWidth="13" />
          <g transform="translate(330 192)">
            <ellipse
              rx={s.time ? 235 : 195}
              ry="140"
              fill={s.time ? '#ffc88e' : '#c8e399'}
              stroke={labels.includes(-1) ? '#24765b' : s.time ? '#e2813e' : '#82a456'}
              strokeWidth="10"
            />
            <Chip
              label={(s.time ? '果實' : '子房') + (labels.includes(-1) ? ' ✓' : '')}
              y={-101}
              w={153}
              h={46}
              aria={s.time ? '果實' : '子房'}
              active={labels.includes(-1)}
              action={() => click(-1)}
            />
          </g>
          {range(s.n).map((i) => {
            const live = success.includes(i)
            return (
              <Hit
                key={i}
                x={330 + ((i % 3) - 1) * 110 + (i > 2 ? 52 : 0)}
                y={188 + (i > 2 ? 93 : 0)}
                label={'位置 ' + (i + 1)}
                on={() => click(i)}
                active={labels.includes(i)}
              >
                <circle
                  r="41"
                  fill={labels.includes(i) ? '#fff4a1' : '#ffffffa6'}
                  stroke="#887142"
                  strokeWidth={labels.includes(i) ? 4 : 1.5}
                  strokeDasharray={labels.includes(i) ? '' : '5 5'}
                />
                <ellipse
                  rx={s.time ? (!live ? 12 : 25) : 27}
                  ry={s.time && !live ? 7 : 31}
                  fill={!s.time ? '#fff4cc' : live ? '#995333' : '#ebab7c'}
                  stroke="#b0673d"
                  strokeWidth="2"
                />
                <text y="6" textAnchor="middle" fill={s.time && live ? 'white' : '#513622'} fontSize="20">
                  {i + 1}
                </text>
              </Hit>
            )
          })}
        </Scene>
      </Board>
      <Panel>
        <Row>
          <Stat name="箱號" value={s.old ? '2 / 2' : '1 / 2'} />
          <Stat name="胚珠數" value={s.n} />
        </Row>
        <Slide
          name="受精並發育"
          value={s.k}
          disabled={s.time}
          max={s.n}
          min={1}
          onChange={(k) => set({ ...s, k })}
        />
        <div className="brief">
          {s.time ? '深褐色飽滿的是發育完成的種子。' : '點外圈和所有帶編號的胚珠。'}
        </div>
        <Btn kind="main" onClick={check}>
          {s.time ? '核對標記' : '快轉到果實'}
        </Btn>
      </Panel>
    </Quest>
  )
}
export default function B03() {
  const { a } = useGame()
  return a === 'a' ? <Pollen /> : a === 'b' ? <Journey /> : <Fruits />
}
