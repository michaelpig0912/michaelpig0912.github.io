import { Lab, useLab, ink, teal, sun, cx, changeAt, T, Tag, Tile, Line, Ball, Readout, Pick, Go } from './lab'
import { Row, Btn, useGame } from './core'
import { range } from '../lib/math'
const metals = ['鎂', '鋅', '鐵', '銅']
function Doors() {
  const { s, set, variantNo: n, good, win, fail } = useLab({ gates: [true, true, true], lap: 0 })
  const names = ['燃料', '氧氣', '熱量'],
    on = ['燃料送入', '空氣進入', '高於燃點'],
    order = [
      [0, 2, 1],
      [2, 0, 1],
      [1, 0, 2],
      [0, 1, 2],
    ][n],
    target = order[s.lap]
  const open = s.gates.every(Boolean),
    signs = ['保留氧氣和溫度', '保留燃料和溫度', '保留燃料和氧氣']
  function inspect() {
    if (open) return fail('三道閘門都開著，火精靈依然閃閃發亮。')
    if (s.gates[target] || s.gates.filter(Boolean).length !== 2)
      return fail('要只改一道閘門，別關掉委託人想留下的條件。')
    if (s.lap === 2) win('三個房間都暗了。少了任一項條件，火精靈都無法持續發光。')
    else {
      set({ lap: s.lap + 1, gates: [true, true, true] })
      good('房間熄燈，下一間換了規則。')
    }
  }
  return (
    <Lab
      label="有三道供應閘門的動畫火精靈，控制三個燃燒條件"
      theme="night"
      bg="#232842"
      h={374}
      stats={[
        ['房間', s.lap + 1 + '/3'],
        ['火精靈', open ? '發光中' : '睡著了'],
      ]}
      panel={
        <>
          <Readout>
            第 {s.lap + 1} 間要{signs[target]}，只關一道閘門讓火精靈睡著。
          </Readout>
          {names.map((v, i) => (
            <Btn
              key={v}
              active={s.gates[i]}
              onClick={() => set({ gates: changeAt(s.gates, i, !s.gates[i]) })}
            >
              {s.gates[i] ? '關掉' : '開啟'}
              {v}
            </Btn>
          ))}
          <Go on={inspect}>檢查房間</Go>
        </>
      }
    >
      {s.gates.map((v, i) => (
        <g key={i}>
          <Line
            x={122 + i * 208}
            y={287}
            u={330}
            v={211}
            c={v ? sun : '#5c6782'}
            d={9}
            dash={v ? '9 8' : ''}
          />
          <Tile
            label={on[i]}
            x={122 + i * 208}
            y={312}
            w={183}
            h={58}
            c={v ? teal : '#596274'}
            active={v}
            on={() => set({ gates: changeAt(s.gates, i, !v) })}
          >
            {v ? on[i] : '已關閉'}
          </Tile>
        </g>
      ))}
      <ellipse cx="330" cy="227" rx="114" ry="29" fill="#14162a" />
      <g transform={cx(330, open ? 158 : 190, 0, open ? 1 : 0.65)}>
        <path
          d="M-54 50Q-99 16 -62 -61L-42 -27Q-2 -79 -11 -133Q59 -85 48 -29L68 -52Q106 43 48 62Q-8 85 -54 50"
          fill={open ? '#fb6b43' : '#535678'}
          stroke={open ? '#ffad57' : '#858da7'}
          strokeWidth="5"
        />
        <path
          d="M-27 54Q-59 33 -28 -34L-13 -12L19 -70L34 -30Q60 31 27 54Z"
          fill={open ? '#ffd776' : '#9299b9'}
        />
        {[-1, 1].map((v) =>
          open ? (
            <ellipse key={v} cx={v * 19} cy={14} rx="5" ry="9" fill={ink} />
          ) : (
            <Line key={v} x={v * 19 - 7} y={18} u={v * 19 + 7} v={18} d={5} />
          ),
        )}
        <path d="M-8 34q8 9 16 0" stroke={ink} strokeWidth="4" fill="none" />
      </g>
    </Lab>
  )
}
function Carts() {
  const { s, set, variantNo: n, a, win, fail } = useLab({ take: 0, ox: -1, red: -1, dest: -1, trip: 0 })
  const b = a === 'c',
    source = b ? [2, 3, 1, 3][(n + s.trip) % 4] : 3,
    candidates = b
      ? [
          [0, 3],
          [3, 1],
          [2, 0],
          [1, 3],
        ][(n + s.trip) % 4]
      : [0],
    receiver = b ? candidates[s.dest] : 0
  const count = 2 + ((n + s.trip) % 3),
    able = receiver !== undefined && receiver < source
  function move() {
    if (!able)
      return fail(
        receiver === undefined
          ? '先扳動岔道，選一輛接收車。'
          : '這條路無法移交氧。找排在原金屬前面的接收者。',
      )
    if (s.take < count) set({ take: s.take + 1 })
  }
  function send() {
    if (s.take < count) return fail('礦石上還有氧標記未卸下。')
    if (!b && (s.ox !== 1 || s.red !== 0))
      return fail('得到氧的一方被氧化，失去氧的一方被還原。核對車上的變化。')
    if (b && s.trip < 2) {
      set({ trip: s.trip + 1, take: 0, dest: -1 })
      return
    }
    win('氧標記全部找到了新主人！一方得氧的同時，另一方失氧。')
  }
  return (
    <Lab
      label="氧標記由左側礦車移到右側可接收的金屬車"
      bg="#f6e9cd"
      theme="sunset"
      stats={[
        ['原料車', count - s.take + ' 個氧標記'],
        ['接收車', s.take + ' 個氧標記'],
        ['總數', count],
      ]}
      guide="每個標記是一批氧的移交方向，並非化學式或真實操作條件。"
      panel={
        <>
          <Readout>
            {b
              ? '行程 ' + (s.trip + 1) + '/3。只讓活性較大的接走氧，活性依序為鎂、鋅、鐵、銅。'
              : '幫銅礦車卸下所有氧，再貼上這次得氧和失氧的角色。'}
          </Readout>
          {b && (
            <Pick
              name="把岔道扳向"
              value={s.dest}
              items={candidates.map((v) => metals[v] + '車')}
              onChange={(dest) => set({ dest, take: 0 })}
            />
          )}
          <Row>
            <Btn disabled={s.take === count} onClick={move}>
              移交一批氧
            </Btn>
            <Btn disabled={!s.take} onClick={() => set({ take: s.take - 1 })}>
              退一批
            </Btn>
          </Row>
          {!b && (
            <>
              <Pick
                name="得到氧，被氧化"
                items={['左車氧化', '右車氧化']}
                value={s.ox}
                onChange={(ox) => set({ ox })}
              />
              <Pick
                name="失去氧，被還原"
                items={['左車還原', '右車還原']}
                value={s.red}
                onChange={(red) => set({ red })}
              />
            </>
          )}
          <Go on={send}>{b ? '放行' : '結清兩車'}</Go>
        </>
      }
    >
      <path d="M0 0H660V136L587 62L519 92L455 36L397 73L293 27L217 79L89 53L0 121Z" fill="#d4ac83" />
      <Line x={20} y={284} u={640} v={284} c="#78664d" d={9} />
      <Line x={285} y={170} u={375} v={170} arrow d={7} c={able ? teal : '#a79d91'} />
      {[source, receiver].map((k, i) => (
        <g key={i} transform={cx(156 + 349 * i, 0)}>
          <path d="M-106 142H106L79 249H-79Z" fill={i ? teal : '#ad5336'} stroke={ink} strokeWidth="4" />
          {range(i ? s.take : count - s.take).map((j) => (
            <Ball key={j} x={-76 + j * 50} y={120} r={23} name="O" c="#c34753" />
          ))}
          <T x={0} y={193} z={26} c="white">
            {metals[k] || '待選'}車
          </T>
          {[-61, 61].map((v) => (
            <Ball key={v} x={v} y={260} r={22} c={ink} />
          ))}
          <Tag x={0} y={319}>
            {i ? '接收車' : '原料車'}
          </Tag>
        </g>
      ))}
    </Lab>
  )
}
export default function Gate() {
  return useGame().a === 'b' ? <Doors /> : <Carts />
}
