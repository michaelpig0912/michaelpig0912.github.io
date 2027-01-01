import {
  Lab,
  useLab,
  ink,
  teal,
  blue,
  tangerine,
  lime,
  cx,
  T,
  Tag,
  Line,
  Sky,
  Ball,
  Readout,
  Pick,
  Go,
} from './lab'
import { Slide, Btn, useTick, useGame } from './core'
import { clamp, round } from '../lib/math'
function Electrode({
  x,
  left,
  metal,
  mass,
  liquid,
  sunk,
}: {
  x: number
  left: boolean
  metal: string
  mass: number
  liquid: string
  sunk: boolean
}) {
  const w = 21 + mass * 7
  return (
    <g transform={cx(x, 0)}>
      <path d="M-129 190V341H129V190" fill="#ffffff81" stroke={ink} strokeWidth="5" strokeLinejoin="round" />
      <rect x="-126" y="207" width="252" height="131" fill={metal === '鋅' ? '#b9daed' : '#6baeda'} />
      <rect
        x={(left ? -72 : 72) - w / 2}
        width={w}
        y="118"
        height="174"
        rx="4"
        fill={metal === '鋅' ? '#939cab' : '#ce8357'}
        stroke={ink}
        strokeWidth="4"
      />
      <T x={left ? 18 : -18} y={313} c={ink}>
        {liquid}
      </T>
      <Tag x={left ? -72 : 72} y={171} w={90}>
        {metal} {mass}
      </Tag>
      {sunk && <circle cx={left ? -43 : 43} cy={259} r={11} stroke={ink} strokeWidth="2" fill="#d88750" />}
    </g>
  )
}
function Circuit() {
  const {
    s,
    set,
    a,
    variantNo: n,
    fail,
    good,
    win,
  } = useLab({ wire: -1, ions: -1, bridge: true, loss: -1, steps: 0, side: 0, run: false })
  const A = a === 'a',
    goal = A ? 2 + (n % 2) : 2 + (n % 3),
    flip = !A && s.side === 1
  const flow = flip ? 1 : 0
  const count = s.steps,
    requiresLeft = !A && (count > 0 ? n % 2 === 0 : n % 2 === 1),
    changes = requiresLeft ? -count : count,
    mass = [6 - changes, 6 + changes],
    done = count === goal
  useTick(s.run, 430, () => {
    const next = s.steps + 1
    set({ steps: next, run: next < goal })
    if (next === goal)
      win(
        A
          ? '跑完了！鋅失去電子，銅離子得到電子成為銅，外面走電子，槽內移動的是離子。'
          : '電源送出電子，正離子在負極得到電子而沉積。兩片銅此消彼長。',
      )
  })
  const lock = done || s.run ? [0, 1] : []
  function next() {
    if (A && !s.bridge) return fail('離子通道斷開，電荷很快累積，無法持續供電。')
    if (s.wire !== flow)
      return fail(A ? '鋅原子失去電子。電子從哪裡出來？' : '電源負端把電子送給要變厚的那片金屬。')
    if (s.ions !== flow)
      return fail(A ? '鋅離子留在左槽，需要哪種離子進去平衡電荷？' : '正離子往得到電子的電極移動。')
    if (A && s.loss !== 0) return fail('哪一邊的金屬會離開電極，變成溶液裡的正離子？')
    if (!A && flip !== requiresLeft) return fail('金屬會鍍在得到電子的一側。工單指定另一邊，請將電源轉向。')
    if (count === 0) {
      if (A) {
        set({ steps: 1, bridge: false })
        good('搬運一格後，馬達停了！看看兩槽之間出了什麼問題。')
      } else {
        set({ steps: 1, wire: -1, ions: -1 })
        good('已補一格。兩片金屬對調了位置，讓較厚的那片繼續收到銅。')
      }
      return
    }
    set({ run: true })
  }
  return (
    <Lab
      label={A ? '鋅銅電池雙槽示意，外導線與離子通道分開' : '兩銅片與外加電源，負端接到要增厚的電極'}
      h={380}
      stats={[
        ['已搬運', count + ' / ' + goal],
        ['左片原子', mass[0] + ' 格'],
        ['右片原子', mass[1] + ' 格'],
      ]}
      guide={
        A
          ? '刻度只比較各片增減的原子數，兩種金屬每格的質量不同。鹽橋讓陰、陽離子分別補進兩側。'
          : '理想金屬轉移模型。兩側都有銅離子，兩槽間保留離子通道，忽略副反應。'
      }
      panel={
        <>
          <Readout>
            {A
              ? '讓鋅銅電池持續供電，預測哪片變輕，再搬運 ' + goal + ' 格。'
              : '替' +
                (requiresLeft ? '左' : '右') +
                '邊的銅片再補上 ' +
                (goal - count) +
                ' 格銅，調整供電和兩條搬運線。'}
          </Readout>
          {A ? (
            <Btn disabled={done || s.run} active={s.bridge} onClick={() => set({ bridge: !s.bridge })}>
              {s.bridge ? '離子通道已接通' : '接通離子通道'}
            </Btn>
          ) : (
            <Pick
              name="電源負端"
              items={['接右片', '接左片']}
              value={s.side}
              disabled={lock}
              onChange={(side) => set({ side })}
            />
          )}
          <Pick
            disabled={lock}
            name="外接導線的電子"
            items={A ? ['鋅 → 銅', '銅 → 鋅'] : ['電源 → 右片', '電源 → 左片']}
            value={s.wire}
            onChange={(wire) => set({ wire })}
          />
          <Pick
            disabled={lock}
            name={A ? '鹽橋中的陰離子' : '銅離子'}
            items={A ? ['往鋅槽', '往銅槽'] : ['往右片', '往左片']}
            value={s.ions}
            onChange={(ions) => set({ ions })}
          />
          {A && (
            <Pick
              disabled={lock}
              name="質量下降"
              items={['鋅片', '銅片']}
              value={s.loss}
              onChange={(loss) => set({ loss })}
            />
          )}
          <Go on={next} disabled={done || s.run}>
            {count === 0 ? '傳遞一對電子' : '接續搬運'}
          </Go>
        </>
      }
    >
      <Electrode
        x={162}
        left
        metal={A ? '鋅' : '銅'}
        mass={mass[0]}
        liquid={A ? '鋅離子溶液' : '銅離子溶液'}
        sunk={requiresLeft && count > 0}
      />
      <Electrode
        x={498}
        left={false}
        metal="銅"
        mass={mass[1]}
        liquid="銅離子溶液"
        sunk={!requiresLeft && count > 0}
      />
      <path d="M90 118V67H570V118" stroke={ink} strokeWidth="7" fill="none" />
      {A ? (
        <Ball
          x={330}
          y={65}
          c={count && s.bridge ? teal : '#667994'}
          r={43}
          name={s.bridge ? '馬達' : '停'}
        />
      ) : (
        <Tag x={330} y={67} w={176} c={ink} text="white">
          {flip ? '−  電源  ＋' : '＋  電源  −'}
        </Tag>
      )}
      {s.wire >= 0 &&
        [166, 492].map((x, i) => (
          <g key={i}>
            <Line
              x={x + (s.wire ? 45 : -45)}
              y={67}
              u={x + (s.wire ? -45 : 45)}
              v={67}
              c={tangerine}
              d={7}
              arrow
            />
            <Ball x={x} y={33} r={19} c={blue} name="−" />
          </g>
        ))}
      {s.bridge ? (
        <>
          <path
            d="M212 270V173H448V270"
            stroke="#657f91"
            strokeWidth="34"
            fill="none"
            strokeLinejoin="round"
          />
          <path
            d="M212 270V173H448V270"
            stroke="#f6fcf8"
            strokeWidth="28"
            fill="none"
            strokeLinejoin="round"
          />
          {s.ions >= 0 && (
            <Line
              x={330 + (s.ions === (A ? 0 : 1) ? 78 : -78)}
              y={173}
              u={330 + (s.ions === (A ? 0 : 1) ? -78 : 78)}
              v={173}
              c={teal}
              d={8}
              arrow
            />
          )}
          <Tag x={330} y={217} w={142} z={20}>
            {A ? '鹽橋 · 陰離子' : '銅離子'}
          </Tag>
        </>
      ) : (
        <Tag x={330} y={171} w={172}>
          通道中斷
        </Tag>
      )}
    </Lab>
  )
}
function Rover() {
  const {
    s,
    set,
    variantNo: n,
    fail,
    good,
    win,
  } = useLab({ phase: 0, mode: -1, pack: 0, amount: 10, heat: 0 })
  const tasks = [
      [8, 12],
      [4, 12],
      [8, 16],
      [12, 8],
    ][n],
    current = Math.min(3, s.phase),
    i = current >> 1,
    charge = current % 2 === 0
  const active = s.mode === 0,
    need = tasks[i],
    input = active ? s.amount : need / 0.8,
    output = active ? s.amount * 0.8 : need
  const next = round(s.pack + (active ? output : -input), 1),
    target = charge ? Math.ceil(need / 0.8) : need
  function pass() {
    if (charge !== active || s.mode === -1)
      return fail(charge ? '這裡有外部電力，先把能量存入電池。' : '離開補給站後，由電池輸出電能。')
    if (active && next < target) return fail('扣掉兩次各兩成的損失後，下一段會缺電。')
    if (active && s.amount > Math.ceil(target / 0.8 / 5) * 5)
      return fail('站內剩餘能量有限，改用更小的補給包。')
    if (next < 0) return fail('儲能不夠，倒帶後多取一點。')
    set({ phase: s.phase + 1, pack: next, mode: -1, heat: round(s.heat + input - output, 1) })
    if (current === 3) win('探險車到站！充電和放電都會散熱，送進去的電能只有一部分能用來爬坡。')
    else good((charge ? '已存入 ' + output : '送到馬達 ' + need) + ' 格能量。')
  }
  return (
    <Lab
      label="兩段上坡路各有一個補給站，電池電量表追蹤能量"
      h={381}
      theme="sky"
      stats={[
        ['儲存化學能', s.pack + ' 格'],
        ['累積散熱', s.heat + ' 格'],
        ['路段', s.phase + ' / 4'],
      ]}
      guide="充電與放電的效率各為 80%。上坡時馬達要用到的電能，等於消耗化學能的八成。"
      panel={
        <>
          <Readout>
            {s.phase === 4
              ? '到達終點！'
              : charge
                ? '補給站可取用 ' +
                  Math.ceil(target / 0.8 / 5) * 5 +
                  ' 格以內的電能。下一段上坡需要 ' +
                  need +
                  ' 格電能。'
                : '這一段馬達要收到 ' + need + ' 格電能。'}
          </Readout>
          <Pick name="電池模式" items={['充電', '放電']} value={s.mode} onChange={(mode) => set({ mode })} />
          {active && (
            <Slide
              name="充電包"
              min={5}
              max={30}
              step={5}
              value={s.amount}
              onChange={(amount) => set({ amount })}
            />
          )}
          {s.mode >= 0 && (
            <Readout>
              {active ? '電 → 化學' : '化學 → 電'}　{input} → {output}，散熱 {round(input - output, 1)}
            </Readout>
          )}
          <Go disabled={s.phase >= 4} on={pass}>
            執行一段
          </Go>
        </>
      }
    >
      <Sky h={381} base={333} />
      <path d="M0 275H185L322 198H460L597 121H660V384H0Z" stroke={ink} strokeWidth="7" fill="#689865" />
      {[0, 2].map((i) => (
        <g key={i} transform={cx(37 + i * 140, 261 - i * 38.5)}>
          <rect x="-25" y="-102" width="50" height="106" fill="#faaf3a" rx="7" />
          <T x={0} y={-56} z={30}>
            ＋
          </T>
        </g>
      ))}
      <g transform={cx([106, 170, 389, 450, 599][s.phase], [252, 252, 175, 175, 98][s.phase])}>
        <path d="M-39 10V-18H-20L-11 -41H13L30 -18H46V10Z" stroke={ink} strokeWidth="4" fill="#f09155" />
        <circle cx="-20" cy="11" r="14" fill={ink} />
        <circle cx="27" cy="11" r="14" fill={ink} />
      </g>
      <rect x="44" y="311" width="570" height="43" rx="12" fill="#284457" />
      <rect x="49" y="316" width={560 * clamp(s.pack / 30)} height="33" rx="9" fill={lime} />
      <Tag x={174} y={53} w={246}>
        電池 {s.pack} 格
      </Tag>
    </Lab>
  )
}
export default function Battery() {
  return useGame().a === 'b' ? <Rover /> : <Circuit />
}
