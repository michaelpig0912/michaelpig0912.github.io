import { BookOpen } from 'lucide-react'
import {
  Quest,
  Board,
  Panel,
  Scene,
  Btn,
  Choices,
  Slide,
  Stat,
  Row,
  Confirm,
  useGame,
  usePlay,
  Chip,
  Notebook,
  Inventory,
} from './core'
import { clamp, range, sum } from '../lib/math'

import { km, feedstock, factors, targets, units, energyMix } from '../model/power'
const fuels = ['稻草', '能源作物', '修枝剩材']
function Truck({ x, y, i }: { x: number; y: number; i: number }) {
  return (
    <g
      transform={'translate(' + x + ' ' + y + ') scale(.72)'}
      stroke="#67492a"
      strokeWidth="2.4"
      strokeLinejoin="round"
    >
      <path d="M-43 1V-24H9V-32H33L46-9V7H-43Z" fill="#f9c43e" />
      <rect x="-43" y="-29" width="52" height="29" fill={['#e09438', '#7fb058', '#b77851'][i]} />
      <path d="M15-26H28L36-13H15Z" fill="#d9f9fc" />
      <path d="M-35-24V-5M-23-24V-5M-11-24V-5" stroke="#f8dd7d" />
      {[-25, 30].map((t) => (
        <circle key={t} cx={t} cy="7" r="10" fill="#324943" stroke="#e3cf97" />
      ))}
    </g>
  )
}
function Freight() {
  const { say, win } = useGame(),
    [s, set] = usePlay({ n: 0, loads: [0, 0, 0], to: -1, doc: false, before: [] as number[] })
  const check = feedstock(s.n, s.loads)
  function add(i: number, v: number) {
    const loads = s.loads.slice()
    loads[i] = clamp(loads[i] + v, 0, 6)
    set({ ...s, loads })
  }
  function send() {
    if (!s.doc) return say('打開供應單，核對收成年份。')
    if (check.over !== -1) return say(fuels[check.over] + '超過這一年的可調度量。看看還有誰能供應。', 'miss')
    if (!check.ok)
      return say(
        check.tons !== 18 ? '這班車只收剛好 18 公噸。' : '總運輸量太高了，換一車近一點的原料。',
        'miss',
      )
    if (s.to !== s.n) return say('先對照小鎮的訂單。供熱和供電的用途不同。', 'miss')
    if (!s.n) {
      set({ ...s, n: 1, doc: false, to: -1, before: s.loads })
      return say('新的收成資料來了。稻草欠收，修枝剩材供應增加，試著重排。', 'ok')
    }
    const prev = feedstock(0, s.before)
    const delta = (n: number, unit: string) =>
      n === 0 ? '持平' : (n > 0 ? '多了 ' : '少了 ') + Math.abs(n) + ' ' + unit
    win(
      '兩年都送達 18 公噸！第二年的運輸量' +
        delta(check.transport - prev.transport, '公噸公里') +
        '，能源作物用地' +
        delta(check.land - prev.land, '公頃') +
        '。',
    )
  }
  return (
    <Quest
      title="兩年各交 18 公噸，每車 3 公噸。打開當年供應單再派車，運輸上限 150 公噸公里，能源作物用地限 1 公頃。"
      theme="sunset"
      foot={
        <>
          兩張小鎮供應單、運距、用地和欠收情境都是模擬資料。
          <a
            target="_blank"
            rel="noreferrer"
            href="https://kmweb.moa.gov.tw/knowledgebase.php?func=1&id=426305&keyword=&type=12721"
          >
            農業部 2024 年資料
          </a>
          提到稻草每公頃約 5～6 公噸。產出量不等於可供能源利用量。生質資源可以
          <a href="https://www.energy.gov/cmei/fuels/bioenergy-basics" target="_blank" rel="noreferrer">
            供熱或發電
          </a>
          。這裡只結算運送，不把等重原料當成等熱值。
        </>
      }
    >
      <Board>
        <Scene label="三條生質原料的卡車運輸路線" role="group" h={380} color="#eaf0d1">
          {fuels.map((f, i) => (
            <g key={i} transform={'translate(0 ' + (70 + i * 121) + ')'}>
              <rect x="9" y="-58" width="641" height="114" rx="15" fill="#fffaf0" />
              <text x="97" fontSize="21" y="-22" textAnchor="middle">
                {f}
              </text>
              <text x="97" fontSize="17" y="7" textAnchor="middle">
                {km[i]} km · {s.doc ? '限 ' + check.cap[i] + ' 車' : '待查'}
              </text>
              <text x="97" fontSize="19" y="36" textAnchor="middle">
                {s.loads[i] + ' 車'}
              </text>
              <path d="M196 23H636" stroke="#b7b2a4" strokeWidth="43" strokeLinecap="round" />
              <path d="M196 23H636" stroke="#fff7c7" strokeWidth="3" strokeDasharray="20 12" />
              {range(s.loads[i]).map((n) => (
                <Truck key={n} x={227 + 69 * n} y={21} i={i} />
              ))}
              <Chip
                x={252}
                y={-26}
                w={109}
                h={52}
                label="−"
                size={26}
                aria={f + '減一車'}
                action={() => add(i, -1)}
              />
              <Chip
                x={556}
                y={-26}
                w={109}
                h={52}
                label="＋"
                size={26}
                aria={f + '加一車'}
                action={() => add(i, 1)}
              />
              <text x="403" y="-19" fontSize="19" textAnchor="middle">
                {s.loads[i] * 3 * km[i]} 公噸公里
              </text>
            </g>
          ))}
        </Scene>
      </Board>
      <Panel>
        <Btn active={s.doc} onClick={() => set({ ...s, doc: true })}>
          <BookOpen size={17} />
          打開 {check.year} 供應單
        </Btn>
        <Row>
          <Stat name="原料" value={check.tons + ' 噸'} />
          <Stat name="運輸" value={check.transport + ' / 150'} />
          <Stat name="土地" value={check.land + ' ha'} />
        </Row>
        <Notebook title={s.n ? '訂單 · 發電機供電' : '訂單 · 工廠供熱'}>
          能源作物每車用地 0.5 公頃。點車道的 ＋ 或 − 派車。
          {s.n === 1 && '上次車單為 ' + s.before.join('、') + ' 車。'}
        </Notebook>
        <Choices items={['送供熱站', '送發電站']} value={s.to} onChange={(to) => set({ ...s, to })} />
        <Confirm onClick={send}>派車出發</Confirm>
      </Panel>
    </Quest>
  )
}
const impacts = ['成本', '排放', '棲地壓力', '供應風險'],
  palette = ['#936933', '#ac542e', '#297657', '#385f85']
const memos = ['可用日照地塊減少', '糧地需保留給作物', '更換商店招牌']
function Town() {
  const { say, seed, win } = useGame(),
    [s, set] = usePlay({
      stage: 0,
      parts: [1, 1, 3, 3],
      focus: 1,
      doc: -1,
      before: [] as number[],
      review: false,
      missing: -1,
    })
  const phase = (seed - 1 + s.stage) % 2,
    plan = energyMix(phase, s.parts)
  function change(i: number, v: number) {
    const parts = s.parts.slice()
    parts[i] = v
    set({ ...s, focus: i, parts, review: false })
  }
  function vote() {
    if (s.doc !== phase) return say('哪一份資料直接改變了這次可用的能源上限？', 'miss')
    if (plan.balance !== 0)
      return say(
        plan.balance > 0 ? '供應多了，減少一份發電或節能。' : '還缺電。看看能不能少用一點，或調整供應。',
        'miss',
      )
    if (plan.land) return say(phase ? '保留糧地後，生質能至多 1 份。' : '太陽能的可用地塊只剩 2 份。', 'miss')
    if (plan.breach !== -1) return say(impacts[plan.breach] + '超標。點不同來源看每份的代價。', 'miss')
    if (!s.review) {
      set({ ...s, review: true })
      return
    }
    if (s.missing !== 0) return say('總量剛好，等於每一個小時都夠嗎？', 'miss')
    if (s.stage === 1) return win('兩種限制都能供電。把代價帶回議場，下一步還得核對不同時段的電力供需。')
    set({ ...s, stage: 1, doc: -1, before: s.parts, review: false, missing: -1 })
    say('新資料到了。用電需求不變，可用土地的限制換了。', 'ok')
  }
  return (
    <Quest
      title="需求固定 10 份。用節能減少需求，搭配三種發電剛好補足，其餘四項指標都不能超標。選一份最影響決定的資料。"
      theme="night"
      foot="虛構小鎮的簡化指標，尺度和權重只為這次比較設定，並非各能源的實際排放係數、成本或風險排名。節能只降低需求，未計入發電量。"
    >
      <Board>
        <Scene h={323} role="group" label="節能與發電分配和四種代價" color="#e3eee5">
          <text x="28" y="40" fontSize="20">
            原需求 10
          </text>
          <text textAnchor="end" x="629" y="40" fontSize="21">
            節能 {s.parts[0]}　需電 {plan.demand}　供電 {plan.supply}
          </text>
          {range(10).map((i) => {
            const type = range(4).find((n) => sum(s.parts.slice(0, n + 1)) > i) ?? 4
            return (
              <g key={i} transform={'translate(' + (56 + i * 61) + ' 84)'}>
                <rect
                  x="-25"
                  y="-26"
                  width="50"
                  height="56"
                  rx="9"
                  fill={['#457959', '#d38932', '#568873', '#576c89', '#fdfcf0'][type]}
                />
                <text fontSize="21" textAnchor="middle" y="10" fill={type === 4 ? '#344b38' : '#fff'}>
                  {['省', '日', '生', '氣', '缺'][type]}
                </text>
              </g>
            )
          })}
          {units.map((unit, i) => (
            <Chip
              key={unit}
              x={89 + 161 * i}
              y={160}
              w={149}
              h={60}
              label={unit + ' ' + s.parts[i]}
              active={s.focus === i}
              aria={'看' + unit}
              action={() => set({ ...s, focus: i })}
            />
          ))}
          {impacts.map((v, i) => (
            <g key={v} transform={'translate(' + (91 + i * 160) + ' 256)'}>
              <rect
                x="-72"
                y="-48"
                width="144"
                height="104"
                rx="13"
                fill={plan.totals[i] <= targets[i] ? '#fffef7' : '#ffddd1'}
              />
              <text textAnchor="middle" y="-13" fontSize="19">
                {v}
              </text>
              <text textAnchor="middle" y="25" fill={palette[i]} fontSize="24">
                {plan.totals[i] + ' / ' + targets[i]}
              </text>
            </g>
          ))}
        </Scene>
        <div className="brief">
          {units[s.focus]}每份　{impacts.map((v, i) => v + ' ' + factors[i][s.focus]).join('　')}
        </div>
        {!!s.before.length && (
          <div className="brief">前案　{units.map((n, i) => n + ' ' + s.before[i]).join('　')}</div>
        )}
      </Board>
      <Panel>
        <Notebook title={'第 ' + (s.stage + 1) + ' 次議會'}>
          {phase ? '為糧食保留更多土地，生質能最多 1 份。' : '光電可用屋面和空地減少，太陽能最多 2 份。'}
        </Notebook>
        {!s.review ? (
          <>
            {units.map((v, i) => (
              <Slide
                key={v}
                name={v}
                value={s.parts[i]}
                max={i === 0 ? 3 : 4}
                onChange={(val) => change(i, val)}
              />
            ))}
            <Choices items={memos} value={s.doc} onChange={(doc) => set({ ...s, doc })} />
          </>
        ) : (
          <>
            <div className="brief">這張表還缺哪一份資料？</div>
            <Inventory
              items={['尖峰時段的供需', '原本的總需求', '目前的節能份數']}
              cols={1}
              value={s.missing}
              onChange={(missing) => set({ ...s, missing })}
            />
            <Btn onClick={() => set({ ...s, review: false })}>再調整</Btn>
          </>
        )}
        <Confirm onClick={vote}>{s.review ? '交付議會' : '檢查供需'}</Confirm>
      </Panel>
    </Quest>
  )
}
export default function B20() {
  const { a } = useGame()
  return a === 'a' ? <Freight /> : <Town />
}
