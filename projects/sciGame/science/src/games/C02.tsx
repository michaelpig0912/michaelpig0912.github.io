import { Lab, useLab, ink, tangerine, lilac, sun, cx, T, Tag, Line, Readout, Pick, Go } from './lab'
import { Slide } from './core'
import { range, clamp, round } from '../lib/math'
function Racer({ x, y, w }: { x: number; y: number; w: number }) {
  return (
    <g transform={cx(x, y, 0, w / 330)}>
      <path
        d="M9 25L0 -10Q3 -35 39 -40L97 -96H201L255 -43L310 -33Q330 -25 330 18L308 32H30Z"
        fill="#eb5846"
        stroke={ink}
        strokeWidth="6"
        strokeLinejoin="round"
      />
      <path
        d="M63 -44L104 -84H144V-44ZM159 -84H195L235 -44H159Z"
        fill="#d6f4f9"
        stroke={ink}
        strokeWidth="5"
      />
      <path d="M9 0H321" stroke="#ffdf83" strokeWidth="10" />
      <circle cx={158} cy={-9} r={26} fill="#fff9e9" />
      <T x={158} y={-9} z={29}>
        7
      </T>
      {[61, 267].map((i) => (
        <g key={i}>
          <circle cx={i} cy="28" r="34" fill={ink} />
          <circle cx={i} cy="28" r="22" fill="#bac7cf" />
          <circle cx={i} cy="28" r="9" fill="#587582" />
        </g>
      ))}
    </g>
  )
}
export default function Repair() {
  const {
    a,
    s,
    set,
    variantNo: n,
    fail,
    check,
  } = useLab({ left: 1, right: 9, qty: 1, thick: 1, size: 0, unit: 0, mult: 0, trial: false })
  const l = 2.2 + n * 0.3,
    len = 5.4 - n * 0.2,
    r = l + len,
    thick = 1.3 + n * 0.2,
    mm = [38, 45, 62, 55][n],
    ratio = [4, 3, 2, 5][n],
    units = ['mm', 'cm', 'm'],
    factor = [1, 10, 1000],
    target = mm * ratio,
    width = [85, 165, 240, 326],
    qty = [1, 3, 5, 10][s.qty]
  if (a === 'a') {
    const x = (v: number) => 42 + 65 * (v - 1)
    return (
      <Lab
        label="斷掉的公分尺和車軸，可拖左右標線"
        theme="sky"
        bg="#dae9f2"
        stats={[
          ['讀值差', round(s.right - s.left, 1) + ' cm'],
          ['最小刻度', '1 cm'],
        ]}
        guide="拖曳最靠近的虛線或用滑桿，讀到 0.1 cm。兩端允許約 0.1 cm 的估讀差。"
        onDrag={(p) => {
          const t = round(clamp((p - 42) / 65 + 1, 1, 10), 1)
          set(Math.abs(t - s.left) <= Math.abs(t - s.right) ? { left: t } : { right: t })
        }}
        panel={
          <>
            <Readout>車軸的兩端都落在整格之間。尺頭缺了，還是能量！</Readout>
            <Slide
              name="左端"
              value={s.left}
              min={1}
              max={10}
              step={0.1}
              onChange={(left) => set({ left })}
              unit=" cm"
            />
            <Slide
              name="右端"
              value={s.right}
              min={1}
              max={10}
              step={0.1}
              onChange={(right) => set({ right })}
              unit=" cm"
            />
            <Slide
              name="替換件"
              max={8}
              step={0.1}
              value={s.size}
              onChange={(size) => set({ size })}
              unit=" cm"
            />
            <Go
              on={() => {
                if (Math.abs(s.left - l) > 0.101 || Math.abs(s.right - r) > 0.101)
                  return fail('兩條虛線還沒對上金屬的外緣。')
                check(
                  Math.abs(s.size - len) < 0.101,
                  '輪框合上了！兩端相減就能略過斷掉的部分。',
                  '用右端讀值減去左端讀值，試試最接近的零件。',
                )
              }}
            >
              裝上車軸
            </Go>
          </>
        }
      >
        <Racer x={228} y={79} w={204} />
        <rect
          x={x(l)}
          y={142}
          width={len * 65}
          height="30"
          rx="5"
          stroke={ink}
          strokeWidth="4"
          fill="#7891aa"
        />
        <rect x={x(l)} y="147" width={len * 65} height="9" fill="#d8eef7" />
        {[l, r].map((v, i) => (
          <rect key={v} x={x(v) - i * 14} y="127" width="14" height="60" rx="4" fill="#36546a" />
        ))}
        <path d="M25 212H651V307H25L36 288L18 265L32 240Z" fill="#ffdf96" stroke="#a7753a" strokeWidth="3" />
        {range(10).map((i) => (
          <g key={i}>
            <Line x={x(i + 1)} y={212} u={x(i + 1)} v={245} />
            <T x={x(i + 1)} y={274} z={24}>
              {i + 1}
            </T>
          </g>
        ))}
        {[s.left, s.right].map((v, i) => (
          <g key={i}>
            <Line x={x(v)} y={103} u={x(v)} v={252} c={i ? lilac : tangerine} d={4} dash="7 6" />
            <circle cx={x(v)} cy="103" r="11" fill={i ? lilac : tangerine} />
          </g>
        ))}
        <T x={330} y={329} z={18}>
          單位 cm
        </T>
      </Lab>
    )
  }
  if (a === 'b') {
    const measured = round(qty * thick),
      error = 0.5 / qty
    return (
      <Lab
        label="垂直量尺前疊起來的墊片"
        theme="sky"
        bg="#e1ecf5"
        stats={[
          ['整疊讀值', measured + ' mm'],
          ['單片誤差上限', '±' + round(error, 3) + ' mm'],
        ]}
        guide="這次量具會四捨五入到整毫米。把整疊讀值與最大誤差都除以片數。"
        panel={
          <>
            <Readout>工單要求估計誤差在 ±0.06 mm 內。墊片厚度相同，夾緊後沒有空隙。</Readout>
            <Pick
              name="疊幾片"
              items={['1 片', '3 片', '5 片', '10 片']}
              value={s.qty}
              onChange={(qty) => set({ qty })}
            />
            <Slide
              name="單片厚度"
              value={s.thick}
              min={0.5}
              max={3}
              step={0.1}
              unit=" mm"
              onChange={(thick) => set({ thick })}
            />
            <Go
              on={() =>
                error > 0.06
                  ? fail('讀數晃動分給每片還太多。再疊幾片試試。')
                  : check(
                      Math.abs(s.thick - thick) < 0.06,
                      '輪框沒有晃動！同樣的讀值誤差分攤到更多片了。',
                      '把整疊的毫米數除以片數。',
                    )
              }
            >
              試裝墊片
            </Go>
          </>
        }
      >
        <rect width="660" y="290" height="60" fill="#adbdc8" />
        <rect
          x="140"
          y="22"
          width="89"
          height="290"
          rx="15"
          fill="#ffe1a2"
          stroke="#b77439"
          strokeWidth="3"
        />
        {range(21).map((i) => (
          <g key={i}>
            <Line x={i % 5 ? 211 : 191} y={290 - i * 12.5} u={229} v={290 - i * 12.5} d={2} />
            {i % 5 === 0 && (
              <T x={171} y={290 - i * 12.5} z={19}>
                {i}
              </T>
            )}
          </g>
        ))}
        {range(qty).map((i) => (
          <g key={i} transform={cx(402, 289 - (i + 1) * thick * 12.5)}>
            <rect
              x={-115}
              width={230}
              height={thick * 12.5}
              rx={7}
              fill="#91a8b7"
              stroke={ink}
              strokeWidth="2"
            />
            <rect x={-80} width={24} height={thick * 12.5 - 2} fill="#cee2e6" />
          </g>
        ))}
        <Line
          x={531}
          y={289 - qty * thick * 12.5}
          u={230}
          v={289 - qty * thick * 12.5}
          c={tangerine}
          dash="9 5"
          arrow
        />
        <Tag x={393} y={326}>
          共 {qty} 片
        </Tag>
      </Lab>
    )
  }
  const num = round(s.size * factor[s.unit], 2)
  return (
    <Lab
      label="縮尺藍圖和要交付的車身"
      bg="#164965"
      theme="sky"
      stats={[
        ['圖上', mm + ' mm'],
        ['圖紙比例', '1 ∶ ' + ratio],
        ['交付尺寸', s.size + ' ' + units[s.unit]],
      ]}
      panel={
        <>
          <Readout>
            這次圖面是實車的 {ratio} 分之一。照指定單位「{n % 2 ? 'mm' : 'cm'}」下單。
          </Readout>
          <Pick
            name="換算方向"
            items={['維持', '乘 ' + ratio, '除 ' + ratio]}
            value={s.mult}
            onChange={(mult) => set({ mult })}
          />
          <Pick name="下單單位" items={units} value={s.unit} onChange={(unit) => set({ unit, size: 0 })} />
          <Slide
            name="下單長度"
            value={s.size}
            max={[320, 32, 0.32][s.unit]}
            unit={' ' + units[s.unit]}
            step={[1, 0.1, 0.001][s.unit]}
            display={s.size + ' ' + units[s.unit]}
            onChange={(size) => set({ size })}
          />
          <Go
            on={() =>
              s.mult !== 1
                ? fail('模型比圖紙更長，先找對放大的方向。')
                : s.unit !== 1 - (n % 2)
                  ? fail('交貨單指定的單位和你選的不一樣。')
                  : check(
                      Math.abs(num - target) < 0.01,
                      '交貨完成！換單位不會改變零件真正的尺寸。',
                      '圖上的毫米要先放大，再轉成工單單位。',
                    )
            }
          >
            送出工單
          </Go>
        </>
      }
    >
      {range(34).map((i) => (
        <Line key={i} x={i * 20} y={0} u={i * 20} v={350} c="#417594" d={1} />
      ))}
      {range(18).map((i) => (
        <Line key={i} x={0} y={i * 20} u={660} v={i * 20} c="#417594" d={1} />
      ))}
      <Racer x={330 - width[n] / 2} y={122} w={width[n]} />
      <Line x={330 - width[n] / 2} y={195} u={330 + width[n] / 2} v={195} c="white" />
      <Tag x={330} y={195} w={105}>
        {mm} mm
      </Tag>
      <rect x={70} y={254} width={520} height={39} rx={12} fill="#193548" />
      <rect x={70} y={254} width={Math.min(520, (520 * num) / 320)} height={39} rx={12} fill={sun} />
      <Line
        x={70 + (520 * target) / 320}
        y={238}
        u={70 + (520 * target) / 320}
        v={309}
        c="white"
        dash="5 4"
      />
      <T x={330} y={325} c="white" z={19}>
        工單預覽　虛線是車庫的停車格
      </T>
    </Lab>
  )
}
