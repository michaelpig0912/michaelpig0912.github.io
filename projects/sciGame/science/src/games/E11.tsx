import { Lab, useLab, sun, cx, rad, at, T, Line, Sky, Ball, Readout, Pick, Go } from './lab'
import { Row, Slide, Btn, Hit, useGame } from './core'
import { range, clamp, round } from '../lib/math'
const phases = ['朔', '眉月', '上弦月', '盈凸月', '滿月', '虧凸月', '下弦月', '殘月']
const period = 29.53
const phase = (ang: number) => phases[round((((ang % 360) + 360) % 360) / 45) % 8]
const lit = (ang: number) => round((1 - Math.cos(rad(ang))) * 50)
function Disc({ x, y, ang, r }: { x: number; y: number; ang: number; r: number }) {
  const wax = Math.sin(rad(ang)) >= 0 ? 1 : -1,
    curv = Math.cos(rad(ang))
  const edge = range(89).map((i) => Math.PI * (i / 88 - 0.5))
  const path = [
    ...edge.map((a) => [Math.cos(a) * r, Math.sin(a) * r]),
    ...edge.reverse().map((a) => [curv * Math.cos(a) * r, Math.sin(a) * r]),
  ]
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + wax + ' 1)'}>
      <circle r={r} stroke="#a4b9df" strokeWidth="2" fill="#303856" />
      <polygon points={path.map((p) => p.join(',')).join(' ')} fill="#ffeab7" />
      {[
        [-0.38, -0.44, 0.19],
        [0.4, 0.08, 0.21],
        [0.11, -0.46, 0.12],
        [-0.2, 0.61, 0.17],
        [-0.52, 0.29, 0.1],
      ].map(([u, v, w], i) => (
        <circle key={i} r={w * r} cx={r * u * wax} cy={r * v} fill="#14284a1c" />
      ))}
    </g>
  )
}
function SunBeams({ base = 376 }: { base?: number }) {
  return (
    <g>
      <Sky night base={580} h={base} />
      <circle cx="744" cy={base / 2} r="130" fill="#ffc26a" stroke="#ffdc863b" strokeWidth="25" />
      {range(4).map((i) => (
        <Line x={611} y={107 + i * 50} u={547} v={107 + i * 50} key={i} c="#ffe295" d={4} arrow />
      ))}
      <T x={572} y={62} c="#ffecb9">
        陽光
      </T>
    </g>
  )
}
function Observe() {
  const { s, set, variantNo: n, win, good, fail } = useLab({ i: 0, frame: 0 })
  const first = [2, 1, 3, 6][n],
    target = s.frame === 0 ? first : 8 - first,
    ang = s.i * 45
  const cue = [
    '',
    '右邊亮，少於一半',
    '右半邊亮',
    '右邊亮，超過一半',
    '',
    '左邊亮，超過一半',
    '左半邊亮',
    '左邊亮，少於一半',
  ][target]
  function snap() {
    if (s.i !== target)
      return fail(
        lit(ang) === lit(target * 45) ? '亮面比例相同，方向相反。' : '再轉動月球，對照望遠鏡裡的亮面。',
      )
    if (!s.frame) {
      good('第一張拍好了，第二張要拍亮面相反的月球。')
      set({ frame: 1 })
    } else win('同樣的亮面比例也有兩種位置。由朔到望逐漸變亮，由望回到朔逐漸變暗。')
  }
  return (
    <Lab
      label="從北極上空看地月系統，太陽在右，並列北半球月相示意"
      bg="#1d2545"
      h={380}
      theme="night"
      stats={[
        ['望遠鏡', phases[s.i]],
        ['亮面', lit(ang) + '%'],
        ['照片', s.frame + 1 + ' / 2'],
      ]}
      guide="點選軌道上的圓點。左圖從北極上空俯視，右圖以月球北方朝上，天空中的月亮還可能轉個角度。"
      panel={
        <>
          <Readout>
            {phases[target]}　{cue}
          </Readout>
          <Slide name="繞行格數" max={7} value={s.i} onChange={(i) => set({ i })} />
          <Row>
            <Btn onClick={() => set({ i: (s.i + 7) % 8 })}>前一格</Btn>
            <Btn onClick={() => set({ i: (s.i + 1) % 8 })}>後一格</Btn>
          </Row>
          <Go on={snap}>拍照</Go>
        </>
      }
    >
      <SunBeams base={380} />
      <circle cx="176" cy="189" r="126" stroke="#b1bce2" strokeWidth="3" strokeDasharray="5 7" fill="none" />
      <T x={176} y={24} c="white">
        太空俯視
      </T>
      <Ball x={176} y={189} c="#3182ae" name="地球" r={42} />
      <Line x={252} y={221} u={252} v={157} arrow c="#ede9c8" d={4} />
      {range(8).map((i) => {
        const [x, y] = at(-45 * i, 126, 176, 189)
        return (
          <Hit x={x} y={y} label={'月球位置 ' + i} key={i} active={s.i === i} on={() => set({ i })}>
            <circle
              r={31}
              fill={s.i === i ? '#eca63c' : '#ffffff0d'}
              stroke={s.i === i ? '#ffdfa7' : '#ffffff54'}
              strokeWidth="2"
            />
            {i === s.i ? (
              <Disc x={0} y={0} ang={90} r={24} />
            ) : (
              <T x={0} y={0} c="white">
                {i}
              </T>
            )}
          </Hit>
        )
      })}
      <rect x="349" y="61" width="176" height="257" rx="24" fill="#0d1e42" stroke="#a6bce6" strokeWidth="3" />
      <Disc x={437} y={188} r={72} ang={ang} />
      <T x={437} y={96} c="white">
        地面觀測
      </T>
      <T x={437} y={284} c="#fbe7ba">
        {lit(ang)}%
      </T>
    </Lab>
  )
}
function Shadows() {
  const { s, set, win, good, variantNo: n, fail } = useLab({ side: 1, off: 2, i: 0 })
  const setlist = [0, 1, 2].map((i) => (i + n) % 3),
    job = setlist[s.i],
    meet = !s.off
  const x = s.side ? 126 : 477,
    dy = s.off * 44,
    y = 189 + dy
  const output = meet ? (s.side ? '月食' : '日食') : s.side ? '普通滿月' : '普通朔'
  function go() {
    if (s.side !== Number(job !== 0)) return fail('先找出誰應該站在中間，陽光從右邊來。')
    if (meet !== (job !== 2))
      return fail(job === 2 ? '影子還蓋住月球，讓兩者錯開。' : '影子還沒碰到，移近軌道交點。')
    if (s.i === 2) win('三張都洗好了。朔或望遇上軌道交點附近的對齊，才可能發生食。')
    else {
      good(output + '已收錄，換下一張。')
      set({ i: s.i + 1 })
    }
  }
  return (
    <Lab
      label="從黃道側面看地球、投影及月球高度偏移的簡化模型"
      h={380}
      theme="night"
      stats={[
        ['現場', output],
        ['底片', s.i + 1 + ' / 3'],
      ]}
      guide="這是從側面看的影子示意，大小與偏移均有放大。月球軌道傾斜，大多數朔與望會從影子旁邊經過。"
      panel={
        <>
          <Readout>排演　{['日食', '月食', '普通滿月'][job]}</Readout>
          <Pick
            name="月球方位"
            items={['朔 · 靠太陽', '望 · 背太陽']}
            value={s.side}
            onChange={(side) => set({ side })}
          />
          <Slide name="離開交點的偏移" min={-2} max={2} value={s.off} onChange={(off) => set({ off })} />
          <Go on={go}>收藏底片</Go>
        </>
      }
    >
      <SunBeams base={380} />
      <Line x={28} y={189} u={537} v={189} c="#ffffff75" dash="5 6" />
      <path d="M301 160L0 173V205L301 218Z" fill="#130f28c9" />
      {!s.side && (
        <path d={'M477 ' + (y - 13) + 'L252 ' + (y - 6) + 'v12L477 ' + (y + 13) + 'Z'} fill="#130f28d9" />
      )}
      <Ball r={31} x={301} y={189} c="#349cb4" />
      <circle
        cx={x}
        cy={y}
        r={16}
        stroke="#f4dcac"
        strokeWidth="2"
        fill={s.side && meet ? '#cb6142' : '#fbe3a7'}
      />
      <Line x={x} y={y + 20} u={x} v={y + 30} c="white" />
      <T x={x} y={y + 49} c="white">
        月球
      </T>
      <T x={301} y={247} c="white">
        地球
      </T>
    </Lab>
  )
}
function MissingDay() {
  const { s, set, check, variantNo: n } = useLab({ d: 0 })
  const base = (n % 2 ? period : period / 2) - [3, 4, 7, 4.5][n],
    d = [5, 6, 4, 7][n],
    ang = (i: number) => (360 * (i + base)) / period
  const day = (i: number) => '第 ' + (i + 1) + ' 晚'
  return (
    <Lab
      label="月相影像卷軸，首尾兩張固定，可轉動中間的月相"
      h={358}
      theme="night"
      stats={[
        ['目前', day(s.d)],
        ['影像', phase(ang(s.d))],
        ['亮面', lit(ang(s.d)) + '%'],
      ]}
      guide="每格經過一個晚上。相鄰兩次朔平均相隔約 29.53 天。對照亮面朝向和比例，找出失去日期的那張照片。"
      panel={
        <>
          <Readout>
            失物線索　亮面約占 {lit(ang(d))}%，{Math.sin(rad(ang(d))) > 0 ? '右' : '左'}
            側亮。它在這十一晚中的哪一天？
          </Readout>
          <Slide name="推進晚數" max={10} value={s.d} onChange={(v) => set({ d: v })} />
          <Pick
            name="比對兩側"
            items={['退一晚', '進一晚']}
            value={-1}
            onChange={(i) => set({ d: clamp(s.d + (i ? 1 : -1), 0, 10) })}
          />
          <Go
            on={() =>
              check(
                s.d === d,
                '補拍成功！' + day(d) + '看見的是' + phase(ang(d)) + '，約亮 ' + lit(ang(d)) + '%。',
                Math.sin(rad(ang(d))) * Math.sin(rad(ang(s.d))) < 0
                  ? '這張亮面方向相反。'
                  : '試著讓亮面再' + (lit(ang(d)) > lit(ang(s.d)) ? '大' : '小') + '一點。',
              )
            }
          >
            接上底片
          </Go>
        </>
      }
    >
      <Sky night base={560} h={358} />
      {[0, s.d, 10].map((i, k) => (
        <g key={k} transform={cx(116 + k * 214, 141)}>
          <rect
            x="-94"
            y="-114"
            width="188"
            height="235"
            rx="16"
            fill="#192245"
            stroke={k === 1 ? sun : '#6876b4'}
            strokeWidth="5"
          />
          <T x={0} y={-86} c="white">
            {day(i)}
          </T>
          <Disc x={0} y={0} ang={ang(i)} r={66} />
          <T x={0} y={91} c="#fff4c9">
            {lit(ang(i))}%
          </T>
        </g>
      ))}
      {range(11).map((i) => (
        <Hit
          x={50 + i * 56}
          y={311}
          label={'移到' + day(i)}
          active={s.d === i}
          key={i}
          on={() => set({ d: i })}
        >
          <rect x="-24" y="-27" width="48" height="54" rx="8" fill={i === s.d ? sun : '#efeaff'} />
          <T x={0} y={0}>
            {i + 1}
          </T>
        </Hit>
      ))}
    </Lab>
  )
}
export default function Moon() {
  const { a } = useGame()
  return a === 'a' ? <Observe /> : a === 'b' ? <Shadows /> : <MissingDay />
}
