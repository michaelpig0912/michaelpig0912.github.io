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
  Arrow,
  Notebook,
  Inventory,
  Pulse,
} from './core'
import { range, unique } from '../lib/math'

const food = ['飯粒', '蛋白團']
function Grains({
  x,
  y,
  n = 0,
  k = 1,
  protein = false,
}: {
  x: number
  y: number
  n?: number
  k?: number
  protein?: boolean
}) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + k + ')'}>
      {range(8).map((i) => (
        <g
          key={i}
          transform={
            'translate(' +
            ((i % 4) - 1.5) * (19 + n * 9) +
            ' ' +
            (Math.floor(i / 4) - 0.5) * (17 + n * 17) +
            ') rotate(' +
            i * 22 +
            ')'
          }
        >
          <ellipse
            rx={18 - n * 4}
            ry={15 - n * 4}
            fill={protein ? '#ffc68d' : '#ffffef'}
            stroke={protein ? '#ba7144' : '#997444'}
            strokeWidth="2"
          />
        </g>
      ))}
    </g>
  )
}
function Breakdown() {
  const { seed, win, say } = useGame(),
    [s, set] = usePlay({
      kind: (seed - 1) % 2,
      n: 0,
      m: 0,
      site: 0,
      passed: false,
      photos: [] as number[],
      left: [] as number[],
    })
  const protein = s.kind === 1
  const go = (action: number) => {
    if (action === 0) {
      if (s.site !== 0) return say('這裡沒有牙齒，先回口腔。')
      set({ ...s, n: Math.min(2, s.n + 1) })
      say('顆粒變碎了，放大框裡還連成一串。')
      return
    }
    if (action === 1) {
      if (s.site !== 1) return say('攪拌器在胃這一站。')
      set({ ...s, n: 2 })
      say('翻動、混勻。再看看分子的形狀。')
      return
    }
    if (action === 2) {
      if (!s.n) return say('委託要兩張對照圖。先在口腔磨碎或到胃攪拌，再回來拍分子變化。')
      const match = s.site === 2 || s.site === Number(protein)
      if (!match) return say(protein ? '口腔這一站沒有合適的分解工具。' : '在胃這一站，長鏈沒有再變短。')
      set({ ...s, m: s.site === 2 ? 2 : Math.max(s.m, 1) })
      say(s.site === 2 ? '小腸完成了分解。' : '長鏈被切成短鏈，還能繼續分解。', 'ok')
      return
    }
    if (s.site !== 2) return say('找找主要的吸收區。')
    if (s.m < 2) {
      set({ ...s, left: unique([...s.left, s.kind]) })
      return say('分子卡在通道口，顆粒碎了也過不去。', 'miss')
    }
    const photos = unique([...s.photos, s.kind])
    set({ ...s, photos, passed: true })
    if (photos.length === 2) win('葡萄糖和胺基酸都通過了，磨碎跟分解扮演不同角色。')
    else say('成功吸收' + (protein ? '胺基酸' : '葡萄糖') + '，換另一種食物跟拍。', 'ok')
  }
  return (
    <Quest
      title="先磨碎或攪拌，再分解。讓飯粒和蛋白團的消化產物通過小腸吸收區。"
      theme="sunset"
      foot="以澱粉和蛋白質為例。磨碎可增加接觸面積，食物分解需要合適的消化酵素。為凸顯差異，可自由回到先前站點重看。"
    >
      <Board>
        <Scene label="食物路線和分子放大模型" color="#f9dfc3" h={345} role="group">
          <path d="M100 59H558" stroke="#9f5348" strokeWidth="13" />
          {['口腔', '胃', '小腸'].map((label, i) => (
            <Chip
              key={label}
              x={106 + i * 224}
              y={59}
              w={157}
              active={s.site === i}
              action={() => set({ ...s, site: i })}
              label={label}
            />
          ))}
          <rect x="17" y="110" width="211" height="212" rx="20" fill="#ffeedd" />
          <text fontSize="20" x="124" y="151" textAnchor="middle">
            顆粒
          </text>
          <Grains x={121} y={225} k={1.32} n={s.n} protein={protein} />
          <rect x="249" y="110" width="390" height="212" rx="20" fill="#fffef2" />
          <text x="410" y="150" fontSize="19" textAnchor="middle">
            分子放大鏡
          </text>
          <path d="M557 113V198M557 243V319" stroke="#a15b41" strokeWidth="12" />
          {range(6).map((i) => {
            const point = s.passed,
              x = point ? 595 : 303 + i * 37,
              y = point ? 163 + i * 22 : 207 + (i % 2) * 22
            return (
              <g key={i}>
                {i < 5 && !point && (s.m === 0 || (s.m === 1 && i % 2 === 0)) && (
                  <path
                    d={'M' + x + ' ' + y + 'l37 ' + (i % 2 ? -22 : 22)}
                    stroke="#764127"
                    strokeWidth="7"
                  />
                )}
                <circle
                  cx={x}
                  cy={y}
                  r={point ? 10 : 15}
                  fill={protein ? '#ab8bd4' : '#6abba1'}
                  stroke={protein ? '#714297' : '#275946'}
                  strokeWidth="2"
                />
              </g>
            )
          })}
          <text x="397" y="291" fontSize="20" textAnchor="middle">
            {s.m === 2 ? (protein ? '胺基酸' : '葡萄糖') : s.m === 1 ? '短鏈' : protein ? '蛋白質' : '澱粉'}
          </text>
        </Scene>
        {s.passed && <div className="caption">磨碎後　●─●─●─●　　分解後　●　●　●　●</div>}
      </Board>
      <Panel>
        <Choices
          items={food.map((n, i) => n + (s.photos.includes(i) ? ' ✓' : ''))}
          value={s.kind}
          onChange={(kind) => set({ ...s, n: 0, m: 0, kind, site: 0, passed: false })}
        />
        <div className="brief">點上方路線換站，再挑一個動作。</div>
        <Inventory items={['牙齒磨碎', '胃攪拌', '消化液作用', '試著吸收']} onChange={go} />
        <Notebook title="已通過">
          {s.photos.map((i) => (i ? '胺基酸' : '葡萄糖')).join('、') || '吸收口還在等候'}
        </Notebook>
      </Panel>
    </Quest>
  )
}
const roads = ['唾液腺', '胃腺', '肝臟的膽汁', '胰液']
const stations = ['口腔', '胃', '小腸', '大腸']
function Plumbing() {
  const { seed, say, win } = useGame(),
    [s, set] = usePlay({
      links: [-1, -1, -1, -1],
      which: (seed - 1) % 4,
      oil: 0,
      road: 0,
      t: -1,
      watched: [false, false],
    })
  const correct = [0, 1, 2, 2],
    done = s.links.every((v, i) => v === correct[i])
  const mark = (j: number) => {
    const links = s.links.slice()
    links[s.which] = j
    const next = links.findIndex((v, k) => v !== correct[k])
    set({ ...s, links, which: next < 0 ? s.which : next, t: -1, oil: 0, watched: [s.watched[0], false] })
    if (j !== correct[s.which]) say('分泌物沒有接到對的消化道。紅色支線要再接一次。', 'miss')
    else say(next < 0 ? '管線接好了，跟著油滴走一趟。' : '這條支線接通了。', 'ok')
  }
  useTick(s.t >= 0 && s.t < 4, 430, () =>
    set({ ...s, t: s.t + 1, watched: s.watched.map((seen, i) => seen || (i === s.road && s.t === 3)) }),
  )
  function apply(n: number) {
    if (s.watched.includes(false)) return say('先沿著食物和消化液各跟拍一遍。')
    if (n === 0) {
      set({ ...s, oil: 1 })
      say('大油滴分散成小油滴，脂質分子還在。')
    } else if (s.oil === 0) {
      say('先拍到油滴分散的過程，才能完成這次跟拍。', 'miss')
    } else {
      set({ ...s, oil: 2 })
      win('拍到膽汁分散油滴、脂肪酶分解脂質，兩個不同的過程！')
    }
  }
  return (
    <Quest
      title="接回四條消化液支線。重播食物路線，再把油滴分散和分解的兩段都拍下來。"
      theme="heart"
      foot="膽汁由肝臟製造，可經膽囊儲存後進入小腸，幫助脂質分散。模型省略部分器官與管道。"
    >
      <Board>
        <Scene label="點左邊分泌物，再點右邊的消化道站點" role="group" color="#fff0de" h={370}>
          <path d="M433 50V323" stroke="#e99577" strokeWidth="19" strokeLinecap="round" />
          {s.links.map(
            (j, i) =>
              j >= 0 && (
                <Arrow
                  key={i}
                  x={217}
                  y={51 + i * 88}
                  toX={350}
                  toY={51 + j * 88}
                  color={j === correct[i] ? '#18866b' : '#ca4e36'}
                  width={s.t === i && s.road === 1 ? 10 : 4}
                />
              ),
          )}
          {roads.map((t, i) => (
            <Chip
              key={t}
              label={t}
              x={117}
              y={51 + i * 88}
              w={194}
              active={s.which === i}
              action={() => set({ ...s, which: i, t: -1 })}
            />
          ))}
          {stations.map((t, i) => (
            <Chip
              key={t}
              label={t}
              x={430}
              y={51 + i * 88}
              w={152}
              active={s.t === i && s.road === 0}
              action={() => mark(i)}
            />
          ))}
          {s.t >= 0 && s.t < 4 && s.road === 0 && <Pulse x={494} y={51 + s.t * 88} color="#ffb444" />}
          <rect x="526" y="98" width="125" height="179" rx="19" fill="#fffdf2" />
          <text x="588" y="133" textAnchor="middle" fontSize="19">
            油滴鏡頭
          </text>
          {range(s.oil ? 9 : 1).map((i) => (
            <g key={i}>
              <circle
                cx={s.oil ? 558 + (i % 3) * 31 : 588}
                cy={s.oil ? 172 + Math.floor(i / 3) * 30 : 203}
                r={s.oil === 0 ? 41 : s.oil === 1 ? 12 : 6}
                fill="#ffcf40"
                stroke="#c18822"
                strokeWidth="3"
              />
              {s.oil === 2 && (
                <circle cx={569 + (i % 3) * 31} cy={182 + Math.floor(i / 3) * 30} r="4.5" fill="#f59c45" />
              )}
            </g>
          ))}
        </Scene>
      </Board>
      <Panel>
        <Row>
          <Stat name="接對支線" value={s.links.filter((v, k) => v === correct[k]).length + ' / 4'} />
          <Stat name="選取" value={roads[s.which]} />
        </Row>
        <Choices
          items={['重播食物', '重播消化液'].map((v, i) => v + (s.watched[i] ? ' ✓' : ''))}
          disabled={!done ? [1] : []}
          value={s.t >= 0 ? s.road : -1}
          onChange={(road) => set({ ...s, road, t: 0 })}
        />
        {!done ? (
          <div className="brief">先選左邊的分泌物，再點右側的目的地。食物沿消化道前進。</div>
        ) : (
          <>
            <div className="brief">來到小腸！先拍油滴分散，再跟拍分解。</div>
            <Choices items={['跟拍膽汁', '跟拍脂肪酶']} value={s.oil - 1} onChange={apply} />
          </>
        )}
      </Panel>
    </Quest>
  )
}
function Dock() {
  const { win, say, seed } = useGame(),
    [s, set] = usePlay({ folds: 1, flow: 0, phase: 0, visits: [] as number[] })
  const need = seed % 2 ? 7 : 9,
    take = Math.min(need, 2 + s.folds * 2)
  const run = () => {
    if (take < need) {
      set({ ...s, flow: 1 })
      say('還有一些養分錯過了碼頭。把摺疊增加，再走一趟。', 'miss')
      return
    }
    set({ ...s, flow: 1, phase: 1 })
    say('養分進入體內。還有一點水和殘渣往下一站。', 'ok')
  }
  function route(n: number) {
    if (n !== s.phase - 1)
      return say(s.phase === 1 ? '剩下的水還有一次被回收的機會。' : '殘渣要離開消化道。', 'miss')
    set({ ...s, phase: s.phase + 1 })
    if (n === 1) win('小腸吸收養分和大量水分，大腸再回收部分水，剩下的殘渣排出。')
  }
  return (
    <Quest
      title="在相同長度的腸壁上改變摺疊，接住全部養分。再跟拍剩下的水和殘渣。"
      theme="sunset"
      foot="每個小點代表一份可吸收的養分。摺疊與絨毛能增加面積。數量是模擬值，真實的吸收還受多種條件影響。"
    >
      <Board>
        <Scene label="相同長度的平面與摺疊腸壁" h={339} color="#fff6dc">
          {[0, s.folds].map((f, i) => {
            const y = 134 + i * 166,
              count = Math.min(need, 2 + f * 2)
            return (
              <g key={i}>
                <text x="26" y={y - 94} fontSize="19">
                  {i ? '乙 · 摺疊 ' + f + ' 處' : '甲 · 平整對照'}
                </text>
                <path
                  d={
                    'M23 ' +
                    y +
                    ' ' +
                    range(5)
                      .map((k) => (k < f ? 'h32q8-90 30-58t5 58h53' : 'h120'))
                      .join(' ') +
                    'v21H23Z'
                  }
                  stroke="#b56158"
                  strokeWidth="5"
                  fill="#ed9f8e"
                />
                {range(need).map((j) => (
                  <circle
                    key={j}
                    cx={64 + j * 61}
                    cy={s.flow && j < count ? y + 16 : y - 74}
                    r="9.7"
                    fill={s.flow && j < count ? '#308c68' : '#dda42c'}
                    stroke="#785728"
                    strokeWidth="2"
                  />
                ))}
                <text x="630" textAnchor="end" y={y - 94} fontSize="19">
                  吸收 {s.flow ? count : 0} / {need}
                </text>
              </g>
            )
          })}
        </Scene>
      </Board>
      <Panel>
        <Slide
          name="乙的摺疊"
          min={0}
          max={5}
          value={s.folds}
          disabled={s.phase > 0}
          onChange={(folds) => set({ ...s, folds, flow: 0 })}
        />
        <Btn kind="main" disabled={s.phase > 0} onClick={run}>
          讓養分通過
        </Btn>
        <Notebook title={['小腸碼頭', '剩下的水', '食物殘渣', '完成'][s.phase]}>
          {
            ['金色圓點是可吸收的小分子。', '哪一站能再回收水分？', '殘渣的下一步？', '這一趟都送到了！'][
              s.phase
            ]
          }
        </Notebook>
        {s.phase > 0 && s.phase < 3 && (
          <Choices items={['大腸回收', '由肛門排出', '回到胃']} onChange={route} />
        )}
      </Panel>
    </Quest>
  )
}
export default function A09() {
  const { a } = useGame()
  return a === 'a' ? <Breakdown /> : a === 'b' ? <Plumbing /> : <Dock />
}
