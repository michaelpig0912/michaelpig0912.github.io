import {
  Lab,
  useLab,
  ink,
  teal,
  blue,
  tangerine,
  cx,
  changeAt,
  T,
  Tag,
  Line,
  Sky,
  Readout,
  Pick,
  Go,
} from './lab'
import { Slide, Btn, Hit, useGame } from './core'
import { range, sum, round, addOrRemove } from '../lib/math'
function Bird({ x, y, k = 1 }: { x: number; y: number; k?: number }) {
  return (
    <g transform={cx(x, y, 0, k)} stroke={ink} strokeLinejoin="round" strokeWidth="3">
      <path d="M-28 0L-55 -13L-44 9L-16 17" fill="#234c64" />
      <ellipse cx="-3" cy="5" rx="35" ry="23" fill="#f6cc7f" />
      <path d="M-9 4Q-34 8 -44 -24Q-4 -37 12 2Z" fill="#387b98" />
      <path d="M-13 3Q-28 -5 -31 -16" fill="none" stroke="#90dadd" />
      <circle cx="20" cy="-11" r="19" fill="#286078" />
      <path d="M36 -17L59 -8L37 -5Z" fill="#eb8e2e" />
      <path d="M4 -1Q20 -8 36 -6L32 6L10 10Z" fill="#fff8df" stroke="none" />
      <circle cx="24" cy="-16" r="4" fill="#fffbef" />
    </g>
  )
}
function Snow() {
  const { s, set, variantNo: n, check } = useLab({ sun: 10, reflect: 40 })
  const light = 40 + 10 * n,
    rate = [80, 60, 70, 50][n],
    cap = 2
  const absorbed = s.sun * (1 - s.reflect / 100),
    snow = round((absorbed - light * (1 - rate / 100)) / cap, 1),
    rock = round(-2 + (s.sun * 0.8) / 4, 1),
    target = round(-2 + (light * 0.8) / 4, 1)
  return (
    <Lab
      label="積雪與岩地同時接收日照，兩側反射與吸收箭頭有不同長度"
      h={401}
      theme="sky"
      stats={[
        ['雪面', snow > 0 ? '開始融化' : snow + ' °C'],
        ['岩面', rock + ' °C'],
      ]}
      guide="同樣時間內，岩面反射 20%，升高 1 °C 需要 4 格能量。雪面升高 1 °C 需 2 格。升到 0 °C 後的能量先拿來融雪。"
      panel={
        <>
          <Readout>
            岩地從 −2 °C 升到 {target} °C。雪面從 −{round((light * (1 - rate / 100)) / 2, 1)} °C 剛好升到 0
            °C，還不能多出融雪的能量。
          </Readout>
          <Slide
            name="同時照到兩地"
            min={10}
            max={90}
            step={5}
            unit=" 格"
            value={s.sun}
            onChange={(sun) => set({ sun })}
          />
          <Slide
            name="雪面反射率"
            min={30}
            max={90}
            step={5}
            unit="%"
            value={s.reflect}
            onChange={(reflect) => set({ reflect })}
          />
          <Go
            on={() =>
              check(
                snow === 0 && rock === target,
                '第一滴融水即將落下。同樣的日照，吸收的熱量和升溫幅度可以不同。',
                rock !== target
                  ? '先用日照對準岩面溫度。'
                  : snow > 0
                    ? '雪已經開始融了，讓更多光反射回去。'
                    : '雪面還太冷，降低反射率。',
              )
            }
          >
            記下融雪日
          </Go>
        </>
      }
    >
      <Sky base={325} h={401} snow />
      {[s.reflect, 20].map((p, i) => (
        <g key={i} transform={cx(i * 330, 0)}>
          <rect y={259} width="330" height="142" fill={i ? '#70614e' : '#e7f6ff'} />
          <Line x={41} y={239 - s.sun * 2.4} u={119} v={252} c="#e9a333" d={10} arrow />
          <Line x={155} y={251} u={219} v={249 - (2.7 * p * s.sun) / 100} c="white" d={7} arrow />
          <Line x={119} y={255} u={119} v={269 + s.sun * (1 - p / 100)} c={tangerine} d={10} arrow />
          <Tag x={189} y={56} w={196}>
            反射 {round((p * s.sun) / 100, 1)} 格
          </Tag>
          <Tag x={169} y={368} w={276}>
            {i ? '岩' : '雪'} 吸收 {round(s.sun * (1 - p / 100), 1)} 格
          </Tag>
        </g>
      ))}
      <Bird x={326} y={139} k={1.15} />
    </Lab>
  )
}
const days = range(16)
function Calendar() {
  const {
    s,
    set,
    variantNo: n,
    good,
    fail,
    check,
  } = useLab({ i: 0, layer: [2], seen: [false, false, false], mark: -1, count: 0, picked: [] as number[] })
  const periods = ['早期', '中期', '近期'],
    rows = ['開花', '昆蟲', '候鳥']
  const offsets = [
    [0, 2, 5],
    [3, 6, 2],
    [6, 1, 4],
    [1, 5, 3],
  ][n]
  const data = offsets.map((d, k) => [Math.max(3, 8 - d + (k % 2)), 10 - d, 10])
  const meets = data.map(([, insect, bird]) => Math.max(0, 6 - Math.abs(insect - bird)))
  const worst = meets.indexOf(Math.min(...meets))
  const time = data[s.i],
    overlap = (i: number) => time.slice(1).every((z) => i >= z - 3 && i < z + 3)
  function record() {
    if (s.layer.length !== 3) return fail('疊合花、蟲、鳥三層，對照花期之後的昆蟲和候鳥。')
    if (days.some((i) => overlap(i) !== s.picked.includes(i)))
      return fail('請在圖上點選昆蟲和鳥同時出現的所有日期。若完全沒有重疊，就不要選。')
    set({ seen: changeAt(s.seen, s.i, true) })
    good('記下這一段。花朵最先出現，接著昆蟲和停留的鳥兒有 ' + meets[s.i] + ' 天重疊。')
  }
  return (
    <Lab
      label="十六日物候日曆，開花、昆蟲高峰和候鳥停留以三種色條疊合"
      h={419}
      bg="#f5efd7"
      stats={[
        ['已對照', s.seen.filter(Boolean).length + ' / 3'],
        ['停留', '6 天'],
      ]}
      guide="每格是一天。點選三色日曆的任一列，標出候鳥和昆蟲同時出現的日期。比較三段時期，找重疊天數最少的一段。"
      panel={
        <>
          <Pick name="調閱" items={periods} value={s.i} onChange={(i) => set({ i, picked: [] })} />
          <Pick
            name="疊合日曆"
            items={rows}
            value={s.layer}
            onChange={(i) => set({ layer: addOrRemove(s.layer, i) })}
          />
          <Btn onClick={record}>記錄這段</Btn>
          <Pick
            name="重疊最少"
            items={periods.map((v) => '選' + v)}
            value={s.mark}
            onChange={(mark) => set({ mark })}
          />
          <Slide name="重疊天數" max={6} value={s.count} onChange={(count) => set({ count })} />
          <Go
            on={() =>
              !s.seen.every(Boolean)
                ? fail('還有其他時期尚未記錄。')
                : check(
                    s.mark === worst && s.count === meets[worst],
                    '找到了！花、蟲、鳥的高峰沒有一起移動，鳥兒抵達時可能已經錯過食物。',
                    '重疊必須是同一天有昆蟲，也有候鳥。',
                  )
            }
          >
            送出日曆
          </Go>
        </>
      }
    >
      <Tag x={201} y={43} w={304}>
        {periods[s.i]} · 同一地點
      </Tag>
      <Bird x={532} y={44} />
      {days.map((i) => (
        <g key={i} transform={cx(122 + 32 * i, 110)}>
          <T x={0} y={0} z={18}>
            {i + 1}
          </T>
          <rect x="-14" y={23} width="28" height="167" fill={s.picked.includes(i) ? '#98d6ac' : '#fcfaf2'} />
        </g>
      ))}
      {rows.map((v, j) => (
        <g key={j} transform={cx(0, 160 + 54 * j)}>
          <T x={57} y={0}>
            {v}
          </T>
          {s.layer.includes(j) &&
            range(6).map((i) => (
              <rect
                key={i}
                x={108 + (time[j] - 3 + i) * 32}
                y="-15"
                width="28"
                height="30"
                rx="5"
                fill={[tangerine, teal, blue][j]}
              />
            ))}
        </g>
      ))}
      {days.map((i) => (
        <Hit
          key={i}
          x={122 + 32 * i}
          y={216}
          label={'框選第 ' + (i + 1) + ' 天'}
          active={s.picked.includes(i)}
          on={() => set({ picked: addOrRemove(s.picked, i) })}
        >
          <rect
            x="-15"
            width="30"
            y="-118"
            height="216"
            fill="transparent"
            stroke={s.picked.includes(i) ? ink : 'none'}
            strokeWidth="3"
            rx="6"
          />
        </Hit>
      ))}
      {periods.map((v, i) => (
        <Tag x={119 + i * 210} y={359} w={190} key={i}>
          {v}　{s.seen[i] ? meets[i] + ' 天' : '未記錄'}
        </Tag>
      ))}
    </Lab>
  )
}
function Meadow() {
  const { s, set, variantNo: n, fail, check } = useLab({ reserve: [] as number[], log: false })
  const habitat = ['早花草甸', '中花林地', '晚花坡地', '河岸草叢']
  const cost = sum(s.reserve.map((i) => [2, 3, 2, 4][i])) + (s.log ? 1 : 0),
    start = 2 + n,
    visits = range(9).map((i) => i + start)
  const windows = [
    [0, 4],
    [5, 9],
    [10, 15],
    [3, 8],
  ]
  const food = (day: number) => s.reserve.some((k) => day >= windows[k][0] && day <= windows[k][1])
  const missed = visits.filter((d) => !food(d)).length,
    budget = [6, 8, 7, 6][n],
    max = [1, 0, 1, 0][n]
  return (
    <Lab
      label="沿候鳥停留九天的日曆，配置支撐不同昆蟲季節的棲地"
      h={401}
      bg="#d3ece3"
      stats={[
        ['花費', cost + ' / ' + budget],
        ['短缺', missed + ' 天'],
        ['監測', s.log ? '記錄中' : '未設置'],
      ]}
      guide="綠色是昆蟲供應日。候鳥停留的九格中，橘色是空腹日。監測器記錄狀況，無法直接增加食物。"
      panel={
        <>
          <Readout>
            建設與監測共 {budget} 點。候鳥第 {start + 1}～{start + 9} 天停留，食物短缺最多 {max}{' '}
            天，並要有監測紀錄。
          </Readout>
          <Pick
            name="棲地與成本"
            items={habitat.map((v, i) => v + ' ' + [2, 3, 2, 4][i])}
            value={s.reserve}
            onChange={(i) => set({ reserve: addOrRemove(s.reserve, i) })}
          />
          <Btn active={s.log} onClick={() => set({ log: !s.log })}>
            設監測器 1
          </Btn>
          <Go
            on={() =>
              cost > budget
                ? fail('經費超過了，找能補上最長空檔的棲地。')
                : check(
                    missed <= max && s.log,
                    '鳥兒有更多日子找得到食物，記錄也能供下一季比較。',
                    !s.log ? '哪個裝置能留下觀察紀錄？' : '還有太多橘格，改種另一種花期的草木。',
                  )
            }
          >
            守護候鳥
          </Go>
        </>
      }
    >
      <Bird x={82} y={51} />
      {days.map((i) => (
        <T x={168 + i * 30} y={52} key={i} z={19}>
          {i + 1}
        </T>
      ))}
      {[...habitat, '鳥兒停留'].map((v, j) => (
        <g transform={cx(0, 115 + j * 56)} key={v}>
          <T x={81} y={0} z={20}>
            {v}
          </T>
          {days.map((i) => {
            const hit = j === 4 ? visits.includes(i) : i >= windows[j][0] && i <= windows[j][1]
            return (
              <rect
                key={i}
                x={155 + i * 30}
                y="-19"
                width="26"
                height="38"
                rx="4"
                fill={
                  !hit
                    ? '#faffff8f'
                    : j === 4
                      ? food(i)
                        ? teal
                        : tangerine
                      : s.reserve.includes(j)
                        ? teal
                        : '#90a9a2'
                }
              />
            )
          })}
        </g>
      ))}
    </Lab>
  )
}
export default function Migrants() {
  const { a } = useGame()
  return a === 'a' ? <Snow /> : a === 'b' ? <Calendar /> : <Meadow />
}
