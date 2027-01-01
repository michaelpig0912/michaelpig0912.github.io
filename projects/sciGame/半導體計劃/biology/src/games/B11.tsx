import { ZoomIn } from 'lucide-react'
import {
  Quest,
  Board,
  Panel,
  Scene,
  Btn,
  Choices,
  Slide,
  Confirm,
  useGame,
  usePlay,
  Notebook,
  Inventory,
} from './core'
import { Seedling } from './wildlife'
import { range, shuffle, unique } from '../lib/math'

function Nursery({
  type,
  x,
  y,
  season = 0,
  k = 1,
}: {
  type: number
  x: number
  y: number
  season?: number
  k?: number
}) {
  return (
    <g
      transform={'translate(' + x + ' ' + y + ') scale(' + k + ')'}
      stroke="#315934"
      strokeLinejoin="round"
      strokeWidth="2.8"
    >
      <ellipse rx="96" ry="16" cy="6" fill="#a3bc56" />
      {type === 0 ? (
        <>
          {range(16).map((j) => (
            <g
              key={j}
              transform={
                'translate(' +
                (-70 + (j % 8) * 19) +
                ' ' +
                (j < 8 ? -16 : 4) +
                ') rotate(' +
                Math.sin(j) * 13 +
                ')'
              }
            >
              {season === 1 && j % 3 === 1 && (
                <>
                  <path d="M0 0V-104" stroke="#aa5e2e" strokeWidth="4" />
                  <ellipse cy="-112" rx="9" ry="16" fill="#d69047" />
                </>
              )}
              <path
                d="M0 6Q-22-27-12-37L0-25Q2-46 16-46Q22-23 10-16L20-20Z"
                fill={j % 2 ? '#88c556' : '#b2d653'}
              />
            </g>
          ))}
        </>
      ) : type === 1 ? (
        <>
          {[-55, -18, 19, 54].map((a, j) => (
            <g key={a} transform={'rotate(' + a + ') scale(' + (j % 3 ? 0.97 : 0.72) + ')'}>
              <path d="M0 0Q-6-100 0-190" fill="none" strokeWidth="5" />
              {range(8).map((i) => (
                <g key={i} transform={'translate(0 ' + (-45 - i * 18) + ') scale(' + (1.1 - i * 0.078) + ')'}>
                  {[-1, 1].map((f) => (
                    <path
                      key={f}
                      transform={'scale(' + f + ' 1)'}
                      d="M0 2Q29 8 44-24Q20-26 0 2Z"
                      fill={j % 2 ? '#6cb462' : '#8dc555'}
                    />
                  ))}
                </g>
              ))}
            </g>
          ))}
        </>
      ) : type === 2 ? (
        <g>
          <path d="M-11 10L0-192L11 10Z" fill="#986140" />
          {[0, 1, 2].map((i) => (
            <path
              key={i}
              transform={'translate(0 ' + (-51 - i * 53) + ') scale(' + (1 - i * 0.19) + ')'}
              d="M-105 13L-36-46L-60-48L0-134L60-48L36-46L105 13Q42-3 0 11Q-36-2-105 13Z"
              fill={['#35795b', '#4d9e64', '#78ba68'][i]}
            />
          ))}
          {season === 2 && (
            <g transform="translate(58 -84) rotate(-19)" fill="#bb8550" stroke="#784725">
              <ellipse rx="21" ry="36" />
              {range(4).map((i) => (
                <path d={'M-16 ' + (i * 13 - 20) + 'l16 9 16-9'} key={i} fill="none" />
              ))}
            </g>
          )}
        </g>
      ) : (
        <>
          <path d="M0 0Q-17-76 0-162" strokeWidth="7" fill="none" />
          {[-1, 1].map((n, j) => (
            <path
              key={n}
              d="M0 0Q-83 21-87-46Q-23-65 0 0Z"
              transform={'translate(-4 ' + (-41 - 47 * j) + ') scale(' + n + ' 1)'}
              fill="#6ab554"
            />
          ))}
          {season === 1 ? (
            <g transform="translate(0 -168)">
              {range(6).map((n) => (
                <ellipse
                  key={n}
                  transform={'rotate(' + n * 60 + ')'}
                  cy="-25"
                  ry="28"
                  rx="20"
                  fill="#ffab9d"
                  stroke="#ae4851"
                />
              ))}
              <circle r="20" fill="#efb13f" />
            </g>
          ) : season === 2 ? (
            <g transform="translate(0 -165)">
              <circle cy="10" r="39" fill="#ffa368" stroke="#ba513b" />
              <ellipse rx="12" ry="20" cy="10" fill="#8f4d34" stroke="none" />
            </g>
          ) : (
            <Seedling x={0} y={-158} k={0.78} />
          )}
        </>
      )}
    </g>
  )
}
const seasons = ['生長期', '繁殖期', '後期']
const badges = ['蘚苔植物', '蕨類植物', '裸子植物', '被子植物']
const clues = [
  ['矮小成片，沒有真正的維管束。', '伸出帶有孢子囊的細柄。', '沒有花或種子的紀錄。'],
  ['有維管束，幼葉捲曲。', '翻起葉背看看褐色小點。', '沒有花或種子的紀錄。'],
  ['有維管束，針狀葉。', '沒有看到花朵。', '球果鱗片間有種子，沒有果實包住種子。'],
  ['有維管束，還沒看到花。', '有花朵開放。', '剖開果實看見裡面的種子。'],
]
function Shop() {
  const { seed, say, win } = useGame(),
    [s, set] = usePlay({
      slot: 0,
      season: 0,
      lens: 0,
      seen: [0],
      album: [] as number[],
      checked: [] as number[],
      deep: false,
    })
  const order = shuffle(range(4), seed * 521),
    current = order[s.slot]
  const check = (season: number) => {
    const seen = unique([...s.seen, season])
    set({ ...s, season, seen, lens: 0 })
  }
  function inspect() {
    const lens = (s.lens + 1) % 4
    set({ ...s, lens, deep: s.deep || lens === 3 })
  }
  function stamp(n: number) {
    if (!s.seen.includes(0) || !s.seen.includes(current > 1 ? 2 : 1))
      return say('要記錄生長期，再挑有孢子囊或種子的時期補拍。')
    if (current === 1 && !s.deep) return say('到繁殖期放大葉背，看看那些小點裡面是什麼。')
    if (n !== current) return say('沒看到花可能只是時間不對。留意維管束、孢子囊和包住種子的構造。', 'miss')
    const album = [...s.album, n]
    if (album.length === 4) {
      set({ ...s, album })
      return win('花店的標籤都回來了。前三類不開花，有些靠孢子，有些有種子。')
    }
    set({ ...s, slot: s.slot + 1, season: 0, seen: [0], lens: 0, album })
    say(badges[n] + ' 已歸位。下一盆來了。', 'ok')
  }
  return (
    <Quest
      title="先看每盆的生長期，再找孢子囊或種子。遇到蕨葉，別忘了翻到背面，再替四盆植物分類。"
      foot="四盆是各類的一種代表，時序為簡化紀錄。松樹的球果並非果實。孢子囊堆由許多孢子囊組成，裡面有孢子。"
    >
      <Board>
        <Scene label="季節櫥窗與葉背放大鏡" h={375} color="#e3f0d0">
          <path d="M0 308H660V375H0Z" fill="#bd8a5d" />
          <path d="M0 335H660" stroke="#835539" strokeWidth="6" />
          <rect x="39" y="20" width="581" height="277" fill="#fdfae7" rx="80" />
          {!s.lens ? (
            <Nursery type={current} x={330} y={292} k={1.08} season={s.season} />
          ) : (
            <>
              <circle cx="330" cy="161" r="128" fill="#eef2c7" stroke="#4a745d" strokeWidth="7" />
              {s.lens === 1 ? (
                <g transform="translate(328 164) rotate(45)">
                  <path d="M0 117Q-120 4 0-107Q129-10 0 117Z" fill="#97c65a" />
                  <path d="M0-105V116" stroke="#3b8738" strokeWidth="4" />
                  {range(10).map((i) => (
                    <circle
                      key={i}
                      r="10"
                      cx={i % 2 ? 25 : -25}
                      cy={Math.floor(i / 2) * 32 - 66}
                      fill="#9c5124"
                    />
                  ))}
                </g>
              ) : s.lens === 2 ? (
                <g stroke="#90622d" strokeWidth="4">
                  {range(10).map((i) => (
                    <g key={i} transform={'translate(330 160) rotate(' + 36 * i + ')'}>
                      <path d="M0 0V-58" />
                      <ellipse cy="-78" rx="22" ry="28" fill="#d49345" />
                      <path d="M-14-88Q4-99 14-87" fill="none" stroke="#ffd782" />
                    </g>
                  ))}
                </g>
              ) : (
                <g transform="translate(328 154)">
                  <path
                    d="M-64 80A96 96 0 1 1 86-53"
                    stroke="#a9632e"
                    strokeWidth="16"
                    fill="none"
                    strokeDasharray="14 4"
                  />
                  {range(14).map((i) => (
                    <circle
                      key={i}
                      cx={Math.cos(i * 2.4) * (i * 6 + 8)}
                      cy={Math.sin(i * 2.4) * (i * 5 + 11)}
                      r="10"
                      fill="#976125"
                      stroke="#6a4c28"
                    />
                  ))}
                </g>
              )}
            </>
          )}
          <text fontSize="23" x="330" y="363" fill="#fffdf4" textAnchor="middle">
            {s.lens
              ? ['', '葉背 · 孢子囊堆', '一堆裡有許多孢子囊', '一個孢子囊內有孢子'][s.lens]
              : '第 ' + (s.slot + 1) + ' 盆 · ' + seasons[s.season]}
          </text>
        </Scene>
      </Board>
      <Panel>
        <Choices
          items={seasons.map((v, i) => v + (s.seen.includes(i) ? ' ✓' : ''))}
          value={s.season}
          onChange={check}
        />
        <Notebook title="標本觀察">{clues[current][s.season]}</Notebook>
        {current === 1 && s.season === 1 && (
          <Btn kind="amber" onClick={inspect}>
            <ZoomIn size={17} />
            {['翻到葉背', '放大一堆', '再進一層', '看全株'][s.lens]}
          </Btn>
        )}
        <Inventory items={badges} disabled={s.album} onChange={stamp} />
      </Panel>
    </Quest>
  )
}
const pots = ['玉米', '菜豆'],
  shelf = ['窗邊', '中排', '遮蔭']
function Sprouts() {
  const { seed, say, win } = useGame(),
    [s, set] = usePlay({
      slot: 0,
      light: 0,
      water: 0,
      shelf: 2,
      time: 0,
      look: 0,
      cot: -1,
      root: -1,
      heard: [] as number[],
      saved: [] as number[],
    })
  const id = (seed - 1 + s.slot) % 2,
    cloud = (seed + 1) % 2
  const order = (Math.floor((seed - 1) / 2) + s.slot) % 2,
    targetSun = 2 - order,
    actual = s.light + 2 - s.shelf - cloud,
    targetWater = 1 + order
  const good = actual === targetSun && s.water === targetWater
  const inspect = (look: number) => set({ ...s, look, heard: s.time ? unique([...s.heard, look]) : s.heard })
  function grow() {
    if (!good)
      return say(
        s.water !== targetWater ? '水量指標偏離展窗目標。再調整一下。' : '這扇窗的補光和位置會一起改變亮度。',
        'miss',
      )
    set({ ...s, time: 1, heard: [0], look: 0 })
    say('新芽出來了，換角度找證據。', 'ok')
  }
  function save(pick: number) {
    if (!s.heard.includes(1) || !s.heard.includes(2)) return say('葉脈有水霧擋住了。再查子葉和根。')
    if (s.cot !== id || s.root !== id)
      return say('先留下兩張正確的觀察標籤。再看子葉數和根裡有沒有最粗的主根。', 'miss')
    if (pick !== id) return say('先點算子葉，再用根系核對。', 'miss')
    if (s.slot === 1) return win('展窗布置好了。光和水會影響生長，分類要靠植物本身的特徵。')
    set({ ...s, slot: 1, time: 0, look: 0, cot: -1, root: -1, heard: [], saved: [id] })
    say('這一盆是' + pots[id] + '。另一格需要不同的環境。', 'ok')
  }
  return (
    <Quest
      title="把光度和水量調到訂單上的指數。兩盆都要長出新芽，雨霧遮住葉脈時就換角度分類。"
      theme="sky"
      foot="玉米與菜豆是兩種代表。展示櫃的光、水數字只用於本局，無法代表整類植物的需求。玉米的一枚子葉在種子裡，這裡用剖面表示。"
    >
      <Board>
        <Scene label="兩種種苗的玻璃展窗" h={390} color="#d6eced">
          <rect
            x="23"
            y="25"
            width="614"
            height="330"
            rx="33"
            fill="#f2faf2"
            stroke="#5f9d95"
            strokeWidth="4"
          />
          <circle cx="92" cy="100" r={32} fill={cloud ? '#c2d1dc' : '#f7d16a'} />
          {range(9).map((i) => (
            <path
              key={i}
              transform={'translate(93 99) rotate(' + i * 40 + ')'}
              d="M0-43V-58"
              stroke="#ebb038"
              strokeWidth="6"
            />
          ))}
          <rect x="22" y="249" width="616" height="107" rx="22" fill="#dfb279" />
          {!s.time ? (
            <g transform={'translate(' + (135 + 193 * s.shelf) + ' 236)'}>
              <path d="M-69-51H69L49 48H-49Z" fill="#c77947" stroke="#8b4d33" strokeWidth="4" />
              <ellipse cy="-51" rx="69" ry="17" fill="#805030" />
              <ellipse rx="23" ry="13" cy="-62" fill={id ? '#b2273a' : '#fabc32'} />
            </g>
          ) : s.look === 1 ? (
            <g transform="translate(329 172)">
              {id ? (
                [-1, 1].map((f) => (
                  <ellipse
                    key={f}
                    cx={f * 62}
                    cy="-3"
                    rx="60"
                    ry="87"
                    stroke="#74693a"
                    strokeWidth="5"
                    fill="#d9d56a"
                  />
                ))
              ) : (
                <>
                  <path
                    d="M-97 38Q-127-111 31-99Q143-73 58 85Q-22 125-97 38"
                    fill="#f6c04b"
                    stroke="#ab772a"
                    strokeWidth="5"
                  />
                  <ellipse cx="-39" cy="23" rx="36" ry="51" fill="#b4ca59" stroke="#4b7c3a" strokeWidth="4" />
                </>
              )}
              <text textAnchor="middle" y="137" fontSize="22">
                {id ? '子葉左右各一片' : '種子剖面 · 綠色是一枚子葉'}
              </text>
            </g>
          ) : (
            <g transform="translate(330 239)">
              {id ? (
                <>
                  <path
                    d="M0 5V-112M0-72Q-87-48-119-116Q-43-160 0-72M0-86Q40-156 114-121Q95-58 0-86"
                    fill="#69aa54"
                    stroke="#428041"
                    strokeWidth="6"
                  />
                </>
              ) : (
                range(5).map((i) => (
                  <path
                    key={i}
                    transform={'rotate(' + (i - 2) * 23 + ')'}
                    d="M0 0Q-38-97 4-184Q9-88 0 0"
                    fill="#7fbb46"
                    stroke="#3d7634"
                    strokeWidth="3"
                  />
                ))
              )}
              {s.look === 2 ? (
                <g stroke="#7e512f" fill="none" strokeWidth="3.6">
                  {id ? (
                    <>
                      <path d="M0 0V106" strokeWidth="10" />
                      {range(8).map((i) => (
                        <path
                          key={i}
                          d={'M0 ' + (15 + i * 9) + 'l' + (i % 2 ? 1 : -1) * (58 - i * 5) + ' 24'}
                        />
                      ))}
                    </>
                  ) : (
                    range(10).map((i) => (
                      <path key={i} d={'M0 0q' + (i - 4.5) * 23 + ' 29 ' + (i - 4.5) * 28 + ' 100'} />
                    ))
                  )}
                </g>
              ) : (
                <>
                  {range(8).map((i) => (
                    <ellipse
                      key={i}
                      opacity=".66"
                      fill="#fff"
                      rx="84"
                      ry="42"
                      cx={Math.sin(i * 2) * 91}
                      cy={-79 - i * 10}
                    />
                  ))}
                  <text y="66" textAnchor="middle" fontSize="21">
                    水霧把葉脈遮住了
                  </text>
                </>
              )}
            </g>
          )}
          <text x="330" y="382" fontSize="21" textAnchor="middle">
            展窗 {s.slot + 1}　{cloud ? '陰天' : '晴天'}　光度 {Math.max(0, actual)}　水量 {s.water}
          </text>
        </Scene>
      </Board>
      <Panel>
        {!s.time ? (
          <>
            <Notebook title="展窗訂單">
              光度 {targetSun}　水量 {targetWater}。窗邊最亮，陰天少一格。
            </Notebook>
            <Choices items={shelf} value={s.shelf} onChange={(shelf) => set({ ...s, shelf })} />
            <Slide name="補光" max={2} value={s.light} onChange={(light) => set({ ...s, light })} />
            <Slide name="水量" max={2} value={s.water} onChange={(water) => set({ ...s, water })} />
            <Confirm onClick={grow}>快轉到發芽</Confirm>
          </>
        ) : (
          <>
            <Choices items={['葉脈', '子葉', '根系']} value={s.look} onChange={inspect} />
            {s.look === 1 && (
              <Choices
                items={['一枚子葉', '兩枚子葉']}
                value={s.cot}
                onChange={(cot) => set({ ...s, cot })}
              />
            )}
            {s.look === 2 && (
              <Choices items={['鬚根', '明顯主根']} value={s.root} onChange={(root) => set({ ...s, root })} />
            )}
            <Notebook title="認領架">
              要用兩樣證據分類。只有一枚子葉的代表有鬚根，兩枚子葉的代表可見主根。
            </Notebook>
            <Choices items={['單子葉', '雙子葉']} onChange={save} />
          </>
        )}
      </Panel>
    </Quest>
  )
}
export default function B11() {
  const { a } = useGame()
  return a === 'a' ? <Shop /> : <Sprouts />
}
