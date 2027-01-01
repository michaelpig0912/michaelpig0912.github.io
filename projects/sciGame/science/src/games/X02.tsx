import { Lab, useLab, ink, lilac, cx, at, T, Tag, Line, Sky, Readout, Pick, Go } from './lab'
import { Row, Slide, Btn, useGame } from './core'
import { range, clamp, round } from '../lib/math'
import { useId } from 'react'
const planets = ['月球', '地球', '太陽']
function Globe({ r, i, x = 0, y = 0 }: { r: number; i: number; x?: number; y?: number }) {
  return (
    <g transform={cx(x, y, 0, r / 100)}>
      <circle r="100" fill={['#d1c8ae', '#3e9fc8', '#ffae37'][i]} />
      {i === 1 ? (
        <path
          d="M-54 -76L-14 -88L-22 -48L-7 -17L-31 4L-67 -8L-76 -33ZM7 -43L34 -72L81 -31L61 -3L86 12L69 28L46 23L24 61L8 74L-10 36L5 12L-2 -8Z"
          fill="#8ed494"
        />
      ) : (
        range(10).map((j) => {
          const [u, v] = at(j * 126, 18 + j * 7)
          return <circle key={j} cx={u} cy={v} r={8 + (j % 3) * 6} fill={i ? '#fa693f90' : '#8a867658'} />
        })
      )}
      <path d="M-91 41A100 100 0 0 0 98 20Q10 85 -91 41Z" fill="#1e2d502d" />
    </g>
  )
}
function Scope() {
  const { s, set, variantNo: n, good, win, fail } = useLab({ e: 5, j: 0 })
  const k = (s.j + n) % 3,
    size = [3.47e6, 1.27e7, 1.39e9][k],
    ratio = size / (5 * 10 ** s.e)
  const id = useId()
  function photo() {
    if (ratio > 1 || ratio < 0.2)
      return fail(ratio > 1 ? '太近，邊緣被切掉了。再退一站。' : '太遠了，再靠近一站。')
    if (s.j === 2) return win('三張都入鏡了。鏡頭退一站，視野增加到十倍，物體的圖上直徑縮為十分之一。')
    good(planets[k] + '直徑約 ' + size / 1000 + ' km。')
    set({ j: s.j + 1 })
  }
  return (
    <Lab
      label="直徑五倍某十次方公尺的圓形觀察窗，一次放大或縮小十倍"
      h={397}
      theme="night"
      bg="#101937"
      stats={[
        ['天體', planets[k]],
        ['占視野寬', ratio < 0.001 ? '不足 0.1%' : round(ratio * 100, 1) + '%'],
        ['相簿', s.j + 1 + ' / 3'],
      ]}
      guide="每退一站，視野寬度增加到十倍。直徑使用代表性數量級與概數，取景示意省略距離與亮度差異。"
      panel={
        <>
          <Readout>
            為{planets[k]}取景，直徑約 {size / 1000} km。完整入鏡，並占視野寬度兩成以上。
          </Readout>
          <Slide name="視野公尺指數" min={5} max={11} value={s.e} onChange={(e) => set({ e })} />
          <Row>
            <Btn disabled={s.e === 5} onClick={() => set({ e: s.e - 1 })}>
              靠近十倍
            </Btn>
            <Btn disabled={s.e === 11} onClick={() => set({ e: s.e + 1 })}>
              退後十倍
            </Btn>
          </Row>
          <Go on={photo}>收進相簿</Go>
        </>
      }
    >
      <Sky h={397} base={654} night />
      <defs>
        <clipPath id={id}>
          <circle cx={330} cy={180} r={151} />
        </clipPath>
      </defs>
      <circle cx={330} cy={180} r={151} stroke="#a7d8ed" strokeWidth="10" fill="#0f1732" />
      <g clipPath={'url(#' + id + ')'}>
        <Globe i={k} x={330} y={180} r={clamp(ratio, 0.003, 12) * 151} />
      </g>
      <Globe i={k} x={560} y={183} r={49} />
      <rect
        x={560 - Math.min(65, 49 / ratio)}
        y={183 - Math.min(65, 49 / ratio)}
        width={2 * Math.min(65, 49 / ratio)}
        height={2 * Math.min(65, 49 / ratio)}
        fill="none"
        stroke="white"
        strokeWidth="2.5"
      />
      <T x={560} y={83} c="white">
        全貌
      </T>
      <T x={560} y={279} c="white">
        {ratio > 1 ? round(ratio, 2) + ' 倍' : '已入鏡'}
      </T>
      {[-1, 1].map((j) => (
        <g key={j}>
          <Line x={330 + 151 * j} y={180} u={330 + 112 * j} v={180} c="white" />
          <Line x={330} y={180 + 151 * j} u={330} v={180 + 112 * j} c="white" />
        </g>
      ))}
      <Tag x={330} y={363} w={260}>
        視野 5 × 10^{s.e} m
      </Tag>
    </Lab>
  )
}
function Lens() {
  const { s, set, variantNo: n, win, good, fail } = useLab({ k: 0, m: 1, u: 0 })
  const jobs = ['測出一顆植物細胞的長度', '俯拍完整的森林樣區', '看整個地球的生物圈'],
    now = (s.k + n) % 3
  const units = ['μm', 'm', 'km'],
    rangeNames = [100, 300, 15000],
    step = [-6, 0, 3][s.m] - [-6, 0, 3][s.u],
    value = rangeNames[s.m] * 10 ** step
  function file() {
    if (now !== s.m) return fail('換一個鏡頭，找能拍到整個目標又不會小到看不見的距離。')
    if (s.u !== now) return fail('同一把標尺，換算成 1～20000 之間的數字比較好讀。')
    if (s.k === 2) return win('照片歸檔了。不同的空間尺度，需要不同儀器與合適的長度單位。')
    good('影像與長度吻合。')
    set({ k: s.k + 1 })
  }
  return (
    <Lab
      label="顯微鏡、空拍和衛星的取景範圍，標尺由相同長度換算顯示"
      h={363}
      theme="sky"
      stats={[
        ['鏡頭', ['顯微', '空拍', '衛星'][s.m]],
        ['任務', s.k + 1 + ' / 3'],
      ]}
      guide="選好能拍完整目標的鏡頭，再讓標尺的數字介於 1 和 20000 之間。1 m 等於一百萬 μm，1 km 等於一千 m。"
      panel={
        <>
          <Readout>{jobs[now]}</Readout>
          <Pick name="儀器" items={['顯微鏡', '空拍機', '衛星']} value={s.m} onChange={(m) => set({ m })} />
          <Pick name="長度標籤" items={units} value={s.u} onChange={(u) => set({ u })} />
          <Go on={file}>保留照片</Go>
        </>
      }
    >
      {s.m === 2 ? (
        <>
          <Sky night h={363} base={527} />
          <Globe i={1} x={330} y={139} r={118} />
        </>
      ) : s.m === 1 ? (
        <>
          <rect width="660" height="363" fill="#aad097" />
          <path d="M300 0Q130 142 300 204T400 363" fill="none" stroke="#65bbcf" strokeWidth="44" />
          {range(57).map((i) => (
            <g key={i} transform={cx(((i * 141) % 260) + (i % 2 ? 404 : -7), (i * 49) % 263)}>
              <circle r="31" fill="#447557" />
              <circle cx="-8" cy="-8" r={23} fill={['#7aba6f', '#5bb58c', '#8dc466'][i % 3]} />
            </g>
          ))}
        </>
      ) : (
        <>
          <rect width="660" height="363" fill="#20524c" />
          {range(6).map((i) => (
            <g key={i} transform={cx(16 + (i % 3) * 211, 18 + Math.floor(i / 3) * 126)}>
              <rect width="204" height="119" rx="20" fill="#b4df9c" stroke="#7bc084" strokeWidth="7" />
              <rect x="20" y="17" width="134" height="84" rx="15" fill="#dbf3d8" />
              <circle cx="171" cy="36" r="19" fill={lilac} />
            </g>
          ))}
        </>
      )}
      <rect y="275" width="660" height="88" fill={ink} />
      <Line x={s.m === 2 ? 190.5 : 30} y={297} u={s.m === 2 ? 469.5 : 630} v={297} d={4} c="white" />
      {(s.m === 2 ? [190.5, 469.5] : [30, 630]).map((x) => (
        <Line key={x} x={x} u={x} y={284} v={310} c="white" d={5} />
      ))}
      <T x={330} y={332} c="white">
        標尺 {value < 0.01 || value > 1e6 ? value.toExponential(1) : round(value, 5)} {units[s.u]}
      </T>
    </Lab>
  )
}
function Hall() {
  const { s, set, variantNo: n, check, fail } = useLab({ ratio: 1, moon: 5 })
  const length = [75, 50, 30, 25][n],
    gap = (384400 / (s.ratio * 1e6)) * 100,
    earth = 150 / s.ratio,
    mm = 12.7 / s.ratio
  const x = 63 + 534 * (1 - clamp(earth / length))
  return (
    <Lab
      label="把日地平均距離縮入走廊，下方另用局部公分尺配置地月距離"
      theme="night"
      h={403}
      stats={[
        ['模型日地距離', round(earth, 2) + ' m'],
        ['模型地球直徑', round(mm, 2) + ' mm'],
      ]}
      guide="日地約 1.5 億公里，地月平均約 38.44 萬公里。圖示天體為可見性放大，下方的公分尺另放大顯示局部。"
      panel={
        <>
          <Readout>日地距離要剛好占滿 {length} m 走廊。月球模型放在離地球幾公分？取到小數第一位。</Readout>
          <Slide
            name="每公尺代表百萬公里"
            min={1}
            max={10}
            value={s.ratio}
            onChange={(ratio) => set({ ratio })}
          />
          <Slide
            name="模型地月距離"
            max={40}
            step={0.1}
            value={s.moon}
            unit=" cm"
            onChange={(moon) => set({ moon })}
          />
          <Go
            on={() =>
              Math.abs(earth - length) > 0.01
                ? fail(
                    earth > length
                      ? '地球掉到走廊外面了，讓一公尺代表更遠的距離。'
                      : '整條走廊還有空間，放大模型。',
                  )
                : check(
                    round(gap, 1) === s.moon,
                    '距離對上了！同一比例下，地球模型直徑只有 ' + round(mm, 2) + ' mm。',
                    s.moon > gap ? '月球放得太遠。' : '把地月公里數除以比例，再把公尺換成公分。',
                  )
            }
          >
            驗收走廊
          </Go>
        </>
      }
    >
      <Sky night base={600} h={403} />
      <Tag x={330} y={43} w={206}>
        全長 {length} m
      </Tag>
      <Line x={63} y={122} u={597} v={122} c="#d5edfc" d={4} dash="7 5" />
      <Globe x={597} y={122} r={44} i={2} />
      {earth <= length ? (
        <Globe x={x} y={122} r={28} i={1} />
      ) : (
        <Tag x={155} y={120} w={215}>
          ← 地球在門外
        </Tag>
      )}
      <rect x="35" y="207" width="590" height="159" rx="18" fill="#141b36" />
      <T x={330} y={238} c="white">
        地球旁 · 局部放大（cm）
      </T>
      {range(9).map((i) => (
        <g key={i}>
          <Line x={84 + i * 62} u={84 + i * 62} y={298} v={320} c="#d7ebff" />
          <T x={84 + i * 62} y={343} z={19} c="white">
            {i * 5}
          </T>
        </g>
      ))}
      <Line x={84} u={580} y={298} v={298} c="white" />
      <Globe x={84} y={282} i={1} r={24} />
      <Globe x={84 + s.moon * 12.4} y={282} i={0} r={13} />
    </Lab>
  )
}
export default function Galaxy() {
  const { a } = useGame()
  return a === 'a' ? <Scope /> : a === 'b' ? <Lens /> : <Hall />
}
