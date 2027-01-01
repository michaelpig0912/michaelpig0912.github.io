import {
  Quest,
  Board,
  Panel,
  Scene,
  Btn,
  Stat,
  Row,
  Confirm,
  Trail,
  useGame,
  usePlay,
  Chip,
  Hit,
  Notebook,
  Inventory,
} from './core'
import { FishArt } from './wildlife'
import { range, shuffle, unique, addOrRemove } from '../lib/math'

import { reserves, reserveScore, citizenBatch } from '../model/land'
const ground = ['#b6d589', '#91d0df', '#f4ddac', '#e6d9c3']
const symbol = ['森林', '淡水', '海岸', '生活區']
function Land({ kind, x = 0, y = 0, k = 1 }: { kind: number; x?: number; y?: number; k?: number }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + k + ')'}>
      {kind === 0 ? (
        <>
          {[-1, 1, 0].map((i) => (
            <g key={i} transform={'translate(' + i * 28 + ' ' + Math.abs(i) * 12 + ')'}>
              <path d="M0 17V40" stroke="#8c5d35" strokeWidth="8" />
              <path
                d="M0-46L29 14L18 13L32 30H-32L-18 13L-29 14Z"
                stroke="#386c42"
                strokeWidth="3"
                fill={i ? '#598648' : '#82b844'}
              />
            </g>
          ))}
        </>
      ) : kind === 1 ? (
        <>
          <path
            d="M-63 35Q74 22 3-6Q-38-29 42-39"
            stroke="#e4ffff"
            strokeWidth="17"
            strokeLinecap="round"
            fill="none"
          />
          <FishArt x={0} y={0} k={1.7} />
        </>
      ) : kind === 2 ? (
        <>
          <path
            d="M-62 28Q-33 8-3 25T64 18"
            stroke="#46a9bd"
            fill="none"
            strokeWidth="16"
            strokeLinecap="round"
          />
          <g transform="rotate(10)">
            <path
              d="M0-41L14-12L47-10L23 9L31 43L0 23L-32 42L-23 8L-47-11L-14-12Z"
              fill="#f28758"
              stroke="#ae572a"
              strokeWidth="4"
            />
          </g>
        </>
      ) : (
        <>
          <rect x="-34" y="-5" width="68" height="52" fill="#fff5d1" stroke="#825033" strokeWidth="3" />
          <path d="M-54-3L0-45L54-3Z" fill="#e6825d" stroke="#954836" strokeWidth="4" />
          <rect x="-10" y="16" width="19" height="31" fill="#825033" />
        </>
      )}
    </g>
  )
}
function Paths() {
  const { win, say } = useGame(),
    [s, set] = usePlay({ ids: [] as number[], focus: 0, part: 0, last: [] as number[] })
  const x = (i: number) => 116 + (i % 3) * 214,
    y = (i: number) => 72 + Math.floor(i / 3) * 130
  const score = reserveScore(s.ids),
    tile = reserves[s.focus]
  const first = s.part === 0
  function toggle(i: number) {
    if (s.ids.length === 3 && !s.ids.includes(i)) {
      set({ ...s, focus: i })
      return say('預算用完了。點已保護的地塊可以撤回，再換地方。')
    }
    set({ ...s, focus: i, ids: addOrRemove(s.ids, i) })
  }
  function check() {
    if (!score.access) return say('這次要讓村落和漁港保持開放。試試另一塊地。', 'miss')
    if (!score.connected) return say('三塊保護地要邊靠邊，不算對角。', 'miss')
    if (!score.source) return say('至少留下一處島上特有的霧蛙棲地。', 'miss')
    if (first) {
      if (!score.forest) return say('兩側霧蛙的斑紋不同，兩邊都需要通道。', 'miss')
      set({ ...s, last: s.ids, part: 1 })
      return say('林間路接好了。預算相同，這次要串起山林、淡水與海岸。', 'ok')
    }
    if (!score.coast) return say('一共需要三種棲地，還有哪一種沒保住？', 'miss')
    win('兩張圖都完成了。第二張保住更多類型的棲地，卻少照顧到一側霧蛙。')
  }
  return (
    <Quest
      title={
        first
          ? '點三塊相鄰的地，讓兩側霧蛙能沿著森林廊道來往。村落和漁港要留給居民。'
          : '重新分配三塊地。連起森林、淡水和海岸，保留至少一處霧蛙棲地，避開村落和漁港。'
      }
      foot="臺灣地景元素組合而成的虛構島嶼。霧蛙是只住在這座島上的虛構特有種，假設斑紋差異可遺傳。真實保護區須另調查地形、族群與居民需要。"
    >
      <Board>
        <Scene role="group" label="上山下海的九格保護地圖" color="#e3eedd" h={406}>
          {reserves.map(({ name, terrain, trait }, i) => {
            const keep = s.ids.includes(i)
            return (
              <Hit key={name} x={x(i)} y={y(i)} label={name} active={keep} on={() => toggle(i)}>
                <rect
                  x="-98"
                  y="-58"
                  width="196"
                  height="116"
                  rx="17"
                  fill={ground[terrain]}
                  stroke={keep ? '#144e36' : '#fffaf3'}
                  strokeWidth={keep ? 6 : 3}
                />
                <Land x={-49} y={-2} kind={terrain} k={0.65} />
                <text x="36" y="-12" fontSize="20" textAnchor="middle">
                  {name}
                </text>
                <text x="36" y="24" fontSize="17" textAnchor="middle">
                  {trait ? trait + '霧蛙' : symbol[terrain]}
                </text>
                {keep && (
                  <g>
                    <circle cx="-77" cy="-42" r="16" fill="#205f42" />
                    <path d="M-85-43l6 7 11-13" fill="none" stroke="#fff" strokeWidth="4" />
                  </g>
                )}
              </Hit>
            )
          })}
          {s.ids.flatMap((i) =>
            s.ids
              .filter((j) => j > i && (j - i === 3 || (j - i === 1 && i % 3 !== 2)))
              .map((j) => (
                <path
                  key={i + '-' + j}
                  stroke="#1a6a4a"
                  strokeWidth="12"
                  strokeLinecap="round"
                  d={
                    i + 3 === j
                      ? 'M' + x(i) + ' ' + (y(i) + 48) + 'v34'
                      : 'M' + (x(i) + 89) + ' ' + y(i) + 'h36'
                  }
                />
              )),
          )}
        </Scene>
      </Board>
      <Panel>
        <Row>
          <Stat name="已保護" value={s.ids.length + ' / 3'} />
          <Stat name="廊道" value={score.connected ? '連通' : '未連通'} />
        </Row>
        <Notebook title={tile.name + ' · ' + symbol[tile.terrain]}>
          {tile.species.join('、') || '村民日常生活所需。'}
          {tile.trait && '。霧蛙有' + tile.trait + '型。'}
        </Notebook>
        <Row>
          <Stat name="霧蛙型別" value={score.source} />
          <Stat name="物種" value={score.kinds} />
          <Stat
            name="棲地類型"
            value={unique(s.ids.map((i) => reserves[i].terrain).filter((n) => n !== 3)).length}
          />
        </Row>
        {!first && <div className="brief">上次連起了 {s.last.map((i) => reserves[i].name).join('、')}。</div>}
        <Row>
          <Btn onClick={() => set({ ...s, ids: [] })}>重畫</Btn>
          <Btn kind="main" onClick={check}>
            確認保護區
          </Btn>
        </Row>
      </Panel>
    </Quest>
  )
}
const guests = [
  {
    name: '斑條螺',
    alien: [4, 12, 33, 54, 70],
    native: [67, 59, 42, 26, 11],
    proof: '多地都有擴散紀錄，對照樣區確認排擠原有食物來源。',
  },
  {
    name: '青邊草',
    alien: [9, 10, 8, 9, 10],
    native: [56, 57, 55, 57, 57],
    proof: '長期只在引入點出現。追蹤範圍內沒有發現危害。',
  },
  {
    name: '琥珀蟲',
    alien: [2, 10, 13, 29, 38],
    native: [61, 65, 59, 54, 48],
    proof: '同行觀察員對物種身分有疑問，競爭調查的紀錄尚未確認。',
  },
]
function Visitors() {
  const { seed, say, win } = useGame(),
    [s, set] = usePlay({ i: 0, read: [] as number[], plan: -1 })
  const id = shuffle(range(3), seed * 177)[s.i],
    v = { ...guests[id], name: guests[(id + seed - 1) % 3].name }
  function pick(n: number) {
    if (s.read.length >= 2 && !s.read.includes(n)) return say('只夠查兩個站。先撤下一個，再換。')
    set({ ...s, read: addOrRemove(s.read, n) })
  }
  function send() {
    if (!s.read.includes(0)) return say('查過幾季的數量變化，再決定要怎麼處理。')
    if (id === 2 && !s.read.includes(1)) return say('調查員說有近似種混在裡面。用照片確認數量紀錄。')
    if (id !== 2 && !s.read.includes(2)) return say('身分已經核對過了。現在還需要查對其他物種的影響。')
    if (s.plan !== id)
      return say(
        id === 0
          ? '除了擴散，已經有排擠原生種的證據。'
          : id === 1
            ? '引入不等於已經造成危害。'
            : '一起變化可能還有別的原因。',
        'miss',
      )
    if (s.i === 2) return win('三份紀錄都有了去處。區分外來和入侵，需要找擴散、影響和替代解釋。')
    set({ i: s.i + 1, read: [], plan: -1 })
    say('處理案已存下。下一個引入點的紀錄不同。', 'ok')
  }
  return (
    <Quest
      title="三個外來訪客，各有兩個調查時段。選要查的紀錄，決定要優先防擴散、例行觀察，或加做對照。"
      theme="ocean"
      foot="所有物種和資料均為虛構。已知由人為引入。這裡用有危害證據的擴散作為優先防範條件，真實管理需要專業評估。"
    >
      <Board>
        <Scene label="外來生物追蹤站" role="group" color="#e9efcf" h={195}>
          {['數量變化', '體色照片', '競爭調查'].map((name, i) => (
            <g key={i} transform={'translate(' + (115 + i * 215) + ' 75)'}>
              <Land kind={[0, 2, 1][i]} y={-8} k={0.94} />
              <Chip
                x={0}
                y={75}
                w={190}
                h={58}
                active={s.read.includes(i)}
                label={name}
                action={() => pick(i)}
              />
            </g>
          ))}
        </Scene>
        <Trail
          h={178}
          xLabel="調查季"
          max={80}
          lines={
            s.read.includes(0)
              ? [
                  { label: id === 2 ? '待查紀錄' : v.name, values: v.alien },
                  { label: '原生族群', values: v.native },
                ]
              : []
          }
        />
      </Board>
      <Panel>
        <Row>
          <Stat name={'引入點 ' + (s.i + 1) + ' / 3'} value={v.name} />
          <Stat name="調查時段" value={s.read.length + ' / 2'} />
        </Row>
        <Notebook title={id === 2 ? '監測手記 · 疑似混入近似種' : '監測手記 · 物種已核對'}>
          {s.read.includes(1) &&
            (id === 2
              ? '照片裡混有外形相近的原生種，數字需要重查。同期還有乾旱。'
              : '照片和原先的鑑定相符。')}{' '}
          {s.read.includes(2)
            ? v.proof
            : !s.read.length
              ? '在地圖上選兩個調查站。'
              : '還可以換站，點亮的站再點一次就能撤下。'}
        </Notebook>
        <Inventory
          items={['優先防堵擴散', '暫無危害，例行觀察', '原因未明，加做對照']}
          value={s.plan}
          onChange={(plan) => set({ ...s, plan })}
          cols={1}
        />
        <Confirm onClick={send}>派出小隊</Confirm>
      </Panel>
    </Quest>
  )
}

const times = ['清晨', '中午', '傍晚'],
  places = ['花圃', '小池', '操場']
const short = (id: number) => places[id % 3] + times[Math.floor(id / 3)]
function Volunteers() {
  const { win, say, seed } = useGame(),
    [s, set] = usePlay({ round: 0, omit: [] as number[], plan: [] as number[], message: -1, join: false })
  const { gap, reports } = citizenBatch(seed + s.round),
    distinct = reports.filter((_, i) => !s.omit.includes(i))
  const tag = (id: number) => String.fromCharCode(65 + id)
  function merge() {
    if (distinct.length !== 7 || unique(distinct).length !== 7)
      return say('同一張照片被轉交了兩次。只留一份，別漏掉不同照片。', 'miss')
    set({ ...s, join: true })
    say('七筆不同的觀察整理好了，找兩段沒人去過的時段。', 'ok')
  }
  function fill(id: number) {
    if (!s.plan.includes(id) && s.plan.length >= 2) return say('兩隊都排滿了。再點一次可以換班。')
    set({ ...s, plan: addOrRemove(s.plan, id) })
  }
  function run() {
    if (!gap.every((n) => s.plan.includes(n))) return say('已經有人去的時段不必再派人。找找問號。', 'miss')
    if (s.message !== 1) return say('沒看到生物，和沒有人到場是兩種紀錄。把觀察時間與地點也留下來。', 'miss')
    if (s.round === 1) return win('兩次觀察都補到缺口了。做校園調查時，記得也留下觀察過但沒看見的紀錄。')
    set({ round: 1, omit: [], plan: [], message: -1, join: false })
    say('換了一批志工，盲區也換了。再排一次。', 'ok')
  }
  return (
    <Quest
      title={
        s.join
          ? '派兩隊補齊空白時段，再選一項校園觀察日的做法。'
          : '八筆志工投稿裡有一張相片重複上傳。點掉其中一份，再合併大家的觀察。'
      }
      theme="sky"
      foot="演練公民科學的資料整理。字母是模擬的照片識別碼，地點都是虛構場景，不存取相機或個人位置。"
    >
      <Board>
        <Scene label="志工資料與校園時段表" role="group" color="#e2efe1" h={360}>
          {s.join ? (
            <>
              {places.map((p, j) => (
                <text key={p} x={199 + j * 176} y="40" fontSize="23" textAnchor="middle">
                  {p}
                </text>
              ))}
              {times.map((t, j) => (
                <text key={t} x="63" y={113 + j * 99} fontSize="21" textAnchor="middle">
                  {t}
                </text>
              ))}
              {range(9).map((i) => (
                <Chip
                  key={i}
                  x={199 + (i % 3) * 176}
                  y={105 + Math.floor(i / 3) * 99}
                  label={s.plan.includes(i) ? '補查' : gap.includes(i) ? '？' : '相片 ' + tag(i)}
                  w={160}
                  h={79}
                  action={() => fill(i)}
                  aria={short(i)}
                  active={s.plan.includes(i)}
                  bg={gap.includes(i) ? '#ffebac' : '#ffffff'}
                />
              ))}
            </>
          ) : (
            reports.map((id, i) => (
              <Hit
                key={i}
                x={168 + 324 * (i % 2)}
                y={53 + 85 * Math.floor(i / 2)}
                active={!s.omit.includes(i)}
                label={'投稿 ' + (i + 1)}
                on={() => set({ ...s, omit: addOrRemove(s.omit, i) })}
              >
                <rect
                  x="-151"
                  y="-34"
                  width="302"
                  height="68"
                  rx="14"
                  stroke="#739672"
                  strokeWidth="2"
                  fill={s.omit.includes(i) ? '#d6dacc' : '#fffdf4'}
                />
                <Land kind={id % 3} x={-108} y={0} k={0.42} />
                <text x="34" y="8" fontSize="21" textAnchor="middle">
                  {tag(id)}　{short(id)}
                </text>
                {s.omit.includes(i) && <path d="M-117 0H124" stroke="#a95236" strokeWidth="6" />}
              </Hit>
            ))
          )}
        </Scene>
      </Board>
      <Panel>
        <Row>
          <Stat name="觀察日" value={s.round + 1 + ' / 2'} />
          <Stat
            name={s.join ? '巡查隊' : '相片'}
            value={s.join ? s.plan.length + ' / 2' : distinct.length + ' 張'}
          />
        </Row>
        {s.join ? (
          <>
            <Notebook title="補查班表">{s.plan.map(short).join('、') || '點地圖派出小隊。'}</Notebook>
            <Inventory
              items={['只報拍到動物的場次', '各區定時觀察，記下空結果', '空白代表沒有生物']}
              cols={1}
              value={s.message}
              onChange={(message) => set({ ...s, message })}
            />
            <Confirm onClick={run}>派出小隊</Confirm>
          </>
        ) : (
          <>
            <Notebook title="同一封投稿">核對字母、地點和時間。點一次會劃掉，再點就能復原。</Notebook>
            <Confirm onClick={merge}>合併觀察</Confirm>
          </>
        )}
      </Panel>
    </Quest>
  )
}
export default function B16() {
  const { a } = useGame()
  return a === 'a' ? <Paths /> : a === 'b' ? <Visitors /> : <Volunteers />
}
