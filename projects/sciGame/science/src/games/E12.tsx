import { Lab, useLab, ink, sun, lime, cx, rad, at, T, Tag, Line, Sky, Ball, Readout, Pick, Go } from './lab'
import { Slide, Hit, useGame } from './core'
import { range, clamp, round } from '../lib/math'
const world = ['水星', '金星', '地球', '火星']
const tints = ['#8b8583', '#cb873b', '#3c8cae', '#b75337']
const au = [0.39, 0.72, 1, 1.52]
const temps = [167, 464, 15, -65]
function Galaxy({ k }: { k: number }) {
  return (
    <g transform={'scale(1 .74) rotate(' + (k * 41 - 20) + ')'}>
      {range(3).map((i) => (
        <g key={i} transform={cx(0, 0, i * 120)}>
          {range(58).map((j) => {
            const [x, y] = at(j * 3.6, 12 + j * 1.34)
            return (
              <circle
                key={j}
                cx={x}
                cy={y}
                r={8.5 - j * 0.1}
                fill={k === 1 ? '#ffbd9d' : '#a6deff'}
                opacity={0.26 + ((j * 7) % 13) * 0.043}
              />
            )
          })}
        </g>
      ))}
      <circle r={24} fill="#f3dbb35e" />
      <circle r={14} fill="#ffefb6" />
    </g>
  )
}
function Journey() {
  const { s, set, variantNo: n, good, fail, win } = useLab({ step: 0, choice: -1 })
  const steps = [
    ['仙女座星系', '銀河系', '三角座星系'],
    ['太陽', '天狼星', '織女星'],
    ['水星', '金星', '地球', '火星'],
  ]
  const objs = steps[s.step],
    goal = [1, 0, 2][s.step]
  function zoom() {
    if (s.choice !== goal)
      return fail(
        [
          '這是另一個星系，地址上寫著「銀河」。',
          '找出照亮地球的那顆恆星。',
          '從太陽開始數，找有一顆天然衛星的第三顆。',
        ][s.step],
      )
    if (s.step === 2) return win('回家了！銀河系裡有太陽，太陽系裡的地球繞著它公轉。')
    good(objs[goal] + '鎖定，視野又縮小了一層。')
    set({ step: s.step + 1, choice: -1 })
  }
  const slots = range(objs.length).map((i) => (s.step === 2 ? i : (i + n) % 3))
  return (
    <Lab
      label="選取星系、放大恆星，追蹤內太陽系的軌道路徑"
      h={356}
      theme="night"
      stats={[
        ['鏡頭', s.step + 1 + ' / 3'],
        ['類型', ['星系', '恆星', '行星'][s.step]],
      ]}
      guide="由大到小放大太空郵件上的地址。圖示方便比較類型，尺寸與相對位置經過簡化。"
      panel={
        <>
          <Readout>
            {
              [
                '郵件要寄往太陽系所在的星系。',
                '接著找出我們日常看到的恆星。',
                '最後找到有一顆月球的藍色行星。',
              ][s.step]
            }
          </Readout>
          <Pick
            name="導航"
            items={slots.map((i) => objs[i])}
            value={slots.indexOf(s.choice)}
            onChange={(i) => set({ choice: slots[i] })}
          />
          <Go on={zoom} disabled={s.choice < 0}>
            {s.step === 2 ? '投遞郵件' : '放大鏡頭'}
          </Go>
        </>
      }
    >
      <Sky night base={562} h={356} />
      <Tag x={330} y={39} w={386}>
        {['本星系群', '銀河系內的恆星', '太陽系 · 內側行星'][s.step]}
      </Tag>
      {s.step === 2 && (
        <>
          <Ball x={-16} y={174} r={98} c="#fcac3d" />
          {slots.map((i) => (
            <circle
              key={i}
              cx={-16}
              cy={174}
              r={175 + 140 * i}
              fill="none"
              stroke="#b3b4df"
              strokeWidth="2"
              strokeDasharray="6 6"
            />
          ))}
        </>
      )}
      {slots.map((k, i) => {
        const pos = s.step === 2 ? 159 + 140 * i : 114 + 216 * i
        return (
          <Hit
            key={i}
            x={pos}
            y={174}
            label={'定位' + objs[k]}
            active={s.choice === k}
            on={() => set({ choice: k })}
          >
            <rect
              x={s.step === 2 ? -61 : -98}
              y={-94}
              width={s.step === 2 ? 122 : 196}
              height={220}
              rx="20"
              stroke={s.choice === k ? sun : '#ffffff40'}
              fill={s.choice === k ? '#fdca572b' : '#ffffff08'}
              strokeWidth="4"
            />
            {s.step === 0 ? (
              <Galaxy k={k} />
            ) : s.step === 1 ? (
              <>
                <circle r={65} fill="#fff2d029" />
                <Ball x={0} y={0} c={['#ffbc45', '#8fcfff', '#d0eaff'][k]} r={44 + k * 4} />
              </>
            ) : (
              <>
                <Ball x={0} y={0} r={[16, 38, 40, 24][k]} c={tints[k]} />
                {k === 2 && <circle cx={40} cy={-43} r={10} fill="#eadbb0" />}
              </>
            )}
            <T x={0} y={95} c="white" z={s.step === 2 ? 24 : 21}>
              {objs[k]}
            </T>
          </Hit>
        )
      })}
    </Lab>
  )
}
function Logbook() {
  const {
    s,
    set,
    variantNo: n,
    good,
    fail,
    win,
  } = useLab({ scan: 0, filter: 1, steps: 0, record: [] as number[] })
  const features = ['極稀薄的外氣層', '濃密二氧化碳', '主要是氮和氧', '稀薄二氧化碳']
  const target = ([1, 3, 0, 2][s.steps] + n) % 4
  function send() {
    if (s.record.includes(target)) return
    if (s.scan !== target) return fail('這條軌道讀到的平均溫度與紀錄不同。')
    if (s.filter !== s.scan) return fail('行星找到了！再核對大氣特性。')
    set({ steps: Math.min(3, s.steps + 1), record: [...s.record, s.scan] })
    if (s.steps === 3) return win('巡航完成！金星比水星遠，卻有更高的平均表面溫度。濃密的大氣留住了熱。')
    good(world[s.scan] + '資料收到，下一筆觀測來了。')
  }
  return (
    <Lab
      label="沿離日距離移動探測器，掃描岩質行星大氣與平均溫度"
      theme="night"
      h={356}
      stats={[
        ['平均離日', au[s.scan] + ' AU'],
        ['表面均溫', temps[s.scan] + ' °C'],
        ['已寄送', s.record.length + ' / 4'],
      ]}
      guide="移動到不同軌道，看哪一站符合溫度紀錄。1 AU 約為地球到太陽的平均距離。數字依 NASA 資料取概數。"
      panel={
        <>
          <Readout>觀測紀錄　平均 {temps[target]} °C</Readout>
          <Slide min={1} max={4} name="軌道" value={s.scan + 1} onChange={(i) => set({ scan: i - 1 })} />
          <Pick name="探測濾鏡" items={features} value={s.filter} onChange={(filter) => set({ filter })} />
          <Go on={send} disabled={s.record.length >= 4}>
            傳送紀錄
          </Go>
        </>
      }
    >
      <Sky night base={510} h={356} />
      <circle cx={-60} cy={165} r={100} fill="#ffb755" />
      {world.map((w, i) => {
        const x = 39 + au[i] * 362,
          r = [19, 42, 44, 24][i]
        return (
          <Hit key={i} x={x} y={158} label={'飛到' + w} active={i === s.scan} on={() => set({ scan: i })}>
            <Line x={0} y={-75} u={0} v={96} d={2} dash="6 5" c="#e3ebfd70" />
            <circle r={r + [0, 18, 9, 4][i]} fill="#cfefff42" />
            <Ball x={0} y={0} r={r} c={tints[i]} ring={s.scan === i} />
            <T x={0} y={92} z={22} c={s.record.includes(i) ? '#6be8ba' : 'white'}>
              {w}
              {s.record.includes(i) ? ' ✓' : ''}
            </T>
            {i === s.scan && (
              <g transform={cx(0, -106)}>
                <path d="M-18 -9L0 -21L18 -9V12H-18Z" fill="#fed268" stroke={ink} strokeWidth="3" />
                <path d="M-44 -7H-18V10H-44ZM18 -7H44V10H18Z" fill="#52a2cc" stroke="white" strokeWidth="2" />
                <path d="M0 37L-10 20H10Z" fill="#ffdf82" />
              </g>
            )}
          </Hit>
        )
      })}
      <Tag x={330} y={312} w={386}>
        掃描 · {features[s.scan]}
      </Tag>
    </Lab>
  )
}
// Ideal horizon, ignoring atmospheric refraction. At a solstice the solar
// declination is ±obliquity. The sliders stay below polar latitudes.
function light(lat: number, dec: number) {
  return {
    hours: round((24 * Math.acos(clamp(-Math.tan(rad(lat)) * Math.tan(rad(dec)), -1, 1))) / Math.PI, 1),
    noon: round(90 - Math.abs(lat - dec), 1),
  }
}
function Seasons() {
  const { s, set, variantNo: n, check } = useLab({ tilt: 0, season: 1, lat: 15 })
  const targetLat = [30, 45, 25, 35][n],
    d = 23.5 * (n % 2 ? -1 : 1),
    dec = s.tilt * (1 - s.season)
  const readings = [light(s.lat, dec), light(-s.lat, dec)],
    obs = [light(targetLat, d), light(-targetLat, d)]
  return (
    <Lab
      label="南北半球對稱兩站，日長棒和正午太陽高度隨地軸和節氣變化"
      h={372}
      theme="night"
      stats={[
        ['北站日長', readings[0].hours + ' 時'],
        ['南站日長', readings[1].hours + ' 時'],
      ]}
      guide="兩站離赤道同樣遠，圖左是沿日照方向的側視投影。二分時地軸的傾斜朝向畫面內外。忽略折射與地形。"
      panel={
        <>
          <Readout>
            {obs.map((o, i) => (
              <div key={i}>
                {i ? '南' : '北'}站　{o.hours} 時 · 正午 {o.noon}°
              </div>
            ))}
          </Readout>
          <Pick
            name="節氣"
            items={['六月至', '二分', '十二月至']}
            value={s.season}
            onChange={(season) => set({ season })}
          />
          <Slide
            name="地軸傾角"
            max={30}
            step={0.5}
            unit="°"
            value={s.tilt}
            onChange={(tilt) => set({ tilt })}
          />
          <Slide
            name="兩站緯度"
            min={5}
            max={50}
            step={5}
            unit="°"
            value={s.lat}
            onChange={(lat) => set({ lat })}
          />
          <Go
            on={() =>
              check(
                readings.every((v, i) => obs[i].noon === v.noon && obs[i].hours === v.hours),
                '兩地訊號對上了，朝向太陽的一側日照較長，正午太陽也較高。',
                Math.sign(dec) !== Math.sign(d)
                  ? '先讓較長的那一天出現在正確的半球。'
                  : s.tilt !== 23.5
                    ? '兩站的高度差不對，再調整傾角。'
                    : '調整兩站和赤道的距離。',
              )
            }
          >
            接收兩站訊號
          </Go>
        </>
      }
    >
      <Sky night h={372} base={530} />
      <circle cx={172} cy={184} r={111} fill="#5296be" />
      <path d="M172 73A111 111 0 0 0 172 295Z" fill="#223456" />
      {[-1, 0, 1].map((i) => (
        <Line key={i} x={371} y={184 + i * 36} u={297} v={184 + i * 36} c={sun} d={5} arrow />
      ))}
      <T x={338} y={100} c="white">
        陽光
      </T>
      <g transform={cx(172, 184, dec)}>
        <Line x={0} y={-135} u={0} v={135} c="white" d={4} />
        <Line x={-111} y={0} u={111} v={0} c="white" dash="6 6" d={3} />
        <T x={0} y={-155} c="white">
          北
        </T>
        <T x={0} y={155} c="white">
          南
        </T>
        {readings.map((_, i) => {
          const [x, y] = at((i * 2 - 1) * s.lat, 111)
          return (
            <g key={i}>
              <Line x={-x} y={y} u={x} v={y} c={i ? sun : lime} d={3} />
              <circle cx={x} cy={y} r={9} fill={i ? sun : lime} stroke={ink} strokeWidth="2" />
            </g>
          )
        })}
      </g>
      {readings.map((v, i) => (
        <g key={i} transform={cx(397, 22 + i * 169)}>
          <rect width="245" height="154" rx="18" fill="#172944" />
          <T x={122} y={34} c={i ? sun : lime}>
            {i ? '南' : '北'}緯 {s.lat}°
          </T>
          <rect x="15" y="61" width="215" height="18" fill="#415171" rx="7" />
          <rect x="15" y="61" width={(215 * v.hours) / 24} height="18" rx="7" fill={i ? sun : lime} />
          <T x={122} y={110} c="white">
            正午 {v.noon}°
          </T>
        </g>
      ))}
    </Lab>
  )
}
export default function Planet() {
  const { a } = useGame()
  return a === 'a' ? <Journey /> : a === 'b' ? <Logbook /> : <Seasons />
}
