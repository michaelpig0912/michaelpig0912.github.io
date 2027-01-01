import { Play, Pause, Search } from 'lucide-react'
import {
  Quest,
  Board,
  Panel,
  Scene,
  Btn,
  Choices,
  Stat,
  Row,
  Confirm,
  useGame,
  usePlay,
  useTick,
  Chip,
  Hit,
  Arrow,
  Notebook,
} from './core'
import { range, random, shuffle, unique, addOrRemove } from '../lib/math'

import { cross, possibleTypes, bloodGroup } from '../model/genes'
const kinds = ['A', 'B', 'AB', 'O']
const palette = ['#a83d53', '#236695', '#6c4ea1', '#0f7659']
function Droplet({ x, y, type, small = false }: { x: number; y: number; type: string; small?: boolean }) {
  return (
    <g transform={'translate(' + x + ' ' + y + ') scale(' + (small ? 0.74 : 1) + ')'}>
      <path d="M0-42C-6-26-33-6-33 11A33 33 0 0 0 33 11C33-6 6-26 0-42" fill={palette[kinds.indexOf(type)]} />
      <path
        d="M-21 4Q-22 11-18 17"
        stroke="#fff"
        strokeWidth="5"
        opacity=".6"
        fill="none"
        strokeLinecap="round"
      />
      <text x="4" y="18" textAnchor="middle" fontSize="22" fill="#fff">
        {type}
      </text>
    </g>
  )
}
function Blood() {
  const { seed, win, say } = useGame(),
    [s, set] = usePlay({ case: 0, open: [] as number[], keep: [] as number[], before: '' })
  const p = s.case ? 'AO' : 'AA',
    q = ['BO', 'OO', 'AB'][(seed - 1) % 3],
    cells = cross(p, q)
  const possible = possibleTypes(p, q)
  function check() {
    if (!s.open.length) return say('先開失物箱。每格都有一個從甲和乙各取一個的組合。')
    if (s.keep.some((i) => !possible.includes(kinds[i])))
      return say('箱裡沒有某個標籤的組合。再對照兩邊的字母。', 'miss')
    if (possible.length !== s.keep.length) return say('還有別種可能。再對照四格看看。', 'miss')
    if (!s.case) {
      set({ case: 1, open: [], keep: [], before: possible.join('、') })
      say('甲換成 AO，也是 A 型。這回能多找出哪些可能？', 'ok')
    } else win('兩次甲都是 A 型，能留下的標籤卻從 ' + s.before + ' 變成 ' + possible.join('、') + '。')
  }
  return (
    <Quest
      title="開箱看兩邊傳下的字母，替兩份虛構檔案分別掛上所有可能的子代血型。可以複選。"
      theme="heart"
      foot="只玩內建資料。採常見 ABO 簡化模型，A、B 彼此共顯性，O 是隱性。字母代表等位基因，無法據此判定真實親屬關係。"
    >
      <Board>
        <Scene label="親代等位基因的失物箱" role="group" h={370} color="#fae6dc">
          <text x="94" y="48" textAnchor="middle" fontSize="22">
            甲 ↓　乙 →
          </text>
          {[0, 1].map((i) => (
            <g key={i}>
              <Chip x={332 + i * 202} y={43} label={'乙 · ' + q[i]} w={176} color="#804866" />
              <Chip x={112} y={142 + i * 143} w={184} label={'甲 · ' + p[i]} color="#804866" />
            </g>
          ))}
          {cells.map((pair, i) => {
            const open = s.open.includes(i)
            return (
              <Hit
                key={i}
                label={'開箱 ' + (i + 1)}
                x={332 + (i % 2) * 202}
                y={142 + Math.floor(i / 2) * 143}
                active={open}
                on={() => set({ ...s, open: unique([...s.open, i]) })}
              >
                <rect
                  x="-90"
                  y="-62"
                  width="180"
                  height="128"
                  rx="20"
                  fill={open ? '#fffdf6' : '#b46047'}
                  stroke="#914433"
                  strokeWidth="3"
                />
                {open ? (
                  <>
                    <Droplet x={-34} y={-1} type={bloodGroup(pair)} />
                    <text textAnchor="middle" fontSize="27" x="41" y="9">
                      {pair}
                    </text>
                  </>
                ) : (
                  <>
                    <path d="M-90-14H90" stroke="#f8c877" strokeWidth="10" />
                    <rect x="-22" y="-25" width="44" height="45" fill="#ffe09b" rx="10" />
                    <text x="0" y="7" fontSize="23" textAnchor="middle">
                      {i + 1}
                    </text>
                  </>
                )}
              </Hit>
            )
          })}
        </Scene>
      </Board>
      <Panel>
        <Row>
          <Stat name={'甲 · ' + bloodGroup(p) + ' 型'} value={p} />
          <Stat name={'乙 · ' + bloodGroup(q) + ' 型'} value={q} />
        </Row>
        <Notebook title={'檔案 ' + (s.case + 1) + ' / 2'}>
          {s.case ? '上次甲是 AA，找到 ' + s.before + ' 型。' : '點格子翻開配對，再掛上血型標籤。'}
        </Notebook>
        <Choices
          items={kinds.map((x) => x + ' 型')}
          value={s.keep}
          onChange={(i) => set({ ...s, keep: addOrRemove(s.keep, i) })}
        />
        <Confirm onClick={check}>掛上標籤</Confirm>
      </Panel>
    </Quest>
  )
}
function Reel() {
  const { seed, say, win } = useGame()
  const [s, set] = usePlay({
    n: 0,
    rolling: false,
    angle: 0,
    stopped: false,
    path: [] as number[],
    record: [] as string[],
    future: [] as number[],
  })
  const off = (seed + s.n) % 2,
    out = random(seed * 1031 + 811 * s.n)() > 0.5 ? 1 : 0,
    guess = s.n === 3
  useTick(s.rolling, 100, () => set({ ...s, angle: (s.angle + 31) % 360 }))
  function turn() {
    if (!s.rolling) {
      set({ ...s, angle: 0, rolling: true, stopped: false, path: [] })
      return
    }
    set({ ...s, angle: 180 * ((out + off) % 2), rolling: false, stopped: true })
  }
  function tag(i: number) {
    if (!s.stopped || guess) return
    set({ ...s, path: addOrRemove(s.path, i) })
  }
  function archive() {
    if (guess) {
      if (s.future.length !== 2) return say('前面三次記錄會把某一條路封起來嗎？', 'miss')
      return win('兩條路都還在。簡化模型裡，每次 X、Y 精子的機會各半。')
    }
    if (!s.stopped) return say('先停格觀察兩個箭頭。')
    if (s.path.length !== 2 || !s.path.includes(0) || !s.path.includes(out + 1))
      return say('沿正上方的箭頭，從兩個轉盤各追一條路。', 'miss')
    set({ ...s, n: s.n + 1, stopped: false, path: [], angle: 0, record: [...s.record, out ? 'XY' : 'XX'] })
    say(s.n === 2 ? '下次還能走哪些路？選出所有可能。' : '這次的路線已經收藏。再轉一次。', 'ok')
  }
  return (
    <Quest
      title={
        guess
          ? '轉盤再轉一次，哪些配對還有可能？留下所有暢通的路。'
          : '啟動再停格。兩個箭頭各指向一個字母，點出它們的來源，收集三次結果。'
      }
      theme="sky"
      foot="只呈現典型 XX／XY 的配子模型。轉盤停格由本局序號抽樣，按下時間不影響結果。這些組合無法代表所有性徵，也不能推論一個人的性別認同。"
    >
      <Board>
        <Scene label="兩種配子轉盤與停格路徑" role="group" h={370} color="#dedff4">
          {[0, 1].map((j) => (
            <g key={j} transform={'translate(' + (166 + 328 * j) + ' 158)'}>
              <circle r="110" fill="#fff" stroke="#696ba6" strokeWidth="6" />
              <g transform={'rotate(' + s.angle + ')'}>
                {[0, 1].map((i) => {
                  const y = j === 1 && (off + i) % 2 === 1
                  return (
                    <g key={i} transform={'rotate(' + 180 * i + ')'}>
                      <path d="M-104-1A104 104 0 0 1 104-1Z" fill={y ? '#f8bc60' : '#8bdaca'} />
                      <text fontSize="53" x="0" y="-34" textAnchor="middle">
                        {y ? 'Y' : 'X'}
                      </text>
                    </g>
                  )
                })}
              </g>
              <circle r="13" fill="#fff" stroke="#625b97" strokeWidth="5" />
              <path d="M-23-137H23L0-91Z" fill="#534b80" stroke="white" strokeWidth="3" />
            </g>
          ))}
          <text x="330" y="174" textAnchor="middle" fontSize="40">
            ＋
          </text>
          {['卵 · X', '精子 · X', '精子 · Y'].map((v, i) => (
            <Chip
              key={v}
              x={[167, 414, 574][i]}
              y={320}
              w={i ? 147 : 205}
              h={65}
              label={v}
              active={s.path.includes(i)}
              disabled={!s.stopped || guess}
              action={() => tag(i)}
            />
          ))}
          {guess && (
            <g>
              <rect x="25" y="33" width="610" height="245" rx="30" fill="#fdfcf7" />
              <text x="330" y="92" fontSize="25" textAnchor="middle">
                下次的可能性
              </text>
              {['XX', 'XY'].map((t, i) => (
                <Chip
                  key={i}
                  x={193 + 274 * i}
                  y={177}
                  w={202}
                  h={106}
                  size={40}
                  label={t}
                  active={s.future.includes(i)}
                  action={() => set({ ...s, future: addOrRemove(s.future, i) })}
                />
              ))}
            </g>
          )}
        </Scene>
      </Board>
      <Panel>
        <Row>
          {range(3).map((i) => (
            <Stat key={i} name={'第 ' + (i + 1) + ' 次'} value={s.record[i] || '？'} />
          ))}
        </Row>
        {!guess && (
          <Btn kind="amber" onClick={turn}>
            {s.rolling ? (
              <>
                <Pause size={16} />
                停格
              </>
            ) : (
              <>
                <Play size={16} />
                轉動
              </>
            )}
          </Btn>
        )}
        <Confirm disabled={!guess && !s.stopped} onClick={archive}>
          {guess ? '保留路徑' : '收進檔案'}
        </Confirm>
      </Panel>
    </Quest>
  )
}
const cases = [
  ['日照下的葉片', '同株不同光照，葉色深淺不同。', '移回相同光照後，新葉顏色趨於一致。未見 DNA 改變的證據。'],
  ['斑尾獸的皮膚', '一小塊皮膚細胞出現 DNA 改變。', '這次變化只在皮膚細胞的分支，未見於生殖細胞。'],
  ['斑尾獸的配子', '有一顆生殖細胞的 DNA 改變。', '不知道這顆配子是否參與受精，也還不清楚變化有什麼影響。'],
]
function Paths() {
  const { seed, say, win } = useGame(),
    [s, set] = usePlay({ n: 0, clue: false, route: -1, end: -1 })
  const i = shuffle([0, 1, 2], seed * 347)[s.n],
    c = cases[i]
  const finish = () => {
    if (!s.clue) return say('先展開放大鏡下的另一筆紀錄。')
    if (s.route !== i) return say('從哪裡開始變？沿著線索重新選一條路。', 'miss')
    if (s.end !== [2, 0, 1][i])
      return say(
        i === 2 ? '有變化的配子一定會參與受精嗎？' : '只追這次變化。證據有指出改變進入配子嗎？',
        'miss',
      )
    if (s.n === 2) return win('三份紀錄歸檔。發生位置與後續路徑，決定了改變有沒有機會傳下去。')
    set({ n: s.n + 1, clue: false, route: -1, end: -1 })
    say('這條路接通了！新卷宗已經送到。', 'ok')
  }
  return (
    <Quest
      title="翻出三份變化紀錄，把起點和可能的結局接起來。別讓未知的事變成肯定。"
      foot="虛構案例。突變可能自然發生，也可能與環境因子有關，影響可能有利、有害或不明顯。遺傳諮詢需要多種證據，這裡只處理紀錄中的單次變化。"
    >
      <Board>
        <Scene h={362} role="group" label="從變化位置連到可能的結果" color="#eaf1d5">
          <Chip x={330} y={43} label={c[0]} w={320} h={52} active />
          {['環境差異', '體細胞突變', '配子有突變'].map((t, j) => (
            <g key={j}>
              <Arrow
                x={330}
                y={70}
                toX={112 + 218 * j}
                toY={137}
                width={s.route === j ? 6 : 3}
                dash={s.route !== j}
              />
              <Chip
                x={112 + 218 * j}
                y={173}
                label={t}
                w={202}
                h={67}
                active={s.route === j}
                action={() => set({ ...s, route: j, end: -1 })}
              />
            </g>
          ))}
          {['停在這一代', '可能傳下去', '未證實突變'].map((t, j) => (
            <g key={j}>
              {s.route >= 0 && (
                <Arrow
                  x={112 + s.route * 218}
                  y={209}
                  toX={112 + j * 218}
                  toY={274}
                  dash={s.end !== j}
                  color={s.end === j ? '#c17625' : '#9bb19d'}
                  width={s.end === j ? 6 : 3}
                />
              )}
              <Chip
                x={112 + 218 * j}
                y={313}
                label={t}
                w={202}
                h={68}
                color="#905426"
                disabled={s.route < 0}
                active={s.end === j}
                action={() => set({ ...s, end: j })}
              />
            </g>
          ))}
        </Scene>
      </Board>
      <Panel>
        <Notebook title={'卷宗 ' + (s.n + 1) + ' / 3 · ' + c[0]}>{c[1]}</Notebook>
        {!s.clue ? (
          <Btn onClick={() => set({ ...s, clue: true })}>
            <Search size={18} />
            找第二筆紀錄
          </Btn>
        ) : (
          <Notebook title="放大線索">{c[2]}</Notebook>
        )}
        <Confirm onClick={finish}>封存路徑</Confirm>
      </Panel>
    </Quest>
  )
}
export default function B06() {
  const { a } = useGame()
  return a === 'a' ? <Blood /> : a === 'b' ? <Reel /> : <Paths />
}
