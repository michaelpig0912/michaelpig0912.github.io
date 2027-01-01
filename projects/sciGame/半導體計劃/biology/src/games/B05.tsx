import { Camera, Shuffle, ZoomIn } from 'lucide-react'
import {
  Quest,
  Board,
  Panel,
  Scene,
  Btn,
  Choices,
  Stat,
  Row,
  useGame,
  usePlay,
  Chip,
  Hit,
  Notebook,
} from './core'
import { range, round, addOrRemove } from '../lib/math'

import { cross, peaBatch, evidence, suspects } from '../model/genes'
function Pea({ x, y, green = false, k = 1 }: { x: number; y: number; green?: boolean; k?: number }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + k + ')'}>
      <circle
        r="25"
        fill={green ? '#79b64b' : '#ffdc54'}
        stroke={green ? '#3b7342' : '#c07d13'}
        strokeWidth="3"
      />
      <path d="M-17-7Q-12-19-1-17" fill="none" stroke="#fffee3" strokeWidth="5" strokeLinecap="round" />
      {green && <path d="M-7 6Q-14-6 9-9Q13 10-7 6" fill="#367b47" />}
    </g>
  )
}
function BoardGame() {
  const { seed, say, win } = useGame(),
    [s, set] = usePlay({
      a: -1,
      b: -1,
      pairs: [] as number[],
      zoom: 0,
      open: false,
      story: false,
      flag: false,
    })
  const parents = [seed % 2 ? 'Yy' : 'yY', seed % 3 ? 'Yy' : 'yY'],
    cells = cross(...(parents as [string, string]))
  const key = 2 * s.a + s.b
  const join = () => {
    if (s.a < 0 || s.b < 0) return say('上方和左側各挑一個因子。')
    if (s.pairs.includes(key)) return say('這一對已經放過了。另選一組位置。')
    const pairs = [...s.pairs, key]
    set({ ...s, pairs })
    if (pairs.length === 4) say('四種位置到齊了。哪一格能讓綠色再出現？')
  }
  function choose(i: number) {
    if (!s.pairs.includes(i) || s.pairs.length < 4) return say('先把四格子代填滿。')
    if (cells[i] !== 'yy') return say('帶著 Y 的種子仍是黃色。', 'miss')
    set({ ...s, flag: true })
    if (s.open && s.story) win('找到隱性綠色了！兩個看起來是黃色的親代，都能傳下 y。')
    else say('找到綠色了，翻開資料和遺傳線索，再對一次。', 'ok')
  }
  function review(open: boolean, story: boolean) {
    if (s.flag && open && story) win('綠色再次出現了。看起來是黃色的親代也可能帶有 y。')
  }
  return (
    <Quest
      title="從親代各挑一個因子接成四格子代。找回綠色豌豆，翻開史料，再放大到基因位置。"
      foot="採用豌豆子葉顏色的簡化單一基因模型。Y 代表黃色顯性等位基因，y 代表綠色隱性等位基因。棋盤格表示可能組合，不能保證四顆實際結果各占一格。"
    >
      <Board>
        <Scene label="遺傳棋盤格" role="group" color="#f2efd8" h={360}>
          <text x="94" y="61" fontSize="22" textAnchor="middle">
            親代乙 ↓
          </text>
          {[0, 1].map((i) => (
            <g key={i}>
              <Chip
                x={254 + i * 164}
                y={45}
                w={126}
                label={'甲 ' + parents[0][i]}
                aria={'甲' + (i + 1)}
                active={s.a === i}
                action={() => set({ ...s, a: i })}
              />
              <Chip
                x={95}
                y={151 + i * 126}
                w={127}
                label={'乙 ' + parents[1][i]}
                aria={'乙' + (i + 1)}
                active={s.b === i}
                action={() => set({ ...s, b: i })}
              />
            </g>
          ))}
          {cells.map((v, i) => (
            <Hit
              key={i}
              label={'棋格 ' + (i + 1)}
              x={254 + Math.floor(i / 2) * 164}
              y={151 + (i % 2) * 126}
              on={() => choose(i)}
            >
              <rect
                x="-75"
                y="-59"
                width="150"
                height="119"
                rx="20"
                fill="#fffdf5"
                stroke={key === i && s.b >= 0 ? '#23845c' : '#e0d8c2'}
                strokeWidth="3.3"
              />
              {s.pairs.includes(i) ? (
                <>
                  <Pea x={0} y={-12} green={v === 'yy'} k={1.26} />
                  <text fontSize="22" textAnchor="middle" y="44">
                    {v}
                  </text>
                </>
              ) : (
                <text fontSize="24" textAnchor="middle" y="8" fill="#738575">
                  {i + 1}
                </text>
              )}
            </Hit>
          ))}
          <g transform="translate(571 162)">
            <rect x="-62" y="-128" width="124" height="301" rx="17" fill="#fefef2" />
            <text x="0" textAnchor="middle" fontSize="19" y="-94">
              {['染色體', 'DNA', '基因片段'][s.zoom]}
            </text>
            {s.zoom === 0 ? (
              <path
                d="M-26-54L24 105M27-54L-24 105"
                stroke="#9673bf"
                strokeWidth="22"
                strokeLinecap="round"
              />
            ) : (
              range(11).map((i) => (
                <g key={i} transform={'translate(0 ' + (i * 18 - 58) + ')'}>
                  <path
                    d={'M' + Math.cos(i * 0.7) * 34 + ' 0H' + -32 * Math.cos(i * 0.7)}
                    stroke={s.zoom === 2 && i > 2 && i < 7 ? '#df6927' : '#86719b'}
                    strokeWidth="7"
                    strokeLinecap="round"
                  />
                  {[-1, 1].map((f) => (
                    <circle
                      key={f}
                      cx={f * Math.cos(i * 0.7) * 36}
                      r="7.8"
                      fill={f === -1 ? '#389171' : '#e9ab51'}
                    />
                  ))}
                </g>
              ))
            )}
            <text x="0" textAnchor="middle" fontSize="18" y="157">
              {s.zoom === 2 ? '部分 DNA' : '繼續放大'}
            </text>
          </g>
        </Scene>
      </Board>
      <Panel>
        <Row>
          <Stat name="親代甲" value={parents[0]} />
          <Stat name="親代乙" value={parents[1]} />
        </Row>
        <Btn kind="main" onClick={join}>
          配成一格 {s.pairs.length}/4
        </Btn>
        <Btn
          active={s.open}
          onClick={() => {
            const zoom = (s.zoom + 1) % 3,
              open = s.open || zoom === 2
            set({ ...s, zoom, open })
            review(open, s.story)
          }}
        >
          <ZoomIn size={18} />
          {s.zoom === 2 ? '返回染色體' : '放大一層'}
        </Btn>
        <Btn
          active={s.story}
          onClick={() => {
            set({ ...s, story: true })
            review(s.open, true)
          }}
        >
          翻開孟德爾紀錄
        </Btn>
        {s.story && (
          <Notebook title="研究紀錄 · 子葉顏色">黃色 6,022 顆，綠色 2,001 顆。黃色約是綠色的三倍。</Notebook>
        )}
      </Panel>
    </Quest>
  )
}
const sizes = [4, 10, 20, 60, 120]
function Bags() {
  const { win, say, seed } = useGame(),
    [s, set] = usePlay({ round: 0, size: 0, bag: 0, small: -1, big: -1, first: -1, second: -1 })
  const beans = peaBatch(seed, s.round),
    size = sizes[s.size],
    bags = range(beans.length / size).map((i) => beans.slice(i * size, (i + 1) * size))
  const total = beans.filter(Boolean).length,
    green = bags[s.bag].filter(Boolean).length
  const mark = () => {
    const small = size === 4 && green !== 1 ? green : s.small,
      big = size === 120 ? total : s.big
    if (size === 4 && green === 1) return say('這袋剛好一綠。點另一袋，找找不是一綠的例子。')
    if (size !== 4 && size !== 120) return say('選四顆一袋找例外，全部放一袋看整批。')
    if (s.first >= 0 && s.round !== s.first) {
      if (size !== 120) return say('用同樣 120 顆再比一次，才看得出兩批的差異。')
      set({ ...s, second: total })
      return win('兩批綠豆各有 ' + s.big + '、' + total + ' 顆。每顆都是新的機會，第四顆不一定綠。')
    }
    const both = small >= 0 && big >= 0
    set({ ...s, small, big, first: both ? s.round : -1 })
    say(
      '紀錄好了。' +
        (both
          ? '再換一批，拍下新一批的整袋。'
          : small >= 0
            ? '把同一批合在一起看看。'
            : '同一批分成小袋，挑一袋不是三黃一綠的。'),
      'ok',
    )
  }
  return (
    <Quest
      title="把 120 顆豌豆重新分袋。拍下四顆一袋的反例和整批的比例，再換一批複查。"
      foot="模擬親代均為 Yy，每顆子代呈綠色的機率為四分之一。重分袋保留原來順序，換一批才重新抽樣。"
    >
      <Board>
        <Scene role="group" label="不同袋的豌豆，綠色有深色花紋" h={337} color="#e5f2d4">
          {bags.map((bag, id) => {
            const cols = [6, 4, 3, 2, 1][s.size],
              rows = Math.ceil(bags.length / cols),
              width = 625 / cols,
              height = 278 / rows
            const across = [2, 5, 5, 6, 15][s.size],
              radius = Math.min(width / (across + 1), height / (Math.ceil(size / across) + 0.7)) * 0.44
            return (
              <Hit
                key={id}
                x={18 + (id % cols) * width}
                y={12 + Math.floor(id / cols) * height}
                label={'第 ' + (id + 1) + ' 袋'}
                active={id === s.bag}
                on={() => set({ ...s, bag: id })}
              >
                <rect
                  x="2"
                  y="2"
                  width={width - 4}
                  height={height - 4}
                  rx={12}
                  fill={s.bag === id ? '#fff2bd' : '#fffdf2'}
                  stroke={s.bag === id ? '#317b47' : '#c3d4a9'}
                  strokeWidth={s.bag === id ? 3 : 1.5}
                />
                {bag.map((v, i) => (
                  <Pea
                    key={i}
                    x={width / 2 + ((i % across) - (across - 1) / 2) * radius * 2.1}
                    y={
                      height / 2 +
                      (Math.floor(i / across) - (Math.ceil(size / across) - 1) / 2) * radius * 2.1
                    }
                    green={v}
                    k={radius / 25}
                  />
                ))}
              </Hit>
            )
          })}
          <text x="330" y="322" fontSize="21" textAnchor="middle">
            第 {s.bag + 1} 袋　黃 {size - green}　綠 {green}　·　綠色 {round((100 * green) / size, 1)}%
          </text>
        </Scene>
      </Board>
      <Panel>
        <Row>
          <Stat name={'第 ' + (s.round + 1) + ' 批'} value={'黃 ' + (120 - total) + '　綠 ' + total} />
          <Stat name="總共" value={120 / size + ' 袋'} />
        </Row>
        <div className="brief">每袋幾顆？點一袋查看比例。</div>
        <Choices items={sizes} value={s.size} onChange={(size) => set({ ...s, size, bag: 0 })} />
        <Row>
          <Btn kind="main" onClick={mark}>
            <Camera size={16} />
            留一張
          </Btn>
          <Btn
            onClick={() => {
              set({
                ...s,
                round: s.round + 1,
                bag: 0,
                small: s.first < 0 ? -1 : s.small,
                big: s.first < 0 ? -1 : s.big,
                second: -1,
              })
              if (s.first < 0) say('剛才那批還沒有成對紀錄，新一批重新比較。')
            }}
          >
            <Shuffle size={16} />
            換一批
          </Btn>
        </Row>
        <div className="brief">
          小袋 {s.small < 0 ? '○' : s.small + '/4 綠'}　整批 {s.big < 0 ? '○' : s.big + '/120 綠'}　換批{' '}
          {s.second < 0 ? '○' : s.second + '/120 綠'}
        </div>
      </Panel>
    </Quest>
  )
}
const cards = [
  '拍到黃色子代',
  '拍到綠色子代',
  '親代甲帶 Y 和 y',
  '親代乙是綠色',
  '親代乙是黃色',
  '子代檢出 YY',
]
function Family() {
  const { seed, say, win } = useGame(),
    caseNo = (seed - 1) % 3,
    first = [0, 2, 1][caseNo],
    reveal = [
      [1, 4, 2],
      [0, 1, 4],
      [0, 2, 3],
    ][caseNo]
  const [s, set] = usePlay({ opened: -1, keep: range(5), inspect: 0 })
  const all = [first, ...(s.opened >= 0 ? [reveal[s.opened]] : [])],
    actual = range(5).filter((i) => all.every((c) => evidence(i, c)))
  const check = () => {
    if (s.opened === -1) return say('還有一張新線索可用。')
    if (s.keep.some((i) => !actual.includes(i)))
      return say('有一組完全拍不出這些紀錄。點組合看可能的子代。', 'miss')
    if (actual.length !== s.keep.length) return say('排除太多了。沒拍到的顏色仍有可能出現。', 'miss')
    win(
      actual.length > 1
        ? '結案！現在還有 ' + actual.length + ' 組說得通。'
        : '找到唯一符合這兩份紀錄的組合了。',
    )
  }
  return (
    <Quest
      title="只有一次翻檔案的機會。點選五組親代查看子代，留下所有還有可能的組合。"
      theme="sunset"
      foot="甲乙為虛構豌豆家系。觀察到一顆顯性子代，不能排除隱性等位基因。只使用目前已知的證據。"
    >
      <Board>
        <Scene role="group" label="親代候選與可出現的子代" color="#fbf0d9" h={355}>
          {suspects.map(([p, q], i) => (
            <Chip
              key={i}
              x={148}
              y={43 + i * 67}
              w={258}
              h={57}
              active={s.inspect === i}
              label={(s.keep.includes(i) ? '✓ ' : '× ') + p + ' × ' + q}
              aria={'檔案 ' + (i + 1)}
              action={() => set({ ...s, inspect: i })}
            />
          ))}
          <rect x="292" y="16" width="351" height="322" rx="20" fill="#fffdf6" />
          <text x="466" y="51" textAnchor="middle" fontSize="20">
            四種等可能的配對
          </text>
          {cross(suspects[s.inspect][0], suspects[s.inspect][1]).map((v, i) => (
            <g
              key={i}
              transform={'translate(' + (393 + (i % 2) * 142) + ' ' + (120 + Math.floor(i / 2) * 131) + ')'}
            >
              <Pea x={0} y={0} k={1.55} green={v === 'yy'} />
              <text textAnchor="middle" y="64" fontSize="22">
                {v} · {v === 'yy' ? '綠' : '黃'}
              </text>
            </g>
          ))}
        </Scene>
      </Board>
      <Panel>
        <Notebook title="現有證據">{all.map((n) => cards[n]).join('、')}</Notebook>
        <Choices
          items={reveal.map(
            (n) =>
              [
                caseNo === 1 ? '子代相簿甲' : '子代顏色紀錄',
                caseNo === 1 ? '子代相簿乙' : '子代顏色紀錄',
                '親代甲的資料',
                '親代乙的資料',
                '親代乙的資料',
                '子代因子',
              ][n],
          )}
          disabled={s.opened >= 0 ? range(3) : []}
          value={s.opened}
          onChange={(opened) => set({ ...s, opened })}
        />
        <Row>
          <Btn onClick={() => set({ ...s, keep: addOrRemove(s.keep, s.inspect) })}>
            {s.keep.includes(s.inspect) ? '排除這組' : '放回這組'}
          </Btn>
          <Btn kind="main" onClick={check}>
            保留 {s.keep.length} 組
          </Btn>
        </Row>
      </Panel>
    </Quest>
  )
}
export default function B05() {
  const { a } = useGame()
  return a === 'a' ? <BoardGame /> : a === 'b' ? <Bags /> : <Family />
}
