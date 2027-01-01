import {
  Lab,
  useLab,
  ink,
  teal,
  lilac,
  sun,
  lime,
  cx,
  changeAt,
  T,
  Tag,
  Tile,
  Line,
  Sky,
  Ocean,
  Readout,
  Pick,
  Go,
  Sequence,
} from './lab'
import { Row, Btn, useGame } from './core'
import { range, sum, round } from '../lib/math'
const chars = ['甲', '乙', '丙']
function Sample() {
  const { s, set, variantNo: n, fail, check } = useLab({ tests: [] as number[], trunk: -1, plan: -1 })
  const source = [1, 0, 2, 1][n],
    reading = (i: number) => (i === 2 * source + 1 ? [10 + n, 3] : [1 + (i % 2), 8])
  function measure(i: number) {
    if (s.tests.includes(i)) return
    if (s.tests.length >= 4) return fail('採樣盒已滿。可以重新出航，或倒帶重選最後一站。')
    set({ tests: [...s.tests, i] })
  }
  function report() {
    if (![s.trunk * 2, s.trunk * 2 + 1].every((i) => s.tests.includes(i)))
      return fail('至少要有選定支流入流前、後兩份紀錄。')
    if (s.trunk !== source) return fail('這條支流的下游溶氧沒有明顯減少。')
    check(
      s.plan === 1,
      '找到生活廢水入口！攔截並妥善處理，後續還需持續監測。',
      '只有攔掉漂浮物或移到其他河段，仍會把用掉氧氣的物質留在水裡。',
    )
  }
  return (
    <Lab
      label="三條支流匯入河口，沿生活區前後共有六個採樣點"
      h={420}
      bg="#cce4aa"
      stats={[
        ['採樣盒', s.tests.length + ' / 4'],
        ['水流', '上 → 下'],
      ]}
      guide="點上、下游讀取「有機負荷／溶氧」相對值。這裡只有一處生活廢水入流，負荷增加時，分解作用消耗更多氧氣。"
      panel={
        <>
          <Readout>四格採樣盒。先比較三條支流的下游，再查最可疑的上游。</Readout>
          <Pick
            name="標記流入地點"
            items={chars.map((k) => k + '支流')}
            value={s.trunk}
            onChange={(trunk) => set({ trunk })}
          />
          <Pick
            name="安排處理"
            items={['只攔塑膠', '收集並送污水廠', '改流到另一邊']}
            value={s.plan}
            onChange={(plan) => set({ plan })}
          />
          <Btn onClick={() => set({ tests: [], trunk: -1, plan: -1 })}>重新出航</Btn>
          <Go on={report}>交巡查報告</Go>
        </>
      }
    >
      {chars.map((c, i) => (
        <g key={i} transform={cx(117 + i * 212, 0)}>
          <path
            d={'M0 -10V269Q0 337 ' + (1 - i) * 212 + ' 343'}
            stroke="#5eacc8"
            strokeWidth="59"
            fill="none"
          />
          <Line x={0} y={308} u={(1 - i) * 103} v={344} arrow d={5} c="white" />
          <Tag x={-62} y={24} w={65} h={34}>
            {c}
          </Tag>
          <path d="M35 171V128L64 107L93 128V171Z" fill="#d77b59" stroke={ink} strokeWidth="3" />
          <path d="M61 151H5" stroke={ink} strokeWidth="9" />
          {[0, 1].map((k) => {
            const id = 2 * i + k,
              seen = s.tests.includes(id),
              r = reading(id)
            return (
              <Tile
                label={c + (k ? '下游' : '上游')}
                key={k}
                x={0}
                y={79 + 156 * k}
                w={142}
                h={58}
                active={seen}
                on={() => measure(id)}
              >
                {seen ? r.join(' / ') : k ? '↓ 下游' : '↑ 上游'}
              </Tile>
            )
          })}
        </g>
      ))}
      <path d="M0 365Q99 340 180 367T385 362T660 357V420H0Z" fill="#5098be" />
      <Tag x={330} y={381} w={181}>
        河口
      </Tag>
    </Lab>
  )
}
function Mercury() {
  const { s, set, variantNo: n, win, good, fail } = useLab({ k: 0, sel: -1, order: [2, 0, 1], from: -1 })
  const adult = s.k === 0,
    scale = 1 + n * 0.25,
    names = adult ? ['第 1 月', '第 3 月', '第 6 月'] : ['浮游生物', '小魚', '大魚']
  const levels = adult ? [2, 6, 11] : [1, 6, 24],
    facts = levels.map((v) => v * scale)
  const labels = facts.map((v) => v + ' 格')
  function send() {
    if (!s.order.every((v, i) => v === i))
      return fail(adult ? '找同一尾魚的三次量測，這段時間濃度逐月增加。' : '這組模擬樣本中，越上層越濃。')
    if (s.sel !== s.k) return fail(adult ? '這三個時間點是同一尾魚。' : '這三張照片是同一天的不同攝食階層。')
    if (!adult) return win('修復完成！個體隨時間累積，和沿著攝食階層放大，是兩件不同的事。')
    good('時間軸復原。接著看同一個月份的食物鏈。')
    set({ k: 1, sel: -1, from: -1, order: [1, 2, 0] })
  }
  return (
    <Lab
      label="三張濃度卡對照一尾魚的時間序列和不同食物鏈階層"
      h={395}
      theme="sea"
      bg="#cae4ee"
      stats={[
        ['比較方式', adult ? '同一尾魚' : '同一月份'],
        ['水中濃度', round(0.1 * scale, 3) + ' 格'],
      ]}
      guide="模擬甲基汞的相對濃度。這批樣本設定為持續暴露，攝入比排出快，且食物鏈上層濃度較高。"
      panel={
        <>
          <Readout>把濃度樣本送回{adult ? '三個不同月份' : '對應的生物'}。再為這組變化貼標籤。</Readout>
          <Sequence
            names={labels}
            order={s.order}
            selected={s.from}
            onChange={(order, from) => set({ order, from })}
          />
          <Pick
            name="這一組證據呈現"
            items={['個體累積', '食物鏈放大']}
            value={s.sel}
            onChange={(sel) => set({ sel })}
          />
          <Go on={send}>送回檔案室</Go>
        </>
      }
    >
      <Ocean y={0} h={395} />
      {s.order.map((id, i) => {
        const k = adult ? 1 : i
        return (
          <g key={i} transform={cx(117 + i * 212, 0)}>
            <rect
              x="-92"
              y="28"
              width="184"
              height="334"
              rx="14"
              stroke={s.from === i ? sun : ink}
              strokeWidth="4"
              fill="#c4f0f3d9"
            />
            <Tag x={0} y={68} w={159}>
              {names[i]}
            </Tag>
            {k === 0 ? (
              range(7).map((j) => (
                <g key={j} transform={cx(-48 + ((j * 34) % 104), 110 + ((j * 41) % 70))}>
                  <ellipse rx="11" ry="19" fill="#4c8b74" stroke={ink} strokeWidth="2" />
                  <circle r="5" fill={lime} />
                </g>
              ))
            ) : (
              <g transform={cx(0, 151, 0, k === 1 ? 0.77 : 1.17)}>
                <path d="M-32 -1L-64 -23V21Z" fill={teal} stroke={ink} strokeWidth="3" />
                <ellipse
                  rx="46"
                  ry="26"
                  fill={k === 1 ? '#e2985c' : '#5295c8'}
                  stroke={ink}
                  strokeWidth="3"
                />
                <circle cx="26" cy="-6" r="5" fill={ink} />
              </g>
            )}
            <rect x={-53} y={212} width={106} height={83} rx="8" fill="#ffffffab" />
            {range(levels[id]).map((j) => (
              <circle cx={-42 + 16 * (j % 6)} cy={224 + 18 * Math.floor(j / 6)} r="6" fill={lilac} key={j} />
            ))}
            <Tag x={0} y={329} w={138}>
              {labels[id]}
            </Tag>
          </g>
        )
      })}
    </Lab>
  )
}
function Restore() {
  const { s, set, variantNo: n, check, fail } = useLab({ sel: [0, 0], monitor: false, source: false })
  const names = ['生活區', '加工區'],
    tech = ['未接管', '有機物處理', '金屬回收']
  const fee = sum(s.sel.map((v) => [0, 3, 4][v])) + (s.monitor ? 1 : 0) + (s.source ? 2 : 0),
    grant = 10
  const a = 13 + n,
    b = 11 + n
  const levels = [
    Math.max(0, a - [0, 10, 2][s.sel[0]] - (s.source ? 2 : 0)),
    Math.max(0, b - [0, 1, 8][s.sel[1]] - (s.source ? 2 : 0)),
  ]
  return (
    <Lab
      label="分別把兩個來源送進合適的處理區，檢視河口的有機負荷和金屬指標"
      h={398}
      stats={[
        ['費用', fee + ' / ' + grant],
        ['有機負荷', levels[0] + ' / ' + (n + 2)],
        ['金屬', levels[1] + ' / ' + (n + 2)],
      ]}
      guide="源頭減量兩邊各減 2 格。處理區對不同物質的效果不同。監測能記錄變化，沒有直接移除物質的作用。"
      panel={
        <>
          <Readout>兩項殘餘指標都要降到 {n + 2} 格以內，並能持續追蹤。</Readout>
          {names.map((v, i) => (
            <Pick
              key={i}
              name={v}
              items={tech.map((p, j) => v + ' · ' + p + ' ' + [0, 3, 4][j])}
              value={s.sel[i]}
              onChange={(j) => set({ sel: changeAt(s.sel, i, j) })}
            />
          ))}
          <Row>
            <Btn active={s.source} onClick={() => set({ source: !s.source })}>
              源頭減量 2
            </Btn>
            <Btn active={s.monitor} onClick={() => set({ monitor: !s.monitor })}>
              追蹤監測 1
            </Btn>
          </Row>
          <Go
            on={() =>
              fee > grant
                ? fail('超過補助上限，檢查有沒有設備接錯。')
                : check(
                    levels.every((v) => v <= 2 + n) && s.monitor,
                    '水道恢復運作。從源頭減少、分開處理，還能追蹤下游的變化。',
                    !s.monitor
                      ? '水質改善後也需要持續知道河口情況。'
                      : '看哪一項殘餘還高，調整對應來源的處理。',
                  )
            }
          >
            啟動河口計畫
          </Go>
        </>
      }
    >
      <Sky base={241} h={398} />
      <Ocean y={269} h={398} />
      {names.map((v, i) => (
        <g transform={cx(171 + i * 319, 0)} key={i}>
          <Tag x={0} y={42} w={191}>
            {v} · {[a, b][i]}
          </Tag>
          <Line x={0} y={67} u={0} v={128} c={s.source ? teal : ink} d={9} arrow />
          <rect x="-119" y={137} width="238" height="73" rx="20" fill={s.sel[i] ? teal : ink} />
          <T x={0} y={173} c="white">
            {tech[s.sel[i]]}
          </T>
          <Line x={0} y={211} u={0} v={282} arrow d={8} />
          {range(levels[i]).map((j) => (
            <circle
              key={j}
              cx={(j % 6) * 29 - 74}
              cy={311 + 25 * Math.floor(j / 6)}
              r={10}
              fill={i ? lilac : '#f9bc76'}
              stroke={ink}
              strokeWidth="2"
            />
          ))}
        </g>
      ))}
      {s.monitor && (
        <Tag x={330} y={309} w={110}>
          監測中
        </Tag>
      )}
    </Lab>
  )
}
export default function Estuary() {
  const { a } = useGame()
  return a === 'a' ? <Sample /> : a === 'b' ? <Mercury /> : <Restore />
}
