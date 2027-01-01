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
  Meter,
  useGame,
  usePlay,
  Chip,
  Hit,
  Notebook,
  Inventory,
} from './core'
import { Seedling } from './wildlife'
import { range, unique, sum } from '../lib/math'

const species = ['草履蟲', '水螅', '渦蟲', '草莓', '斷尾蜥蜴']
const moves = ['分裂生殖', '出芽生殖', '斷裂再生', '營養繁殖', '修補原個體']
function Sample({ id, x, y, k = 1 }: { id: number; x: number; y: number; k?: number }) {
  return (
    <g
      transform={'translate(' + x + ' ' + y + ') scale(' + k + ')'}
      strokeWidth="3"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {id === 0 ? (
        <g transform="rotate(27)" stroke="#32766a">
          <ellipse rx="24" ry="42" fill="#80d1a2" strokeWidth="6" strokeDasharray="1 6" />
          <ellipse rx="11" ry="20" fill="#7876ac" />
        </g>
      ) : id === 1 ? (
        <g stroke="#348757" fill="#71c487">
          <path d="M-12 45Q-23-6-7-19H14Q6 7 16 45Z" />
          {range(6).map((i) => (
            <path key={i} d={'M3-15q' + (i * 15 - 34) + '-21 ' + (i * 16 - 39) + '-31'} strokeWidth="5" />
          ))}
        </g>
      ) : id === 2 ? (
        <g fill="#bf8f60" stroke="#774d3c">
          <path d="M-27-39Q-4-26 27-39Q25 20 0 47Q-19 35-27-39Z" />
          <circle cx="-9" cy="-16" r="3" fill="black" />
          <circle cx="9" cy="-16" r="3" fill="black" />
        </g>
      ) : id === 3 ? (
        <>
          <path d="M0 42L-4-18Q-61-17-33 6" fill="none" stroke="#477830" strokeWidth="5" />
          <Seedling x={7} y={-19} />
          <path d="M-52 9Q-36-4-19 9Q-15 25-36 35Q-58 25-52 9" fill="#e75a51" stroke="#b44939" />
        </>
      ) : (
        <g fill="#8caa5b" stroke="#3a754a">
          <path d="M-13-25Q-30-49 1-46Q27-43 12-23L21 11L5 29Q20 63-11 46Q0 44-9 26L-19 6Z" />
          <path d="M-8-13L-31-19L-35-30M8-13L32-27M-8 8L-32 23M15 10L38 25" strokeWidth="6" />
        </g>
      )}
    </g>
  )
}
function Island() {
  const { seed, say, win } = useGame(),
    [s, set] = usePlay({ focus: (seed - 1) % 5, pop: [0, 0, 0, 0, 0], attempt: -1 })
  function send(i: number) {
    if (s.focus !== i) {
      set({ ...s, attempt: i })
      say('這條航線沒能產生新個體。看一下原來的身體發生了什麼。', 'miss')
      return
    }
    const pop = s.pop.map((v, n) => (n === s.focus ? (n === 4 ? 1 : 2) : v))
    set({ ...s, pop, attempt: i })
    if (pop.every(Boolean)) win('四座島出現新個體。蜥蜴補回尾巴，還是同一隻。')
    else say(i === 4 ? '修補成功，個體數仍為一。' : '島上多了一個個體！', 'ok')
  }
  return (
    <Quest
      title="島上沒有配偶。點五座小島，看原來的身體怎麼變，再幫牠開通合適的路線。"
      theme="ocean"
      foot="圖示只比較自然界的現象。不同種類的再生能力不同。部分渦蟲能以斷裂再生產生新的個體。"
    >
      <Board>
        <Scene role="group" label="五座採用不同生殖方式或再生修復的島" color="#8accd4" h={382}>
          {species.map((v, i) => (
            <Hit
              key={i}
              x={[115, 330, 544, 216, 441][i]}
              y={i < 3 ? 107 : 282}
              label={v}
              on={() => set({ ...s, focus: i, attempt: -1 })}
              active={s.focus === i}
            >
              <ellipse
                rx="102"
                ry="73"
                fill="#fff0bb"
                stroke={s.focus === i ? '#ef9335' : '#e8fae5'}
                strokeWidth={s.focus === i ? 8 : 4}
              />
              <ellipse cy="5" rx="91" ry="56" fill="#b9da81" />
              <Sample id={i} x={s.pop[i] === 2 ? -32 : 0} y={-10} k={0.92} />
              {s.pop[i] === 2 && <Sample id={i} x={37} y={0} k={0.57} />}
              <Chip
                y={54}
                label={v + (s.pop[i] ? ' × ' + s.pop[i] : '')}
                w={161}
                h={38}
                size={18}
                active={s.focus === i}
              />
            </Hit>
          ))}
        </Scene>
      </Board>
      <Panel>
        <Notebook title={species[s.focus]}>
          {
            [
              '一個細胞分成大小相近的兩個。',
              '身上長出小芽，後來分離。',
              '身體分成兩段，各自長成完整個體。',
              '匍匐莖的節上長出新植株。',
              '尾巴慢慢長回來，掉落的尾巴沒有長成蜥蜴。',
            ][s.focus]
          }
        </Notebook>
        <Inventory items={moves} onChange={send} value={s.attempt} />
        <Meter name="已開通" value={s.pop.filter(Boolean).length} max={5} />
      </Panel>
    </Quest>
  )
}
const petals = ['#faf6ab', '#f7a4a5', '#afaff1']
function Bloom({ x, y, id, k = 1 }: { x: number; y: number; id: number; k?: number }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + k + ')'}>
      <path d="M0 51V-4" stroke="#5f9945" strokeWidth="6" />
      <Seedling x={0} y={38} k={0.65} />
      {range(id + 4).map((j) => (
        <ellipse
          key={j}
          transform={'rotate(' + (360 * j) / (id + 4) + ')'}
          ry="21"
          rx="15"
          fill={petals[id]}
          cy="-19"
          stroke="#915c48"
          strokeWidth="2"
        />
      ))}
      <circle r="15" fill="#fbbd47" stroke="#a86122" strokeWidth="2" />
    </g>
  )
}
function Garden() {
  const { win, say, seed } = useGame(),
    [s, set] = usePlay({
      plants: range(6).map(() => -1),
      routes: range(6).map(() => -1),
      season: 0,
      kinds: [] as number[],
      orig: [] as number[],
      water: 1,
      draw: 0,
      tokens: 2,
      pick: -1,
    })
  const favored = 1 + (seed % 2),
    fit = () => (s.season === 0 ? 0 : favored),
    slot = s.plants.indexOf(-1)
  const grow = (kind: number) => {
    if (slot < 0) return
    if (s.season && kind && s.pick < 0) return say('從種子苗圃選一株長成的花，再移進空格。')
    const plants = s.plants.slice(),
      routes = s.routes.slice()
    plants[slot] = kind ? (s.season ? s.pick : (s.draw + seed - 1) % 3) : 0
    routes[slot] = kind
    set({ ...s, plants, routes, draw: s.draw + kind, pick: -1 })
  }
  function clear(i: number) {
    if (s.plants[i] < 0) return
    if (s.season && !s.tokens) return say('兩次替換已用完，可以重排第二季。')
    const plants = s.plants.slice(),
      routes = s.routes.slice()
    plants[i] = -1
    routes[i] = -1
    set({ ...s, plants, routes, tokens: s.tokens - s.season })
  }
  function next() {
    const well = s.plants.filter((n) => n === fit()).length
    if (s.season === 0 && well < 3)
      return say('第一季想保留至少三株和親株特徵相同的花。點格子可以挖起重放。', 'miss')
    if (!s.season) {
      set({ ...s, season: 1, kinds: s.plants, orig: s.routes })
      say('下一季的環境變了！先看原來這批花的表現，最多換兩格。')
      return
    }
    if (well < 2 || !s.routes.includes(0) || !s.routes.includes(1))
      return say('保留兩種來源，讓兩株以上適應新一季。種子的花型會有差異。', 'miss')
    win('兩季都有人能開花！營養繁殖保留親株特徵，種子帶來不同組合，供水也會影響外觀。')
  }
  return (
    <Quest
      title="花田六格。第一季留下至少三株親株型。換季後兩種繁殖來源都要有，至少兩株適應新環境。"
      foot="虛構花型，預設有性生殖的親代有不同遺傳組合。種子不保證一定不同，營養繁殖的後代也會受環境影響。"
    >
      <Board>
        <Scene label="同一種植物，六格花田與兩季環境" role="group" color="#e4f0d1" h={355}>
          <text x="173" y="46" textAnchor="middle" fontSize="21">
            {s.season ? '第二季' : '第一季'} · 適應型
          </text>
          <Bloom x={334} y={34} id={fit()} k={0.59} />
          <text x="518" y="47" textAnchor="middle" fontSize="21">
            適應 {s.plants.filter((n) => n === fit()).length} 株
          </text>
          {range(6).map((i) => (
            <Hit
              key={i}
              label={'花圃 ' + (i + 1)}
              x={114 + (i % 3) * 216}
              y={i < 3 ? 133 : 273}
              on={() => clear(i)}
            >
              <rect
                x="-101"
                y="-62"
                width="202"
                height="133"
                rx="18"
                stroke={s.plants[i] === fit() ? '#4e8e3c' : '#bdca93'}
                strokeWidth="4"
                fill="#fffdea"
              />
              {s.plants[i] >= 0 ? (
                <>
                  <Bloom x={0} y={-12} k={0.64 + s.water * 0.19} id={s.plants[i]} />
                  <text textAnchor="middle" y="57" fontSize="17">
                    {s.routes[i] ? '種子' : '營養器官'} · {s.plants[i] + 4} 瓣
                  </text>
                </>
              ) : (
                <text y="7" fontSize="24" textAnchor="middle">
                  ＋
                </text>
              )}
            </Hit>
          ))}
        </Scene>
      </Board>
      <Panel>
        <Notebook title="親株 · 四瓣">
          {s.season
            ? '第一季留下 ' +
              s.kinds.filter((n) => n === 0).length +
              ' 株四瓣花。第二季目標是 ' +
              (fit() + 4) +
              ' 瓣。'
            : '營養器官會長出四瓣花，受精後的種子可能有不同花型。'}
        </Notebook>
        {s.season === 1 && (
          <>
            <Row>
              <Stat name="剩餘替換" value={s.tokens + ' 格'} />
              <Btn onClick={() => set({ ...s, plants: s.kinds, routes: s.orig, pick: -1, tokens: 2 })}>
                重排第二季
              </Btn>
            </Row>
            {slot >= 0 && (
              <>
                <div className="brief">種子苗圃 · 先選長好的花型</div>
                <Choices
                  items={['四瓣苗', '五瓣苗', '六瓣苗']}
                  value={s.pick}
                  onChange={(pick) => set({ ...s, pick })}
                />
              </>
            )}
          </>
        )}
        <Choices items={['營養器官', '受精後的種子']} disabled={slot < 0 ? [0, 1] : []} onChange={grow} />
        <Slide name="供水" max={2} value={s.water} onChange={(water) => set({ ...s, water })} />
        <div className="brief">點花圃可騰出空間。水量改變花的大小。新株會補到第一個空格。</div>
        <Btn kind="main" disabled={slot >= 0} onClick={next}>
          {s.season ? '查看收成' : '換季'}
        </Btn>
      </Panel>
    </Quest>
  )
}
const animals = ['蛙', '鳥', '哺乳動物']
function Nest() {
  const { seed, win, say } = useGame()
  const [s, set] = usePlay({
    layers: [] as number[],
    k: (seed - 1) % 3,
    budget: [1, 1, 1],
    marks: [] as number[],
  })
  const req = [
    [2, 3, 1],
    [1, 2, 3],
    [1, 1, 4],
  ][s.k]
  const cases = ['池邊 · 體外受精，卵生', '樹巢 · 體內受精，卵生', '洞穴 · 體內受精，胎生']
  const detail = [
    '尋偶路長，產卵時段最久，留一格照護。',
    '尋偶一格，產卵兩格，餘下守巢。',
    '尋偶和生產各一格，幼獸需要長期照顧。',
  ]
  function assign() {
    if (s.budget.some((v, i) => v < req[i]) || sum(s.budget) > 6)
      return say('時段不夠。看棲地紀錄，找出最花時間的一段。', 'miss')
    const marks = unique([...s.marks, s.k])
    set({ ...s, marks })
    if (marks.length === 3) win('三份班表排完了！體內受精的動物也可能產卵，親代照顧程度各有不同。')
    else say('照顧時間排好了，再看看另一種棲地。', 'ok')
  }
  return (
    <Quest
      title="先拆看一顆虛擬雞蛋，再替三種棲地分配六格時間。"
      theme="sunset"
      foot="三個虛構家族的時間分配只用來比較，不能代表所有蛙、鳥或哺乳動物。雞蛋中的卵細胞包含大量卵黃，蛋白和蛋殼是附加構造。"
    >
      <Board>
        <Scene h={327} role="group" label="雞蛋剖面中的卵細胞與外層保護" color="#fae7c6">
          <path
            d="M55 159C55 70 173 9 287 35C493 79 464 258 289 294C152 317 55 251 55 159Z"
            fill="#fffdf1"
            stroke="#cd885b"
            strokeWidth="17"
          />
          <circle cx="203" cy="166" r="98" fill="#ffca4b" stroke="#c8822e" strokeWidth="4" />
          <ellipse cx="186" cy="87" rx="16" ry="8" fill="#fffce1" />
          {['卵細胞', '蛋白', '蛋殼'].map((n, i) => (
            <g key={n}>
              <path
                d={'M' + [215, 355, 412][i] + ' ' + [161, 171, 205][i] + 'L474 ' + (72 + i * 96)}
                stroke="#866243"
                strokeWidth="3"
                fill="none"
              />
              <Chip
                x={550}
                y={72 + i * 96}
                action={() => set({ ...s, layers: unique([...s.layers, i]) })}
                active={s.layers.includes(i)}
                label={n}
                w={149}
              />
            </g>
          ))}
        </Scene>
      </Board>
      <Panel>
        {s.layers.length !== 3 ? (
          <Notebook title="依次點雞蛋的三個標記">
            {['內含大量卵黃。', '在卵外提供水分與保護。', '外層保護，有小孔。'][s.layers.at(-1) ?? -1] ||
              '哪裡是卵細胞？'}
          </Notebook>
        ) : (
          <>
            <Choices
              items={animals.map((n, i) => n + (s.marks.includes(i) ? ' ✓' : ''))}
              value={s.k}
              onChange={(k) => set({ ...s, k })}
            />
            <Notebook title={cases[s.k]}>{detail[s.k]}</Notebook>
            {['尋偶', '產卵或生產', '照護'].map((t, i) => (
              <Slide
                key={t}
                value={s.budget[i]}
                name={t}
                max={4}
                onChange={(v) => set({ ...s, budget: s.budget.map((n, j) => (j === i ? v : n)) })}
              />
            ))}
            <Btn kind="main" onClick={assign}>
              交出班表 · {sum(s.budget)}/6
            </Btn>
          </>
        )}
      </Panel>
    </Quest>
  )
}
export default function B02() {
  const { a } = useGame()
  return a === 'a' ? <Island /> : a === 'b' ? <Garden /> : <Nest />
}
