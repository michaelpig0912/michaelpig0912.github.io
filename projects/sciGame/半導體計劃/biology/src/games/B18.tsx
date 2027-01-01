import { Droplets, CloudRain } from 'lucide-react'
import {
  Quest,
  Board,
  Panel,
  Scene,
  Btn,
  Choices,
  Stat,
  Row,
  Meter,
  Confirm,
  useGame,
  usePlay,
  useTick,
  Chip,
  Hit,
  Arrow,
  Notebook,
  Inventory,
} from './core'
import { Seedling } from './wildlife'
import { range, unique, addOrRemove } from '../lib/math'

import { rain, street, filterWater } from '../model/campus'
function Leafy({ x = 0, y = 0, k = 1 }: { x?: number; y?: number; k?: number }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + k + ')'}>
      <path
        d="M0 0v-31M0 1l-18 12M0 1l15 15M0 1V19"
        stroke="#82502d"
        strokeWidth="5"
        fill="none"
        strokeLinecap="round"
      />
      <circle cy="-36" r="27" fill="#3e925a" />
      <circle cx="-13" cy="-44" r="18" fill="#80be4f" />
    </g>
  )
}
function Slopes() {
  const { seed, say, win } = useGame(),
    [s, set] = usePlay({ n: 0, trees: [] as number[], t: 0, on: false, heavy: false })
  const slope = (s.n + seed - 1) % 2,
    d = rain(slope, s.trees, s.heavy),
    base = rain(slope, [], s.heavy),
    ready = s.t >= 12
  function flip(i: number) {
    if (s.on || s.heavy) return
    if (s.trees.length === 3 && !s.trees.includes(i)) return say('只有三棵樹。點一棵已種的樹就能移開。')
    set({ ...s, trees: addOrRemove(s.trees, i), t: 0 })
  }
  useTick(s.on, 115, () => {
    if (s.t < 11) return set({ ...s, t: s.t + 1 })
    set({ ...s, on: false, t: 12 })
    if (s.heavy) say('大雨超出吸收上限。即使植被能減緩逕流，排水仍有負擔。')
    else if (!d.ok)
      say(
        d.runoff > d.limit
          ? '水流得太快。看看哪一格的藍色入滲量更大。'
          : '泥沙多了。找褐色數字較大的地點，用樹根留住土壤。',
        'miss',
      )
    else
      say(
        s.n === 0 ? '第一片坡地守住了。接著換個坡度。' : '第二片也守住了！再讓極端大雨下在同一片坡地。',
        'ok',
      )
  })
  function action() {
    if (ready && s.heavy) return win('三場雨都有紀錄。植被減緩逕流和泥沙流失，雨量極端時仍有上限。')
    if (ready && d.ok && s.n === 0) return set({ ...s, n: 1, t: 0 })
    set({ ...s, heavy: ready && d.ok && s.n === 1, t: 0, on: true })
  }
  return (
    <Quest
      title="只准種三棵樹。讓實驗坡和裸坡同時下雨，控制坡底水量和泥沙。換坡度重試，最後挑戰暴雨。"
      theme="ocean"
      foot="每個數字都是同一場雨的相對量，各坡格的數字代表額外入滲量及減少的泥沙。本模型把降水分為入滲與地表逕流，省略蒸發、暫存和地底水流。"
    >
      <Board>
        <Scene h={388} label="同雨量的裸地與種樹坡面" role="group" color="#dcecf0">
          {[0, 1].map((j) => (
            <g key={j} transform={'translate(' + (10 + j * 325) + ' 0)'}>
              <rect y="5" width="314" height="372" rx="18" fill="#edf5f4" stroke="#b2cabc" strokeWidth="2" />
              <path d={'M0 80L314 ' + (slope ? 248 : 160) + 'V320H0Z'} fill="#d8a775" />
              <text textAnchor="middle" x="157" y="37" fontSize="22">
                {j ? '實驗坡' : '裸坡對照'}
              </text>
              {range(6).map((i) => {
                const x = 58 + 98 * (i % 3),
                  y = 129 + Math.floor(i / 3) * 101 + (i % 3) * (slope ? 25 : 10),
                  here = j > 0 && s.trees.includes(i)
                return j ? (
                  <Hit
                    key={i}
                    x={x}
                    y={y}
                    label={'坡格 ' + (i + 1)}
                    active={here}
                    disabled={s.on || s.heavy}
                    on={() => flip(i)}
                  >
                    <rect
                      x="-44"
                      y="-47"
                      width="88"
                      height="92"
                      rx="13"
                      fill={here ? '#b7da86' : '#ebcb95'}
                      stroke={here ? '#3c7447' : '#a77746'}
                      strokeWidth="2.6"
                    />
                    {here ? (
                      <Leafy x={0} y={0} k={0.69} />
                    ) : (
                      <Arrow x={-20} y={-30} toX={16} toY={-4} color="#3982a1" />
                    )}
                    <text textAnchor="middle" fontSize="21" x="-19" y="32" fill="#165b82">
                      {d.paths[i]}
                    </text>
                    <text textAnchor="middle" fontSize="21" x="20" y="32" fill="#783614">
                      {d.roots[i]}
                    </text>
                  </Hit>
                ) : (
                  <Arrow
                    key={i}
                    x={x - 18}
                    y={y - 19}
                    toX={x + 29}
                    toY={y + (slope ? 26 : 4)}
                    color="#5f96ae"
                    width={6}
                  />
                )
              })}
              {s.on &&
                range(32).map((n) => (
                  <path
                    pointerEvents="none"
                    key={n}
                    d={'M' + (((n * 103) % 300) + 8) + ' ' + (53 + ((n * 37 + 17 * s.t) % 218)) + 'l-6 17'}
                    stroke="#4791cb"
                    strokeLinecap="round"
                    strokeWidth="4"
                  />
                ))}
              <rect
                x="7"
                y={353 - ((j ? d.runoff : base.runoff) * s.t) / 34}
                width="300"
                height={((j ? d.runoff : base.runoff) * s.t) / 34}
                fill="#65b1c8"
                opacity=".83"
                pointerEvents="none"
              />
              <text x="157" textAnchor="middle" y="371" fontSize="18">
                {ready
                  ? '逕流 ' +
                    (j ? d.runoff : base.runoff) +
                    '　入滲 ' +
                    (j ? d.infiltration : base.infiltration) +
                    '　泥沙 ' +
                    (j ? d.soil : base.soil)
                  : '同一場雨 · ' + d.total}
              </text>
            </g>
          ))}
        </Scene>
      </Board>
      <Panel>
        <Row>
          <Stat name={slope ? '陡坡' : '緩坡'} value={s.heavy ? '極端大雨' : '第 ' + (s.n + 1) + ' 處'} />
          <Stat name="已種" value={s.trees.length + ' / 3'} />
        </Row>
        <Notebook title={'逕流 ≤ ' + d.limit + ' · 泥沙 ≤ ' + d.soilLimit}>
          左邊藍字是多吸收的水，右邊褐字是少流失的土。{s.heavy && '原有門檻無法承受這場暴雨。'}
        </Notebook>
        {ready && (
          <>
            <Meter name="逕流" value={d.runoff} max={150} color="#4a97b3" />
            <Meter name="泥沙" value={d.soil} max={70} color="#af6b38" />
          </>
        )}
        <Btn disabled={s.on} kind="main" onClick={action}>
          <CloudRain size={17} />
          {s.on
            ? '下雨中'
            : ready && s.heavy
              ? '收好紀錄'
              : ready && d.ok
                ? s.n
                  ? '再下一場暴雨'
                  : '換坡度'
                : '同時下雨'}
        </Btn>
      </Panel>
    </Quest>
  )
}
function Shade() {
  const { seed, win, say } = useGame(),
    [s, set] = usePlay({ n: 0, tree: -1, roof: -1, layer: 0, read: [] as number[], answer: -1 })
  const eve = (s.n + seed) % 2 === 0,
    { lanes, ok } = street(eve, s.tree, s.roof),
    control = street(eve, -1, -1).lanes
  const labels = ['日照', '地表溫度', '氣溫', '懸浮微粒']
  function put(roof: boolean, n: number) {
    set({ ...s, tree: roof ? s.tree : n, roof: roof ? n : s.roof, read: [], answer: -1 })
  }
  function record() {
    if (s.tree < 0 || s.roof < 0) return say('各放一棵街樹和一塊綠屋頂。')
    if (!s.read.includes(1) || !s.read.includes(2) || !s.read.includes(3))
      return say('換好位置後，依序檢查地表、氣溫及懸浮微粒。')
    if (!ok) return say('地表還有一格太熱。把樹或屋頂移到那裡。', 'miss')
    if (s.answer !== 1) return say('看微粒的變化。哪個因素也影響通風和粒子分布？', 'miss')
    if (s.n === 1) return win('兩個時段都找到最熱的位置。地表降溫不代表空氣中每項指標都會改善。')
    set({ ...s, n: 1, read: [], answer: -1 })
    say('太陽位置和風都變了。再讀一次各格數值。', 'ok')
  }
  return (
    <Quest
      title="上排放一塊綠屋頂，下排種一棵街樹。所有屋面要 ≤ 40°C，路面 ≤ 38°C。再看氣溫與微粒。"
      theme="sky"
      foot="假設同一時段、相同面積的四區。日照和懸浮微粒是虛構指數，氣溫與地表溫度以 °C 表示。局部微粒濃度也受排放位置及通風等因素影響。"
    >
      <Board>
        <Scene label="四個街區的屋頂與路邊" role="group" h={374} color="#e4f2f0">
          <Arrow x={eve ? 566 : 94} y={34} toX={eve ? 384 : 279} toY={34} width={6} color="#398ba3" />
          <text textAnchor="middle" x={eve ? 205 : 450} y="43" fontSize="22">
            {eve ? '午後 · 向左吹' : '上午 · 向右吹'}
          </text>
          {lanes.map((spot, i) =>
            [true, false].map((roof, j) => {
              const active = (roof ? s.roof : s.tree) === i,
                read = (v: typeof spot) =>
                  [v.sun, roof ? v.roofTemp : v.roadTemp, v.air, v.particles][s.layer]
              return (
                <Hit
                  key={i + '-' + j}
                  x={87 + i * 162}
                  y={143 + j * 150}
                  label={(roof ? '屋頂 ' : '路邊 ') + (i + 1)}
                  on={() => put(roof, i)}
                  active={active}
                >
                  <rect
                    x="-77"
                    y="-69"
                    width="154"
                    height="138"
                    rx="13"
                    stroke={active ? '#225539' : '#94a89e'}
                    strokeWidth={active ? 5 : 2}
                    fill={active ? '#c6de8e' : roof ? '#ead6b4' : '#d4dcda'}
                  />
                  {roof ? (
                    <g>
                      <path d="M-47-16V-47H47V-16Z" fill="#fff7da" stroke="#805738" strokeWidth="2" />
                      <rect x="-58" y="-53" width="116" height="11" fill={active ? '#458052' : '#b37846'} />
                      {active && <Seedling x={0} y={-54} k={0.6} />}
                    </g>
                  ) : active ? (
                    <Leafy x={0} y={-20} k={0.69} />
                  ) : (
                    <path d="M-58-30H58" stroke="#fdf6ce" strokeDasharray="21 15" strokeWidth="9" />
                  )}
                  <text y="19" fontSize="21" textAnchor="middle">
                    {read(control[i]) + ' → ' + read(spot)}
                  </text>
                  <text y="51" fontSize="17" textAnchor="middle">
                    {(roof ? '屋頂' : '路邊') + ' ' + (i + 1)}
                  </text>
                </Hit>
              )
            }),
          )}
        </Scene>
        <div className="caption">
          {labels[s.layer]} · 沒有植栽 → 現在　{[0, 3].includes(s.layer) ? '相對指數' : '°C'}
        </div>
      </Board>
      <Panel>
        <Inventory
          items={labels}
          value={s.layer}
          onChange={(layer) => set({ ...s, layer, read: unique([...s.read, layer]) })}
        />
        <div className="brief">已查　{s.read.map((n) => labels[n]).join('、') || '調整後切換圖層'}</div>
        <Notebook title="微粒變化還可能和什麼有關？">
          對照方向和街區。日照強的區域加上街樹，微粒有一起下降嗎？
        </Notebook>
        <Choices
          items={['只有地表溫度', '風向與通風']}
          value={s.answer}
          onChange={(answer) => set({ ...s, answer })}
        />
        <Confirm onClick={record}>巡完街區</Confirm>
      </Panel>
    </Quest>
  )
}

function Stream() {
  const { win, say, seed } = useGame(),
    [s, set] = usePlay({ active: [] as number[], stage: -2, step: 0, flow: false, notes: [] as number[] })
  const names = ['懸浮物', '硝酸鹽', '鹽分'],
    devices = ['植被緩衝', '人工濕地', '源頭減量']
  const trial = s.stage < 0
  const data = filterWater(s.stage > 0, s.active, trial ? (seed + s.stage + 1) % 2 : undefined)
  function toggle(j: number) {
    if (s.flow) return
    set({ ...s, active: trial && !s.active.includes(j) ? [j] : addOrRemove(s.active, j), step: 0, notes: [] })
  }
  useTick(s.flow, 65, () => {
    if (s.step < 21) return set({ ...s, step: s.step + 1 })
    set({ ...s, flow: false, step: 22 })
    if (!data.ok)
      say(
        trial
          ? data.out[0] > 25
            ? '懸浮物還太多。換一種設施，看看哪個能攔住更多泥沙。'
            : '硝酸鹽還太多。換一種設施再觀察。'
          : s.stage
            ? '來水負荷超過原有容量。對照進出水，再從源頭想辦法。'
            : '還沒達標。接上兩種設施，看看分別攔住什麼。',
        'miss',
      )
    else
      say(
        trial ? '只用一項設施就足夠。保留這一組水質資料。' : '兩項都過線。對照數值，標出確實降低的指標。',
        'ok',
      )
  })
  function check() {
    if (trial) {
      if (!data.ok) return say('查看處理出水，換一項設施再放水。')
      set({ ...s, stage: s.stage + 1, step: 0, active: [] })
      return say(
        s.stage === -2 ? '進水換了。這次還能用同一個設施嗎？' : '兩次都過關，現在有經費接上兩種設施了。',
        'ok',
      )
    }
    if (!data.ok) {
      if (s.stage === 1 && s.active.includes(0) && s.active.includes(1)) {
        set({ ...s, stage: 2, step: 0 })
        return say('相同設備有處理上限。源頭減量選項已開放。', 'ok')
      }
      return say('先比較出水和目標，還有哪一段沒有接通？')
    }
    if (s.notes.length !== 2 || s.notes.includes(2))
      return say('每一項都比進水小嗎？只勾確實減少的指標。', 'miss')
    if (s.stage === 0) {
      set({ ...s, stage: 1, step: 0, notes: [] })
      return say('兩項都有改善。現在讓同一條水路承受更高的來水負荷。', 'ok')
    }
    win('兩條水路的資料收齊。緩衝區和濕地有上限，這次也沒有看到鹽分下降。')
  }
  const done = s.step === 22
  return (
    <Quest
      title={
        trial
          ? '預算只夠一項設施！點下排切換，再同時放水。讓懸浮物 ≤ 25、硝酸鹽 ≤ 20。'
          : '調整設施再同時放水。讓兩項都達標，勾出有改善的項目。高負荷時再想辦法。'
      }
      theme="ocean"
      foot="同一輪兩條水路的入流水質與流量相同。數值為簡化相對指數，設備處理上限由遊戲指定。此模型不評估飲用水安全。"
    >
      <Board>
        <Scene label="同時放水的對照和處理水路" role="group" color="#d7eded" h={341}>
          {[0, 1].map((j) => (
            <g key={j} transform={'translate(0 ' + (j * 156 + 85) + ')'}>
              <rect x="20" y="-65" width="620" height="130" rx="16" fill="#fdfbf0" />
              <path d="M64 8H587" stroke="#6eb6cc" strokeWidth="19" strokeLinecap="round" />
              <text fontSize="18" x="44" y="-31">
                {j ? '處理' : '對照'}
              </text>
              {j === 1 &&
                [0, 1].map((i) => (
                  <Chip
                    key={i}
                    x={223 + 199 * i}
                    y={8}
                    label={devices[i]}
                    w={177}
                    h={65}
                    active={s.active.includes(i)}
                    action={() => toggle(i)}
                    disabled={s.flow}
                  />
                ))}
              {j === 0 && (
                <text x="319" y="-24" textAnchor="middle" fontSize="21">
                  直通水路
                </text>
              )}
              <circle
                cx={66 + s.step * 23.6}
                cy="8"
                r="15"
                fill="#327da3"
                stroke="#fff"
                strokeWidth="4"
                pointerEvents="none"
              />
              <Arrow x={554} y={38} toX={596} toY={38} />
            </g>
          ))}
          <text x="330" textAnchor="middle" fontSize="19" y="333">
            進水　{data.input.join(' ／ ')}　·　{names.join('、')}
          </text>
        </Scene>
        <div className="brief">
          對照出水　{done ? data.input.join(' ／ ') : '—'}
          <br />
          緩衝段後　{done ? data.buffer.join(' ／ ') : '—'}
          <br />
          處理出水　{done ? data.out.join(' ／ ') : '—'}
        </div>
      </Board>
      <Panel>
        <Notebook title={trial ? '單項試車 ' + (s.stage + 3) + ' / 2' : s.stage ? '高負荷' : '一般負荷'}>
          目標　懸浮物 ≤ 25，硝酸鹽 ≤ 20。
          {trial
            ? '植被主要攔泥沙，濕地在這裡能減少較多硝酸鹽。'
            : s.active.includes(2)
              ? '源頭減量前　' + data.raw.join(' ／ ')
              : '鹽分也一起紀錄。'}
        </Notebook>
        {s.stage === 2 && (
          <Btn active={s.active.includes(2)} disabled={s.flow} onClick={() => toggle(2)}>
            源頭減量
          </Btn>
        )}
        <Btn kind="main" disabled={s.flow} onClick={() => set({ ...s, step: 0, flow: true, notes: [] })}>
          <Droplets size={17} />
          同時放水
        </Btn>
        {done && trial && data.ok && <Confirm onClick={check}>保留試車紀錄</Confirm>}
        {done && !trial && (
          <>
            {data.ok && (
              <>
                <div className="brief">有降低的指標</div>
                <Choices
                  items={names}
                  value={s.notes}
                  onChange={(i) => set({ ...s, notes: addOrRemove(s.notes, i) })}
                />
              </>
            )}
            {(s.stage === 1 || data.ok) && (
              <Confirm onClick={check}>{s.stage === 1 ? '檢查上限' : '交出對照'}</Confirm>
            )}
          </>
        )}
      </Panel>
    </Quest>
  )
}
export default function B18() {
  const { a } = useGame()
  return a === 'a' ? <Slopes /> : a === 'b' ? <Shade /> : <Stream />
}
