import {
  Lab,
  useLab,
  ink,
  teal,
  blue,
  tangerine,
  sun,
  cx,
  at,
  T,
  Tag,
  Line,
  Bars,
  Ball,
  Readout,
  Pick,
  Go,
} from './lab'
import { Row, Slide, Btn, Hit, useGame } from './core'
import { range, clamp, round, addOrRemove } from '../lib/math'
const schools = ['松林', '港灣', '山城']
function Radar() {
  const { s, set, variantNo: n, check } = useLab({ layer: [0], forecast: 1, school: -1 })
  const [origin, step] = [
      [2, 2],
      [11, -2],
      [1, 4],
      [12, -3],
    ][n],
    next = origin + step * 2
  const sites = [
      [3, 6, 9],
      [4, 7, 10],
      [3, 6, 9],
      [6, 8, 10],
    ][n],
    x = (i: number) => 44 + 52 * (i - 1)
  return (
    <Lab
      label="東西向格網上兩個時間的雷達回波，一個可移動預報框和三個校區"
      bg="#b7dfcb"
      h={398}
      stats={[
        ['預報時刻', '15:20'],
        ['間隔', '10 分鐘'],
        ['預報位置', s.forecast + ' 格'],
      ]}
      guide="打開兩層雷達回波。雨帶中心沿著刻度等速移動。拖動橘框或使用滑桿。這是練習用的模擬天氣圖。"
      onDrag={(u) => set({ forecast: clamp(round((u - 44) / 52) + 1, 1, 12) })}
      panel={
        <>
          <Pick
            name="同一張底圖的雷達圖層"
            items={['15:00 藍', '15:10 紫']}
            value={s.layer}
            onChange={(k) => set({ layer: addOrRemove(s.layer, k) })}
          />
          <Slide
            name="預測框"
            min={1}
            max={12}
            value={s.forecast}
            onChange={(forecast) => set({ forecast })}
          />
          <Pick
            name="雨帶中心將通過"
            items={schools}
            value={s.school}
            onChange={(school) => set({ school })}
          />
          <Go
            on={() =>
              check(
                s.layer.length === 2 && s.forecast === next && sites[s.school] === next,
                '預報對上了！真的雨區形狀和速度還會改變，需要不斷更新。',
                s.layer.length < 2
                  ? '兩個時間一起看才能找出移動距離。'
                  : s.forecast !== next
                    ? '看藍色到紫色的中心線往哪邊移了幾格。'
                    : '看橘框正下方是哪間學校。',
              )
            }
          >
            接上下一張
          </Go>
        </>
      }
    >
      <path
        d="M0 280Q130 250 145 190L203 147L245 137L294 177L346 169L387 190L419 225Q532 304 660 251V400H0Z"
        fill="#8cb3a5"
      />
      <path d="M277 400L333 260L250 208L271 121L318 0" fill="none" stroke="#6ca9d1" strokeWidth="23" />
      {range(12).map((i) => (
        <g key={i}>
          <T x={x(i + 1)} y={28}>
            {i + 1}
          </T>
          <Line x={x(i + 1)} u={x(i + 1)} y={55} v={328} c="#33566b4a" d={2} />
        </g>
      ))}
      {s.layer.map((i) => (
        <g transform={cx(x(origin + step * i), 174)} key={i}>
          {range(5).map((j) => (
            <ellipse
              key={j}
              ry={44}
              rx={29 + (j % 2) * 10}
              cy={j * 42 - 84}
              cx={j % 2 ? 5 : -4}
              fill={i ? '#6f46b2a6' : '#2f84b2a6'}
            />
          ))}
          <Line x={0} u={0} y={-119} v={121} c="white" dash="7 4" d={5} />
        </g>
      ))}
      <rect
        x={x(s.forecast) - 29}
        y="47"
        width="58"
        height="260"
        rx="10"
        stroke="#c34211"
        fill="#ffc7514a"
        strokeWidth="6"
      />
      {sites.map((v, i) => (
        <g transform={cx(x(v), 324)} key={i}>
          <path d="M-15 8V-9L0 -21L15 -9V8Z" fill="white" stroke={ink} strokeWidth="3" />
          <Tag x={0} y={41} w={88} c={i === s.school ? sun : 'white'}>
            {schools[i]}
          </Tag>
        </g>
      ))}
    </Lab>
  )
}
function Wind() {
  const { s, set, variantNo: n, good, win, fail } = useLab({ angle: 0, stage: 0 })
  const high = (n + s.stage) % 2 === 0,
    bearing = (n + s.stage) * 90,
    theta = (bearing + (high ? 60 : 240)) % 360
  const [x, y] = at(bearing, 101, 330, 198),
    [u, v] = at(s.angle - 90, 78, x, y)
  const sectors = [
    '北',
    '東北偏北',
    '東北偏東',
    '東',
    '東南偏東',
    '東南偏南',
    '南',
    '西南偏南',
    '西南偏西',
    '西',
    '西北偏西',
    '西北偏北',
  ]
  function blow() {
    if ((s.angle + 270) % 360 !== theta)
      return fail(high ? '順時針繞著高壓，地面風還略向外吹。' : '逆時針繞著低壓，地面風還略向內吹。')
    if (s.stage) return win('兩束風都到站了！地面摩擦使風向稍微穿過等壓線。')
    good('水氣繞過第一站，到下一張天氣圖了。')
    set({ stage: 1, angle: 0 })
  }
  return (
    <Lab
      label="北半球地面天氣圖，三條同心等壓線和可旋轉的風向箭頭"
      h={394}
      bg="#bedee5"
      stats={[
        ['中心', high ? '高氣壓' : '低氣壓'],
        ['風往', sectors[s.angle / 30]],
        ['圖號', s.stage + 1 + ' / 2'],
      ]}
      guide="畫面上北下南。這裡用風往哪裡吹的箭頭，從北順時針量角。模型中地面風與等壓線夾角固定為 30°。"
      panel={
        <>
          <Readout>讓橘色風箭沿{high ? '高' : '低'}壓周圍的流向，稍微跨過等壓線。</Readout>
          <Slide
            name="吹往角度"
            max={330}
            step={30}
            unit="°"
            value={s.angle}
            onChange={(angle) => set({ angle })}
          />
          <Row>
            <Btn onClick={() => set({ angle: (s.angle + 330) % 360 })}>逆轉 30°</Btn>
            <Btn onClick={() => set({ angle: (s.angle + 30) % 360 })}>順轉 30°</Btn>
          </Row>
          <Go on={blow}>送出水氣</Go>
        </>
      }
    >
      {[153, 101, 49].map((r, i) => (
        <circle
          key={i}
          cx={330}
          cy={198}
          r={r}
          fill={high ? '#f5faf845' : '#6d9cc728'}
          stroke="#326791"
          strokeWidth="3"
          strokeDasharray="12 4"
        />
      ))}
      <Ball x={330} y={198} c={high ? blue : tangerine} r={41} name={high ? 'H' : 'L'} z={34} />
      <circle cx={x} cy={y} r="80" fill="#ffffff4a" stroke="white" strokeWidth="2" />
      {range(12).map((i) => {
        const [a, b] = at(i * 30 - 90, 78, x, y)
        return (
          <Hit x={a} y={b} label={'指向' + sectors[i]} on={() => set({ angle: i * 30 })} key={i}>
            <circle r={16} fill="#ffffffa3" />
            <circle r={5} fill={teal} />
          </Hit>
        )
      })}
      <g pointerEvents="none">
        <Line x={x} y={y} u={u} v={v} d={9} c="#b93610" arrow />
        <circle cx={x} cy={y} r={12} fill={ink} />
      </g>
      <Line x={74} y={116} u={74} v={66} arrow d={5} />
      <T x={74} y={38}>
        北
      </T>
      <T x={96} y={188} z={20}>
        由外往內
      </T>
      {range(3).map((i) => (
        <Tag key={i} x={96} y={234 + 53 * i} w={135} z={20}>
          {1012 + (high ? 1 : -1) * 4 * i} hPa
        </Tag>
      ))}
    </Lab>
  )
}
// CWA 颱風百問 (114年6月) table 7, 1911–2024. The map is a fictional case.
const counts = [0, 0, 0, 1, 9, 25, 98, 108, 91, 33, 12, 1]
const sites = ['林口坡', '溪谷里', '高山村', '濱海鎮']
function Archive() {
  const {
    s,
    set,
    variantNo: n,
    fail,
    good,
    check,
  } = useLab({ step: 0, months: [] as number[], seen: [0], wind: -1, rain: -1 })
  const wind = [3, 0, 1, 2][n],
    rain = [0, 2, 2, 0][n],
    values = [106, 185, 145, 92].map((v, i) => (rain === i ? 308 : v))
  const positions = [
    [214, 114],
    [180, 265],
    [456, 106],
    [478, 271],
  ]
  function show() {
    if (s.months.length !== 3 || ![6, 7, 8].every((i) => s.months.includes(i)))
      return fail('找三根最高的柱子。歷史次數還無法告訴你某一次颱風的路徑。')
    set({ step: 1 })
    good('月份定位完成。換成一次模擬個案，疊上雨量和地形。')
  }
  return (
    <Lab
      label="臺灣各月侵襲颱風數量，第二幕另以模擬個案追蹤地形與雨量"
      h={389}
      theme="sky"
      stats={
        s.step
          ? [
              ['模擬事件', '單次'],
              ['圖層', s.seen.length + ' / 3'],
            ]
          : [
              ['統計年期', '1911–2024'],
              ['侵臺', '378 個'],
            ]
      }
      guide={
        s.step
          ? '模型只以最靠近中心路徑的地方標記強風關注區。再找山坡中累積降雨最多的一站。並非真實預警。'
          : '根據中央氣象署《颱風百問》表 7，按月份計算侵襲臺灣的颱風個數。'
      }
      panel={
        !s.step ? (
          <>
            <Readout>在長條圖點選歷史個數最多的三個月份。</Readout>
            <Pick
              name="月份"
              items={counts.map((_, i) => i + 1 + ' 月')}
              value={s.months}
              onChange={(i) => set({ months: addOrRemove(s.months, i) })}
            />
            <Go on={show}>調出個案</Go>
          </>
        ) : (
          <>
            <Pick
              name="圖層"
              items={['路徑', '地形', '雨量']}
              value={s.seen}
              onChange={(i) => set({ seen: addOrRemove(s.seen, i) })}
            />
            <Pick
              name="強風關注區"
              items={sites.map((v) => '風 · ' + v)}
              value={s.wind}
              onChange={(wind) => set({ wind })}
            />
            <Pick
              name="山坡降雨最多"
              items={sites.map((v) => '雨 · ' + v)}
              value={s.rain}
              onChange={(rain) => set({ rain })}
            />
            <Go
              on={() =>
                check(
                  s.seen.length === 3 && s.rain === rain && s.wind === wind,
                  '路徑附近的風和山坡的雨落在不同地方。季節分布也無法決定一場風雨的落點。',
                  s.seen.length < 3
                    ? '打開三個圖層一起看。'
                    : s.wind !== wind
                      ? '找路徑實際穿過的那一站。'
                      : '檢查山坡站的雨量紀錄。',
                )
              }
            >
              完成個案
            </Go>
          </>
        )
      }
    >
      {!s.step ? (
        <>
          <Tag x={330} y={44} w={305}>
            各月侵臺颱風個數
          </Tag>
          <Bars
            y={312}
            x={21}
            w={618}
            max={110}
            h={210}
            values={counts}
            paints={counts.map((_, i) => (s.months.includes(i) ? tangerine : blue))}
            labels={range(12).map((i) => String(i + 1))}
          />
          {counts.map((_, i) => (
            <Hit
              x={47 + i * 51.5}
              y={229}
              key={i}
              label={'選第' + (i + 1) + '月'}
              active={s.months.includes(i)}
              on={() => set({ months: addOrRemove(s.months, i) })}
            >
              <rect x="-24" y="-137" width="48" height="273" fill="transparent" />
            </Hit>
          ))}
        </>
      ) : (
        <>
          <rect width="660" height="389" fill="#9fd6ea" />
          <path d="M30 245L126 61L404 21L587 105L498 376L161 343Z" fill="#a2cf90" />
          {s.seen.includes(1) &&
            [0, 2].map((i) => (
              <path
                key={i}
                transform={cx(positions[i][0], positions[i][1])}
                d="M-81 17L-42 -66L-3 -18L23 -52L89 15Z"
                fill="#81734a"
                stroke="#665733"
                strokeWidth="5"
              />
            ))}
          {s.seen.includes(0) && (
            <g transform={cx(positions[wind][0], positions[wind][1])}>
              <Line x={wind >= 2 ? 176 : -176} y={127} u={0} v={0} c="#be3e62" arrow d={7} />
              <Line x={0} y={0} u={wind >= 2 ? -115 : 115} v={-165} c="#be3e62" arrow d={7} dash="7 6" />
            </g>
          )}
          {sites.map((k, i) => (
            <g key={i} transform={cx(positions[i][0], positions[i][1])}>
              <circle r="10" fill={i === s.wind ? '#9a3557' : ink} stroke="white" strokeWidth="3" />
              <Tag x={0} y={36} w={187} c={i === s.rain ? sun : 'white'}>
                {k}
                {s.seen.includes(1) && i % 2 === 0 ? ' · 坡' : ''}
              </Tag>
              {s.seen.includes(2) && (
                <Tag x={0} y={84} c={blue} text="white">
                  {values[i]} mm
                </Tag>
              )}
            </g>
          ))}
        </>
      )}
    </Lab>
  )
}
export default function Weather() {
  const { a } = useGame()
  return a === 'a' ? <Radar /> : a === 'b' ? <Wind /> : <Archive />
}
