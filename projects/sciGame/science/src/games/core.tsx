import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
  type CSSProperties,
  type ButtonHTMLAttributes,
  type PointerEvent,
  type KeyboardEvent,
  type SetStateAction,
  type Dispatch,
} from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, Lightbulb, Play, Undo2 } from 'lucide-react'
import { clamp, round, range } from '../lib/math'
import type { Game, Mission } from '../lib/catalog'
import { chime } from '../lib/sound'
export type Play = {
  g: Game
  m: Mission
  a: string
  seed: number
  mode: 'quest' | 'free'
  paused: boolean
  step: number
  state: unknown
  setState: Dispatch<SetStateAction<unknown>>
  win: (msg: string, extra?: string[]) => void
  discover: (flag: 'feeding') => void
  say: (text: string, tone?: 'tip' | 'miss' | 'ok') => void
  done: boolean
  retry: () => void
  variant: () => void
}
export const World = createContext<Play | null>(null)
export function useGame() {
  const g = useContext(World)
  if (!g) throw Error('請從遊戲目錄進入。')
  return g
}
export function usePlay<T>(init: T | (() => T)): [T, Dispatch<SetStateAction<T>>] {
  const { state, setState, paused } = useGame()
  const [base] = useState<T>(init)
  const set = useCallback(
    (next: SetStateAction<T>) => {
      if (paused) return
      setState((p: unknown) =>
        typeof next === 'function' ? (next as (prev: T) => T)((p ?? base) as T) : next,
      )
    },
    [paused, base, setState],
  )
  return [(state ?? base) as T, set]
}
export function useTick(active: boolean, ms: number, f: () => void) {
  const { paused, step } = useGame(),
    ref = useRef(f),
    prev = useRef(step)
  ref.current = f
  useEffect(() => {
    if (step !== prev.current) {
      prev.current = step
      if (active && !paused) ref.current()
    }
  }, [step, active, paused])
  useEffect(() => {
    if (paused || !active) return
    const id = setInterval(() => {
      if (!document.hidden) ref.current()
    }, ms)
    return () => clearInterval(id)
  }, [active, ms, paused])
}
type Common = { children?: ReactNode; className?: string }
export function Quest({
  title,
  children,
  foot,
  wide = false,
  theme = 'field',
}: Common & { title: string; foot?: ReactNode; wide?: boolean; theme?: string }) {
  return (
    <div className={'quest ' + (wide ? 'wide ' : '') + 'theme-' + theme}>
      <div className="mission-line">
        <span className="quest-bullet">
          <Lightbulb size={18} />
        </span>
        <span>{title}</span>
      </div>
      {children}
      {foot && <div className="footnote">{foot}</div>}
    </div>
  )
}
export function Board({ children, className = '', style }: { style?: CSSProperties } & Common) {
  return (
    <div className={'stage ' + className} style={style}>
      {children}
    </div>
  )
}
export function Panel({ children, className = '' }: Common) {
  return <div className={'deck ' + className}>{children}</div>
}
export function Row({ children, className = '' }: Common) {
  return <div className={'ctrl-row ' + className}>{children}</div>
}
export function Stat({ name, value, accent }: { name: string; value: ReactNode; accent?: string }) {
  return (
    <span className="stat">
      <small>{name}</small>
      <strong style={{ color: accent }}>{value}</strong>
    </span>
  )
}
export function Meter({
  name,
  value,
  max = 100,
  color = 'var(--green)',
  unit = '',
  target,
}: {
  name: string
  value: number
  max?: number
  color?: string
  unit?: string
  target?: [number, number]
}) {
  const pct = (n: number) => clamp(n / max) * 100 + '%'
  return (
    <div className="meter">
      <span>{name}</span>
      <div>
        {target && <i style={{ left: pct(target[0]), width: pct(target[1] - target[0]) }} />}
        <b style={{ width: pct(value), background: color }} />
      </div>
      <strong>
        {round(value, 1)}
        {unit}
      </strong>
    </div>
  )
}
export function Btn({
  children,
  kind = '',
  className = '',
  active,
  onClick,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  kind?: 'main' | 'amber' | 'soft' | 'plain' | 'red' | ''
  active?: boolean
}) {
  return (
    <button
      type="button"
      className={'game-btn ' + kind + ' ' + className}
      aria-pressed={active}
      onClick={(e) => {
        if (!e.currentTarget.disabled) {
          chime()
          onClick?.(e)
        }
      }}
      {...rest}
    >
      {children}
    </button>
  )
}
export function Confirm({
  onClick,
  children = '確認',
  disabled = false,
}: {
  onClick: () => void
  children?: ReactNode
  disabled?: boolean
}) {
  return (
    <Btn kind="main" disabled={disabled} onClick={onClick}>
      <Check size={19} />
      {children}
    </Btn>
  )
}
export function Choices({
  items,
  value,
  onChange,
  disabled = [],
  name = '選擇操作',
}: {
  items: ReactNode[]
  value?: number | number[]
  onChange: (n: number) => void
  disabled?: number[]
  name?: string
}) {
  return (
    <div className="ctrl-row choices" role="group" aria-label={name}>
      {items.map((it, i) => (
        <Btn
          key={i}
          disabled={disabled.includes(i)}
          active={Array.isArray(value) ? value.includes(i) : value === i}
          onClick={() => onChange(i)}
        >
          {it}
        </Btn>
      ))}
    </div>
  )
}
export function Slide({
  name,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  unit = '',
  display,
  disabled = false,
}: {
  name: string
  value: number
  onChange: (v: number) => void
  min?: number
  max?: number
  step?: number
  unit?: string
  display?: ReactNode
  disabled?: boolean
}) {
  const fine = (max - min) / step > 80
  const bump = (sign: number) => onChange(round(clamp(value + sign * step, min, max), 7))
  const slider = (
    <label className="slide">
      <span>
        {name}
        <b>{display ?? round(value, Math.max(2, Math.ceil(-Math.log10(step)))) + unit}</b>
      </span>
      <input
        type="range"
        aria-label={name}
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.currentTarget.valueAsNumber)}
      />
    </label>
  )
  if (!fine) return slider
  return (
    <div className="precision">
      {slider}
      <div className="fine-controls">
        <Btn aria-label={name + ' 減一格'} disabled={disabled || value <= min} onClick={() => bump(-1)}>
          −
        </Btn>
        <Btn aria-label={name + ' 加一格'} disabled={disabled || value >= max} onClick={() => bump(1)}>
          ＋
        </Btn>
      </div>
    </div>
  )
}
export function StepButtons({
  play,
  next,
  back,
  disabled = false,
}: {
  play?: () => void
  next: () => void
  back?: () => void
  disabled?: boolean
}) {
  return (
    <Row>
      {back && (
        <Btn onClick={back}>
          <Undo2 size={17} />
          上一步
        </Btn>
      )}
      {play && (
        <Btn onClick={play}>
          <Play size={17} />
          播放
        </Btn>
      )}
      <Btn disabled={disabled} kind="main" onClick={next}>
        下一步
        <ArrowRight size={18} />
      </Btn>
    </Row>
  )
}
export function Arrows({ move }: { move: (x: number, y: number) => void }) {
  return (
    <div className="arrows">
      {[ArrowLeft, ArrowUp, ArrowDown, ArrowRight].map((Icon, i) => (
        <Btn
          key={i}
          aria-label={['往左', '往上', '往下', '往右'][i]}
          onClick={() => move([-1, 0, 0, 1][i], [0, -1, 1, 0][i])}
        >
          <Icon size={19} />
        </Btn>
      ))}
    </div>
  )
}
export function localPoint(e: PointerEvent<SVGSVGElement> | React.MouseEvent<SVGSVGElement>) {
  const p = e.currentTarget.createSVGPoint()
  p.x = e.clientX
  p.y = e.clientY
  const matrix = e.currentTarget.getScreenCTM()
  return matrix ? p.matrixTransform(matrix.inverse()) : p
}
export function useKeys(move: (x: number, y: number) => void) {
  return (e: KeyboardEvent<SVGSVGElement | HTMLDivElement>) => {
    const delta: Record<string, number[]> = {
      ArrowLeft: [-1, 0],
      ArrowRight: [1, 0],
      ArrowUp: [0, -1],
      ArrowDown: [0, 1],
    }
    if (delta[e.key]) {
      e.preventDefault()
      move(delta[e.key][0], delta[e.key][1])
    }
  }
}
export function Scene({
  children,
  label,
  w = 660,
  h = 330,
  className = '',
  color,
  ...props
}: Common & { label: string; w?: number; h?: number; color?: string } & Omit<
    React.SVGProps<SVGSVGElement>,
    'ref'
  >) {
  return (
    <svg
      className={'scene ' + className}
      viewBox={'0 0 ' + w + ' ' + h}
      style={{ background: color }}
      role="img"
      aria-label={label}
      {...props}
    >
      {children}
    </svg>
  )
}
export function Trail({
  lines,
  max = 100,
  min = 0,
  h = 165,
  xLabel = '',
  xMax,
  cursor,
  highlight,
  unit = '',
  onPick,
  from = 0,
  until,
}: {
  onPick?: (frame: number) => void
  from?: number
  until?: number
  lines: Array<{ values: number[]; label: string; color?: string; ghost?: boolean }>
  max?: number
  min?: number
  h?: number
  xLabel?: string
  xMax?: number
  cursor?: number
  highlight?: [number, number]
  unit?: string
}) {
  const colors = ['#087d61', '#ce5938', '#4763b6', '#c5911d', '#8156aa'],
    span = Math.max(1, xMax ?? Math.max(...lines.map((l) => l.values.length)) - 1)
  const x = (v: number) => 45 + (580 * v) / span,
    y = (v: number) => h - 31 - (h - 48) * clamp((v - min) / (max - min))
  const clip = useId().replace(/:/g, ''),
    last = until ?? span
  const read = (values: number[]) => (cursor === undefined || !onPick ? values.at(-1) : values[cursor])
  const label = lines
    .map((l) => l.label + ' ' + (read(l.values) !== undefined ? round(read(l.values)!, 1) : '尚無資料'))
    .join('，')
  function pick(e: PointerEvent<SVGSVGElement>) {
    if (!onPick) return
    const n = clamp(Math.round(((localPoint(e).x - 45) / 580) * span), from, last)
    if (cursor !== n) onPick(n)
  }
  return (
    <div className="chart">
      <svg
        className={'scene' + (onPick ? ' scrub-chart' : '')}
        viewBox={'0 0 660 ' + h}
        aria-label={onPick ? '直接選擇' + xLabel : label}
        role={onPick ? 'slider' : 'img'}
        tabIndex={onPick ? 0 : undefined}
        aria-valuemin={onPick ? from : undefined}
        aria-valuemax={onPick ? last : undefined}
        aria-valuenow={onPick ? cursor : undefined}
        aria-valuetext={onPick ? '第 ' + cursor + ' 格，' + label : undefined}
        onPointerDown={(e) => {
          if (onPick && e.isPrimary) {
            e.currentTarget.setPointerCapture(e.pointerId)
            pick(e)
          }
        }}
        onPointerMove={(e) => {
          if (onPick && e.currentTarget.hasPointerCapture(e.pointerId)) pick(e)
        }}
        onKeyDown={(e) => {
          if (!onPick) return
          const keys: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowUp: 1, ArrowDown: -1 }
          if (e.key in keys || e.key === 'Home' || e.key === 'End') {
            e.preventDefault()
            onPick(
              e.key === 'Home'
                ? from
                : e.key === 'End'
                  ? last
                  : clamp((cursor ?? from) + keys[e.key], from, last),
            )
          }
        }}
      >
        <defs>
          <clipPath id={clip}>
            <rect x="40" y="8" width="594" height={h - 29} />
          </clipPath>
        </defs>
        {highlight && (
          <rect
            x={45}
            width={580}
            y={y(highlight[1])}
            height={y(highlight[0]) - y(highlight[1])}
            fill="#daeed3"
          />
        )}
        {range(3).map((i) => {
          const v = min + (i * (max - min)) / 2
          return (
            <g key={i}>
              <path d={'M45 ' + y(v) + 'h580'} stroke="#bcd0bf" strokeDasharray="4 4" />
              <text x="36" y={y(v) + 5} textAnchor="end" fontSize="15">
                {round(v, 1)}
              </text>
            </g>
          )
        })}
        <g clipPath={'url(#' + clip + ')'}>
          {lines.map(({ values, color, ghost }, i) => (
            <g
              key={i}
              opacity={ghost ? 0.5 : 1}
              fill="none"
              stroke={color || colors[i % 5]}
              strokeWidth={ghost ? 2.5 : 3.5}
              strokeDasharray={ghost ? '7 6' : ['', '10 3', '3 4', '', '9 5'][i % 5]}
              strokeLinejoin="round"
              strokeLinecap="round"
            >
              <polyline points={values.map((v, j) => x(j) + ',' + y(v)).join(' ')} />
              {values.length > 0 && (
                <circle
                  cx={x(values.length - 1)}
                  cy={y(values.at(-1)!)}
                  r="4.2"
                  fill="white"
                  strokeDasharray="none"
                />
              )}
            </g>
          ))}
          {cursor !== undefined && (
            <>
              {onPick && (
                <rect
                  x={x(cursor) - 13}
                  y="9"
                  height={h - 40}
                  width="26"
                  rx="9"
                  fill="#f1b73f"
                  opacity=".28"
                />
              )}
              <path
                d={'M' + x(cursor) + ' 10V' + (h - 28)}
                stroke="#283e3b"
                strokeDasharray="3 3"
                strokeWidth="2"
              />
              {onPick &&
                lines.map((l, i) =>
                  l.values[cursor] === undefined ? null : (
                    <circle
                      key={i}
                      cx={x(cursor)}
                      cy={y(l.values[cursor])}
                      r="7"
                      stroke="#fff"
                      strokeWidth="2.4"
                      fill={l.color || colors[i % 5]}
                    />
                  ),
                )}
            </>
          )}
        </g>
        <text x="45" y={h - 7} fontSize="15">
          {unit || 0}
        </text>
        <text x="330" y={h - 7} fontSize="15" textAnchor="middle">
          {xLabel}
        </text>
        <text x="625" y={h - 7} fontSize="15" textAnchor="end">
          {span}
        </text>
      </svg>
      <div className="legend">
        {lines
          .filter((l) => !l.ghost)
          .map((l, i) => (
            <span key={i} style={{ color: l.color || colors[i % 5] }}>
              {['●', '◆', '▲', '■', '✦'][i % 5]} {l.label}{' '}
              {read(l.values) !== undefined ? round(read(l.values)!, 1) : '—'}
            </span>
          ))}
      </div>
    </div>
  )
}

// Keyboard-operable regions inside an SVG. Reused by maps, specimens and path games.
export function Hit({
  x = 0,
  y = 0,
  label,
  on,
  children,
  active,
  disabled = false,
  className = '',
}: Common & { x?: number; y?: number; label: string; on: () => void; active?: boolean; disabled?: boolean }) {
  const act = () => {
    if (!disabled) {
      chime()
      on()
    }
  }
  return (
    <g
      role="button"
      aria-label={label}
      aria-pressed={active}
      aria-disabled={disabled}
      tabIndex={disabled ? -1 : 0}
      className={'hit ' + className}
      transform={'translate(' + x + ' ' + y + ')'}
      onClick={act}
      onKeyDown={(e) => {
        if (!disabled && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault()
          e.stopPropagation()
          act()
        }
      }}
    >
      {children}
    </g>
  )
}
export function Chip({
  x = 0,
  y = 0,
  w = 132,
  h = 48,
  size = 20,
  label,
  action,
  active = false,
  disabled = false,
  bg = '#fffcf3',
  ink = '#194936',
  color = '#2c6d52',
  aria,
}: {
  x?: number
  y?: number
  w?: number
  h?: number
  size?: number
  label: string
  action?: () => void
  active?: boolean
  disabled?: boolean
  bg?: string
  ink?: string
  color?: string
  aria?: string
}) {
  const content = (
    <>
      <rect
        x={-w / 2}
        y={-h / 2}
        width={w}
        height={h}
        rx={Math.min(h / 2, 13)}
        stroke={color}
        strokeWidth={active ? 3.8 : 2}
        fill={active ? color : bg}
      />
      <text
        x="0"
        y={size * 0.36}
        fill={active ? 'white' : ink}
        textAnchor="middle"
        fontWeight="700"
        fontSize={size}
      >
        {label}
      </text>
    </>
  )
  return action ? (
    <Hit x={x} y={y} label={aria || label} active={active} disabled={disabled} on={action}>
      {content}
    </Hit>
  ) : (
    <g transform={'translate(' + x + ' ' + y + ')'}>{content}</g>
  )
}
export function Arrow({
  x,
  y,
  toX,
  toY,
  width = 4,
  color = '#467961',
  dash = false,
}: {
  x: number
  y: number
  toX: number
  toY: number
  width?: number
  color?: string
  dash?: boolean
}) {
  const angle = Math.atan2(toY - y, toX - x),
    len = Math.hypot(toX - x, toY - y),
    s = Math.min(1, len / 30)
  return (
    <g
      transform={'translate(' + x + ' ' + y + ') rotate(' + (angle * 180) / Math.PI + ')'}
      stroke={color}
      strokeLinecap="round"
      fill={color}
    >
      <path
        d={'M0 0H' + (len - 10 * s)}
        fill="none"
        strokeWidth={width}
        strokeDasharray={dash ? '6 8' : ''}
      />
      <path d={'M' + len + ' 0l' + -13 * s + ' ' + -7 * s + 'v' + 14 * s + 'Z'} />
    </g>
  )
}
export function Notebook({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mini-note">
      <strong>{title}</strong>
      <div>{children}</div>
    </div>
  )
}
export function Inventory({
  items,
  value,
  onChange,
  disabled = [],
  cols = 2,
}: {
  items: ReactNode[]
  value?: number | number[]
  onChange: (i: number) => void
  disabled?: number[]
  cols?: number
}) {
  return (
    <div className="inventory" style={{ gridTemplateColumns: 'repeat(' + cols + ', minmax(0,1fr))' }}>
      {items.map((it, i) => (
        <Btn
          key={i}
          active={Array.isArray(value) ? value.includes(i) : value === i}
          disabled={disabled.includes(i)}
          onClick={() => onChange(i)}
        >
          {it}
        </Btn>
      ))}
    </div>
  )
}
export function Pulse({
  x,
  y,
  r = 15,
  color = '#ce5733',
}: {
  x: number
  y: number
  r?: number
  color?: string
}) {
  return (
    <g transform={'translate(' + x + ' ' + y + ')'}>
      <circle r={r} stroke="white" strokeWidth="2" fill={color} />
      <circle className="ping" r={r} stroke={color} strokeWidth="3" fill="none" />
    </g>
  )
}
