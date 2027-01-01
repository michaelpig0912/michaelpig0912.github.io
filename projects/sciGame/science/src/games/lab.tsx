import { type ReactNode, type MouseEvent, useId } from 'react'
import { Board, Btn, Choices, Hit, Panel, Quest, Scene, Stat, localPoint, useGame, usePlay } from './core'
import { clamp, range, pathFor } from '../lib/math'
import './lab.css'

// A patch is one replay frame. Measurements, timers and losses all live in the
// host's rewindable state, so a teacher can rewind a decision and change it.
export function useLab<S extends object>(init: S | (() => S)) {
  const game = useGame(),
    [s, setState] = usePlay(init)
  const set = (patch: Partial<S>) => setState((p) => ({ ...p, ...patch }))
  const fail = (text: string) => game.say(text, 'miss')
  const good = (text: string) => game.say(text, 'ok')
  const check = (ok: boolean, win: string, miss: string) => (ok ? game.win(win) : fail(miss))
  return { ...game, s, set, fail, good, check, variantNo: (game.seed - 1) % 4 }
}
export const ink = '#203d4b',
  teal = '#087a72',
  blue = '#27649d',
  tangerine = '#bb512b',
  lilac = '#734f9c',
  sun = '#ffbf41',
  ice = '#e6f7fb',
  lime = '#83dfb7'
export const colors = [teal, blue, tangerine, lilac, '#c93c60', '#855c24', '#4c792e']
export const cx = (x: number, y: number, r = 0, k = 1) =>
  'translate(' + x + ' ' + y + ') rotate(' + r + ') scale(' + k + ')'
export const rad = (a: number) => (a * Math.PI) / 180
export const at = (a: number, r: number, x = 0, y = 0) => [x + r * Math.cos(rad(a)), y + r * Math.sin(rad(a))]
export function swap<T>(xs: T[], i: number, j: number) {
  const a = [...xs]
  ;[a[i], a[j]] = [a[j], a[i]]
  return a
}
export function changeAt<T>(a: T[], i: number, v: T) {
  return a.map((p, k) => (i === k ? v : p))
}
export function Lab({
  title,
  label,
  foot,
  theme = 'sea',
  bg = '#e4f3f2',
  h = 350,
  panel,
  children,
  stats = [],
  below,
  onTap,
  onDrag,
  guide,
}: {
  title?: string
  label: string
  foot?: ReactNode
  theme?: string
  bg?: string
  h?: number
  panel: ReactNode
  children: ReactNode
  stats?: [string, ReactNode, string?][]
  below?: ReactNode
  onTap?: (x: number, y: number) => void
  onDrag?: (x: number, y: number) => void
  guide?: ReactNode
}) {
  const { m, paused } = useGame()
  function read(e: MouseEvent<SVGSVGElement>) {
    const p = localPoint(e)
    return [clamp(p.x, 0, 660), clamp(p.y, 0, h)] as const
  }
  return (
    <Quest theme={theme} title={title ?? m.how} foot={foot}>
      <Board className={'lab-stage' + (paused ? ' held' : '')}>
        <Scene
          label={label}
          color={bg}
          h={h}
          className={onDrag ? 'lab-drag' : onTap ? 'lab-tap' : ''}
          onPointerDown={
            onDrag
              ? (e) => {
                  e.currentTarget.setPointerCapture(e.pointerId)
                  onDrag(...read(e))
                }
              : undefined
          }
          onPointerMove={
            onDrag
              ? (e) => {
                  if (e.currentTarget.hasPointerCapture(e.pointerId)) onDrag(...read(e))
                }
              : undefined
          }
          onClick={onTap ? (e) => onTap(...read(e)) : undefined}
        >
          {children}
        </Scene>
        {below}
        {stats.length > 0 && (
          <div className="lab-stats">
            {stats.map(([n, v, c], i) => (
              <Stat key={i} name={n} value={v} accent={c || ink} />
            ))}
          </div>
        )}
        {guide && <div className="lab-guide">{guide}</div>}
      </Board>
      <Panel className="lab-panel">{panel}</Panel>
    </Quest>
  )
}
export function T({
  x,
  y,
  children,
  c = ink,
  z = 22,
  b = 750,
  side = 'middle',
  l,
}: {
  x: number
  y: number
  children: ReactNode
  c?: string
  z?: number
  b?: number
  side?: 'start' | 'middle' | 'end'
  l?: number
}) {
  return (
    <text
      x={x}
      y={y}
      fill={c}
      textAnchor={side}
      fontSize={z}
      fontWeight={b}
      dominantBaseline="central"
      textLength={l}
      lengthAdjust="spacingAndGlyphs"
    >
      {children}
    </text>
  )
}
export function Tag({
  x,
  y,
  w = 120,
  h = 40,
  c = 'white',
  text = ink,
  z = 21,
  children,
  stroke = 'none',
}: {
  x: number
  y: number
  w?: number
  h?: number
  c?: string
  text?: string
  z?: number
  children: ReactNode
  stroke?: string
}) {
  return (
    <g>
      <rect
        x={x - w / 2}
        y={y - h / 2}
        width={w}
        height={h}
        rx={Math.min(13, h / 2)}
        fill={c}
        stroke={stroke}
        strokeWidth="2"
      />
      <T x={x} y={y} z={z} c={text}>
        {children}
      </T>
    </g>
  )
}
export function Tile({
  x,
  y,
  w = 100,
  h = 43,
  active,
  label,
  on,
  c = teal,
  children,
  z = 21,
  disabled = false,
}: {
  x: number
  y: number
  w?: number
  h?: number
  active?: boolean
  label: string
  on: () => void
  c?: string
  children?: ReactNode
  z?: number
  disabled?: boolean
}) {
  return (
    <Hit x={x} y={y} active={active} label={label} on={on} disabled={disabled}>
      <rect x={-w / 2} y={-h / 2 + 4} width={w} height={h} rx="12" fill={disabled ? '#b8c5ce' : c} />
      <Tag
        x={0}
        y={0}
        w={w}
        h={h}
        stroke={disabled ? '#b8c5ce' : c}
        c={disabled ? '#e0e6e5' : active ? c : 'white'}
        text={active && !disabled ? 'white' : ink}
        z={z}
      >
        {children ?? label}
      </Tag>
    </Hit>
  )
}
export function Line({
  x,
  y,
  u,
  v,
  c = ink,
  d = 3,
  dash,
  arrow = false,
}: {
  x: number
  y: number
  u: number
  v: number
  c?: string
  d?: number
  dash?: string
  arrow?: boolean
}) {
  const len = Math.hypot(u - x, v - y),
    m = Math.min(14, len / 2)
  return (
    <g transform={cx(x, y, (Math.atan2(v - y, u - x) * 180) / Math.PI)}>
      <path
        d={'M0 0H' + Math.max(0, len - (arrow ? m * 0.6 : 0))}
        stroke={c}
        strokeWidth={d}
        fill="none"
        strokeLinecap="round"
        strokeDasharray={dash}
      />
      {arrow && <path fill={c} d={'M' + len + ' 0l-' + m + ' -' + m * 0.57 + 'v' + m * 1.14 + 'z'} />}
    </g>
  )
}
export function Bars({
  x = 35,
  y = 270,
  w = 590,
  h = 175,
  values,
  labels,
  max,
  paints = colors,
  suffix = '',
  marks = true,
}: {
  x?: number
  y?: number
  w?: number
  h?: number
  values: number[]
  labels: string[]
  max: number
  paints?: string[]
  suffix?: string
  marks?: boolean
}) {
  const step = w / values.length,
    wide = Math.min(92, step * 0.64)
  return (
    <g>
      {range(5).map((i) => (
        <Line
          key={i}
          x={x}
          y={y - (h * i) / 4}
          u={x + w}
          v={y - (h * i) / 4}
          c="#486b7a35"
          d={2}
          dash={i ? '7 6' : ''}
        />
      ))}
      {values.map((v, i) => {
        const H = clamp(v / max) * h,
          x0 = x + step * (i + 0.5)
        return (
          <g key={i}>
            <rect
              x={x0 - wide / 2}
              y={y - H}
              width={wide}
              height={H}
              fill={paints[i % paints.length]}
              rx={Math.min(8, H / 2)}
            />
            {marks && (
              <T x={x0} y={y - H - 17} z={20}>
                {Math.round(v * 100) / 100}
                {suffix}
              </T>
            )}
            <T x={x0} y={y + 24} z={20}>
              {labels[i]}
            </T>
          </g>
        )
      })}
    </g>
  )
}
export function Plot({
  x = 45,
  y = 50,
  w = 570,
  h = 204,
  hi = 100,
  lo = 0,
  lines,
  paints = colors,
  labels = [],
  end = true,
  dots = false,
  bg = '#ffffffba',
}: {
  x?: number
  y?: number
  w?: number
  h?: number
  hi?: number
  lo?: number
  lines: number[][]
  paints?: string[]
  labels?: string[]
  end?: boolean
  dots?: boolean
  bg?: string
}) {
  return (
    <g>
      <rect x={x - 8} y={y - 8} width={w + 16} height={h + 16} rx="12" fill={bg} />
      {range(5).map((i) => (
        <g key={i}>
          <Line x={x} y={y + (h * i) / 4} u={x + w} v={y + (h * i) / 4} c="#40627630" d={2} />
          <Line x={x + (w * i) / 4} y={y} u={x + (w * i) / 4} v={y + h} c="#40627620" d={2} />
        </g>
      ))}
      {lines.map((vs, i) => {
        const c = paints[i % paints.length]
        return (
          <g key={i}>
            <path
              d={pathFor(
                vs.map((v) => v - lo),
                x,
                y,
                w,
                h,
                hi - lo,
              )}
              stroke={c}
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
            {vs.map((v, k) =>
              dots || (end && k === vs.length - 1) ? (
                <circle
                  key={k}
                  cx={x + (k * w) / Math.max(1, vs.length - 1)}
                  cy={y + h * (1 - clamp((v - lo) / (hi - lo)))}
                  r={dots ? 5 : 7}
                  stroke="white"
                  strokeWidth="2"
                  fill={c}
                />
              ) : null,
            )}
          </g>
        )
      })}
      {labels.map((l, i) => (
        <T key={i} x={x + (w * i) / Math.max(1, labels.length - 1)} y={y + h + 25} z={18}>
          {l}
        </T>
      ))}
    </g>
  )
}
export function Sky({
  night = false,
  h = 350,
  base = 280,
  snow = false,
}: {
  night?: boolean
  h?: number
  base?: number
  snow?: boolean
}) {
  const id = useId()
  return (
    <g aria-hidden="true">
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={night ? '#161f48' : '#81d6ed'} />
          <stop offset="1" stopColor={night ? '#605a9b' : '#fff0bc'} />
        </linearGradient>
      </defs>
      <rect width={660} height={h} fill={'url(#' + id + ')'} />
      {night ? (
        range(68).map((i) => (
          <circle
            key={i}
            cx={(i * 97 + i * i * 101) % 659}
            cy={(i * 311 + 67) % Math.max(1, base)}
            r={0.9 + (i % 3) * 0.5}
            fill="#fff6d6"
          />
        ))
      ) : (
        <>
          <circle cx={564} cy={68} r={48} fill="#fff5ca55" />
          <circle cx={564} cy={68} r={34} fill="#fff5c0" />
          {[0, 1, 2].map((i) => (
            <g key={i} fill="#ffffff90" transform={cx(65 + i * 212, 47 + (i % 2) * 54, 0, 1 - 0.17 * i)}>
              <rect x={-66} y={-9} width={144} height={24} rx={12} />
              <circle cx={-17} cy={-12} r={26} />
              <circle cx={22} cy={-5} r={20} />
            </g>
          ))}
        </>
      )}
      <path
        d={'M0 ' + (base - 59) + 'l93 -49 79 63 48 -21 126 30 90 -72 42 27 95 -62 87 72V' + h + 'H0Z'}
        fill={night ? '#323760' : snow ? '#eaf9ff' : '#6bbebc'}
      />
      <path
        d={'M0 ' + (base - 27) + 'q90 -32 195 0t210 0 255 -6V' + h + 'H0Z'}
        fill={night ? '#222a50' : snow ? '#beddea' : '#52a883'}
      />
      <rect
        y={base}
        width="660"
        height={Math.max(0, h - base)}
        fill={night ? '#171e40' : snow ? '#f4fbff' : '#b7dd94'}
      />
    </g>
  )
}
export function Ocean({ y = 235, h = 350 }: { y?: number; h?: number }) {
  return (
    <g>
      <rect y={y} width="660" height={Math.max(0, h - y)} fill="#479dbc" />
      <rect y={y} width="660" height="7" fill="#90e8e6" />
      {range(18).map((i) => (
        <path
          key={i}
          d={
            'M' +
            ((i * 193) % 661) +
            ' ' +
            (y + 14 + ((i * 61) % Math.max(1, h - y - 15))) +
            'l10 -3 11 3 12 -3'
          }
          stroke="#ccf9fa8a"
          fill="none"
          strokeWidth="3"
        />
      ))}
    </g>
  )
}
export function Ball({
  x,
  y,
  r = 25,
  c = blue,
  name = '',
  z = 20,
  ring = false,
}: {
  x: number
  y: number
  r?: number
  c?: string
  name?: string
  z?: number
  ring?: boolean
}) {
  return (
    <g transform={cx(x, y)}>
      <circle r={r} fill={c} stroke={ring ? '#ffaf30' : '#17344155'} strokeWidth={ring ? 5 : 2} />
      <path
        d={
          'M-' +
          r * 0.92 +
          ' 0Q0 ' +
          r * 1.13 +
          ' ' +
          r * 0.92 +
          ' 0A' +
          r +
          ' ' +
          r +
          ' 0 0 1 -' +
          r * 0.92 +
          ' 0'
        }
        fill="#06194325"
      />
      <ellipse
        cx={-0.34 * r}
        cy={-0.56 * r}
        rx={0.3 * r}
        ry={0.14 * r}
        fill="#ffffff60"
        transform="rotate(-18)"
      />
      {name && (
        <T x={0} y={0} z={z} c="white">
          {name}
        </T>
      )}
    </g>
  )
}
export function Readout({ children }: { children: ReactNode }) {
  return <div className="readout">{children}</div>
}
export function Pick({
  name,
  items,
  value,
  onChange,
  disabled,
}: {
  name: string
  items: ReactNode[]
  value: number | number[]
  onChange: (n: number) => void
  disabled?: number[]
}) {
  return (
    <div className="lab-pick">
      <b>{name}</b>
      <Choices name={name} items={items} value={value} onChange={onChange} disabled={disabled} />
    </div>
  )
}
export function Go({
  children,
  on,
  disabled = false,
}: {
  children: ReactNode
  on: () => void
  disabled?: boolean
}) {
  return (
    <Btn kind="main" onClick={on} disabled={disabled}>
      {children}
    </Btn>
  )
}
export function Sequence({
  names,
  order,
  selected,
  onChange,
  label = '調整順序',
}: {
  names: string[]
  order: number[]
  selected: number
  onChange: (next: number[], sel: number) => void
  label?: string
}) {
  return (
    <div className="lab-sequence" role="group" aria-label={label}>
      {order.map((i, j) => (
        <Btn
          key={i}
          active={selected === j}
          onClick={() => (selected < 0 ? onChange(order, j) : onChange(swap(order, j, selected), -1))}
        >
          <b>{j + 1}</b> {names[i]}
        </Btn>
      ))}
      <small>點兩張交換位置</small>
    </div>
  )
}
