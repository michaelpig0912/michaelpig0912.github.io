import {
  Lab,
  useLab,
  ink,
  teal,
  blue,
  tangerine,
  sun,
  lime,
  cx,
  changeAt,
  T,
  Tag,
  Line,
  Sky,
  Ocean,
  Ball,
  Readout,
  Pick,
  Go,
} from './lab'
import { Slide, Btn, useTick, useGame } from './core'
import { range, clamp, round } from '../lib/math'
import { tone, silenceTone } from '../lib/sound'
import { useEffect } from 'react'
function Quiet() {
  const { s, set, check, variantNo: n } = useLab({ quiet: false, wall: 0, horn: 0 })
  const machines = [82, 84, 86, 80],
    start = machines[n],
    source = start - (s.quiet ? 12 : 0)
  const walls = ['不設牆', '工廠旁', '訊號前', '接收點']
  const noise = source - [0, 18, 0, 20][s.wall],
    signal = 88 - s.horn * 5 - [0, 0, 24, 12][s.wall]
  const coins = Number(s.quiet) * 3 + [0, 5, 4, 6][s.wall],
    limit = start - [28, 12, 18, 20][n],
    budget = [8, 3, 5, 6][n],
    cap = [80, 88, 83, 88][n]
  return (
    <Lab
      label="工廠噪音、信標回波與城鎮的隔音配置"
      bg="#f3efd5"
      theme="sunset"
      h={350}
      stats={[
        ['噪音', noise + ' dB', noise <= limit ? teal : tangerine],
        ['訊號', signal + ' dB', signal >= noise + 15 ? teal : tangerine],
        ['費用', coins + '/' + budget],
      ]}
      guide="音量為遊戲的相對情境，指標是抵達同一收訊點的兩個聲源。兩者的分貝值不能直接相加。"
      panel={
        <>
          <Readout>
            噪音降到 {limit} dB 以下，回波至少比噪音高 15 dB。工程費用最多 {budget} 枚，信標發射上限 {cap}{' '}
            dB。
          </Readout>
          <Btn active={s.quiet} onClick={() => set({ quiet: !s.quiet })}>
            換低噪機具 · 3 枚
          </Btn>
          <Pick
            name="隔音牆位置"
            items={walls.map((x, i) => x + (i ? ' · ' + [0, 5, 4, 6][i] + ' 枚' : ''))}
            value={s.wall}
            onChange={(wall) => set({ wall })}
          />
          <Slide name="信標音量衰減" max={6} unit=" 格" value={s.horn} onChange={(horn) => set({ horn })} />
          <Go
            on={() =>
              check(
                88 - 5 * s.horn <= cap && coins <= budget && noise <= limit && signal - noise >= 15,
                '小鎮安靜了，接收器還能找到回音！',
                88 - 5 * s.horn > cap
                  ? '先把信標發射強度降到上限。'
                  : coins > budget
                    ? '預算超支了。'
                    : noise > limit
                      ? '噪音還很強，試著同時改變聲源和傳聲路徑。'
                      : '隔音也把要聽的聲音擋掉了。',
              )
            }
          >
            收聽回音
          </Go>
        </>
      }
    >
      <Sky base={274} />
      <path d="M22 266V187L66 154V188L118 154V186H148V266Z" fill="#955344" stroke={ink} strokeWidth="4" />
      <path d="M118 185V119H142V185" fill="#b87360" stroke={ink} strokeWidth="4" />
      {[46, 82, 118].map((v) => (
        <rect key={v} x={v - 12} y="206" width="23" height="29" fill={sun} />
      ))}
      <path d="M288 266V218L336 184L383 218V266Z" fill="#fff1db" stroke={ink} strokeWidth="4" />
      <path d="M336 186V135" stroke={ink} strokeWidth="4" />
      <Ball x={336} y={134} r={12} c={teal} />
      <path d="M532 273L573 92L614 273H532L594 184H551L614 273" fill="none" stroke={ink} strokeWidth="6" />
      <Ball x={573} y={94} r={17} c={blue} />
      <Line x={143} y={129} u={321} v={134} c={tangerine} d={s.quiet ? 4 : 9} arrow dash="10 8" />
      <Line x={555} y={94} u={351} v={134} c={blue} d={6} arrow dash="10 8" />
      {s.wall !== 0 && (
        <g>
          {(s.wall === 3 ? [280, 391] : s.wall === 1 ? [188] : [495]).map((x) => (
            <rect
              key={x}
              x={x}
              y={76}
              width="15"
              height="195"
              rx="4"
              fill="#57728c"
              stroke={ink}
              strokeWidth="3"
            />
          ))}
        </g>
      )}
      <Tag x={94} y={51} w={158} text={tangerine}>
        工廠 {source} dB
      </Tag>
      <Tag x={549} y={51} w={164} text={blue}>
        信標 {88 - s.horn * 5} dB
      </Tag>
      <Tag x={332} y={311} w={256} c={ink} text="white">
        收訊差 {signal - noise} dB
      </Tag>
    </Lab>
  )
}
function Echo() {
  const {
    s,
    set,
    a,
    paused,
    variantNo: n,
    check,
    fail,
  } = useLab({ out: [0, 0], mode: 0, run: -1, seen: [false, false] })
  const both = a === 'b',
    i = s.mode,
    seconds = i ? [0.4, 0.6, 0.2, 0.8][n] : [0.6, 1, 0.8, 0.4][n],
    v = i ? 1500 : 340,
    d = (v * seconds) / 2,
    cap = i ? 750 : 255
  useEffect(() => {
    if (paused) silenceTone()
    return silenceTone
  }, [paused])
  useTick(s.run >= 0 && s.run < 20, seconds * 100, () => {
    if (s.run === 19) tone(820, 0.052, 'sine', 0.13)
    set({ run: s.run + 1, seen: s.run === 19 ? changeAt(s.seen, i, true) : s.seen })
  })
  const t = Math.max(0, s.run) / 20,
    x = (m: number) => 71 + (m / cap) * 520
  function fire() {
    tone(820, 0.08, 'sine', 0.13)
    set({ run: 0 })
  }
  const complete = both ? s.seen.every(Boolean) : s.seen[0]
  return (
    <Lab
      label="往返的聲脈衝與接收時間軸"
      theme="sky"
      h={390}
      bg="#ecf6ff"
      onTap={(x0, y) => {
        if (y > 260) return
        set({ out: changeAt(s.out, i, round(clamp((x0 - 71) / 520) * cap)) })
      }}
      stats={[
        ['聲速', v + ' m/s'],
        ['來回時間', s.seen[i] ? seconds.toFixed(2) + ' s' : '—'],
        ['路標', s.out[i] + ' m'],
      ]}
      guide="點畫面或用滑桿插旗。動畫與聲音同步慢放 2 倍，計算請看時間軸。距離容許 ±2 m。"
      panel={
        <>
          {both && (
            <Pick
              name="兩地各留一個路標"
              items={['空氣', '水中']}
              disabled={s.run >= 0 && s.run < 20 ? [0, 1] : []}
              value={i}
              onChange={(mode) => set({ mode, run: -1 })}
            />
          )}
          <Btn onClick={fire} disabled={s.run >= 0 && s.run < 20}>
            發送聲脈衝
          </Btn>
          <Slide
            name="路標位置"
            max={cap}
            unit=" m"
            value={s.out[i]}
            onChange={(v) => set({ out: changeAt(s.out, i, v) })}
          />
          <Readout>
            {both
              ? '空氣 ' + s.out[0] + ' m ／ 水中 ' + s.out[1] + ' m'
              : '聽到兩聲了嗎？聲音要跑到谷壁再回來才會亮起第二個點。'}
          </Readout>
          <Go
            on={() => {
              if (!complete) return fail('每個區域都需要等回聲返回。')
              const err = Math.abs(s.out[0] - [102, 170, 136, 68][n])
              check(
                err <= 2 && (!both || Math.abs(s.out[1] - [300, 450, 150, 600][n]) <= 2),
                '找到了！往返時間乘聲速，再平分給去程和回程。',
                err > 2 ? '空氣中的旗子還沒到位，來回是單程的兩倍。' : '水中的聲速較高，別沿用空氣的聲速。',
              )
            }}
          >
            確認座標
          </Go>
        </>
      }
    >
      <Sky h={263} base={213} />
      {!!i && <Ocean y={27} h={263} />}
      <path d="M0 221L31 165H76L90 221M660 224V26L619 73L602 132L552 193L530 224" fill="#52707a" />
      {range(6).map((j) => (
        <g key={j}>
          <Line x={x((j * cap) / 5)} y={205} u={x((j * cap) / 5)} v={223} c={ink} />
          <T x={x((j * cap) / 5)} y={239} z={18}>
            {Math.round((j * cap) / 5)}
          </T>
        </g>
      ))}
      <path d="M71 201V104" stroke={ink} strokeWidth="9" />
      <Ball x={71} y={100} r={19} c={tangerine} />
      <g transform={cx(x(s.out[i]), 0)}>
        <path d="M0 208V61L57 82L0 104" fill="#ff7048" stroke={ink} strokeWidth="4" />
      </g>
      {s.run >= 10 && (
        <g transform={cx(x(d), 0)}>
          <path d="M3 204V101L32 78L56 204Z" fill="#315a70" opacity=".85" />
          <path d="M2 107V191" stroke="white" strokeWidth="4" />
        </g>
      )}
      {s.run >= 0 && (
        <g>
          {range(3).map((j) => (
            <path
              key={j}
              d={'M-7 -33Q22 0 -7 33'}
              stroke="#fff"
              fill="none"
              strokeWidth="5"
              transform={cx(
                x(d * (1 - Math.abs(2 * t - 1))) + (t < 0.5 ? -1 : 1) * j * 12,
                143,
                t < 0.5 ? 0 : 180,
              )}
            />
          ))}
        </g>
      )}
      <rect x="0" y="260" width="660" height="130" fill="#183c50" />
      <Line x={50} y={321} u={610} v={321} c="#7aa4ac" />
      {range(7).map((j) => (
        <T key={j} x={50 + j * 92} y={361} c="white" z={18}>
          {(j * 0.2).toFixed(1)}s
        </T>
      ))}
      {(s.seen[i] ? [0, seconds] : [0]).map((v) => (
        <path
          key={v}
          transform={cx(50 + v * 460, 321)}
          d="M-11 0L-5 -12L0 20L6 -41L13 0"
          fill="none"
          stroke={lime}
          strokeWidth="5"
        />
      ))}
      <T x={548} y={283} z={18} c="white">
        回波紀錄
      </T>
    </Lab>
  )
}
export default function Receiver() {
  return useGame().a === 'c' ? <Quiet /> : <Echo />
}
