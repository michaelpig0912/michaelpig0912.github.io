import {
  Lab,
  useLab,
  ink,
  blue,
  tangerine,
  cx,
  at,
  changeAt,
  T,
  Tag,
  Line,
  Ball,
  Readout,
  Pick,
  Go,
} from './lab'
import { Slide, Btn, useGame } from './core'
import { range, sum } from '../lib/math'
const elements = ['碳', '氮', '氧', '氖'],
  z = [6, 7, 8, 10]
function Build() {
  const { s, set, variantNo: n, check, fail } = useLab({ p: 1, n: 1, e: 1 })
  const p = z[n],
    nucleons = s.p + s.n
  return (
    <Lab
      label="可調質子中子和電子數的原子模型"
      theme="night"
      bg="#1f3251"
      h={375}
      stats={[
        ['核內粒子', nucleons],
        ['總電荷', s.p - s.e > 0 ? '+' + (s.p - s.e) : s.p - s.e],
        ['電子', s.e],
      ]}
      guide="電子層是簡化示意。原子序等於質子數，質量數是質子數與中子數的和。"
      panel={
        <>
          <Readout>
            要一顆中性的{elements[n]}原子，原子序 {p}，質量數 {p * 2}。
          </Readout>
          <Slide name="質子" max={10} min={1} value={s.p} onChange={(p) => set({ p })} />
          <Slide name="中子" max={12} value={s.n} onChange={(n) => set({ n })} />
          <Slide name="電子" max={10} value={s.e} onChange={(e) => set({ e })} />
          <Go
            on={() =>
              s.p !== p
                ? fail('元素櫃只看質子數，還沒對上原子序。')
                : check(
                    nucleons === p * 2 && s.e === p,
                    '入櫃了！電子數和質子數相等，這顆原子不帶淨電荷。',
                    s.e !== p ? '電子的負電和質子的正電還沒抵銷。' : '質量數還不對，再看看原子核。',
                  )
            }
          >
            送進元素櫃
          </Go>
        </>
      }
    >
      <g transform={cx(225, 187)}>
        {[115, 163].map((r) => (
          <circle key={r} r={r} fill="none" stroke="#abcce298" strokeWidth="3" strokeDasharray="5 6" />
        ))}
        {range(nucleons).map((i) => {
          const [x, y] = at(i * 137.508, 18 * Math.sqrt(i))
          return (
            <Ball
              key={i}
              x={x}
              y={y}
              c={i < s.p ? '#d14d50' : '#758193'}
              r={15}
              name={i < s.p ? '+' : '0'}
              z={18}
            />
          )
        })}
        {range(s.e).map((i) => {
          const [x, y] = at(
            i < 2 ? 20 + i * 180 : 10 + ((i - 2) * 360) / Math.max(1, s.e - 2),
            i < 2 ? 115 : 163,
          )
          return <Ball key={i} x={x} y={y} c="#208cca" r={16} name="−" />
        })}
      </g>
      {['質子', '中子', '電子'].map((name, i) => (
        <g key={name} transform={cx(463, 117 + i * 65)}>
          <Ball x={0} y={0} c={['#d14d50', '#758193', '#208cca'][i]} name={['+', '0', '−'][i]} />
          <T x={85} y={0} c="white">
            {name} {[s.p, s.n, s.e][i]}
          </T>
        </g>
      ))}
    </Lab>
  )
}
function Lattice() {
  const { s, set, variantNo: n, win, fail } = useLab({ choice: 0, push: false, phase: 0 })
  const stiff = (s.phase + n) % 2 === 1,
    net = s.choice === 1
  const start = (i: number) => [
    109 + 84 * (i % 6) + 28 * (Math.floor(i / 6) % 2) + (!net && s.push && i < 6 ? 62 : 0),
    82 + 87 * Math.floor(i / 6) + (i % 2 === 0 ? 12 : -12),
  ]
  return (
    <Lab
      label="同樣的碳原子組成分層或跨層連接的示意結構"
      bg="#e1f1f2"
      theme="sky"
      stats={[
        ['交貨', s.phase + 1 + '/2'],
        ['推動測試', s.push ? (net ? '連成整體' : '層間滑開') : '未測試'],
      ]}
      guide="只畫部分碳原子與鍵結。石墨的單層內是強鍵結，層間容易滑動。鑽石具有立體的共價網狀結構。"
      panel={
        <>
          <Readout>
            {stiff ? '雕刻刀頭需要堅硬、不容易相對滑動的結構。' : '鉛筆芯需要能讓一層層碳滑開的結構。'}
          </Readout>
          <Pick
            name="安排碳的鍵結"
            items={['分層排列', '立體連結']}
            value={s.choice}
            onChange={(choice) => set({ choice, push: false })}
          />
          <Btn onClick={() => set({ push: !s.push })}>{s.push ? '放手' : '推一把'}</Btn>
          <Go
            disabled={!s.push}
            on={() => {
              if (net !== stiff)
                return fail(stiff ? '刀頭被滑開了！再找找另一種連結。' : '這塊碳太硬，紙上留不下筆跡。')
              if (s.phase === 1) win('兩筆訂單都交貨了。相同元素，連結不同，性質也不同。')
              else set({ phase: 1, push: false })
            }}
          >
            出貨
          </Go>
        </>
      }
    >
      {range(18).map((i) => {
        const [x, y] = start(i),
          [u, v] = start(i + 1),
          [a, b] = start(i + 6)
        return (
          <g key={i}>
            {i % 6 < 5 && <Line x={x} y={y} u={u} v={v} c={ink} d={8} />}
            {i < 12 && (
              <Line
                x={x}
                y={y}
                u={a}
                v={b}
                c={net ? blue : '#6a9f9955'}
                d={net ? 8 : 2}
                dash={net ? '' : '3 9'}
              />
            )}
          </g>
        )
      })}
      {range(18).map((i) => (
        <Ball key={i} x={start(i)[0]} y={start(i)[1]} r={22} name="C" c={ink} />
      ))}
      {s.push && <Line x={18} y={94} u={start(0)[0] - 30} v={94} c={tangerine} arrow d={7} />}
      <T x={330} y={318}>
        {s.push ? (net ? '鑽石的立體網狀結構' : '石墨的層狀結構') : '同一批碳原子'}
      </T>
    </Lab>
  )
}
function Isomers() {
  const { s, set, check, fail, good } = useLab({ oxygen: 2, hs: [0, 0, 0], got: [] as number[] })
  const o = s.oxygen,
    solution = range(3).map((i) => (i === o ? 2 : 4) - (i === 1 ? 2 : 1))
  const t = o === 1 ? 1 : 0
  function keep() {
    if (s.hs.join() !== solution.join())
      return fail('碳要接四條鍵，氧要兩條，氫一條。把骨架上原有的也數進去。')
    if (s.got.includes(t)) return fail('從右往左看還是同一件作品。試著把氧換到另一種位置。')
    if (s.got.length === 1) {
      set({ got: [...s.got, t] })
      check(true, 'C₂H₆O 的兩種接法都完成了！乙醇和二甲醚的骨架不同。', '')
    } else {
      set({ got: [t], hs: [0, 0, 0] })
      good('第一件完成！換個位置放氧，再補上氫。')
    }
  }
  return (
    <Lab
      label="碳和氧的三顆骨架，可變換氧的位置與氫的數目"
      theme="sky"
      bg="#e5eefc"
      stats={[
        ['材料', 'C₂H₆O'],
        ['剩下的氫', 6 - sum(s.hs)],
        ['已收藏', s.got.length + '/2'],
      ]}
      panel={
        <>
          <Pick
            name="氧的位置"
            items={['左邊', '中央', '右邊']}
            value={o}
            onChange={(oxygen) => set({ oxygen, hs: [0, 0, 0] })}
          />
          {['左', '中', '右'].map((l, i) => (
            <Slide
              key={l}
              name={l + '邊補氫'}
              max={Math.min(3, 6 - sum(s.hs) + s.hs[i])}
              value={s.hs[i]}
              onChange={(v) => set({ hs: changeAt(s.hs, i, v) })}
            />
          ))}
          <Go on={keep}>收藏作品</Go>
        </>
      }
    >
      <Line x={143} y={162} u={517} v={162} d={9} />
      {range(3).map((i) => (
        <g key={i} transform={cx(143 + i * 187, 162)}>
          {range(s.hs[i]).map((j) => {
            const [x, y] = at(i === 1 ? [-90, 90, 45][j] : [i === 0 ? 180 : 0, -90, 90][j], 87)
            return (
              <g key={j}>
                <Line x={0} y={0} u={x} v={y} c={j < solution[i] ? ink : tangerine} d={5} />
                <Ball x={x} y={y} r={23} c={j < solution[i] ? blue : tangerine} name="H" />
              </g>
            )
          })}
          <Ball x={0} y={0} r={35} name={i === o ? 'O' : 'C'} z={28} c={i === o ? '#c3464e' : ink} />
        </g>
      ))}
      <Tag x={330} y={314} w={370}>
        {s.got.length === 2
          ? '乙醇 ＋ 二甲醚 ✓'
          : s.got.length
            ? '已入櫃 · ' + (s.got[0] ? '二甲醚' : '乙醇')
            : '需要兩種不同的連接方式'}
      </Tag>
    </Lab>
  )
}
export default function Molecule() {
  const a = useGame().a
  return a === 'a' ? <Build /> : a === 'b' ? <Lattice /> : <Isomers />
}
