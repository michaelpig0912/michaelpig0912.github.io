import {
  Lab,
  useLab,
  ink,
  teal,
  blue,
  tangerine,
  sun,
  cx,
  T,
  Tag,
  Line,
  Plot,
  Readout,
  Pick,
  Go,
} from './lab'
import { Row, Slide, Btn, useTick, useGame } from './core'
import { range, round, pathFor } from '../lib/math'
import { tone, silenceTone } from '../lib/sound'
import { useEffect } from 'react'
const sound: OscillatorType[] = ['sine', 'triangle', 'square'],
  label = ['圓滑', '三角', '方形']
function wave(hz: number, level: number, style: number) {
  return range(441).map((i) => {
    const t = Math.sin(((i / 440) * Math.PI * 2 * hz) / 110)
    return 4 + level * [t, (Math.asin(t) * 2) / Math.PI, Math.sign(t)][style]
  })
}
function Music() {
  const { s, set, variantNo: n, check, paused } = useLab({ note: 0, volume: 1, kind: 0 })
  const target = [
      [3, 3, 1],
      [2, 2, 2],
      [5, 2, 0],
      [1, 3, 2],
    ][n],
    hz = (note: number) => 110 + 55 * note
  useEffect(() => {
    if (paused) silenceTone()
    return silenceTone
  }, [paused])
  return (
    <Lab
      label="上下兩條波形是原唱和你調出的音色，關掉聲音也能比對"
      theme="night"
      bg="#172842"
      stats={[
        ['基頻', hz(s.note) + ' Hz'],
        ['相對振幅', s.volume],
        ['音色', label[s.kind]],
      ]}
      guide="每張圖時間相同。波數對上音高，上下的高度對上振幅。音色看線條的形狀。"
      panel={
        <>
          <Row>
            <Btn onClick={() => tone(hz(target[0]), target[1] * 0.022, sound[target[2]], 1)}>聽原唱</Btn>
            <Btn onClick={() => tone(hz(s.note), s.volume * 0.022, sound[s.kind], 1)}>聽混音</Btn>
          </Row>
          <Slide
            name="基頻"
            value={s.note}
            max={6}
            display={hz(s.note) + ' Hz'}
            onChange={(note) => set({ note })}
          />
          <Slide name="振幅" min={1} max={4} value={s.volume} onChange={(volume) => set({ volume })} />
          <Pick name="音色" items={label} value={s.kind} onChange={(kind) => set({ kind })} />
          <Go
            on={() =>
              check(
                [s.note, s.volume, s.kind].join() === target.join(),
                '合奏成功！三個旋鈕控制了不同特徵。',
                s.note !== target[0]
                  ? '先看波形重複的次數，調整音高。'
                  : s.kind !== target[2]
                    ? '重複次數對了，波峰的形狀還不同。'
                    : '高度還不一致，再調振幅。',
              )
            }
          >
            加入合奏
          </Go>
        </>
      }
    >
      {[[...target], [s.note, s.volume, s.kind]].map(([note, vol, timbre], i) => (
        <g key={i}>
          <T x={70} y={24 + 171 * i} z={20} c={i ? '#ffd279' : '#98edd8'}>
            {i ? '混音' : '原唱'}
          </T>
          <Plot
            x={35}
            w={590}
            y={51 + i * 171}
            h={103}
            lines={[wave(hz(note), vol, timbre)]}
            hi={8}
            end={false}
            bg="#edf9ff"
            paints={[i ? tangerine : teal]}
          />
        </g>
      ))}
    </Lab>
  )
}
function Spring() {
  const { s, set, variantNo: n, check, fail } = useLab({ type: 0, len: 80, motion: 0, t: 0, done: 0 })
  const goal = [120, 160, 100, 140][n] + s.done * 20,
    travel = (s.t * s.len) / 12,
    offset = 108
  useTick(s.motion === 1 && s.t < 12, 150, () => set({ t: s.t + 1, motion: s.t === 11 ? 0 : 1 }))
  return (
    <Lab
      label="紅色標記只隨介質振動，波向右移動"
      theme="sky"
      bg="#e1f4f9"
      stats={[
        ['進度', s.done + 1 + '/2'],
        ['指定振動', s.done ? '左右' : '上下'],
        ['兩旗距離', goal / 20 + ' m'],
      ]}
      panel={
        <>
          <Readout>兩旗要落在相鄰波峰或密部。追蹤紅球，再確認兩旗位置。</Readout>
          <Pick
            name="選擇波形"
            items={['橫波', '縱波']}
            value={s.type}
            onChange={(type) => set({ type, t: 0, motion: 0 })}
          />
          <Slide
            name="波長"
            min={60}
            max={200}
            step={20}
            value={s.len}
            display={s.len / 20 + ' m'}
            onChange={(len) => set({ len, t: 0, motion: 0 })}
          />
          <Row>
            <Btn onClick={() => set({ motion: 1 - s.motion, t: s.t === 12 ? 0 : s.t })}>
              {s.motion ? '停住' : '播放波動'}
            </Btn>
            <Btn onClick={() => set({ motion: 0, t: (s.t % 12) + 1 })}>走一步</Btn>
          </Row>
          <Go
            on={() => {
              if (s.type !== s.done || s.len !== goal || !s.t)
                return fail(
                  !s.t
                    ? '播放或走一步，看紅球怎麼動。'
                    : s.type !== s.done
                      ? '紅球的振動方向還沒對上。'
                      : '兩旗要剛好相隔一個週期的長度。',
                )
              if (s.t !== 12 && s.type === 0) return fail('旗桿還沒穿過波峰。再走幾步或播放至峰頂。')
              if (s.t !== 12 && s.type === 1)
                return fail('粒子最密的地方還沒回到旗桿下。再走幾步或播放到底。')
              if (!s.done) set({ t: 0, done: 1, motion: 0 })
              else check(true, '波都向右，粒子可以上下振動，也可以左右振動。', '')
            }}
          >
            鎖定旗距
          </Go>
        </>
      }
    >
      <Line x={66} y={53} u={584} v={53} c={blue} arrow d={5} />
      <Tag x={330} y={53} w={155} text={blue}>
        向右傳波
      </Tag>
      {[offset, offset + goal].map((v) => (
        <g key={v}>
          <Line x={v} y={107} u={v} v={295} c={tangerine} dash="5 7" />
          <path d={'M' + v + ' 112v-36l46 17Z'} fill="#f18254" />
        </g>
      ))}
      <Line x={33} y={205} u={625} v={205} c="#97c0ca" />
      {range(49).map((i) => {
        const x = 36 + i * 12,
          angle = ((x - offset - travel) * Math.PI * 2) / s.len,
          r = s.type ? -s.len * 0.115 * Math.sin(angle) : 0,
          y = 205 - (s.type ? 0 : 65 * Math.cos(angle))
        return (
          <g key={i}>
            <circle cx={x} cy={205} r="3" fill="#87a6bb" />
            <circle
              cx={x + r}
              cy={y}
              r={i === 25 ? 11 : s.type ? 4.7 : 6}
              stroke={i === 25 ? 'white' : 'none'}
              strokeWidth="3"
              fill={i === 25 ? '#d83e51' : teal}
            />
          </g>
        )
      })}
      <T x={330} y={319} z={19}>
        紅色是第 26 顆粒子　小灰點是平衡位置
      </T>
    </Lab>
  )
}
function Drum() {
  const { s, set, variantNo: n, check } = useLab({ hz: 1, count: 0, t: 0, playing: false, ran: false })
  const v = [12, 24, 18, 36][n],
    goal = [3, 4, 6, 9][n],
    len = v / s.hz
  useTick(s.playing, 48, () => {
    const k = s.t + 1
    set({ t: k, playing: k < 48, ran: k >= 48, count: Math.floor((k * s.hz) / 48) })
  })
  return (
    <Lab
      label="一秒內通過鼓面前方的波峰與計數器"
      bg="#e2f2ef"
      theme="sky"
      stats={[
        ['波速', v + ' m/s'],
        ['波長', round(len, 2) + ' m'],
        ['週期', round(1 / s.hz, 3) + ' s'],
      ]}
      panel={
        <>
          <Readout>鼓手的拍子相隔 {v / goal} m。調整頻率，讓波峰間距剛好跟上。</Readout>
          <Slide
            name="頻率"
            min={1}
            max={10}
            value={s.hz}
            disabled={s.playing}
            onChange={(hz) => set({ hz, t: 0, count: 0, ran: false })}
            unit=" Hz"
          />
          <Btn disabled={s.playing} onClick={() => set({ playing: true, t: 0, count: 0, ran: false })}>
            打出一秒
          </Btn>
          <Go
            disabled={!s.ran}
            on={() =>
              check(
                s.count === goal,
                '合拍了！波速固定，提高頻率會讓波峰靠得更近。',
                s.count < goal ? '波峰間隔太長，還跟不上。' : '鼓點太密，放慢一點。',
              )
            }
          >
            登上舞台
          </Go>
        </>
      }
    >
      <Tag x={335} y={53} w={292} c={ink} text="white">
        通過鼓面 {s.count} 次
      </Tag>
      <path
        d={pathFor(
          range(401).map((j) => 50 + 35 * Math.cos(2 * Math.PI * ((j - 400) / 400 - s.t / 48) * s.hz)),
          40,
          89,
          472,
          174,
        )}
        stroke={teal}
        fill="none"
        strokeWidth="5"
      />
      <Line x={512} y={79} u={512} v={285} c={tangerine} dash="7 7" />
      <g transform={cx(584, 177)}>
        <rect x="-53" y="-49" width="106" height="96" fill="#e1774c" stroke={ink} strokeWidth="4" />
        <ellipse cy="46" rx="53" ry="14" fill={sun} stroke={ink} strokeWidth="4" />
        <path d="M-50 -45L-25 43L0 -44L25 43L50 -45" fill="none" stroke="#ffe7bd" strokeWidth="6" />
        <ellipse cy="-48" rx="53" ry="15" fill="#ffeda6" stroke={ink} strokeWidth="4" />
      </g>
      <Line x={40} y={280} u={512} v={280} c={blue} arrow />
      <T x={273} y={310}>
        一秒向右傳 {v} m
      </T>
    </Lab>
  )
}
export default function Waves() {
  const a = useGame().a
  return a === 'a' ? <Music /> : a === 'b' ? <Spring /> : <Drum />
}
