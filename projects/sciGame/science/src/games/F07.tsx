import {
  Lab,
  useLab,
  ink,
  teal,
  blue,
  tangerine,
  sun,
  at,
  changeAt,
  T,
  Tag,
  Line,
  Plot,
  Sky,
  Ocean,
  Ball,
  Readout,
  Pick,
  Go,
} from './lab'
import { Slide, Hit, useGame } from './core'
import { range, round } from '../lib/math'
const hm = (t: number) => String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0')
function Camera() {
  const {
    a,
    s,
    set,
    variantNo: n,
    check,
    fail,
    good,
    win,
  } = useLab({ day: 0, min: 0, sec: 0, micro: false, taken: [-1, -1] })
  const A = a === 'a',
    ebb = 360 + n * 40 + s.day * 50,
    period = 745
  const tide = (t: number) => 112 - 92 * Math.cos(((t - ebb) * Math.PI * 2) / period)
  const h = tide(s.min),
    water = (sec: number) => h - 20 * Math.cos(((sec - n) * Math.PI) / 5)
  const surf = s.micro ? water(s.sec) : h,
    top = 31
  const values = s.micro ? range(81).map((i) => water(i / 4)) : range(145).map((i) => tide(10 * i))
  const samples = range(4).map((i) => water(i + s.sec))
  const possible = range(18).some((t) => range(4).every((i) => water(t + i) < top))
  function shoot() {
    if (A) {
      if (h > 22.001)
        return fail(h >= top ? '礁頂還在水下，找藍線最低的地方。' : '礁頂露出來了！再靠近最低點一些。')
      const other = s.taken[1 - s.day]
      if (other >= 0 && Math.abs(s.min - other) > period / 2)
        return fail('那是另一次乾潮，請對照前一張照片選同一潮次。')
      const taken = changeAt(s.taken, s.day, s.min)
      set({ taken })
      if (taken.every((i) => i >= 0))
        win(
          '兩天都有照片了，兩次按快門的鐘面時間相差 ' +
            Math.abs(taken[1] - taken[0]) +
            ' 分鐘。模型的同一次乾潮每天約晚 50 分鐘。',
        )
      else {
        set({ day: 1 - s.day })
        good('留好第一張底片，去找另一天的低點。')
      }
    } else if (!s.micro) fail('先換成秒級鏡頭，確認浪花會不會蓋過礁岩。')
    else
      check(
        samples.every((v) => v < top),
        '四張都拍清楚了！一次浪花起落只需幾秒，潮位的變化要看數小時。',
        !possible ? '這時段沒有連拍機會，回到全天鏡頭選更低的潮位。' : '後面的浪花擋住了，平移起拍的秒數。',
      )
  }
  return (
    <Lab
      label="礁頂的水平線、水位及不同時間範圍的水位曲線"
      theme="sky"
      h={412}
      stats={[
        ['曝光時間', hm(s.min) + (s.micro ? ' +' + s.sec + ' 秒' : '')],
        ['水位', round(surf, 1) + ' cm'],
        ['礁頂', '31 cm'],
      ]}
      guide="練習海岸採約 12 小時 25 分的半日潮模型，沒有實際地點。橘色虛線代表礁頂。請勿用本圖安排海邊活動。"
      panel={
        <>
          {A ? (
            <>
              <Readout>拍下兩天相同潮次的礁頂。目標是水位降到 22 cm 以下或剛好 22 cm。</Readout>
              <Pick
                name="拍攝日"
                items={s.taken.map((t, i) => '第 ' + (i + 1) + ' 天' + (t >= 0 ? ' · ' + hm(t) : ''))}
                value={s.day}
                onChange={(day) => set({ day })}
              />
            </>
          ) : (
            <>
              <Readout>先找到低潮時段，再放大 20 秒。相隔一秒的四個快門都要拍到礁頂。</Readout>
              <Pick
                name="時間鏡頭"
                items={['全天', '20 秒']}
                value={s.micro ? 1 : 0}
                onChange={(v) => set({ micro: v === 1 })}
              />
            </>
          )}
          <Slide
            name="拍攝時間"
            max={1430}
            step={10}
            value={s.min}
            unit=" 分"
            onChange={(min) => set({ min })}
          />
          {s.micro && <Slide name="起拍秒數" max={17} value={s.sec} onChange={(sec) => set({ sec })} />}
          <Go on={shoot}>{A ? '按快門' : '連拍四張'}</Go>
        </>
      }
    >
      <Sky base={148} h={412} />
      <path d="M174 189L221 154L296 118H377L428 168L498 189Z" fill="#8b6652" stroke={ink} strokeWidth="4" />
      <Ocean y={134 - surf * 0.49} h={185} />
      <Line x={190} u={495} y={118.8} v={118.8} c="#ffbc31" d={4} dash="6 4" />
      <Tag x={135} y={44} w={206}>
        {surf >= top ? '礁頂被淹沒' : '露出礁頂'}
      </Tag>
      <rect width="660" y="185" height="230" fill="#e1eced" />
      <Plot
        x={45}
        y={209}
        w={570}
        h={144}
        hi={235}
        lines={[values]}
        paints={[blue]}
        labels={s.micro ? ['0 秒', '5', '10', '15', '20 秒'] : ['0 時', '6', '12', '18', '24 時']}
        end={false}
      />
      <Line
        x={45}
        u={615}
        y={353 - (top / 235) * 144}
        v={353 - (top / 235) * 144}
        c={tangerine}
        d={3}
        dash="6 6"
      />
      {(s.micro ? samples : [surf]).map((v, i) => {
        const x = 45 + 570 * (s.micro ? (s.sec + i) / 20 : s.min / 1440)
        return (
          <g key={i}>
            <Line x={x} u={x} y={204} v={353} c={ink} d={2} />
            <circle
              cx={x}
              cy={353 - (144 * v) / 235}
              r="7"
              fill={v < top ? teal : tangerine}
              stroke="white"
              strokeWidth="2"
            />
          </g>
        )
      })}
    </Lab>
  )
}
function Diary() {
  const { s, set, variantNo: n, good, win, fail } = useLab({ day: 0, align: 1, k: 0 })
  const peak = 2 + n,
    dates = range(15).map((i) => round(137 + 74 * Math.cos(((i - peak) * 2 * Math.PI) / 14.77)))
  const angle = s.align * 90,
    [x, y] = at(-angle, 96, 498, 215),
    idx = s.k ? dates.indexOf(Math.min(...dates)) : peak
  function file() {
    if (s.day !== idx) return fail(s.k ? '現在要找滿潮與乾潮的高度差最小的那天。' : '選最高的潮差紀錄。')
    if (s.align % 2 !== s.k) return fail('大潮時日月地幾乎排成直線，小潮時從地球看日月大約成直角。')
    if (s.k) return win('兩張卡片收齊！朔望附近潮差通常較大，上弦、下弦附近較小。實際海岸常會延後。')
    good('最大潮差記下了。現在換最小的一天。')
    set({ k: 1 })
  }
  return (
    <Lab
      label="左方為最近十五天的潮差，右方可移動月球繞地球，太陽在右"
      theme="night"
      h={392}
      bg="#1c2e54"
      stats={[
        ['今天潮差', dates[s.day] + ' cm'],
        ['日月夾角', Math.min(angle, 360 - angle) + '°'],
      ]}
      guide="潮差是滿潮和乾潮的水位差。紀錄採理想週期，月相只需選相同潮差類型的代表位置。"
      panel={
        <>
          <Readout>找出十五天裡潮差{s.k ? '最小' : '最大'}的一天，配上相應的月相。</Readout>
          <Slide
            name="日記日期"
            min={1}
            max={15}
            value={s.day + 1}
            unit=" 日"
            onChange={(i) => set({ day: i - 1 })}
          />
          <Pick
            name="月球方位"
            items={['朔', '上弦', '望', '下弦']}
            value={s.align}
            onChange={(align) => set({ align })}
          />
          <Go on={file}>歸檔</Go>
        </>
      }
    >
      <Tag x={187} y={44} w={238}>
        十五天的潮差
      </Tag>
      {dates.map((v, i) => (
        <Hit x={37 + i * 21} y={315} key={i} label={'第 ' + (i + 1) + ' 日'} on={() => set({ day: i })}>
          <rect width="17" x="-9" height={v} y={-v} rx="5" fill={s.day === i ? sun : '#78c3de'} />
          {(i % 7 === 0 || i === s.day) && (
            <T x={0} y={i === s.day ? -v - 21 : 28} c="white" z={18}>
              {i + 1}
            </T>
          )}
        </Hit>
      ))}
      <circle cx={695} cy={215} r={64} fill={sun} />
      <T x={573} y={57} c={sun}>
        太陽在右
      </T>
      <Line x={639} y={215} u={498} v={215} c={sun} d={4} arrow />
      <circle cx={498} cy={215} r={96} fill="none" stroke="#aec0e2" strokeWidth="3" strokeDasharray="7 6" />
      <Line x={498} y={215} u={x} v={y} c="white" d={3} />
      <Ball x={498} y={215} c={blue} name="地" r={33} />
      <Ball x={x} y={y} c="#b8a990" r={22} />
    </Lab>
  )
}
export default function Coast() {
  return useGame().a === 'c' ? <Diary /> : <Camera />
}
