import {
  Lab,
  useLab,
  ink,
  teal,
  blue,
  colors,
  T,
  Tag,
  Line,
  Sky,
  Ocean,
  Readout,
  Pick,
  Go,
  Sequence,
} from './lab'
import { Slide, Btn, useTick, Hit, useGame } from './core'
import { range, addOrRemove } from '../lib/math'
const material = ['鎂', '鋅', '鐵', '銅']
function Rust() {
  const { s, set, variantNo: n, check, fail } = useLab({ pair: [] as number[], time: 0, run: false })
  const labels = ['甲', '乙', '丙', '丁'],
    ids = range(4).map((i) => (i + n) % 4),
    oxygen = n % 2 === 0
  useTick(s.run, 93, () => set({ time: s.time + 1, run: s.time < 9 }))
  const select = (i: number) => set({ pair: addOrRemove(s.pair, i).slice(-2), time: 0, run: false })
  return (
    <Lab
      label="四片鐵片在不同水和氧氣條件下的縮時觀察"
      theme="sunset"
      bg="#f5e8d0"
      stats={[
        ['觀察時間', s.time + ' 日'],
        ['比較', s.pair.map((i) => labels[i]).join('、') || '未選'],
        ['改變', oxygen ? '氧氣' : '水分'],
      ]}
      panel={
        <>
          <Readout>同一批鐵片，找出只差{oxygen ? '氧氣' : '水分'}又能看到鏽蝕差異的一對。</Readout>
          <Pick name="一起拍攝" items={labels} value={s.pair} onChange={select} />
          <Btn disabled={s.run || s.pair.length < 2} onClick={() => set({ run: true, time: 0 })}>
            快轉十天
          </Btn>
          <Go
            disabled={s.time !== 10}
            on={() => {
              const selected = s.pair.map((i) => ids[i])
              if (!selected.includes(3)) return fail('兩片都沒有出現可見變化，保留有水也有氧氣的樣本試試。')
              check(
                selected.includes(oxygen ? 1 : 2),
                '抓到原因了！只改一個條件，就能比較那個因素的影響。',
                '還有另一個條件不一樣。比對兩列標示看看。',
              )
            }}
          >
            拍下對照
          </Go>
        </>
      }
    >
      {ids.map((v, i) => {
        const seen = s.pair.includes(i),
          water = !!(v & 1),
          air = !!(v & 2)
        return (
          <Hit
            key={v}
            x={88 + i * 162}
            y={183}
            label={'試片 ' + labels[i]}
            active={seen}
            on={() => select(i)}
          >
            <rect
              x="-72"
              y="-154"
              width="144"
              height="296"
              rx="19"
              fill={seen ? '#fff9ec' : '#d9d3cc'}
              stroke={seen ? teal : '#b5afaa'}
              strokeWidth="4"
            />
            <Tag x={0} y={-124} w={68} h={33} c={seen ? teal : ink} text="white">
              {labels[i]}
            </Tag>
            <rect
              x="-48"
              y="-87"
              width="96"
              height="121"
              rx="9"
              fill="#97a7b5"
              stroke="#45566a"
              strokeWidth="3"
            />
            <path d="M-45 -42L-5 -83H27L-45 -10Z" fill="#b8cad6" />
            {air &&
              water &&
              seen &&
              range(s.time * 3).map((j) => (
                <circle
                  key={j}
                  cx={-37 + ((j * 17) % 75)}
                  cy={-75 + ((j * 41) % 99)}
                  r={5 + (j % 6)}
                  fill={['#b35930', '#8c472b', '#cf7742'][j % 3]}
                />
              ))}
            <T x={0} y={69} c={water ? blue : ink}>
              {water ? '有水' : '乾燥'}
            </T>
            <T x={0} y={110}>
              {air ? '有氧氣' : '隔開氧氣'}
            </T>
          </Hit>
        )
      })}
    </Lab>
  )
}
function Port() {
  const { s, set, variantNo: n, check, fail } = useLab({ metal: 3, size: 0, run: false, t: 0 })
  const amount = 4 + n,
    rate = [3, 2, 0, 0][s.metal],
    cost = [4, 2, 1, 3][s.metal] * (s.size + 1),
    days = [5, 9, 3, 8][n],
    budget = [6, 20, 4, 16][n],
    zinc = [8, 6, 10, 4][n],
    arr = [2, 4, 6, 8, 10],
    life = rate ? arr[s.size] : 0
  const left = Math.max(0, life - s.t),
    rusted = Math.max(0, s.t - life)
  useTick(s.run, 120, () => set({ t: s.t + 1, run: s.t + 1 < days }))
  return (
    <Lab
      label="刮傷的港口鐵門與能先氧化的保護金屬"
      bg="#bcdfeb"
      theme="sky"
      h={368}
      stats={[
        ['費用', cost + ' / ' + budget],
        ['經過', s.t + ' 日'],
        ['鐵門生鏽', rusted ? '有' : '無'],
      ]}
      guide="本場按接觸面積換算成等效保護天數。金屬必須比鐵活潑、保持接觸，而且還沒耗盡。"
      panel={
        <>
          <Readout>
            撐過 {days} 日海風。活性由大到小為鎂、鋅、鐵、銅。每兩日份的價格依序是 4、2、1、3 枚。今天鋅只剩{' '}
            {zinc} 日份。
          </Readout>
          <Pick
            name="鐵門搭檔"
            items={material}
            value={s.metal}
            onChange={(metal) => set({ metal, t: 0, run: false })}
          />
          <Slide
            name="補片規格"
            value={s.size}
            max={4}
            display={arr[s.size] + ' 日份'}
            onChange={(size) => set({ size, t: 0, run: false })}
          />
          <Btn onClick={() => set({ t: 0, run: true })} disabled={s.run}>
            播放海風
          </Btn>
          <Go
            disabled={s.t < days}
            on={() => {
              if (s.metal === 1 && arr[s.size] > zinc) return fail('鋅的供應不足，換另一種金屬或減少用量。')
              if (cost > budget) return fail('超過預算。比較每兩日份的價格或改變補片大小。')
              check(
                !rusted,
                '刮痕還在，但搭檔先氧化，保住了鐵門。',
                rate ? '補片先耗盡了。' : '選一塊比鐵更容易氧化的金屬。',
              )
            }}
          >
            巡查鐵門
          </Go>
        </>
      }
    >
      <Sky base={207} h={368} />
      <Ocean y={205} h={368} />
      <rect x="40" y="96" width="348" height="235" rx="12" fill="#6c7e93" stroke={ink} strokeWidth="6" />
      {range(7).map((i) => (
        <Line x={68 + i * 48} u={68 + i * 48} y={106} v={320} c="#94a7ab" d={11} key={i} />
      ))}
      <path d="M126 206L203 162L180 215L288 167" fill="none" stroke="#f4e8cc" strokeWidth="12" />
      {range(rusted * amount).map((j) => (
        <circle
          key={j}
          cx={120 + ((j * 37) % 176)}
          cy={157 + ((j * 23) % 61)}
          r={6 + (j % 8)}
          fill={j % 2 ? '#883a26' : '#ce7246'}
        />
      ))}
      <path d="M367 185H489" stroke={ink} strokeWidth="13" />
      <rect x="461" y="89" width="154" height="168" rx="15" fill="#ecf6ff" stroke={ink} strokeWidth="5" />
      <rect
        x="473"
        y={245 - 145 * (rate ? left / arr[s.size] : 1)}
        width="130"
        height={145 * (rate ? left / arr[s.size] : 1)}
        rx="8"
        fill={rate ? '#79c5ba' : '#c39f88'}
      />
      <Tag x={536} y={166} w={90}>
        {material[s.metal]}
      </Tag>
      <Tag x={532} y={300} w={196}>
        {rate ? '剩 ' + left + ' 日份' : '未保護鐵門'}
      </Tag>
      <Tag x={212} y={56} w={201}>
        第 {s.t} 日 / {days} 日
      </Tag>
    </Lab>
  )
}
function Sort() {
  const n = (useGame().seed - 1) % 4
  const { s, set, check, fail } = useLab({
    order: [
      [2, 0, 3, 1],
      [3, 1, 0, 2],
      [2, 1, 3, 0],
      [1, 3, 2, 0],
    ][n],
    sel: -1,
    pair: [] as number[],
    seen: [] as string[],
  })

  const clues = s.seen.map((k) => k.split('-').map(Number))
  const log = () => {
    const k = [...s.pair].sort().join('-')
    if (!s.seen.includes(k)) set({ seen: [...s.seen, k], pair: [] })
    else fail('這組已經記錄過，選另一對。')
  }
  return (
    <Lab
      label="依金屬置換紀錄排列相對活性"
      theme="sky"
      h={366}
      stats={[
        ['可查紀錄', 6 - clues.length],
        ['排序', '由活潑到不活潑'],
      ]}
      panel={
        <>
          <Pick
            name="選兩種金屬"
            items={material}
            value={s.pair}
            onChange={(v) => set({ pair: addOrRemove(s.pair, v).slice(-2) })}
          />
          <Btn disabled={s.pair.length !== 2 || s.seen.length >= 6} onClick={log}>
            查看對戰紀錄
          </Btn>
          <Sequence
            names={material}
            order={s.order}
            selected={s.sel}
            onChange={(order, sel) => set({ order, sel })}
          />
          <Go
            on={() => {
              if (!['0-1', '1-2', '2-3'].every((k) => s.seen.includes(k)))
                return fail('相鄰的兩個名次還缺一筆能定出高下的紀錄。')
              check(
                s.order.join() === '0,1,2,3',
                '三段順序接上了！能發生置換的一方活性較大。',
                '讓能置換另一種金屬的排在前面。',
              )
            }}
          >
            發表排名
          </Go>
        </>
      }
    >
      {s.order.map((v, i) => (
        <g key={i}>
          <rect
            x={28 + i * 154}
            y={94 - 18 * (3 - i)}
            width={135}
            height={66 + 18 * (3 - i)}
            rx="12"
            fill={colors[i]}
          />
          <T x={96 + i * 154} y={128 - 18 * (3 - i)} c="white">
            {i + 1}　{material[v]}
          </T>
        </g>
      ))}
      {!clues.length && (
        <T x={330} y={254}>
          點兩種金屬，調閱置換紀錄
        </T>
      )}
      {clues.map(([p, q], i) => (
        <Tag key={i} x={176 + (i % 2) * 306} y={207 + Math.floor(i / 2) * 55} w={274}>
          {material[p]} 可置換 {material[q]}
        </Tag>
      ))}
    </Lab>
  )
}
export default function RustLab() {
  const a = useGame().a
  return a === 'a' ? <Rust /> : a === 'b' ? <Port /> : <Sort />
}
