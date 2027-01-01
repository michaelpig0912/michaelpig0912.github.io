import { Lab, useLab, ink, teal, blue, tangerine, sun, cx, Tag, Sky, Readout, Go, Sequence } from './lab'
import { Slide, Btn, useTick, useGame } from './core'
import { parkPath } from '../lib/motion'
import { clamp, round } from '../lib/math'
function Panda({ x, y, angle }: { x: number; y: number; angle: number }) {
  return (
    <g transform={cx(x, y, angle, 0.76)} stroke={ink} strokeWidth="3.5" strokeLinejoin="round">
      <path d="M-18 -37Q-74 -41 -62 -83Q-87 -93 -84 -63Q-78 -22 -22 -18Z" fill="#d66d32" />
      <path d="M-69 -46L-52 -49M-52 -30L-42 -41" strokeWidth="9" />
      <ellipse cx="-4" cy="-43" rx="26" ry="29" fill="#f18a35" />
      <path
        d="M-23 -92L-26 -117L-3 -105L22 -105L44 -117L41 -90Q61 -52 11 -48Q-38 -52 -23 -92Z"
        fill="#db6430"
      />
      <path
        d="M-17 -84Q-6 -96 12 -76Q28 -96 37 -84Q44 -60 12 -54Q-23 -58 -17 -84"
        fill="#fff4d3"
        stroke="none"
      />
      <ellipse cx="-3" cy="-79" rx="6" ry="8" fill={ink} />
      <ellipse cx="25" cy="-79" rx="6" ry="8" fill={ink} />
      <path d="M6 -71H16L11 -65Z" fill={ink} />
      <path d="M-12 -46L-28 -23H-8M15 -45L31 -23H19" fill="none" strokeWidth="10" />
      <path d="M-50 -24L-39 -16H41L55 -25" fill="#ffac34" stroke={teal} strokeWidth="10" />
      <circle cx="-28" cy="-8" r="7" fill="#f1a441" />
      <circle cx="29" cy="-8" r="7" fill="#f1a441" />
    </g>
  )
}
function Food() {
  const { s, set, variantNo: n, check, fail } = useLab({ order: [2, 0, 3, 1], sel: -1, energy: 0, work: 0 })
  const height = [4, 6, 3, 5][n],
    target = height * 100,
    eff = 0.25,
    actual = Math.min(s.work, s.energy * eff, target),
    f = actual / target
  return (
    <Lab
      label="陽光到食物再到滑板的能量分配圖"
      theme="sunset"
      bg="#fff0d7"
      stats={[
        ['可用化學能', s.energy + ' J'],
        ['上坡做功', actual + ' J'],
        ['其餘轉熱', s.energy - actual + ' J'],
      ]}
      guide="只計入食物送進身體的化學能。光合作用來自日光，呼吸作用釋放能量，模型將其中 25% 用於做功。"
      panel={
        <>
          <Readout>排列供能路徑。小隊總重 100 N，升高 {height} m，配出剛好的食物與做功額度。</Readout>
          <Sequence
            names={['陽光照射', '植物光合作用', '吃下果實', '細胞呼吸']}
            order={s.order}
            selected={s.sel}
            onChange={(order, sel) => set({ order, sel })}
          />
          <Slide
            name="食物化學能"
            max={2800}
            step={100}
            unit=" J"
            value={s.energy}
            onChange={(energy) => set({ energy })}
          />
          <Slide
            name="分配給做功"
            max={800}
            step={100}
            unit=" J"
            value={s.work}
            onChange={(work) => set({ work })}
          />
          <Go
            on={() =>
              s.order.join() !== '0,1,2,3'
                ? fail('先找到光的來源，想想果實裡的養分怎麼來。')
                : check(
                    s.energy * eff === s.work && s.work === target,
                    '上坡了！植物存下的化學能，在呼吸作用後分給做功與散熱。',
                    s.work !== target ? '做功需要重量乘上高度。' : '每四份化學能只有一份能用於做功。',
                  )
            }
          >
            登上起點
          </Go>
        </>
      }
    >
      <Sky base={273} />
      <path d="M0 314H190L518 149H660V350H0Z" fill="#809f79" stroke={teal} strokeWidth="6" />
      {s.work > actual && (
        <circle
          cx={190 + 328 * clamp(s.work / target)}
          cy={306 - 165 * clamp(s.work / target)}
          r="18"
          stroke={ink}
          strokeWidth="4"
          strokeDasharray="4 5"
          fill="white"
        />
      )}
      <Panda
        x={f === 0 ? 121 : f === 1 ? 555 : 190 + 328 * f}
        y={308 - 165 * f}
        angle={f === 0 || f === 1 ? 0 : -26}
      />
      <Tag x={171} y={44} w={274}>
        做功效率 25%
      </Tag>
      <Tag x={495} y={258} w={216}>
        高度 {height} m
      </Tag>
      <rect x="74" y="317" width="512" height="20" rx="7" fill="#e9d9bf" />
      <rect
        x="74"
        y="317"
        width={512 * clamp(actual / Math.max(1, s.energy))}
        height="20"
        rx="7"
        fill={blue}
      />
    </Lab>
  )
}
function Park() {
  const { s, set, variantNo: n, a, check, fail } = useLab({ h: 9, rise: 2, carpet: 0, i: 0, run: false })
  const b = a === 'b',
    speed = [10, 20, 10, 10][n],
    gate = [3, 5, 7, 9][n],
    height = b ? [6, 9, 8, 10][n] : s.h,
    rise = b ? [3, 4, 4, 5][n] : s.rise
  const length = b ? s.carpet : 0,
    potential = height * 100,
    peak = rise * 100,
    goal = potential - peak
  const { track: samples, terrain } = parkPath(height, rise, length, b),
    end = samples.length - 1
  const i = Math.min(s.i, end),
    p = samples[i],
    KE = p.k,
    scale = 188 / Math.max(11, height, rise)
  const y = (v: number) => 304 - v * scale,
    x = (v: number) => 79 + v * 484
  const angle =
    (Math.atan2(y(samples[Math.min(i + 1, end)].h) - y(samples[Math.max(i - 1, 0)].h), 9.68) * 180) / Math.PI
  const reset = { i: 0, run: false }
  useTick(s.run, 63, () => {
    const next = Math.min(end, s.i + Math.max(1, Math.round(Math.sqrt(KE / 5) * 0.32)))
    set({ i: next, run: next < end })
  })
  const path = terrain.map(({ p, h }, i) => (i ? 'L' : 'M') + x(p) + ' ' + y(h)).join(' ')
  function finish() {
    if (b)
      return check(
        Math.abs(goal - length * 50) < 0.01,
        '剛好停進車庫！少掉的力學能轉成了內能。',
        goal > length * 50 ? '還會滑過車庫，延長粗糙地面。' : '停得太早，縮短粗糙地面。',
      )
    if (rise !== gate) return fail('先把跳台高度對準星星門。')
    check(
      Math.abs(KE - 5 * speed ** 2) < 1 && i === end && p.p === 1,
      '速度正好！高度差決定減少的位能，剛好換成所需的動能。',
      height <= rise
        ? '能量不足，爬不上去。'
        : KE > 5 * speed ** 2
          ? '速度太快，把起點調低。'
          : '速度太慢，需要更大的落差。',
    )
  }
  return (
    <Lab
      label="紅熊貓滑過自由曲線坡道，能量計隨位置變化"
      theme="sunset"
      bg="#feeac9"
      h={405}
      stats={[
        ['位能', round(p.h * 100) + ' J'],
        ['動能', round(KE) + ' J'],
        ['內能增加', round(p.l) + ' J'],
        ['速率', round(Math.sqrt(KE / 5), 1) + ' m/s'],
      ]}
      guide="人車總質量 10 kg，重力加速度取 10 m/s²。各位置以能量守恆計算，沿路取樣播放，時間經過縮放。"
      panel={
        <>
          <Readout>
            {b
              ? '從 ' +
                height +
                ' m 滑到 ' +
                rise +
                ' m 的車庫。每公尺煞車地毯會將 50 J 動能轉成內能。剛好用光多餘動能！'
              : '把跳台調到 ' +
                gate +
                ' m，以 ' +
                speed +
                ' m/s 通過星門。位能 ＝ 100 × 高度，動能 ＝ 5 × 速率²。'}
          </Readout>
          {b ? (
            <Slide
              name="煞車地毯長度"
              max={14}
              value={length}
              unit=" m"
              onChange={(carpet) => set({ carpet, ...reset })}
            />
          ) : (
            <>
              <Slide
                name="起點高度"
                min={1}
                max={30}
                value={s.h}
                unit=" m"
                onChange={(h) => set({ h, ...reset })}
              />
              <Slide
                name="跳台高度"
                min={1}
                max={12}
                value={rise}
                unit=" m"
                onChange={(rise) => set({ rise, ...reset })}
              />
            </>
          )}
          <Btn onClick={() => set({ i: 0, run: true })} disabled={s.run}>
            出發
          </Btn>
          <Go disabled={!s.i || s.run} on={finish}>
            {b ? '停進車庫' : '查驗紀錄'}
          </Go>
        </>
      }
    >
      <Sky h={405} base={244} />
      <path d={path + 'H660V338H79Z'} fill="#e4b07e" stroke="#8b6749" strokeWidth="4" />
      <path d={path + 'H660'} fill="none" stroke={ink} strokeWidth="9" />
      {b && (
        <path
          d={'M' + x(1 - (length / 14) * 0.23) + ' ' + y(rise) + 'H563'}
          stroke={tangerine}
          strokeDasharray="6 3"
          strokeWidth="14"
        />
      )}
      <path d={'M563 ' + y(rise) + 'v-95l40 16 -40 16Z'} stroke={ink} fill={sun} strokeWidth="3" />
      <Panda x={Math.max(76, x(p.p))} y={y(p.h) - 4} angle={angle} />
      <Tag x={334} y={50} w={253}>
        總能量 {potential} J
      </Tag>
      <rect x={38} y={355} width={584} height={27} rx="11" fill="#c9764a" />
      <rect x={38} y={355} width={(584 * (KE + p.h * 100)) / potential} height={27} rx="11" fill={blue} />
      <rect x={38} y={355} width={(584 * p.h) / height} height={27} rx="11" fill={teal} />
    </Lab>
  )
}
export default function Ramps() {
  return useGame().a === 'c' ? <Food /> : <Park />
}
