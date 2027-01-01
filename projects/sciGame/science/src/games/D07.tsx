import { Lab, useLab, ink, teal, tangerine, cx, T, Tag, Line, Plot, Sky, Readout, Pick, Go } from './lab'
import { Slide, Btn, useTick } from './core'
import { range, round, pathFor } from '../lib/math'
function Train({ x, y, k, c }: { x: number; y: number; k: number; c: string }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + k + ' 1)'}>
      <path d="M-64 14V-29Q-64 -42 -51 -42H24Q53 -42 65 0V14Z" fill={c} stroke={ink} strokeWidth="4" />
      {range(3).map((i) => (
        <rect key={i} x={-54 + i * 31} y={-32} width={23} height={20} rx="4" fill="#fff7db" />
      ))}
      <path d="M-62 3H63" stroke="#ffcf71" strokeWidth="6" />
      {[-39, 39].map((x) => (
        <circle key={x} cx={x} cy={17} r={10} fill={ink} />
      ))}
    </g>
  )
}
function trips(left: number, total: number, f: number, b: number) {
  const trace = [left]
  for (let i = 0; i < 30; i++) {
    const x = trace[i]
    trace.push(x + ((total - x) * b) / 100 - (x * f) / 100)
  }
  return trace
}
export default function Shuttle() {
  const {
    s,
    set,
    a,
    variantNo: n,
    fail,
    check,
  } = useLab({ f: 5, b: 10, change: 0, rate: 1, dir: -1, t: 0, run: false })
  const A = a === 'a',
    B = a === 'b',
    start = [60, 80, 40, 90][n],
    amount = [12, 8, 8, 9][n],
    left0 = B ? 80 : A ? start : 110 - n * 6
  const f = A ? s.f : B ? 20 : 5 * s.rate,
    b = A ? s.b : B ? 40 : 10 * s.rate
  const shift = B && s.change ? [24, -24, 12, -12][s.change - 1] : 0,
    total = 120 + shift
  const initial = left0 + (s.change <= 2 ? shift : 0)
  const trace = trips(initial, total, f, b),
    atRest = (total * b) / (b + f)
  const L = trace[s.t],
    R = total - L,
    out = (L * f) / 100,
    back = (R * b) / 100,
    ref = trips(initial, total, 5, 10),
    limit = [4, 3, 4, 2][n]
  const budget = [5, 5, 4, 6][n]
  const steps = trace.findIndex((v) => Math.abs(v - atRest) < 0.5)
  const speeds = ['左站增加 24', '左站移走 24', '右站增加 12', '右站移走 12']
  const guide = A
    ? '調到兩站每回合剛好各送出 ' + amount + ' 人，站內人數保持不變。'
    : B
      ? '工單要求「' + speeds[n] + '」。先預測新乘客流向，再觀察 10 回合。'
      : '保持原來的平衡分布，讓左站在 ' +
        limit +
        ' 回合以內接近 80 人，誤差小於半人。每倍耗一張車票，預算 ' +
        budget +
        ' 張。'
  useTick(s.run, 190, () => set({ t: s.t + 1, run: s.t < 9 }))
  function send() {
    if (B && (s.change === 0 || s.dir === -1)) return fail('先執行調度，再預測剛開始的淨流向。')
    set({ t: 0, run: true })
  }
  function finish() {
    if (A)
      return check(
        Math.abs((initial * f) / 100 - amount) < 0.01 &&
          Math.abs(((total - initial) * b) / 100 - amount) < 0.01,
        '列車持續往返，兩個方向送出的人數相同，兩站就不必改變。',
        '目標是從第一趟就維持人數。各用起始人數乘上發車比例。',
      )
    if (B && s.change !== n + 1) return fail('乘客異動跟工單不符，重新檢查哪一站要增減。')
    if (B)
      return check(
        s.dir === (trace[1] < initial ? 0 : 1) && Math.abs(L - atRest) < 0.5,
        '加減乘客改變了組成，兩個方向的流量又重新追平。',
        '比較第一班兩邊各上車幾人，往人變多的一站就是淨流向。',
      )
    if (s.rate > budget) return fail('班次夠快，車票卻超支了。減少一點倍率。')
    check(
      steps >= 0 && steps <= limit && Math.abs(atRest - 80) < 0.01,
      '快慢不同，終點相同。一起加快兩個方向，不改變最後的比例。',
      '離平衡還差一點，試著讓兩邊的班次一起加快。',
    )
  }
  const reset = { run: false, t: 0 }
  return (
    <Lab
      label="兩站之間同時往返的列車與站內人數曲線"
      bg="#f5ecd5"
      theme="sunset"
      h={395}
      stats={[
        ['左站人數', round(L, 2)],
        ['右站人數', round(R, 2)],
        ['回合', s.t + '/10'],
      ]}
      guide="曲線表示左站人數，旅客數顯示平均值。列車旁是下一回合的預定流量。"
      panel={
        <>
          <Readout>{guide}</Readout>
          {A ? (
            <>
              <Slide
                name="左往右"
                unit="%"
                min={5}
                max={50}
                step={5}
                value={s.f}
                onChange={(f) => set({ f, ...reset })}
              />
              <Slide
                name="右往左"
                unit="%"
                min={5}
                max={50}
                step={5}
                value={s.b}
                onChange={(b) => set({ b, ...reset })}
              />
            </>
          ) : B ? (
            <>
              <Pick
                name="異動工單"
                items={speeds}
                value={s.change - 1}
                onChange={(v) => set({ change: v + 1, ...reset })}
              />
              <Pick
                name="預測第一班的淨移動"
                items={['往右', '往左']}
                value={s.dir}
                onChange={(dir) => set({ dir, ...reset })}
              />
            </>
          ) : (
            <>
              <Slide
                name="雙向加班倍率"
                value={s.rate}
                min={1}
                max={6}
                unit=" 倍"
                onChange={(rate) => set({ rate, ...reset })}
              />
              <Readout>
                左往右 {f}% ／ 右往左 {b}%
                {s.t === 10
                  ? steps > 10 || steps < 0
                    ? '　十回合內未達標'
                    : '　首次達標 ' + steps + ' 回合'
                  : ''}
              </Readout>
            </>
          )}
          <Btn onClick={send} disabled={s.run}>
            連發十班
          </Btn>
          <Go disabled={s.t < 10} on={finish}>
            核對時刻表
          </Go>
        </>
      }
    >
      <Sky h={233} base={173} />
      {[0, 1].map((i) => (
        <g key={i} transform={cx(i ? 588 : 72, 0)}>
          <rect x="-61" y="62" width="122" height="134" rx="7" fill="#f9d58f" stroke={ink} strokeWidth="4" />
          <path
            d="M-70 73L0 15L70 73Z"
            fill={i ? teal : tangerine}
            stroke={ink}
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <T x={0} y={100}>
            {i ? '右站' : '左站'}
          </T>
          <T x={0} y={146} z={24}>
            {round(i ? R : L, 1)}
          </T>
        </g>
      ))}
      {[0, 1].map((i) => (
        <g key={i}>
          <Line x={128} y={117 + i * 81} u={529} v={117 + i * 81} d={7} c="#68564a" />
          <Train
            x={i ? 448 - (s.t % 5) * 55 : 210 + (s.t % 5) * 55}
            y={90 + i * 81}
            k={i ? -1 : 1}
            c={i ? teal : tangerine}
          />
        </g>
      ))}
      <Tag x={332} y={26} w={280} z={19}>
        → {round(out, 2)}　　← {round(back, 2)}
      </Tag>
      <rect x="0" y="216" width="660" height="179" fill="#eaf1ea" />
      <Plot x={100} y={252} w={509} h={91} hi={144} lines={[]} labels={['0', '2', '4', '6', '8', '10']} />
      <Line
        x={100}
        u={609}
        y={343 - (91 * atRest) / 144}
        v={343 - (91 * atRest) / 144}
        c="#6f6376"
        dash="6 6"
        d={2}
      />
      <T x={48} y={293} z={18}>
        左站
      </T>
      {[trace, ...(!A && !B ? [ref] : [])].map((vs, i) => (
        <path
          key={i}
          d={pathFor(vs.slice(0, s.t + 1), 100, 252, (509 * s.t) / 10, 91, 144)}
          fill="none"
          stroke={i ? '#7b95b5' : teal}
          strokeWidth={5}
        />
      ))}
      <circle cx={100 + (509 * s.t) / 10} cy={343 - (L * 91) / 144} r="6" fill={teal} />
      <T x={330} y={232} z={17}>
        起始 {initial} 人 ／ {total - initial} 人{!A && !B ? '　灰藍線是原班次' : ''}
      </T>
    </Lab>
  )
}
