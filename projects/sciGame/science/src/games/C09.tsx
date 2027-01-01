import {
  Lab,
  useLab,
  ink,
  teal,
  blue,
  tangerine,
  lilac,
  cx,
  T,
  Tag,
  Line,
  Plot,
  Sky,
  Readout,
  Go,
} from './lab'
import { Row, Slide, Btn, useTick, useGame } from './core'
import { sum, range, clamp, round, pathFor } from '../lib/math'
function Case() {
  const { s, set, variantNo: n, check } = useLab({ ring: 0, bottle: 0, probe: false })
  const start = [-24, -16, -32, -42][n],
    target = [10, 14, 8, 12][n],
    gap = start + 2 * s.ring - 0.9 * s.bottle
  return (
    <Lab
      label="金屬套環和玻璃瓶口在不同溫度下的剖面圖"
      bg="#ecf5f5"
      theme="sky"
      guide="模型把微小變化放大。套環內徑每升高一度增 2 μm，瓶口外徑每升高一度增 0.9 μm。"
      stats={[
        ['初始內徑差', start + ' μm'],
        ['目前間隙', round(gap, 1) + ' μm', gap < 0 ? tangerine : teal],
      ]}
      panel={
        <>
          <Readout>紅色套環卡在瓶口。讓內外徑之差達到 {target} ± 1 μm。</Readout>
          <Slide
            name="套環溫度變化"
            min={-10}
            max={[30, 30, 25, 24][n]}
            value={s.ring}
            onChange={(ring) => set({ ring })}
            unit=" °C"
          />
          <Slide
            name="玻璃溫度變化"
            min={-10}
            max={30}
            value={s.bottle}
            onChange={(bottle) => set({ bottle })}
            unit=" °C"
          />
          <Go
            on={() =>
              check(
                Math.abs(gap - target) <= 1,
                '套環滑開了！受熱膨脹的金屬環，內孔也會一起變大。',
                gap < target ? '間隙不夠，讓套環膨脹或使瓶口縮小。' : '套環太鬆，減少一點間隙。',
              )
            }
          >
            試轉套環
          </Go>
        </>
      }
    >
      <g transform={cx(190, 166)}>
        <circle r={93 + s.ring * 0.8 + start * 0.4 + 15} fill="none" stroke="#cb5c3f" strokeWidth="30" />
        <circle r={93 + s.bottle * 0.36} fill="#86cecb59" stroke={teal} strokeWidth="5" />
        <circle r={77 + s.bottle * 0.36} fill="#fff" stroke={teal} strokeWidth="3" />
        <T x={0} y={0}>
          瓶口
        </T>
      </g>
      <Tag x={190} y={315} w={165} c={tangerine} text="white">
        套環俯視圖
      </Tag>
      <rect x="365" y="48" width="264" height="251" rx="24" fill="white" />
      <T x={495} y={87}>
        局部放大
      </T>
      <rect
        x={375}
        y={130}
        width={125 + s.bottle * 0.9}
        height="86"
        fill="#6bc4be"
        stroke={teal}
        strokeWidth="2"
      />
      <rect
        x={500 + start + 2 * s.ring}
        y={120}
        width={115 - start - 2 * s.ring}
        height="106"
        fill="#ee8057ba"
        stroke={tangerine}
        strokeWidth="3"
      />
      <T x={490} y={260} c={gap < 0 ? tangerine : teal}>
        {gap < 0 ? '卡住了' : '間隙 ' + round(gap, 1) + ' μm'}
      </T>
    </Lab>
  )
}
function Delivery() {
  const {
    s,
    set,
    a,
    variantNo: n,
    fail,
    check,
  } = useLab({ wrap: false, cover: false, shade: false, t: 0, run: false, mark: 0 })
  const b = a === 'b',
    cold = 12 + n * 3,
    load = [
      [5, 3, 1],
      [1, 5, 3],
      [3, 1, 5],
      [1, 3, 5],
    ][n],
    rate = sum(load.map((v, i) => v * ([s.wrap, s.cover, s.shade][i] ? 0.2 : 1)))
  const energy = round(rate, 1),
    start = cold / energy
  const temp = (q: number) => (q < cold ? q - cold : q <= cold + 56 ? 0 : (q - cold - 56) / 2)
  const chunks = (q: number) => clamp((q - cold) / 56),
    arr = [9, energy],
    flip = (key: 'wrap' | 'cover' | 'shade') => set({ [key]: !s[key], t: 0, run: false })
  useTick(s.run, 110, () => set({ t: s.t + 1, run: s.t < 11 }))
  const finished = s.t === 12
  const passed = Number(s.shade) + Number(s.cover) + Number(s.wrap)
  return (
    <Lab
      label="兩支冰棒並排送貨，熱量升高時固體縮小，流下的水留在盒中"
      theme="sunset"
      bg="#fbead2"
      h={380}
      guide="左邊不防護，右邊是你的選擇。溫度曲線的平臺是冰融成水的過程，熱量以模擬格計。"
      stats={[
        ['時間', s.t + ' 分'],
        ['對照溫度', round(temp(9 * s.t), 1) + ' °C'],
        ['你的溫度', round(temp(energy * s.t), 1) + ' °C'],
      ]}
      panel={
        <>
          <Readout>
            傳導 {load[0]}、對流 {load[1]}、輻射 {load[2]} 格／分。每項防護擋下那一路的八成。
            <br />
            {b
              ? '限用兩項防護，讓終點還有至少一半的冰。再標出右側曲線剛進入融化平臺的時間，允許 ±0.3 分。'
              : '只用一項防護，讓終點吸熱量不超過 60 格。'}
          </Readout>
          <Row>
            {(['wrap', 'cover', 'shade'] as const).map((k, i) => (
              <Btn
                key={k}
                disabled={s.run || (!s[k] && passed >= (b ? 2 : 1))}
                active={s[k]}
                onClick={() => flip(k)}
              >
                {['隔熱層 · 傳導', '關車廂 · 對流', '走樹蔭 · 輻射'][i]}
              </Btn>
            ))}
          </Row>
          <Btn disabled={s.run} onClick={() => set({ t: 0, run: true })}>
            {s.run ? '送貨中…' : '發車'}
          </Btn>
          {b && (
            <Slide
              name="開始融化"
              min={0}
              max={12}
              step={0.1}
              value={s.mark}
              onChange={(mark) => set({ mark })}
              unit=" 分"
            />
          )}
          <Go
            disabled={!finished}
            on={() => {
              if (!b)
                return check(
                  passed === 1 && energy * 12 <= 60,
                  '挑對了！只換一項就明顯減少吸熱。',
                  '還是吸熱太多，先關掉原防護，再擋下三項中最強的那一路。',
                )
              if (chunks(energy * 12) > 0.5) return fail('水太多了，換成阻擋最強的兩條熱傳途徑。')
              check(
                Math.abs(s.mark - start) <= 0.301,
                '0 °C 以後溫度沒有上升，但冰還是在減少。',
                '找出溫度線第一次到達 0 °C 的時刻。',
              )
            }}
          >
            {b ? '簽收冰棒' : '保存對照'}
          </Go>
        </>
      }
    >
      <Sky h={222} base={181} />
      {s.shade && <path d="M347 48Q354 -9 429 6Q488 -25 549 15Q618 -14 660 30V62H347Z" fill="#458555" />}
      {arr.map((v, j) => {
        const q = v * s.t,
          f = chunks(q)
        return (
          <g key={j} transform={cx(162 + 332 * j, 0)}>
            <rect
              x="-94"
              y="72"
              width="188"
              height="135"
              rx="17"
              fill="#fff6"
              stroke={j && s.wrap ? blue : ink}
              strokeWidth={j && s.wrap ? 12 : 3}
            />
            <rect x="-83" y={196 - f * 48} width="166" height={f * 48} rx="5" fill="#4dbbd0ba" />
            <rect x="-7" y="116" width="14" height="77" rx="6" fill="#c99358" />
            <rect
              x={-42 * (1 - 0.35 * f)}
              y={166 - 93 * (1 - f)}
              width={84 * (1 - 0.35 * f)}
              height={93 * (1 - f)}
              rx="15"
              fill="#ef7975"
            />
            {f < 0.55 && (
              <>
                <circle cx="-15" cy="135" r="5" fill={ink} />
                <circle cx="15" cy="135" r="5" fill={ink} />
                <path d="M-6 145q6 7 12 0" fill="none" stroke={ink} strokeWidth="3" />
              </>
            )}
            {j === 1 && s.cover && <rect x="-107" y="60" width={214} height={13} rx="5" fill={blue} />}
            <Tag x={0} y={30} w={268} z={19}>
              {j ? '你的' : '原來'}冰棒 · 剩 {round((1 - f) * 100)}%
            </Tag>
            <Tag x={0} y={208} w={188} h={32} z={17} c={j ? teal : tangerine} text="white">
              吸熱 {round(q, 1)} 格
            </Tag>
          </g>
        )
      })}
      <Plot
        x={59}
        y={244}
        w={544}
        h={92}
        lo={-24}
        hi={24}
        lines={[]}
        labels={['0', '3', '6', '9', '12 分']}
      />
      <Line x={57} y={290} u={603} v={290} c="#6c899b" dash="6 5" d={2} />
      <T x={28} y={290} z={16}>
        0°C
      </T>
      {arr.map((v, j) => (
        <path
          key={j}
          d={pathFor(
            range(s.t * 10 + 1).map((i) => 24 + temp((v * i) / 10)),
            59,
            244,
            (544 * s.t) / 12,
            92,
            48,
          )}
          fill="none"
          stroke={j ? teal : tangerine}
          strokeWidth="4"
        />
      ))}
      {b && (
        <Line x={59 + (s.mark * 544) / 12} y={234} u={59 + (s.mark * 544) / 12} v={335} c={lilac} d={4} />
      )}
    </Lab>
  )
}
export default function Ice() {
  return useGame().a === 'c' ? <Case /> : <Delivery />
}
