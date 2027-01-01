import {
  Lab,
  useLab,
  ink,
  teal,
  blue,
  tangerine,
  lime,
  T,
  Tag,
  Line,
  Plot,
  Ball,
  Readout,
  Pick,
  Go,
} from './lab'
import { Slide, Btn, useTick, Hit, useGame } from './core'
import { range, clamp, round } from '../lib/math'
function Heat() {
  const { s, set, variantNo: n, check, fail } = useLab({ pos: 0, flip: 0, tokens: 0, measured: false })
  const offset = 2 + (n % 3),
    base = 20 + 2 * n,
    delta = [6, -4, -8, 5][n],
    curve = range(13).map((i) => base + delta * clamp((i - offset) / 4))
  const measured = base + delta + (s.flip ? 1 : -1) * s.tokens
  return (
    <Lab
      label="溫度隨時間變化的紀錄與可以交換熱量的隔離盒"
      theme="sunset"
      h={372}
      bg="#fdf1dc"
      stats={[
        ['起始', base + ' °C'],
        ['目前選點', curve[s.pos] + ' °C'],
        ['交換後', measured + ' °C'],
      ]}
      guide="盒子每交換一格熱量，溫度改變 1 °C。先確認曲線兩端的平臺，溫度變化也可能有其他原因。"
      panel={
        <>
          <Readout>找出開始改變前的最後一格。再把盒子調回起始溫度。</Readout>
          <Slide name="時間游標" max={12} value={s.pos} onChange={(pos) => set({ pos })} />
          <Pick
            name="讓熱往哪裡走"
            items={['從盒內移出', '由外面補入']}
            value={s.flip}
            onChange={(flip) => set({ flip })}
          />
          <Slide
            name="交換熱量"
            max={10}
            unit=" 格"
            value={s.tokens}
            onChange={(tokens) => set({ tokens })}
          />
          <Go
            on={() => {
              if (s.pos !== offset) return fail('把游標停在平臺和斜線接起來的第一個轉折。')
              check(
                measured === base,
                delta > 0
                  ? '盒內原先升溫，把放出的熱移走就回到起點。'
                  : '盒內原先降溫，補回熱量就能回到起點。',
                measured > base ? '盒子還太暖。' : '盒子還太冷。',
              )
            }}
          >
            交回紀錄
          </Go>
        </>
      }
    >
      <T x={107} y={33}>
        溫度 °C
      </T>
      <Plot
        x={58}
        y={77}
        w={358}
        h={216}
        lo={10}
        hi={40}
        lines={[curve]}
        paints={[delta > 0 ? tangerine : blue]}
        dots
        labels={['0', '3', '6', '9', '12']}
      />
      <Line x={58 + (358 * s.pos) / 12} y={65} u={58 + (358 * s.pos) / 12} v={302} c={ink} dash="7 5" />
      <T x={258} y={348} z={18}>
        時間格 →
      </T>
      <rect
        x="479"
        y="110"
        width="158"
        height="184"
        rx="30"
        fill={measured > base ? '#f69c74' : measured < base ? '#88cced' : lime}
        stroke={ink}
        strokeWidth="4"
      />
      <rect x="467" y="81" width="181" height="43" rx="10" fill={ink} />
      <T x={558} y={102} c="white">
        隔離盒
      </T>
      <Tag x={558} y={174}>
        {measured} °C
      </Tag>
      {range(s.tokens).map((i) => (
        <Ball
          x={505 + (i % 5) * 26}
          y={224 + 31 * Math.floor(i / 5)}
          key={i}
          r={11}
          c={s.flip ? blue : tangerine}
          name={s.flip ? '+' : '−'}
          z={15}
        />
      ))}
    </Lab>
  )
}
function Gas() {
  const {
    s,
    set,
    a,
    variantNo: n,
    check,
    fail,
  } = useLab({ p: 0, on: 0, seen: 0, trap: false, guess: 0, run: false, caught: 0 })
  const m = 148 + 7 * n,
    loss = 4 + 2 * n,
    b = a === 'b',
    end = s.p === 12,
    gas = round((loss * s.p) / 12, 1),
    back = b ? (s.on === 2 ? gas : 0) : s.caught
  const reading = round(m - gas + back, 1)
  useTick(s.run, 100, () =>
    set({ p: s.p + 1, run: s.p < 11, seen: s.p === 11 ? s.seen | (1 << s.on) : s.seen }),
  )
  function catchIt() {
    if (end) set({ caught: loss, trap: true })
  }
  return (
    <Lab
      label="一個放在電子秤上的透明瓶，氣泡逸出後由秤外或秤上的收集袋接住"
      bg="#dceded"
      h={372}
      theme="sky"
      stats={[
        ['反應前', m + ' g'],
        ['秤上讀值', reading + ' g'],
        [
          b ? '已記錄' : '收集袋',
          b
            ? (s.seen & 1 ? '開口 ' : '') + (s.seen & 2 ? '架上 ' : '') + (s.seen & 4 ? '秤上' : '') || '—'
            : s.trap
              ? '已放回'
              : '在外部',
        ],
      ]}
      guide="只改變模型邊界。秤已扣掉容器空重，虛線圈起來的部分才會算進秤上的讀數。"
      panel={
        <>
          {b ? (
            <>
              <Readout>
                {['開口', '架上', '秤上']
                  .map((v, i) => v + ' ' + (s.seen & (1 << i) ? (i === 2 ? m : m - loss) + ' g' : '—'))
                  .join(' ／ ')}
              </Readout>
              <Pick
                name="收集袋的位置"
                value={s.on}
                items={['開口', '架上 · 秤外', '與瓶子一起上秤']}
                disabled={s.run ? [0, 1, 2] : []}
                onChange={(on) => set({ on, p: 0 })}
              />
            </>
          ) : (
            <Readout>運轉模型，先填上秤少掉的克數，再把秤外的氣泡袋放回秤上。</Readout>
          )}
          <Btn disabled={s.run} onClick={() => set({ run: true, p: 0, trap: false, caught: 0 })}>
            播放反應
          </Btn>
          {!b && (
            <>
              <Slide
                name="逸出質量"
                max={16}
                value={s.guess}
                disabled={s.trap}
                onChange={(guess) => set({ guess })}
                unit=" g"
              />
              <Btn disabled={!end} onClick={() => (s.trap ? set({ caught: 0, trap: false }) : catchIt())}>
                {s.trap ? '移開收集袋' : '放回收集袋'}
              </Btn>
            </>
          )}
          <Go
            on={() => {
              if (b && s.seen !== 7) return fail('開口、架上、袋子與瓶子上秤，三種都要留一份紀錄。')
              if (!end || reading !== m) return fail('把氣體也算進去，再檢查秤的讀數。')
              check(
                b || s.guess === loss,
                '秤回到起始讀值。氣體也有質量，轉移到秤外才讓讀值下降。',
                '先移開收集袋，對比秤上前後的讀值。',
              )
            }}
          >
            結算總質量
          </Go>
        </>
      }
    >
      <rect x="0" y="271" width="660" height="101" fill="#93baba" />
      <rect x="56" y="254" width="398" height="99" rx="21" fill="#32677b" stroke={ink} strokeWidth="4" />
      <rect x="105" y="278" width="300" height="55" rx="10" fill="#e2fee1" />
      <T x={255} y={306} z={29} c={teal}>
        {reading.toFixed(1)} g
      </T>
      <rect x="40" y="245" width="431" height="26" rx="9" fill="#7a899e" stroke={ink} strokeWidth="4" />
      <rect
        x="63"
        y="25"
        width="392"
        height="213"
        rx="27"
        fill="#fff4"
        stroke={teal}
        strokeDasharray="12 7"
        strokeWidth="3"
      />
      <path
        d="M151 84V130L104 191Q81 231 123 231H223Q263 231 243 193L199 130V84"
        fill="#ffffffbf"
        stroke={ink}
        strokeWidth="4"
      />
      <path d="M129 169H220L240 199Q251 225 219 225H124Q94 225 108 199Z" fill="#49aaa7" />
      {range(s.run ? 8 : 0).map((j) => (
        <circle
          key={j}
          cx={153 + ((j * 23) % 43)}
          cy={209 - ((j * 21 + s.p * 17) % 133)}
          r={4 + (j % 3)}
          stroke={blue}
          fill="white"
        />
      ))}
      <Tag x={174} y={203} w={99} z={18}>
        反應瓶
      </Tag>
      {b &&
        s.on === 0 &&
        s.p > 0 &&
        range(9).map((i) => (
          <circle
            key={i}
            cx={164 + ((i * 43 + s.p * 8) % 248)}
            cy={27 + ((i * 13) % 42)}
            r={5 + (i % 4)}
            fill="#86cce1"
            stroke={blue}
          />
        ))}
      {s.p > 0 && (!b || s.on !== 0) && (
        <g>
          <path
            d={'M174 82V55H' + (back ? 358 : 557) + 'V103'}
            stroke={blue}
            fill="none"
            strokeDasharray="6 4"
            strokeWidth="4"
          />
          <Hit x={back ? 358 : 557} y={147} label="氣體袋" on={() => !b && catchIt()}>
            <ellipse
              cy="2"
              rx={32 + gas * 3}
              ry={35 + gas * 3}
              stroke={blue}
              strokeWidth="4"
              fill="#b7effb"
            />
            <path d="M-10 -24Q0 -33 12 -23" stroke="white" strokeWidth="6" fill="none" />
            <T x={0} y={5}>
              氣體
            </T>
          </Hit>
        </g>
      )}
      <Tag x={556} y={245} w={134} z={18}>
        秤盤外
      </Tag>
    </Lab>
  )
}
export default function Scale() {
  return useGame().a === 'c' ? <Heat /> : <Gas />
}
