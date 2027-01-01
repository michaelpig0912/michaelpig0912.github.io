import { Camera, Play } from 'lucide-react'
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
  Notebook,
  Inventory,
} from './core'
import { FishArt } from './wildlife'
import { clamp, range, round, shuffle, unique, addOrRemove } from '../lib/math'
import { chime } from '../lib/sound'

import { subRun } from '../model/submarine'
const animals = ['水母', '渦蟲', '蛔蟲', '蚯蚓', '蝸牛', '螃蟹', '海星']
const orders = ['刺絲胞動物', '扁形動物', '線形動物', '環節動物', '軟體動物', '節肢動物', '棘皮動物']
const feature = [
  ['身體像傘，伸出觸手。', '放大觸手可見特化的刺絲胞。', '繞中心分布。'],
  ['沒有步足，前端有一對眼點。', '側面呈扁平薄片，沒有分節。', '左右對稱。'],
  ['長條，沒有步足。', '切面像圓形，身體不分節。', '兩端逐漸變細。'],
  ['很多相似的環節接在一起。', '圓柱狀，身體由多個體節構成。', '這一種沒有關節足。'],
  ['看得見殼，也能看見柔軟的身體。', '腹面是寬大的肌肉足。', '可以看到能伸出的觸角。'],
  ['外面是硬殼，有螯和步足。', '一節一節的附肢在關節處彎曲。', '左右對稱。'],
  ['成體的腕從中央向外伸展。', '腹面有一排排小管足。', '這隻成體可看出五輻對稱。'],
]
function Beast({ n, view = 0 }: { n: number; view?: number }) {
  const close = view === 1
  return (
    <g
      transform={'translate(330 151) scale(' + (close ? 1.12 : 1) + ')'}
      stroke="#4e5056"
      strokeWidth="3.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="#f9b964"
    >
      {n === 0 ? (
        <g stroke="#805199" fill="#dda9ec">
          {close ? (
            <>
              <ellipse rx="55" ry="79" fill="#faddff" />
              <path
                d="M0 77Q-50 73-30-17C-28-40 27-46 29-6C31 37-30 42-19-1C-10-27 16-14 13 0Q10 19-6 7Q-18 11-2-70"
                fill="none"
                strokeWidth="5"
              />
              <path d="M-4-79L34-110" strokeWidth="5" />
            </>
          ) : (
            <>
              {range(8).map((i) => (
                <path
                  key={i}
                  transform={'translate(' + (-89 + i * 25) + ' -8)'}
                  d="M0 0C-26 46 24 63 0 109"
                  fill="none"
                  strokeWidth="6"
                />
              ))}
              <path
                d="M-133 0C-131-162 132-162 133 0Q104 31 68 0Q34 31 0 0Q-34 31-68 0Q-102 31-133 0"
                fill="#cca6ea"
              />
              <path d="M-94-41Q-86-78-30-93" stroke="#f9d2ff" strokeWidth="15" fill="none" />
            </>
          )}
        </g>
      ) : n === 1 ? (
        <g transform={'scale(1 ' + (close ? 0.21 : 1) + ')'} fill="#dbac78">
          <path d="M-179-60Q-125-48-55-48Q109-58 182 3Q95 59-55 43Q-99 34-173 61Q-148-8-179-60Z" />
          {[-1, 1].map((i) => (
            <circle key={i} cx="-121" cy={i * 21} r="8" fill="#403532" />
          ))}
        </g>
      ) : n === 2 ? (
        <g>
          {close ? (
            <>
              <circle r="92" fill="#f6ddb5" />
              <ellipse rx="29" ry="20" fill="#fff3d3" />
            </>
          ) : (
            <path d="M-173-65Q-53-129 4-4Q58 82 182 46Q53 134-31 10Q-71-83-173-65" fill="#eeae8b" />
          )}
        </g>
      ) : n === 3 ? (
        <g>
          {range(22).map((i) => (
            <ellipse
              key={i}
              transform={
                'translate(' +
                (-167 + 16 * i) +
                ' ' +
                Math.sin(i * 0.29) * 34 +
                ') rotate(' +
                Math.cos(i * 0.29) * 13 +
                ')'
              }
              rx="15"
              ry={i === 4 || i === 5 ? 34 : 27}
              fill={i === 4 || i === 5 ? '#dd785a' : '#ea9a92'}
              stroke="#9d564d"
            />
          ))}{' '}
        </g>
      ) : n === 4 ? (
        <g fill="#94b458" stroke="#66502f">
          {close ? (
            <>
              <ellipse rx="160" ry="74" />
              <path d="M-143 0Q0-56 142 0Q0 56-143 0" fill="#e6eb9e" />
            </>
          ) : (
            <>
              <path d="M-135-6Q-118-42-81-16Q-64 27 15 38L153 88H-115Q-153 60-135-6" />
              {[-1, 1].map((m) => (
                <path key={m} d={'M-117-16l' + m * 30 + '-56'} strokeWidth="8" />
              ))}
              <circle cx="32" cy="-22" r="80" fill="#dba352" />
              <path d="M98 28Q60-117-13-48Q-41 2 13 17Q73 16 44-31Q5-55 16-17" fill="none" strokeWidth="9" />
            </>
          )}
        </g>
      ) : n === 5 ? (
        <g stroke="#853e2d" fill="#f47d5a">
          {close ? (
            <g strokeWidth="32" fill="none">
              <path d="M-146 65L-48-76L71-3L155 61" stroke="#f48653" />
              {[-48, 71].map((v, i) => (
                <circle key={v} cx={v} cy={i ? -3 : -76} r="21" strokeWidth="6" fill="#ffc987" />
              ))}
            </g>
          ) : (
            <>
              {[-1, 1].map((f) => (
                <g key={f} transform={'scale(' + f + ' 1)'}>
                  {range(4).map((i) => (
                    <path
                      key={i}
                      d={
                        'M49 ' +
                        (7 + i * 14) +
                        'L' +
                        (161 - i * 19) +
                        ' ' +
                        (-11 + i * 26) +
                        'l' +
                        (26 - i * 9) +
                        ' 42'
                      }
                      fill="none"
                      strokeWidth="9"
                    />
                  ))}
                  <path d="M60-3L119-31Q148-95 99-101L92-60L62-87Q26-57 60-3Z" />
                </g>
              ))}
              <ellipse rx="102" ry="66" cy="13" />
              {[-1, 1].map((f) => (
                <circle cx={f * 33} cy="-14" key={f} r="10" fill="#443327" />
              ))}
            </>
          )}
        </g>
      ) : (
        <g fill="#fa9d59" stroke="#b55736">
          {range(5).map((i) => (
            <g key={i} transform={'rotate(' + i * 72 + ')'}>
              <path d="M-41-21L0-134L41-21Z" fill={close ? '#fcd595' : '#fb9e4c'} />
              {range(5).map((j) => (
                <circle key={j} cy={-44 - j * 14} r={close ? 6 : 3.4} fill={close ? '#fffce4' : '#c96236'} />
              ))}
            </g>
          ))}
          <circle r="43" fill="#fdb760" />
        </g>
      )}
    </g>
  )
}
function Invertebrates() {
  const { win, say, seed } = useGame(),
    [s, set] = usePlay({ n: 0, view: 0, shot: -1, done: [] as number[] })
  const n = shuffle(range(7), seed * 431)[s.n],
    labels = ['全身', '細部', '另個角度']
  function save(i: number) {
    if (s.shot < 0) return say('先切換觀察角度，拍下一張有用的特寫。')
    if (i !== n) return say('櫃子對不上。看看身體切面、分節、管足或附肢，再試一次。', 'miss')
    const done = [...s.done, i]
    if (done.length === 7) {
      set({ ...s, done })
      return win('七位演員歸隊！有的沒有步足，有的用肌肉足或管足移動。')
    }
    set({ n: s.n + 1, view: 0, shot: -1, done })
    say(animals[n] + ' 的證據留下來了。', 'ok')
  }
  return (
    <Quest
      title="七位演員在換裝。切到細部找出關鍵構造，留一張特寫，放到對應的動物櫃。"
      theme="ocean"
      foot="這些是不同環境中的代表動物，部分並不生活在海裡。細部有放大、切面和腹面示意。單一物種沒有某種構造，不能推論整個類群都沒有。"
    >
      <Board>
        <Scene h={361} label={'演員 ' + (s.n + 1) + ' 的' + labels[s.view]} color="#daeee9">
          {range(18).map((i) => (
            <circle
              key={i}
              r={4 + (i % 6) * 3}
              fill="none"
              stroke="#eef9fa"
              strokeWidth="3"
              cx={((168 * i + 21) % 640) + 5}
              cy={(i * 77) % 300}
            />
          ))}
          {n === 0 && s.view === 2 ? (
            <g transform="translate(330 151)" stroke="#854d97">
              <circle r="115" fill="#d8b4ee" strokeWidth="5" />
              {range(8).map((i) => (
                <g key={i} transform={'rotate(' + i * 45 + ')'}>
                  <ellipse cy="-52" rx="18" ry="47" fill="#f2d7f1" strokeWidth="3" />
                  <circle r="9" cy="-121" fill="#b788df" />
                </g>
              ))}
              <circle r="21" fill="#fff4f9" />
            </g>
          ) : (
            <Beast n={n} view={s.view} />
          )}
          {s.view === 2 && [0, 1, 5, 6].includes(n) && (
            <g stroke="#5c4a8a" strokeDasharray="8 7" strokeWidth="3">
              {(n === 6 ? range(5) : n === 0 ? range(8) : [0]).map((i) => (
                <path
                  key={i}
                  transform={
                    'translate(330 151) rotate(' +
                    (n === 6 ? i * 72 : n === 0 ? i * 45 : n === 1 ? 90 : 0) +
                    ')'
                  }
                  d={n === 6 || n === 0 ? 'M0 0V-140' : 'M0-136V136'}
                />
              ))}
            </g>
          )}
          <rect x="11" y="302" width="638" height="49" fill="#fffcf4" rx="14" />
          <text x="330" y="334" textAnchor="middle" fontSize="21">
            {feature[n][s.view]}
          </text>
        </Scene>
      </Board>
      <Panel>
        <Row>
          <Stat name="已歸隊" value={s.done.length + ' / 7'} />
          <Btn
            kind="amber"
            onClick={() => {
              if (s.view !== 1) return say('先拍細部，留下最能辨認牠的構造。')
              set({ ...s, shot: 1 })
              chime('shot')
            }}
          >
            <Camera size={18} />
            {s.shot < 0 ? '留一張' : '已留特寫 ✓'}
          </Btn>
        </Row>
        <Choices items={labels} value={s.view} onChange={(view) => set({ ...s, view })} />
        <Inventory items={orders} disabled={s.done} onChange={save} />
      </Panel>
    </Quest>
  )
}

const cast = ['鯨', '企鵝', '海龜', '蝙蝠', '小丑魚', '成蛙', '海豹']
const clues = [
  ['肺呼吸，會浮出水面。', '體表光滑，毛很少。', '母體分泌乳汁餵幼體。'],
  ['肺呼吸，游泳時閉氣。', '有細密的羽毛。', '產有殼的卵，親鳥照料。'],
  ['用肺呼吸，需浮上海面。', '肢體有角質鱗片，背上有甲。', '在陸地產卵。'],
  ['用肺呼吸。', '有毛，翼伸展時能看見皮膜。', '幼體吃母乳。'],
  ['用鰓交換氣體。', '有鱗片，外面覆蓋黏液。', '產卵，成魚護卵。'],
  ['成體以肺和皮膚交換氣體。', '皮膚濕潤，沒有鱗片。', '小時候是用鰓的蝌蚪。'],
  ['肺呼吸，能暫時潛水。', '有毛，四肢特化成鰭狀。', '幼體吸乳。'],
]
const classes = ['魚類', '兩生類', '爬蟲類', '鳥類', '哺乳類']
const typeOf = [4, 3, 2, 4, 0, 1, 4]
function Cast({ n }: { n: number }) {
  const gray = '#3c667e',
    sand = '#f5be64',
    jade = '#7bad55'
  return (
    <g
      transform="translate(327 166)"
      fill={gray}
      stroke="#274853"
      strokeWidth="4.6"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {n === 0 || n === 6 ? (
        <>
          <path
            d={
              n === 0
                ? 'M121 0Q171-33 219-2Q193 8 178 29Q219 26 221 61Q127 66 121 0Z'
                : 'M103 20L188-5L211 14L165 22L201 39L116 52Z'
            }
          />
          <path
            d="M-181 4Q-169-90-44-98Q68-95 151 22Q18 113-131 74Q-184 47-181 4Z"
            fill={n === 6 ? '#a6b4bf' : '#568fab'}
          />
          <path d="M-178 19Q-64 57 138 26Q11 109-125 72Q-163 59-178 19Z" fill="#d6ede8" stroke="none" />
          <path d="M21 17Q3 98 76 107Q66 73 62 47" />
          <circle cx="-113" cy="-15" r="10" fill="#223443" />
          {n === 6 ? (
            <path d="M-146-1l-57-8m57 16-61 13" fill="none" />
          ) : (
            <path d="M-33-96q-30-29-51-23m51 22q19-33 48-26" stroke="#3b9aaf" strokeWidth="9" fill="none" />
          )}
        </>
      ) : n === 1 ? (
        <g>
          <path d="M-51-51L-123-33L-55-24" fill={sand} />
          <path d="M-28-100Q25-119 44-55Q64-1 111 81Q-106 159-76-18Q-73-95-28-100Z" />
          <ellipse cx="-15" cy="32" rx="59" ry="74" fill="#fff7e1" stroke="none" />
          <path d="M34-21Q135-6 151 58Q82 49 45 17" />
          <circle cx="-45" cy="-52" r="9" fill="white" />
        </g>
      ) : n === 2 ? (
        <g fill={jade}>
          {[-1, 1].map((f) => (
            <g transform={'scale(1 ' + f + ')'} key={f}>
              <path d="M-23 4Q-106-15-149-117Q-63-116-23 4M66-8L171-73L145-20L66 18" fill="#a5bf5a" />
            </g>
          ))}
          <ellipse cx="-142" rx="47" ry="33" />
          <circle cx="-158" cy="-10" r="6" fill="#203d31" />
          <ellipse rx="139" ry="83" fill="#659a58" />
          <path
            d="M-68 0L-28-47L57-43L84 0L41 49L-27 40ZM-28-47L-45-76M57-43L77-70M84 0H137M-68 0H-138M41 49L63 72M-27 40L-41 78"
            stroke="#bed67b"
            fill="none"
          />
        </g>
      ) : n === 3 ? (
        <g fill="#635578">
          {[-1, 1].map((f) => (
            <g transform={'scale(' + f + ' 1)'} key={f}>
              <path d="M0-30Q90-94 226-83Q165-34 194 37Q120 11 85 76Q68 39 0 70Z" />
              <path d="M0-22L110-61L85 76M110-61L193 34" fill="none" />
            </g>
          ))}
          <path d="M-32 72L-57-88L0-45L49-88L32 72L0 96Z" fill="#896445" />
          {[-1, 1].map((f) => (
            <circle key={f} cx={f * 21} cy="-24" fill="#fff8e4" r="9" />
          ))}
        </g>
      ) : n === 4 ? (
        <FishArt x={0} y={0} k={6.8} />
      ) : (
        <g fill="#8bc450">
          <ellipse rx="130" ry="90" />
          <ellipse rx="121" ry="56" cy="29" fill="#fff6ce" />
          {[-1, 1].map((f) => (
            <g key={f} transform={'scale(' + f + ' 1)'}>
              <circle cx="65" cy="-62" r="46" />
              <circle cx="62" cy="-69" r="30" fill="white" />
              <circle cx="56" cy="-66" r="14" fill="#1e493e" />
              <path d="M71 26L106 112L164 107L145 95Q220-54 117 16" />
            </g>
          ))}
          <path d="M-68 6Q0 50 68 6" fill="none" />
        </g>
      )}
    </g>
  )
}
function Costumes() {
  const { seed, say, win } = useGame()
  const [s, set] = usePlay({ i: 0, shots: [] as number[], visited: [] as number[] })
  const show = [seed % 2 ? 0 : 6, ...shuffle([1, 2, 4, 5], seed * 115), 3],
    n = show[s.i]
  function photo(j: number) {
    if (s.shots.length === 2 && !s.shots.includes(j)) return say('只帶了兩台攝影機。卸下一台再換拍。')
    set({ ...s, shots: addOrRemove(s.shots, j) })
  }
  function decide(j: number) {
    if (s.shots.length !== 2) return say('還少一個觀察角度。')
    if (j !== typeOf[n]) return say('會游泳或飛行的動物很多。換個鏡頭，檢查體表或育幼。', 'miss')
    if (s.i === show.length - 1) return win('穿幫了！會飛的蝙蝠和會游的鯨都用乳汁哺育幼體。')
    set({ i: s.i + 1, shots: [], visited: [...s.visited, j] })
    say(cast[n] + ' 找到了自己的班級。下一位登場！', 'ok')
  }
  return (
    <Quest
      title="借兩台攝影機，調閱呼吸、體表或育幼紀錄。替六位演員找到自己的班級。"
      theme="ocean"
      foot="特徵只描述畫面中的代表。魚類是這裡使用的課堂集合名稱。動物分類可結合多種證據，不能單憑活動環境判定。"
    >
      <Board>
        <Scene label={'第 ' + (s.i + 1) + ' 位演員的外形'} color={n === 3 ? '#d8dff1' : '#d5edee'} h={328}>
          <path d="M0 245Q136 208 280 252T660 235V330H0Z" fill="#b1dfdd" />
          <Cast n={n} />
          <Chip x={544} y={39} label={'演員 ' + (s.i + 1) + ' / 6'} w={177} />
        </Scene>
      </Board>
      <Panel>
        <Choices items={['呼吸', '體表', '育幼']} value={s.shots} onChange={photo} />
        <Notebook title={'可用鏡頭 ' + (2 - s.shots.length)}>
          {s.shots.map((i) => (
            <div key={i}>{clues[n][i]}</div>
          ))}
          {!s.shots.length && '挑兩個部位調閱。'}
        </Notebook>
        <Inventory items={classes} onChange={decide} />
      </Panel>
    </Quest>
  )
}

function Sub({
  x,
  y,
  width,
  nose,
  tail,
  k = 1,
}: {
  x: number
  y: number
  width: number
  nose: number
  tail: number
  k?: number
}) {
  const h = width * 9 + 13,
    l = 78 - width * 6
  return (
    <g
      transform={'translate(' + x + ' ' + y + ') scale(' + k + ')'}
      strokeWidth="4"
      strokeLinejoin="round"
      stroke="#78441d"
    >
      <rect x={-l - 27 - tail * 12} y="-7" width="50" height="14" rx="4" fill="#78a4af" />
      <path
        d={'M' + (-l - 25 - tail * 12) + ' -23v46'}
        strokeWidth="8"
        strokeLinecap="round"
        stroke="#387482"
      />
      <path
        d={
          'M' +
          (-l - 18 - tail * 12) +
          ' -9L' +
          -l +
          ' ' +
          -h +
          'H' +
          l +
          (nose === 0
            ? 'v' + 2 * h
            : nose === 1
              ? 'a' + h + ' ' + h + ' 0 0 1 0 ' + 2 * h
              : 'q' + (h + 22) + ' 4 ' + (h + 26) + ' ' + h + 'q-4 ' + (h - 4) + ' ' + (-h - 26) + ' ' + h) +
          'H' +
          -l +
          'L' +
          (-l - 18 - tail * 12) +
          ' 9Z'
        }
        fill="#ffcb52"
      />
      <path
        d={'M' + (-l + 12) + ' ' + -h * 0.7 + 'H' + (l - 15)}
        stroke="#fff6c5"
        strokeWidth="7"
        strokeLinecap="round"
      />
      {[-1, 0, 1].map((i) => (
        <circle key={i} cx={i * 36} cy="2" r="12" fill="#6ebcd0" stroke="#236174" />
      ))}
    </g>
  )
}
function Race() {
  const { say, win } = useGame()
  const [s, set] = usePlay({
    nose: 0,
    width: 4,
    tail: 0,
    track: 0,
    t: 0,
    auto: false,
    log: [] as string[],
    ref: 0,
    read: [] as number[],
  })
  const model = subRun(s.nose, s.width, s.tail, s.track)
  const x = round(80 + 492 * clamp(s.t / Math.min(model.drag, 100))),
    r = round(80 + 492 * clamp(s.t / model.goal))
  function step() {
    if (s.t < Math.max(model.goal, model.drag)) return set({ ...s, t: s.t + 2 })
    const log = [
      ...s.log,
      '船頭 ' +
        ['方', '圓', '漸尖'][s.nose] +
        ' ／ 寬 ' +
        s.width +
        ' ／ 尾 ' +
        s.tail +
        '　' +
        model.drag +
        ' 格',
    ]
    if (!model.success) {
      set({ ...s, auto: false, log })
      return say('差了 ' + (model.drag - model.goal) + ' 格。用上一次的記錄比對船形，試著減少阻力。', 'miss')
    }
    if (s.track === 0) {
      set({ ...s, t: 0, auto: false, log, track: 1 })
      return say('衝過終點了！下一段只容得下寬度 2。動力和載量不變。', 'ok')
    }
    set({ ...s, auto: false, log })
    win('兩段航道都通過了！同樣的動力和載量下，平滑的輪廓能幫忙減少阻力。')
  }
  useTick(s.auto, 53, step)
  function ready() {
    if (!s.read.length) return say('先在參考台選一個動物，觀察牠的輪廓。')
    if (!model.fit) return say('過不了閘門。把船寬調到 ' + model.span + ' 以內。', 'miss')
    set({ ...s, t: 0, auto: true })
  }
  return (
    <Quest
      title="借魚和鯨的外形改造潛航器。在限時內跑完兩段，同時到也算贏。第二段有窄閘門。"
      theme="ocean"
      foot="造型競賽採虛構阻力指數。以體形調整維持相同載量，動力固定。寬度、轉折和尾部過渡一起決定這局的成績，沒有對應實際流體測量。"
    >
      <Board>
        <Scene h={389} label="上方設計台、下方兩條同動力航道" color="#d9eeef">
          <rect x="11" y="9" width="638" height="158" rx="21" fill="#fffcf1" />
          <Sub x={198} y={91} width={s.width} nose={s.nose} tail={s.tail} k={1.25} />
          {s.read.length === 0 ? (
            <text x="515" y="93" fontSize="21" textAnchor="middle">
              選動物看輪廓
            </text>
          ) : s.ref === 0 ? (
            <FishArt x={496} y={94} k={3.5} flip />
          ) : (
            <g transform="translate(618 41) scale(-.33 .33)">
              <Cast n={0} />
            </g>
          )}
          <path d="M0 175H660V389H0Z" fill="#9ad3d7" />
          <path d="M0 281H660" stroke="#ecfeff" strokeWidth="4" strokeDasharray="15 9" />
          <path d="M571 174V389" stroke="#256072" strokeWidth="6" strokeDasharray="12 7" />
          {s.track === 1 && (
            <path d="M369 174V207M369 250V279" stroke="#d3872d" strokeWidth="17" strokeLinecap="round" />
          )}
          <Sub x={x} y={229} width={s.width} nose={s.nose} tail={s.tail} k={0.54} />
          <path d={'M80 333H' + r} stroke="#178179" strokeWidth="11" strokeLinecap="round" />
          <g transform={'translate(' + r + ' 333)'}>
            <circle r="26" fill="#fff8cf" stroke="#2e6e68" strokeWidth="4" />
            <path
              d={
                'M0 0V-22 M0 0l' +
                Math.sin((s.t / model.goal) * 6.28) * 17 +
                ' ' +
                -Math.cos((s.t / model.goal) * 6.28) * 17
              }
              stroke="#995322"
              strokeWidth="4"
            />
          </g>
          <text x="13" y="200" fontSize="17">
            你的船
          </text>
          <text x="13" y="305" fontSize="17">
            限時線
          </text>
        </Scene>
        <div className="caption">{s.log.slice(-1)[0] || '參考台　看頭部、最寬的位置和尾部輪廓。'}</div>
      </Board>
      <Panel>
        <Row>
          <Stat
            name={'第 ' + (s.track + 1) + ' 段 · 限寬 ' + model.span}
            value={'目標 ' + model.goal + ' 格'}
          />
          <Stat name="模擬時間" value={Math.min(model.drag, s.t) + ' 格'} />
        </Row>
        <Choices
          items={['參考魚形', '參考鯨形']}
          value={s.read.length ? s.ref : -1}
          onChange={(ref) => set({ ...s, ref, read: unique([...s.read, ref]) })}
        />
        {s.read.length > 0 && (
          <div className="brief">
            {s.ref ? '鯨身中段較寬，往尾部逐漸收細。' : '魚身有平滑的前端，尾部也很少突然變窄。'}
          </div>
        )}
        <Choices
          items={['方頭', '圓頭', '漸尖頭']}
          value={s.nose}
          disabled={s.auto ? range(3) : []}
          onChange={(nose) => set({ ...s, nose, t: 0 })}
        />
        <Slide
          name="船寬"
          min={1}
          max={4}
          value={s.width}
          disabled={s.auto}
          onChange={(width) => set({ ...s, width, t: 0 })}
        />
        <Slide
          name="尾部過渡"
          max={4}
          value={s.tail}
          disabled={s.auto}
          onChange={(tail) => set({ ...s, tail, t: 0 })}
        />
        <Btn kind="main" disabled={s.auto} onClick={ready}>
          <Play size={17} />
          {s.auto ? '航行中' : '出發比賽'}
        </Btn>
      </Panel>
    </Quest>
  )
}
export default function B12() {
  const { a } = useGame()
  return a === 'a' ? <Invertebrates /> : a === 'b' ? <Costumes /> : <Race />
}
