import { Lab, useLab, ink, blue, tangerine, T, Tag, Line, Plot, Ball, Readout, Go } from './lab'
import { Row, Slide, Btn, useGame } from './core'
import { range, clamp, round } from '../lib/math'
function Phase() {
  const { variantNo: n, s, set, good, win, fail } = useLab({ heat: -1, lap: 0 })
  const phase = s.heat < 0 ? 0 : s.heat < 2 ? 1 : s.heat < 12 ? 2 : s.heat < 16 ? 3 : 4
  const temp =
    s.heat < 0
      ? s.heat * 10
      : s.heat < 2
        ? 0
        : s.heat < 12
          ? (s.heat - 2) * 10
          : s.heat < 16
            ? 100
            : 100 + 10 * (s.heat - 16)
  const order = [
      [2, 4, 0],
      [4, 2, 0],
      [2, 0, 4],
      [4, 0, 2],
    ][n],
    names = ['冰', '冰和水', '水', '水和水蒸氣', '水蒸氣']
  const target = order[s.lap]
  function snapshot() {
    if (phase !== target) return fail('這張是「' + names[phase] + '」。再調整到下一張指定的狀態。')
    if (s.lap === 2) win('三張都留住了。狀態變了，粒子數量還是相同。')
    else {
      set({ lap: s.lap + 1 })
      good('拍到了！看下一張要的是什麼。')
    }
  }
  return (
    <Lab
      label="常壓下水粒子的固、液、氣分布與加熱圖"
      theme="sky"
      stats={[
        ['溫度', temp + ' °C'],
        ['狀態', names[phase]],
        ['粒子', 30],
      ]}
      guide="橫軸是輸入或移走的熱量，縱軸是溫度。平臺區可同時看到兩種狀態。"
      panel={
        <>
          <Readout>
            拍攝順序　
            {order.map((v, i) => (i < s.lap ? '✓ ' : i === s.lap ? '▶ ' : '') + names[v]).join(' → ')}
          </Readout>
          <Slide name="熱量格" min={-2} max={18} value={s.heat} onChange={(heat) => set({ heat })} />
          <Row>
            <Btn disabled={s.heat === -2} onClick={() => set({ heat: s.heat - 1 })}>
              降一格
            </Btn>
            <Btn disabled={s.heat === 18} onClick={() => set({ heat: s.heat + 1 })}>
              加一格
            </Btn>
          </Row>
          <Go on={snapshot}>拍下{names[target]}</Go>
        </>
      }
    >
      <rect x="22" y="39" width="283" height="264" rx="22" fill="#fff" stroke="#6ea4b4" strokeWidth="5" />
      {range(30).map((i) => {
        const solid = phase === 0 || (phase === 1 && i < (2 - s.heat) * 10),
          gas = phase === 4 || (phase === 3 && i < (s.heat - 11) * 6)
        const x = gas
          ? 51 + (i % 6) * 41 + Math.sin(i * 5 + s.heat) * 10
          : solid
            ? 64 + (i % 6) * 39
            : 62 + (i % 6) * 39 + Math.sin(i * 14 + s.heat * 3) * 8
        const y = gas
          ? 64 + Math.floor(i / 6) * (phase === 4 ? 49 : 34) + Math.sin(i * 3 + s.heat) * 8
          : solid
            ? 120 + Math.floor(i / 6) * 39
            : 178 + Math.floor(i / 6) * 24 + Math.cos(i * 14 + s.heat) * 6
        return (
          <g key={i} className={solid ? '' : 'drift'} style={{ animationDelay: -i * 0.3 + 's' }}>
            <Ball x={x} y={y} r={10} c={blue} />
          </g>
        )
      })}
      <Plot
        x={358}
        y={74}
        w={264}
        h={190}
        lo={-20}
        hi={120}
        lines={[[-20, -10, 0, 0, 0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 100, 100, 100, 100, 110, 120]]}
        end={false}
      />
      <circle
        cx={358 + 13.2 * (s.heat + 2)}
        cy={74 + ((120 - temp) * 190) / 140}
        r="10"
        fill={tangerine}
        stroke="white"
        strokeWidth="3"
      />
      <T x={456} y={39} c={blue}>
        溫度 {temp} °C
      </T>
      <T x={499} y={301}>
        熱量 →
      </T>
    </Lab>
  )
}
function Shop() {
  const { a, s, set, variantNo: n, fail, check } = useLab({ base: 0, water: 0, sealed: false })
  const base = a === 'b',
    goal = (base ? 180 : 200) + n * 20,
    conc = base ? 10 : [10, 15, 20, 10][n],
    syrup = base ? 25 : 100
  const sugar = (s.base * syrup) / 100,
    total = s.base + s.water,
    pct = total ? (100 * sugar) / total : 0,
    level = Math.min(total / 360, 1) * 216
  function serve() {
    set({ sealed: true })
    if (total !== goal) return fail(total > goal ? '超量了！帶走一點材料再封口。' : '杯子還沒裝到指定質量。')
    check(
      Math.abs(pct - conc) < 0.001,
      '這杯甜度剛好。糖的質量 ÷ 全杯質量 × 100% 就是重量百分濃度。',
      pct > conc ? '甜過頭了，少放一點糖，再補水到目標。' : '還不夠甜。算算這杯需要幾克糖。',
    )
  }
  return (
    <Lab
      label="夜市飲料攤的質量秤和甜度計"
      theme="sunset"
      bg="#fff0d5"
      stats={[
        ['總量', total + ' g'],
        ['糖', round(sugar, 2) + ' g'],
        ['甜度', round(pct, 2) + '%'],
      ]}
      panel={
        <>
          <Readout>
            第 {n + 1} 號訂單　{goal} g ／ 甜度 {conc}%
            {base ? '。原液含糖 25%，冰塊完全融化。' : '。糖與水全部留在杯裡。'}
          </Readout>
          <Slide
            name={base ? '原液' : '砂糖'}
            max={base ? 160 : 80}
            unit=" g"
            value={s.base}
            onChange={(base) => set({ base, sealed: false })}
          />
          <Slide
            name={base ? '碎冰' : '水'}
            max={280}
            unit=" g"
            value={s.water}
            onChange={(water) => set({ water, sealed: false })}
          />
          <Go on={serve}>封口交杯</Go>
          <Btn onClick={() => set({ base: 0, water: 0, sealed: false })}>重新調配</Btn>
        </>
      }
    >
      {range(11).map((i) => (
        <path key={i} d={'M' + i * 60 + ' 0h60v20a30 25 0 0 1 -60 0Z'} fill={i % 2 ? '#fffaf2' : '#ed765b'} />
      ))}
      <rect y="298" width="660" height="52" fill="#ce8d64" />
      <rect x="82" y="75" width="196" height="222" rx="13" fill="#fff9" stroke={ink} strokeWidth="5" />
      <rect x="86" y={293 - level} width="188" height={level} rx="8" fill={base ? '#ffb961' : '#73cedd'} />
      <rect
        x="86"
        y={293 - level}
        width="188"
        height={level}
        rx="8"
        fill="#c35112"
        opacity={Math.min(0.8, pct / 52)}
      />
      {range(Math.min(32, Math.ceil(sugar))).map((i) => (
        <circle
          key={i}
          cx={96 + ((i * 79) % 164)}
          cy={289 - ((i * 33) % Math.max(1, level - 9))}
          r={3}
          fill="white"
        />
      ))}
      <Line x={61} y={293 - goal * 0.6} u={303} v={293 - goal * 0.6} c={ink} dash="7 5" />
      {s.sealed && <rect x="70" y="65" width="220" height="20" rx="9" fill={tangerine} />}
      <Tag x={180} y={313} w={154}>
        {total} g
      </Tag>
      <rect x="331" y="77" width="290" height="184" rx="24" fill="#fff9ef" stroke="#c98046" strokeWidth="3" />
      <T x={476} y={111}>
        含糖比例
      </T>
      <rect x={354} y={155} width={244} height={40} rx={10} fill="#ebded2" />
      <rect x={354} y={155} width={244 * clamp(pct / 40)} height={40} rx={10} fill="#df9630" />
      <Line x={354 + (244 * conc) / 40} y={139} u={354 + (244 * conc) / 40} v={207} c={ink} />
      <T x={476} y={230} z={23}>
        目標 {conc}%
      </T>
      <T x={476} y={322} c="white">
        訂單 {goal} g
      </T>
    </Lab>
  )
}
export default function Soda() {
  return useGame().a === 'c' ? <Phase /> : <Shop />
}
