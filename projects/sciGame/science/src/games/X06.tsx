import {
  Lab,
  useLab,
  ink,
  teal,
  tangerine,
  sun,
  lime,
  cx,
  T,
  Tag,
  Line,
  Plot,
  Sky,
  Ball,
  Readout,
  Pick,
  Go,
} from './lab'
import { Slide, Btn, useTick, useGame } from './core'
import { range, sum, round } from '../lib/math'
function Blanket() {
  const { s, set, variantNo: n, check, fail } = useLab({ albedo: 30, vapour: 20, gas: 10 })
  const R = [10, 16, 22, 28][n],
    vapour = [20, 30, 20, 40][n],
    f = (s.vapour + s.gas) / 100,
    incoming = 100 - s.albedo,
    back = 60 * f,
    direct = 120 * (1 - f),
    outgoing = direct + back
  const net = round(incoming - outgoing, 1)
  return (
    <Lab
      label="大氣單層模型，短波反射向太空，長波分成直接逸出和大氣向兩側放射"
      theme="night"
      bg="#1b2f4c"
      h={410}
      stats={[
        ['吸收短波', incoming],
        ['外送長波', round(outgoing, 1)],
        ['淨收入', net > 0 ? '+' + net : net],
      ]}
      guide="單層收支模型。地表每回合放出 120 格長波，大氣吸收部分各半向上、向下放射。兩種氣體的吸收率直接相加只是遊戲近似。"
      panel={
        <>
          <Readout>
            太陽送來 100 格，衛星看見 {R} 格反射，水氣吸收設定 {vapour}
            %。調整長波吸收，讓地球系統收入等於支出。
          </Readout>
          <Slide
            name="反射短波"
            max={40}
            step={2}
            unit="%"
            value={s.albedo}
            onChange={(albedo) => set({ albedo })}
          />
          <Slide
            name="水氣吸收"
            min={10}
            max={40}
            step={10}
            unit="%"
            value={s.vapour}
            onChange={(vapour) => set({ vapour })}
          />
          <Slide
            name="二氧化碳吸收"
            max={60}
            step={5}
            unit="%"
            value={s.gas}
            onChange={(gas) => set({ gas })}
          />
          <Go
            on={() =>
              s.albedo !== R || s.vapour !== vapour
                ? fail('先核對短波反射和水氣的兩筆觀測。')
                : check(
                    net === 0,
                    '收支相等！溫室氣體吸收部分長波，再向上和向下放射。',
                    net > 0 ? '進來的多，地球正在累積能量。' : '離開的多，想辦法讓一部分長波回到地面。',
                  )
            }
          >
            結算一回合
          </Go>
        </>
      }
    >
      <Sky night base={590} h={410} />
      <rect y="161" width="660" height="87" fill="#5e93b1" opacity={0.32 + 0.58 * f} />
      <path d="M0 370Q330 272 660 370V410H0Z" fill="#66bda9" />
      <Ball x={67} y={51} r={37} c={sun} />
      <Line x={72} y={89} u={123} v={344} c={sun} arrow d={11} />
      <Tag x={101} y={129} w={140}>
        短波 100
      </Tag>
      {s.albedo > 0 && <Line x={137} y={342} u={209} v={44} c="#ffef98" arrow d={3 + s.albedo * 0.15} />}
      <Tag x={221} y={80} w={128}>
        反射 {s.albedo}
      </Tag>
      <T x={221} y={203} c="white">
        大氣層
      </T>
      <Line x={320} y={311} u={320} v={201} c="#ff8a7d" arrow d={13} />
      {direct > 0 && <Line x={320} y={186} u={320} v={31} c="#ff8a7d" arrow d={3 + direct * 0.08} />}
      <Tag x={369} y={114} w={148}>
        直出 {round(direct, 1)}
      </Tag>
      <Line x={357} y={206} u={521} v={206} c="#ff8a7d" arrow d={8} />
      <Line x={543} y={206} u={543} v={28} c="#ffb2a6" arrow d={3 + back * 0.12} />
      <Line x={543} y={206} u={543} v={334} c="#ffb2a6" arrow d={3 + back * 0.12} />
      <Tag x={558} y={75} w={153}>
        向上 {round(back, 1)}
      </Tag>
      <Tag x={537} y={279} w={159}>
        回地 {round(back, 1)}
      </Tag>
      <Tag x={332} y={360} w={228}>
        地表長波 120
      </Tag>
    </Lab>
  )
}
const pools = ['大氣', '植物', '海洋', '化石碳']
const routes = [
  [0, 1],
  [1, 0],
  [0, 2],
  [2, 0],
  [3, 0],
]
const labels = ['光合作用', '呼吸', '海洋吸收', '海洋釋出', '燃燒']
function Relay() {
  const { s, set, variantNo: n, check, fail } = useLab({ units: [10, 4, 8, 8], path: [] as number[] })
  const target = [
      [9, 6, 9, 6],
      [14, 3, 7, 6],
      [10, 3, 10, 7],
      [12, 6, 7, 5],
    ][n],
    limit = [5, 4, 4, 6][n]
  const x = [330, 114, 546, 330],
    y = [65, 211, 211, 335],
    last = s.path.at(-1) ?? -1
  function move(i: number) {
    const [from, to] = routes[i]
    if (s.units[from] < 1) return fail('這一區已經沒有可移動的碳。')
    if (s.path.length >= limit) return fail('已用完步數。可以倒帶或重新分配。')
    const units = s.units.slice()
    units[from]--
    units[to]++
    set({ units, path: [...s.path, i] })
  }
  return (
    <Lab
      label="四個碳庫的存量和目標，箭頭指向最近一次搬移的去向"
      h={400}
      theme="sky"
      stats={[
        ['碳總量', sum(s.units) + ' 格'],
        ['步數', s.path.length + ' / ' + limit],
        ['上一手', labels[last] ?? '尚未移動'],
      ]}
      guide="每按一次移動一格。大氣與植物間可雙向交換，海洋也能吸收或釋出。這個短時間模型不模擬形成新化石燃料。"
      panel={
        <>
          <Readout>先看每一庫的目標。在 {limit} 步內移動，不增加也不刪除任何碳。</Readout>
          <Pick name="傳一格" items={labels} value={-1} onChange={move} />
          <Btn onClick={() => set({ units: [10, 4, 8, 8], path: [] })}>重新分配</Btn>
          <Go
            on={() =>
              check(
                s.units.every((v, i) => v === target[i]),
                '碳庫對上了。碳的去向改變，四個碳庫合計仍是三十格。',
                pools[s.units.findIndex((v, i) => v !== target[i])] + '庫還沒到目標。',
              )
            }
          >
            清點四庫
          </Go>
        </>
      }
    >
      <Sky base={292} h={400} />
      <path d="M262 259Q485 212 660 246V400H262Z" fill="#4582a3" />
      <path d="M0 300Q300 241 461 303V400H0Z" fill="#82624e" />
      {routes.map(([u, v], i) => {
        const k = last === i || (last < 0 && u === 0) || (last < 0 && i === 4)
        if (!k) return null
        const dx = x[v] - x[u],
          dy = y[v] - y[u]
        const f = Math.min(107 / Math.abs(dx), 57 / Math.abs(dy))
        return (
          <g key={i}>
            <Line
              x={x[u] + dx * f}
              y={y[u] + dy * f}
              u={x[v] - dx * f}
              v={y[v] - dy * f}
              arrow
              d={last === i ? 9 : 5}
              c={last === i ? tangerine : ink}
            />
            {last === i && (
              <circle
                r="8"
                fill={sun}
                stroke={ink}
                strokeWidth="2"
                cx={x[u] + dx * 0.46}
                cy={y[u] + dy * 0.46}
              />
            )}
          </g>
        )
      })}
      {pools.map((v, i) => (
        <g key={i} transform={cx(x[i], y[i])}>
          <rect
            x="-99"
            y="-48"
            width="198"
            height="96"
            rx="18"
            stroke={ink}
            strokeWidth="3"
            fill={s.units[i] === target[i] ? lime : 'white'}
          />
          <T x={0} y={-22}>
            {v}　{s.units[i]}
          </T>
          <T x={0} y={18} c={teal}>
            目標 {target[i]}
          </T>
        </g>
      ))}
    </Lab>
  )
}
function Future() {
  const { s, set, variantNo: n, fail, check } = useLab({ cut: 0, trees: 0, care: 0, year: 0, run: false })
  const base = 8 + n,
    net = base - s.cut - 3 - s.trees,
    goal = 90,
    care = 2 + (n % 2)
  const prices = n % 2 ? [3, 2, 2] : [2, 3, 2],
    cost = prices[0] * s.cut + prices[1] * s.trees + 2 * s.care,
    cap = prices[0] * (base - 4) + prices[1] * 2 + care * 2 + 1
  const carbon = (y: number) => 100 + net * y,
    risk = (y: number) => round(40 + (carbon(y) - 100) * 0.2 - 3 * s.care, 1)
  const settings = [s.cut, s.trees, s.care],
    titles = ['減少年排放', '增加年吸收', '增設遮蔭']
  useTick(s.run, 165, () => set({ year: s.year + 1, run: s.year < 9 }))
  return (
    <Lab
      label="十年大氣存量與熱風險，淨排放逐年累積，調適只影響熱風險"
      theme="sky"
      h={397}
      stats={[
        ['政策費用', cost + ' / ' + cap],
        ['大氣存量', carbon(s.year)],
        ['熱風險', risk(s.year)],
      ]}
      guide="模型每年結算一次。減排與增加吸收都影響大氣存量，遮蔭只減少當地熱風險。氣候與生態反應經過簡化。"
      panel={
        <>
          <Readout>
            每年排 {base} 格、吸收 3 格。十年後存量從 100 降到 {goal} 以下或相等，熱風險不超過 {38 - care * 3}
            。預算 {cap}。
          </Readout>
          {titles.map((v, i) => (
            <Slide
              key={v}
              name={v}
              unit={' 格 × ' + prices[i] + ' 點'}
              max={[base - 4, 5, 4][i]}
              value={settings[i]}
              onChange={(q) => set({ year: 0, run: false, [['cut', 'trees', 'care'][i]]: q })}
            />
          ))}
          <Btn onClick={() => set({ year: 0, run: true })} disabled={s.run}>
            播放十年
          </Btn>
          <Go
            disabled={s.year !== 10}
            on={() =>
              cost > cap
                ? fail('預算不夠，試著用費用較低的方式減少淨排放。')
                : check(
                    carbon(10) <= goal && risk(10) <= 38 - care * 3,
                    '存量和熱風險一起降了。排放少於吸收，才會讓大氣中的碳逐年減少。',
                    net >= 0 ? '年淨排放仍是零或正值，存量還不會下降。' : '想想哪些措施能減少當地曝曬。',
                  )
            }
          >
            驗收第十年
          </Go>
        </>
      }
    >
      <Tag x={151} y={49} w={227}>
        第 {s.year} 年
      </Tag>
      <Tag x={475} y={49} w={265} c={ink} text="white">
        年淨排放 {net > 0 ? '+' : ''}
        {net}
      </Tag>
      <Plot
        x={69}
        y={122}
        w={531}
        h={185}
        lo={50}
        hi={190}
        labels={['起點', '5 年', '10 年']}
        lines={[]}
        end={false}
      />
      <polyline
        points={range(s.year + 1)
          .map((i) => 69 + i * 53.1 + ',' + (307 - (185 * (carbon(i) - 50)) / 140))
          .join(' ')}
        fill="none"
        stroke={teal}
        strokeWidth="6"
      />
      <Line
        x={69}
        y={307 - (185 * 40) / 140}
        u={600}
        v={307 - (185 * 40) / 140}
        c={tangerine}
        dash="8 6"
        d={3}
      />
      <circle cx={69 + 53.1 * s.year} cy={307 - (185 * (carbon(s.year) - 50)) / 140} r="9" fill={teal} />
      <T x={40} y={122} z={18}>
        190
      </T>
      <T x={40} y={307} z={18}>
        50
      </T>
      <T x={40} y={254} z={18}>
        90
      </T>
      <T x={331} y={368} z={20}>
        大氣存量　橘線為 90 格目標
      </T>
    </Lab>
  )
}
export default function Carbon() {
  const { a } = useGame()
  return a === 'a' ? <Blanket /> : a === 'b' ? <Relay /> : <Future />
}
