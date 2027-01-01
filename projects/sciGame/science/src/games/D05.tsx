import {
  Lab,
  useLab,
  ink,
  teal,
  blue,
  tangerine,
  lilac,
  cx,
  changeAt,
  T,
  Tag,
  Ball,
  Readout,
  Pick,
  Go,
} from './lab'
import { Row, Slide, Btn, Hit, useGame } from './core'
import { range, sum } from '../lib/math'
const labels = ['甲', '乙', '丙', '丁']
const sample = ['糖水', '食鹽水', '酸性液', '鹼性液'],
  ph = [7, 7, 3, 11],
  papers = ['中性', '中性', '偏酸', '偏鹼']
const shade = (p: number) => (p < 7 ? '#d85655' : p > 7 ? '#5557ba' : '#23836b')
function Vial({
  x,
  y,
  c,
  label,
  active = false,
  on,
}: {
  x: number
  y: number
  c: string
  label: string
  active?: boolean
  on: () => void
}) {
  return (
    <Hit x={x} y={y} label={'樣本' + label} active={active} on={on}>
      <rect
        x="-61"
        y="-98"
        width="122"
        height="190"
        rx="23"
        fill={active ? '#fff2cf' : '#ffffff80'}
        stroke={active ? tangerine : '#c6dce3'}
        strokeWidth="4"
      />
      <path
        d="M-25 -61V-26L-50 35Q-59 60 -32 60H32Q59 60 50 35L25 -26V-61Z"
        fill="#f2f9ff"
        stroke={ink}
        strokeWidth="4"
      />
      <path d="M-32 -3L-46 36Q-53 55 -32 55H32Q53 55 46 36L32 -3Z" fill={c} />
      <rect x="-31" y="-77" width="62" height="29" fill="#ba8156" stroke={ink} strokeWidth="3" rx="5" />
      <circle cy="26" r="20" fill="white" />
      <T x={0} y={25}>
        {label}
      </T>
    </Hit>
  )
}
function Samples() {
  const {
    s,
    set,
    variantNo: n,
    check,
    fail,
  } = useLab({ i: 0, records: [0, 0, 0, 0], tags: [-1, -1, -1, -1] })
  const order = range(4).map((i) => (i + n) % 4),
    spent = sum(s.records.map((v) => (v === 3 ? 2 : v === 0 ? 0 : 1)))
  function see(t: number) {
    if (s.records[s.i] & t) return
    if (spent === 6) return fail('本輪額度用完了。依剩下的可能排列找線索，或補充試卡。')
    set({ records: changeAt(s.records, s.i, s.records[s.i] | t) })
  }
  function settle() {
    const perm = (xs: number[]): number[][] =>
      xs.length === 0 ? [[]] : xs.flatMap((x) => perm(xs.filter((v) => v !== x)).map((rest) => [x, ...rest]))
    const options = perm([0, 1, 2, 3]).filter((row) =>
      row.every(
        (v, i) =>
          (!(s.records[i] & 1) || v > 0 === order[i] > 0) && (!(s.records[i] & 2) || ph[v] === ph[order[i]]),
      ),
    )
    if (options.length !== 1)
      return fail('仍有 ' + options.length + ' 種排法。導電能分辨糖水，色卡能區分酸與鹼。')
    check(
      s.tags.join() === order.join(),
      '透明調度箱整理好了。中性的食鹽水也能導電。',
      '還有標籤不合線索。每種樣本只有一瓶。',
    )
  }
  return (
    <Lab
      label="點選四瓶樣本，檢查導電性與酸鹼色卡，配置派送標籤"
      theme="sky"
      bg="#dbeff1"
      stats={[
        ['測試剩餘', 6 - spent + ' 次'],
        ['手上樣本', labels[s.i]],
      ]}
      guide="糖水和食鹽水在這裡都呈中性，只有糖水的燈不亮。酸性、鹼性樣本都是電解質。"
      panel={
        <>
          <Readout>四瓶各不相同。善用試卡，在六次以內排除其他可能。</Readout>
          <Pick name="手上樣本" items={labels} value={s.i} onChange={(i) => set({ i })} />
          <Row>
            <Btn disabled={!!(s.records[s.i] & 1)} onClick={() => see(1)}>
              導電燈
            </Btn>
            <Btn disabled={!!(s.records[s.i] & 2)} onClick={() => see(2)}>
              酸鹼色卡
            </Btn>
          </Row>
          <Pick
            name="貼派送單"
            items={sample}
            value={s.tags[s.i]}
            onChange={(v) => set({ tags: changeAt(s.tags, s.i, v) })}
          />
          <Go on={settle}>派送四瓶</Go>
          <Btn onClick={() => set({ records: [0, 0, 0, 0] })}>補充試卡，清空紀錄</Btn>
        </>
      }
    >
      {order.map((k, i) => {
        const x = 94 + i * 157,
          v = s.records[i]
        return (
          <g key={i}>
            <Vial x={x} y={116} active={s.i === i} label={labels[i]} c="#bce6fa" on={() => set({ i })} />
            <T x={x} y={235} c={v & 1 && k ? teal : ink}>
              {v & 1 ? (k ? '燈亮' : '不亮') : '未通電'}
            </T>
            <Tag x={x} y={273} c={v & 2 ? shade(ph[k]) : '#d6e1e6'} text={v & 2 ? 'white' : ink} h={35}>
              {v & 2 ? papers[k] : '未測'}
            </Tag>
            <T x={x} y={321}>
              {sample[s.tags[i]] ?? '待標記'}
            </T>
          </g>
        )
      })}
    </Lab>
  )
}
function Oxide() {
  const {
    s,
    set,
    variantNo: n,
    check,
    fail,
  } = useLab({ gas: 0, meter: 0, known: [false, false], log: [false, false], reading: [7, 7] })
  const change = [5 - (n % 2), 11 + (n % 2)],
    p = s.known[s.gas] ? change[s.gas] : 7
  return (
    <Lab
      label="兩種氧化物進入模型水滴的酸鹼刻度與讀數"
      theme="sky"
      bg="#d1e9ef"
      stats={[
        ['起始水滴', 'pH 7'],
        ['讀數', s.meter ? 'pH ' + p : p === 7 ? '中性' : p < 7 ? '酸性' : '鹼性'],
      ]}
      guide="只比較這兩個模型。不能由兩種氧化物推論每一種氧化物溶於水都會有相同效果。"
      panel={
        <>
          <Pick name="樣本" items={['二氧化碳', '氧化鈣']} value={s.gas} onChange={(gas) => set({ gas })} />
          <Btn
            onClick={() =>
              set({
                known: changeAt(s.known, s.gas, true),
                log: s.meter ? changeAt(s.log, s.gas, true) : s.log,
              })
            }
          >
            播放水滴變化
          </Btn>
          <Pick
            name="讀取工具"
            items={['指示劑', 'pH 計']}
            value={s.meter}
            onChange={(meter) =>
              set({ meter, log: meter && s.known[s.gas] ? changeAt(s.log, s.gas, true) : s.log })
            }
          />
          {['二氧化碳', '氧化鈣'].map((v, i) => (
            <Slide
              name={v + ' 紀錄'}
              key={i}
              max={14}
              value={s.reading[i]}
              onChange={(x) => set({ reading: changeAt(s.reading, i, x) })}
            />
          ))}
          <Go
            on={() =>
              !s.log.every(Boolean)
                ? fail('播放兩個水滴並用 pH 計讀出數值。')
                : check(
                    change.join() === s.reading.join(),
                    '兩個水滴走向不同方向。二氧化碳這杯變酸，氧化鈣這杯變鹼。',
                    '分開讀兩組資料，再檢查紀錄。',
                  )
            }
          >
            封存讀數
          </Go>
        </>
      }
    >
      {['CO₂', 'CaO'].map((v, i) => (
        <g transform={cx(180 + i * 304, 122)} key={i}>
          <path
            d="M0 -92Q-95 18 -62 63Q0 127 62 63Q95 18 0 -92"
            fill={s.known[i] ? shade(change[i]) : '#58a5cd'}
            stroke={i === s.gas ? ink : 'white'}
            strokeWidth={5}
          />
          <ellipse cx="-37" cy="16" rx="9" ry="18" fill="#ffffff6e" />
          <T x={5} y={19} c="white" z={29}>
            {v}
          </T>
          <T x={0} y={118}>
            {s.log[i] ? 'pH ' + change[i] : s.known[i] ? '已變化' : '起始'}
          </T>
        </g>
      ))}
      {range(15).map((i) => (
        <g key={i}>
          <rect
            x={34 + i * 40}
            y={273}
            width={39}
            height={34}
            rx={5}
            fill={shade(i)}
            stroke={s.meter && i === p ? ink : 'none'}
            strokeWidth={4}
          />
          <T x={53 + i * 40} y={289} c="white" z={17}>
            {s.meter ? i : [3, 7, 11].includes(i) ? (i < 7 ? '酸' : i > 7 ? '鹼' : '中') : ''}
          </T>
        </g>
      ))}
      <T x={330} y={332} z={17}>
        pH　酸性 ← 中性 → 鹼性
      </T>
    </Lab>
  )
}
function Balance() {
  const { s, set, variantNo: n, check, fail } = useLab({ base: 0, mark: 0 })
  const acid = [4, 6, 3, 5][n],
    water = Math.min(acid, s.base),
    extra = Math.abs(acid - s.base)
  return (
    <Lab
      label="模型鹽酸和氫氧化鈉中和前後的離子配對與升溫格數"
      theme="sunset"
      bg="#f7eacf"
      stats={[
        ['生成水分子', water],
        ['溫度增加', water + ' 格'],
        ['多出離子', extra ? extra + (acid > s.base ? ' H⁺' : ' OH⁻') : '無'],
      ]}
      guide="只顯示模型中的額外離子。氫離子和氫氧根一對一形成水，旁觀離子留在溶液內。"
      panel={
        <>
          <Readout>讓園區模型水槽回到中性，再登記相當於幾組 NaCl 留在水裡。</Readout>
          <Slide name="鹼性代幣" max={9} unit=" 組" value={s.base} onChange={(base) => set({ base })} />
          <Slide name="鹽的式量單位數" max={9} value={s.mark} onChange={(mark) => set({ mark })} />
          <Go
            on={() =>
              extra
                ? fail(acid > s.base ? '還有 H⁺ 沒有搭檔。' : 'OH⁻ 加多了。')
                : check(
                    s.mark === water,
                    '達到中和點！過程放出熱，溶液留有鈉離子與氯離子。',
                    '數一數留在下方的正負離子，配成幾組？',
                  )
            }
          >
            交接水槽
          </Go>
        </>
      }
    >
      <T x={330} y={37}>
        中和槽
      </T>
      <rect x="23" y="69" width="614" height="151" rx="21" fill="#b9e5ef" />
      {range(Math.max(acid, s.base)).map((i) => (
        <Ball
          key={i}
          x={61 + 67 * i}
          y={137}
          r={30}
          z={18}
          c={i < water ? teal : acid > s.base ? tangerine : lilac}
          name={i < water ? 'H₂O' : acid > s.base ? 'H⁺' : 'OH⁻'}
        />
      ))}
      {['Cl⁻', 'Na⁺'].map((v, j) => (
        <g key={v}>
          {range(j ? s.base : acid).map((i) => (
            <Ball key={i} x={61 + 67 * i} y={256 + j * 60} r={25} c={j ? lilac : blue} name={v} z={18} />
          ))}
        </g>
      ))}
    </Lab>
  )
}
export default function Dispatch() {
  const a = useGame().a
  return a === 'a' ? <Samples /> : a === 'b' ? <Oxide /> : <Balance />
}
