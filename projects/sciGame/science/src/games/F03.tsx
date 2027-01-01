import {
  Lab,
  useLab,
  ink,
  teal,
  blue,
  tangerine,
  sun,
  lime,
  cx,
  T,
  Tag,
  Line,
  Sky,
  Readout,
  Pick,
  Go,
} from './lab'
import { Slide, Btn, useGame } from './core'
import { range } from '../lib/math'
const red = '#ce4143'
function Coil({ x, y, turns = 5, mag = 0 }: { x: number; y: number; turns?: number; mag?: number }) {
  return (
    <g transform={cx(x, y)}>
      <rect x="-111" y="-31" width="222" height="62" rx="9" fill="#617887" stroke={ink} strokeWidth="3" />
      {mag !== 0 && (
        <g>
          {[-1, 1].map((k) => (
            <g key={k} transform={cx(k * 93, 0)}>
              <rect x="-20" y="-30" width="40" height="60" rx="5" fill={k === mag ? red : blue} />
              <T x={0} y={0} c="white">
                {k === mag ? 'N' : 'S'}
              </T>
            </g>
          ))}
        </g>
      )}
      {range(turns).map((j) => (
        <path
          d="M-9 -37Q15 -57 17 -28L10 29Q5 50 -14 36"
          transform={cx(-70 + (140 * (j + 0.5)) / turns, 0)}
          stroke="#d87939"
          strokeWidth="9"
          fill="none"
          key={j}
        />
      ))}
    </g>
  )
}
function Compass({ x, sign }: { x: number; sign: number }) {
  return (
    <g transform={cx(x, 124)}>
      <circle r="51" fill="#ffefd0" stroke={ink} strokeWidth="5" />
      {range(12).map((i) => (
        <path key={i} d="M40 0H49" stroke={ink} strokeWidth="3" transform={'rotate(' + i * 30 + ')'} />
      ))}
      <g transform={cx(0, 0, sign > 0 ? 0 : 180)}>
        <path d="M-39 0L0 -12V12Z" fill={blue} />
        <path d="M39 0L0 -12V12Z" fill={red} />
        <circle r="5" fill={ink} />
      </g>
    </g>
  )
}
function Magnet() {
  const { s, set, variantNo: n, check } = useLab({ sign: 0, turns: 1, side: 0, moved: false })
  const goal = 2 + (n % 3),
    q = n % 2 ? 1 : -1,
    mag = s.sign ? -1 : 1,
    left = s.side === 0
  const attract = (left ? -mag : mag) === -q
  function grab() {
    const ok = attract && s.turns === goal
    set({ moved: ok })
    check(
      ok,
      '貨櫃扣住了！磁針紅端指向磁場方向，圈數增加讓電磁鐵更強。',
      !attract
        ? '同極會推開。看磁針紅端是指向還是離開線圈。'
        : s.turns < goal
          ? '力度還不夠，把線多繞一圈。'
          : '連第二個也跟來了，減少圈數試試。',
    )
  }
  return (
    <Lab
      label="電磁鐵兩側的磁針與磁性貨箱，紅端沿磁場方向"
      h={394}
      stats={[
        ['吸力級數', s.turns],
        ['夾具位置', left ? '左端' : '右端'],
      ]}
      guide="磁針紅端是 N 極。鐵箱本身不指定極性，這批箱子另裝了永久磁扣。避開同極，再配出剛好提起一箱的強度。"
      panel={
        <>
          <Readout>
            本批磁扣朝上為 {q > 0 ? 'N' : 'S'} 極，需要 {goal} 級強度，超過會連第二箱一起提起。
          </Readout>
          <Pick
            name="通電方向"
            items={['正接', '反接']}
            value={s.sign}
            onChange={(sign) => set({ sign, moved: false })}
          />
          <Pick
            name="吊掛端"
            items={['左端', '右端']}
            value={s.side}
            onChange={(side) => set({ side, moved: false })}
          />
          <Slide
            name="線圈圈數"
            min={1}
            max={6}
            value={s.turns}
            onChange={(turns) => set({ turns, moved: false })}
          />
          <Go on={grab}>吊起一箱</Go>
        </>
      }
    >
      <Tag x={330} y={36} w={271}>
        紅端 N　藍端 S
      </Tag>
      <Coil x={330} y={124} turns={s.turns} mag={s.moved ? mag : 0} />
      <Compass x={97} sign={mag} />
      <Compass x={563} sign={mag} />
      <Line
        x={330 + (left ? -91 : 91)}
        y={158}
        u={330 + (left ? -91 : 91)}
        v={s.moved ? 194 : 246}
        c={ink}
        d={9}
      />
      <g transform={cx(330 + (left ? -91 : 91), s.moved ? 191 : 251)}>
        <rect x="-39" width="78" height="41" fill={q > 0 ? red : blue} rx="6" />
        <T x={0} y={20} c="white">
          扣 {q > 0 ? 'N' : 'S'}
        </T>
        <rect x="-96" y="39" width="192" height="65" fill="#daa563" stroke={ink} strokeWidth="4" rx="9" />
        <path d="M-87 45L87 95M-87 95L87 45" stroke="#a86a37" strokeWidth="6" />
        <Tag x={0} y={70} w={101}>
          鐵箱
        </Tag>
      </g>
      <rect y="365" width="660" height="30" fill={ink} />
    </Lab>
  )
}
function Motor() {
  const { s, set, variantNo: n, good, fail, win } = useLab({ pos: 3, field: 0, current: 0, stop: 0, lost: 0 })
  const dir = s.current === s.field ? 1 : -1,
    stations = [
      [5, 1, 3],
      [1, 6, 3],
      [6, 2, 3],
      [0, 5, 3],
    ][n]
  const target = stations[s.stop],
    x = (k: number) => 65 + k * 88
  function move() {
    const pos = s.pos + dir
    if (pos < 0 || pos > 6) {
      set({ lost: s.lost + 1 })
      return fail('碰到緩衝墊，試著只反轉其中一個方向。')
    }
    set({ pos })
    if (pos !== target) return
    if (s.stop === 2) return win('平安回站。同時反轉電流和磁場，受力方向仍相同。')
    good('抵達 ' + target + ' 號站，留意下一段磁場。')
    set({ stop: s.stop + 1, field: s.stop === 0 ? s.field : 1 - s.field })
  }
  return (
    <Lab
      label="橫向軌道與簡化線性馬達，移動方向由電流與磁場決定"
      theme="sky"
      h={383}
      stats={[
        ['下一站', target + ' 號'],
        ['小車位置', s.pos + ' 號'],
        ['緩衝墊', s.lost + ' 次'],
      ]}
      guide="馬達以一段通電導線代表。⊙ 表示磁場朝你，⊗ 表示背向你。第一段能切換兩種方向，第二段沿用磁場，第三段反轉磁場。"
      panel={
        <>
          <Readout>把小車開過 {stations.join(' → ')} 號月台。看橘箭頭，改變磁場或電流。</Readout>
          <Pick
            name="磁場"
            items={['⊙ 朝你', '⊗ 背向你']}
            value={s.field}
            onChange={(field) => set({ field })}
            disabled={s.stop ? [0, 1] : []}
          />
          <Pick
            name="電流"
            items={['向上', '向下']}
            value={s.current}
            onChange={(current) => set({ current })}
          />
          <Go on={move}>開動一格</Go>
        </>
      }
    >
      <Sky base={285} h={383} />
      <rect x="32" y="31" width="596" height="215" rx="14" fill="#def2f1" />
      {range(21).map((i) => (
        <T x={x(i % 7)} y={73 + 69 * Math.floor(i / 7)} key={i} c="#62a3bd" z={36}>
          {s.field ? '⊗' : '⊙'}
        </T>
      ))}
      <rect
        x={x(target) - 38}
        y="38"
        width="76"
        height="230"
        rx="10"
        fill="#ffd55572"
        stroke="#a9792d"
        strokeWidth="3"
        strokeDasharray="7 6"
      />
      <Line x={22} y={283} u={638} v={283} d={11} />
      {range(7).map((i) => (
        <Tag x={x(i)} y={333} w={66} c={target === i ? sun : 'white'} key={i}>
          {i}
        </Tag>
      ))}
      <g transform={cx(x(s.pos), 0)}>
        <rect x="-35" y="212" width="70" height="49" rx="6" fill={teal} stroke={ink} strokeWidth="3" />
        <circle cx="-20" cy="266" r="12" fill={ink} />
        <circle cx="20" cy="266" r="12" fill={ink} />
        <Line x={0} u={0} y={s.current ? 68 : 216} v={s.current ? 216 : 68} c={ink} d={13} arrow />
        <Line x={-27 * dir} u={46 * dir} y={123} v={123} d={9} arrow c={tangerine} />
      </g>
    </Lab>
  )
}
function Rhythm() {
  const { s, set, variantNo: n, fail, good, win } = useLab({ pos: 1, k: 0, pulse: 0 })
  const score = [
      [1, 0, -1],
      [-1, 0, 1],
      [0, 1, -1],
      [1, -1, 0],
    ][n],
    sign = n % 2 ? -1 : 1,
    labels = ['←', '０', '→']
  function act(i: number) {
    const delta = 1 - i,
      pulse = delta * sign
    if (pulse !== score[s.k]) {
      set({ pulse })
      return fail('指針走成 ' + labels[1 + pulse] + '。磁鐵不動或反過來移會怎樣？重試這拍。')
    }
    set({ pos: s.pos + delta, k: s.k + 1, pulse })
    if (s.k === 2) win('三拍都對上了。磁鐵停住，穿過線圈的磁通量不變，指針就回到零。')
    else good('第 ' + (s.k + 1) + ' 拍收錄。')
  }
  return (
    <Lab
      label="條形磁鐵的移動在感應電表留下三個節拍"
      bg="#f4e7d3"
      h={394}
      theme="sunset"
      stats={[
        ['前次瞬間', labels[s.pulse + 1]],
        ['錄音', s.k + ' / 3'],
      ]}
      guide="保留每次移動瞬間的讀值。這組接線以 N 極靠近時向右偏。S 極效果相反，錯拍會回到移動前。"
      panel={
        <>
          <Readout>三拍樂譜　{score.map((v) => labels[v + 1]).join('　')}</Readout>
          <Pick
            name="控制磁鐵"
            items={['靠近', '停住', '遠離']}
            value={-1}
            disabled={s.k >= 3 ? [0, 1, 2] : []}
            onChange={act}
          />
          <Btn onClick={() => set({ pos: 1, k: 0, pulse: 0 })}>重新錄製</Btn>
        </>
      }
    >
      <path d="M405 263V113H545V263" fill="none" stroke={ink} strokeWidth="5" />
      <g transform={cx(474, 135)}>
        <path d="M-111 0A111 111 0 0 1 111 0Z" fill="#fffcf3" stroke={ink} strokeWidth="4" />
        <Line x={0} y={-5} u={s.pulse * 57} v={s.pulse ? -59 : -79} c={red} d={6} arrow />
        <T x={0} y={-94} z={19}>
          0
        </T>
        <T x={-81} y={-36}>
          −
        </T>
        <T x={81} y={-36}>
          ＋
        </T>
      </g>
      <Coil x={474} y={229} turns={6} />
      <g transform={cx(113 + s.pos * 68, 229)}>
        {[-1, 1].map((k) => (
          <g key={k}>
            <rect x={k === 1 ? 0 : -92} y="-27" width="92" height="54" fill={k === sign ? red : blue} />
            <T x={k * 49} y={0} c="white">
              {k === sign ? 'N' : 'S'}
            </T>
          </g>
        ))}
      </g>
      {score.map((v, k) => (
        <Tag
          x={139 + k * 191}
          y={333}
          w={151}
          h={70}
          key={k}
          c={s.k === k ? sun : s.k > k ? lime : 'white'}
          z={29}
        >
          {k + 1}　{labels[v + 1]}
        </Tag>
      ))}
    </Lab>
  )
}
export default function Magnetics() {
  const { a } = useGame()
  return a === 'a' ? <Magnet /> : a === 'b' ? <Motor /> : <Rhythm />
}
