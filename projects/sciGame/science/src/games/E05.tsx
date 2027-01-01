import { Lab, useLab, ink, tangerine, cx, changeAt, T, Tag, Line, Readout, Pick, Go } from './lab'
import { Row, Slide, Btn, useGame } from './core'
import { range, round, addOrRemove } from '../lib/math'
function Lamp({
  x,
  y,
  name,
  lit,
  selected = false,
}: {
  x: number
  y: number
  name: string
  lit: boolean
  selected?: boolean
}) {
  return (
    <g transform={cx(x, y)}>
      {lit && <circle r="54" fill="#ffdf713b" />}
      <circle r="31" fill={lit ? '#ffe26f' : '#edf4fb'} stroke={selected ? tangerine : ink} strokeWidth="5" />
      <path d="M-19 -20L19 20M19 -20L-19 20" stroke={ink} fill="none" strokeWidth="4" />
      <T x={0} y={54}>
        {name}
      </T>
    </g>
  )
}
function Switch({ x, y, on }: { x: number; y: number; on: boolean }) {
  return (
    <g transform={cx(x, y)}>
      <rect x="-36" y="-5" width="72" height="11" fill="#e4f3f2" />
      <Line x={-32} y={0} u={31} v={on ? 0 : -32} c={tangerine} d={6} />
      {[-32, 32].map((x) => (
        <circle key={x} cx={x} r={7} fill={ink} />
      ))}
    </g>
  )
}
function Circuit({
  series = false,
  switches = [true, true],
  lights,
  mark = -1,
  hidden = false,
}: {
  series?: boolean
  switches?: boolean[]
  lights: boolean[]
  mark?: number
  hidden?: boolean
}) {
  return (
    <g>
      {series && <path d="M88 157V87H582V255H88V212" stroke={ink} strokeWidth="6" fill="none" />}
      {series ? (
        <>
          <Switch x={237} y={87} on={switches[0]} />
          <Switch x={237} y={255} on={switches[1]} />
        </>
      ) : (
        <>
          <path
            d="M88 157V50H175V254H559V93H175M559 254V334H88V210"
            stroke={ink}
            fill="none"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <Switch x={278} y={93} on={switches[0]} />
          <Switch x={278} y={254} on={switches[1]} />
        </>
      )}
      <Line x={57} y={157} u={119} v={157} d={6} />
      <Line x={70} y={210} u={106} v={210} d={9} />
      <T x={41} y={148}>
        ＋
      </T>
      <T x={41} y={219}>
        −
      </T>
      <T x={90} y={184} z={18}>
        12 V
      </T>
      {range(2).map((i) => (
        <g key={i}>
          <Lamp
            x={429}
            y={series ? 87 + i * 168 : 93 + i * 161}
            name={i ? '乙' : '甲'}
            lit={lights[i]}
            selected={mark === 2 * i + 1}
          />
          {hidden && (
            <Tag
              x={279}
              y={139 + 161 * i}
              c={mark === i * 2 ? tangerine : ink}
              text="white"
              w={112}
              h={32}
              z={18}
            >
              {i ? '乙線' : '甲線'}
            </Tag>
          )}
        </g>
      ))}
    </g>
  )
}
function Predict() {
  const {
    s,
    set,
    variantNo: n,
    win,
    good,
    fail,
  } = useLab({ lap: 0, lamps: [] as number[], shown: false, pass: false, repaired: [] as number[] })
  const series = (s.lap + n) % 2 === 1,
    sw = (
      series
        ? [
            [true, false],
            [true, true],
            [false, true],
            [true, true],
          ]
        : [
            [true, false],
            [false, true],
            [false, false],
            [true, true],
          ]
    )[n],
    current = sw.map((v, i) => v || s.repaired.includes(i)),
    lit = current.map((v) => (series ? current.every(Boolean) : v))
  function test() {
    if (!s.shown) {
      if (!s.lamps.length) return fail('先選燈號，或選「都不亮」。')
      const ok = lit.every((v, i) => s.lamps.includes(i) === v)
      set({ shown: true, pass: ok })
      if (!ok) fail('實際亮起的燈和預測不同，沿著其中一盞燈找回電池兩端。')
      else good('預測成功！')
      return
    }
    if (!s.pass) {
      set({ shown: false, lamps: [] })
      return
    }
    if (!current.every(Boolean)) return fail('還有開關沒有接上，讓兩燈一起亮再交單。')
    if (s.lap === 1) win('兩張都預測成功！串聯看整圈，並聯逐條檢查通路。')
    else set({ lap: 1, lamps: [], shown: false, pass: false, repaired: [] })
  }
  return (
    <Lab
      label="電池兩端連接兩盞燈與兩個開關，開關斜線代表斷開"
      h={363}
      stats={[
        ['工單', s.lap + 1 + '/2'],
        ['接法', series ? '串聯' : '並聯'],
        ['狀態', s.shown ? (s.pass ? '檢修中' : '已供電') : '預測中'],
      ]}
      panel={
        <>
          <Readout>
            {s.shown && s.pass
              ? '預測成功！現在接好斷開的開關，讓兩燈一起亮。'
              : '橘線斜起的是斷開的開關。預測接上電源時會亮的燈，可複選。'}
          </Readout>
          {s.shown && s.pass ? (
            <Pick
              name="接好開關"
              items={['接上甲', '接上乙']}
              value={current.flatMap((v, i) => (v ? [i] : []))}
              disabled={current.flatMap((v, i) => (v ? [i] : []))}
              onChange={(i) => set({ repaired: [...s.repaired, i] })}
            />
          ) : (
            <Pick
              name="會亮起的燈"
              items={['甲燈', '乙燈', '都不亮']}
              value={s.lamps}
              disabled={s.shown ? [0, 1, 2] : []}
              onChange={(i) =>
                set({
                  lamps:
                    i === 2
                      ? [2]
                      : addOrRemove(
                          s.lamps.filter((k) => k !== 2),
                          i,
                        ),
                })
              }
            />
          )}
          <Go on={test}>{!s.shown ? '接通驗證' : s.pass ? (s.lap ? '完成工單' : '下一張工單') : '再預測'}</Go>
        </>
      }
    >
      <Circuit series={series} switches={current} lights={lit.map((v) => s.shown && v)} />
    </Lab>
  )
}
function Fault() {
  const {
    s,
    set,
    variantNo: n,
    check,
    fail,
  } = useLab({ branch: 0, prob: -1, current: [-1, -1], voltage: [-1, -1, -1, -1], replace: -1, fixed: false })
  const labels = ['甲線', '甲燈', '乙線', '乙燈'],
    fault = [1, 2, 0, 3][n],
    row = Math.floor(fault / 2),
    v = (k: number) => (k === fault ? 12 : k % 2 === 0 ? 0 : Math.floor(k / 2) === row ? 0 : 12)
  function probe(k: number) {
    set({ prob: k, voltage: changeAt(s.voltage, k, v(k)) })
  }
  return (
    <Lab
      label="並聯的兩條支路。一處元件失去導通，點按探棒量電壓"
      h={363}
      stats={[
        ['甲電流', s.current[0] < 0 ? '—' : s.current[0] + ' A'],
        ['乙電流', s.current[1] < 0 ? '—' : s.current[1] + ' A'],
        ['電壓表', s.prob < 0 ? '—' : labels[s.prob] + ' ' + s.voltage[s.prob] + ' V'],
      ]}
      guide="電池 12 V，每盞燈電阻 6 Ω。量測讀值保留檢修前的狀態。理想導線和開關一併算在線段內。"
      panel={
        <>
          <Readout>一處看不見的斷路。找出沒有電流的支路，再量那條支路各元件兩端的電壓。</Readout>
          <Row>
            {['甲', '乙'].map((v, k) => (
              <Btn key={k} onClick={() => set({ current: changeAt(s.current, k, k === row ? 0 : 2) })}>
                量{v}電流
              </Btn>
            ))}
          </Row>
          <Pick
            name="兩端電壓"
            items={labels.map((v, i) => v + (s.voltage[i] < 0 ? ' · 測' : ' ' + s.voltage[i] + ' V'))}
            value={s.prob}
            onChange={probe}
          />
          <Pick
            name="更換位置"
            items={labels.map((v) => '換' + v)}
            value={s.replace}
            onChange={(replace) => set({ replace })}
          />
          <Go
            on={() => {
              if (s.current[row] < 0 || s.voltage[row * 2] < 0 || s.voltage[row * 2 + 1] < 0)
                return fail('先量故障支路的電流，並把電壓表接到這支路的兩段。')
              set({ fixed: s.replace === fault })
              check(
                s.replace === fault,
                '燈又亮了。開路的元件可能有電壓，卻沒有電流。',
                '在沒有電流的支路找出分到電池電壓的地方。',
              )
            }}
          >
            更換並試燈
          </Go>
        </>
      }
    >
      <Circuit mark={s.prob} hidden lights={[0, 1].map((i) => s.fixed || row !== i)} />
    </Lab>
  )
}
function Resistor() {
  const { s, set, variantNo: n, check } = useLab({ r: 1, battery: 0 })
  const battery = [6, 12, 18],
    r = [2, 4, 6, 8][n],
    v = battery[s.battery],
    target = battery[(n + 1) % 3],
    i = v / (s.r + 4),
    current = target / (r + 4)
  return (
    <Lab
      label="一顆可替換電阻與兩顆固定燈串聯的低壓電路"
      h={366}
      stats={[
        ['總電流', round(i, 2) + ' A'],
        ['單燈電壓', round(i * 2, 2) + ' V'],
        ['電阻壓降', round(i * s.r, 2) + ' V'],
      ]}
      panel={
        <>
          <Readout>
            電池指定 {target} V，兩盞燈各 2 Ω。調到電流 {round(current, 2)} A，單燈電壓{' '}
            {round(current * 2, 2)} V。
          </Readout>
          <Pick
            name="電池"
            items={battery.map((v) => v + ' V')}
            value={s.battery}
            onChange={(battery) => set({ battery })}
          />
          <Slide name="替換電阻" min={1} max={14} value={s.r} unit=" Ω" onChange={(r) => set({ r })} />
          <Go
            on={() =>
              check(
                v === target && s.r === r,
                '電流相同，電壓由各段電阻分配，總和等於電池電壓。',
                v !== target
                  ? '先裝上工單指定的電池。'
                  : i > current
                    ? '電流偏大，增加串聯總電阻。'
                    : '電流偏小，減少總電阻。',
              )
            }
          >
            送出量測
          </Go>
        </>
      }
    >
      <path d="M82 140V83H580V274H82V205" stroke={ink} strokeWidth="6" fill="none" />
      <Line x={39} y={140} u={125} v={140} d={6} />
      <Line x={61} y={205} u={103} v={205} d={9} />
      <T x={82} y={172}>
        {v} V
      </T>
      <rect x="241" y="50" width="180" height="66" rx="10" fill="#fff0b8" stroke={ink} strokeWidth="5" />
      <T x={331} y={82}>
        {s.r} Ω
      </T>
      {[227, 443].map((x, i) => (
        <Lamp x={x} y={273} key={i} lit selected={false} name="2 Ω" />
      ))}
      <Tag x={355} y={172} w={272} c={ink} text="white">
        總電阻　{s.r + 4} Ω
      </Tag>
    </Lab>
  )
}
export default function Light() {
  const a = useGame().a
  return a === 'a' ? <Predict /> : a === 'b' ? <Fault /> : <Resistor />
}
