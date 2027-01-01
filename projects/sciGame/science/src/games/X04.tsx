import {
  Lab,
  useLab,
  ink,
  teal,
  tangerine,
  sun,
  lime,
  cx,
  changeAt,
  T,
  Tag,
  Line,
  Sky,
  Ocean,
  Readout,
  Pick,
  Go,
} from './lab'
import { Row, Slide, Btn, Hit, useGame } from './core'
import { range, clamp, sum, round } from '../lib/math'
function Beacon({ sunlight, lit }: { sunlight: boolean; lit: boolean }) {
  return (
    <g>
      <Sky night={!sunlight} base={289} h={401} />
      <Ocean y={251} h={401} />
      <path d="M0 234L57 225L177 248L225 309H0Z" fill="#594e59" />
      <path d="M43 235L67 91H120L142 235Z" fill="#f4e9d7" stroke={ink} strokeWidth="5" />
      <path d="M54 168H130L136 199H50ZM61 121H126L128 147H57Z" fill="#c45342" />
      {lit && <path d="M144 58L238 31V134L144 97Z" fill="#fff1a2ad" />}
      <rect
        x="55"
        y="62"
        width="79"
        height="39"
        fill={lit ? '#fff09a' : '#57637d'}
        stroke={ink}
        strokeWidth="5"
      />
      <path d="M45 62L95 20L145 62Z" fill={tangerine} stroke={ink} strokeWidth="5" />
    </g>
  )
}
const times = ['晨間', '正午', '夕陽', '深夜']
function Hybrid() {
  const { s, set, variantNo: n, check, fail } = useLab({ wind: 0, pv: 1, idx: 0 })
  const wind = [1, 1, 2, 3],
    pv = [2, 4, 1, 0],
    targetWind = 1 + (n % 2),
    targetPV = 1 + Math.floor(n / 2)
  const req = wind.map((v, i) => v * targetWind + pv[i] * targetPV - (i === 1 ? 1 : 0)),
    supply = wind.map((v, i) => v * s.wind + pv[i] * s.pv),
    cap = targetWind + targetPV
  const dark = supply.findIndex((v, i) => v < req[i])
  return (
    <Lab
      label="燈塔在四個時段的供電與需求，按時段可看各機組出力"
      h={401}
      theme="night"
      stats={[
        ['機位', s.wind + s.pv + ' / ' + cap],
        ['有電時段', supply.filter((v, i) => v >= req[i]).length + ' / 4'],
      ]}
      guide="表中風、光是各一座設備在該時段可提供的功率。一次只能用當時的電，多餘電力暫時沒有地方存。"
      panel={
        <>
          <Readout>島上容得下 {cap} 座設備。供電欄要四格都達標。</Readout>
          <Slide name="風機" max={4} value={s.wind} onChange={(wind) => set({ wind })} />
          <Slide name="光電" max={4} value={s.pv} onChange={(pv) => set({ pv })} />
          <Pick name="巡查燈塔" items={times} value={s.idx} onChange={(idx) => set({ idx })} />
          <Go
            on={() =>
              s.wind + s.pv > cap
                ? fail('機位不夠，精簡其中一種設備。')
                : check(
                    dark < 0,
                    '整晚都亮著！風機和光電在不同時段互相補位。',
                    times[dark] + '還會熄燈，這時候哪一種設備能發比較多電？',
                  )
            }
          >
            試跑一天
          </Go>
        </>
      }
    >
      <Beacon sunlight={s.idx < 3} lit={supply[s.idx] >= req[s.idx]} />
      <rect x="201" y="43" width="444" height="302" rx="17" fill="#f1fcffeb" />
      {['時段', '風', '光', '需求', '供電'].map((k, i) => (
        <T x={264 + i * 83} y={78} key={i}>
          {k}
        </T>
      ))}
      {times.map((v, i) => (
        <Hit x={425} y={131 + i * 55} on={() => set({ idx: i })} label={'巡查' + v} key={v}>
          <rect x="-213" y="-24" width="423" height="48" rx="9" fill={i === s.idx ? sun : 'white'} />
          {[v, wind[i], pv[i], req[i], supply[i]].map((item, j) => (
            <T key={j} x={-161 + j * 83} y={0} c={j === 4 ? (supply[i] < req[i] ? tangerine : teal) : ink}>
              {item}
            </T>
          ))}
        </Hit>
      ))}
      <Tag x={108} y={336} w={158}>
        {supply[s.idx] >= req[s.idx] ? '訊號穩定' : '燈塔熄滅'}
      </Tag>
    </Lab>
  )
}
function Bank() {
  const { s, set, variantNo: n, good, fail, win } = useLab({ capacity: 4, rate: 0, history: [0], i: 0 })
  const steps = [
      [7, 6, 4, 4],
      [10, 7, 7, 5],
      [8, 10, 6, 6],
      [10, 10, 9, 7],
    ][n],
    index = Math.min(s.i, 3)
  const day = s.i < 2,
    stored = s.history[s.i],
    amount = steps[index],
    after = stored + (day ? s.rate * 0.8 : -s.rate),
    total = steps[2] + steps[3],
    excess = after > s.capacity
  const future = Math.min(s.capacity, after + (index === 0 ? 0.8 * steps[1] : 0))
  function step() {
    if (day && future < total)
      return fail(
        s.capacity < total ? '即使充滿也不夠。試著增加電池容量。' : '照這樣充電，即使接下來全存也不夠。',
      )
    if (day && s.rate > amount) return fail('這一班沒有這麼多多餘電力。')
    if (excess) return fail('超出電池容量。調整第一班的容量或重排。')
    if (!day && s.rate !== amount) return fail('夜班要剛好補上缺電量。')
    if (after < 0) return fail('電池不足，回到白天重排儲量。')
    set({ history: [...s.history, after], i: s.i + 1, rate: 0 })
    if (s.i === 3) win('守住了兩段夜班！白天每充入 5 格，夜裡最多拿回 4 格。')
    else good('已存下第 ' + (s.i + 1) + ' 段讀值。')
  }
  return (
    <Lab
      h={401}
      theme="night"
      label="四個時段的電池庫存和充放紀錄，過量請求不會真的送出"
      stats={[
        ['目前存量', round(stored, 1) + ' / ' + s.capacity],
        ['兩段夜班共需', total + ' 格'],
      ]}
      guide="電池起始為空，充入的電只有 80% 留在裡面，放電不再另扣。日間多發、夜間短缺，每一時段一小時。"
      panel={
        <>
          <Readout>
            晨、午多 {steps[0]}、{steps[1]} 格；夕、夜缺 {steps[2]}、{steps[3]} 格。
            {day ? '依目前計畫最多可存 ' + round(future, 1) + ' 格。' : ''}
            {s.i === 4 ? '電量交接完成。' : times[index] + '這一段要' + (day ? '充' : '放') + '多少格？'}
          </Readout>
          <Slide
            name="先選容量"
            min={4}
            max={20}
            value={s.capacity}
            onChange={(capacity) => set({ capacity })}
            disabled={s.i !== 0}
          />
          <Slide
            name={day ? '充電量' : '放電量'}
            max={10}
            value={s.rate}
            disabled={s.i === 4}
            onChange={(rate) => set({ rate })}
          />
          <Row>
            <Btn onClick={() => set({ rate: 0, i: 0, history: [0] })}>重排四班</Btn>
          </Row>
          <Go on={step} disabled={s.i === 4}>
            交班
          </Go>
        </>
      }
    >
      <Beacon sunlight={day} lit={day || s.i === 4 || (stored >= amount && s.rate === amount)} />
      <rect x="210" y="35" width="438" height="328" rx="16" fill="#17344b" />
      <T x={425} y={79} c="white">
        各班結束後的儲量
      </T>
      <Line x={239} y={125} u={623} v={125} dash="5 5" c={sun} />
      {times.map((name, i) => {
        const v = s.history[i + 1],
          p = v ?? (s.i === i ? clamp(after, 0, s.capacity) : 0)
        return (
          <g key={i} transform={cx(281 + i * 97, 296)}>
            <rect width={65} height={171} x="-32" y="-171" fill="#345370" />
            <rect
              width={65}
              height={(171 * p) / s.capacity}
              x="-32"
              y={(-171 * p) / s.capacity}
              fill={v === undefined ? '#f8be63' : lime}
            />
            <T x={0} y={29} c="white" z={19}>
              {name}
            </T>
            <Tag x={0} y={-27} w={61} h={36}>
              {v === undefined ? (s.i === i ? '預' : '—') : round(v, 1)}
            </Tag>
          </g>
        )
      })}
    </Lab>
  )
}
function Repair() {
  const { s, set, variantNo: n, fail, check } = useLab({ v: [false, false, false, false, false], weather: 0 })
  const names = ['延壽風機', '汰換風機', '加蓋光電', '節電', '調度機組']
  const budget = [11, 11, 12, 10][n],
    need = [8, 8, 10, 8][n],
    eco = [6, 7, 7, 8][n]
  const selected = range(5).filter((i) => s.v[i]),
    tally = (list: number[]) => sum(selected.map((i) => list[i]))
  const supply = [
      [4, 6, 6, 2, 4],
      [2, 4, 2, 2, 4],
    ],
    bill = [3, 5, 4, 2, 4],
    impact = [1, 2, 2, 0, 5]
  const e = tally(impact),
    cost = tally(bill)
  function toggle(i: number) {
    const v = changeAt(s.v, i, !s.v[i])
    if (i <= 1 && v[i]) v[1 - i] = false
    set({ v })
  }
  return (
    <Lab
      label="一般日和低發電日，方案會改變可補的電量、報價與環境負擔"
      h={401}
      theme="night"
      stats={[
        ['預算', cost + ' / ' + budget],
        ['環境', e + ' / ' + eco],
        ['低發電日', tally(supply[1]) + ' / ' + need],
      ]}
      guide="風機只能選延壽或汰換其中之一。節電以減少需求的格數列入。兩種天氣需要同一套設備都撐得住。"
      panel={
        <>
          <Readout>
            每日要補 {need} 格，經費 {budget}，環境負擔最多 {eco} 格。
          </Readout>
          <Pick
            name="天候"
            items={['平常', '低發電']}
            value={s.weather}
            onChange={(weather) => set({ weather })}
          />
          <Pick name="議案" items={names} value={selected} onChange={toggle} />
          <Go
            on={() =>
              cost > budget || e > eco
                ? fail(cost > budget ? '超出報價上限。' : '環境負擔太高。')
                : check(
                    supply.every((v) => tally(v) >= need),
                    '兩種天氣都能供應！延壽、汰換和少用一點電，都會影響下一季的選擇。',
                    '把天候切到低發電，看哪一個選項還能幫上忙。',
                  )
            }
          >
            簽下一季合約
          </Go>
        </>
      }
    >
      <Beacon sunlight={!s.weather} lit={tally(supply[s.weather]) >= need} />
      <rect x={195} y={20} width={447} height={357} rx="16" fill="#141f3bf0" />
      {['計畫', '補足', '報價', '環境'].map((k, i) => (
        <T key={i} x={288 + i * 102} y={57} c="white">
          {k}
        </T>
      ))}
      {names.map((k, i) => (
        <Hit key={i} x={419} y={115 + i * 56} on={() => toggle(i)} label={'勾選' + k} active={s.v[i]}>
          <rect x="-206" y="-24" width="412" height="48" fill={s.v[i] ? sun : 'white'} rx="8" />
          {[k, supply[s.weather][i], bill[i], impact[i]].map((v, j) => (
            <T key={j} x={-131 + j * 102} y={0} z={20}>
              {v}
            </T>
          ))}
        </Hit>
      ))}
    </Lab>
  )
}
export default function Island() {
  const { a } = useGame()
  return a === 'a' ? <Hybrid /> : a === 'b' ? <Bank /> : <Repair />
}
