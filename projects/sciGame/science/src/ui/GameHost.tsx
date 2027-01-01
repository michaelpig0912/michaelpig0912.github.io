import { useLayoutEffect } from 'react'
import { informParent, frame } from '../lib/paths'
import Related from './Related'
import {
  Component,
  lazy,
  Suspense,
  useState,
  useEffect,
  useCallback,
  useRef,
  type ReactNode,
  type ComponentType,
  type SetStateAction,
} from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronDown,
  ChevronRight,
  CircleCheck,
  Compass,
  Download,
  Heart,
  Pause,
  Play,
  Presentation,
  QrCode,
  RotateCcw,
  Shuffle,
  StepBack,
  StepForward,
  Trophy,
  Check,
  Lightbulb,
  RefreshCw,
  Flag,
} from 'lucide-react'
import { unitFor, semester, directCode, type Game, type Mission } from '../lib/catalog'
import { go, start } from '../lib/nav'
import { World, type Play as PlayType } from '../games/core'
import { profile, recordTask, star, usePlayer, getPlayer } from '../lib/storage'
import { medals, discovered } from '../content/field'
import { useOffline, pack, bytesText } from '../lib/offline'
import { chime } from '../lib/sound'
import { Dialog, Empty, ImageArt, Loading } from './common'
import Share from './Share'
import { classroom } from '../lib/environment'
const modules = import.meta.glob<{ default: ComponentType }>('../games/[ABCDEFX][0-9][0-9].tsx')
const games = Object.fromEntries(
  Object.entries(modules).map(([path, load]) => [path.split('/').at(-1)!.slice(0, 3), lazy(load)]),
)
class GameError extends Component<{ children: ReactNode }, { failed: boolean }> {
  override state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  override render() {
    return this.state.failed ? (
      <Empty title="這趟探險沒載入">
        <p>請檢查網路或重新下載這款遊戲。</p>
        <div className="line">
          <button className="btn outline" onClick={() => go('/offline')}>
            檢查下載
          </button>
          <button className="btn primary" onClick={() => location.reload()}>
            重新載入
          </button>
        </div>
      </Empty>
    ) : (
      this.props.children
    )
  }
}
type Context = { m: Mission; g: Game; seed: number }
type HostProps = {
  soundButton: ReactNode
  blocked: boolean
  project: boolean
  setProject: (b: boolean) => void
  initialMode: 'quest' | 'free'
  back: () => void
}
export function GameHost({
  m,
  g,
  initialMode,
  seed,
  blocked,
  project,
  setProject,
  back,
  soundButton,
}: Context & HostProps) {
  const net = useOffline(),
    state = usePlayer(),
    { tasks, favorites } = profile(state)
  const [mode, choose] = useState<'quest' | 'free'>(initialMode),
    [run, restart] = useState(0),
    [modal, show] = useState<'' | 'share' | 'mission' | 'scene'>('')
  const u = unitFor(g),
    have = net.have.includes(g.id),
    fav = favorites.includes(g.id),
    [loaded, allow] = useState(net.online || have)
  useEffect(() => {
    if (net.online || have) allow(true)
  }, [net.online, have])
  useLayoutEffect(() => {
    document.body.dataset.scene = g.id
    informParent((/^[AB]/.test(g.id) ? 'science/' : '') + m.id + (mode === 'free' ? '/free' : ''))
  }, [m.id, g.id, mode])
  function reset() {
    restart((t) => t + 1)
  }
  const variant = () => start(m.id, seed >= 99999 ? 1 : seed + 1)
  const names = (
    {
      B14: ['水蚤警報', '晴朗平衡', '梅雨將近'],
      A15: ['溫室一', '溫室二'],
      A02: ['左上角', '右上角', '左下角', '右下角'],
      A11: ['右心房', '肺靜脈'],
    } as Record<string, string[]>
  )[g.id]
  const scene =
    (g.id === 'B14' && ['b', 'c'].includes(m.id.at(-1)!)) ||
    (g.id === 'A15' && m.id === 'A15a') ||
    m.id === 'A02b' ||
    m.id === 'A11a'
      ? names
      : null
  return (
    <div className={'wrap play-page ' + (project ? 'project' : '')}>
      <div className="run-head">
        <button className="text-link" onClick={back}>
          <ArrowLeft size={18} />
          遊戲大廳
        </button>
        <span className="crumb">
          {semester(u.id)}
          <ChevronRight size={16} />
          {u.short}
        </span>
        <div className="line">
          {(project || frame) && soundButton}
          <button className="btn outline slim" aria-pressed={project} onClick={() => setProject(!project)}>
            <Presentation size={18} />
            {project ? '退出投影' : '投影模式'}
          </button>
          <button className="btn primary slim" onClick={() => show('share')}>
            <QrCode size={18} />
            分享任務
          </button>
        </div>
      </div>
      <div className="run-title">
        {!project && (
          <div className="run-cover">
            <ImageArt id={g.id} mini eager fallback={!net.online && !have} />
          </div>
        )}
        <div className="title-block">
          <h1>{g.name}</h1>
          <button className="mission-picker" onClick={() => show('mission')}>
            <Flag size={17} />
            任務 {g.missions.indexOf(m) + 1}　{m.name}
            <ChevronDown size={18} />
          </button>
        </div>
        <div className="line">
          <div className="seg">
            <button aria-pressed={mode === 'quest'} onClick={() => choose('quest')}>
              挑戰
            </button>
            <button aria-pressed={mode === 'free'} onClick={() => choose('free')}>
              自由探索
            </button>
          </div>
          {!project && (
            <button
              className="icon-btn"
              aria-pressed={fav}
              aria-label={fav ? '取消收藏' : '收藏'}
              onClick={() => void star(g.id).catch(() => {})}
            >
              <Heart size={20} fill={fav ? 'currentColor' : 'none'} />
            </button>
          )}
        </div>
      </div>
      {!project && (
        <nav className="mission-tabs" aria-label="遊戲任務">
          {g.missions.map((o, i) => (
            <button
              key={o.id}
              aria-current={m === o ? 'page' : undefined}
              onClick={() => {
                if (o !== m) start(o.id, seed)
              }}
            >
              {tasks.includes(o.id) ? <CircleCheck size={17} /> : <b>{i + 1}</b>}
              {o.name}
            </button>
          ))}
        </nav>
      )}
      {!loaded ? (
        <Empty title="這台裝置還沒下載這款遊戲">
          <p>
            {net.ready
              ? '連上網路後，請先在離線遊戲頁下載。還需要約 ' + bytesText(net.bytes[g.id] || 0) + '。'
              : '正在檢查已下載的遊戲。'}
          </p>
          <button className="btn primary" onClick={() => go('/offline')}>
            查看離線遊戲
          </button>
        </Empty>
      ) : (
        <Session
          key={[m.id, mode, run, seed].join('-')}
          g={g}
          m={m}
          seed={seed}
          mode={mode}
          project={project}
          reset={reset}
          variant={variant}
          scenario={scene ? scene[(seed - 1) % scene.length] : ''}
          pick={() => show('scene')}
          blocked={!!modal || blocked || state.locked}
        />
      )}
      <div className="below-game">
        <details className="notes">
          <summary>
            <BookOpen size={19} />
            觀察筆記 <ChevronDown size={17} />
          </summary>
          <div className="flex-list">
            <h3>{m.name}</h3>
            <p>{m.how}</p>
            <div className="line">
              {m.codes.map((code) => (
                <span className="tag" key={code}>
                  {code}
                </span>
              ))}
              <small>{u.name}</small>
            </div>
            <h3>換一局試試</h3>
            <p>{m.check}</p>
            {project && (
              <>
                <h3>課堂停點</h3>
                <p>{g.pause}</p>
              </>
            )}
            <Related unit={u.id} />
          </div>
        </details>
        {project || classroom ? (
          <strong className="room-code">{directCode(m.id, seed)}</strong>
        ) : have ? (
          <button className="text-link" onClick={() => go('/offline')}>
            <Check size={17} />
            可離線遊玩
          </button>
        ) : (
          <button
            className="text-link"
            disabled={!!net.busy || !net.online || !net.ready || net.upgrade}
            onClick={() => void pack([g.id], 'save')}
          >
            <Download size={17} />
            {net.busy === g.id
              ? '下載中 ' + net.progress + '%'
              : '下載本遊戲' + (net.bytes[g.id] ? ' · ' + bytesText(net.bytes[g.id]) : '')}
          </button>
        )}
      </div>
      {net.error && import.meta.env.PROD && (
        <p role="alert" className="warn">
          {net.error}
        </p>
      )}
      {modal === 'share' && <Share g={g} m={m} seed={seed} close={() => show('')} />}
      {modal === 'mission' && (
        <Dialog title={'選擇任務 · ' + g.name} close={() => show('')}>
          <div className="flex-list">
            <p>{g.story}</p>
            {g.missions.map((o, i) => (
              <button
                key={o.id}
                className="btn outline entry-task"
                onClick={() => {
                  show('')
                  start(o.id, seed)
                }}
              >
                {tasks.includes(o.id) ? <CircleCheck size={19} /> : <b>{i + 1}</b>}
                <span>{o.name}</span>
                {m === o ? '目前' : <ArrowRight size={18} />}
              </button>
            ))}
          </div>
        </Dialog>
      )}
      {modal === 'scene' && (
        <Dialog title="選擇開局情境" close={() => show('')}>
          <div className="flex-list">
            {(scene || ['情境 1', '情境 2', '情境 3', '情境 4']).map((t, i) => (
              <button
                className="btn outline"
                key={t}
                aria-pressed={seed === i + 1}
                onClick={() => {
                  show('')
                  start(m.id, i + 1)
                }}
              >
                {t}
              </button>
            ))}
            <small>相同任務碼會使用一樣的起點。不同任務可調整的條件不同。</small>
          </div>
        </Dialog>
      )}
    </div>
  )
}
type Notice = { tone: 'ok' | 'tip' | 'miss'; text: string }
type Frame = { state: unknown; notice: Notice }
const empty: Frame = { state: null, notice: { text: '', tone: 'tip' } }
type SessionProps = Context & {
  blocked: boolean
  project: boolean
  mode: 'quest' | 'free'
  reset: () => void
  variant: () => void
  pick: () => void
  scenario: string
}
function Session({ m, g, seed, mode, project, reset, variant, blocked, pick, scenario }: SessionProps) {
  const [frames, update] = useState<Frame[]>([empty]),
    [cursor, seek] = useState<number | null>(null),
    [pause, hold] = useState(false),
    [replay, roll] = useState(false)
  const [result, complete] = useState(''),
    [award, grant] = useState(''),
    [newCards, showCards] = useState<string[]>([]),
    [marker, mark] = useState<Frame | null>(null),
    [id] = useState(() => getPlayer().v.epoch)
  const n = frames.length - 1,
    view = cursor ?? n,
    frame = frames[view] || empty,
    paused = blocked || pause || cursor !== null,
    Component = games[g.id]
  const once = useRef(false)
  const [unsaved, retrySave] = useState<string[] | null>(null)
  const [saving, markSaving] = useState(false)
  const saveAgain = async () => {
    if (!unsaved || saving) return
    markSaving(true)
    try {
      await recordTask(m.id, unsaved, id)
      retrySave(null)
      say('這次的發現已存回本機。', 'ok')
    } catch {
      say('仍然無法寫入。先釋出一些儲存空間再試。', 'miss')
    } finally {
      markSaving(false)
    }
  }
  useEffect(() => {
    if (!replay || blocked) return
    const timer = window.setInterval(
      () => {
        seek((i) => Math.min(n, (i ?? 0) + 1))
      },
      Math.max(45, Math.min(500, 7000 / (n || 1))),
    )
    return () => clearInterval(timer)
  }, [replay, blocked, n])
  useEffect(() => {
    if (replay && cursor === n) roll(false)
  }, [replay, n, cursor])
  const setState = useCallback(
    (action: SetStateAction<unknown>) => {
      if (paused) return
      update((old) => {
        const latest = old.at(-1)!
        const state = typeof action === 'function' ? action(latest.state) : action
        if (Object.is(state, latest.state)) return old
        const buf = old.length > 700 ? [old[0], ...old.slice(-698)] : old
        return [...buf, { state, notice: latest.notice }]
      })
    },
    [paused],
  )
  const say = useCallback(
    (text: string, tone: Notice['tone'] = 'tip') => {
      if (paused) return
      if (tone === 'miss') chime('miss')
      update((prev) => [...prev.slice(0, -1), { ...prev.at(-1)!, notice: { text, tone } }])
    },
    [paused],
  )
  useEffect(() => {
    if (paused || frame.notice.tone !== 'miss') return
    const id = setTimeout(() => say(''), 5400)
    return () => clearTimeout(id)
  }, [paused, frame.notice, say])
  const win = useCallback(
    (msg: string, extra: string[] = []) => {
      if (paused) return
      say(msg, 'ok')
      if (once.current) return
      once.current = true
      chime('win')
      if (!project && mode === 'quest') {
        const first = profile(getPlayer()),
          before = first.badges,
          known = discovered(first.found)
        void recordTask(m.id, extra, id)
          .then(() => {
            const profileNow = profile(getPlayer()),
              after = profileNow.badges
            const newEntries = discovered(profileNow.found).filter((card) => !known.includes(card))
            showCards(newEntries.map((e) => e.name))
            const fresh = medals.find((b) => after.includes(b.id) && !before.includes(b.id))
            if (fresh) grant(fresh.name)
            complete(msg)
          })
          .catch(() => {
            complete(msg)
            retrySave(extra)
            say('這次發現沒能儲存，請檢查裝置的剩餘空間。', 'miss')
          })
      } else complete(msg)
    },
    [paused, say, mode, project, m.id, id],
  )
  const ctx: PlayType = {
    g,
    m,
    a: m.id.slice(-1),
    seed,
    mode,
    paused,
    step: 0,
    state: frame.state,
    setState,
    win,
    say,
    discover: (flag) => {
      if (!paused && !project && mode === 'quest')
        void recordTask(flag, [], id).catch(() => say('尚未儲存這次觀察。', 'miss'))
    },
    done: !!result,
    retry: reset,
    variant,
  }
  const next = g.missions[(g.missions.indexOf(m) + 1) % g.missions.length]
  function live() {
    seek(null)
    roll(false)
    hold(false)
  }
  function resumeAt(point: Frame) {
    if (mode !== 'free') return
    once.current = false
    const branch = { ...point, notice: { text: '回到這裡，換個做法看看。', tone: 'tip' as const } }
    update([branch])
    complete('')
    live()
  }
  return (
    <section className="game-box" aria-label="遊戲操作區">
      <div className="toolbar">
        <div className="line">
          <button onClick={pick} className="tool scene-btn">
            <Compass size={17} />
            {scenario || '情境 ' + seed}
            <ChevronDown size={15} />
          </button>
          <button className="tool" onClick={variant}>
            <Shuffle size={17} />
            換情境
          </button>
        </div>
        <div className="line">
          <button
            className="tool"
            aria-pressed={pause || cursor !== null}
            onClick={() => (pause || cursor !== null ? live() : hold(true))}
          >
            {pause || cursor !== null ? <Play size={16} /> : <Pause size={16} />}
            {pause || cursor !== null ? '繼續' : '暫停'}
          </button>
          <button
            className="tool"
            disabled={!n}
            onClick={() => {
              if (replay) roll(false)
              else {
                if (cursor === null || cursor === n) seek(0)
                hold(true)
                roll(true)
              }
            }}
          >
            <RefreshCw size={16} />
            {replay ? '暫停回放' : '重播'}
          </button>
          <button className="tool" onClick={reset}>
            <RotateCcw size={16} />
            重設
          </button>
        </div>
      </div>
      {mode === 'free' && (
        <div className="explore-bar">
          <button className="tool" onClick={() => mark(frame)}>
            <Flag size={16} />
            {marker ? '移動標記' : '在這裡插旗'}
          </button>
          <button
            className="tool"
            disabled={!marker}
            onClick={() => {
              if (marker) resumeAt(marker)
            }}
          >
            <RotateCcw size={16} />
            回到旗子
          </button>
          {cursor !== null && (
            <button className="tool" onClick={() => resumeAt(frame)}>
              從這格改玩
            </button>
          )}
          {marker && cursor === null && <small role="status">旗子已插好</small>}
        </div>
      )}
      {(pause || cursor !== null) && (
        <div className="replay-track">
          <b>{replay ? '重播中' : cursor !== null ? '回看中' : '已暫停'}</b>
          <button
            className="icon-btn"
            aria-label="上一格"
            disabled={!view}
            onClick={() => {
              roll(false)
              seek(view - 1)
            }}
          >
            <StepBack size={19} />
          </button>
          <input
            type="range"
            aria-label="重播進度"
            value={view}
            min={0}
            max={n || 1}
            disabled={!n}
            onChange={(e) => {
              roll(false)
              seek(e.currentTarget.valueAsNumber)
            }}
          />
          <button
            className="icon-btn"
            aria-label="下一格"
            disabled={view >= n}
            onClick={() => {
              roll(false)
              seek(view + 1)
            }}
          >
            <StepForward size={19} />
          </button>
          <span>
            {view} / {n}
          </span>
        </div>
      )}
      <div className="play-surface" inert={paused}>
        <GameError>
          <Suspense fallback={<Loading />}>
            <World.Provider value={ctx}>
              {Component ? <Component /> : <Empty title="這款遊戲尚未載入">請返回大廳。</Empty>}
            </World.Provider>
          </Suspense>
        </GameError>
      </div>
      <div className={'feedback ' + frame.notice.tone} role="status" aria-live="polite">
        {frame.notice.text && (
          <>
            <span>{frame.notice.tone === 'ok' ? <CircleCheck size={20} /> : <Lightbulb size={19} />}</span>
            <strong>{frame.notice.text}</strong>
          </>
        )}
        {!frame.notice.text && (mode === 'free' || project) && (
          <small>
            {project ? '投影操作只會影響本機畫面。' : '插旗後可隨時回來，重播時也能選一格重新玩。'}
            這一局不記入個人進度。
          </small>
        )}
      </div>
      {unsaved && (
        <div className="line warn" role="alert">
          這次進度尚未保存。
          <button className="btn outline" disabled={saving} onClick={() => void saveAgain()}>
            重試存檔
          </button>
        </div>
      )}
      {result && cursor === null && (
        <div className="finish-row">
          <div className="loot">
            {!project && newCards.length > 0 && (
              <button className="field-stamp" onClick={() => go('/guide')}>
                <ImageArt
                  id={newCards.includes('水蚤') ? 'daphnia' : g.id}
                  mini={!newCards.includes('水蚤')}
                  eager
                />
                <span>
                  <small>新圖鑑</small>
                  <strong>{newCards.join('、')}</strong>
                </span>
              </button>
            )}
            {award && !project ? (
              <button className="text-link" onClick={() => go('/awards')}>
                <Trophy size={18} />
                獲得「{award}」
              </button>
            ) : (
              <strong>{mode === 'free' ? '探索成功！' : '任務達成！'}</strong>
            )}
          </div>
          <div className="line">
            <button className="btn outline slim" onClick={variant}>
              <Shuffle size={17} />
              換情境再玩
            </button>
            <button className="btn primary slim" onClick={() => start(next.id, seed)}>
              下一個任務
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}
    </section>
  )
}
