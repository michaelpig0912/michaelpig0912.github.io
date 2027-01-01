import { Lab, useLab, ink, teal, lilac, cx, changeAt, T, Tag, Tile, Readout, Pick, Go } from './lab'
import { Row, Slide, Btn, Hit, useGame } from './core'
import { range, sum } from '../lib/math'
const pos = ['Na⁺', 'Ca²⁺', 'Mg²⁺', 'K⁺'],
  neg = ['Cl⁻', 'Cl⁻', 'Cl⁻', 'SO₄²⁻'],
  salts = ['NaCl', 'CaCl₂', 'MgCl₂', 'K₂SO₄']
function Car({
  x,
  y,
  name,
  c,
  on,
  label,
}: {
  x: number
  y: number
  name: string
  c: string
  on?: () => void
  label: string
}) {
  const shape = (
    <g>
      <rect x="-38" y="-29" width="76" height="52" rx="17" fill={c} stroke={ink} strokeWidth="3" />
      <rect x="-23" y="-26" width="37" height="5" rx="2" fill="#ffffff89" />
      <T x={0} y={-3} c="white" z={18}>
        {name}
      </T>
      {[-23, 23].map((i) => (
        <circle key={i} cx={i} cy={23} r={10} fill={ink} stroke="#9bacb7" strokeWidth="3" />
      ))}
    </g>
  )
  return on ? (
    <Hit x={x} y={y} on={on} label={label}>
      {shape}
    </Hit>
  ) : (
    <g transform={cx(x, y)}>{shape}</g>
  )
}
function Split() {
  const { s, set, variantNo: n, check, fail } = useLab({ sum: [0, 0] })
  const num = 2 + (n % 2),
    qp = [1, 2, 2, 1][n],
    qm = n === 3 ? 2 : 1
  return (
    <Lab
      label="把鹽拆成正負離子碰碰車，總電量要平衡"
      theme="sky"
      bg="#ecf0fb"
      stats={[
        ['總正電', s.sum[0] ? '+' + s.sum[0] * qp : '0'],
        ['總負電', s.sum[1] ? '−' + s.sum[1] * qm : '0'],
        ['淨電量', s.sum[0] * qp - s.sum[1] * qm],
      ]}
      panel={
        <>
          <Readout>
            拆解 {num} 組 {salts[n]}，每排 6 個車位。配平電荷也要確認所有原子數量。
          </Readout>
          {[pos[n], neg[n]].map((k, i) => (
            <Slide
              key={k}
              name={k + ' 台數'}
              max={6}
              value={s.sum[i]}
              onChange={(v) => set({ sum: changeAt(s.sum, i, v) })}
            />
          ))}
          <Go
            on={() =>
              s.sum[0] * qp !== s.sum[1] * qm
                ? fail('上下兩排電量還不平衡，注意離子的價數。')
                : check(
                    s.sum[0] === qm * num && s.sum[1] === qp * num,
                    '每種原子都保留了，水中有能移動的離子，總電荷也平衡。',
                    '淨電量對了，再數數每一種離子需要幾台。',
                  )
            }
          >
            啟動車場
          </Go>
        </>
      }
    >
      <Tag x={330} y={51} w={240} c={ink} text="white" z={26}>
        {num} × {salts[n]}
      </Tag>
      {[pos[n], neg[n]].map((name, j) => (
        <g key={name}>
          <rect x="18" y={103 + j * 115} width="624" height="101" rx="14" fill="#fff" />
          {range(6).map((i) => (
            <g key={i}>
              {i < s.sum[j] ? (
                <Car x={70 + i * 104} y={152 + j * 115} name={name} c={j ? lilac : teal} label={name} />
              ) : (
                <Tile
                  x={70 + i * 104}
                  y={152 + j * 115}
                  w={70}
                  h={52}
                  c={j ? lilac : teal}
                  label={'放進第' + (i + 1) + '台' + name}
                  on={() => set({ sum: changeAt(s.sum, j, i + 1) })}
                >
                  ＋
                </Tile>
              )}
            </g>
          ))}
        </g>
      ))}
    </Lab>
  )
}
function Match() {
  const { s, set, variantNo: n, a, fail, check } = useLab({ load: [0, 0, 0, 0], exit: -1 })
  const settle = a === 'b',
    units = 2 + (n % 2),
    acid = units + (n === 0 || n === 3 ? 1 : 0),
    base = units + (n === 1 ? 1 : 0)
  const alternate = settle && n % 2 !== 0
  const labels = settle
    ? alternate
      ? ['Ag⁺', 'NO₃⁻', 'Na⁺', 'Cl⁻']
      : ['Ca²⁺', 'Cl⁻', 'Na⁺', 'CO₃²⁻']
    : ['H⁺', 'Cl⁻', 'Na⁺', 'OH⁻']
  const product = settle ? (alternate ? 'AgCl' : 'CaCO₃') : '水滴',
    rest = alternate ? units : units * 2,
    counts = settle ? [units, rest, rest, units] : [acid, acid, base, base]
  const push = (k: number) => set({ load: changeAt(s.load, k, (s.load[k] + 1) % (counts[k] + 1)) })
  function finish() {
    if (s.load[1] || s.load[2]) return fail('有旁觀離子被你圈進去了。依照成品把它們送回池裡。')
    if (s.load[0] !== s.load[3]) return fail('兩個搭檔的數量還沒配成一對一。')
    if (s.load[0] !== units) return fail('還有能配對的小車留在外面。')
    check(
      settle || s.exit === (acid === base ? 1 : acid > base ? 0 : 2),
      settle ? '沉澱進站了，沒有參與反應的離子還在水中。' : '水滴送達！出站時要看還留著什麼離子。',
      '剩下的是 H⁺、OH⁻，還是兩種都沒有多出來？',
    )
  }
  return (
    <Lab
      label="四排正負離子碰碰車，選中的小車會移到右側站台"
      theme="sky"
      bg="#e4f2ec"
      h={402}
      stats={[
        ['入站台數', sum(s.load)],
        ['合成目標', product],
        ['配對數', Math.min(s.load[0], s.load[3])],
      ]}
      panel={
        <>
          <Readout>
            {settle
              ? '本池只有 ' + product + ' 會沉澱。將能配成沉澱的離子全部移到右邊。'
              : '讓 H⁺ 和 OH⁻ 互相配對，將能組合成水滴的小車全部送到右邊。'}
          </Readout>
          <Row>
            {labels.map((v, i) => (
              <Btn key={v} active={s.load[i] > 0} onClick={() => push(i)}>
                {v} ＋
              </Btn>
            ))}
          </Row>
          <small>按到超過總數會回到原位，也能直接點選左側車子。</small>
          {!settle && (
            <Pick
              name="配對後的出站路線"
              items={['酸性', '中性', '鹼性']}
              value={s.exit}
              onChange={(exit) => set({ exit })}
            />
          )}
          <Go on={finish}>{settle ? '送去沉澱' : '組合水滴'}</Go>
          <Btn onClick={() => set({ load: [0, 0, 0, 0] })}>小車歸位</Btn>
        </>
      }
    >
      <rect x="418" y="10" width="230" height="382" rx="22" fill="#b4dacf" />
      <T x={203} y={35} c={ink}>
        水溶液
      </T>
      <T x={532} y={35}>
        入站區
      </T>
      {labels.map((v, j) => {
        const y = 95 + j * 83
        return (
          <g key={j}>
            <rect x="16" y={y - 38} width={384} height="76" rx="15" fill="white" />
            {range(counts[j] - s.load[j]).map((i) => (
              <Car
                key={i}
                x={63 + i * 93}
                y={y}
                name={v}
                c={j % 2 ? lilac : teal}
                on={() => push(j)}
                label={'移入 ' + v + ' 第 ' + (i + 1) + ' 台'}
              />
            ))}
            <Tile
              x={530}
              y={y}
              w={186}
              h={54}
              label={'退一台 ' + v}
              active={s.load[j] > 0}
              on={() => set({ load: changeAt(s.load, j, Math.max(0, s.load[j] - 1)) })}
            >
              {v} × {s.load[j]}
            </Tile>
          </g>
        )
      })}
    </Lab>
  )
}
export default function Bumper() {
  return useGame().a === 'a' ? <Split /> : <Match />
}
