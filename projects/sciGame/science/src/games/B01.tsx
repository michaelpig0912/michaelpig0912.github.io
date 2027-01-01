import {
  Quest,
  Board,
  Panel,
  Scene,
  Btn,
  Choices,
  Stat,
  Row,
  Meter,
  useGame,
  usePlay,
  useTick,
  Chip,
  Hit,
  Notebook,
} from './core'
import { range, unique, addOrRemove } from '../lib/math'

function Chrom({
  x,
  y,
  n,
  copy = false,
  k = 1,
}: {
  x: number
  y: number
  n: number
  copy?: boolean
  k?: number
}) {
  const c = n % 2 ? '#ba4c71' : '#2776ac'
  const a = Math.floor(n / 2)
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + k + ')'}>
      <g strokeLinecap="round" fill="none" strokeWidth="13" stroke={c}>
        <path d={copy ? 'M-12-33L12 33' : 'M0-33V33'} />
        {copy && <path d="M12-33L-12 33" />}
      </g>
      {range(a + 1).map((i) => (
        <path key={i} d={'M-8 ' + (-24 + i * 8) + 'h16'} stroke="#fff" strokeWidth="3" />
      ))}
      <circle r="5" fill="#ffdd8c" stroke={c} />
      <text y="65" fontSize="22" textAnchor="middle">
        {'ABC'[a]}
        {n % 2 ? '₂' : '₁'}
      </text>
    </g>
  )
}
function Grow() {
  const { seed, say, win } = useGame(),
    count = seed % 2 ? 4 : 6
  const [s, set] = usePlay({
    zone: -1,
    t: 0,
    clone: false,
    left: [] as number[],
    right: [] as number[],
    box: 0,
  })
  const labels = ['成熟區', '伸長區', '根尖分生區', '根冠'],
    ready = s.zone === 2 && s.t === 4
  const list = range(count),
    packed = [s.left, s.right]
  useTick(s.zone >= 0 && s.t < 4, 280, () => {
    const t = s.t + 1
    set({ ...s, t })
    if (t === 4 && s.zone !== 2) say('這區沒有密集分裂的紀錄。換另一區觀察。')
  })
  function put(i: number) {
    if (!s.clone) return say('每條只有一份，還不夠兩間。')
    const box = s.box === 0 ? 'left' : 'right',
      own = s[box]
    if (own.includes(i)) return say('這間已經有這一條。切換另一間。')
    const next = [...own, i],
      other = s.box ? s.left : s.right
    set({ ...s, [box]: next, box: next.length === count ? 1 - s.box : s.box })
    if (other.length === count && next.length === count)
      win('兩間新房各有 ' + count + ' 條染色體，都保有原本的兩套資料。')
  }
  return (
    <Quest
      title="在縮時片段裡找到分裂密集的區域。先複製，再把資料分到兩間新房。"
      theme="leaf"
      foot="虛構生物的簡圖。每條染色體複製後包含兩條姊妹染色分體，分開後各自成為染色體。圖中只聚焦複製與分配。"
    >
      <Board>
        <Scene h={361} label="根尖不同區域的縮時與細胞分配圖" role="group" color="#e7f2d8">
          {!ready ? (
            <>
              {range(4).map((i) => (
                <g key={i} transform={'translate(0 ' + (48 + i * 84) + ')'}>
                  <Chip
                    label={labels[i]}
                    x={137}
                    y={0}
                    w={180}
                    active={s.zone === i}
                    action={() => set({ ...s, zone: i, t: 0 })}
                  />
                  {range(i === 2 && s.zone === i ? 5 + s.t * 2 : 5).map((j) => {
                    const w = 345 / (i === 2 && s.zone === i ? 5 + s.t * 2 : 5)
                    return (
                      <g key={j} transform={'translate(' + (264 + w * j) + ' 0)'}>
                        <rect
                          x="1"
                          y="-35"
                          width={w - 2}
                          height="69"
                          rx="7"
                          fill={i === 3 ? '#bcac6f' : '#d4e993'}
                          stroke="#56844b"
                          strokeWidth="3"
                        />
                        <ellipse cx={w / 2} rx="8" ry="9" fill="#7c6c9c" />
                      </g>
                    )
                  })}
                </g>
              ))}
            </>
          ) : (
            <>
              <text x="330" y="33" fontSize="20" textAnchor="middle">
                {s.clone ? '已複製，點一條分出去' : '起點 · ' + count + ' 條染色體'}
              </text>
              {list.map((i) => {
                const copies = Number(s.left.includes(i)) + Number(s.right.includes(i))
                return (
                  <Hit
                    key={i}
                    label={'搬' + 'ABC'[Math.floor(i / 2)] + ((i % 2) + 1)}
                    x={330 + (i - (count - 1) / 2) * 92}
                    y={96}
                    on={() => put(i)}
                    disabled={copies === 2}
                  >
                    <rect x="-40" y="-47" width="80" height="114" rx="12" fill="#fffdf5" />
                    {copies < 2 ? (
                      <Chrom x={0} y={-6} n={i} copy={s.clone && !copies} k={0.94} />
                    ) : (
                      <text textAnchor="middle" y="9" fontSize="30">
                        ✓
                      </text>
                    )}
                  </Hit>
                )
              })}
              {packed.map((v, k) => (
                <Hit
                  key={k}
                  x={165 + 330 * k}
                  y={264}
                  label={'送到' + (k ? '乙' : '甲') + '室'}
                  active={s.box === k}
                  on={() => set({ ...s, box: k })}
                >
                  <rect
                    x="-148"
                    y="-75"
                    width="296"
                    height="150"
                    fill="#f9ffea"
                    stroke={s.box === k ? '#308253' : '#b6cd99'}
                    strokeWidth="4"
                    rx="30"
                  />
                  <text textAnchor="middle" y="-38" fontSize="20">
                    {k ? '乙' : '甲'}室 {v.length} 條
                  </text>
                  {v.map((i) => (
                    <Chrom key={i} x={(i - (count - 1) / 2) * 45} y={9} n={i} k={0.79} />
                  ))}
                </Hit>
              ))}
            </>
          )}
        </Scene>
      </Board>
      <Panel>
        {ready ? (
          <>
            <Row>
              <Stat name="甲室" value={s.left.length + ' / ' + count} />
              <Stat name="乙室" value={s.right.length + ' / ' + count} />
            </Row>
            <Btn kind="main" disabled={s.clone} onClick={() => set({ ...s, clone: true })}>
              {s.clone ? '已複製' : '複製染色體'}
            </Btn>
            <Choices items={['甲室', '乙室']} value={s.box} onChange={(box) => set({ ...s, box })} />
            <div className="brief">先選房間，再點上排的染色體。每間都要有一份 A₁、A₂ 和其他所有資料。</div>
          </>
        ) : (
          <>
            <Notebook title="根尖縮時相簿">
              {s.zone < 0
                ? '點左側區域名稱，看看哪一處細胞數變化最快。'
                : labels[s.zone] + ' · 第 ' + s.t + ' 格'}
            </Notebook>
            <Meter name="影像" max={4} value={s.t} />
          </>
        )}
      </Panel>
    </Quest>
  )
}
function Half() {
  const { seed, say, win } = useGame(),
    pairs = seed % 2 ? 2 : 3
  const [s, set] = usePlay({ left: [] as number[], right: [] as number[], box: 0, joined: false, see: false })
  const p = s.box ? 'right' : 'left',
    bag = s[p]
  function collect(i: number) {
    const list = addOrRemove(bag, i)
    set({ ...s, [p]: list, joined: false })
    if (list.some((k, j) => list.some((n, z) => z !== j && Math.floor(k / 2) === Math.floor(n / 2))))
      say('有一對的兩條都進了這個配子，行李會太多。', 'miss')
  }
  const success = (list: number[]) =>
    list.length === pairs && unique(list.map((i) => Math.floor(i / 2))).length === pairs
  function fuse() {
    if (!success(s.left) || !success(s.right)) return say('一份配子要從每對同源染色體各拿一條。', 'miss')
    set({ ...s, joined: true })
    if (s.see) win('兩份配子各有一套，會合後恢復成 ' + pairs * 2 + ' 條、兩套資料。')
    else say('套數恢復了。再看看體細胞分裂會留下幾套。')
  }
  return (
    <Quest
      title="兩個虛構親代各送來一份配子。從每對中擇一，讓兩份配子會合，再和體細胞分裂比一比。"
      theme="night"
      foot="選一條的動作代表追蹤一種可能的配子組合，實際分配有隨機性。兩個親代的染色體各自編號，省略互換和分裂各階段。"
    >
      <Board>
        <Scene label="同源染色體配對與配子套數" role="group" color="#ecebf6" h={366}>
          <text x="330" y="34" fontSize="20" textAnchor="middle">
            {s.joined ? '受精後的模型 · 兩套' : (s.box ? '乙' : '甲') + '親代 · 每對選一條帶出門'}
          </text>
          {!s.joined
            ? range(pairs * 2).map((i) => (
                <Hit
                  key={i}
                  x={330 + (i - (pairs * 2 - 1) / 2) * 96}
                  y={102}
                  active={bag.includes(i)}
                  label={'選' + 'ABC'[Math.floor(i / 2)] + ((i % 2) + 1)}
                  on={() => collect(i)}
                >
                  <rect
                    x="-42"
                    y="-47"
                    width="84"
                    height="118"
                    rx="17"
                    fill={bag.includes(i) ? '#ffe29b' : '#fffefa'}
                    stroke={bag.includes(i) ? '#be7429' : '#d2cbe0'}
                    strokeWidth="3"
                  />
                  <Chrom x={0} y={-4} n={i} k={0.95} />
                </Hit>
              ))
            : [...s.left, ...s.right].map((n, i) => (
                <Chrom x={330 + (i - (pairs * 2 - 1) / 2) * 80} y={97} n={n} key={i} />
              ))}
          {[s.left, s.right].map((bag, i) => (
            <g key={i} transform={'translate(' + (165 + 330 * i) + ' 270)'}>
              <ellipse
                rx="145"
                ry="78"
                fill="#fffdef"
                stroke={s.box === i ? '#297c63' : '#bcacc9'}
                strokeWidth="4"
              />
              <text y="-40" fontSize="19" textAnchor="middle">
                {i ? '乙' : '甲'}配子 · {bag.length} 條
              </text>
              {bag.map((n, j) => (
                <Chrom key={n} x={(j - (bag.length - 1) / 2) * 42} y={6} n={n} k={0.82} />
              ))}
            </g>
          ))}
        </Scene>
      </Board>
      <Panel>
        <Choices
          items={['甲親代', '乙親代']}
          value={s.box}
          onChange={(box) => set({ ...s, box, joined: false })}
        />
        <Notebook title={'目前追蹤 ' + pairs + ' 對'}>
          {s.see
            ? '體細胞分裂後，每個子細胞都有 ' + 2 * pairs + ' 條。減數分裂產生的配子有 ' + pairs + ' 條。'
            : '同一個字母是一對。兩份配子的來源不同。'}
        </Notebook>
        <Btn
          active={s.see}
          onClick={() => {
            set({ ...s, see: true })
            if (s.joined) win('體細胞各保留兩套，配子一套，受精後兩套。')
          }}
        >
          比較體細胞分裂
        </Btn>
        <Btn kind="main" onClick={fuse}>
          讓兩份配子會合
        </Btn>
      </Panel>
    </Quest>
  )
}
export default function B01() {
  const { a } = useGame()
  return a === 'a' ? <Grow /> : <Half />
}
