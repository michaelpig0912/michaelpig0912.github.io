import {
  Lab,
  useLab,
  ink,
  teal,
  blue,
  tangerine,
  cx,
  rad,
  changeAt,
  Tag,
  Tile,
  Line,
  Sky,
  Ball,
  Readout,
  Pick,
  Go,
} from './lab'
import { Row, Slide, Btn, useTick, useGame } from './core'
import { clamp, range, round } from '../lib/math'
function Bends() {
  const { s, set, variantNo: n, check } = useLab({ age: 0, run: false, marks: [-1, -1, -1, -1], brush: 0 })
  const dir = n % 2 ? -1 : 1,
    side = ['左', '右'],
    names = ['上彎', '下彎'],
    tools = ['侵蝕', '沉積']
  const x = (y: number, t: number) => 330 + dir * (92 + t * 3.8) * Math.sin(((y - 6) / 360) * 2 * Math.PI)
  const course = (t: number) =>
    'M' +
    range(80)
      .map((i) => x(i * 5 - 16, t) + ',' + (i * 5 - 16))
      .join('L')
  useTick(s.run, 144, () => set({ age: s.age + 1, run: s.age < 11 }))
  const wanted = dir === 1 ? [1, 0, 0, 1] : [0, 1, 1, 0]
  const mark = (i: number) => set({ marks: changeAt(s.marks, i, s.brush) })
  return (
    <Lab
      h={372}
      label="俯看河道的兩個彎曲處，初始河岸用虛線保留"
      bg="#abd094"
      stats={[
        ['流過', s.age + ' 年'],
        ['已標記', s.marks.filter((i) => i >= 0).length + ' / 4'],
      ]}
      guide="水流從上往下。白色虛線是當年水邊，現在水蓋住舊陸地的地方發生侵蝕，露出沙洲的地方有沉積。"
      panel={
        <>
          <Row>
            <Btn onClick={() => set({ age: s.age === 12 ? 0 : s.age, run: !s.run })}>
              {s.run ? '暫停河流' : s.age === 12 ? '再播放' : '播放水流'}
            </Btn>
          </Row>
          <Slide name="時間" max={12} unit=" 年" value={s.age} onChange={(age) => set({ age, run: false })} />
          <Pick
            name="選擇印章，再蓋到圖上"
            items={tools}
            value={s.brush}
            onChange={(brush) => set({ brush })}
          />
          <Go
            on={() =>
              check(
                s.age === 12 && s.marks.join() === wanted.join(),
                '左右兩彎都對上了！外岸後退，內岸有新堆積。',
                s.age !== 12
                  ? '再往後看，讓時間走完十二年。'
                  : s.marks.includes(-1)
                    ? '還有河岸沒蓋到章。'
                    : '比較' +
                      names[Math.floor(wanted.findIndex((i, j) => i !== s.marks[j]) / 2)] +
                      '兩側，哪裡的舊陸地被沖走了？',
              )
            }
          >
            沖洗照片
          </Go>
        </>
      }
    >
      {range(40).map((i) => (
        <circle
          key={i}
          cx={(53 * i) % 655}
          cy={(173 * i) % 365}
          r={9 + (i % 7)}
          fill="#699963"
          stroke="#568356"
          strokeWidth="2"
        />
      ))}
      <path d={course(0)} stroke="#ffdd8d" strokeWidth="126" fill="none" />
      <path d={course(s.age)} stroke="#559ab4" strokeWidth="126" fill="none" />
      <path d={course(s.age)} stroke="#7fcbe0" strokeWidth="106" fill="none" />
      {[1, -1].map((k) => (
        <path
          key={k}
          d={
            'M' +
            range(80)
              .map((i) => {
                const y = i * 5 - 16,
                  g = (x(y + 1, 0) - x(y - 1, 0)) / 2,
                  v = (k * 63) / Math.sqrt(1 + g * g)
                return x(y, 0) + v + ',' + (y - g * v)
              })
              .join('L')
          }
          stroke="white"
          strokeWidth="4"
          strokeDasharray="9 6"
          fill="none"
        />
      ))}
      {[80, 265].map((y) => (
        <Line key={y} x={x(y, s.age)} y={y} u={x(y + 30, s.age)} v={y + 30} d={6} arrow c={blue} />
      ))}
      {s.marks.map((v, i) => {
        const k = i >> 1,
          y = 96 + k * 180,
          u = x(y, s.age),
          p = clamp(u + (i % 2 ? 1 : -1) * 153, 66, 594)
        return (
          <g key={i}>
            <Line x={p} y={y} u={u + (i % 2 ? 1 : -1) * 61} v={y} arrow d={4} />
            <Tile
              x={p}
              y={y}
              w={117}
              h={64}
              active={v >= 0}
              c={v === 0 ? tangerine : teal}
              label={names[k] + side[i % 2]}
              on={() => mark(i)}
            >
              {v >= 0 ? tools[v] : names[k] + side[i % 2]}
            </Tile>
          </g>
        )
      })}
    </Lab>
  )
}
const vars = ['坡度', '植被', '雨量']
const value = (v: number[], i: number) => [v[0] + '°', v[1] + ' 成', v[2] + ' 級'][i]
const loss = (v: number[]) => round((v[0] / 10) * v[2] * (10 - v[1]) * 0.5, 1)
function Slopes() {
  const {
    s,
    set,
    variantNo: n,
    check,
  } = useLab({ knobs: [30, 3, 3], first: [] as number[], last: [] as number[] })
  const v = s.knobs,
    t = n % 3,
    ref = s.first.length === 3,
    after = s.last.length === 3,
    a = ref ? s.first : v,
    b = after ? s.last : v
  const altered = range(3).filter((i) => a[i] !== b[i])
  return (
    <Lab
      label="相同模型山坡降雨後的流失土量，左右對照"
      theme="sky"
      h={366}
      stats={[
        ['甲坡沖走', ref ? loss(a) + ' 格' : '待拍'],
        ['乙坡沖走', after ? loss(b) + ' 格' : '待拍'],
      ]}
      guide="山坡與雨量採用模型級距，數值用來比較相對流失，無法預測真實災害。每次移動滑桿，右邊都會跟著預覽。"
      panel={
        <>
          <Readout>
            先拍甲，再只改變「{vars[t]}」，讓乙坡留下更多土壤。
            {ref && '甲坡為 ' + a.map((_, i) => value(a, i)).join('、') + '。'}
          </Readout>
          {vars.map((name, i) => (
            <Slide
              key={name}
              name={name}
              min={[10, 1, 1][i]}
              max={[50, 9, 5][i]}
              step={i ? 1 : 5}
              unit={['°', ' 成', ' 級'][i]}
              value={v[i]}
              onChange={(p) => set({ knobs: changeAt(v, i, p), last: [] })}
            />
          ))}
          <Row>
            <Btn onClick={() => set({ first: v, last: [] })}>{ref ? '重拍甲' : '拍攝甲'}</Btn>
            <Btn disabled={!ref} onClick={() => set({ last: v })}>
              拍攝乙
            </Btn>
          </Row>
          <Go
            disabled={!after}
            on={() =>
              check(
                altered.length === 1 && altered[0] === t && loss(b) < loss(a),
                '兩張照片只差' + vars[t] + '！乙坡的流失減少了 ' + round(loss(a) - loss(b), 1) + ' 格。',
                altered.length !== 1 || altered[0] !== t
                  ? '對照甲坡的設定，只調整' + vars[t] + '。'
                  : '比較兩個土槽，試試把' + vars[t] + '往另一邊調。',
              )
            }
          >
            送出相片
          </Go>
        </>
      }
    >
      <Sky base={317} h={366} />
      {[a, b].map((z, i) => {
        const h = 194 * Math.sin(rad(z[0])),
          w = 194 * Math.cos(rad(z[0])),
          p = 226 - w
        return (
          <g key={i} transform={cx(13 + i * 324, 0)}>
            <rect y="12" width="309" height="337" rx="18" fill="#e2faff66" stroke={ink} strokeWidth="3" />
            <Tag x={154} y={46} w={195}>
              {i ? '乙' : '甲'} · {(i ? after : ref) ? '已拍照' : '預覽'}
            </Tag>
            {range(z[2] * 11).map((j) => (
              <path
                key={j}
                d={'M' + (27 + ((j * 47) % 262)) + ' ' + (80 + ((j * 103) % 130)) + 'l-6 12'}
                stroke={blue}
                strokeWidth="3"
              />
            ))}
            <path
              d={'M2 331V' + (300 - h) + 'H' + p + 'L226 300V331Z'}
              fill="#af6b4b"
              stroke="#80523a"
              strokeWidth="3"
            />
            <g transform={cx(p, 300 - h, z[0])}>
              <rect y="-4" width="195" height="9" fill="#d19866" />
              {range(z[1]).map((j) => (
                <path
                  key={j}
                  transform={cx(10 + j * 20, 0)}
                  d="M0 12V-18M0 -3l-9 -10M0 -7l7 -15"
                  stroke="#207847"
                  strokeWidth="5"
                />
              ))}
            </g>
            <rect x="235" y="202" width="58" height="128" stroke={ink} fill="#cdfbff8c" strokeWidth="3" />
            <rect x="238" y={328 - loss(z)} width="52" height={loss(z)} fill="#a86c43" />
          </g>
        )
      })}
    </Lab>
  )
}
function Grains() {
  const { s, set, check, variantNo: n } = useLab({ cap: [3, 3, 3], phase: 0, run: false })
  const sites = ['山地', '山口', '平原'],
    size = ['礫石', '粗砂', '細砂'],
    goal = [1, 2, 2],
    weights = [8 + n, 5, 2]
  const stops = weights.map((m) => {
    const i = s.cap.findIndex((v) => v < m)
    return i < 0 ? 3 : i
  })
  useTick(s.run, 180, () => set({ phase: s.phase + 1, run: s.phase < 11 }))
  const miss = stops.findIndex((v, i) => v !== goal[i])
  const to = (i: number) => [70, 254, 437, 597][i]
  const y = (x: number) => (x < 254 ? 108 + (x - 70) * 0.69 : 235 + (x - 254) * 0.185)
  return (
    <Lab
      label="沿山谷下降的河道，顆粒依搬運能力在各段停留"
      h={365}
      theme="sky"
      stats={[
        ['山口', s.phase === 12 ? stops.filter((i) => i === 1).length + ' 袋' : '…'],
        ['平原', s.phase === 12 ? stops.filter((i) => i === 2).length + ' 袋' : '…'],
        ['入海', s.phase === 12 ? stops.filter((i) => i === 3).length + ' 袋' : '…'],
      ]}
      guide="水流能力達到門檻就能繼續搬，第一次不足就沉積在當地。把三袋都運出山地，礫石留在山口，兩種砂都留在平原。"
      panel={
        <>
          <Readout>門檻　{size.map((v, i) => v + ' ' + weights[i]).join('、')}</Readout>
          {sites.map((k, i) => (
            <Slide
              key={k}
              name={k + '搬運力'}
              max={12}
              value={s.cap[i]}
              onChange={(v) => set({ cap: changeAt(s.cap, i, v), phase: 0, run: false })}
            />
          ))}
          <Row>
            <Btn disabled={s.run} onClick={() => set({ phase: 0, run: true })}>
              放流水
            </Btn>
          </Row>
          <Go
            disabled={s.phase !== 12}
            on={() =>
              check(
                stops.join() === goal.join(),
                '砂石都找到了。水流減弱，最難搬動的礫石先停下來。',
                size[miss] + (stops[miss] < goal[miss] ? '太早停下了。' : '跑得太遠了。'),
              )
            }
          >
            清點砂石
          </Go>
        </>
      }
    >
      <Sky base={322} h={365} />
      <path d="M0 66L70 108L254 235L660 310V365H0Z" fill="#bb8c59" />
      <path d="M0 66L70 108L254 235L660 310" stroke="#65bdd6" strokeWidth="45" fill="none" />
      <rect x="543" y="273" width="120" height="93" fill="#468cae" />
      {[...sites, '海'].map((v, i) => (
        <g key={i}>
          <Line x={to(i)} y={82} u={to(i)} v={y(to(i)) + 30} dash="6 7" c={ink} />
          <Tag x={to(i)} y={42} w={112}>
            {v}
          </Tag>
        </g>
      ))}
      {weights.map((w, i) => {
        const x = Math.min(to(stops[i]), to(0) + s.phase * 45) + (i - 1) * 38
        return (
          <Ball key={i} x={x} y={y(x)} r={21 - i * 2} name={String(w)} c={[ink, tangerine, '#956308'][i]} />
        )
      })}
    </Lab>
  )
}
export default function River() {
  const { a } = useGame()
  return a === 'a' ? <Bends /> : a === 'b' ? <Slopes /> : <Grains />
}
