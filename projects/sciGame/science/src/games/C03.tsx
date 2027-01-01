import { Lab, useLab, ink, teal, blue, cx, changeAt, T, Tag, Line, Pick, Go } from './lab'
import { Row, Slide, Btn, useTick, Hit } from './core'
import { range, sum } from '../lib/math'
const names = ['甲', '乙', '丙']
const inks = [
  [
    [0.22, 0.51, 0.76],
    [0.22, 0.51, 0.76],
    [0.32, 0.46, 0.77],
  ],
  [
    [0.2, 0.36, 0.7],
    [0.1, 0.63, 0.85],
    [0.22, 0.36, 0.77],
  ],
]
const paint = ['#e0447c', '#2776c9', '#d59210']
export default function InkLab() {
  const { s, set, a, seed, win, fail, good, check } = useLab({
    dot: 4,
    water: 5,
    t: 0,
    running: false,
    coat: 0,
    seen: [false, false],
    pick: -1,
    slot: 0,
    test: [0, 0, 0],
    tags: [-1, -1, -1],
  })
  const u = (seed - 1) % 3,
    b = a === 'b',
    front = s.t / 10
  useTick(s.running, 80, () => {
    const t = s.t + 1
    set({ t, running: t < 10, ...(t === 10 ? { seen: changeAt(s.seen, s.coat, true) } : {}) })
    if (t === 10) good('展開完成。記下色帶從原點起的位置。')
  })
  const tools = ['糖粉', '食鹽', '碳酸鈣粉'],
    order = [u, (u + 1) % 3, (u + 2) % 3]
  if (a === 'c') {
    const inspect = (k: number) => {
      const next = s.test[s.slot] | k
      if (next === s.test[s.slot]) return
      if (used >= 5) return fail('試卡用完了。依對照表推理，或重新整理樣本。')
      set({ test: changeAt(s.test, s.slot, next) })
    }
    const used = sum(s.test.map((n) => (n === 3 ? 2 : n ? 1 : 0)))
    const result = (i: number) => [order[i] === 2 ? '不易溶' : '易溶', order[i] === 1 ? '有沉澱' : '無沉澱']
    return (
      <Lab
        label="三盒白色樣本的溶解紀錄和氯離子試卡"
        theme="sky"
        bg="#ebeff9"
        stats={[
          ['剩餘試卡', 5 - used + ' 張'],
          ['已送回', s.tags.filter((v) => v !== -1).length + ' / 3'],
        ]}
        guide="只在遊戲中檢視資料。糖粉易溶且無沉澱，食鹽易溶且有沉澱，碳酸鈣粉不易溶且無沉澱。"
        panel={
          <>
            <Pick name="選擇未知白粉" items={names} value={s.slot} onChange={(slot) => set({ slot })} />
            <Row>
              <Btn onClick={() => inspect(1)}>查溶解性</Btn>
              <Btn onClick={() => inspect(2)}>查氯離子反應</Btn>
            </Row>
            <Pick
              name="替這盒貼上標籤"
              items={tools}
              value={s.tags[s.slot]}
              onChange={(k) => set({ tags: changeAt(s.tags, s.slot, k) })}
            />
            <Go
              on={() => {
                const candidates = [
                  [0, 1, 2],
                  [0, 2, 1],
                  [1, 0, 2],
                  [1, 2, 0],
                  [2, 0, 1],
                  [2, 1, 0],
                ].filter((row) =>
                  row.every(
                    (k, i) =>
                      (!(s.test[i] & 1) || (k === 2) === (order[i] === 2)) &&
                      (!(s.test[i] & 2) || (k === 1) === (order[i] === 1)),
                  ),
                )
                if (candidates.length > 1)
                  return fail('還有 ' + candidates.length + ' 種排法符合這些線索。找一張能分出差異的試卡。')
                check(
                  s.tags.join() === order.join(),
                  '送回原位！是否容易溶解和是否出現新沉澱，是不同的線索。',
                  '再對照溶解和試卡紀錄，三種標籤各有一盒。',
                )
              }}
            >
              送回展覽櫃
            </Go>
            <Btn onClick={() => set({ test: [0, 0, 0], tags: [-1, -1, -1] })}>重新整理樣本</Btn>
          </>
        }
      >
        {names.map((n, i) => (
          <Hit key={n} x={117 + i * 213} y={0} label={'挑選' + n} on={() => set({ slot: i })}>
            <rect
              x="-95"
              y="18"
              width="190"
              height="314"
              rx="16"
              fill="#ffffffbc"
              stroke={i === s.slot ? blue : '#cddee4'}
              strokeWidth="4"
            />
            <rect
              x="-57"
              y="83"
              width="114"
              height="98"
              rx="19"
              fill="#bfe1ea"
              stroke={ink}
              strokeWidth="3"
            />
            <path
              d="M-52 125Q-20 123 0 109Q29 119 52 124V157Q52 176 32 176H-32Q-52 176 -52 157Z"
              fill="#fff"
            />
            <rect x="-60" y="63" width="120" height="26" rx="7" fill={blue} />
            <T x={0} y={144} z={28}>
              {n}
            </T>
            {range(2).map((j) => (
              <T key={j} x={0} y={210 + 38 * j} z={21}>
                {s.test[i] & (j + 1) ? result(i)[j] : '未檢測'}
              </T>
            ))}
            <Tag
              x={0}
              y={299}
              w={164}
              c={s.tags[i] === -1 ? '#e7edf2' : teal}
              text={s.tags[i] === -1 ? ink : 'white'}
            >
              {tools[s.tags[i]] ?? '待貼標'}
            </Tag>
          </Hit>
        ))}
      </Lab>
    )
  }
  const dot = b ? 3 : s.dot,
    water = b ? 1 : s.water,
    y0 = 305 - dot * 10,
    dy = (y0 - 64) * front
  const submerged = water >= dot
  const start = () => {
    if (submerged) return fail('液面碰到墨點，墨水流到槽裡了。讓墨點高於液面。')
    if (water === 0) return fail('紙還沒有接觸到液面。')
    set({ t: 0, running: true })
  }
  const samples = b ? [u, 0, 1, 2] : [u]
  return (
    <Lab
      label="墨水色帶隨前緣往上移動的紙條"
      theme="sky"
      bg="#e7f3ff"
      h={365}
      guide="橫虛線是原點，淺藍線是展開前緣。等紙條展開完，再比對原點上方的色帶。"
      stats={
        b
          ? [
              ['條件甲', s.seen[0] ? '已展開' : '未完成'],
              ['條件乙', s.seen[1] ? '已展開' : '未完成'],
            ]
          : [
              ['墨點', dot + ' 格'],
              ['液面', water + ' 格'],
              ['展開', s.t * 10 + '%'],
            ]
      }
      panel={
        <>
          {b ? (
            <>
              <Pick
                name="展開條件"
                items={['條件甲', '條件乙']}
                disabled={s.running ? [0, 1] : []}
                value={s.coat}
                onChange={(coat) => set({ coat, t: s.seen[coat] ? 10 : 0 })}
              />
              <Btn onClick={start} disabled={s.running}>
                一起展開
              </Btn>
              <Pick
                name="哪支筆和海報的色帶相符？"
                items={names.map((v) => v + '筆')}
                value={s.pick}
                onChange={(pick) => set({ pick })}
              />
              <Go
                on={() =>
                  !s.seen.every(Boolean)
                    ? fail('兩種條件都展開再判定，會有兩支筆在第一張重疊。')
                    : check(
                        s.pick === u,
                        '筆跡對上了！換個條件，原本重疊的色帶也能分開。',
                        '檢查兩個條件，紅、藍、黃的位置都要符合。',
                      )
                }
              >
                比對指紋
              </Go>
            </>
          ) : (
            <>
              <Slide
                name="起始墨點"
                min={1}
                max={8}
                value={s.dot}
                onChange={(dot) => set({ dot, t: 0 })}
                disabled={s.running}
              />
              <Slide
                name="液面高度"
                max={7}
                value={s.water}
                onChange={(water) => set({ water, t: 0 })}
                disabled={s.running}
              />
              <Btn disabled={s.running} onClick={start}>
                開始展開
              </Btn>
              <Pick
                name="看到幾條分開的色帶？"
                value={s.pick}
                items={['1 條', '2 條', '3 條', '4 條']}
                onChange={(pick) => set({ pick })}
              />
              <Go
                on={() =>
                  s.t < 10
                    ? fail('先讓液面沿著紙往上走完。')
                    : s.pick === 2
                      ? win('黑墨水裡藏著三種能分開的顏色。')
                      : fail('從虛線上面往上數，不包含淺藍色前緣。')
                }
              >
                記錄色帶
              </Go>
            </>
          )}
        </>
      }
    >
      <path d="M19 218V313H641V218" fill="#d0e4ee88" stroke={blue} strokeWidth="4" />
      {samples.map((k, j) => (
        <g key={j} transform={cx(b ? 104 + 151 * j : 330, 0)}>
          <rect
            x="-56"
            y="19"
            width="112"
            height="287"
            rx="7"
            fill="#fffdf4"
            stroke="#d4cebe"
            strokeWidth="2"
          />
          <T x={0} y={40} z={20}>
            {b ? ['海報', '甲筆', '乙筆', '丙筆'][j] : '墨水樣本'}
          </T>
          <Line x={-55} y={y0} u={55} v={y0} dash="6 5" c="#877e70" d={2} />
          {s.t > 0 && (
            <rect x={-55} width={110} y={y0 - dy} height={305 - y0 + dy} fill="#e0f4f8" opacity=".6" />
          )}
          {s.t === 0 ? (
            <ellipse cy={y0} rx="17" ry="9" fill={submerged ? '#695e8488' : ink} />
          ) : (
            <>
              <Line x={-55} y={y0 - dy} u={55} v={y0 - dy} c="#59b2da" />
              {inks[s.coat][k].map((p, i) => (
                <g key={i}>
                  <ellipse cx={-10} cy={y0 - p * dy} rx={24} ry={8} fill={paint[i]} />
                  {s.t === 10 && (
                    <T x={34} y={y0 - p * dy} z={17}>
                      {['紅', '藍', '黃'][i]}
                    </T>
                  )}
                </g>
              ))}
            </>
          )}
        </g>
      ))}
      <rect x="22" width="616" y={305 - water * 10} height={water * 10 + 5} fill="#44b5cf66" />
      <Line x={21} y={305 - water * 10} u={639} v={305 - water * 10} c={blue} />
      {!b && (
        <>
          <Tag w={91} x={127} y={y0 - 14}>
            原點
          </Tag>
          <Line x={186} y={y0} u={266} v={y0} arrow />
          <Tag x={514} y={278 - water * 10} w={88} text={blue}>
            液面
          </Tag>
        </>
      )}
      <T x={330} y={342} z={20}>
        {s.running ? '色帶移動中…' : s.t === 10 ? '到達前緣' : submerged ? '墨點碰到液面了' : '紙條就緒'}
      </T>
    </Lab>
  )
}
