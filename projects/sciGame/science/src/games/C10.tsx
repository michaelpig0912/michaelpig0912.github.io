import { Lab, useLab, ink, blue, tangerine, cx, T, Tag, Line, Sky, Readout, Pick, Go } from './lab'
import { Slide, useTick } from './core'
import { range, clamp, round } from '../lib/math'
const stoneLabels = ['花崗岩', '鐵塊', '陶瓷'],
  capacities = [0.8, 0.45, 0.9]
function Friend({ x, y, wet }: { x: number; y: number; wet: boolean }) {
  return (
    <g transform={cx(x, y)} stroke={ink} strokeWidth="3">
      <g fill="#dfad78">
        <circle cx={-34} cy={-21} r={14} />
        <circle cx={34} cy={-21} r={14} />
        <ellipse rx={47} ry={38} />
      </g>
      <path d="M-22 -6q6 -7 12 0M10 -6q6 -7 12 0" strokeLinecap="round" fill="none" strokeWidth="5" />
      <ellipse cy={11} rx={23} ry={13} fill="#fff0d3" />
      <ellipse cy="4" rx="6" ry="4" fill={ink} />
      {wet && (
        <>
          <rect x={-28} y={-49} width={56} height={17} rx={6} fill="#fff9e9" />
          <path d="M-12 -48v14" stroke="#e57354" strokeWidth={6} />
        </>
      )}
    </g>
  )
}
export default function Spring() {
  const {
    s,
    set,
    a,
    variantNo: n,
    check,
    fail,
  } = useLab({ hot: 100, cold: 100, mat: 1, mass: 2, secs: 1, count: 1, t: 0, run: false })
  const A = a === 'a',
    B = a === 'b',
    goal = A ? [35, 38, 32, 41][n] : B ? 40 : [30, 35, 40, 45][n]
  const total = s.hot + s.cold,
    stoneCount = n + 2,
    cap = capacities[s.mat],
    heat = s.secs * 80,
    hot = A ? 50 : B ? 20 : 80
  const temp = A
    ? (s.hot * 50 + s.cold * 20) / Math.max(1, total)
    : B
      ? 20 + heat / (cap * s.mass * 100)
      : (4.2 * 200 * 20 + 0.84 * 100 * s.count * 80) / (4.2 * 200 + 0.84 * 100 * s.count)
  const target = A
    ? 400
    : B
      ? 0
      : (200 * 4.2 * 20 + 0.84 * 100 * stoneCount * 80) / (200 * 4.2 + 0.84 * 100 * stoneCount)
  const wanted = A || B ? goal : round(target, 1),
    progress = s.t / 10,
    T0 = B ? 20 : 20,
    T1 = round(T0 + (temp - T0) * progress, 1)
  const change = (p: Partial<typeof s>) => set({ ...p, run: false, t: 0 })
  useTick(s.run, 70, () => set({ t: s.t + 1, run: s.t < 9 }))
  const act = () => {
    if (s.t !== 10) {
      if (A && total === 0) return fail('池子裡還沒有水。')
      set({ run: true })
      return
    }
    if (A && total !== 400) return fail('先把兩邊的水湊成 400 g。')
    if (B && s.mass !== n + 1) return fail('石頭的質量也要符合訂單。')
    check(
      Math.abs(temp - wanted) < 0.11,
      A
        ? '開池了！冷水吸收的熱量來自熱水。'
        : B
          ? '蓄熱完成！質量和比熱越大，升高同樣溫度要越多能量。'
          : '熱接力完成！水升溫，石頭降溫，最後達到熱平衡。',
      temp > wanted ? '太熱了，減少熱源或增加熱容量。' : '還不夠暖，再增加一點熱量。',
    )
  }
  return (
    <Lab
      label="溫泉的冷熱管線和蓄熱石，溫度計會跟著混合進度升降"
      theme="sunset"
      h={368}
      stats={
        B
          ? [
              ['輸入熱量', heat + ' J'],
              ['比熱', cap + ' J/(g·°C)'],
              ['溫度', T1 + ' °C'],
            ]
          : [
              ['水量', A ? total + ' g' : '200 g'],
              ['讀值', A && !total ? '—' : T1 + ' °C'],
              ['目標', wanted + ' °C'],
            ]
      }
      guide={
        A
          ? '先選水量再開閥。兩邊都是水，忽略池壁吸熱。'
          : B
            ? '每秒輸入 80 J，模型中熱量 ＝ 比熱 × 質量 × 升高的溫度。'
            : '水的比熱為 4.2 J/(g·°C)，石頭是 0.84 J/(g·°C)。每顆石頭 100 g。'
      }
      panel={
        <>
          <Readout>
            {A
              ? '需要 400 g、' + goal + ' °C 的溫水，兩邊都要出水。'
              : B
                ? '訂單要 ' + (n + 1) * 100 + ' g 的蓄熱塊，從 20 升到 40 °C。材料任選。'
                : '將 80 °C 的石頭加入 20 °C 的水，讓平衡溫度達到 ' + wanted + ' °C。'}
          </Readout>
          {A ? (
            <>
              <Slide
                name="50 度熱水"
                step={20}
                max={400}
                unit=" g"
                value={s.hot}
                onChange={(hot) => change({ hot })}
              />
              <Slide
                name="20 度冷水"
                step={20}
                max={400}
                unit=" g"
                value={s.cold}
                onChange={(cold) => change({ cold })}
              />
            </>
          ) : B ? (
            <>
              <Pick name="蓄熱材料" items={stoneLabels} value={s.mat} onChange={(mat) => change({ mat })} />
              <Slide
                name="質量"
                min={1}
                max={4}
                display={s.mass * 100 + ' g'}
                value={s.mass}
                onChange={(mass) => change({ mass })}
              />
              <Slide
                name="加熱時間"
                min={1}
                max={90}
                step={0.25}
                unit=" 秒"
                value={s.secs}
                onChange={(secs) => change({ secs })}
              />
            </>
          ) : (
            <Slide
              name="熱石數量"
              min={1}
              max={9}
              unit=" 顆"
              value={s.count}
              onChange={(count) => change({ count })}
            />
          )}
          <Go disabled={s.run} on={act}>
            {s.t === 10 ? '確認交貨' : A ? '開閥混合' : B ? '開始蓄熱' : '投入熱石'}
          </Go>
        </>
      }
    >
      <Sky base={210} h={368} />
      <rect y="210" width="660" height="160" fill="#bf996c" />
      {A &&
        [0, 1].map((i) => (
          <g key={i} transform={cx(i ? 454 : 117, 97)}>
            <path d="M0 -42V50" stroke={ink} strokeWidth="27" fill="none" />
            <rect x="-26" y="34" width="52" height="18" rx="6" fill={i ? blue : tangerine} />
            <Tag x={0} y={-51} w={150}>
              {i ? s.cold : s.hot} g
            </Tag>
            {s.run && !!(i ? s.cold : s.hot) && (
              <path
                d="M0 56V160"
                stroke={i ? '#80ecff' : '#ffbd83'}
                strokeWidth="17"
                strokeDasharray="25 11"
                className="flow"
              />
            )}
          </g>
        ))}
      <Friend x={280} y={178} wet={Math.abs(T1 - wanted) < 0.15} />
      <rect x="39" y="180" width="489" height="161" rx="54" fill="#f6d298" stroke="#8f6844" strokeWidth="6" />
      <rect x="57" y="197" width="454" height="126" rx="49" fill={B ? '#917361' : '#77c6d0'} />
      {!A &&
        range(B ? 1 : s.count).map((j) => (
          <g
            key={j}
            transform={cx(
              B ? 277 : 101 + (j % 5) * 88,
              B ? 261 : 234 + Math.floor(j / 5) * 54,
              0,
              B ? 1 + s.mass * 0.27 : 0.85,
            )}
          >
            <path
              d="M-42 16L-33 -12L-9 -26H22L42 -3L37 22H-34Z"
              fill={B ? ['#927569', '#6f8291', '#f2ead1'][s.mat] : '#60586f'}
              stroke={ink}
              strokeWidth="4"
            />
            <path d="M-30 0L-10 -17H18" fill="none" stroke="#fff7" strokeWidth="6" />
          </g>
        ))}
      {A &&
        range(4).map((j) => (
          <path
            key={j}
            d={'M' + (88 + j * 96) + ' 257q17 -12 34 0t34 0'}
            fill="none"
            stroke="#ecfcff"
            strokeWidth="5"
          />
        ))}
      {!A && (
        <Tag x={280} y={52} w={310}>
          {B
            ? stoneLabels[s.mat] + ' · ' + s.mass * 100 + ' g'
            : '熱石 ' + round(hot - (hot - temp) * progress, 1) + ' °C'}
        </Tag>
      )}
      <rect x="547" y="53" width="96" height="270" rx="36" fill="#fffbf2" stroke={ink} strokeWidth="4" />
      <rect x="579" y="78" width="31" height="188" rx="15" fill="#f6e4d9" />
      <rect
        x="580"
        y={266 - 188 * clamp(T1 / 100)}
        width="29"
        height={188 * clamp(T1 / 100)}
        rx="11"
        fill="#f17859"
      />
      <Line
        x={561}
        y={266 - (188 * wanted) / 100}
        u={629}
        v={266 - (188 * wanted) / 100}
        c={ink}
        dash="6 4"
      />
      <T x={595} y={292} z={20}>
        {T1}°
      </T>
    </Lab>
  )
}
