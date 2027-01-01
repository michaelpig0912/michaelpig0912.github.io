import {
  Lab,
  useLab,
  Line,
  ink,
  tangerine,
  sun,
  colors,
  cx,
  changeAt,
  T,
  Tag,
  Sky,
  Ocean,
  Readout,
  Pick,
  Go,
} from './lab'
import { Slide, Btn, Hit, useGame } from './core'
import { clamp, sum, round } from '../lib/math'
function Tower({ x, y, k = 1 }: { x: number; y: number; k?: number }) {
  return (
    <g transform={cx(x, y, 0, k)} stroke={ink} strokeWidth="5" strokeLinejoin="round" fill="none">
      <path d="M-27 127L-9 0H9L27 127M-37 12H37M-39 47H39M-18 66L22 108M18 66L-22 108M-11 12L17 65M11 12L-17 65" />
      <path d="M-32 13V26M32 13V26M-34 47V61M34 47V61" stroke={tangerine} strokeWidth="9" />
    </g>
  )
}
function Transmission() {
  const { a, s, set, variantNo: n, check, fail } = useLab({ up: 1, down: 1, path: 0, area: 1 })
  const A = a === 'a',
    tier = [2, 4, 5, 8][n],
    I = A ? 100 / s.up : [5, 6, 4, 7][n],
    lines = [
      [12, 8],
      [8, 10],
      [15, 9],
      [9, 12],
    ][n],
    length = lines[s.path]
  const factor = [2, 1],
    cost = length * (s.area + factor[s.path]),
    budget = [41, 40, 45, 48][n],
    res = A ? [0.18, 0.68, 0.92, 0.99][n] : length / s.area
  const heat = I ** 2 * res,
    power = 10000 - heat,
    goal = 10000 - (10000 * [0.18, 0.68, 0.92, 0.99][n]) / tier ** 2
  const output = (100 * s.up - I * res) / s.down
  const maxLoss = [51, 96, 36, 149][n]
  const wire = A ? 1 : s.area
  return (
    <Lab
      label="高低壓輸電模型，電流和線路損失跟著變動"
      theme="sky"
      h={385}
      stats={
        A
          ? [
              ['線路電流', round(I, 1) + ' A'],
              ['送到港口', round(power, 1) + ' W'],
              ['港口電壓', round(output, 1) + ' V'],
            ]
          : [
              ['電阻', round(res, 2) + ' Ω'],
              ['線路損耗', round(heat, 1) + ' W'],
              ['材料費', cost + ' / ' + budget],
            ]
      }
      guide={
        A
          ? '理想變壓器，固定送出 10 kW。線路電流等於送出功率除以輸電電壓。線損＝電流² × 線阻，末端電壓會下降。'
          : '相同導線材料，截面加倍電阻減半。線阻用長度除以截面格數，費用還包含路線的搭建成本。'
      }
      panel={
        <>
          {A ? (
            <>
              <Readout>
                起點 100 V，線阻 {res} Ω，兩站合計只有 {2 * tier} 格設備，每一倍各占一格。港口需要 94～100 V
                和至少 {round(goal, 1)} W。
              </Readout>
              <Slide
                name="發電端升壓"
                min={1}
                max={8}
                unit=" 倍"
                value={s.up}
                onChange={(up) => set({ up })}
              />
              <Slide
                name="港口降壓"
                min={1}
                max={8}
                unit=" 倍"
                value={s.down}
                onChange={(down) => set({ down })}
              />
              <Go
                on={() =>
                  s.up + s.down > 2 * tier
                    ? fail('兩站設備合計超過額度。調低倍率再試。')
                    : check(
                        power >= goal - 0.001 && output >= 94 && output <= 100,
                        '送電成功！同功率下先升壓能減小電流，港口再把電壓降下來。',
                        power < goal - 0.001
                          ? '線上熱掉太多功率，提高輸電電壓看看。'
                          : output > 100
                            ? '電壓太高，港口還要多降一些。'
                            : '到港電壓太低，試著減少降壓倍率。',
                      )
                }
              >
                接上港口
              </Go>
            </>
          ) : (
            <>
              <Readout>
                固定電流 {I} A。讓損耗不超過 {maxLoss} W，材料額度 {budget} 點。
              </Readout>
              <Pick
                name="路線"
                items={['山線 ' + lines[0] + ' 段', '海線 ' + lines[1] + ' 段']}
                value={s.path}
                onChange={(path) => set({ path })}
              />
              <Slide
                name="導線截面"
                min={1}
                max={5}
                value={s.area}
                unit=" 格"
                onChange={(area) => set({ area })}
              />
              <Go
                on={() =>
                  check(
                    cost <= budget && heat <= maxLoss,
                    '完工！短路徑和較粗的線都能降低電阻，施工費則得一起考量。',
                    cost > budget ? '材料不夠。縮短路線或減小截面。' : '線損超過額度，想辦法降低電阻。',
                  )
                }
              >
                鋪設電網
              </Go>
            </>
          )}
        </>
      }
    >
      <Sky base={264} h={385} snow={s.path === 0} />
      {!A && s.path === 1 && <Ocean y={236} h={385} />}
      <g stroke={ink} strokeWidth="4">
        <rect x="15" y="193" width="137" height="86" rx="9" fill="#eddeab" />
        <path d="M16 194L56 160V193L99 160V193L149 160V193Z" fill="#d8824c" />
        <path d="M512 276V186L576 139L638 186V276Z" fill="#fee1ac" />
        <path d="M499 190L575 134L648 190" stroke="#9d5741" strokeWidth="15" fill="none" />
      </g>
      <T x={83} y={233}>
        發電站
      </T>
      <T x={574} y={233}>
        港口
      </T>
      {[215, 444].map((x) => (
        <Tower key={x} x={x} y={102} />
      ))}
      <path
        d="M91 168Q127 108 215 119Q330 167 444 119Q507 108 563 144"
        stroke={ink}
        strokeWidth={2 + wire * 2.1}
        fill="none"
      />
      <path
        className="flow"
        d="M91 168Q127 108 215 119Q330 167 444 119Q507 108 563 144"
        stroke={sun}
        strokeWidth="3"
        strokeDasharray="8 22"
        fill="none"
      />
      <Tag x={330} y={51} w={353}>
        {A ? '輸電 ' + 100 * s.up + ' V' : (s.path ? '海線' : '山線') + ' · 長 ' + length + ' 段'}
      </Tag>
      <Tag x={330} y={236} w={223} c={ink} text="white">
        線損 {round(heat, 1)} W
      </Tag>
      <rect x="33" y="322" width="594" height="29" rx="7" fill="#1e3e53" />
      <rect
        x="33"
        y="322"
        width={594 * clamp(heat / (A ? 10000 : maxLoss * 2))}
        height="29"
        fill="#f88d52"
        rx="7"
      />
      {!A && <Line x={330} u={330} y={317} v={360} c="white" d={4} />}
      <Tag x={330} y={298} w={260} h={35} z={18}>
        {A ? '橘色 · 損失占送出電力' : '橘色 · 線損上限在中線'}
      </Tag>
    </Lab>
  )
}
function Shift() {
  const { s, set, variantNo: n, check } = useLab({ night: [false, false, false] })
  const jobs = [
      [2, 4, 6],
      [3, 6, 5],
      [3, 2, 5],
      [7, 3, 6],
    ][n],
    a = 8 + 2 * n,
    b = 4 + 2 * n
  const moved = sum(jobs.filter((_, i) => s.night[i])),
    base = a + sum(jobs),
    amps = [base - moved, b + moved],
    unit = (base + b) / 2,
    loss = sum(amps.map((v) => v * v)),
    target = unit * unit * 2
  const change = (i: number) => set({ night: changeAt(s.night, i, !s.night[i]) })
  return (
    <Lab
      label="點選待送貨車，把三份可移動的電力需求分配到白天與夜晚"
      h={395}
      theme="night"
      bg="#173657"
      stats={[
        ['日班電流', amps[0] + ' A'],
        ['夜班電流', amps[1] + ' A'],
        ['兩班線損', loss + ' Wh'],
      ]}
      guide="兩個時段各一小時，送出電壓保持 100 V，線阻 1 Ω。每班線損等於電流平方乘以電阻和時間。"
      panel={
        <>
          <Readout>
            日班固定 {a} A，夜班固定 {b} A。把車次調到兩班總線損只剩 {target} Wh。
          </Readout>
          {jobs.map((j, i) => (
            <Btn key={i} active={s.night[i]} onClick={() => change(i)}>
              {j} A 貨車改派{s.night[i] ? '日班' : '夜班'}
            </Btn>
          ))}
          <Go
            on={() =>
              check(
                loss === target,
                '送出的電能不變，兩班電流拉平就能壓低線損。',
                amps[0] > amps[1] ? '白天太忙了，送幾車到夜班。' : '夜班反而更擠，平分看看。',
              )
            }
          >
            確認班表
          </Go>
        </>
      }
    >
      {[0, 1].map((i) => (
        <g key={i} transform={cx(0, 195 * i)}>
          <rect y="1" width="660" height="193" fill={i ? '#33436b' : '#ffebbd'} />
          <Tag x={99} y={41} w={133}>
            {i ? '夜班' : '日班'}
          </Tag>
          <Tag x={492} y={41} w={266}>
            線損 {amps[i] ** 2} Wh
          </Tag>
          <rect x="23" y="149" width="614" height="19" fill="#596776" rx="7" />
          {jobs.map((v, j) =>
            Number(s.night[j]) !== i ? null : (
              <Hit x={129 + 195 * j} y={109} key={j} label={'移動 ' + v + ' A'} on={() => change(j)}>
                <rect
                  x="-70"
                  y="-32"
                  width="103"
                  height="58"
                  rx="5"
                  fill="#fffaf0"
                  stroke={ink}
                  strokeWidth="4"
                />
                <path d="M33 26V-17H62L77 0V26Z" stroke={ink} fill={colors[j]} strokeWidth="4" />
                <circle cx="-43" cy="28" r="13" fill={ink} />
                <circle cx="51" cy="28" r="13" fill={ink} />
                <T x={-18} y={-3}>
                  {v} A
                </T>
              </Hit>
            ),
          )}
        </g>
      ))}
    </Lab>
  )
}
export default function Grid() {
  return useGame().a === 'c' ? <Shift /> : <Transmission />
}
