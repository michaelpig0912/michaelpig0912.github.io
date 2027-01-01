import {
  Lab,
  useLab,
  ink,
  blue,
  tangerine,
  sun,
  lime,
  cx,
  T,
  Tag,
  Line,
  Plot,
  Readout,
  Pick,
  Go,
} from './lab'
import { Slide, useGame } from './core'
import { range } from '../lib/math'
function Layers() {
  const {
    s,
    set,
    variantNo: n,
    good,
    fail,
    win,
  } = useLab({ temp: 20, salt: 34, buoy: -1, k: 0, fired: false, saved: false })
  const temps = [24, 16, 28, 12],
    salts = [36, 32, 37, 31],
    hot = s.k === 0
  const a = 25,
    b = 25 + 0.75 * (s.salt - 34) - 0.25 * (s.temp - 20),
    up = b < a ? 1 : 0
  function test() {
    if (s.buoy < 0) return fail('先在甲、乙中選一個預測會浮到上面的樣本。')
    if (hot ? s.temp !== temps[n] : s.salt !== salts[n]) return fail('先根據試驗單設定這一輪的條件。')
    set({ fired: true })
    if (up !== s.buoy) return fail('探頭停在兩團海水之間。較輕的那團在上面。')
    if (!hot) return win('探頭成功上浮。同溫下加鹽使海水變密，同鹽度下升溫使海水變輕。')
    good('溫度對照已存檔。現在把溫度固定，改變鹽度。')
    set({ saved: true })
  }
  return (
    <Lab
      label="透明海洋觀測槽，分層和鹽溫讀值會隨樣本改變"
      h={382}
      bg="#c4ecf2"
      stats={[
        ['甲密度', 1025 + ' kg/m³'],
        ['乙密度', 1000 + b + ' kg/m³'],
      ]}
      guide="甲固定為 20 °C、鹽度 34。採線性近似，忽略壓力與混合。點選上層樣本，再讓浮力探頭穿過下層。"
      panel={
        <>
          <Readout>
            {hot ? '溫度對照　乙改成 ' + temps[n] + ' °C' : '鹽度對照　乙改成鹽度 ' + salts[n]}
          </Readout>
          <Slide
            name="乙溫度"
            min={10}
            max={30}
            unit=" °C"
            disabled={!hot || s.saved}
            value={s.temp}
            onChange={(temp) => set({ temp, fired: false })}
          />
          <Slide
            name="乙鹽度"
            min={30}
            max={38}
            disabled={hot}
            value={s.salt}
            onChange={(salt) => set({ salt, fired: false })}
          />
          <Pick
            disabled={s.saved ? [0, 1] : []}
            name="預測哪團水在上層"
            items={['甲樣本', '乙樣本']}
            value={s.buoy}
            onChange={(buoy) => set({ buoy })}
          />
          {s.saved ? (
            <Go on={() => set({ k: 1, buoy: -1, salt: 34, temp: 20, fired: false, saved: false })}>
              換鹽度對照
            </Go>
          ) : (
            <Go on={test}>釋放探頭</Go>
          )}
        </>
      }
    >
      <rect x="28" y="33" width="604" height="316" rx="18" fill="white" stroke={ink} strokeWidth="6" />
      {range(2).map((i) => {
        const w = [a, b][i],
          k = w <= (a + b) / 2 ? 0 : 1
        const color = w < a ? '#80d4da' : w > a ? '#337ba3' : '#58aac6'
        return (
          <g transform={s.fired ? cx(32, 37 + k * 154) : cx(32 + i * 298, 37)} key={i}>
            <rect width={s.fired ? 596 : 298} height={s.fired ? 154 : 308} rx="12" fill={color} />
            <Tag x={s.fired ? 294 : 149} y={s.fired ? 73 : 130} w={213}>
              {i ? '乙' : '甲'} · {i ? s.temp : 20} °C
            </Tag>
            <T x={s.fired ? 294 : 149} y={s.fired ? 114 : 189} c={w > a ? 'white' : ink}>
              鹽度 {i ? s.salt : 34}
            </T>
          </g>
        )
      })}
      <g transform={cx(330, s.fired ? 191 : 302)}>
        <rect x="-24" y="-37" width="48" height="74" rx="21" fill="#ffd36d" stroke={ink} strokeWidth="4" />
        <circle r="12" fill={ink} />
        <circle cx="-3" cy="-3" r="5" fill={lime} />
      </g>
    </Lab>
  )
}
function Turtle({ x, y }: { x: number; y: number }) {
  return (
    <g transform={cx(x, y)} stroke={ink} strokeWidth="3">
      {[-1, 1].map((i) => (
        <g key={i} transform={'scale(' + i + ' 1)'}>
          <path d="M14 -11Q32 -25 36 -2Q26 -7 14 6ZM9 11Q27 16 22 25L9 21Z" fill="#75ba83" />
        </g>
      ))}
      <ellipse cy="-23" rx="13" ry="15" fill="#8dd986" />
      <circle cx="-6" cy="-27" r="1.5" fill={ink} />
      <circle cx="6" cy="-27" r="1.5" fill={ink} />
      <ellipse rx="19" ry="24" fill="#376c61" />
      <path d="M0 -17L14 -8L12 11L0 17L-12 11L-14 -8Z" fill="#70894d" stroke="#afffa4" strokeWidth="2" />
    </g>
  )
}
function Swim() {
  const { s, set, variantNo: n, fail, win, good } = useLab({ x: 1, row: 0, energy: 2, dir: 1 })
  const goals = [
      [1, 2, 2],
      [2, 2, 1],
      [0, 0, 1],
      [1, 0, 1],
    ][n],
    x = (i: number) => 290 + i * 137,
    y = (i: number) => 352 - i * 99

  function sail() {
    const d = s.dir - 1,
      u = s.x + d,
      k = s.row
    if (d && !s.energy) return fail('體力不夠，順著海流走不花體力。')
    if (u !== goals[k])
      return fail(u < goals[k] ? '海流會帶你往北，浮標還在更東邊。' : '這一段漂得太東了，浮標在左邊。')
    set({ x: u, row: k + 1, energy: s.energy - Math.abs(d) })
    if (k === 2) return win('回家了！臺灣東側的黑潮大致北上。波浪造成的短暫起伏和海流帶來的長距離位移不同。')
    good('浮標確認！下一段也讓海流送你往北。')
  }
  return (
    <Lab
      label="臺灣東部外海示意，海流每回合向北一列，三枚浮標在海面上下浮動"
      bg="#5baecb"
      h={405}
      stats={[
        ['體力', s.energy + ' / 2'],
        ['浮標', s.row + ' / 3'],
      ]}
      guide="上北下南。海流每回合向北送一列。主動左右游一格消耗一點體力，順流不耗體力。若方向失準會回到上一枚浮標。"
      panel={
        <>
          <Readout>按順序碰三枚橘色浮標。上下晃是浪，海流會把小海龜送向北。</Readout>
          <Pick
            name="下一段"
            items={['往西游', '順流漂', '往東游']}
            value={s.dir}
            onChange={(dir) => set({ dir })}
          />
          <Go disabled={s.row === 3} on={sail}>
            搭上海流
          </Go>
        </>
      }
    >
      <path
        d="M111 36L155 15L201 42L175 118L160 193L118 269L99 374L69 349L55 292L14 261L33 192L65 113Z"
        fill="#7eb778"
        stroke="#f2deb3"
        strokeWidth="10"
      />
      <path d="M76 302L108 168L155 78" fill="none" stroke="#528662" strokeWidth="17" />
      <Tag x={104} y={184} w={102}>
        臺灣
      </Tag>
      <T x={114} y={76} c={ink}>
        北
      </T>
      {range(3).map((i) => (
        <g key={i}>
          {range(3).map((j) => (
            <Line x={x(i)} u={x(i)} y={y(j) - 23} v={y(j) - 71} d={6} key={j} c="#d3f9ff" arrow />
          ))}
        </g>
      ))}
      {goals.map((v, i) => (
        <g transform={cx(x(v), y(i + 1))} key={i}>
          <g className="drift">
            <circle r="25" fill={s.row > i ? lime : sun} stroke={ink} strokeWidth="4" />
            <T x={0} y={0}>
              {i + 1}
            </T>
            <path d="M-39 23q9 -9 19 0t20 0t20 0t19 0" fill="none" stroke="white" strokeWidth="4" />
          </g>
        </g>
      ))}
      <Turtle x={x(s.x)} y={y(s.row)} />
    </Lab>
  )
}
function Ports() {
  const { s, set, variantNo: n, check } = useLab({ flow: 0, power: 1 })
  const target = [3, 5, 2, 4][n],
    warm = n % 2,
    temps = [11, 11, 14, 17, 20, 23, 25, 25, 22, 18, 15, 12]
  const trace = (side: number, i: number, v: number) => temps.map((t) => t + (side === i ? 1 : -1) * v)
  const read = (i: number) => trace(i, s.flow, s.power),
    goal = (i: number) => trace(i, warm, target)
  return (
    <Lab
      label="同緯度甲港和乙港的年溫曲線，白點是目標觀測值"
      h={390}
      bg="#e7f3fb"
      stats={[
        ['甲港一月', read(0)[0] + ' °C'],
        ['乙港一月', read(1)[0] + ' °C'],
      ]}
      guide="虛構兩港背景氣溫相同。白點是觀測值，彩線是你的方案，暖流和冷流各自讓沿岸升、降同樣度數。"
      panel={
        <>
          <Readout>
            一月觀測　甲 {goal(0)[0]} °C，乙 {goal(1)[0]} °C。讓整年曲線穿過觀測點。
          </Readout>
          <Pick
            name="暖流往哪一港"
            items={['甲港', '乙港']}
            value={s.flow}
            onChange={(flow) => set({ flow })}
          />
          <Slide
            name="洋流影響"
            min={1}
            max={7}
            unit=" °C"
            value={s.power}
            onChange={(power) => set({ power })}
          />
          <Go
            on={() =>
              check(
                s.flow === warm && s.power === target,
                '兩岸接上了！洋流幫熱量搬家，同緯度也能有不同氣候。',
                s.flow !== warm ? '比較兩港觀測，哪裡較暖？' : '兩條線的距離要等於兩港的溫差。',
              )
            }
          >
            連接兩港
          </Go>
        </>
      }
    >
      {[0, 1].map((i) => (
        <Tag x={176 + 308 * i} y={48} w={258} c={i ? blue : tangerine} text="white" key={i}>
          {i ? '乙港' : '甲港'} · {s.flow === i ? '暖' : '冷'}流
        </Tag>
      ))}
      <Plot
        x={60}
        y={109}
        w={540}
        h={207}
        hi={35}
        lines={[read(0), read(1)]}
        paints={[tangerine, blue]}
        labels={temps.map((_, i) => (i % 2 ? '' : i + 1 + '月'))}
      />
      {[0, 1].map((i) => (
        <g key={i}>
          {goal(i).map((t, j) => (
            <circle
              key={j}
              cx={60 + (540 * j) / 11}
              cy={316 - (207 * t) / 35}
              r={6}
              fill="white"
              stroke={i ? blue : tangerine}
              strokeWidth="3"
            />
          ))}
        </g>
      ))}
    </Lab>
  )
}
export default function Sea() {
  const { a } = useGame()
  return a === 'a' ? <Layers /> : a === 'b' ? <Swim /> : <Ports />
}
