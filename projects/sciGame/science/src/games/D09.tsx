import {
  changeAt,
  Lab,
  useLab,
  ink,
  teal,
  blue,
  tangerine,
  cx,
  T,
  Tag,
  Tile,
  Line,
  Bars,
  Ball,
  Readout,
  Pick,
  Go,
} from './lab'
import { Slide, Btn, useGame } from './core'
import { range } from '../lib/math'
const material = ['PET', 'PP', '熱固樹脂'],
  task = ['透明冷飲瓶', '耐摔周轉盒', '高溫絕緣座']
const specs = [
  [1, 1, 3],
  [2, 3, 1],
  [3, 1, 0],
]
function Make() {
  const {
    s,
    set,
    variantNo: n,
    good,
    win,
    fail,
  } = useLab({ mat: 0, method: 0, i: 0, tried: false, shipped: false })
  const j = (n + s.i) % 3,
    score = specs[s.mat]
  function send() {
    if (s.mat !== j) return fail('成品的主力性能要到三級。再比較訂單需要的那一欄。')
    if (s.method !== Number(j === 2)) return fail('熱固材料固化後不會再熔成原來的狀態。')
    if (s.i === 2) {
      set({ shipped: true })
      win('三件都過關！按需求挑材料，也要配對能用的加工方式。')
    } else {
      set({ i: s.i + 1, tried: false })
      good('工單完成，下一件需要不同的性能。')
    }
  }
  return (
    <Lab
      label="三種材料經過模擬強度、耐熱與透明度測試的級數"
      bg="#e5f1ed"
      stats={[
        ['完成數', (s.shipped ? 3 : s.i) + '/3'],
        ['材料', material[s.mat]],
        ['特性', s.mat === 2 ? '熱固性' : '熱塑性'],
      ]}
      guide="數值是這間工廠三款樣品的虛構相對級數，並非所有同類塑膠的規格或實際用途建議。"
      panel={
        <>
          <Readout>
            工單　{task[j]}。需要{['透明度', '耐摔', '耐熱'][j]}達到三級。
          </Readout>
          <Pick name="材料櫃" items={material} value={s.mat} onChange={(mat) => set({ mat, tried: false })} />
          <Pick
            name="加工模式"
            items={['熔融再成形', '一次固化成形']}
            value={s.method}
            onChange={(method) => set({ method, tried: false })}
          />
          <Btn onClick={() => set({ tried: true })}>測試樣品</Btn>
          <Go disabled={!s.tried} on={send}>
            交付工件
          </Go>
        </>
      }
    >
      <Tag x={330} y={48} w={346} text="white" c={teal}>
        塑膠樣品 · {material[s.mat]}
      </Tag>
      {s.tried && !s.shipped ? (
        <Bars
          values={score}
          labels={['耐熱', '耐摔', '透明度']}
          max={3}
          h={155}
          y={286}
          paints={[tangerine, blue, teal]}
        />
      ) : (
        <>
          {task.map((title, i) => (
            <g key={title} transform={cx(117 + i * 213, 178)}>
              <rect
                x="-96"
                y="-84"
                width="192"
                height="200"
                rx="17"
                fill="white"
                stroke={i === j ? teal : '#c3dcd9'}
                strokeWidth="4"
              />
              {i === 0 ? (
                <>
                  <path
                    d="M-19 -54H19V-33L36 -12V50H-36V-12L-19 -33Z"
                    fill="#a0e2f0"
                    stroke={blue}
                    strokeWidth="3"
                  />
                  <rect x="-24" y="-61" width="48" height="17" rx="5" fill={teal} />
                </>
              ) : i === 1 ? (
                <>
                  <rect
                    x="-62"
                    y="-31"
                    width="124"
                    height="76"
                    rx="13"
                    fill="#f0b755"
                    stroke={ink}
                    strokeWidth="3"
                  />
                  <rect x="-70" y="-44" width="140" height="24" rx="6" fill={tangerine} />
                </>
              ) : (
                <path
                  d="M-19 -51H19V-13H36V20H57V49H-57V20H-36V-13H-19Z"
                  fill="#877a9c"
                  stroke={ink}
                  strokeWidth="4"
                />
              )}
              <T x={0} y={83}>
                {title}
              </T>
            </g>
          ))}
        </>
      )}
    </Lab>
  )
}
function Cycle() {
  const { s, set, variantNo: n, win, fail } = useLab({ i: 0, chosen: -1, done: [-1, -1, -1, -1, -1] })
  const items = ['多送的免洗匙', '過大的外包裝', '完好的餐盒', '斷扣的提籃', '報廢的金屬罐'],
    routes = ['拒用', '減量', '重複用', '修復', '回收'],
    ord = [3, 0, 4, 2, 1].map((i) => (i + n) % 5),
    part = ord[s.i]
  // [route, residual load, operation cost]. A shortage of repair slots may
  // make recycling a useful compromise. Nothing is counted in two streams.
  const choices = [
    [
      [0, 0, 2],
      [1, 2, 1],
      [4, 6, 0],
    ],
    [
      [1, 4, 3],
      [2, 5, 2],
      [4, 7, 1],
    ],
    [
      [2, 0, 2],
      [4, 3, 0],
    ],
    [
      [3, 1, 4],
      [4, 4, 1],
    ],
    [[4, 2, 1]],
  ]
  const limit = [9, 10, 8, 11][n],
    budget = [12, 10, 11, 9][n]
  function total(d: number[], j: number) {
    return d.reduce((v, r, i) => v + (choices[i].find((p) => p[0] === r)?.[j] ?? 0), 0)
  }
  const change = changeAt(s.done, part, s.chosen),
    waste = total(change, 1),
    paid = total(change, 2),
    draft = choices[part].find((p) => p[0] === s.chosen)
  function route() {
    if (!draft) return fail('這批貨現況不適合這個選項。選另一條路，先看費用和末端用量。')
    const empty = ord.findIndex((v) => change[v] < 0)
    set({ done: change, chosen: -1, i: empty < 0 ? s.i : empty })
    if (empty < 0) {
      if (waste <= limit && paid <= budget) win('五批都安排好了！在有限容量與工本費之間找到平衡。')
      else
        fail(
          waste > limit ? '末端容量超標，選一批貨改成更省材料的做法。' : '費用超標。點選已完成的批次改派。',
        )
    }
  }
  return (
    <Lab
      label="輸送帶與已分流的五批物品，可回頭改派"
      theme="sunset"
      bg="#e7eed9"
      stats={[
        ['已排', s.done.filter((v) => v >= 0).length + ' / 5'],
        ['末端用量', total(s.done, 1) + ' / ' + limit],
        ['費用', total(s.done, 2) + ' / ' + budget],
      ]}
      panel={
        <>
          <Readout>
            本批　{items[part]}。五批總費用最多 {budget} 枚，末端用量最多 {limit} 格。已排好的貨也能改派。
          </Readout>
          <Pick name="設定分流口" items={routes} value={s.chosen} onChange={(chosen) => set({ chosen })} />
          <Readout>
            {s.chosen < 0
              ? '先嘗試一條分流路線。'
              : draft
                ? '這批用 ' +
                  draft[1] +
                  ' 格、花 ' +
                  draft[2] +
                  ' 枚。改派後全場 ' +
                  waste +
                  ' 格、' +
                  paid +
                  ' 枚。'
                : '這一批不能這樣處理。'}
          </Readout>
          <Go disabled={!draft} on={route}>
            放行這一批
          </Go>
        </>
      }
    >
      <rect x="0" y="172" width="660" height="64" fill={ink} />
      {range(11).map((i) => (
        <Ball key={i} x={30 + i * 60} y={204} r={24} c="#78959d" />
      ))}
      <g transform={cx(330, 105)}>
        <path d="M-136 -30L-112 -65H113L136 -30V67H-136Z" fill="#d7a36b" stroke="#82593b" strokeWidth="4" />
        <path d="M-135 -30H135M0 -61V-32" stroke="#876446" strokeWidth="4" />
        <Tag x={0} y={15} w={237}>
          {items[part]}
        </Tag>
      </g>
      {ord.map((v, i) => (
        <Tile
          x={72 + i * 129}
          y={286}
          w={115}
          h={57}
          z={18}
          on={() => set({ i, chosen: s.done[v] })}
          key={i}
          active={s.i === i}
          label={'改派' + items[v]}
        >
          {i + 1} {routes[s.done[v]] || '待排'}
        </Tile>
      ))}
    </Lab>
  )
}
function Lease() {
  const { s, set, variantNo: n, check, fail } = useLab({ life: 1, kind: 0, wash: 1 })
  const orders = [60, 90, 120, 150][n],
    boxes = Math.ceil(orders / s.life),
    life = [4, 12][s.kind],
    cost = boxes * [5, 9][s.kind] + orders * (s.wash ? 2 : 1),
    water = (s.wash ? 1 : 2) * orders,
    limit = [180, 210, 360, 354][n],
    waterCap = orders * (1 + (n % 2)),
    maxBoxes = Math.ceil(orders / (n % 2 ? 4 : 9)),
    maxTurns = [12, 4, 10, 4][n]
  return (
    <Lab
      label="餐盒周轉次數改變製造成本、用水和報廢量"
      theme="sky"
      bg="#e8f4f8"
      stats={[
        ['供餐', orders + ' 份'],
        ['製造量', boxes + ' 個'],
        ['耐用上限', life + ' 次'],
      ]}
      guide="每份清洗一次。標準清洗花一枚、兩格水。節水清洗花兩枚、一格水。一週後封存所有周轉盒，另計工廠新料個數。"
      panel={
        <>
          <Readout>
            經費 {limit} 枚，用水 {waterCap} 格，新盒最多 {maxBoxes} 個。這週最多能周轉 {maxTurns}{' '}
            次。三個條件要一起達到。
          </Readout>
          <Pick
            name="選盒"
            items={['輕型 5 枚', '耐用 9 枚']}
            value={s.kind}
            onChange={(kind) => set({ kind })}
          />
          <Slide name="周轉次數" min={1} max={12} value={s.life} onChange={(life) => set({ life })} />
          <Pick name="清洗" items={['標準', '節水']} value={s.wash} onChange={(wash) => set({ wash })} />
          <Go
            on={() =>
              s.life > maxTurns
                ? fail('這週排不下這麼多趟周轉。')
                : s.life > life
                  ? fail('這款餐盒撐不了這麼多次，換耐用款或減少周轉。')
                  : check(
                      cost <= limit && water <= waterCap && boxes <= maxBoxes,
                      '整週準時供餐！餐盒用足次數，才攤得掉前期的材料成本。',
                      water > waterCap
                        ? '先降低每次清洗的用水量。'
                        : '看看能否降低清洗花費，或增加周轉、減少新盒。',
                    )
            }
          >
            開始供餐
          </Go>
        </>
      }
    >
      {['經費', '用水', '新盒'].map((v, i) => {
        const now = [cost, water, boxes][i],
          cap = [limit, waterCap, maxBoxes][i]
        return (
          <g key={v} transform={cx(53, 66 + i * 102)}>
            <T x={0} y={-20} side="start">
              {v}　{now} / {cap}
            </T>
            <rect width="553" height="34" rx="12" fill="#cfdae4" />
            <rect
              width={Math.min(553, (now / cap) * 427)}
              height="34"
              rx="12"
              fill={now <= cap ? teal : tangerine}
            />
            <Line x={427} y={-9} u={427} v={43} c={ink} dash="5 4" />
          </g>
        )
      })}
    </Lab>
  )
}
export default function Materials() {
  const a = useGame().a
  return a === 'a' ? <Make /> : a === 'b' ? <Cycle /> : <Lease />
}
