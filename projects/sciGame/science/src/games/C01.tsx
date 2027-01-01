import { Lab, useLab, ink, teal, blue, cx, changeAt, T, Tag, Tile, Line, Readout, Pick, Go } from './lab'
import { Row, Slide, Btn, Hit } from './core'
import { range, round, addOrRemove } from '../lib/math'
const metals = ['鋁', '鐵', '銅'],
  rho = [2.7, 7.9, 8.9],
  letters = ['甲', '乙', '丙']
function Block({ x, y, k = 1, cut = 0 }: { x: number; y: number; k?: number; cut?: number }) {
  return (
    <g transform={cx(x, y, 0, k)} stroke="#394760" strokeWidth="2.4" strokeLinejoin="round">
      <path d="M-34 -20L-10 -37H35L12 -20Z" fill="#eef3fc" />
      <path d="M12 -20L35 -37V11L12 29Z" fill="#8194aa" />
      <path d="M-34 -20H12V29H-34Z" fill="#bdcbd8" />
      <path d="M-30 5l19 -21h12l-29 31Z" fill="#edf1f7" stroke="none" />
      {!!cut && (
        <rect
          x="-26"
          y="-12"
          width={Math.sqrt(cut) * 10}
          height={Math.sqrt(cut) * 10}
          fill="#384b62"
          rx="4"
        />
      )}
    </g>
  )
}
export default function Metal() {
  const { a, s, set, seed, win, good, fail, check } = useLab({
    i: 0,
    pan: 0,
    log: [0, 0, 0],
    tags: [-1, -1, -1],
    cut: -1,
    pair: [] as number[],
    fill: 0,
    view: false,
  })
  const u = (seed - 1) % 3,
    i = s.i,
    hollow = a === 'c',
    pair = a === 'b'
  const types = pair
    ? [
        [1, 0, 1],
        [2, 2, 0],
        [0, 1, 1],
      ][u]
    : range(3).map((j) => (j + u) % 3)
  const original = [10 + 2 * u, 16, 8 + u * 2],
    water = 20 + u * 5
  const gap = 4 + u * 2,
    volume = (j: number) => (hollow ? 20 + u * 2 : original[j] * (s.cut === j ? 0.5 : 1))
  const mass = (j: number) => round((volume(j) - (hollow ? gap : 0)) * rho[types[j]], 1)
  const fmt = (j: number, k: number) => (s.log[j] & k ? (k === 1 ? mass(j) + ' g' : volume(j) + ' mL') : '—')
  const V = volume(i),
    height = water + (s.pan === 2 ? V : 0),
    top = 259 - height * 3.55
  function measure(k: number) {
    set({ pan: k, log: changeAt(s.log, i, s.log[i] | k) })
  }
  function tag(n: number) {
    if (s.log[i] !== 3) return fail('這塊還缺一項讀數。先秤重，再浸水。')
    if (n !== types[i]) return fail('試試用秤重除以水量增加值，再找最接近的吊牌。')
    const tags = changeAt(s.tags, i, n),
      j = tags.indexOf(-1)
    set({ tags, i: j === -1 ? i : j, pan: 0 })
    if (j === -1) win('三張吊牌都找到了！大小不同，單位體積的質量才是材料的線索。')
    else good(letters[i] + '已掛牌，接著檢查' + letters[j] + '。')
  }
  const xblock = [328, 133, 511][s.pan]
  return (
    <Lab
      label="秤盤、金屬塊與水面上升的量筒"
      bg="#e0eff0"
      h={398}
      guide={'近似密度（g/cm³）　鋁 2.7　鐵 7.9　銅 8.9。1 mL 等於 1 cm³。'}
      stats={[
        ['起始水量', water + ' mL'],
        ['量筒讀值', height + ' mL'],
        ['差值', height - water + ' mL'],
      ]}
      panel={
        <>
          {!hollow && (
            <Pick
              name="拿取樣本"
              items={letters.map((v, k) => v + (s.tags[k] >= 0 ? ' ✓' : ''))}
              value={i}
              onChange={(i) => set({ i, pan: 0 })}
            />
          )}
          {hollow && <Readout>獎章外殼是{metals[types[0]]}。量筒量到的是整顆的外部體積。</Readout>}
          <Row>
            <Btn active={s.pan === 1} onClick={() => measure(1)}>
              放上秤
            </Btn>
            <Btn active={s.pan === 2} onClick={() => measure(2)}>
              浸入水中
            </Btn>
          </Row>
          {pair ? (
            <>
              <Btn
                disabled={s.cut >= 0 || s.log[i] !== 3}
                onClick={() => {
                  set({ cut: i, pan: 0, log: changeAt(s.log, i, 0) })
                  good('切剩一半了！再量一次這塊樣本。')
                }}
              >
                切半 {letters[i]}
              </Btn>
              <Pick
                name="圈出同材質兩塊"
                items={letters.map((t) => '圈' + t)}
                value={s.pair}
                onChange={(j) => set({ pair: addOrRemove(s.pair, j).slice(-2) })}
              />
              <Go
                disabled={s.cut < 0 || s.log.some((n) => n !== 3) || s.pair.length !== 2}
                on={() =>
                  check(
                    types[s.pair[0]] === types[s.pair[1]],
                    '找到了！質量和體積一起減半，密度沒變。',
                    '每一塊都把質量除以排水量，再比比看。',
                  )
                }
              >
                配對
              </Go>
            </>
          ) : hollow ? (
            <>
              <Slide
                name="補入體積"
                unit=" cm³"
                max={14}
                value={s.fill}
                onChange={(fill) => set({ fill, view: false })}
              />
              <Go
                disabled={s.log[i] !== 3}
                on={() => {
                  set({ view: true })
                  check(
                    s.fill === gap,
                    '剛好填滿。外部體積減去金屬體積就是空隙。',
                    s.fill < gap
                      ? '還有空隙！用質量除以密度找出金屬體積。'
                      : '金屬放不下了，稍微減少補入體積。',
                  )
                }}
              >
                打開檢查
              </Go>
            </>
          ) : (
            <Pick name={'替' + letters[i] + '掛牌'} items={metals} value={s.tags[i]} onChange={tag} />
          )}
        </>
      }
    >
      <rect width="660" y="245" height="153" fill="#b9dcd4" />
      <path d="M0 290H660" stroke="#82b8b3" strokeWidth="5" />
      <ellipse cx="137" cy="269" rx="107" ry="12" fill="#5e898c4a" />
      <rect x="36" y="179" width="194" height="90" rx="20" fill="#42667a" />
      <rect x="56" y="197" width="154" height="51" rx="8" fill="#c7f6d7" />
      <T x={133} y={222} z={28} c={teal}>
        {s.pan === 1 ? mass(i).toFixed(1) : '0.0'} g
      </T>
      <rect x="79" y="158" width="109" height="21" fill={ink} />
      <rect x="37" y="149" width="192" height="18" rx="7" fill="#94a9b7" stroke={ink} strokeWidth="3" />
      <path d="M460 41V258H565V41" stroke={teal} strokeWidth="5" fill="#ffffffad" />
      <rect x={463} y={top} width={99} height={Math.max(0, 257 - top)} fill="#72d2e294" />
      <rect x="438" y="259" width="150" height="11" rx="5" fill={teal} />
      {range(13).map((j) => (
        <g key={j}>
          <Line x={550} y={259 - j * 17.75} u={j % 2 ? 564 : 577} v={259 - j * 17.75} c={ink} d={2} />
          {j % 2 === 0 && (
            <T x={607} y={259 - j * 17.75} z={18}>
              {j * 5}
            </T>
          )}
        </g>
      ))}
      <T x={607} y={21} z={18}>
        mL
      </T>
      <Line x={439} y={259 - water * 3.55} u={554} v={259 - water * 3.55} c="#4c89ae" dash="6 5" />
      <Line x={446} y={top} u={562} v={top} c={blue} d={4} />
      <Tag x={315} y={44} w={165} c={ink} text="white">
        {hollow ? '密封獎章' : '樣本 ' + letters[i] + (s.cut === i ? ' · 半塊' : '')}
      </Tag>
      <Block
        x={xblock}
        y={s.pan === 1 ? 124 : s.pan === 2 ? 222 : 145}
        k={s.pan === 2 ? 0.85 : s.pan === 1 ? 0.86 : 1.5}
        cut={hollow && s.view ? Math.max(0, gap - s.fill) : 0}
      />
      <Tile x={133} y={54} w={162} label="秤盤讀值" on={() => measure(1)} active={s.pan === 1}>
        電子秤
      </Tile>
      <Tile x={325} y={246} w={172} label="放入量筒" on={() => measure(2)} active={s.pan === 2}>
        排水測量 →
      </Tile>
      {letters.slice(0, hollow ? 1 : 3).map((letter, k) => (
        <Hit
          x={hollow ? 330 : 117 + k * 213}
          y={346}
          key={k}
          label={'檢視' + letter}
          on={() => set({ i: k, pan: 0 })}
        >
          <rect
            x={-99}
            y={-37}
            width={198}
            height={74}
            rx="13"
            fill="white"
            stroke={k === i ? teal : '#cce2d9'}
            strokeWidth="4"
          />
          <T x={-57} y={0} c={teal} z={24}>
            {s.tags[k] >= 0 ? metals[s.tags[k]] : hollow ? '章' : letter}
          </T>
          <T x={30} y={-15} z={20}>
            {fmt(k, 1)}
          </T>
          <T x={30} y={14} z={20}>
            {fmt(k, 2)}
          </T>
        </Hit>
      ))}
      {pair && s.cut !== -1 && (
        <Tag x={296} y={91} w={240} z={17}>
          {letters[s.cut]} 原重 {round(mass(s.cut) * 2, 1)} g ／ {original[s.cut]} mL
        </Tag>
      )}
    </Lab>
  )
}
