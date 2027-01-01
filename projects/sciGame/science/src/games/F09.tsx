import {
  Lab,
  useLab,
  ink,
  teal,
  blue,
  tangerine,
  cx,
  changeAt,
  T,
  Tag,
  Line,
  Sky,
  Readout,
  Pick,
  Go,
} from './lab'
import { Slide, Btn, useTick, Hit, useGame } from './core'
import { range, sum, round } from '../lib/math'
const types = ['水泥', '透水磚', '草地', '滯洪池']
function Campus() {
  const {
    s,
    set,
    variantNo: n,
    check,
    fail,
  } = useLab({ land: range(9).map(() => 0), tool: 1, time: 0, run: false })
  const budget = 12 + n,
    volume = 38 + n,
    count = (i: number) => s.land.filter((v) => v === i).length
  const hold = sum(s.land.map((v) => [0, 3, 4, 9][v])),
    cost = sum(s.land.map((v) => [0, 1, 2, 4][v])),
    rain = round((volume * s.time) / 10, 1),
    runoff = Math.max(0, rain - hold)
  const grass = count(2),
    water = count(3),
    paving = count(0) + count(1),
    max = 12
  function tile(i: number) {
    set({ land: changeAt(s.land, i, s.tool), time: 0, run: false })
  }
  useTick(s.run, 122, () => set({ time: s.time + 1, run: s.time < 9 }))
  function enter() {
    if (cost > budget) return fail('超過經費。看看能不能用透水磚兼顧通行和入滲。')
    if (water > 1 || grass < 2 || paving < 3) return fail('滯洪池最多一格、草地至少兩格、通行鋪面至少三格。')
    check(
      runoff <= max,
      '校園撐過了雨季！透水和綠地減慢流出，滯洪池還可以先收下部分雨水。',
      '排水溝來不及排。增加入滲或暫存容量。',
    )
  }
  return (
    <Lab
      label="九格校園規劃，點選地面鋪設，側邊水槽呈現這場雨的逕流"
      theme="sky"
      h={426}
      stats={[
        ['建設費', cost + ' / ' + budget],
        ['入滲與暫存', hold + ' 格'],
        ['逕流', round(runoff, 1) + ' 格'],
      ]}
      guide="點地圖鋪設。每格水泥不吸水，透水磚留 3、草地留 4、滯洪池留 9。這場雨各區的水可以匯流進池。"
      panel={
        <>
          <Readout>
            這一場會下 {volume} 格雨，最多排出 {max} 格。至少 3 格通路（水泥或磚）、2 格草地，池最多 1 格。
          </Readout>
          <Pick
            name="選工具，數字是造價"
            items={types.map((k, i) => k + ' · ' + [0, 1, 2, 4][i])}
            value={s.tool}
            onChange={(tool) => set({ tool })}
          />
          <Readout>
            通行 {paving}　草地 {grass}　滯洪池 {water}
          </Readout>
          <Btn onClick={() => set({ time: 0, run: true })} disabled={s.run}>
            模擬降雨
          </Btn>
          <Go on={enter} disabled={s.time < 10}>
            驗收校園
          </Go>
        </>
      }
    >
      <rect width="660" height="426" fill="#dfd2ac" />
      {s.land.map((l, i) => (
        <Hit
          key={i}
          x={85 + (i % 3) * 142}
          y={79 + Math.floor(i / 3) * 135}
          label={'校地 ' + (i + 1)}
          on={() => tile(i)}
        >
          <rect
            x="-67"
            y="-61"
            width="134"
            height="122"
            stroke={ink}
            strokeWidth="3"
            rx="9"
            fill={['#b0b8b7', '#c48565', '#96c773', '#69ac9a'][l]}
          />
          {l === 0 ? (
            <path d="M-66 0H66M0 -60V60" stroke="#737e86" strokeWidth="3" />
          ) : l === 1 ? (
            range(6).map((j) => (
              <rect
                key={j}
                x={-59 + (j % 3) * 40}
                y={-52 + Math.floor(j / 3) * 37}
                width="35"
                height="32"
                rx="3"
                fill="#e6ad83"
              />
            ))
          ) : l === 2 ? (
            <>
              <Line x={0} u={0} y={-16} v={25} d={10} c="#765141" />
              <circle cy="-20" r={33} fill="#337c51" />
              <circle cx={-9} cy={-27} r={21} fill="#57a846" />
            </>
          ) : (
            <ellipse cy="-14" rx="55" ry="35" fill="#5daed4" stroke="#fff" strokeWidth="5" />
          )}
          <Tag x={0} y={34} w={96} h={34} z={19}>
            {types[l]}
          </Tag>
        </Hit>
      ))}
      {s.run && (
        <g pointerEvents="none">
          {range(79).map((i) => (
            <path
              key={i}
              d={'M' + (12 + ((i * 37) % 407)) + ' ' + ((i * 41 + s.time * 20) % 407) + 'l-5 14'}
              stroke={blue}
              strokeWidth="3"
            />
          ))}
        </g>
      )}
      <rect x="456" y="17" width="185" height="394" rx="18" fill="#fdf7e7" />
      <T x={548} y={52}>
        排水溝
      </T>
      <rect x="504" y="83" width="88" height="244" rx="5" fill="#324e61" />
      <rect x="509" y={322 - runoff * 5.5} width="78" height={runoff * 5.5} fill="#71cbde" />
      <Line x={482} y={322 - max * 5.5} u={612} v={322 - max * 5.5} d={5} dash="6 4" c="#dd4f31" />
      <Tag x={548} y={370} w={142} c={runoff > max ? tangerine : teal} text="white">
        {runoff > max ? '溢出' : '可容納'}
      </Tag>
    </Lab>
  )
}
function Trips() {
  const { s, set, variantNo: n, check, fail } = useLab({ walk: 0, share: 0 })
  const capacity = 9,
    buses = 5,
    total = 24,
    x = [6, 3, 8, 5][n],
    k = [3, 5, 2, 4][n],
    budget = 3 * x + 4 * k,
    cost = 3 * s.walk + 4 * s.share
  const solo = total - s.walk - 3 * s.share,
    trips = solo + s.share,
    co2 = solo * 4 + s.share * 6,
    air = solo + s.share * 2
  const maxAir = total - x - k,
    maxGHG = total * 4 - x * 4 - k * 6
  return (
    <Lab
      label="二十四名學生改搭共乘車、步行或單獨接送，兩種排放各自彙總"
      theme="sky"
      h={405}
      stats={[
        ['接送車次', trips],
        ['粒狀物', air + ' / ' + maxAir],
        ['二氧化碳', co2 + ' / ' + maxGHG],
      ]}
      guide="模型用相對格數。接送一人排出粒狀物 1 格和二氧化碳 4 格，共乘一車載三人排出 2 格和 6 格。"
      panel={
        <>
          <Readout>
            安排全班 24 人回家。步行路線可容納 {capacity} 人，共乘最多 {buses}{' '}
            車，剩下改單獨接送。護送一人步行用 3 點，每台共乘用 4 點。
          </Readout>
          <Slide
            name="步行人數"
            max={capacity}
            unit=" 人"
            value={s.walk}
            onChange={(walk) => set({ walk })}
          />
          <Slide
            name="共乘車數"
            max={buses}
            unit=" 車"
            value={s.share}
            onChange={(share) => set({ share })}
          />
          <Readout>
            經費 {cost} / {budget}　步行 {s.walk} 人，共乘 {3 * s.share} 人，單獨接送 {solo} 人。
          </Readout>
          <Go
            on={() =>
              cost > budget
                ? fail('護送經費不夠，交換幾趟共乘和步行名額。')
                : check(
                    air <= maxAir && co2 <= maxGHG,
                    '校門口比較不擠了！車次改變，同時影響空氣品質和溫室氣體排放。',
                    '試著讓更多人一起搭。比較載三人的一台車和三台車。',
                  )
            }
          >
            校門放行
          </Go>
        </>
      }
    >
      <Sky base={294} h={405} />
      <rect y={290} width="660" height="115" fill="#607185" />
      <Line x={0} u={660} y={350} v={350} d={5} dash="25 25" c="#fee98a" />
      {[
        ['步行', teal],
        ['共乘', blue],
        ['接送', tangerine],
      ].map(([l, c], i) => (
        <Tag key={i} x={110 + 220 * i} y={44} w={147} c={c} text="white">
          {l}
        </Tag>
      ))}
      {range(24).map((i) => {
        const c = i < s.walk ? teal : i < s.walk + s.share * 3 ? blue : tangerine
        return (
          <g key={i} transform={cx(58 + (i % 8) * 78, 105 + 65 * Math.floor(i / 8))}>
            <rect x="-21" y="1" width="42" height="28" rx="8" fill={c} stroke={ink} strokeWidth="3" />
            <circle cy="-10" r={19} fill="#f6c090" stroke={ink} strokeWidth="3" />
            <path d="M-18 -16Q0 -43 18 -16Z" fill={ink} />
          </g>
        )
      })}
      {range(trips).map((i) => (
        <g transform={cx(35 + (i % 12) * 53, 314 + 56 * Math.floor(i / 12))} key={i}>
          <path
            d="M-21 10V-6H-11L-5 -17H10L15 -7L21 -2V10Z"
            fill={i < s.share ? '#8cccff' : '#ffc169'}
            stroke={ink}
            strokeWidth="3"
          />
          <circle cx="-11" cy="12" r="5" fill={ink} />
          <circle cx="11" cy="12" r="5" fill={ink} />
        </g>
      ))}
    </Lab>
  )
}
function Shade() {
  const { s, set, variantNo: n, check, fail } = useLab({ tree: 0, light: 0, solar: 0 })
  const cost = s.tree * 2 + s.light + s.solar * 3,
    limit = [11, 12, 13, 14][n],
    target = [3, 4, 4, 5][n]
  const hot = Math.max(0, 100 - s.tree * 15 - s.solar * 10),
    carbon = Math.max(0, 98 - 7 * s.light - 14 * s.solar)
  const hGoal = 100 - target * 15,
    cGoal = [63, 70, 63, 70][n]
  return (
    <Lab
      label="操場樹蔭和棚架提供遮陽，顯示一天的校舍用電排放"
      theme="sunset"
      h={383}
      stats={[
        ['經費', cost + ' / ' + limit],
        ['曝曬', hot + '%'],
        ['每週排放', carbon + ' 格'],
      ]}
      guide="樹冠、光電棚的陰影互不重疊。樹冠減 15% 曝曬，棚架減 10% 和每週 14 格排放，省電照明每週減 7 格。"
      panel={
        <>
          <Readout>
            操場曝曬不超過 {hGoal}%，用電排放不超過 {cGoal} 格，經費 {limit} 點。
          </Readout>
          <Slide name="樹冠 每區 2 點" max={5} value={s.tree} onChange={(tree) => set({ tree })} />
          <Slide name="省電照明 每區 1 點" max={6} value={s.light} onChange={(light) => set({ light })} />
          <Slide name="光電棚 每區 3 點" max={2} value={s.solar} onChange={(solar) => set({ solar })} />
          <Go
            on={() =>
              cost > limit
                ? fail('經費不夠，看看一座棚架能完成幾個願望。')
                : check(
                    hot <= hGoal && carbon <= cGoal,
                    '熱浪來臨有陰影可以躲，改善用電還能減少排放。',
                    hot > hGoal ? '操場需要更多遮蔭。' : '有了遮蔭，電力排放仍要另外改善。',
                  )
            }
          >
            送出校園提案
          </Go>
        </>
      }
    >
      <Sky base={220} h={383} />
      <rect
        x={72}
        y={211}
        width={518}
        height={144}
        rx="52"
        stroke="#bc7458"
        strokeWidth="17"
        fill="#c0cd92"
      />
      <rect x={95} y={227} width={470} height={110} rx="37" stroke="white" strokeWidth="3" fill="none" />
      {range(s.tree).map((i) => (
        <g transform={cx(91 + 88 * i, 170)} key={i}>
          <ellipse cx="14" cy="79" rx="42" ry="21" fill="#25463680" />
          <Line x={0} y={13} u={0} v={78} d={13} c="#906143" />
          <circle cy={-3} r={42} fill="#347f50" />
          <circle cx={-9} cy={-15} r={29} fill="#70ae57" />
        </g>
      ))}
      {range(s.solar).map((i) => (
        <g transform={cx(545, 191 + 91 * i)} key={i}>
          <rect x="-41" y="21" width="85" height="42" rx="7" fill="#34466488" />
          <Line x={0} y={0} u={0} v={43} d={6} />
          <path d="M-33 -34H51L34 8H-51Z" fill={blue} stroke="white" strokeWidth="4" />
        </g>
      ))}
      <Tag x={204} y={44} w={330}>
        一天用電排放 {carbon / 7} 格
      </Tag>
      <Tag x={269} y={302} w={305}>
        遮蔭面積 {100 - hot}%
      </Tag>
    </Lab>
  )
}
export default function School() {
  const { a } = useGame()
  return a === 'a' ? <Campus /> : a === 'b' ? <Trips /> : <Shade />
}
