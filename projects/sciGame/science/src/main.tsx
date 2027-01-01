import { informParent, hashRoutes, frame } from './lib/paths'
import { asset, hrefFor, portable } from './lib/paths'
import { useEffect, useState, useLayoutEffect } from 'react'
import { createRoot } from 'react-dom/client'
import {
  BookOpen,
  Gamepad2,
  CloudDownload,
  Trophy,
  Volume2,
  VolumeX,
  UserRound,
  ChevronDown,
  WifiOff,
  Users,
  Leaf,
  Info,
  ArrowUp,
} from 'lucide-react'
import { go, useRoute } from './lib/nav'
import { classroom } from './lib/environment'
import { boundedSeed, gameFor, missionFor, defaultMission, playLink } from './lib/catalog'
import { setupOffline, useOffline } from './lib/offline'
import { initStorage, usePlayer, showBadge } from './lib/storage'
import { prepareSound, turnSound, chime } from './lib/sound'
import { Home, initialFilters } from './ui/Home'
import { Guide, Awards } from './ui/Collection'
import { GameHost } from './ui/GameHost'
import { CodeBox, Empty, About, type Popup } from './ui/common'
import Offline from './ui/Offline'
import Account from './ui/Account'
import MissionIndex from './ui/MissionIndex'
import './style.css'
import './games.css'
const links = [
  ['/', '遊戲大廳', Gamepad2],
  ['/guide', '自然圖鑑', BookOpen],
  ['/awards', '成就', Trophy],
  ['/offline', classroom ? '教室區網' : '離線遊戲', CloudDownload],
] as const
function App() {
  const path = useRoute(),
    player = usePlayer(),
    net = useOffline()
  const [popup, open] = useState<Popup>(''),
    [sound, toggle] = useState(true),
    [project, setProject] = useState(false),
    [filters, change] = useState(initialFilters)
  const parts = new URL(path, 'https://island.invalid'),
    isCode = parts.pathname === '/code',
    route = isCode ? '/' : parts.pathname.replace(/\/$/, '') || '/'
  const id = route.match(/^\/play\/([a-fx]\d\d)([a-z]?)$/i)
  const g = id && gameFor(id[1].toUpperCase()),
    m = g && id ? missionFor(id[2] ? g.id + id[2].toLowerCase() : defaultMission(g)) : null
  const rawScene = parts.searchParams.get('scene'),
    invalid =
      rawScene !== null &&
      (!/^\d{1,5}$/.test(rawScene) || Number(rawScene) < 1 || parts.searchParams.getAll('scene').length > 1)
  const seed = invalid ? 1 : boundedSeed(rawScene),
    version = parts.searchParams.get('v'),
    unknown = version !== null && !['1', '0'].includes(version)
  const current = links.find((l) => l[0] === route)
  const back = () => {
    setProject(false)
    go('/')
    requestAnimationFrame(() => document.getElementById('catalog')?.scrollIntoView({ block: 'start' }))
  }
  useLayoutEffect(() => {
    if (!m) setProject(false)
    open(isCode ? 'code' : '')
    if (!m) {
      document.body.dataset.scene = 'science'
      informParent('science' + (route === '/' ? (isCode ? '/code' : '') : route))
    }
    document.title =
      (m ? m.name : current?.[1] || (route === '/missions' ? '課堂任務索引' : '尋找任務')) + '｜自然探險島'
    window.scrollTo(0, 0)
  }, [path])
  useEffect(() => {
    const reset = () => {
      setProject(false)
      change(initialFilters)
      open('')
      go('/', true)
      toggle(true)
      turnSound(true)
    }
    window.addEventListener('island-reset', reset)
    return () => window.removeEventListener('island-reset', reset)
  }, [])
  const projections = !!(m && project && !unknown)
  const soundButton = (
    <button
      className="icon-btn sound"
      aria-label={sound ? '關閉音效' : '開啟音效'}
      title={sound ? '關閉音效' : '開啟音效'}
      onClick={() => {
        turnSound(!sound)
        toggle(!sound)
        if (!sound) chime()
      }}
    >
      {sound ? <Volume2 size={22} /> : <VolumeX size={22} />}
    </button>
  )
  return (
    <div
      className={
        'app' + (frame ? ' in-portal' : '') + (m ? ' playing' : '') + (projections ? ' projecting' : '')
      }
    >
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('main')?.focus()
        }}
        className="skip"
      >
        跳到主要內容
      </a>
      <header className="top">
        <div className="wrap bar">
          <a
            className="brand"
            href={hrefFor('/')}
            onClick={(e) => {
              e.preventDefault()
              change(initialFilters)
              go('/')
            }}
          >
            <img src={asset('/icons/frog.svg')} width="49" height="49" alt="" />
            自然探險島
          </a>
          <nav className="nav" aria-label="主要選單">
            {links.map(([href, title, Icon]) => (
              <a
                key={href}
                href={hrefFor(href)}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey) {
                    e.preventDefault()
                    if (href === '/') change(initialFilters)
                    go(href)
                  }
                }}
                aria-current={href === (m ? '/' : route) ? 'page' : undefined}
              >
                <Icon size={21} strokeWidth={2.2} />
                {title}
                {href === '/awards' && showBadge(player) && <i aria-label="有新成就" />}
              </a>
            ))}
          </nav>
          <div className="user-bar">
            {!portable && !net.online && (
              <button className="icon-btn" aria-label="目前離線" onClick={() => go('/offline')}>
                <WifiOff size={19} />
              </button>
            )}
            {soundButton}
            <button
              className="profile"
              aria-label={player.v.shared ? '共用訪客' : player.uid ? '我的紀錄' : '訪客'}
              onClick={() => open('account')}
            >
              <span className="person">
                {player.v.shared ? <Users size={19} /> : <UserRound size={19} />}
              </span>
              <span>{player.v.shared ? '共用訪客' : player.uid ? '我的紀錄' : '訪客'}</span>
              <ChevronDown size={16} strokeWidth={2.5} />
            </button>
          </div>
        </div>
      </header>
      {player.error && (
        <p role="alert" className="wrap warn">
          {player.error}
        </p>
      )}
      {player.uid && player.syncError && (
        <div className="wrap warn">
          {player.syncError}{' '}
          <button className="text-link" onClick={() => open('account')}>
            檢查同步
          </button>
        </div>
      )}
      {m && !unknown && (invalid || version === '0') && (
        <div role="status" className="wrap notice">
          {invalid ? '情境碼無法辨識，已開啟預設情境。' : ''}
          {version === '0' ? '這是舊版連結，已用現有規則重新開局。' : ''}
        </div>
      )}
      <main id="main" tabIndex={-1}>
        {route === '/' ? (
          <Home open={open} filters={filters} change={change} />
        ) : route === '/missions' ? (
          <MissionIndex initial={filters.term} />
        ) : route === '/guide' ? (
          <Guide />
        ) : route === '/awards' ? (
          <Awards />
        ) : route === '/offline' ? (
          <Offline />
        ) : m && g && !unknown ? (
          <GameHost
            soundButton={soundButton}
            key={g.id}
            m={m}
            g={g}
            initialMode={parts.searchParams.get('mode') === 'free' ? 'free' : 'quest'}
            seed={seed}
            blocked={!!popup}
            project={project}
            setProject={setProject}
            back={back}
          />
        ) : (
          <Empty title={unknown ? '這是其他版本的任務' : '小蛙找不到這條路'}>
            <p>可以回大廳選遊戲，或輸入新的任務碼。</p>
            <div className="line">
              {g && m && (
                <button className="btn primary" onClick={() => go(playLink(m.id, seed))}>
                  以這一版開新局
                </button>
              )}
              <button className="btn outline" onClick={() => go('/')}>
                回遊戲大廳
              </button>
            </div>
          </Empty>
        )}
      </main>
      <footer className="wrap foot">
        {hashRoutes && !portable && !frame && (
          <a href="../" className="text-link">
            <Gamepad2 size={17} />
            放學遊戲社
          </a>
        )}
        <div>
          <Leaf size={16} />
          自然探險島 · 國中自然科學
        </div>
        <button className="text-link" onClick={() => go('/missions')}>
          <BookOpen size={16} />
          課堂任務索引
        </button>
        <button className="text-link" onClick={() => open('info')}>
          <Info size={15} />
          關於與隱私
        </button>
        <button className="text-link" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          回頂端
          <ArrowUp size={16} />
        </button>
      </footer>
      {popup === 'account' && <Account close={() => open('')} />}
      {popup === 'code' && <CodeBox close={() => open('')} />}
      {popup === 'info' && <About close={() => open('')} />}
      {player.locked && <div className="privacy-screen" aria-label="正在確認玩家進度" />}
    </div>
  )
}
async function main() {
  prepareSound()
  await initStorage()
  createRoot(document.getElementById('root')!).render(<App />)
  void setupOffline()
}
void main()
