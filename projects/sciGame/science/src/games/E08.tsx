import { Lab, useLab, ink, teal, tangerine, lime, cx, changeAt, T, Tag, Line, Readout, Pick, Go } from './lab'
import { Row, Slide, Btn, useGame } from './core'
import { range, clamp, round } from '../lib/math'
import { useId } from 'react'
const layers = ['地殼', '地函', '外核', '內核'],
  facts = ['最外側岩石薄層', '主要是固態岩石，長時間可流動', '液態，以鐵為主', '固態金屬核心']
function Probe() {
  const { s, set, variantNo: n, fail, win, good } = useLab({ depth: 0, stage: 0, got: [] as number[] })
  const target = [2, 0, 3, 1].map((k) => (k + n) % 4)[s.stage],
    i = s.depth < 0.5 ? 0 : s.depth < 45 ? 1 : s.depth < 81 ? 2 : 3
  const x =
    148 -
    (i === 0
      ? s.depth * 18
      : i === 1
        ? 9 + ((s.depth - 0.5) / 44.5) * 65
        : i === 2
          ? 74 + ((s.depth - 45) / 36) * 42
          : 116 + ((s.depth - 81) / 19) * 32)
  function take() {
    if (s.got.includes(target)) return
    if (i !== target) return fail('這份來自' + layers[i] + '。再找符合工單的圈層。')
    set({ got: [...s.got, target], stage: Math.min(3, s.stage + 1) })
    if (s.stage === 3) win('剖面完成！液態外核和固態內核分開，地函大多仍是固體。')
    else good('資料已歸檔，下一層的線索換了。')
  }
  return (
    <Lab
      label="地球剖面及從地表向深處的探測器"
      theme="night"
      bg="#192c49"
      h={368}
      guide="拖動探針，或用深度滑桿。位置用地球半徑的百分比近似，地殼厚度放大。"
      onDrag={(u) => {
        const d = clamp(346 - u, 0, 148)
        set({
          depth: round(
            d < 9
              ? d / 18
              : d < 74
                ? 0.5 + ((d - 9) * 44.5) / 65
                : d < 116
                  ? 45 + ((d - 74) * 36) / 42
                  : 81 + ((d - 116) * 19) / 32,
            1,
          ),
        })
      }}
      stats={[
        ['探針', layers[i]],
        ['收集', s.got.length + ' / 4'],
      ]}
      panel={
        <>
          <Readout>收集這份紀錄　{facts[target]}</Readout>
          <Slide
            name="深度占半徑"
            step={0.1}
            max={100}
            value={s.depth}
            unit="%"
            onChange={(depth) => set({ depth })}
          />
          <Row>
            {[0.2, 23, 64, 92].map((v, k) => (
              <Btn key={k} onClick={() => set({ depth: v })}>
                {v}%
              </Btn>
            ))}
          </Row>
          <Go on={take} disabled={s.got.length >= 4}>
            取回紀錄
          </Go>
        </>
      }
    >
      {[148, 139, 74, 32].map((r, j) => (
        <circle
          key={j}
          cx="198"
          cy="183"
          r={r}
          fill={['#86ccbb', '#bf6043', '#f49d2c', '#ffeb94'][j]}
          stroke="#1d2b42"
          strokeWidth="3"
        />
      ))}
      <Line x={382} y={183} u={198 + x} v={183} c="white" d={6} arrow />
      <circle cx={198 + x} cy={183} r={8} fill="#0e716f" stroke="white" strokeWidth="3" />
      {layers.map((v, k) => (
        <Tag x={508} y={67 + k * 79} w={223} h={59} key={k} c={i === k ? lime : 'white'}>
          {s.got.includes(k) ? '✓ ' : ''}
          {v}
        </Tag>
      ))}
    </Lab>
  )
}
function Stone({ x, y, k, kind = 0 }: { x: number; y: number; k: number; kind?: number }) {
  const id = useId()
  return (
    <g transform={cx(x, y, 0, k)}>
      <defs>
        <clipPath id={id}>
          <path d="M-107 42L-83 -55L-16 -85L67 -67L110 -3L88 62L0 81L-74 67Z" />
        </clipPath>
      </defs>
      <g clipPath={'url(#' + id + ')'}>
        <rect
          x="-120"
          y="-95"
          width="240"
          height="190"
          fill={['#706d88', '#9598a6', '#c69848', '#bb8065', '#b76e59', '#ed6b31'][kind]}
        />
        {kind === 4 || kind === 3
          ? range(12).map((i) => (
              <path
                key={i}
                d={'M-120 ' + (i * 18 - 94) + (kind === 4 ? 'q43 -29 87 0t88 0 89 0' : 'l240 16')}
                stroke={i % 2 ? '#74413d' : '#e0b178'}
                fill="none"
                strokeWidth="9"
              />
            ))
          : range(kind === 1 ? 48 : 168).map((j) => (
              <rect
                key={j}
                transform={cx(((j * 59 + j * j * 34) % 220) - 114, ((j * 43) % 166) - 83, j * 37)}
                width={kind === 1 ? 33 : 9}
                height={kind === 1 ? 17 : 5}
                fill={['#fff7', '#30304088', '#ffeebeaa'][j % 3]}
              />
            ))}
        <path d="M-83 -71L17 -21L-13 75H-120V-75Z" fill="#fff2" />
      </g>
      <path
        d="M-107 42L-83 -55L-16 -85L67 -67L110 -3L88 62L0 81L-74 67Z"
        stroke={ink}
        strokeWidth="5"
        strokeLinejoin="round"
        fill="none"
      />
    </g>
  )
}
function Crystal() {
  const { s, set, variantNo: n, check, fail } = useLab({ side: 0, fast: [0, 0], seen: [false, false] })
  const route = n % 2
  return (
    <Lab
      label="兩份相近成分岩漿冷卻後的晶粒大小比較"
      theme="sunset"
      bg="#f4e3c9"
      stats={[
        ['同批樣本', '2 份'],
        ['完成試片', s.seen.filter(Boolean).length],
      ]}
      panel={
        <>
          <Readout>
            甲送到{route ? '地下' : '地表'}，乙送到{route ? '地表' : '地下'}
            。地表快速散熱，地下冷卻較慢。做出兩張對照片。
          </Readout>
          <Pick name="試片" items={['甲', '乙']} value={s.side} onChange={(side) => set({ side })} />
          <Pick
            name="冷卻條件"
            items={['迅速散熱', '保溫慢冷']}
            value={s.fast[s.side]}
            onChange={(v) =>
              set({ fast: changeAt(s.fast, s.side, v), seen: changeAt(s.seen, s.side, false) })
            }
          />
          <Btn onClick={() => set({ seen: changeAt(s.seen, s.side, true) })}>冷卻取樣</Btn>
          <Go
            on={() =>
              !s.seen.every(Boolean)
                ? fail('兩張都取樣才能比較。')
                : check(
                    s.fast[0] === route && s.fast[1] !== route,
                    '冷得慢的那份，晶體成長的時間比較長，晶粒較粗。',
                    '對照兩個地點的散熱快慢，看看哪個有時間長出大晶體。',
                  )
            }
          >
            交付對照組
          </Go>
        </>
      }
    >
      {[0, 1].map((i) => (
        <g key={i}>
          <Tag x={171 + 318 * i} y={48} w={213} c={s.side === i ? tangerine : ink} text="white">
            {i ? '乙' : '甲'} · {(i + route) % 2 ? '地下' : '地表'}
          </Tag>
          <Stone x={171 + 318 * i} y={180} k={1.18} kind={s.seen[i] ? s.fast[i] : 5} />
          <T x={171 + 318 * i} y={308}>
            {!s.seen[i] ? '岩漿' : s.fast[i] ? '粗粒' : '細粒'}
          </T>
        </g>
      ))}
    </Lab>
  )
}
const stageNames = ['火成岩', '沉積物', '沉積岩', '變質岩', '岩漿'],
  actions = ['風化侵蝕', '沉積固結', '受熱受壓', '熔融', '冷卻結晶']
const routes = [
  [1, -1, 3, 4, -1],
  [-1, 2, -1, -1, -1],
  [1, -1, 3, 4, -1],
  [1, -1, -1, 4, -1],
  [-1, -1, -1, -1, 0],
]
function Cycle() {
  const { s, set, variantNo: n, fail, win } = useLab({ path: [] as number[] })
  const start = [0, 2, 3, 4][n],
    dest = [2, 0, 2, 3][n],
    node = s.path.at(-1) ?? start,
    limit = 3
  function go(i: number) {
    const next = routes[node][i]
    if (next < 0)
      return fail(
        '這段做不到。' +
          (node === 4
            ? '岩漿要先冷卻。'
            : node === 1
              ? '先讓鬆散沉積物成岩。'
              : '完全熔融和固態變質是不同路線。'),
      )
    set({ path: [...s.path, next] })
    if (next === dest) win('抵達' + stageNames[dest] + '！同一塊石頭能走過很多種地質旅程。')
    else if (s.path.length === limit - 1) fail('轉乘次數用光了。退回前一站走另一條路。')
  }
  return (
    <Lab
      label="岩石循環旅行，可以沿不同作用走回起點"
      theme="sunset"
      bg="#e9e2d1"
      stats={[
        ['現在', stageNames[node]],
        ['剩餘轉乘', limit - s.path.length + ' 次'],
      ]}
      panel={
        <>
          <Readout>目的地　{stageNames[dest]}。先看手上的材料，再選下一個地質作用。</Readout>
          <Row>
            {actions.map((k, i) => (
              <Btn disabled={s.path.length >= limit} key={k} onClick={() => go(i)}>
                {k}
              </Btn>
            ))}
          </Row>
          <Btn disabled={!s.path.length} onClick={() => set({ path: s.path.slice(0, -1) })}>
            退回上一站
          </Btn>
        </>
      }
    >
      <Stone x={330} y={144} k={1.22} kind={[1, 2, 3, 4, 5][node]} />
      {[start, ...s.path].map((v, i) => (
        <g key={i}>
          {i > 0 && <Line x={143 + (i - 1) * 161} u={180 + (i - 1) * 161} y={292} v={292} arrow />}
          <Tag
            x={90 + i * 161}
            y={292}
            w={118}
            c={i === s.path.length ? teal : 'white'}
            text={i === s.path.length ? 'white' : ink}
          >
            {stageNames[v]}
          </Tag>
        </g>
      ))}
    </Lab>
  )
}
export default function Rocks() {
  const a = useGame().a
  return a === 'a' ? <Probe /> : a === 'b' ? <Crystal /> : <Cycle />
}
