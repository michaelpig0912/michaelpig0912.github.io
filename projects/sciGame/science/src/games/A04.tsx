import { Camera } from 'lucide-react'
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
  Trail,
  useGame,
  usePlay,
  useTick,
  Hit,
  Arrow,
} from './core'
import { range, unique, addOrRemove } from '../lib/math'
import { chime } from '../lib/sound'

import { swarm, disperse, left, volume } from '../model/diffusion'
function BubbleRoom() {
  const { seed, win, say } = useGame()
  const [s, set] = usePlay(() => ({
    dots: swarm(seed),
    open: false,
    t: 0,
    auto: true,
    past: [] as { x: number; y: number }[],
    focus: 0,
    pass: [0, 0],
    track: [] as number[],
    slow: false,
  }))
  const n = left(s.dots),
    close = Math.abs(n - 20) <= 3
  function step() {
    const dots = disperse(s.dots, seed, s.t, s.open)
    const pass = s.pass.map(
      (v, j) => v + dots.filter((p, i) => p.x < 330 === (j === 0) && p.x < 330 !== s.dots[i].x < 330).length,
    )
    set({
      ...s,
      dots,
      pass,
      past: [...s.past.slice(-15), dots[s.focus]],
      t: s.t + 1,
      track: [...s.track.slice(-60), left(dots)],
    })
  }
  useTick(s.auto, s.slow ? 270 : 82, step)
  function shoot() {
    chime('shot')
    if (!close || s.pass[0] + s.pass[1] === 0)
      return say('照片兩邊的人潮還差很多。讓小圓點繼續走走。', 'miss')
    set({ ...s, auto: false })
    win('左 ' + n + '、右 ' + (40 - n) + '！再播放幾秒，看看兩邊相近時黃點有沒有停下來。')
  }
  return (
    <Quest
      title="打開隔板，在兩邊濃度接近時拍照。挑一顆圓點，跟著牠走一段。"
      theme="ocean"
      foot="兩邊體積相同。每個點代表相同數量的粒子。移動隨機，數目會上下波動。追蹤線只畫最近十六步。"
    >
      <Board>
        <Scene
          h={307}
          label={'左 ' + n + '，右 ' + (40 - n) + '。點選要追蹤的粒子。'}
          color="#194654"
          role="group"
        >
          <rect
            x="14"
            y="19"
            width="632"
            height="254"
            rx="16"
            fill="#acdfe3"
            stroke="#f6fff7"
            strokeWidth="5"
          />
          <path
            d="M330 20V272"
            stroke={s.open ? '#488699' : '#174d5f'}
            strokeDasharray={s.open ? '5 8' : undefined}
            strokeWidth={s.open ? 2 : 10}
          />
          <polyline
            points={s.past.map((p) => p.x + ',' + p.y).join(' ')}
            stroke="#a7641e"
            fill="none"
            strokeWidth="3.5"
            strokeDasharray="6 3"
          />
          {s.dots.map((p, i) => (
            <Hit
              key={i}
              label={'追蹤圓點 ' + (i + 1)}
              active={s.focus === i}
              x={p.x}
              y={p.y}
              on={() => set({ ...s, focus: i, past: [] })}
            >
              <circle r="15" fill="transparent" />
              <circle
                r="8.5"
                fill={s.focus === i ? '#ffcd34' : '#237699'}
                stroke={s.focus === i ? '#904a1a' : '#f2fffb'}
                strokeWidth="2"
              />
              <circle cx="-2" cy="-2" r="2.8" fill="#fff" opacity=".78" />
            </Hit>
          ))}
          <circle
            cx={s.dots[s.focus].x}
            cy={s.dots[s.focus].y}
            r="13"
            fill="none"
            stroke="#ad6416"
            strokeWidth="2.5"
            pointerEvents="none"
          />
          <text x="164" y="298" fontSize="20" textAnchor="middle" fill="#fff">
            左側 {n}
          </text>
          <text x="494" y="298" fontSize="20" fill="#fff" textAnchor="middle">
            右側 {40 - n}
          </text>
        </Scene>
        <Trail
          h={139}
          max={40}
          xLabel="最近的畫面"
          lines={[{ values: s.track, label: '左側粒子數' }]}
          highlight={[17, 23]}
        />
      </Board>
      <Panel>
        <Row>
          <Stat name="從右往左" value={s.pass[0] + ' 次'} />
          <Stat name="從左往右" value={s.pass[1] + ' 次'} />
        </Row>
        <div className="brief">
          兩邊相差 {Math.abs(n * 2 - 40)} 顆。{close ? '進入拍攝範圍！' : '目標是相差 6 顆以內。'}
        </div>
        <Btn kind="main" onClick={() => set({ ...s, open: !s.open })}>
          {s.open ? '關上隔板' : '打開隔板'}
        </Btn>
        <Row>
          <Btn onClick={() => set({ ...s, auto: !s.auto })}>{s.auto ? '定格' : '播放'}</Btn>
          <Btn active={s.slow} onClick={() => set({ ...s, slow: !s.slow })}>
            慢動作
          </Btn>
          <Btn
            onClick={() => {
              step()
              set((q) => ({ ...q, auto: false }))
            }}
          >
            走一步
          </Btn>
        </Row>
        <Row>
          <Btn onClick={() => set({ ...s, focus: (s.focus + 1) % 40, past: [] })}>換一顆</Btn>
          <Btn kind="amber" onClick={shoot}>
            <Camera size={17} />
            拍照
          </Btn>
        </Row>
      </Panel>
    </Quest>
  )
}
function Osmosis() {
  const { win, say, seed } = useGame(),
    [s, set] = usePlay({
      out: seed % 2 ? 20 : 80,
      view: 0,
      book: [] as number[],
      perm: [] as number[],
      mem: seed % 2 === 1,
      shots: 0,
    })
  const inFlow = s.out < 50,
    kind = inFlow ? 0 : s.out === 50 ? 1 : 2
  const slots = s.mem ? [0, 1] : [0, 2]
  function check() {
    if (!s.view) {
      const book = unique([...s.book, kind])
      set({ ...s, book })
      if (book.length === 3) say('房間照片到齊了，試試另一張膜。', 'ok')
      else say('記下了。換到另一種濃度再拍一張。', 'ok')
    } else {
      const sent = s.perm.length === slots.length && s.perm.every((i) => slots.includes(i))
      set({ ...s, shots: s.shots + 1 })
      if (!sent) return say('綠色路線能通過，折返的是被擋住的粒子。', 'miss')
      if (s.book.length === 3) win('三種房間、兩張膜都拍完了！不同的膜可以讓不同的粒子通過。')
      else say('通過名單留下了。先把三種濃度都存一張，再回來複查。')
    }
  }
  return (
    <Quest
      title="先拍下兩位房客遇到較淡、相同、較濃外液時的變化，再替另一張膜登記通行名單。"
      theme="ocean"
      foot="滲透簡圖只允許水穿過，開始時兩側壓力相等。箭頭表示起初的淨移動。細胞的體積變化和膜的通行規則均為示意。"
    >
      <Board>
        <Scene
          label={s.view ? '模擬膜的通行路徑' : '動物與植物細胞在不同濃度溶液中的示意圖'}
          color="#b1e1ec"
          h={342}
        >
          {!s.view ? (
            <>
              {range(88)
                .slice(0, Math.round(s.out * 0.85))
                .map((i) => (
                  <circle
                    key={i}
                    cx={((i * 163) % 640) + 10}
                    cy={((i * 67) % 325) + 9}
                    r="5"
                    fill="#597c9c"
                    opacity=".65"
                  />
                ))}
              {[0, 1].map((i) => {
                const f = Math.sqrt(volume(s.out, !!i))
                return (
                  <g key={i} transform={'translate(' + (i * 320 + 170) + ' 168)'}>
                    <text y="-128" fontSize="22" fontWeight="700" textAnchor="middle">
                      {i ? '植物細胞' : '動物細胞'}
                    </text>
                    {i ? (
                      <rect
                        x="-97"
                        y="-89"
                        width="194"
                        height="178"
                        rx="9"
                        fill="#cae9a2"
                        stroke="#527e38"
                        strokeWidth="9"
                      />
                    ) : (
                      <circle r="79" fill="none" stroke="#275778" strokeWidth="3" strokeDasharray="8 6" />
                    )}
                    <g style={{ transform: 'scale(' + f + ')', transition: 'transform .5s ease-out' }}>
                      {i ? (
                        <rect
                          x="-91"
                          y="-82"
                          width="182"
                          height="164"
                          rx="13"
                          fill="#dff597"
                          stroke="#326759"
                          strokeWidth="4"
                        />
                      ) : (
                        <circle r="79" fill="#ffc4c0" fillOpacity=".8" stroke="#a44865" strokeWidth="4" />
                      )}
                      {i === 1 && (
                        <rect
                          x="-54"
                          y="-68"
                          width="120"
                          height="136"
                          rx="30"
                          fill="#85d4db"
                          stroke="#517d9c"
                        />
                      )}
                      <circle cx={i ? -65 : -26} r="19" fill="#9062a7" stroke="#753c77" strokeWidth="3" />
                      {range(13).map((n) => (
                        <circle
                          key={n}
                          cx={((n * 57) % 89) - 44}
                          cy={((n * 89) % 109) - 54}
                          r="5"
                          fill="#716397"
                        />
                      ))}
                    </g>
                    {[-1, 1].map((k) => (
                      <Arrow
                        key={k}
                        x={(inFlow || (s.out === 50 && k === 1) ? 139 : 55) * k}
                        y={2}
                        toX={(inFlow || (s.out === 50 && k === 1) ? 55 : 139) * k}
                        toY={2}
                        width={5}
                        color="#236494"
                      />
                    ))}
                    <text textAnchor="middle" y="135" fontSize="20">
                      {['水淨移入', '水進出相近', '水淨移出'][kind]}
                    </text>
                  </g>
                )
              })}
            </>
          ) : (
            <>
              <rect x="305" y="0" width="50" height="342" fill="#ffdf9f" />
              {['水', '甲粒子', '乙粒子'].map((a, i) => (
                <g key={i} transform={'translate(0 ' + (66 + 105 * i) + ')'}>
                  <text x="46" y="7" fontSize="23">
                    {a}
                  </text>
                  <circle cx="196" r={12 + i * 4} fill={['#4788c5', '#b676b3', '#bb693a'][i]} />
                  <rect
                    x="298"
                    y="-26"
                    width="64"
                    height="52"
                    rx="13"
                    fill={slots.includes(i) ? '#eaffde' : '#e88561'}
                    stroke="#fff"
                    strokeWidth="3"
                  />
                  <Arrow x={229} y={0} toX={slots.includes(i) ? 570 : 294} toY={0} />
                  {s.shots > 0 && (
                    <>
                      {!slots.includes(i) && <Arrow x={286} y={13} toX={221} toY={40} color="#b64726" />}
                      <text x="518" y="-16" fontSize="21">
                        {slots.includes(i) ? '通過' : '折返'}
                      </text>
                    </>
                  )}
                </g>
              ))}
            </>
          )}
        </Scene>
      </Board>
      <Panel>
        <Choices items={['房間比較', '另一張膜']} value={s.view} onChange={(view) => set({ ...s, view })} />
        {!s.view ? (
          <>
            <Slide
              name="外液溶質濃度"
              value={s.out}
              step={5}
              min={10}
              max={90}
              onChange={(out) => set({ ...s, out })}
            />
            <div className="brief">
              細胞內起始濃度 50。
              {['較淡', '相同', '較濃'].map((n, i) => n + (s.book.includes(i) ? ' ✓' : ' ○')).join('　')}
            </div>
          </>
        ) : (
          <>
            <div className="brief">點選能通過這張膜的粒子，再放行。</div>
            <Choices
              items={['水', '甲粒子', '乙粒子']}
              value={s.perm}
              onChange={(i) => set({ ...s, perm: addOrRemove(s.perm, i) })}
            />
          </>
        )}
        <Btn kind="main" onClick={check}>
          {s.view ? '放行' : '拍下對照'}
        </Btn>
      </Panel>
    </Quest>
  )
}
export default function A04() {
  const { a } = useGame()
  return a === 'a' ? <BubbleRoom /> : <Osmosis />
}
