import {
  Lab,
  useLab,
  ink,
  tangerine,
  sun,
  lime,
  cx,
  changeAt,
  T,
  Tag,
  Line,
  Sky,
  Ball,
  Readout,
  Pick,
  Go,
} from './lab'
import { Row, Slide, Btn, useTick, Hit, useGame } from './core'
import { range, clamp, round } from '../lib/math'
const spectrum = ['紅', '橙', '黃', '綠', '藍', '靛', '紫'],
  pigments = ['#ff6a68', '#ff9946', '#ffe621', '#92e77f', '#62ceff', '#8390ff', '#cf94ff']
function Prism() {
  const { s, set, variantNo: n, check, fail } = useLab({ material: 0, tilt: 0, seen: 1 })
  const goal = [1, 5, 0, 6][n],
    slot = [222, 120, 175, 152][n],
    spread = s.material ? 23 : 15
  const y = (i: number) => 177 + (i - 3) * spread + 6 * s.tilt
  const hit = spectrum.findIndex((_, i) => Math.abs(y(i) - slot) <= 6)
  return (
    <Lab
      label="白光經過三稜鏡折射後分散，右側有接收狹縫"
      theme="night"
      bg="#132640"
      stats={[
        ['接收', hit < 0 ? '無光' : spectrum[hit] + '光'],
        ['色帶寬度', spread * 6 + ' 格'],
        ['材料紀錄', s.seen === 3 ? '兩種都有' : '1 / 2'],
      ]}
      guide="改變材料可以改變色散程度。旋鈕讓整組稜鏡與入射光改變方向，偏折角度已放大示意。"
      panel={
        <>
          <Readout>
            比較兩塊稜鏡，再讓{n % 2 ? '乙' : '甲'}稜鏡的{spectrum[goal]}光落進接收口。
          </Readout>
          <Pick
            name="稜鏡"
            value={s.material}
            items={['甲 · 較小色散', '乙 · 較大色散']}
            onChange={(material) => set({ material, seen: s.seen | (1 << material) })}
          />
          <Slide name="光路轉盤" min={-21} max={21} value={s.tilt} onChange={(tilt) => set({ tilt })} />
          <Row>
            <Btn disabled={s.tilt <= -21} onClick={() => set({ tilt: s.tilt - 1 })}>
              往上
            </Btn>
            <Btn disabled={s.tilt >= 21} onClick={() => set({ tilt: s.tilt + 1 })}>
              往下
            </Btn>
          </Row>
          <Go
            on={() =>
              s.seen !== 3
                ? fail('先換一塊稜鏡，比較色帶的寬度。')
                : check(
                    hit === goal && s.material === n % 2,
                    '進站！白光中的色光在稜鏡中有不同偏折。',
                    s.material !== n % 2
                      ? '收件單指定了另一塊稜鏡。'
                      : y(goal) > slot
                        ? '指定的光還在狹縫下方。'
                        : '指定的光還在狹縫上方。',
                  )
            }
          >
            送入狹縫
          </Go>
        </>
      }
    >
      <path d="M117 274L242 48L370 274Z" stroke="#a7defa" strokeWidth="4" fill="#70c4fa40" />
      <path d="M15 259L184 153" stroke="white" strokeWidth="7" />
      <Line x={159} y={137} u={212} v={168} dash="5 4" c="#a5c2d3" d={2} />
      {spectrum.map((c, i) => (
        <g key={c}>
          <path
            d={'M184 153L' + (299 + 1.3 * i) + ' ' + (147 + i * 3) + 'L593 ' + y(i)}
            fill="none"
            stroke={pigments[i]}
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <circle cx={591} cy={y(i)} r="5" fill={pigments[i]} />
        </g>
      ))}
      <rect x={600} y={0} width={20} height={slot - 9} fill="#5a7994" />
      <rect x={600} y={slot + 9} width={20} height={341 - slot} fill="#5a7994" />
      <rect
        x="629"
        y={slot - 14}
        width="26"
        height="28"
        rx="6"
        fill={hit < 0 ? ink : pigments[hit]}
        stroke="white"
        strokeWidth="2"
      />
      <Tag x={225} y={312} w={296}>
        收件口要{spectrum[goal]}光
      </Tag>
      <T x={340} y={28} z={18} c="#d4e7fa">
        色帶由上而下　紅橙黃綠藍靛紫
      </T>
    </Lab>
  )
}
function Billboard() {
  const { s, set, variantNo: n, check } = useLab({ lights: 0, fabric: [0, 0] })
  const labels = ['黑', '紅', '綠', '黃', '藍', '洋紅', '青', '白'],
    cols = ['#121527', '#ff6564', '#7bd375', '#ffe266', '#65a2ff', '#f396e7', '#6fe7ec', '#f3f5ff']
  const pair = [
      [1, 2],
      [2, 4],
      [4, 1],
      [3, 4],
    ][n],
    fabric = [7, 3, 6, 5, 1, 2, 4]
  const result = s.fabric.map((i) => fabric[i] & s.lights)
  return (
    <Lab
      label="兩面布招牌反射照到布上的色光"
      theme="night"
      bg="#152946"
      stats={[
        ['光源', labels[s.lights]],
        ['左牌', labels[result[0]]],
        ['右牌', labels[result[1]]],
      ]}
      guide="白布可反射三種色光，黃布可反射紅和綠，青布可反射綠和藍，洋紅布可反射紅和藍。"
      panel={
        <>
          <Readout>
            左牌顯示{labels[pair[0]]}，右牌顯示{labels[pair[1]]}。本場只准開 {n === 3 ? 3 : 2} 盞燈。
          </Readout>
          <Pick
            name="燈光開關"
            items={['紅燈', '綠燈', '藍燈']}
            value={range(3).filter((i) => s.lights & (1 << i))}
            onChange={(i) => set({ lights: s.lights ^ (1 << i) })}
          />
          {s.fabric.map((v, i) => (
            <Pick
              name={i ? '右招牌' : '左招牌'}
              key={i}
              items={fabric.map((k) => (i ? '右' : '左') + labels[k])}
              value={v}
              onChange={(j) => set({ fabric: changeAt(s.fabric, i, j) })}
            />
          ))}
          <Go
            on={() =>
              check(
                pair.join() === result.join() && s.lights === (pair[0] | pair[1]),
                '兩面招牌都點亮了。布只能反射光源裡有的色光。',
                s.lights !== (pair[0] | pair[1])
                  ? '先找出兩面牌子一起需要哪些燈。'
                  : '試試能保留目標色、又濾掉另一色的布。',
              )
            }
          >
            亮燈
          </Go>
        </>
      }
    >
      {range(3).map((i) => (
        <Hit
          key={i}
          label={'切換' + labels[1 << i] + '燈'}
          x={167 + i * 163}
          y={49}
          on={() => set({ lights: s.lights ^ (1 << i) })}
        >
          {!!(s.lights & (1 << i)) && (
            <path
              d={'M-17 21L' + (43 - 167 - i * 163) + ' 235H' + (607 - 167 - i * 163) + 'L17 21Z'}
              fill={cols[1 << i]}
              opacity=".23"
            />
          )}
          <rect
            x="-41"
            y="-22"
            width="82"
            height="51"
            rx="12"
            fill="#577591"
            stroke={cols[1 << i]}
            strokeWidth="4"
          />
          <T x={0} y={0} c="white">
            {labels[1 << i]}
          </T>
          <rect
            x="-29"
            y="20"
            width="58"
            height="14"
            rx="5"
            fill={s.lights & (1 << i) ? cols[1 << i] : ink}
          />
        </Hit>
      ))}
      {result.map((v, i) => (
        <g key={i} transform={cx(187 + 286 * i, 219)}>
          <rect
            x="-123"
            y="-62"
            width="246"
            height="124"
            rx="17"
            fill={cols[v]}
            stroke="#c8ab88"
            strokeWidth="7"
          />
          <T x={0} y={-5} z={45} c={v ? ink : 'white'}>
            {i ? '海風' : '燈塔'}
          </T>
          <T x={0} y={91} z={21} c="white">
            {labels[fabric[s.fabric[i]]]}布 → {labels[v]}
          </T>
        </g>
      ))}
    </Lab>
  )
}
function Lights() {
  const { s, set, variantNo: n, check, fail } = useLab({ delay: 0, time: 0, playing: false, ran: false })
  const d = 6 + n * 3,
    offset = 2 + n,
    deadline = Math.max(offset, s.delay) + 2
  const late = offset - s.delay
  useTick(s.playing, 80, () =>
    set({ time: s.time + 1, playing: s.time + 1 < deadline * 3, ran: s.time + 1 >= deadline * 3 }),
  )
  return (
    <Lab
      label="兩座相距不同的太空燈塔往同一艘太空船發光"
      theme="night"
      bg="#172949"
      stats={[
        ['光速約', '30 萬 km/s'],
        ['出發時間差', s.delay + ' 秒'],
        ['抵達時間差', s.ran ? Math.abs(late) + ' 秒' : '—'],
      ]}
      panel={
        <>
          <Readout>遠燈塔先發光。近端等幾秒再發，兩道光才能同時抵達？</Readout>
          <Slide
            name="近端等候"
            max={7}
            value={s.delay}
            onChange={(delay) => set({ delay, time: 0, ran: false })}
            disabled={s.playing}
            unit=" 秒"
          />
          <Btn disabled={s.playing} onClick={() => set({ time: 0, playing: true, ran: false })}>
            發送雙閃光
          </Btn>
          <Go
            on={() =>
              !s.ran
                ? fail('先發送閃光，看兩道光抵達的時間。')
                : check(
                    late === 0,
                    '兩道閃光同時抵達！光速很快，穿越太空仍然需要時間。',
                    late > 0 ? '近端太早抵達，讓它再等一下。' : '近端太晚抵達，縮短等待。',
                  )
            }
          >
            同步校時
          </Go>
        </>
      }
    >
      <Sky night base={415} h={350} />
      {[d + 6, 6].map((v, i) => {
        const x = 583 - v * 23,
          y = 103 + i * 144,
          dist = clamp((s.time / 3 - (i ? s.delay : 0)) / (v / 3))
        return (
          <g key={i}>
            <Line x={x} y={y} u={583} v={y} c="#dee2ef" dash="8 7" d={2} />
            <Line x={x} y={y} u={x + dist * (583 - x)} v={y} c={sun} d={4} />
            <path
              d={'M' + (x - 17) + ' ' + (y + 48) + 'l8 -46h18l8 46Z'}
              fill="#f5e9db"
              stroke="#cf8146"
              strokeWidth="4"
            />
            <Ball x={x} y={y} r={15} c={tangerine} />
            <circle cx={x + dist * (583 - x)} cy={y} r="8" fill="#fff7bd" />
            <Tag x={Math.min(480, x + 63)} y={y - 51} w={192}>
              {i ? '近' : '遠'}端 {v * 10} 萬 km
            </Tag>
            <circle
              cx="593"
              cy={y}
              r={22}
              fill={dist === 1 ? lime : '#6376a5'}
              stroke="#a6bbe4"
              strokeWidth="4"
            />
          </g>
        )
      })}
      <T x={330} y={322} c="white">
        時鐘 {round(s.time / 3, 1)} s
      </T>
    </Lab>
  )
}
export default function Color() {
  const a = useGame().a
  return a === 'a' ? <Prism /> : a === 'b' ? <Billboard /> : <Lights />
}
