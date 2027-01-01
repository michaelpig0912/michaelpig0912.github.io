import {
  Lab,
  useLab,
  ink,
  blue,
  tangerine,
  colors,
  cx,
  at,
  changeAt,
  T,
  Tag,
  Line,
  Ball,
  Readout,
  Pick,
  Go,
} from './lab'
import { Row, Btn, Hit, useGame } from './core'
import { range } from '../lib/math'
function Shelves() {
  const list = ['CH₄', 'CH₃CH₂OH', 'CH₃COOH', 'CO₂', 'Na₂CO₃', 'CH₃OH'],
    group = [0, 1, 2, 3, 3, 1],
    shelves = ['碳氫化合物', '醇', '有機酸', '含碳無機物']
  const { s, set, variantNo: n, win, fail, good } = useLab({ slots: [-1, -1, -1, -1, -1, -1], done: 0 })
  const i = (n + s.done) % 6
  function send(v: number) {
    if (v !== group[i])
      return fail(
        [
          '只有碳與氫，沒有氧。',
          '看看單獨接在碳鏈上的 −OH。',
          '末端有整組 −COOH。',
          '碳的氧化物和碳酸鹽列入無機物。',
        ][group[i]],
      )
    set({ slots: changeAt(s.slots, i, v), done: s.done + 1 })
    if (s.done === 5) win('全部回櫃了！含碳不一定就是有機物。')
    else good('位置正確！下一件到貨了。')
  }
  return (
    <Lab
      label="依分子組成與結構標記分裝的四格展櫃"
      theme="sunset"
      bg="#f7e6c7"
      stats={[
        ['入櫃', s.done + ' / 6'],
        ['待放', s.done === 6 ? '已完成' : list[i]],
      ]}
      panel={
        <>
          <Readout>展品的結構標記是 {list[i]}。把它放進合適的櫃子。</Readout>
          {shelves.map((v, j) => (
            <Btn key={v} onClick={() => send(j)} disabled={s.done === 6}>
              {v}
            </Btn>
          ))}
        </>
      }
    >
      {shelves.map((v, j) => (
        <Hit
          x={173 + 314 * (j % 2)}
          y={88 + 171 * Math.floor(j / 2)}
          label={'投放' + v}
          on={() => send(j)}
          disabled={s.done === 6}
          key={j}
        >
          <rect
            x="-142"
            y="-74"
            width="284"
            height="149"
            rx="15"
            fill="#fffaf1"
            stroke="#ac7951"
            strokeWidth="6"
          />
          <Tag x={0} y={-45} w={258} c={colors[j]} text="white">
            {v}
          </Tag>
          {list
            .filter((_, k) => s.slots[k] === j)
            .map((q, k) => (
              <T key={q} x={0} y={1 + k * 42} z={24}>
                {q}
              </T>
            ))}
        </Hit>
      ))}
    </Lab>
  )
}
function Ester() {
  const { s, set, variantNo: n, check, fail } = useLab({ ac: 0, alc: 0, side: 0, tag: 0 })
  const acids = ['H', 'CH₃', 'CH₃CH₂'],
    alcohols = ['CH₃', 'CH₂CH₃', 'CH₂CH₂CH₃'],
    idx = [
      [1, 1],
      [0, 2],
      [2, 0],
      [1, 2],
    ][n]
  const formula = (i: number, j: number) => acids[i] + 'COO' + alcohols[j]
  return (
    <Lab
      label="有機酸和醇的模型拼片與分離的小分子"
      theme="sky"
      bg="#dff0f1"
      stats={[
        ['模型中留下', formula(s.ac, s.alc)],
        ['小分子', s.side ? 'H₂O' : '未完成'],
      ]}
      guide="只拼接符號模型，展示反應前後的分子組成，不代表實際反應機制。"
      panel={
        <>
          <Readout>展台指定的酯　{formula(idx[0], idx[1])}。核對兩邊碳鏈，並找出能湊成水的兩片。</Readout>
          <Pick
            name="酸的片段"
            items={acids.map((v) => v + 'COOH')}
            value={s.ac}
            onChange={(ac) => set({ ac })}
          />
          <Pick
            name="醇的片段"
            items={alcohols.map((v) => 'HO' + v)}
            value={s.alc}
            onChange={(alc) => set({ alc })}
          />
          <Pick
            name="另外留下的片段"
            items={['H 和 H', 'OH 和 H', 'OH 和 OH']}
            value={s.tag}
            onChange={(tag) => set({ tag, side: Number(tag === 1) })}
          />
          <Go
            on={() =>
              !s.side
                ? fail('水分子要有兩個氫和一個氧。再核對原子總數。')
                : check(
                    idx.join() === [s.ac, s.alc].join(),
                    '展台點亮！酸與醇在模型中形成酯和水。',
                    '核對 COO 左右兩段的碳數，不能只看總數。',
                  )
            }
          >
            展出模型
          </Go>
        </>
      }
    >
      <Tag x={176} y={70} w={278} c={tangerine} text="white" z={26}>
        {acids[s.ac]}COOH
      </Tag>
      <Tag x={483} y={70} w={279} c={blue} text="white" z={26}>
        HO{alcohols[s.alc]}
      </Tag>
      <Line x={176} y={105} u={240} v={164} arrow c={tangerine} d={6} />
      <Line x={483} y={105} u={418} v={164} arrow c={blue} d={6} />
      <Tag x={330} y={203} w={472} h={64} z={32}>
        {formula(s.ac, s.alc)}
      </Tag>
      <T x={234} y={293}>
        副產物
      </T>
      <Ball x={365} y={291} r={27} c={s.tag === 0 ? blue : tangerine} name={s.tag === 0 ? 'H' : 'OH'} />
      <Ball x={425} y={291} r={27} c={s.tag === 2 ? tangerine : blue} name={s.tag === 2 ? 'OH' : 'H'} />
    </Lab>
  )
}
function Bubble() {
  const {
    s,
    set,
    variantNo: n,
    check,
    fail,
  } = useLab({ taken: false, flips: [false, false, false, false, false, false], part: 0, hit: false })
  const inside = range(6).map((i) => s.flips[i] === (i + 2 * n) % 5 < 2)
  const flip = (i: number) => set({ flips: changeAt(s.flips, i, !s.flips[i]), hit: false })
  return (
    <Lab
      label="六枚肥皂粒子圍繞油滴，可以點按翻轉親水端和親油端"
      theme="sky"
      bg="#c6eaf6"
      stats={[
        ['模型', s.taken ? '已分離肥皂粒子' : '油脂＋鹼'],
        ['排列', s.taken ? inside.filter(Boolean).length + ' / 6 朝外' : '待操作'],
      ]}
      panel={
        <>
          {!s.taken ? (
            <>
              <Readout>虛擬皂化已完成。從兩類產物裡拿出具有長鏈和帶電末端的模型，用來包住油滴。</Readout>
              <Pick
                name="選取產物"
                items={['甘油', '脂肪酸鹽']}
                value={s.part}
                onChange={(part) => set({ part })}
              />
              <Go on={() => (s.part ? set({ taken: true }) : fail('甘油沒有長的親油尾巴。比較另一個產物。'))}>
                拿取粒子
              </Go>
            </>
          ) : (
            <>
              <Readout>藍色圓頭喜歡水，深色尾巴喜歡油。翻轉放反的粒子，再讓水沖過。</Readout>
              <Row>
                {inside.map((_, i) => (
                  <Btn key={i} onClick={() => flip(i)}>
                    轉 {i + 1}
                  </Btn>
                ))}
              </Row>
              <Go
                on={() => {
                  const ok = inside.every(Boolean)
                  set({ hit: ok })
                  check(
                    ok,
                    '親油端朝內、親水端朝外，油滴隨水流散開了！',
                    '還有一顆以上的圓頭靠著油滴，點它翻面。',
                  )
                }}
              >
                沖水
              </Go>
            </>
          )}
        </>
      }
    >
      {range(6).map((i) => (
        <path
          key={i}
          d={'M0 ' + (i * 60 + 26) + 'Q85 ' + i * 60 + ' 165 ' + (i * 60 + 26) + 't165 0 165 0 165 0'}
          stroke="white"
          strokeWidth="4"
          fill="none"
          strokeDasharray="23 13"
          className="flow"
        />
      ))}
      <g transform={cx(s.hit ? 464 : 330, 175, 0, s.hit ? 0.7 : 1)}>
        <circle r="85" fill="#f1bb46" stroke="#c27516" strokeWidth="5" />
        <ellipse cx="-25" cy="-42" rx="31" ry="12" fill="#fff4bd" transform="rotate(-19)" />
        <T x={0} y={0} z={28}>
          油滴
        </T>
        {s.taken &&
          inside.map((good, i) => {
            const [x, y] = at(i * 60, 101),
              [u, v] = at(i * 60, 151)
            return (
              <g key={i}>
                <Hit x={x} y={y} label={'翻轉粒子 ' + (i + 1)} on={() => flip(i)}>
                  <g transform={'rotate(' + (i * 60 + (good ? 0 : 180)) + ')'}>
                    <circle r="35" fill="transparent" />
                    <path d="M-34 0l9 -6 9 12 9 -12 9 12 10 -6" fill="none" stroke={ink} strokeWidth="6" />
                    <Ball x={23} y={0} r={14} c={blue} name="−" z={16} />
                  </g>
                </Hit>
                <T x={u} y={v}>
                  {i + 1}
                </T>
              </g>
            )
          })}
      </g>
    </Lab>
  )
}
export default function Scent() {
  const a = useGame().a
  return a === 'a' ? <Shelves /> : a === 'b' ? <Ester /> : <Bubble />
}
