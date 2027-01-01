import {
  Lab,
  useLab,
  ink,
  tangerine,
  sun,
  lime,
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
import { Slide, Btn, Hit, useGame } from './core'
import { range, clamp, sum, round, addOrRemove } from '../lib/math'
function City({ lit }: { lit: number }) {
  return (
    <g>
      {range(11).map((i) => {
        const h = 55 + ((i * 57) % 103)
        return (
          <g transform={cx(i * 61, 372 - h)} key={i}>
            <rect width="57" height={h + 25} rx="4" fill={i % 2 ? '#233452' : '#1b2942'} />
            {range(Math.floor(h / 22) * 2).map((j) => (
              <rect
                key={j}
                x={9 + (j % 2) * 23}
                y={9 + 22 * Math.floor(j / 2)}
                width="15"
                height="12"
                fill={(i * 13 + j * 7) % 101 < lit * 101 ? sun : '#425973'}
              />
            ))}
          </g>
        )
      })}
    </g>
  )
}
const stations = ['基載', '燃氣', '風光']
function Peak() {
  const { s, set, variantNo: n, check, fail } = useLab({ plan: [10, 6, 4] })
  const max = [22, 18, 12],
    available = [20 - n, 14 + n, 9 - n * 0.5],
    co2 = 2 * s.plan[0] + s.plan[1]
  const actual = s.plan.map((k, i) => Math.min(k, available[i])),
    power = round(sum(actual), 1),
    missing = round(40.9 - power, 1),
    target = 40.9,
    cap = 51
  const invalid = s.plan.findIndex((v, i) => v > available[i])
  return (
    <Lab
      h={394}
      theme="night"
      label="午後尖峰參考值與三組電源的裝置容量、可用功率和實際調度量"
      stats={[
        ['可用總量', round(sum(available), 1) + ' GW'],
        ['實際出力', power + ' GW'],
        ['燃料', round(co2, 1) + ' / ' + cap],
      ]}
      guide="採台電《113 年電業年報》的尖峰負載作為參考。電源組合、可用出力和燃料點數均為虛構。裝置容量是上限，未必能全開。"
      panel={
        <>
          <Readout>調到 {target} GW，不能超出各自可用功率。每 GW 基載耗 2 點、燃氣 1 點、風光 0 點。</Readout>
          {stations.map((name, i) => (
            <Slide
              key={name}
              name={name}
              max={max[i]}
              step={0.1}
              unit=" GW"
              value={s.plan[i]}
              onChange={(v) => set({ plan: changeAt(s.plan, i, v) })}
            />
          ))}
          <Go
            on={() =>
              invalid !== -1
                ? fail(stations[invalid] + '超出今天可用出力。')
                : check(
                    !missing && co2 <= cap,
                    '尖峰通過！銘牌上的裝置容量、當時可用功率和實際送出的功率可以不同。',
                    co2 > cap
                      ? '燃料不足。優先把風光的可用出力用完。'
                      : (missing > 0 ? '還差 ' : '超出 ') + Math.abs(missing) + ' GW。',
                  )
            }
          >
            送電
          </Go>
        </>
      }
    >
      <Sky night h={394} base={313} />
      <City lit={clamp(power / target)} />
      <Tag x={330} y={42} w={525}>
        2024 年 7 月 23 日 · 尖峰約 40.9 GW
      </Tag>
      <rect x="34" y="80" width="592" height="207" rx="17" fill="#101d3fe0" />
      {['電源', '裝置', '可用', '出力'].map((k, i) => (
        <T key={k} x={112 + i * 145} y={109} c="#e5fcff" z={21}>
          {k}
        </T>
      ))}
      {stations.map((v, i) => (
        <g key={v}>
          {[v, max[i], available[i], actual[i]].map((p, j) => (
            <T
              key={j}
              x={112 + j * 145}
              y={155 + i * 49}
              c={j === 2 ? sun : j === 3 && invalid === i ? '#ff9b76' : 'white'}
            >
              {p}
            </T>
          ))}
        </g>
      ))}
    </Lab>
  )
}
function Sunset() {
  const { s, set, variantNo: n, fail, check, good } = useLab({ day: true, charge: 0, draw: 0, store: 0 })
  const demand = 10 + n,
    night = 14 + n,
    short = 4 + 4 * n,
    free = short / 0.8 + 3,
    have = night - short + 2 * n,
    need = night + 2 * n
  const bank = s.day ? 0.8 * s.charge : s.store - s.draw,
    flow = s.day ? demand + free - s.charge : have + s.draw
  function go() {
    if (s.day) {
      if (s.charge > free) return fail('白天的負載還需要供應，不能全拿去充電。')
      if (s.charge * 0.8 < short) return fail('夜間缺口比能存下來的還大。')
      set({ day: false, store: bank })
      good('日落了！逆變器切到放電，太陽能的夜間輸出為零。')
      return
    }
    if (bank < 0) return fail('電池並沒有存這麼多。')
    check(
      flow === need,
      '夜市的燈全亮了。白天多出來的電，扣掉儲能損失之後才輪到晚上用。',
      flow < need ? '晚間還有缺口。' : '送太多了，留一些電在電池內。',
    )
  }
  return (
    <Lab
      label="日夜兩張能量收據與蓄電池，太陽下山後只能使用儲存量"
      h={395}
      theme={s.day ? 'sky' : 'night'}
      stats={[
        ['電池餘量', round(Math.max(0, bank), 1) + ' MWh'],
        ['儲能損失', round(0.2 * s.charge, 1) + ' MWh'],
      ]}
      guide="每段一小時。模型將損失集中在充電時，電池儲存輸入的 80%，放電時不再扣。畫面顯示每個時段的電能。"
      panel={
        <>
          <Readout>
            白天可多發 {free} MWh。晚上需求 {need} MWh，非光電提供 {have} MWh。
          </Readout>
          {s.day ? (
            <Slide
              name="白天充入"
              max={free + 3}
              unit=" MWh"
              value={s.charge}
              onChange={(charge) => set({ charge })}
            />
          ) : (
            <>
              <Slide
                name="夜間放出"
                max={Math.floor(s.store)}
                unit=" MWh"
                value={s.draw}
                onChange={(draw) => set({ draw })}
              />
              <Btn onClick={() => set({ day: true, store: 0, draw: 0 })}>重排白天</Btn>
            </>
          )}
          <Go on={go}>{s.day ? '等到日落' : '點亮夜市'}</Go>
        </>
      }
    >
      <Sky h={395} base={282} night={!s.day} />
      <City lit={s.day ? clamp(flow / demand) : clamp(flow / need)} />
      <Tag x={330} y={45} w={354}>
        {s.day ? '白天 · 光電可用' : '夜間 · 太陽能 0 MWh'}
      </Tag>
      <rect x={72} y="124" width="252" height="99" rx="16" fill={ink} />
      <rect x={318} y="150" width="22" height="44" rx="6" fill={ink} />
      <rect x="80" y="132" width={235 * clamp(bank / 20)} height="83" rx="9" fill={lime} />
      <Tag x={199} y={173} w={166}>
        {round(Math.max(bank, 0), 1)} MWh
      </Tag>
      <Tag x={496} y={132} w={246}>
        可供 {flow} MWh
      </Tag>
      <Tag x={496} y={207} w={246}>
        需求 {s.day ? demand : need} MWh
      </Tag>
    </Lab>
  )
}
function Backup() {
  const { s, set, variantNo: n, check, fail } = useLab({ switches: [] as number[] })
  const spare = ['抽蓄', '燃氣', '燃油', '需量反應', '風場'],
    energy = [4, 5, 6, 3, 4],
    cost = [4, 5, 3, 5, 3],
    air = [1, 4, 8, 0, 0]
  const down = n,
    demand = [11, 10, 12, 12][n],
    cap = [13, 12, 14, 12][n],
    max = [5, 9, 6, 6][n]
  const tally = (v: number[]) => sum(s.switches.map((i) => v[i]))
  const flip = (i: number) => set({ switches: addOrRemove(s.switches, i) })
  return (
    <Lab
      label="備援選擇看板，每一列分別顯示補足能力、價格與排放"
      h={405}
      theme="night"
      bg="#243450"
      stats={[
        ['已補', tally(energy) + ' / ' + demand],
        ['費用', tally(cost) + ' / ' + cap],
        ['排放', tally(air) + ' / ' + max],
      ]}
      guide="模型把減少用電需求也算進補足的缺口。每個選項只能用一次，數值是本次調度的相對格數。"
      panel={
        <>
          <Readout>
            {spare[down]}暫不可用。至少補 {demand} 格，費用和排放都得守住上限。
          </Readout>
          <Pick name="動用備援" items={spare} value={s.switches} disabled={[down]} onChange={flip} />
          <Go
            on={() =>
              tally(energy) < demand
                ? fail('還沒補滿缺口。')
                : check(
                    tally(cost) <= cap && tally(air) <= max,
                    '備援接上了！一台停機時，還需要不同來源分攤風險。',
                    tally(cost) > cap ? '超出預算。' : '用較低排放的設備換掉高排放的。',
                  )
            }
          >
            完成調度
          </Go>
        </>
      }
    >
      {['設備', '補足', '費用', '排放'].map((k, i) => (
        <T key={k} x={118 + i * 143} y={40} c="white">
          {k}
        </T>
      ))}
      {spare.map((k, i) => (
        <Hit
          key={i}
          label={'切換' + k}
          x={330}
          y={98 + i * 64}
          disabled={i === down}
          on={() => flip(i)}
          active={s.switches.includes(i)}
        >
          <rect
            x="-298"
            y="-27"
            width="596"
            height="54"
            rx="13"
            fill={i === down ? '#bbc0cc' : s.switches.includes(i) ? lime : '#f1f7ff'}
          />
          {[k, energy[i], cost[i], air[i]].map((v, j) => (
            <T key={j} x={-212 + j * 143} y={0}>
              {v}
            </T>
          ))}
          {i === down && <Line x={-271} u={254} y={18} v={-18} c={tangerine} d={4} />}
        </Hit>
      ))}
    </Lab>
  )
}
export default function Evening() {
  const { a } = useGame()
  return a === 'a' ? <Peak /> : a === 'b' ? <Sunset /> : <Backup />
}
