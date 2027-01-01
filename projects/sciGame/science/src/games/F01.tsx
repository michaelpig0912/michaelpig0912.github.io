import {
  Lab,
  useLab,
  ink,
  teal,
  tangerine,
  sun,
  cx,
  changeAt,
  T,
  Tag,
  Line,
  Bars,
  Sky,
  Readout,
  Pick,
  Go,
} from './lab'
import { Row, Slide, Btn, Hit, useGame } from './core'
import { range, clamp, sum, round } from '../lib/math'
const devices = ['果汁攤', '鬆餅車', '棉花糖', '小舞台']
const houses = ['#db7758', '#6cabc6', '#bc739b', '#81b865']
function Booth({ x, y, i, lit, label }: { x: number; y: number; i: number; lit: boolean; label: string }) {
  return (
    <g transform={cx(x, y)}>
      <path d="M-47 -17H47V44H-47Z" stroke={ink} strokeWidth="4" fill={lit ? '#ffef9d' : '#8394a9'} />
      <rect x="-54" y="23" width="108" height="30" rx="6" fill={houses[i]} stroke={ink} strokeWidth="3" />
      {range(5).map((k) => (
        <path
          key={k}
          d={'M' + (-50 + k * 20) + ' -47h20l' + (k - 1) * 3 + ' 26q-11 15 -23 0Z'}
          stroke={ink}
          strokeWidth="2"
          fill={k % 2 ? 'white' : houses[i]}
        />
      ))}
      <T x={0} y={4} z={19}>
        {label}
      </T>
    </g>
  )
}
function Market() {
  const { s, set, variantNo: n, check } = useLab({ plan: [0, 0, 0, 0], sel: 0 })
  const orders = [
      [5, 4, 3, 2],
      [4, 6, 3, 2],
      [2, 5, 4, 4],
      [3, 5, 4, 3],
    ][n],
    base = 1 + (n % 2)
  const load = range(3).map((k) => base + sum(orders.map((v, i) => (s.plan[i] === k ? v : 0)))),
    peak = Math.max(...load),
    cap = 8
  const labels = ['傍晚', '晚餐', '宵夜']
  return (
    <Lab
      label="三個時段與四個攤位的用電看板，紅色長條表示過載"
      h={407}
      theme="night"
      stats={[
        ['最大功率', peak * 110 + ' W'],
        ['最大電流', peak + ' A', peak > cap ? tangerine : teal],
        ['支路上限', cap + ' A'],
      ]}
      guide={
        '假想市集用 110 V，電流等於功率除以電壓。每時段一小時，照明固定用 ' + base * 110 + ' W，已經計入。'
      }
      panel={
        <>
          <Readout>四攤各開一場，讓三個時段都有活動，別超過紅線。</Readout>
          <Pick
            name="選攤位"
            items={devices.map((d, i) => d + ' · ' + labels[s.plan[i]])}
            value={s.sel}
            onChange={(sel) => set({ sel })}
          />
          <Pick
            name="排進時段"
            items={labels}
            value={s.plan[s.sel]}
            onChange={(k) => set({ plan: changeAt(s.plan, s.sel, k) })}
          />
          <Go
            on={() =>
              check(
                peak <= cap && new Set(s.plan).size === 3,
                '開市！把攤位錯開，同一晚的總用電不變，最高電流變小了。',
                peak > cap ? labels[load.indexOf(peak)] + '太擠，移走一攤試試。' : '還有時段沒活動。',
              )
            }
          >
            全街點燈
          </Go>
        </>
      }
    >
      <Sky night h={407} base={355} />
      {orders.map((p, i) => (
        <Hit
          label={'選取' + devices[i]}
          on={() => set({ sel: i })}
          x={92 + 158 * i}
          y={80}
          active={s.sel === i}
          key={i}
        >
          <rect
            x={-70}
            width="140"
            y={-68}
            height="162"
            rx="14"
            fill="#141c3c99"
            stroke={s.sel === i ? sun : '#7587bb'}
            strokeWidth="4"
          />
          <Booth i={i} x={0} y={-4} label={p * 110 + ' W'} lit={load[s.plan[i]] <= cap} />
          <T x={0} y={70} c="white">
            {devices[i]}
          </T>
        </Hit>
      ))}
      {load.map((v, i) => (
        <g transform={cx(0, 219 + i * 65)} key={i}>
          <Tag x={72} y={0} w={101}>
            {labels[i]}
          </Tag>
          <rect x={141} y="-17" width={387} height={34} rx="8" fill="#141d44" />
          <rect
            x={141}
            y="-17"
            width={(387 * v) / 18}
            height={34}
            rx="8"
            fill={v > cap ? '#ff8565' : '#6ce3b4'}
          />
          <Tag x={590} y={0} w={88}>
            {v} A
          </Tag>
        </g>
      ))}
      <Line x={313} u={313} y={189} v={380} c="#f53d49" d={5} dash="6 5" />
    </Lab>
  )
}
function Budget() {
  const { s, set, variantNo: n, check } = useLab({ hours: [8, 8, 8], newer: -1 })
  const req = [
      [6, 4, 3],
      [3, 5, 7],
      [8, 2, 2],
      [5, 6, 3],
    ][n],
    items = ['燈串', '風扇', '招牌'],
    watts = [280, 240, 360],
    saved = [180, 120, 200],
    price = 4
  const use = watts.map((w, i) => w - (s.newer === i ? saved[i] : 0))
  const cost = round((sum(s.hours.map((v, i) => v * use[i])) * price) / 1000, 2)
  const limit = round(
    ((sum(watts.map((w, i) => w * req[i])) - Math.max(...saved.map((w, i) => w * req[i]))) * price) / 1000 +
      0.12,
    2,
  )
  const miss = req.findIndex((k, i) => k > s.hours[i])
  return (
    <Lab
      label="三項設備的一日用電量與供應時數，星號為已換裝設備"
      h={363}
      bg="#fcf3d9"
      theme="sunset"
      stats={[
        ['一日', round(cost / price, 3) + ' 度'],
        ['電費', cost + ' 元'],
        ['預算', limit + ' 元'],
      ]}
      guide="一度是 1000 W 用一小時，模型電價每度 4 元。三種設備各有同等效果的省電版，挑一種更換。"
      panel={
        <>
          <Readout>最低服務　{items.map((k, i) => k + req[i] + ' 小時').join('、')}</Readout>
          <Pick
            name="換上一台省電版"
            items={items.map((k, i) => k + ' 省' + saved[i] + ' W')}
            value={s.newer}
            onChange={(newer) => set({ newer })}
          />
          {items.map((k, i) => (
            <Slide
              name={k}
              key={k}
              max={8}
              value={s.hours[i]}
              unit=" 小時"
              onChange={(v) => set({ hours: changeAt(s.hours, i, v) })}
            />
          ))}
          <Go
            on={() =>
              check(
                miss < 0 && cost <= limit,
                '帳單合格。功率減少量乘以每天的時數，才是每天省下的電量。',
                miss >= 0 ? items[miss] + '的服務時間不夠。' : '比較每台設備「省下的瓦數 × 使用時間」。',
              )
            }
          >
            結算帳單
          </Go>
        </>
      }
    >
      <Tag x={330} y={38} w={246}>
        每項用電量　Wh
      </Tag>
      <Bars
        y={263}
        h={165}
        max={3000}
        values={s.hours.map((t, i) => t * use[i])}
        labels={items.map((k, i) => k + (s.newer === i ? ' ★' : ''))}
      />
      {use.map((w, i) => (
        <Tag x={133 + i * 197} y={328} key={i}>
          {w} W
        </Tag>
      ))}
    </Lab>
  )
}
function Heat() {
  const { s, set, variantNo: n, check, fail } = useLab({ share: 1, time: 2, record: [] as number[] })
  const need = 6 + 2 * n,
    total = 6 + 2 * (n % 2),
    i = [s.share, total - s.share],
    q = i.map((v) => v * v * s.time * 2),
    limit = (total / 2) ** 2 * need * 2 + 2
  const ok = Math.max(...q) <= limit
  function test() {
    if (!s.record.length) {
      set({ record: [...i, s.time, ...q] })
      return
    }
    if (i[0] === s.record[0] && s.time === s.record[2])
      return fail('至少調整一次，做出不同的第二筆分流紀錄。')
    check(
      s.time === need && ok,
      '兩條線都守住了！相同時間、相同電阻，電流加倍，發熱量會變成四倍。',
      s.time !== need ? '兩路都要運轉 ' + need + ' 秒。' : '較大的電流那邊太熱，分一些到另一邊。',
    )
  }
  return (
    <Lab
      label="相同電阻的兩條模型導線，熱量軌跡隨電流平方和時間累積"
      theme="night"
      h={356}
      bg="#1a2848"
      stats={[
        ['甲線熱量', q[0] + ' J'],
        ['乙線熱量', q[1] + ' J'],
        ['各線上限', limit + ' J'],
      ]}
      guide="兩條模型導線各 2 Ω。焦耳熱量等於電流的平方 × 電阻 × 秒數。只比較模型，保護器會擋下超標設定。"
      panel={
        <>
          <Readout>
            總電流 {total} A。先留一筆比較紀錄，再分配電流，讓兩條支路運作 {need} 秒。
          </Readout>
          <Slide
            name="分給甲線"
            min={1}
            max={total - 1}
            unit=" A"
            value={i[0]}
            onChange={(share) => set({ share })}
          />
          <Slide
            name="運轉時間"
            min={1}
            max={12}
            unit=" 秒"
            value={s.time}
            onChange={(time) => set({ time })}
          />
          {s.record.length > 0 && (
            <Readout>
              前次 {s.record[2]} 秒　甲 {s.record[0]} A → {s.record[3]} J，乙 {s.record[1]} A → {s.record[4]}{' '}
              J
            </Readout>
          )}
          <Row>
            <Btn onClick={() => set({ record: [...i, s.time, ...q] })}>
              {s.record.length ? '重記比較組' : '記錄比較組'}
            </Btn>
          </Row>
          <Go disabled={!s.record.length} on={test}>
            啟動測試
          </Go>
        </>
      }
    >
      {q.map((heat, k) => {
        const hot = heat > limit
        return (
          <g key={k} transform={cx(0, 72 + k * 155)}>
            <Tag x={89} y={0} w={126}>
              {k ? '乙' : '甲'}　{i[k]} A
            </Tag>
            <Line x={175} y={0} u={606} v={0} c={hot ? '#ff8656' : '#72ccd1'} d={16} />
            {range(12).map((j) => (
              <circle key={j} cx={188 + j * 37} cy={0} r={4} fill="white" />
            ))}
            <rect x="168" y="42" width="444" height="22" rx="8" fill="#475574" />
            <rect
              x="168"
              y="42"
              width={444 * clamp((heat / limit) * 0.8)}
              height="22"
              rx="8"
              fill={hot ? '#ff8264' : '#5ed5bb'}
            />
            <Line x={523} y={34} u={523} v={72} c={sun} d={5} />
            <T x={89} y={53} c={hot ? '#ffbba0' : '#70dec8'}>
              {hot ? '超標' : '範圍內'}
            </T>
          </g>
        )
      })}
    </Lab>
  )
}
export default function Town() {
  const { a } = useGame()
  return a === 'a' ? <Market /> : a === 'b' ? <Budget /> : <Heat />
}
