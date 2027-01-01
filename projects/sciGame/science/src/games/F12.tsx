import { Lab, useLab, ink, teal, blue, sun, cx, changeAt, T, Tag, Sky, Ocean, Readout, Pick, Go } from './lab'
import { Row, Slide, Btn, Hit, useGame } from './core'
import { range, sum } from '../lib/math'
const places = ['岬角', '屋頂', '舊廠', '鳥島'],
  machines = ['留空', '風場', '光電', '機組']
const output = [
  [0, 6, 2, 1],
  [0, 2, 4, 0],
  [0, 1, 2, 5],
  [0, 8, 5, 0],
]
function Sites() {
  const { s, set, variantNo: n, check, fail } = useLab({ site: [0, 0, 0, 0], tool: 1 })
  const area = [0, 2, 1, 2],
    foot = sum(s.site.map((i) => area[i])),
    power = sum(s.site.map((v, i) => output[i][v]))
  function vote() {
    if (s.site[3]) return fail('鳥島有很強的風，卻是保育區，需要保留。')
    if (new Set(s.site).size !== 4) return fail('三種設施各規劃一處，讓電力來源互補。')
    check(
      foot <= 5 && power >= 14,
      '三種電源各有適合的地點，保育區也留下來了！',
      '看地圖上的風、光和機組出力，試著對調兩處設備。',
    )
  }
  return (
    <Lab
      label="四個候選場址的島嶼，每個地方對三種電源的有效出力不同"
      h={418}
      theme="sky"
      bg="#8fd4e5"
      stats={[
        ['計畫出力', power + ' / 14'],
        ['用地', foot + ' / 5'],
        ['保育區', s.site[3] ? '受影響' : '保留'],
      ]}
      guide="每座島上依序列出風場、光電、機組的可用出力。風場和機組各用兩格地，光電一格。先選設施，再點島嶼。"
      panel={
        <>
          <Readout>三種設備各蓋一座，提供至少 14 格出力。鳥島是保育區，請留給水鳥。</Readout>
          <Pick name="選取設施" items={machines} value={s.tool} onChange={(tool) => set({ tool })} />
          <Btn onClick={() => set({ site: [0, 0, 0, 0] })}>清空地圖</Btn>
          <Go on={vote}>提送選址</Go>
        </>
      }
    >
      {range(44).map((i) => (
        <path
          key={i}
          d={'M' + ((i * 163) % 660) + ' ' + ((i * 83) % 420) + 'l12 -5 11 5'}
          stroke="white"
          fill="none"
          opacity=".7"
          strokeWidth="3"
        />
      ))}
      {range(4).map((k) => {
        const i = (k + n) % 4,
          plan = s.site[i]
        return (
          <Hit
            x={169 + 323 * (k % 2)}
            y={104 + 207 * Math.floor(k / 2)}
            key={i}
            label={places[i]}
            on={() => set({ site: changeAt(s.site, i, s.tool) })}
          >
            <path
              d="M-143 36L-116 -55L-50 -90L55 -89L136 -47L138 36L75 89L-62 85Z"
              fill={i === 3 ? '#88b579' : '#b5da9e'}
              stroke={i === 3 ? '#9d5636' : '#fff0ae'}
              strokeWidth="9"
            />
            <T x={0} y={-53}>
              {places[i]}
              {i === 3 ? ' · 保育' : ''}
            </T>
            <Tag x={0} y={-4} w={248}>
              風 {output[i][1]}　光 {output[i][2]}　機 {output[i][3]}
            </Tag>
            <Tag x={0} y={50} w={123} c={plan ? teal : '#ffffff9e'} text={plan ? 'white' : ink}>
              {machines[plan]}
            </Tag>
          </Hit>
        )
      })}
    </Lab>
  )
}
function Fuel() {
  const {
    s,
    set,
    variantNo: n,
    fail,
    good,
    win,
  } = useLab({ stage: 0, fuel: 10, power: 0, wind: false, sun: false, book: [] as number[] })
  const k = Math.min(2, s.stage),
    weather = [
      [3, 0],
      [1, 4],
      [2, 0],
    ],
    name = ['清晨', '中午', '夜間']
  const req = [2 + (n % 3), 4 - (n % 3), 4],
    demand = req.map((v, i) => v + sum(weather[i])),
    mine = (s.wind ? weather[k][0] : 0) + (s.sun ? weather[k][1] : 0)
  const have = mine + s.power,
    left = s.fuel - s.power
  function commit() {
    if (left < 0) return fail('燃料庫存不夠，看看其他來源。')
    if (have !== demand[k])
      return fail(
        have < demand[k] ? '還差一點，試試島上的風和陽光。' : '多發了，這座島沒有儲能，降低燃料用量。',
      )
    if (left < sum(req.slice(k + 1))) return fail('船還沒來，照這樣用燃料撐不到晚上。')
    set({ fuel: left, book: [...s.book, s.power], power: 0, sun: false, wind: false, stage: s.stage + 1 })
    if (k === 2) win('三個時段都有電！把能用的島內電源先用上，燃料就能留給需要時。')
    else good(name[k] + '送電完成，剩 ' + left + ' 格燃料。')
  }
  return (
    <Lab
      label="延誤的補給船、十格燃料桶和三個時段的可用風光功率"
      theme="sky"
      h={408}
      stats={[
        ['剩餘燃料', s.fuel + ' 格'],
        ['此時供應', s.stage === 3 ? demand[k] : have],
        ['此時需要', demand[k]],
      ]}
      guide="每個時段一小時，一格燃料發一格電。風和太陽能可直接使用，沒有電池可以存電，三班都要剛好供足。"
      panel={
        <>
          <Readout>
            {s.stage === 3 ? '三班完成' : name[k] + '需要 ' + demand[k] + ' 格'}。船抵達前只有這一批燃料。
          </Readout>
          <Row>
            <Btn active={s.wind} onClick={() => set({ wind: !s.wind })}>
              用風力 {weather[k][0]}
            </Btn>
            <Btn active={s.sun} disabled={!weather[k][1]} onClick={() => set({ sun: !s.sun })}>
              用光電 {weather[k][1]}
            </Btn>
          </Row>
          <Slide name="使用燃料" max={8} value={s.power} onChange={(power) => set({ power })} />
          <Go disabled={s.stage >= 3} on={commit}>
            供應這一班
          </Go>
        </>
      }
    >
      <Sky night={k === 2} base={371} h={408} />
      <Ocean y={295} h={408} />
      {name.map((v, i) => (
        <g key={i} transform={cx(26 + i * 208, 24)}>
          <rect
            width="190"
            height="173"
            fill={k === i ? sun : '#fff9ee'}
            stroke={ink}
            strokeWidth="3"
            rx="19"
          />
          <T x={95} y={34}>
            {v} · 需 {demand[i]}
          </T>
          <T x={95} y={86}>
            風 {weather[i][0]}　光 {weather[i][1]}
          </T>
          <Tag x={95} y={135} w={148}>
            {s.book[i] === undefined ? '待送電' : '燃料 ' + s.book[i]}
          </Tag>
        </g>
      ))}
      {range(10).map((i) => (
        <g key={i} transform={cx(69 + i * 58, 244)}>
          <rect
            x="-21"
            y="-23"
            width="42"
            height="58"
            rx="7"
            stroke={ink}
            strokeWidth="3"
            fill={i < s.fuel ? (i < left ? '#e08851' : sun) : '#abb5c6'}
          />
          <path d="M-21 -14H21M-21 24H21" stroke={ink} strokeWidth="4" />
        </g>
      ))}
      <g transform={cx(126 + 152 * s.stage, 344)}>
        <rect x="-26" y="-34" width="54" height="34" fill="#ffefd9" stroke={ink} strokeWidth="3" />
        <path d="M-69 -5H69L49 27H-38Z" fill="#c26846" stroke={ink} strokeWidth="4" />
      </g>
    </Lab>
  )
}
const proposals = ['風光組', '儲能組', '節電組', '燃氣組']
const proposal = (v: number[]) => [
  v[0] + Math.min(v[0], v[1]) * 2 + v[2] * 2 + v[3] * 4,
  v[0] * 3 + v[1] + v[2] * 3 + v[3] * 2,
  v[0] + v[1] + v[3] * 4,
]
function Vote() {
  const { s, set, variantNo: n, good, fail, win } = useLab({ v: [1, 0, 1, 0], first: [] as number[] })
  const scores = proposal(s.v),
    bounds = [
      [14, 18, 11],
      [15, 18, 11],
      [13, 16, 10],
      [16, 19, 11],
    ][n]
  const votes = scores.map((v, i) => (i === 0 ? v >= bounds[i] && s.v[1] <= s.v[0] : v <= bounds[i]))
  function submit() {
    if (s.v[1] > s.v[0]) return fail('儲能組沒有多餘風光可以存，拿掉閒置的。')
    if (!votes.every(Boolean))
      return fail(
        ['供電代表擔心尖峰不足。', '財務代表要求減少經費。', '環境代表要求降低環境負擔。'][
          votes.indexOf(false)
        ],
      )
    if (!s.first.length) {
      set({ first: scores })
      good('第一案通過。再提一個成本或環境負擔不同的方案。')
      return
    }
    if (s.first[1] === scores[1] && s.first[2] === scores[2])
      return fail('與第一案的成本、環境負擔都一樣。改變組合再試。')
    win('兩案都過關。看看哪一案花費較少，哪一案對環境的負擔小。')
  }
  return (
    <Lab
      label="三張選票，供電、成本和環境指標達成時會蓋上同意章"
      h={365}
      theme="sunset"
      bg="#edddc5"
      stats={[
        ['尖峰補足', scores[0] + ' / ' + bounds[0]],
        ['經費', scores[1] + ' / ' + bounds[1]],
        ['環境負擔', scores[2] + ' / ' + bounds[2]],
      ]}
      guide="表中每組依序列出補足、費用和負擔。風光組只能配一組儲能，將離峰多餘電力搬到尖峰。節電算減少的需求。"
      panel={
        <>
          <Readout>
            要兩個不同可行案。補足至少 {bounds[0]}，費用最多 {bounds[1]}，環境負擔最多 {bounds[2]}。
            {s.v[1] > s.v[0] && '有 ' + (s.v[1] - s.v[0]) + ' 組閒置儲能，需要一對一搭配。'}
            {s.first.length > 0 && '第一案（補、費、負） ' + s.first.join('、') + '。'}
          </Readout>
          {proposals.map((p, i) => (
            <Slide
              key={p}
              max={i < 2 ? 4 : 3}
              value={s.v[i]}
              name={p}
              onChange={(v) => set({ v: changeAt(s.v, i, v) })}
            />
          ))}
          <Go on={submit}>{s.first.length ? '表決第二案' : '表決第一案'}</Go>
        </>
      }
    >
      {votes.map((v, i) => (
        <Tag x={118 + i * 214} y={49} w={184} h={58} key={i} c={v ? teal : '#8f4836'} text="white">
          {['供電', '費用', '環境'][i]} · {v ? '同意' : '調整'}
        </Tag>
      ))}
      <rect x="33" y="101" width="594" height="241" rx="17" fill="#fffcee" />
      {['組別', '補足', '費用', '負擔'].map((p, i) => (
        <T x={132 + i * 135} y={135} key={i}>
          {p}
        </T>
      ))}
      {proposals.map((p, i) => (
        <g key={p}>
          {[p, [1, 2, 2, 4][i], [3, 1, 3, 2][i], [1, 1, 0, 4][i]].map((v, j) => (
            <T x={132 + j * 135} y={185 + i * 42} key={j} c={i % 2 === 0 ? blue : ink}>
              {v}
            </T>
          ))}
        </g>
      ))}
    </Lab>
  )
}
export default function PowerIsland() {
  const { a } = useGame()
  return a === 'a' ? <Sites /> : a === 'b' ? <Fuel /> : <Vote />
}
