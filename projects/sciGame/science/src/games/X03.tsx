import {
  Lab,
  useLab,
  ink,
  teal,
  sun,
  lime,
  colors,
  cx,
  T,
  Tag,
  Line,
  Sky,
  Ball,
  Readout,
  Pick,
  Go,
  Sequence,
} from './lab'
import { Slide, useGame, useTick } from './core'
import { range, round } from '../lib/math'
const stages = ['太陽', '果樹', '鍋爐', '渦輪', '發電機', '燈泡']
const energy = ['光能', '化學能', '熱能', '動能', '電能', '光和熱']
function Route() {
  const variant = (useGame().seed - 1) % 4
  const {
    s,
    set,
    variantNo: n,
    fail,
    good,
    win,
  } = useLab({
    k: 0,
    choice: -1,
    order: [
      [0, 3, 1, 2, 5, 4],
      [3, 2, 1, 4, 0, 5],
      [4, 5, 3, 2, 1, 0],
      [5, 2, 0, 4, 1, 3],
    ][variant],
    sel: -1,
    started: false,
    run: false,
  })
  const broken = [
    [1, 4],
    [0, 3],
    [2, 5],
    [1, 3],
  ][n]
  useTick(s.run, 370, () => {
    if (s.k === 6) {
      set({ run: false })
      win('送到了！每站都有能量轉換，真正成為燈光的只有起點的一部分。')
      return
    }
    if (broken.includes(s.k)) {
      set({ run: false })
      fail(stages[s.k] + '出口的接點壞了！幫它接上正確的能量。')
      return
    }
    set({ k: s.k + 1 })
  })
  const slots = range(6).map((i) => (i + 2 + n) % 6)
  function connect() {
    if (!s.started) {
      const wrong = s.order.findIndex((v, i) => v !== i)
      if (wrong >= 0)
        return fail(
          [
            '先找到發光的恆星。',
            '先讓植物接到陽光。',
            '使用果樹修剪下來的枝條供熱。',
            '水蒸氣先推動能轉的裝置。',
            '哪一站把轉動變成電？',
            '最後替屋子照明。',
          ][wrong],
        )
      set({ started: true, run: true })
      good('站點連好了。讓能量從起點一路送到終點。')
      return
    }
    if (s.choice !== s.k)
      return fail(
        [
          '陽光以哪種形式到達葉子？',
          '枝條儲存的能量靠什麼形式帶走？',
          '水受熱變成蒸氣，接著推動渦輪。',
          '注意渦輪轉動。',
          '沿著電線前進。',
          '開燈以後除了發亮還會變熱。',
        ][s.k],
      )
    set({ k: s.k + 1, choice: -1, run: true })
    good(s.k === 5 ? '終點接通！' : '接點修好，繼續送往下一站。')
  }
  return (
    <Lab
      label="串聯陽光、植物、鍋爐、渦輪、發電機、燈泡，追蹤能量傳送"
      h={395}
      theme="sunset"
      bg="#253351"
      stats={[
        ['通過站點', s.k + ' / 6'],
        ['終點', s.k === 6 ? '點亮' : '等候'],
      ]}
      guide="先排好能量的路徑，再跟著發光小球修復壞掉的接點。模型只追蹤主要能量去向，各站也會向環境散熱。"
      panel={
        <>
          {!s.started ? (
            <Sequence
              names={stages}
              order={s.order}
              selected={s.sel}
              onChange={(order, sel) => set({ order, sel })}
            />
          ) : s.run ? (
            <Readout>能量通過 {s.k} 站…</Readout>
          ) : s.k < 6 ? (
            <Pick
              name={stages[s.k] + '送出哪種能量？'}
              items={slots.map((i) => energy[i])}
              value={slots.indexOf(s.choice)}
              onChange={(i) => set({ choice: slots[i] })}
            />
          ) : (
            <Readout>燈亮了，還會產生熱。</Readout>
          )}
          <Go on={connect} disabled={s.k === 6 || s.run}>
            {s.started ? '修復接點' : '接通路徑'}
          </Go>
        </>
      }
    >
      <Sky night={s.k < 6} h={395} base={410} />
      <path d="M111 89H545V292H111" fill="none" stroke="#94a6be" strokeWidth="13" strokeLinejoin="round" />
      {s.order.map((v, i) => {
        const x = [111, 328, 545, 545, 328, 111][i],
          y = i < 3 ? 89 : 292,
          active = s.started && i === s.k
        return (
          <g key={i} transform={cx(x, y)}>
            <rect
              width="174"
              height="88"
              x="-87"
              y="-44"
              rx="18"
              fill={i < s.k ? teal : active ? sun : 'white'}
              stroke={ink}
              strokeWidth="4"
            />
            <T x={0} y={-16} z={19} c={i < s.k ? 'white' : ink}>
              {i + 1}
            </T>
            <T x={0} y={16} c={i < s.k ? 'white' : ink}>
              {stages[v]}
            </T>
            {i < s.k ? (
              <Tag x={0} y={i < 3 ? 78 : -78} c="#fff2ba" w={145} h={46}>
                {energy[i]}
              </Tag>
            ) : active ? (
              <Ball x={0} y={i < 3 ? 77 : -77} r={22} c={sun} />
            ) : null}
          </g>
        )
      })}
    </Lab>
  )
}
function Audit() {
  const { s, set, variantNo: n, fail, check } = useLab({ a: 25, b: 30, heat: 0 })
  const input = [4, 5, 3.125, 8][n],
    limit = [50, 40, 40, 25][n],
    mechanical = (input * s.a) / 100,
    output = (mechanical * s.b) / 100,
    loss = input - output
  const parts = [input, mechanical, output]
  return (
    <Lab
      label="送入生質能，熱機和發電機的每一段輸出與散熱量"
      h={377}
      bg="#f9e9cf"
      stats={[
        ['輸入', input + ' 度'],
        ['送電', round(output, 4) + ' 度'],
        ['登記總額', round(output + s.heat, 4) + ' 度'],
      ]}
      guide="用度（kWh）作共同能量單位。第一站輸出的機械能，正好是下一站的輸入。兩段效率用假想數字。"
      panel={
        <>
          <Readout>
            今天要剛好交付 1 度電。熱機最高 {limit}%，發電機最高 80%。把沒有變成電能的部分填入散熱欄。
          </Readout>
          <Slide
            name="熱機效率"
            min={20}
            step={5}
            max={limit}
            value={s.a}
            unit="%"
            onChange={(a) => set({ a })}
          />
          <Slide
            name="發電機效率"
            min={25}
            max={80}
            step={5}
            value={s.b}
            unit="%"
            onChange={(b) => set({ b })}
          />
          <Slide
            name="散熱合計"
            max={8}
            step={0.125}
            value={s.heat}
            unit=" 度"
            onChange={(heat) => set({ heat })}
          />
          <Go
            on={() =>
              Math.abs(output - 1) > 0.0001
                ? fail(output < 1 ? '兩站效率相乘後還不夠。' : '送出太多，調低其中一站效率。')
                : check(
                    Math.abs(loss - s.heat) < 0.001,
                    '能量收據對上了。交付一度電，所有散熱加起來剛好是輸入減一度。',
                    '把兩段的散熱加在一起。',
                  )
            }
          >
            交收據
          </Go>
        </>
      }
    >
      {parts.map((v, i) => (
        <g key={i} transform={cx(121 + 209 * i, 0)}>
          <Tag x={0} y={46} w={151}>
            {['生質化學能', '機械能', '電能'][i]}
          </Tag>
          <rect x="-51" y="94" width="102" height="147" rx="10" fill="#d1c3ac" />
          <rect
            x="-51"
            y={241 - (147 * v) / input}
            width="102"
            height={(147 * v) / input}
            rx="8"
            fill={colors[i]}
          />
          <T x={0} y={266}>
            {round(v, 4)} 度
          </T>
          {i < 2 && (
            <>
              <Line x={65} y={157} u={143} v={157} arrow d={6} />
              <Tag x={99} y={327} w={201} c={ink} text="white" z={19}>
                熱 {round(v - parts[i + 1], 4)} 度
              </Tag>
            </>
          )}
        </g>
      ))}
    </Lab>
  )
}
function Save() {
  const { s, set, variantNo: n, check, fail } = useLab({ power: 100, eff: 40, stage: 0, old: 0 })
  const hours = [5, 4, 8, 10][n],
    base = 0.5 * hours,
    amount = (s.power * 5 * hours) / 1000,
    primary = (amount * 100) / s.eff,
    aim = [50, 60, 55, 65][n],
    generation = (base * 100) / aim
  function submit() {
    if (!s.stage) {
      if (Math.abs(base - amount - 1) > 0.0001)
        return fail(base - amount < 1 ? '省下不到一度電，再換小一點瓦數。' : '目標是剛好省下一度電。')
      set({ stage: 1, old: primary, power: 100 })
      return
    }
    check(
      s.eff === aim,
      '兩條路的照明相同。換燈會讓用戶電表變慢，提高發電效率能在用電量不變時減少上游投入。',
      s.eff < aim ? '還要減少上游的能量投入。' : '超出改造目標，調低效率對準訂單。',
    )
  }
  return (
    <Lab
      label="同亮度五盞燈的照明方案和不同發電效率的上游投入"
      h={365}
      theme="night"
      stats={[
        ['使用時數', hours + ' 小時'],
        ['電表', amount + ' 度'],
        ['上游投入', round(primary, 2) + ' 度'],
      ]}
      guide="使用五盞同樣亮的燈，原燈每盞 100 W、原發電效率 40%。把上游燃料的能量也換算成度來比較。"
      panel={
        <>
          <Readout>
            {s.stage
              ? '第二案換回原燈，調整發電效率，讓上游投入為 ' +
                round(generation, 2) +
                ' 度。第一案投入 ' +
                round(s.old, 2) +
                ' 度。'
              : '第一案只更換同亮度燈具，比原本的 ' + base + ' 度剛好少用一度。'}
          </Readout>
          {!s.stage ? (
            <Slide
              name="單燈功率"
              min={40}
              max={100}
              step={5}
              value={s.power}
              unit=" W"
              onChange={(power) => set({ power })}
            />
          ) : (
            <Slide
              name="發電效率"
              min={40}
              max={70}
              step={5}
              unit="%"
              value={s.eff}
              onChange={(eff) => set({ eff })}
            />
          )}
          <Go on={submit}>{s.stage ? '比較收據' : '封存第一案'}</Go>
        </>
      }
    >
      <Sky night h={365} base={380} />
      {range(5).map((i) => (
        <g transform={cx(77 + 126 * i, 0)} key={i}>
          <Line x={0} y={0} u={0} v={78} d={5} c={ink} />
          <circle cy={103} r={51} fill="#ffdd6654" />
          <circle cy={103} r={31} fill="#fff1a6" />
          <rect x="-17" y={53} width="34" height="26" rx="5" fill="#72a9aa" />
        </g>
      ))}
      {['用電', '投入'].map((k, i) => (
        <g key={i} transform={cx(0, 218 + i * 78)}>
          <Tag x={85} y={0} w={100}>
            {k}
          </Tag>
          <rect x="164" y="-18" height="36" width="459" fill="#1c2339" rx="8" />
          <rect
            x="164"
            y="-18"
            height="36"
            width={(459 * (i ? primary : amount)) / (base / 0.4)}
            fill={i ? sun : lime}
            rx="8"
          />
        </g>
      ))}
    </Lab>
  )
}
export default function Delivery() {
  const { a } = useGame()
  return a === 'a' ? <Route /> : a === 'b' ? <Audit /> : <Save />
}
