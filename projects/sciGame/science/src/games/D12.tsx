import { floorOrders, slideBox, hydraulic } from '../model/handling'
import { Lab, useLab, ink, teal, blue, tangerine, cx, T, Tag, Line, Sky, Readout, Pick, Go } from './lab'
import { Slide, Btn, useTick, useGame } from './core'
import { range, round } from '../lib/math'
function Floor() {
  const { s, set, variantNo: n, check, fail } = useLab({ f: 3, pad: 0, time: 0, run: false })
  const resist = [2, 4, 6][s.pad],
    goal = floorOrders[n]
  const t = s.time / 5,
    { a, x, speed, end, friction } = slideBox(s.f, resist, t)
  useTick(s.run, 90, () => {
    const next = s.time + 1
    set({ time: next, run: next < Math.ceil(end * 5) && x <= 24 })
  })
  function move() {
    set({ time: 0, run: true })
  }
  const reset = { time: 0, run: false }
  return (
    <Lab
      label="兩秒推力後放手，箱子受到摩擦逐漸停下"
      bg="#e7eff6"
      theme="sky"
      h={360}
      stats={[
        ['位置', round(x, 2) + ' m'],
        ['速度', round(speed, 2) + ' m/s'],
        ['時間', t.toFixed(1) + ' s'],
      ]}
      guide="箱子質量為 2 kg。只有推力大於最大靜摩擦力才會滑動，前兩秒維持推力，之後只受水平摩擦。"
      panel={
        <>
          <Readout>
            停在 {goal} ± 0.3 m 內。這塊底墊的靜摩擦上限 {resist + 1} N，滑動時摩擦力 {resist} N。
          </Readout>
          <Pick
            name="底墊"
            items={['光滑', '普通', '粗糙']}
            value={s.pad}
            onChange={(pad) => set({ pad, ...reset })}
          />
          <Slide name="推力" min={1} max={12} unit=" N" value={s.f} onChange={(f) => set({ f, ...reset })} />
          <Btn onClick={move} disabled={s.run}>
            推兩秒
          </Btn>
          <Go
            disabled={s.time === 0 || s.run}
            on={() =>
              a === 0
                ? fail('沒推動！靜摩擦和你的推力平衡了。')
                : check(
                    Math.abs(x - goal) <= 0.301,
                    '停在格子裡了。放手以後，摩擦力讓箱子慢慢停下。',
                    x > goal ? '衝過頭了，換粗一點的底墊或減小推力。' : '還差一段，試著減少摩擦或加大推力。',
                  )
            }
          >
            停車檢查
          </Go>
        </>
      }
    >
      <rect y="217" width="660" height="143" fill="#bd9c7d" />
      <rect y="208" width="660" height="22" fill={['#96c3c8', '#c1c4b4', '#877b68'][s.pad]} />
      {range(13).map((j) => (
        <g key={j}>
          <Line x={54 + j * 46} y={229} u={54 + j * 46} v={247} c="white" d={3} />
          <T x={54 + j * 46} y={269} z={17}>
            {j * 2}
          </T>
        </g>
      ))}
      <rect
        x={54 + goal * 23 - 36}
        y={105}
        width="72"
        height="103"
        rx="7"
        stroke={teal}
        strokeWidth="5"
        strokeDasharray="8 7"
        fill="#6bd9bf30"
      />
      <Tag x={54 + goal * 23} y={70} w={127} c={teal} text="white">
        {goal} m
      </Tag>
      <g transform={cx(Math.min(615, 54 + 23 * x), 0)}>
        <rect x="-32" y="139" width="64" height="66" rx="7" fill="#f6bf67" stroke={ink} strokeWidth="4" />
        <path d="M-29 140L29 202M-29 202L29 140" stroke="#98623d" fill="none" strokeWidth="5" />
        {t < 2 && <Line x={0} y={125} u={s.f * 9} v={125} arrow c={blue} d={6} />}
        {friction > 0 && (
          <Line x={0} y={!a ? 125 : 201} u={-friction * 9} v={!a ? 125 : 201} arrow c={tangerine} d={6} />
        )}
      </g>
      <Tag x={330} y={320} w={211}>
        {x > 24 ? '滑出跑道' : s.run ? (t < 2 ? '推進中' : '放手滑行') : s.time ? '已停下' : '起點待命'}
      </Tag>
    </Lab>
  )
}
function Lift() {
  const { s, set, variantNo: n, check, fail } = useLab({ index: 0, force: 0, stroke: 0 })
  const ratio = [2, 4, 5, 8][s.index],
    weight = 200 + 40 * n,
    min = weight / 5,
    H = 8 + n,
    { capacity: output, actual, height: h } = hydraulic(ratio, weight, s.force, s.stroke),
    travel = actual * 1.8,
    y = 197 - 4 * h,
    half = 45 * Math.sqrt(ratio)
  return (
    <Lab
      label="密閉油壓台兩邊的活塞連通，右側平台升高"
      theme="sky"
      bg="#e1f0f0"
      stats={[
        ['可提供推力', output + ' N'],
        ['貨物高度', round(h, 2) + ' cm'],
        ['面積比', '1 ∶ ' + ratio],
      ]}
      guide="橘色虛線標示推力不足時的預設行程。兩端壓力變化相同，施力乘上面積比得到負載能力。行程由排開的液體體積決定，圖面高度經過縮放。"
      panel={
        <>
          <Readout>
            將 {weight} N 零件抬高 {H} cm。小活塞 10 cm²，大活塞任選，手把最多 {min} N、60 cm。
          </Readout>
          <Pick
            name="大活塞面積"
            items={['20 cm²', '40 cm²', '50 cm²', '80 cm²']}
            value={s.index}
            onChange={(index) => set({ index })}
          />
          <Slide name="手把推力" max={min} value={s.force} unit=" N" onChange={(force) => set({ force })} />
          <Slide
            name="手把行程"
            max={60}
            unit=" cm"
            value={s.stroke}
            onChange={(stroke) => set({ stroke })}
          />
          <Go
            on={() =>
              output < weight
                ? fail('負載能力不夠，再調整推力或活塞面積比。')
                : check(
                    Math.abs(h - H) < 0.01,
                    '成功到站。省下的力，換成了更長的按壓距離。',
                    h < H ? '大活塞每升高一點，需要小活塞送入更多液體。' : '升得太高，縮短手把行程。',
                  )
            }
          >
            送往平台
          </Go>
        </>
      }
    >
      <path
        d={'M100 81V293H' + (464 + half) + 'V64 M193 81V233H' + (464 - half) + 'V64'}
        fill="none"
        stroke={ink}
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d={'M104 ' + (97 + travel) + 'H190V236H' + (467 - half) + 'V' + y + 'H' + (461 + half) + 'V290H104Z'}
        fill="#56b3cf"
      />
      {output < weight && s.stroke > 0 && (
        <>
          <Line
            x={95}
            y={97 + s.stroke * 1.8}
            u={199}
            v={97 + s.stroke * 1.8}
            c={tangerine}
            d={5}
            dash="7 6"
          />
          <T x={273} y={64} z={18}>
            負載未動
          </T>
        </>
      )}
      <rect x="99" y={83 + travel} width="98" height="20" rx="4" fill={blue} />
      <rect x="136" y={34 + travel} width="20" height="49" fill={ink} />
      <rect x="102" y={28 + travel} width="88" height="15" rx="5" fill={tangerine} />
      <rect x={460 - half} y={y - 13} width={8 + half * 2} height="20" rx="5" fill={teal} />
      <rect x="384" y={y - 88} width="162" height="75" rx="8" fill="#e09548" stroke={ink} strokeWidth="4" />
      <T x={465} y={y - 53}>
        {weight} N
      </T>
      <Line x={316} y={193 - H * 4} u={616} v={193 - H * 4} c={tangerine} dash="6 6" d={3} />
      <Tag x={152} y={317}>
        10 cm²
      </Tag>
      <Tag x={474} y={317}>
        {10 * ratio} cm²
      </Tag>
    </Lab>
  )
}
function Air() {
  const { s, set, variantNo: n, check } = useLab({ p: 0, load: 0 })
  const station = [1, 0, 2, 1][n],
    goal = [8, 6.25, 10, 5][n],
    outside = [100, 90, 75][s.p],
    pressure = outside + s.load,
    volume = 1000 / pressure,
    base = 279 - volume * 15
  const labels = ['港口', '山腰', '山頂']
  return (
    <Lab
      label="大氣與配重壓在密閉氣墊上，溫度固定"
      theme="sky"
      stats={[
        ['外界', outside + ' kPa'],
        ['總壓力', pressure + ' kPa'],
        ['體積', round(volume, 2) + ' L'],
      ]}
      panel={
        <>
          <Readout>
            到{labels[station]}取貨，讓氣墊保持 {goal} L。原來在 100 kPa 時有 10 L，溫度不變。
          </Readout>
          <Pick name="站點" items={labels} value={s.p} onChange={(p) => set({ p })} />
          <Slide
            name="配重增加壓力"
            max={120}
            step={5}
            unit=" kPa"
            value={s.load}
            onChange={(load) => set({ load })}
          />
          <Go
            on={() =>
              check(
                s.p === station && Math.abs(volume - goal) < 0.01,
                '定溫下，壓力和體積的乘積仍是 1000 kPa·L。',
                s.p !== station
                  ? '取貨地點不對。'
                  : volume > goal
                    ? '氣墊太大，還可以增加配重。'
                    : '壓得太扁，減少配重。',
              )
            }
          >
            校準氣墊
          </Go>
        </>
      }
    >
      <Sky base={272} h={350} />
      <rect
        x="154"
        y={base}
        width="352"
        height={279 - base}
        rx="23"
        fill="#c1edfc"
        stroke={blue}
        strokeWidth="4"
      />
      {range(48).map((i) => (
        <circle
          key={i}
          cx={171 + ((i * 57) % 316)}
          cy={base + 13 + (((i * 23) % 48) / 48) * (254 - base)}
          r="5"
          fill="#398aaa"
        />
      ))}
      <rect x="128" y={base - 12} width="404" height="20" rx="8" fill={ink} />
      <Tag x={330} y={base - 33} w={211} c={tangerine} text="white">
        額外 {s.load} kPa
      </Tag>
      {range(5).map((i) => (
        <Line
          key={i}
          x={176 + i * 75}
          y={16}
          u={176 + i * 75}
          v={Math.max(24, base - 62)}
          c={blue}
          d={4}
          arrow
        />
      ))}
      <Tag x={331} y={311} w={292}>
        體積 {round(volume, 2)} L
      </Tag>
    </Lab>
  )
}
export default function AirLift() {
  const a = useGame().a
  return a === 'a' ? <Floor /> : a === 'b' ? <Lift /> : <Air />
}
