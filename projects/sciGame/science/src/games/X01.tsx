import {
  Lab,
  useLab,
  tangerine,
  sun,
  lime,
  colors,
  cx,
  at,
  changeAt,
  T,
  Tag,
  Tile,
  Line,
  Ball,
  Readout,
  Pick,
  Go,
} from './lab'
import { Row, Slide, Btn, useGame } from './core'
import { range } from '../lib/math'
function Shell({ x, y, w, ghost = false }: { x: number; y: number; w: number; ghost?: boolean }) {
  return (
    <g
      transform={cx(x, y, 0, w / 200)}
      strokeLinejoin="round"
      stroke={ghost ? '#ffdc51' : '#28685a'}
      strokeWidth={ghost ? 6 : 3}
      strokeDasharray={ghost ? '9 5' : undefined}
    >
      <path d="M-100 0Q0 -114 100 0Q0 114 -100 0Z" fill={ghost ? 'none' : '#8be3ab'} />
      {!ghost && (
        <>
          <path d="M-95 0H95" fill="none" strokeWidth="5" />
          {range(11).map((i) => {
            const x = (i - 5) * 15,
              y = 51 * (1 - (x / 100) ** 2)
            return (
              <path
                key={i}
                d={'M' + x + ' ' + -y + 'q10 ' + y + ' 0 ' + 2 * y}
                fill="none"
                strokeWidth="2.5"
              />
            )
          })}
          <circle cx="-32" r="13" fill="#2ea065" />
          <circle r="21" fill="#f6e99b" />
          <circle r="12" fill="#9d7064" />
        </>
      )}
    </g>
  )
}
function Scale() {
  const { s, set, check, variantNo: n, fail } = useLab({ zoom: 1, bar: 60 })
  const focus = [3, 4, 2, 5][n],
    w = s.zoom * 91
  return (
    <Lab
      label="浮游生物標本與底片上的金色輪廓，可水平調整下方標尺"
      theme="night"
      h={383}
      bg="#192e4c"
      stats={[
        ['底片寬', focus * 91 + ' 格'],
        ['目前影像', w + ' 格'],
        ['樣本實長', '35 μm'],
      ]}
      guide="黃色虛線是底片輪廓，綠色是標本照片。比例尺要代表 10 μm，也就是整個 35 μm 標本的 2/7。"
      panel={
        <>
          <Readout>把照片放大到與底片重合，再伸縮下方白線，標出相當於 10 μm 的格數。</Readout>
          <Slide
            name="照片倍率"
            min={1}
            max={6}
            unit=" 倍"
            value={s.zoom}
            onChange={(zoom) => set({ zoom })}
          />
          <Slide
            name="比例尺"
            min={10}
            max={160}
            step={2}
            unit=" 格"
            value={s.bar}
            onChange={(bar) => set({ bar })}
          />
          <Go
            on={() =>
              s.zoom !== focus
                ? fail('先對準底片輪廓，看看標本兩端。')
                : check(
                    s.bar === 26 * focus,
                    '比例尺復原！照片放大，影像與標尺都要一起變長。',
                    s.bar < 26 * focus ? '這條線還代表不到 10 μm。' : '比例尺太長了。',
                  )
            }
          >
            沖洗底片
          </Go>
        </>
      }
    >
      <rect x="26" y="15" width="608" height="352" rx="18" fill="#224b62" />
      {range(21).map((i) => (
        <Line key={i} x={70 + i * 26} u={70 + i * 26} y={40} v={320} c="#f1faff18" d={2} />
      ))}
      <Shell x={330} y={176} w={w} />
      <Shell x={330} y={176} w={focus * 91} ghost />
      <Line x={76} y={316} u={76 + s.bar} v={316} d={7} c="white" />
      {[76, 76 + s.bar].map((i) => (
        <Line key={i} x={i} u={i} y={300} v={332} c="white" d={6} />
      ))}
      <T x={128 + s.bar} y={316} c="white">
        10 μm
      </T>
    </Lab>
  )
}
const captions = ['細胞', '大分子', '原子']
const p = [-5, -8, -10]
function Zoom() {
  const { s, set, variantNo: n, good, fail, win } = useLab({ camera: 3, power: -3, k: 0 })
  const target = (s.k + n) % 3,
    index = p.indexOf(-s.camera),
    ang = (s.camera - 3) / 8
  function snap() {
    if (s.camera !== -p[target]) return fail('取景框還看不清指定的樣本。每次加一格，視野寬度縮小十倍。')
    if (s.power !== p[target]) return fail('把公尺當單位，分母是十的幾次方？記得負號。')
    if (s.k === 2) return win('微觀圖譜完成！放大十倍，視野涵蓋的長度變成十分之一。')
    set({ k: s.k + 1 })
    good('這個數量級拍好了。換下一個目標。')
  }
  return (
    <Lab
      label="連續縮小的取景框，十倍一站，可看到細胞、大分子與原子的代表尺度"
      h={384}
      theme="night"
      bg="#203252"
      stats={[
        ['視野寬度', '1 / 10^' + s.camera + ' m'],
        ['底片', s.k + 1 + ' / 3'],
      ]}
      guide="尺寸依示意樣本選定，實際大小會不同。這是跨尺度的想像鏡頭，光學顯微鏡看不見單顆原子。"
      panel={
        <>
          <Readout>拍攝{captions[target]}，並填上換成公尺後的指數。</Readout>
          <Slide name="十倍變焦" min={3} max={11} value={s.camera} onChange={(camera) => set({ camera })} />
          <Row>
            <Btn onClick={() => set({ camera: Math.max(3, s.camera - 1) })}>退一站</Btn>
            <Btn onClick={() => set({ camera: Math.min(11, s.camera + 1) })}>進一站</Btn>
          </Row>
          <Readout>視野 = 1 × 10^({s.power}) m</Readout>
          <Slide name="公尺指數" min={-11} max={-2} value={s.power} onChange={(power) => set({ power })} />
          <Go on={snap}>拍攝樣本</Go>
        </>
      }
    >
      <circle cx={330} cy={167} r={139} fill="#0e2039" stroke="#5f97a1" strokeWidth="8" />
      {index < 0 ? (
        range(45).map((i) => {
          const [x, y] = at(i * 137, 12 + Math.sqrt(i) * 16, 330, 167)
          return <circle cx={x} cy={y} key={i} r={2 + ang * 7} fill="#8da8c1" opacity=".48" />
        })
      ) : index === 0 ? (
        <Shell x={330} y={162} w={216} />
      ) : index === 1 ? (
        range(13).map((i) => {
          const [x, y] = at(i * 77, 19 + i * 6, 330, 158)
          return (
            <g key={i}>
              <Line x={330} y={158} u={x} v={y} d={7} c={lime} />
              <Ball x={x} y={y} c={colors[i % 4]} r={21} />
            </g>
          )
        })
      ) : (
        <>
          {range(9).map((i) => (
            <circle key={i} cx={330} cy={165} r={105 - i * 9} fill="#8ddeff18" />
          ))}
          <circle cx={330} cy={165} r={14} fill={sun} />
        </>
      )}
      <Tag x={330} y={276} w={196}>
        {index >= 0 ? captions[index] : '樣本間隙'}
      </Tag>
      {range(9).map((i) => (
        <Tile
          x={62 + i * 67}
          y={345}
          w={54}
          h={48}
          key={i}
          label={'變焦第 ' + (i + 3) + ' 站'}
          on={() => set({ camera: i + 3 })}
          active={s.camera === i + 3}
        >
          {i + 3}
        </Tile>
      ))}
    </Lab>
  )
}
function Match() {
  const { s, set, check, variantNo: n } = useLab({ image: 0, mark: [1, 1] })
  const unit = 5,
    actual = [4, 6, 3, 5][n],
    candidate = [actual - 1, actual + 2, actual]
  const idx = (s.image + n) % 3,
    sizes = [actual, candidate[idx]],
    px = [30, [(30 * actual) / (actual - 1), 23, 41][idx]]
  return (
    <Lab
      label="兩張各有獨立比例尺的標本照片，從左緣量到右緣"
      h={387}
      theme="sea"
      stats={[
        ['甲量測', s.mark[0] * unit + ' μm'],
        ['乙量測', s.mark[1] * unit + ' μm'],
      ]}
      guide="游標從標本最左端開始，每移一格都是 5 μm。尺的圖上距離不同，量得的真實長度可以相同。"
      panel={
        <>
          <Readout>挑一張和甲同樣長的乙照片。讓兩根直線都碰到各自標本的最右端。</Readout>
          <Pick
            name="乙照片"
            items={['乙一', '乙二', '乙三']}
            value={s.image}
            onChange={(image) => set({ image, mark: [s.mark[0], 1] })}
          />
          {['甲', '乙'].map((l, i) => (
            <Slide
              key={l}
              name={l + '游標'}
              min={0}
              max={Math.min(9, Math.floor(269 / px[i]))}
              value={s.mark[i]}
              onChange={(v) => set({ mark: changeAt(s.mark, i, v) })}
            />
          ))}
          <Go
            on={() =>
              check(
                sizes.every((v, i) => s.mark[i] === v) && sizes[0] === sizes[1],
                '兩份樣本一樣長，照片放大的倍數卻不同。',
                !sizes.every((v, i) => s.mark[i] === v)
                  ? '對齊右邊緣，再比較刻度。'
                  : '兩條標尺讀值不同，換張乙照片。',
              )
            }
          >
            配對標本
          </Go>
        </>
      }
    >
      {sizes.map((v, i) => (
        <g key={i} transform={cx(36 + i * 325, 0)}>
          <rect x="-24" y={16} width="310" height="350" rx="20" fill={i ? '#fff0d6' : '#d3e7f9'} />
          <T x={131} y={55}>
            {i ? '乙' + (s.image + 1) : '甲'}
          </T>
          <Shell x={(v * px[i]) / 2} y={166} w={v * px[i]} />
          <Line x={0} y={259} u={Math.min(9, Math.floor(269 / px[i])) * px[i]} v={259} d={4} />
          {range(Math.min(9, Math.floor(269 / px[i])) + 1).map((j) => (
            <Line key={j} x={j * px[i]} u={j * px[i]} y={249} v={270} d={4} />
          ))}
          <Line x={s.mark[i] * px[i]} y={85} u={s.mark[i] * px[i]} v={270} c={tangerine} dash="7 5" d={4} />
          <Tag x={131} y={310} w={189}>
            每格 5 μm
          </Tag>
        </g>
      ))}
    </Lab>
  )
}
export default function MissingScale() {
  const { a } = useGame()
  return a === 'a' ? <Scale /> : a === 'b' ? <Zoom /> : <Match />
}
