import { Lab, useLab, ink, teal, blue, sun, lime, cx, Tag, Line, Plot, Ball, Readout, Go } from './lab'
import { Slide, Btn, useTick, useGame } from './core'
import { range, round, pathFor } from '../lib/math'
function Surface() {
  const { s, set, variantNo: n, check } = useLab({ edge: 1, mark: 1 })
  const target = [2, 3, 4, 5][n],
    k = s.edge
  return (
    <Lab
      label="相同總體積分成不同數量的小立方體"
      theme="sky"
      stats={[
        ['塊數', k ** 3],
        ['總體積', '1 cm³'],
        ['總面積', 6 * k + ' cm²'],
      ]}
      guide="每條邊等分成 k 段，共切出 k³ 個小方塊。模型假設每一面都能接觸，所需時間與總表面積成反比。"
      panel={
        <>
          <Readout>把 1 cm³ 正方體切成總表面積 {6 * target} cm²。整塊需要 60 秒，預估切好後需幾秒？</Readout>
          <Slide name="每邊分成" min={1} max={6} unit=" 段" value={k} onChange={(edge) => set({ edge })} />
          <Slide
            name="預估時間"
            min={1}
            max={60}
            unit=" 秒"
            value={s.mark}
            onChange={(mark) => set({ mark })}
          />
          <Go
            on={() =>
              check(
                k === target && s.mark === 60 / k,
                '同一份材料，切小後接觸面積增加，模型裡更快用完。',
                k !== target ? '先把面積調到訂單數值。' : '面積變成原本的幾倍？把原來的時間分成同樣的份數。',
              )
            }
          >
            切塊出貨
          </Go>
        </>
      }
    >
      {range(k).map((depth) =>
        range(k * k).map((i) => {
          const z = k - 1 - depth,
            unit = 185 / k,
            gap = 7,
            x = 192 + ((i % k) - 0.5 * k) * (unit + gap) + z * unit * 0.58,
            y = 118 + Math.floor(i / k) * (unit + gap) - z * unit * 0.34
          return (
            <g transform={cx(x, y, 0, unit)} key={i}>
              <path d="M0 0L.5 -.3H1.5L1 0Z" fill="#f4c783" stroke="#aa6334" strokeWidth=".016" />
              <path d="M1 0L1.5 -.3V.7L1 1Z" fill="#af612d" stroke="#884c2b" strokeWidth=".016" />
              <rect width="1" height="1" fill="#da904e" stroke="#a55d32" strokeWidth=".016" />
            </g>
          )
        }),
      )}
      <Tag x={533} y={138} w={190}>
        每邊 1/{k} cm
      </Tag>
      <Tag x={533} y={206} w={190} c={teal} text="white">
        面積 × {k}
      </Tag>
    </Lab>
  )
}
function Race() {
  const {
    s,
    set,
    a,
    variantNo: n,
    check,
    fail,
  } = useLab({ temp: 2, density: 2, threshold: 7, t: 0, run: false })
  const A = a === 'a',
    cut = 7 - s.threshold
  const rate = A ? (s.temp + 1) * s.density : 2 + cut
  const baseline = A ? 6 : 2,
    goal = [10, 12, 8, 9][n],
    lap = [4, 3, 6, 4][n],
    t = s.t
  const count = (v: number) => round(48 * (1 - Math.pow(1 - v / 34, t))),
    finish = (v: number) => Math.ceil(24 / v)
  const back = 2 + cut
  useTick(s.run, 110, () => set({ t: t + 1, run: t < 11 }))
  function result() {
    if (A && (s.density === 2) === (s.temp === 2)) return fail('只改一個條件，留下乾淨的對照。')
    if (A)
      return check(
        rate === goal,
        '同樣經過 12 格，右邊的有效碰撞更多。這是一次只改一個條件的比賽。',
        rate < goal ? '起始有效碰撞率還不夠高。' : '起始速率超過工單了，留一點力。',
      )
    check(
      finish(rate) === lap,
      '門檻下降，往返都加快。兩條跑道最後仍用相同庫存。',
      finish(rate) > lap ? '還有太多粒子越不過門檻。' : '太快抵達了，調高一點門檻。',
    )
  }
  const reset = { t: 0, run: false }
  return (
    <Lab
      label="比較對照跑道和改裝跑道的粒子碰撞、能量門檻與時間"
      theme="night"
      bg="#202f4b"
      h={389}
      stats={
        A
          ? [
              ['相對碰撞率', baseline + ' ／ ' + rate],
              ['已經過', t + ' 格'],
            ]
          : [
              ['正、逆速率倍率', round(rate / 2, 1) + ' ／ ' + round(back / 2, 1)],
              ['完成時間', t >= finish(rate) ? finish(rate) + ' 格' : '—'],
            ]
      }
      guide={
        A
          ? '同一批粒子，起始有效碰撞率用相對單位。兩邊曲線顯示同樣時間內累積的成功次數。'
          : '每回合能量分布固定，較低的門檻讓更多粒子通過。兩側都是 24 枚標記，完成一輪就停。'
      }
      panel={
        <>
          <Readout>
            {A
              ? '右側起始有效碰撞率要達到 ' + goal + '，只能改一個條件。'
              : '藉由降低反應門檻，讓右側剛好第 ' + lap + ' 格跑完。原來需要 12 格。'}
          </Readout>
          {A ? (
            <>
              <Slide
                name="溫度檔位"
                min={1}
                max={5}
                value={s.temp}
                onChange={(temp) => set({ temp, ...reset })}
              />
              <Slide
                name="濃度檔位"
                min={1}
                max={5}
                value={s.density}
                onChange={(density) => set({ density, ...reset })}
              />
            </>
          ) : (
            <Slide
              name="能量門檻"
              min={1}
              max={7}
              value={s.threshold}
              onChange={(threshold) => set({ threshold, ...reset })}
            />
          )}
          <Btn disabled={s.run} onClick={() => set({ run: true, t: 0 })}>
            同時起跑
          </Btn>
          <Go disabled={t !== 12} on={result}>
            比對紀錄
          </Go>
        </>
      }
    >
      {[baseline, rate].map((v, i) => {
        const step = A ? t : Math.min(t, finish(v)),
          threshold = i ? s.threshold : 7
        return (
          <g key={i} transform={cx(20 + i * 320, 0)}>
            <Tag x={150} y={35} w={228} text={i ? teal : ink}>
              {i ? '改裝' : '對照'} · {A ? count(v) : Math.min(t * v, 24)} 次
            </Tag>
            <rect
              x="0"
              y="74"
              width="299"
              height="160"
              rx="17"
              fill="#111d33"
              stroke={i ? lime : '#7284a8'}
              strokeWidth="3"
            />
            {A ? (
              range((i ? s.density : 2) * 6).map((j) => {
                const speed = i ? s.temp : 2,
                  x = 144 + Math.sin(j * 13 + step * (0.15 + 0.06 * speed)) * 122,
                  y = 151 + Math.cos(j * 3.3 + step * speed * 0.12) * 62
                return <Ball x={x} y={y} r={10} key={j} c={j % 2 ? '#47b3e2' : '#fcb551'} />
              })
            ) : (
              <>
                {range(8).map((j) => (
                  <rect
                    key={j}
                    x={15 + j * 34}
                    y={218 - (j + 1) * 16}
                    width="23"
                    height={(j + 1) * 16}
                    rx="6"
                    fill={j + 1 >= threshold ? lime : '#647895'}
                  />
                ))}
                <Line x={4} y={218 - threshold * 16} u={291} v={218 - threshold * 16} c={sun} dash="6 5" />
              </>
            )}
            <Plot x={14} y={271} w={270} h={78} hi={A ? 48 : 24} lines={[]} bg="#fbf9ec" />
            <path
              d={pathFor(
                range(t + 1).map((j) => (A ? 48 * (1 - (1 - v / 34) ** j) : Math.min(j * v, 24))),
                14,
                271,
                (270 * t) / 12,
                78,
                A ? 48 : 24,
              )}
              fill="none"
              stroke={i ? teal : blue}
              strokeWidth="4"
            />
          </g>
        )
      })}
    </Lab>
  )
}
export default function Racer() {
  return useGame().a === 'b' ? <Surface /> : <Race />
}
