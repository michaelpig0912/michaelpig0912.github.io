import { Camera, CloudSun } from 'lucide-react'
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
  Confirm,
  useGame,
  usePlay,
  Chip,
  Hit,
  Arrow,
  Notebook,
} from './core'
import { Daphnia, FishArt, Lotus, Seedling } from './wildlife'
import { range, round, unique, addOrRemove } from '../lib/math'

import { meadow, estimate, recapture, sampleSites } from '../model/sampling'
const spots = [
  [94, 90],
  [315, 196],
  [555, 123],
  [190, 195],
  [405, 81],
  [450, 219],
  [218, 110],
  [111, 246],
  [523, 245],
]
const keys = ['一個個體', '同種族群', '多種群集', '生態系']
function Scope() {
  const { say, win } = useGame(),
    [s, set] = usePlay({ site: 0, kind: -1, layers: [] as number[], env: false, i: 0, whole: [] as number[] })
  const pond = s.site === 1,
    all = s.site === 2,
    species = pond ? ['小魚', '水蚤', '浮葉植物'] : ['瓢蟲', '小草', '野花']
  function choose(j: number) {
    const group = j === 0 ? [0, 1, 2] : j === 1 ? [3, 4, 5] : [6, 7, 8]
    const layers = group.every((n) => s.layers.includes(n))
      ? s.layers.filter((n) => !group.includes(n))
      : unique([...s.layers, ...group])
    set({ ...s, layers })
  }
  function shoot() {
    if (all) {
      if (s.whole.length !== 4) return say('把陸地、淡水和河海交會處都收進地球的大合照。')
      return win('同一片地，從個體看到生態系。地球上各地的生態系共同構成生物圈。')
    }
    const need = [1, 3, 9, 9][s.i]
    if (
      s.layers.length !== need ||
      (s.i === 1 && s.layers.some((i) => Math.floor(i / 3) !== s.kind)) ||
      s.env !== (s.i === 3)
    )
      return say(
        [
          '只點一個生物。',
          '找出這一格的全部' + species[s.kind] + '。',
          '再把另兩種生物也收進來。先關掉環境資料。',
          '疊上光、水和溫度，連環境一起拍。',
        ][s.i],
        'miss',
      )
    if (s.i === 3) {
      set({ ...s, site: s.site + 1, i: 0, layers: [], env: false })
      say(!pond ? '換個場地，鏡頭的大小一樣。' : '把不同的生態系一起放回生物圈。', 'ok')
    } else {
      set({ ...s, kind: s.i === 0 ? Math.floor(s.layers[0] / 3) : s.kind, i: s.i + 1 })
      say('拍到了！同樣一平方公尺，換個追蹤範圍。', 'ok')
    }
  }
  return (
    <Quest
      title={
        all
          ? '圈起地球上分散的四種生態系，組合成生物圈的縮影。'
          : '不換鏡頭，完成四張照片。先在圖上點一個生物，再用按鈕加上整群、其他種類和環境。'
      }
      foot="每塊調查地為一平方公尺的示意，個體圖示非等比例。族群指同時期、同地區的同種個體，這裡假設模擬區都觀察到了。"
    >
      <Board>
        <Scene
          label="固定樣地和地球合照"
          role="group"
          h={349}
          color={all ? '#c6e3f1' : pond ? '#b1dfdf' : '#dfebbd'}
        >
          {all ? (
            <>
              <circle cx="330" cy="175" r="159" fill="#71c1dd" stroke="#447e95" strokeWidth="4" />
              <path
                d="M188 119L249 44L329 63L306 125L375 139L368 196L282 221L268 297L225 237L239 176Z M402 70L478 149L444 245L417 221L391 142Z"
                fill="#87b35f"
              />
              {['小池塘', '草地', '森林', '河口'].map((t, j) => (
                <g key={j}>
                  <Arrow
                    x={j % 2 ? 484 : 177}
                    y={j < 2 ? 106 : 252}
                    toX={j % 2 ? 414 : 253}
                    toY={j < 2 ? 130 : 214}
                    dash={!s.whole.includes(j)}
                  />
                  <Chip
                    x={j % 2 ? 554 : 107}
                    y={j < 2 ? 99 : 258}
                    w={165}
                    h={59}
                    label={t}
                    active={s.whole.includes(j)}
                    action={() => set({ ...s, whole: addOrRemove(s.whole, j) })}
                  />
                </g>
              ))}
            </>
          ) : (
            <>
              <rect
                x="40"
                y="39"
                width="580"
                height="263"
                rx="15"
                stroke="#458a67"
                strokeWidth="4"
                fill="none"
                strokeDasharray="12 6"
              />
              {spots.map(([x, y], i) => (
                <Hit
                  key={i}
                  x={x}
                  y={y}
                  active={s.layers.includes(i)}
                  label={species[Math.floor(i / 3)] + ' ' + ((i % 3) + 1)}
                  on={() => set({ ...s, layers: addOrRemove(s.layers, i) })}
                >
                  <circle
                    r="44"
                    fill={s.layers.includes(i) ? '#fff2a4' : 'transparent'}
                    stroke={s.layers.includes(i) ? '#966a19' : 'none'}
                    strokeWidth="3"
                  />
                  {pond ? (
                    i < 3 ? (
                      <FishArt x={0} y={0} k={1.25} />
                    ) : i < 6 ? (
                      <Daphnia x={0} y={0} k={0.52} />
                    ) : (
                      <Lotus x={0} y={10} k={0.96} />
                    )
                  ) : i < 3 ? (
                    <g transform={'rotate(' + i * 48 + ')'}>
                      <circle cy="-22" r="13" fill="#32483f" />
                      <circle r="25" fill="#e55f39" stroke="#5a432c" strokeWidth="3" />
                      <path d="M0-23V24" stroke="#4b3630" strokeWidth="3" />
                      {[-1, 1].map((n) => (
                        <circle key={n} cx={12 * n} r="6" fill="#413636" />
                      ))}
                    </g>
                  ) : i < 6 ? (
                    <Seedling x={0} y={0} k={0.87} />
                  ) : (
                    <g>
                      {range(6).map((n) => (
                        <ellipse
                          key={n}
                          transform={'rotate(' + 60 * n + ')'}
                          cy="-15"
                          rx="10"
                          ry="16"
                          fill="#fffef7"
                        />
                      ))}
                      <circle r="11" fill="#ecae37" />
                    </g>
                  )}
                </Hit>
              ))}
              {s.env && (
                <Chip
                  x={330}
                  y={315}
                  w={469}
                  label={pond ? '散射光　·　水溫 23°C　·　塘水' : '日照　·　氣溫 28°C　·　濕土'}
                  color="#356d88"
                  active
                />
              )}
              <text textAnchor="middle" x="330" y="27" fontSize="20">
                {pond ? '池塘' : '草地'} · 1 m²
              </text>
            </>
          )}
        </Scene>
      </Board>
      <Panel>
        {all ? (
          <Notebook title="地球大合照">
            四處都能找到生物和牠們生活的環境。已選 {s.whole.length} / 4。
          </Notebook>
        ) : (
          <>
            <Row>
              <Stat
                name={'第 ' + (s.i + 1) + ' 張'}
                value={keys[s.i] + (s.i === 1 ? ' · ' + species[s.kind] : '')}
              />
              <Stat name="已圈選" value={s.layers.length + ' 個'} />
            </Row>
            <Choices
              items={species.map((v) => '全部' + v)}
              value={range(3).filter((i) => range(3).every((j) => s.layers.includes(i * 3 + j)))}
              onChange={choose}
            />
            <Btn active={s.env} onClick={() => set({ ...s, env: !s.env })}>
              <CloudSun size={17} />
              環境資料
            </Btn>
          </>
        )}
        <Btn kind="main" onClick={shoot}>
          <Camera size={18} />
          合照
        </Btn>
      </Panel>
    </Quest>
  )
}
const methods = ['直接計數', '樣區取樣', '標記再捕']
function Plots() {
  const { seed, say, win } = useGame(),
    [s, set] = usePlay({
      mission: 0,
      tool: -1,
      plots: [] as number[],
      birds: [] as number[],
      pass: 0,
      open: false,
      show: false,
      marked: [] as number[],
      count: -2,
      tries: 0,
    })
  const plot = meadow(seed),
    sample = estimate(plot, s.plots),
    trial = recapture(seed, s.pass)
  const flight = range(6).map((i) => [92 + (i % 3) * 219, 96 + Math.floor(i / 3) * 149])
  const field = s.mission === 1,
    moving = s.mission === 2
  function take(n: number) {
    if (s.show) return
    if (s.tool !== s.mission)
      return say(
        ['這幾隻都看得見，不用估計。', '只能走五格。用方框比一比。', '會移動的魚兒會游出方框。試試找標記。'][
          s.mission
        ],
      )
    if (field) {
      if (s.plots.length === 5 && !s.plots.includes(n)) return say('只有五個方框，點已選格可移動。')
      set({ ...s, plots: addOrRemove(s.plots, n) })
    } else if (moving) {
      if (s.open) set({ ...s, marked: addOrRemove(s.marked, n) })
    } else set({ ...s, birds: addOrRemove(s.birds, n) })
  }
  function check() {
    if (s.tool !== s.mission) return say('選一個適合這筆委託的方法。')
    if (!s.mission) {
      if (s.birds.length !== 6) return say('點一下就做一個記號，還有漏掉的。')
      set({ ...s, mission: 1, tool: -1 })
      return say('六隻都點完了。下一片草地只能挑五格。', 'ok')
    }
    if (field) {
      if (s.plots.length !== 5) return say('要選滿五個方框。')
      if (!s.show) {
        set({ ...s, show: true })
        return say('全圖揭曉！比較樣區估計與真實總數，看看偏差。', 'ok')
      }
      if (s.count !== Math.sign(sample.bias)) return say('估計值減實際值，正是高估，負是低估。', 'miss')
      set({ ...s, mission: 2, tool: -1, show: false })
      return say('估計不必剛好等於真值。換會游走的小魚。', 'ok')
    }
    if (!s.open) {
      set({ ...s, open: true })
      return
    }
    if (!trial.overlap) return say('沒有重捕到帶環的魚，這次可以估嗎？')
    if (s.marked.length !== trial.overlap || s.marked.some((i) => trial.ids[i] >= trial.marked))
      return say('只點尾巴有黃環的魚，別遺漏。', 'miss')
    if (!s.show) {
      set({ ...s, show: true })
      return say('估計與真值都出來了。檢查標記數和密度。', 'ok')
    }
    win('三種委託都完成了！樣本有偏差，沒重捕到標記時也不能硬算總數。')
  }
  function skip() {
    if (trial.overlap) return say('有黃環！點一下帶標記的魚。', 'miss')
    set({ ...s, pass: s.pass + 1, open: false, marked: [] })
    say('這次分母是零，保留為資料不足。重新模擬。', 'ok')
  }
  return (
    <Quest
      title={
        moving
          ? '池塘 20 m²，先前有 8 隻魚做了黃環標記。重捕 10 隻時只點帶黃環的魚，必要時再抽一次。'
          : field
            ? '每格 1 m²，只走五格。估計整片草地的花數，揭曉後判斷偏差。'
            : '有三筆委託。第一筆要點完空地上每一隻停著的鳥。先選調查方法。'
      }
      theme="sky"
      foot="全程為虛擬抽樣。標記再捕假設族群封閉、混合充分、標記保留且每隻被捕機會相近。遊戲特別安排一次未重捕到標記的樣本。"
    >
      <Board>
        <Scene role="group" label="三種調查場地" h={333} color={moving ? '#c1e6ed' : '#edf4d9'}>
          {field ? (
            plot.map((value, i) => {
              const chosen = s.plots.includes(i)
              return (
                <Hit
                  key={i}
                  x={70 + (i % 5) * 130}
                  y={45 + Math.floor(i / 5) * 81}
                  active={chosen}
                  label={'樣區 ' + (i + 1)}
                  on={() => take(i)}
                >
                  <rect
                    x="-62"
                    y="-38"
                    width="124"
                    height="76"
                    rx="9"
                    stroke={chosen ? '#345f38' : '#acc698'}
                    strokeWidth={chosen ? 4 : 1.5}
                    fill={chosen ? '#fceab3' : s.show ? '#deedb8' : '#b6d18f'}
                  />
                  {s.show ? (
                    <>
                      {range(value).map((j) => (
                        <circle
                          key={j}
                          cx={-45 + (j % 4) * 21}
                          cy={-15 + Math.floor(j / 4) * 18}
                          r="6"
                          fill="#ed7e61"
                          stroke="#fff9d6"
                          strokeWidth="2"
                        />
                      ))}
                      <text x="37" y="7" fontSize="21" textAnchor="middle">
                        {value}
                      </text>
                    </>
                  ) : (
                    <text y="8" fontSize="22" textAnchor="middle">
                      {i + 1}
                    </text>
                  )}
                </Hit>
              )
            })
          ) : moving ? (
            <>
              {trial.ids.map((v, i) => (
                <Hit
                  key={i}
                  x={68 + (i % 5) * 131}
                  y={90 + Math.floor(i / 5) * 138}
                  label={'重捕魚 ' + (i + 1)}
                  active={s.marked.includes(i)}
                  on={() => take(i)}
                >
                  <rect
                    x="-62"
                    y="-58"
                    width="124"
                    height="116"
                    rx="34"
                    fill={s.marked.includes(i) ? '#fffcd8' : 'transparent'}
                  />
                  {s.open ? (
                    <>
                      <FishArt x={-6} y={0} k={1.73} color="#69b9c6" />
                      {v < trial.marked && (
                        <ellipse cx="24" rx="8" ry="17" fill="none" stroke="#ffd21f" strokeWidth="7" />
                      )}
                    </>
                  ) : (
                    <text fontSize="37" textAnchor="middle" y="12">
                      ？
                    </text>
                  )}
                </Hit>
              ))}
              <text textAnchor="middle" x="330" y="308" fontSize="20">
                有標記的重捕魚　{s.marked.length} 隻
              </text>
            </>
          ) : (
            flight.map(([x, y], i) => (
              <Hit
                key={i}
                x={x + Math.sin(i) * 32}
                y={y + Math.sin(i * 3) * 20}
                label={'鳥 ' + (i + 1)}
                active={s.birds.includes(i)}
                on={() => take(i)}
              >
                <circle r="61" fill={s.birds.includes(i) ? '#ffdc86' : 'transparent'} />
                <path d="M-52 21L-12-24L14-23L52-10L28-5Q45 59-52 21Z" fill="#78614e" />
                <ellipse cx="1" cy="13" rx="25" ry="14" fill="#c99768" />
                <circle cx="18" cy="-20" r="20" fill="#89694d" />
                <circle cx="23" cy="-26" r="5" fill="#fff9f0" />
                <path d="M37-25L56-12H37" fill="#db833a" />
              </Hit>
            ))
          )}
        </Scene>
      </Board>
      <Panel>
        <Choices
          items={methods}
          value={s.tool}
          disabled={s.show ? range(3) : []}
          onChange={(tool) => set({ ...s, tool })}
        />
        {!s.mission ? (
          <Stat name="已點" value={s.birds.length + ' 隻'} />
        ) : field ? (
          <>
            <Stat
              name={'已選 ' + s.plots.length + ' / 5 格'}
              value={s.show ? '每格平均 ' + sample.density + ' 株' : '尚未揭曉'}
            />
            {s.show && (
              <>
                <Notebook title={'估計 ' + sample.total + ' 株 · 實際 ' + sample.actual + ' 株'}>
                  平均密度 × 總面積。實際密度 {round(sample.actual / 20, 2)} 株／m²。
                </Notebook>
                <Choices
                  items={['低估', '相同', '高估']}
                  value={s.count + 1}
                  onChange={(i) => set({ ...s, count: i - 1 })}
                />
                <Btn onClick={() => set({ ...s, plots: [], show: false, count: -2, tries: s.tries + 1 })}>
                  換五格比比看
                </Btn>
              </>
            )}
          </>
        ) : (
          <>
            <Notebook title={'第 ' + (s.pass + 1) + ' 次重捕'}>
              {s.show
                ? '估計 ' +
                  trial.total +
                  ' 隻 · 實際 ' +
                  trial.count +
                  ' 隻。每平方公尺估計 ' +
                  round(trial.total! / 20, 2) +
                  ' 隻，實際 ' +
                  round(trial.count / 20, 2) +
                  ' 隻。'
                : '估計總數 ≈ 初次標記數 × 再捕總數 ÷ 再捕的有標記數。'}
            </Notebook>
            {s.open && !s.show && <Btn onClick={skip}>資料不足，重抽</Btn>}
          </>
        )}
        <Confirm onClick={check}>
          {s.show
            ? moving
              ? '收進調查簿'
              : '交出比較'
            : moving
              ? s.open
                ? '估計魚數'
                : '重捕一次'
              : field
                ? '揭開全圖'
                : '完成點名'}
        </Confirm>
      </Panel>
    </Quest>
  )
}

const sensors = ['光照', '溫度', '濕度', '溶氧'],
  seats = ['西草地', '東草地', '西池塘', '東池塘']
function Lamps() {
  const { seed, say, win } = useGame(),
    sites = sampleSites(seed),
    lit = sites.findIndex((o) => o.lamp),
    p = sites[lit]
  const [s, set] = usePlay({
    instrument: 0,
    sites: [] as number[],
    season: 0,
    seen: [] as number[],
    layer: false,
    answer: -1,
    tot: 24,
  })
  function place(i: number) {
    if (!s.sites.includes(i) && s.sites.length >= 2) return say('只有兩台儀器。點掉一台再換地點。')
    set({ ...s, sites: addOrRemove(s.sites, i) })
  }
  function log() {
    if (s.sites.length !== 2) return say('同一時段要有兩個觀測點。')
    const matched = s.sites.every((i) => sites[i].water) || s.sites.every((i) => !sites[i].water)
    if (!matched) return say('池塘和草地差異太多，試著找一塊條件更接近的對照地。', 'miss')
    if (s.instrument === 3 && !s.sites.every((i) => sites[i].water))
      return say('這裡沒有水體，不能記錄水中的溶氧。', 'miss')
    if (s.sites.every((i) => sites[i].water)) return say('池塘已記錄。這次委託要找草地燈柱周圍的變化。')
    const seen = unique([...s.seen, s.season * 4 + s.instrument])
    set({ ...s, seen })
    say('資料已記下。請比較兩季光照，再疊上族群紀錄。', 'ok')
  }
  function report() {
    if (!s.seen.includes(0) || !s.seen.includes(4)) return say('缺了對照，先在東西兩塊草地量兩季的光照。')
    if (!s.layer) return say('打開族群紀錄，先算族群的進出。')
    if (s.tot !== p.end) return say('原有加上出生和遷入，再扣掉死亡與遷出。', 'miss')
    if (s.answer !== Number(p.arrive - p.leave > p.birth - p.death))
      return say('哪一項的淨增加量較大？只憑光照不能確定原因。', 'miss')
    win(
      (s.answer ? '燈下這塊地的淨遷入較多。' : '燈下這塊地的自然增加較多。') +
        '族群變多和開燈同時出現，還不能證明因果。',
    )
  }
  return (
    <Quest
      title="記下兩季的草地光照，用另一側作對照。打開族群帳本，估算新燈下的數量，找出增加最多的來源。"
      theme="night"
      foot="同一虛構物種的當季統計。光照用相對指數，溫度 °C、濕度 %、水中溶氧 mg/L。各樣地面積保持不變，密度為數量除以面積。"
    >
      <Board>
        <Scene h={339} role="group" label="草地及池塘東西兩側的觀測站" color="#d5e9d3">
          {sites.map((site, i) => {
            const on = s.sites.includes(i),
              lamp = site.lamp && s.season === 1,
              val = site.climate[s.season][s.instrument]
            return (
              <Hit
                key={i}
                label={seats[i]}
                x={169 + (i % 2) * 323}
                y={84 + Math.floor(i / 2) * 168}
                active={on}
                on={() => place(i)}
              >
                <rect
                  x="-153"
                  y="-74"
                  width="306"
                  height="148"
                  rx="25"
                  fill={site.water ? '#8bcad4' : lamp ? '#f6e89e' : '#99bf84'}
                  stroke={on ? '#265a4b' : '#fff9e9'}
                  strokeWidth={on ? 6 : 2}
                />
                {site.water ? <Lotus x={-101} y={13} k={0.83} /> : <Seedling x={-107} y={9} k={0.89} />}
                {lamp && (
                  <>
                    <path d="M111 14V-41H78" stroke="#79572d" strokeWidth="8" fill="none" />
                    <circle cx="79" cy="-37" r="14" fill="#fffeca" stroke="#b77b27" strokeWidth="3" />
                  </>
                )}
                <text textAnchor="middle" fontSize="20" y="-38">
                  {seats[i]} · {site.area} m²
                </text>
                <text textAnchor="middle" fontSize="22" y="4">
                  {on ? sensors[s.instrument] + ' ' + (val ?? '—') : '＋'}
                </text>
                <text textAnchor="middle" fontSize="18" y="47">
                  {s.layer
                    ? s.season
                      ? '出生 ' +
                        site.birth +
                        '　死亡 ' +
                        site.death +
                        '　入 ' +
                        site.arrive +
                        '　出 ' +
                        site.leave
                      : '原有 ' + site.begin + ' 隻'
                    : on
                      ? '取樣中'
                      : '放觀測點'}
                </text>
              </Hit>
            )
          })}
        </Scene>
      </Board>
      <Panel>
        <Choices
          items={['開燈前', '下一季'].map((n, i) => n + (s.seen.includes(i * 4) ? ' ✓' : ''))}
          value={s.season}
          onChange={(season) => set({ ...s, season })}
        />
        <Choices items={sensors} value={s.instrument} onChange={(instrument) => set({ ...s, instrument })} />
        <Row>
          <Btn onClick={log}>記下兩站</Btn>
          <Btn active={s.layer} onClick={() => set({ ...s, layer: !s.layer })}>
            族群帳本
          </Btn>
        </Row>
        {s.layer && (
          <>
            <Notebook title={seats[lit] + ' · 設燈區'}>
              原有 {p.begin} 隻。估計密度 {round(s.tot / p.area, 2)} 隻／m²。哪一項讓數量增加最多？
            </Notebook>
            <Slide name="新數量" min={16} max={46} value={s.tot} onChange={(tot) => set({ ...s, tot })} />
            <Choices
              items={['出生減死亡', '移入減移出']}
              value={s.answer}
              onChange={(answer) => set({ ...s, answer })}
            />
            <Confirm onClick={report}>送出調查</Confirm>
          </>
        )}
      </Panel>
    </Quest>
  )
}
export default function B13() {
  const { a } = useGame()
  return a === 'a' ? <Scope /> : a === 'b' ? <Plots /> : <Lamps />
}
