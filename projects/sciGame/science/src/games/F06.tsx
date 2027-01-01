import {
  Lab,
  useLab,
  ink,
  teal,
  blue,
  tangerine,
  lilac,
  sun,
  cx,
  T,
  Tag,
  Line,
  Sky,
  Readout,
  Pick,
  Go,
} from './lab'
import { Row, Slide, Btn, useTick, useGame } from './core'
import { range, clamp, round } from '../lib/math'
function Balloon({ x, y }: { x: number; y: number }) {
  return (
    <g transform={cx(x, y, 0, 0.88)}>
      <ellipse cy="-26" rx="30" ry="39" fill="#db6055" stroke={ink} strokeWidth="3" />
      <ellipse cy="-26" rx="12" ry="38" fill="#ffbd63" />
      <path d="M-17 6L-8 28H8L17 6" stroke={ink} strokeWidth="3" fill="none" />
      <rect x="-12" y="24" width="24" height="20" rx="5" fill={ink} />
      <circle cx="4" cy="30" r="3" fill={sun} />
    </g>
  )
}
function Pack() {
  const { s, set, variantNo: n, fail, check } = useLab({ n2: 50, o2: 10, h: 0, dry: false })
  const other = 100 - s.n2 - s.o2,
    names = ['氮氣', '氧氣', '其他'],
    required = [3, 1, 4, 2][n]
  function send() {
    if (!s.dry) {
      if (s.n2 !== 78 || s.o2 !== 21)
        return fail('氮氣接近八成、氧氣約五分之一，其他只有一格。按照採樣單精確配好。')
      set({ dry: true })
      return
    }
    check(
      s.h === required,
      '樣本收妥！乾空氣的主要組成相當固定，水氣含量會變。',
      s.h < required ? '還沒到目標濕度，多加一點水氣。' : '太潮了，移走一些水氣。',
    )
  }
  return (
    <Lab
      label="一百格乾空氣與額外的水氣樣本"
      h={398}
      theme="sky"
      stats={[
        ['乾氣體', 100 + ' 格'],
        ['另加水氣', s.h + ' 格'],
        ['相對濕度', s.h * 25 + '%'],
      ]}
      guide="乾空氣取整數概估。水氣另外算，固定溫度與體積，這一箱飽和時容得下四格水氣。"
      panel={
        <>
          <Readout>
            {s.dry
              ? '採樣單　保持原乾氣體，讓相對濕度到 ' + required * 25 + '%。'
              : '乾樣本　每百格有 21 格氧氣，1 格其他氣體，其餘用氮氣補滿。'}
          </Readout>
          <Slide
            name="氮氣格數"
            max={100}
            value={s.n2}
            onChange={(v) => set({ n2: v, o2: Math.min(100 - v, s.o2) })}
            disabled={s.dry}
          />
          <Slide
            name="氧氣格數"
            max={100 - s.n2}
            value={s.o2}
            onChange={(o2) => set({ o2 })}
            disabled={s.dry}
          />
          {s.dry && <Slide name="水氣" max={4} value={s.h} onChange={(h) => set({ h })} />}
          <Go on={send}>{s.dry ? '帶上氣球' : '封存乾樣本'}</Go>
        </>
      }
    >
      <Sky base={320} h={398} />
      <rect x="23" y="24" width="347" height="347" rx="22" fill="#faffffd9" stroke={ink} strokeWidth="4" />
      {range(100).map((i) => {
        const k = i < s.n2 ? 0 : i < s.n2 + s.o2 ? 1 : 2
        return (
          <g transform={cx(48 + (i % 10) * 33, 49 + Math.floor(i / 10) * 33)} key={i}>
            {k === 0 ? (
              <circle r="13" fill={blue} />
            ) : k === 1 ? (
              <rect x="-12" y="-12" width="24" height="24" rx="5" fill={tangerine} />
            ) : (
              <path d="M0 -15L15 0L0 15L-15 0Z" fill={lilac} />
            )}
          </g>
        )
      })}
      {names.map((item, i) => (
        <Tag x={512} y={60 + 61 * i} w={228} h={49} c={[blue, tangerine, lilac][i]} text="white" key={item}>
          {['●', '■', '◆'][i]} {item}　{[s.n2, s.o2, other][i]} 格
        </Tag>
      ))}
      <Tag x={516} y={253} w={164}>
        水氣
      </Tag>
      {range(4).map((i) => (
        <path
          key={i}
          transform={cx(425 + i * 59, 318)}
          d="M0 -31Q39 14 0 23Q-39 14 0 -31Z"
          fill={i < s.h ? '#4fcbe0' : '#fff9'}
          stroke={ink}
          strokeWidth="3"
        />
      ))}
    </Lab>
  )
}
function Sounding() {
  const { s, set, variantNo: n, check, fail } = useLab({ z: 0, a: -1, b: -1 })
  const trop = [12, 10, 14, 11][n]
  const temp = (z: number) => round(18 - 6 * Math.min(z, trop) + Math.max(0, z - trop) * 1.6, 1)
  const x = (z: number) => 490 + temp(z) * 2.55,
    y = (z: number) => 357 - z * 11
  const path = range(26)
    .map((z, i) => (i ? 'L' : 'M') + x(z) + ' ' + y(z))
    .join(' ')
  const drag = (_: number, v: number) => set({ z: clamp(round((357 - v) / 11), 0, 25) })
  return (
    <Lab
      label="拖曳氣球看氣溫隨高度的折線，對照氣壓讀值"
      h={420}
      theme="sky"
      onDrag={drag}
      stats={[
        ['高度', s.z + ' km'],
        ['氣溫', temp(s.z) + ' °C'],
        ['氣壓', round(1013 * Math.exp(-s.z / 7.8)) + ' hPa'],
      ]}
      guide="模型把對流層頂簡化成氣溫最低的一個轉折點。實際高度會依緯度和季節而變，轉折上方也可能先有等溫區。"
      panel={
        <>
          <Readout>封存最低溫的轉折點，再去更高、更暖的平流層取第二份樣本，至少相隔 5 km。</Readout>
          <Slide name="氣球高度" unit=" km" max={25} value={s.z} onChange={(z) => set({ z })} />
          <Row>
            <Btn onClick={() => set({ a: s.z })}>標對流層頂</Btn>
            <Btn onClick={() => set({ b: s.z })}>採平流層</Btn>
          </Row>
          <Readout>
            轉折 {s.a < 0 ? '—' : s.a + ' km'}　上層 {s.b < 0 ? '—' : s.b + ' km'}
          </Readout>
          <Go
            on={() =>
              s.a !== trop
                ? fail('跟著橘線走，找氣溫不再降低的位置。')
                : check(
                    s.b >= trop + 5,
                    '樣本已回收！到了平流層，溫度逐漸升高，氣壓仍繼續減小。',
                    '再向上至少五公里，別忘了封存第二份。',
                  )
            }
          >
            回收探空儀
          </Go>
        </>
      }
    >
      <Sky base={366} h={420} />
      <rect x="207" y="31" width="414" height="374" rx="16" fill="#ffffffd1" />
      <T x={410} y={59} z={20}>
        氣溫 °C　冷 → 暖
      </T>
      {[0, 5, 10, 15, 20, 25].map((z) => (
        <g key={z}>
          <Line x={201} y={y(z)} u={599} v={y(z)} d={2} c="#8ab2c9" />
          <T x={254} y={y(z) - 12} z={19}>
            {z} km
          </T>
        </g>
      ))}
      {[-60, -30, 0, 30].map((t) => (
        <T key={t} x={490 + t * 2.55} y={383} z={20}>
          {t}
        </T>
      ))}
      <path d={path} stroke={tangerine} strokeWidth="6" fill="none" />
      <Line x={93} y={y(s.z)} u={x(s.z)} v={y(s.z)} c={ink} dash="6 6" d={3} />
      {[s.a, s.b].map((z, i) =>
        z < 0 ? null : (
          <circle cx={x(z)} cy={y(z)} key={i} r={14} stroke={i ? lilac : teal} fill="white" strokeWidth="5" />
        ),
      )}
      <circle cx={x(s.z)} cy={y(s.z)} r={8} fill={ink} />
      <Balloon x={101} y={y(s.z)} />
    </Lab>
  )
}
function Ridge() {
  const {
    s,
    set,
    variantNo: n,
    good,
    fail,
    win,
  } = useLab({ j: 0, wind: 0, moist: 0, base: 2600, t: 0, run: false })
  const winter = (s.j + n) % 2 === 0,
    fromEast = s.wind === 1,
    wanted = (winter ? 1200 : 800) + (n % 2) * 200,
    humidity = winter ? 1 : 2
  const raining = s.moist > 0 && s.base < 3000,
    enter = fromEast ? 512 : 148
  const px = fromEast ? 580 - s.t * 25 : 80 + s.t * 25,
    py = 287 - 172 * clamp(1 - Math.abs(px - 330) / 182)
  const base = 287 - (s.base / 3000) * 172
  const condensed = raining && (s.t >= 10 || py <= base)
  const remaining = condensed ? Math.max(0, s.moist - 1) : s.moist
  useTick(s.run, 91, () => set({ t: s.t + 1, run: s.t < 19 }))
  const change = { run: false, t: 0 }
  function save() {
    if (fromEast !== winter) return fail('校準風從哪裡來，冬季和夏季的方向相反。')
    if (s.moist !== humidity) return fail('比較上游的水氣等級，乾空氣很難在山坡上形成雨帶。')
    if (s.base !== wanted) return fail('將雲底放在這次觀測到的高度。')
    if (s.j) return win('兩季的雨區換了邊。濕氣爬上迎風坡冷卻，越過山脈時已經失去一部分水氣。')
    good('迎風坡的雨量有了，換另一個季節。')
    set({ ...change, j: 1 })
  }
  return (
    <Lab
      label="臺灣西南到東北向山脈剖面與季風降雨示意"
      h={385}
      theme="sky"
      stats={[
        ['季節', winter ? '冬季' : '夏季'],
        ['雨帶', condensed ? (fromEast ? '東北坡' : '西南坡') : s.t < 10 ? '待觀測' : '未形成'],
        ['剩餘水氣', remaining + ' 級'],
      ]}
      guide="觀測站 B 在東北側，A 在西南側。假設兩股季風都帶來水氣，僅模擬一次越山，雨量還可能受其他天氣系統影響。"
      panel={
        <>
          <Readout>
            第 {s.j + 1} 張　{winter ? '冬季，B 站' : '夏季，A 站'}先降雨。水氣 {humidity} 級，雲底 {wanted}{' '}
            m。
          </Readout>
          <Pick
            name="季風來源"
            items={['西南', '東北']}
            value={s.wind}
            onChange={(wind) => set({ ...change, wind })}
          />
          <Slide name="水氣等級" max={2} value={s.moist} onChange={(moist) => set({ ...change, moist })} />
          <Slide
            name="雲底高度"
            max={3200}
            min={400}
            step={200}
            unit=" m"
            value={s.base}
            onChange={(base) => set({ ...change, base })}
          />
          <Row>
            <Btn disabled={s.run} onClick={() => set({ t: 0, run: true })}>
              放氣球
            </Btn>
          </Row>
          <Go disabled={s.t < 20} on={save}>
            標記雨區
          </Go>
        </>
      }
    >
      <Sky base={283} h={385} />
      <path d="M0 298H148L330 126L512 298H660V385H0Z" fill="#63835b" stroke="#46684b" strokeWidth="4" />
      <Line x={fromEast ? 575 : 85} y={54} u={fromEast ? 408 : 252} v={54} arrow d={7} c={blue} />
      <Line x={42} y={base} u={618} v={base} dash="9 7" c={ink} d={3} />
      {condensed && (
        <g transform={cx(enter + (((fromEast ? -1 : 1) * s.base) / 3000) * 182, base)}>
          <ellipse rx={65 + s.moist * 12} ry={23} fill="#ebf4fc" />
          <circle cy={-12} r={27} fill="#f0f8ff" />
          {range(s.moist * 7).map((j) => (
            <path
              key={j}
              d={'M' + (((j * 53) % 128) - 64) + ' ' + (29 + ((j * 31) % 51)) + 'l-6 14'}
              stroke={blue}
              strokeWidth="5"
            />
          ))}
        </g>
      )}
      <Balloon x={px} y={py - 15} />
      <Tag x={115} y={339} w={170}>
        A · 西南坡
      </Tag>
      <Tag x={545} y={339} w={170}>
        B · 東北坡
      </Tag>
    </Lab>
  )
}
export default function WeatherBalloon() {
  const { a } = useGame()
  return a === 'a' ? <Pack /> : a === 'b' ? <Sounding /> : <Ridge />
}
