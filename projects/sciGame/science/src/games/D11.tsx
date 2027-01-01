import {
  Lab,
  useLab,
  ink,
  teal,
  blue,
  tangerine,
  sun,
  cx,
  changeAt,
  Tag,
  Line,
  Sky,
  Ocean,
  Readout,
  Pick,
  Go,
} from './lab'
import { Row, Slide, Btn, useGame } from './core'
import { range, round } from '../lib/math'
function Crane() {
  const { s, set, variantNo: n, check, fail } = useLab({ depth: 0, tension: 0, tick: false })
  const W = [420, 500, 380, 460][n],
    V = 20 + 2 * n,
    sub = (V * s.depth) / 100,
    b = sub * 10
  const y = 65 + s.depth * 1.52
  return (
    <Lab
      label="吊車垂下的貨箱逐漸浸入水中，浮力箭頭跟著排水量長大"
      bg="#c1e9ef"
      theme="sky"
      h={383}
      stats={[
        ['重量', W + ' N'],
        ['排水量', round(sub, 1) + ' L'],
        ['浮力', round(b, 1) + ' N'],
      ]}
      guide="淡水每排開 1 L 約受到 10 N 浮力。暫停下放，讓貨物在水中保持靜止。"
      panel={
        <>
          <Readout>貨物體積 {V} L。先完全沉入水，再標出使貨物保持靜止的拉力。</Readout>
          <Slide
            name="浸入比例"
            max={100}
            step={10}
            value={s.depth}
            unit="%"
            onChange={(depth) => set({ depth, tick: false })}
          />
          <Slide
            name="吊索拉力"
            value={s.tension}
            max={500}
            step={10}
            unit=" N"
            onChange={(tension) => set({ tension, tick: false })}
          />
          <Go
            on={() => {
              if (s.depth !== 100) return fail('貨箱還沒完全沒入水中。')
              set({ tick: true })
              check(
                W === s.tension + b,
                '貨物穩穩停住。下沉的貨也會受到浮力，吊索只要補上差額。',
                W > s.tension + b ? '貨物還會往下，增加吊索拉力。' : '向上的力太大，貨物會被拉起來。',
              )
            }}
          >
            鬆開煞車測試
          </Go>
        </>
      }
    >
      <Sky base={205} h={383} />
      <Ocean y={217} h={383} />
      <rect x="211" y="9" width="182" height="28" fill={ink} rx="9" />
      <Line x={302} y={32} u={302} v={y} d={6} />
      <rect x={217} y={y} width={170} height={152} fill="#d4975e" stroke={ink} strokeWidth="5" rx="9" />
      <path d={'M220 ' + y + 'l164 152M384 ' + y + 'l-164 152'} stroke="#895737" strokeWidth="8" />
      <rect x="217" y={217} width={170} height={s.depth * 1.52} fill="#0f98c45a" />
      <Tag x={302} y={y + 76}>
        {V} L
      </Tag>
      {[
        [111, W, tangerine, '重力'],
        [483, s.tension, teal, '拉力'],
        [580, b, blue, '浮力'],
      ].map(([x, value, color, txt], i) => (
        <g key={i}>
          <Line
            x={Number(x)}
            y={198}
            u={Number(x)}
            v={198 + Number(value) * (i ? -0.29 : 0.29)}
            c={String(color)}
            arrow
            d={8}
          />
          <Tag x={Number(x)} y={i ? 36 : 116} w={87} z={19}>
            {txt}
          </Tag>
        </g>
      ))}
    </Lab>
  )
}
function Boat() {
  const {
    s,
    set,
    variantNo: n,
    a,
    check,
    fail,
    good,
  } = useLab({ cargo: 0, predict: 0, mode: 0, seen: [false, false], vol: [0, 0], dock: false })
  const A = a === 'a',
    count = 4 + n,
    load = A ? s.cargo : 3 + n,
    mass = A ? 20 + load * 5 : 41 * (1 + n),
    density = s.mode ? 1.025 : 1,
    volume = mass / density,
    area = A ? 20 : (41 * (1 + n)) / 2,
    draft = volume / area,
    red = (20 + count * 5) / 20 + 0.1
  const deck = 210 + draft * 43 - 159
  function mark() {
    if (A) {
      if (load !== count)
        return fail(load < count ? '貨物還不夠，把黃色貨箱搬上來。' : '已超過紅線，少放一箱。')
      set({ dock: true })
      check(
        Math.abs(s.predict - draft) < 0.05,
        '順利過港！裝多一箱就要多排開一些水。',
        '把排水體積除以底面積，看看水深多少。',
      )
      return
    }
    if (Math.abs(s.vol[s.mode] - volume) > 0.05)
      return fail('用總質量除以液體密度。浮起時排開的水和船一樣重。')
    if (s.seen[1 - s.mode]) check(true, '兩次浮力相同。海水比較密，排開的體積小一點。', '')
    else {
      set({ seen: changeAt(s.seen, s.mode, true), mode: 1 - s.mode })
      good('一段水域通過了，換一種水再試。')
    }
  }
  return (
    <Lab
      label="貨物上船後船底往下移動，船舷標出紅線、實際水線與預測線"
      theme="sky"
      h={391}
      stats={[
        ['船與貨', mass + ' t'],
        ['水密度', density + ' t/m³'],
        [A ? '排水體積' : '浮力約', A ? volume + ' m³' : mass * 10 + ' kN'],
      ]}
      guide={
        A
          ? '船殼 20 t，每箱 5 t，浸水部分以底面積 20 m² 的直壁船體近似。橘線是你的預報。'
          : '比較同一艘船。海水密度設為 1.025 t/m³，重力加速度取 10 m/s²。'
      }
      panel={
        <>
          <Readout>
            {A
              ? '至少載 ' +
                count * 5 +
                ' t 的貨，吃水深度不能超過 ' +
                round(red, 2) +
                ' m。最後把橘線和實際水面對齊。'
              : '從淡水出發，保留同樣的貨物，預報淡水與海水的排水體積。'}
          </Readout>
          {A ? (
            <>
              <Slide name="貨箱" max={9} value={s.cargo} onChange={(cargo) => set({ cargo })} unit=" 箱" />
              <Row>
                <Btn disabled={s.cargo === 0} onClick={() => set({ cargo: s.cargo - 1 })}>
                  搬下一箱
                </Btn>
                <Btn disabled={s.cargo === 9} onClick={() => set({ cargo: s.cargo + 1 })}>
                  搬上一箱
                </Btn>
              </Row>
              <Slide
                name="預報吃水"
                value={s.predict}
                max={3.5}
                step={0.05}
                unit=" m"
                onChange={(predict) => set({ predict })}
              />
            </>
          ) : (
            <>
              <Pick
                name="水域"
                items={['淡水', '海水'].map((v, i) => v + (s.seen[i] ? ' ✓' : ''))}
                value={s.mode}
                onChange={(mode) => set({ mode })}
              />
              <Slide
                name="預報體積"
                max={180}
                value={s.vol[s.mode]}
                unit=" m³"
                onChange={(v) =>
                  set({ vol: changeAt(s.vol, s.mode, v), seen: changeAt(s.seen, s.mode, false) })
                }
              />
            </>
          )}
          <Go on={mark}>{A ? '出航' : '記下預報'}</Go>
        </>
      }
    >
      <Sky base={264} h={391} />
      <Ocean y={210} h={391} />
      <g transform={cx(83, deck)}>
        <g transform="scale(1 .67)">
          <rect x="23" y="-91" width="107" height="106" rx="6" fill="#fff9da" stroke={ink} strokeWidth="4" />
          <path d="M13 -89H141M52 -90V-122H72V-90" fill={tangerine} stroke={ink} strokeWidth="9" />
          {range(3).map((i) => (
            <rect key={i} x={32 + i * 32} y={-69} width="25" height="31" rx="4" fill={blue} />
          ))}
        </g>
        {range(load).map((i) => (
          <g key={i} transform={cx(171 + (i % 4) * 76, -33 - Math.floor(i / 4) * 35)}>
            <rect width="73" height="31" rx="4" fill={sun} stroke="#8d6235" strokeWidth="3" />
            <Line x={14} y={4} u={14} v={26} c="#99693d" />
            <Line x={59} y={4} u={59} v={26} c="#99693d" />
          </g>
        ))}
        <path d="M0 0H505L491 159H21Z" fill="#efe5c9" stroke={ink} strokeWidth="5" />
        <rect x={17} y={159 - draft * 43} width={474} height={draft * 43} fill="#56acc4ac" />
        {range(7).map((i) => (
          <Line key={i} x={390} y={159 - i * 21.5} u={i % 2 ? 415 : 439} v={159 - i * 21.5} c={ink} d={2} />
        ))}
        {A && (
          <>
            <Line x={41} y={159 - red * 43} u={471} v={159 - red * 43} d={5} c="#b93a38" />
            <Line
              x={19}
              y={159 - s.predict * 43}
              u={480}
              v={159 - s.predict * 43}
              c="#e5850f"
              d={5}
              dash="10 7"
            />
          </>
        )}
      </g>
      <Tag x={532} y={29} w={186} c={ink} text="white">
        小島號　{mass} t
      </Tag>
      <Line x={20} y={210} u={635} v={210} c="#007492" d={4} />
      <Tag x={332} y={362} w={364}>
        {A
          ? draft > red
            ? '船舷超出紅線'
            : '貨重 ' + load * 5 + ' t · 紅線內'
          : (s.mode ? '海水' : '淡水') + '　吃水 ' + round(draft, 3) + ' m'}
      </Tag>
    </Lab>
  )
}
export default function Ship() {
  return useGame().a === 'c' ? <Crane /> : <Boat />
}
