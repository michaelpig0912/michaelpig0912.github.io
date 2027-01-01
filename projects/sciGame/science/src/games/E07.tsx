import { Lab, useLab, ink, cx, T, Tag, Line, Sky, Readout, Pick, Go, Sequence } from './lab'
import { Slide } from './core'
import { range, clamp, round } from '../lib/math'
import { useId } from 'react'
const paint = ['#886950', '#c98556', '#ebba78', '#914f43', '#e1a66c', '#936d63', '#9e9075']
function Fossil({ x, y, id }: { x: number; y: number; id: number }) {
  return (
    <g transform={cx(x, y)} fill="#fff0b6" stroke="#644535" strokeWidth="2.5" strokeLinejoin="round">
      {id === 1 ? (
        <>
          <path d="M-5 14C-38 -11 2 -33 17 -8Q25 15 -5 14Z" />
          <path d="M-4 13Q15 10 12 -4C10 -18 -13 -12 -10 2Q-8 11 2 6Q8 1 1 -3L-2 0" fill="none" />
        </>
      ) : id === 2 ? (
        <>
          <path d="M-16 -15L-6 -8Q7 -17 22 0Q10 16 -6 9L-16 15V-15Z" />
          <circle cx="10" cy="-3" r="1.5" />
          <path d="M-4 -7V7M2 -7V7" />
        </>
      ) : id === 3 ? (
        <path d="M-18 6Q-17 -18 19 -12Q20 14 -18 6L15 -9L-24 12Z" />
      ) : (
        <path d="M-6 12Q-27 -4 -16 -10Q-9 -19 0 -14Q16 -20 19 -7Q23 0 5 12Z M0 12V-13M0 12L14 -11M0 12L-14 -11" />
      )}
    </g>
  )
}
function Layer({
  x,
  y,
  k,
  w = 260,
  fossil,
}: {
  x: number
  y: number
  k: number
  w?: number
  fossil?: number
}) {
  return (
    <g transform={cx(x, y)}>
      <rect width={w} height="44" fill={paint[k]} stroke="#694331" strokeWidth="2" />
      {range(18).map((j) => (
        <path
          key={j}
          d={'M' + (4 + ((j * 37) % (w - 23))) + ' ' + (6 + ((j * 19) % 30)) + 'l11 -2'}
          stroke="#4b392c3b"
          strokeWidth="3"
          strokeLinecap="round"
        />
      ))}
      {fossil !== undefined && (
        <>
          <Fossil x={w * 0.28} y={22} id={fossil} />
          <Fossil x={w * 0.72} y={22} id={fossil} />
        </>
      )}
    </g>
  )
}
function Cliff() {
  const {
    s,
    set,
    variantNo: n,
    a,
    check,
    fail,
  } = useLab({ y: 0, layer: 0, line: 0, order: [2, 0, 3, 1], sel: -1 })
  const clip = useId()
  const A = a === 'a',
    B = a === 'b',
    off = [29, -42, 51, -31][n],
    lost = 1 + (n % 3)
  const names = ['下層沉積', '魚化石層沉積', '斷層切開', '最上層覆蓋']
  const goal = B ? [0, 1, 2, 3] : []
  const y = (k: number) => 291 - k * 44,
    top = y(4)
  const fossils = [0, 3, 2, 1, 0],
    titles = ['貝殼', '螺旋殼', '魚骨', '樹葉']
  return (
    <Lab
      label="左右兩處露頭，具化石標記、截切斷層與沉積空白"
      bg="#f5e8c8"
      theme="sunset"
      h={394}
      onDrag={
        A
          ? (_, v) =>
              set({ y: clamp(round(v - 225 - off), Math.max(-62, -55 - off), Math.min(62, 57 - off)) })
          : undefined
      }
      stats={
        A
          ? [
              ['右岸移動', s.y + ' 格'],
              ['方向', s.y < 0 ? '上移' : s.y > 0 ? '下移' : '原位'],
            ]
          : B
            ? [
                ['事件', 4],
                ['剖面', '未倒轉'],
              ]
            : [
                ['對照露頭', '五層'],
                ['右岸', '四層'],
              ]
      }
      guide={
        A
          ? '拖動右岸或用滑桿。比對同一組化石，別只看山頂有多高。'
          : B
            ? '深色斜線是晚於下方岩層的斷層。最上方綠色地層連續、沒有錯移。'
            : '右岸的波浪線代表侵蝕後再沉積的接觸面。從下方開始數，找出其下仍保留幾層。'
      }
      panel={
        <>
          {A ? (
            <>
              <Readout>將右岸上下移動，讓樹葉、魚骨和螺旋殼的化石帶重新對齊。</Readout>
              <Slide
                name="右岸移動"
                min={Math.max(-62, -55 - off)}
                max={Math.min(62, 57 - off)}
                value={s.y}
                onChange={(y) => set({ y })}
              />
              <Go
                on={() =>
                  check(
                    Math.abs(s.y + off) <= 2,
                    '三組化石都連起來了！兩岸留下同一段地層紀錄。',
                    s.y + off > 0 ? '右岸的化石還偏低。' : '右岸掛得太高了。',
                  )
                }
              >
                接合兩岸
              </Go>
            </>
          ) : B ? (
            <>
              <Readout>依最先到最後排列，魚骨出現時上面還沒有綠色岩層。</Readout>
              <Sequence
                names={names}
                order={s.order}
                selected={s.sel}
                onChange={(order, sel) => set({ order, sel })}
              />
              <Go
                on={() =>
                  check(
                    s.order.join() === goal.join(),
                    '時間線接上了。斷層切過含魚骨的層，但上方覆蓋層沒有被切開。',
                    '先看魚骨層和下層的上下，再看斷層穿過哪些岩層。',
                  )
                }
              >
                重播地史
              </Go>
            </>
          ) : (
            <>
              <Pick name="缺少的化石層" items={titles} value={s.layer} onChange={(layer) => set({ layer })} />
              <Slide name="接觸面下方有幾層" max={4} value={s.line} onChange={(line) => set({ line })} />
              <Go
                on={() =>
                  s.layer !== fossils[lost]
                    ? fail('和左岸一一比對，中間少了哪一種圖案？')
                    : check(
                        s.line === lost,
                        '找到缺頁！較早形成的地層有一部分在後來被移除了。',
                        '從右岸底部往上數到波浪線。',
                      )
                }
              >
                補回缺頁
              </Go>
            </>
          )}
        </>
      }
    >
      <Sky base={335} h={394} />
      <Tag x={155} y={35} w={124}>
        左岸
      </Tag>
      {!A && (
        <Tag x={507} y={35} w={124}>
          右岸
        </Tag>
      )}
      {B && (
        <defs>
          <clipPath id={clip + 'L'}>
            <path d="M0 0H435L274 394H0Z" />
          </clipPath>
          <clipPath id={clip + 'R'}>
            <path d="M435 0H660V394H274Z" />
          </clipPath>
        </defs>
      )}
      <g clipPath={B ? 'url(#' + clip + 'L)' : undefined}>
        {range(5).map((k) => (
          <Layer x={34} y={y(k)} k={k} key={k} w={B ? 365 : 281} fossil={fossils[k]} />
        ))}
      </g>
      <g clipPath={B ? 'url(#' + clip + 'R)' : undefined}>
        {range(5)
          .filter((k) => A || B || k !== lost)
          .map((k, j) => (
            <Layer
              key={k}
              x={B ? 275 : 345}
              y={y(j) + (A ? s.y + off : B ? 20 : 0)}
              w={B ? 351 : 281}
              k={k}
              fossil={fossils[k]}
            />
          ))}
      </g>
      {A &&
        [1, 3].map((k) => <Line key={k} x={255} y={y(k) + 22} u={406} v={y(k) + 22} c="white" dash="6 5" />)}
      {B && (
        <>
          <path d="M391 107L286 363" stroke={ink} strokeWidth="9" />
          <rect x="31" y="71" width="599" height="65" fill="#7c9a67" stroke="#475d3c" strokeWidth="4" />
          <T x={330} y={101} c="white">
            連續覆蓋層
          </T>
        </>
      )}
      {!A && !B && (
        <>
          <path
            d={'M346 ' + (y(lost) + 44) + 'q10 -9 20 0t20 0'.repeat(7)}
            fill="none"
            stroke="#fff0a2"
            strokeWidth="6"
          />
          <Line x={326} u={639} y={335 - s.line * 44} v={335 - s.line * 44} c="#f3fbfc" dash="6 4" d={3} />
        </>
      )}
      {A && (
        <>
          <rect
            x="341"
            y={top + off + s.y}
            width="289"
            height="220"
            stroke="#faedbc"
            strokeWidth="4"
            strokeDasharray="8 7"
            fill="none"
          />
          <Tag x={507} y={35} w={124}>
            右岸
          </Tag>
        </>
      )}
    </Lab>
  )
}
export default Cliff
