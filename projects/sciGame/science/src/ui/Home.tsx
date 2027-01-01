import { GradeBar } from './GradeBar'
import { asset, portable } from '../lib/paths'
import { useState, type Dispatch, type SetStateAction, type CSSProperties } from 'react'
import {
  BookOpen,
  ChevronDown,
  CircleCheck,
  Clock3,
  Dice5,
  Download,
  Heart,
  LayoutGrid,
  Leaf,
  ScanLine,
  SlidersHorizontal,
  Sprout,
  WifiOff,
  ListFilter,
  Flag,
} from 'lucide-react'
import {
  games,
  units,
  allMissions,
  gradeKey,
  terms,
  byGrade,
  matched,
  unitFor,
  defaultMission,
  picks,
  type Game,
  semester,
} from '../lib/catalog'
import { profile, star, usePlayer } from '../lib/storage'
import { useOffline } from '../lib/offline'
import { chime } from '../lib/sound'
import { start, go } from '../lib/nav'
import { hue, unitIcons } from './icons'
import { ImageArt, Dialog, Empty, Finder, type Popup } from './common'

export const initialFilters = { key: 'all', term: '', sort: 'pick' }
export type Filter = typeof initialFilters
export function Home({
  open,
  filters,
  change,
}: {
  open: (k: Popup) => void
  filters: Filter
  change: Dispatch<SetStateAction<Filter>>
}) {
  const [drawer, setDrawer] = useState(false)
  const state = usePlayer(),
    offline = useOffline(),
    { tasks, favorites } = profile(state)
  const { key, term, sort } = filters
  const grade = gradeKey(key)
  const items = (list: Game[]) => list.filter((g) => matched(g, term))
  const group = (k: string) =>
    k === 'all'
      ? games
      : k === 'favorites'
        ? games.filter((g) => favorites.includes(g.id))
        : k === 'ready'
          ? games.filter((g) => offline.have.includes(g.id))
          : games.filter((g) => g.unit === k || (/^[ABCDEFX]{1,2}$/.test(k) && k.includes(g.id[0])))
  const results = items(group(key))
  if (sort === 'pick') results.sort((a, b) => picks.indexOf(a.id) - picks.indexOf(b.id))
  if (sort === 'time') results.sort((a, b) => a.minutes - b.minutes)
  if (sort === 'new')
    results.sort(
      (a, b) =>
        Number(a.missions.some((m) => tasks.includes(m.id))) -
        Number(b.missions.some((m) => tasks.includes(m.id))),
    )
  const chosen = (k: string) => {
    change({ ...filters, key: k, term: '' })
    setDrawer(false)
  }
  const title =
    key === 'all'
      ? '全部遊戲'
      : key === 'favorites'
        ? '我的收藏'
        : key === 'ready'
          ? '可離線遊玩'
          : (units.find((u) => u.id === key)?.short ??
            Object.entries(byGrade).find(([, v]) => v === key)?.[0] ??
            semester(key))
  const randomGame = () => {
    const pool = offline.online ? results : results.filter((g) => offline.have.includes(g.id))
    if (!pool.length) {
      if (!results.length) {
        change({ ...filters, key: 'all', term: '' })
        return
      }
      go('/offline')
      return
    }
    const pick = pool[Math.floor(Math.random() * pool.length)]
    chime('found')
    start(defaultMission(pick), 1 + Math.floor(Math.random() * 4))
  }
  const sideItem = (k: string, title: string, Icon: typeof Leaf, index?: number) => {
    const count = group(k).length,
      chosenNow = key === k
    return (
      <button
        key={k}
        aria-current={chosenNow ? 'true' : undefined}
        onClick={() => chosen(k)}
        className="unit-choice"
        style={
          {
            '--accent': index === undefined ? (k === 'favorites' ? '#d76157' : 'var(--green)') : hue[index],
          } as CSSProperties
        }
      >
        <Icon size={19} strokeWidth={2.2} />
        <span>{title}</span>
        <small>{count}</small>
      </button>
    )
  }
  const options = (
    <div className="units">
      {sideItem('all', '全部遊戲', LayoutGrid)}
      {sideItem('favorites', '我的收藏', Heart)}
      {!portable && !offline.online && sideItem('ready', '可離線遊玩', Download)}
      {Object.values(terms).map(
        (t, j) =>
          (!grade || grade.includes(Object.keys(terms)[j])) && (
            <section key={t}>
              <h3>
                <button
                  className="term-browse"
                  aria-label={t + '全部單元'}
                  aria-pressed={key === Object.keys(terms)[j]}
                  onClick={() => chosen(Object.keys(terms)[j])}
                >
                  {t}
                </button>{' '}
                <span />
              </h3>
              {units
                .slice(j * 6, j * 6 + 6)
                .map((u, i) => sideItem(u.id, u.short, unitIcons[j * 6 + i], j * 6 + i))}
            </section>
          ),
      )}
      <button className="unit-choice" onClick={() => go('/missions')}>
        <BookOpen size={19} />
        <span>課堂任務索引</span>
        <small>{allMissions.length}</small>
      </button>
    </div>
  )
  return (
    <div className="wrap home">
      <section className="hero">
        <picture>
          <source media="(max-width: 760px)" srcSet={asset('/art/hero-small.webp')} />
          <img
            src={asset(offline.online || portable ? '/art/hero.webp' : '/art/hero-small.webp')}
            alt="戴著探險帽的小樹蛙正用放大鏡觀察蜻蜓"
            fetchPriority="high"
            onError={(e) => {
              const img = e.currentTarget,
                small = asset('/art/hero-small.webp')
              if (!img.dataset.fallback && img.getAttribute('src') !== small) {
                img.dataset.fallback = '1'
                img.src = small
              }
            }}
          />
        </picture>
        <div className="hero-copy">
          <div className="eyebrow">
            <Sprout size={19} strokeWidth={2.4} /> 國中自然遊戲室
          </div>
          <h1>
            今天想
            <br className="mobile-break" />
            <span>探索</span>什麼？
          </h1>
          <p>從一滴池水到整個星系，跟著小蛙出發！</p>
          <div className="hero-actions">
            <button className="btn primary" onClick={randomGame}>
              <Dice5 size={22} />
              隨機玩一款
            </button>
            <button className="btn paper" onClick={() => open('code')}>
              <ScanLine size={21} />
              輸入任務碼
            </button>
          </div>
        </div>
      </section>
      <GradeBar id="catalog" selected={key} onSelect={(v) => chosen(v || 'all')} />
      <div className="shelf">
        <aside aria-label="依單元選擇遊戲">{options}</aside>
        <section className="games" aria-label="遊戲目錄">
          <div className="games-head">
            <h2>
              {term ? '搜尋結果' : title} <span>{results.length}</span>
            </h2>
            <button className="btn outline filter-open" onClick={() => setDrawer(true)}>
              <ListFilter size={18} />
              單元
            </button>
            <Finder value={term} onChange={(term) => change({ ...filters, term })} />
            <label className="ordering">
              <SlidersHorizontal size={17} />
              <select
                aria-label="排序"
                value={sort}
                onChange={(e) => change({ ...filters, sort: e.target.value })}
              >
                <option value="pick">推薦順序</option>
                <option value="unit">單元順序</option>
                <option value="time">時間最短</option>
                <option value="new">未玩優先</option>
              </select>
              <ChevronDown size={17} />
            </label>
          </div>
          {term && (
            <button className="text-link exact-missions" onClick={() => go('/missions')}>
              <BookOpen size={17} />
              到任務索引找「{term.slice(0, 16)}」
            </button>
          )}
          {results.length ? (
            <div className="cards">
              {results.map((g, i) => {
                const u = unitFor(g),
                  ix = units.indexOf(u),
                  fav = favorites.includes(g.id),
                  have = offline.have.includes(g.id),
                  n = g.missions.filter((m) => tasks.includes(m.id)).length,
                  missing = !offline.online && !have
                return (
                  <article
                    key={g.id}
                    className={'game-card' + (missing ? ' not-ready' : '')}
                    style={{ '--accent': hue[ix] } as CSSProperties}
                  >
                    <button
                      className="card-main"
                      aria-label={'玩' + g.name}
                      onClick={() => {
                        chime()
                        start(defaultMission(g))
                      }}
                    >
                      <div className="cover">
                        <ImageArt id={g.id} eager={i < 3} mini={true} responsive fallback={missing} />
                        {have && !portable && (
                          <span className="dl-mark">
                            <Download size={14} />
                            已下載
                          </span>
                        )}
                        {missing && (
                          <span className="dl-mark">
                            <WifiOff size={15} />
                            需連線
                          </span>
                        )}
                      </div>
                      <div className="card-intro">
                        <div className="card-meta">
                          <span className="tag">{g.tag}</span>
                          <span className="time">
                            <Clock3 size={15} />
                            {g.minutes} 分鐘
                          </span>
                        </div>
                        <h3>{g.name}</h3>
                        <p>{g.tease}</p>
                        <div className="card-end">
                          <span>
                            {semester(u.id)} · {u.short}
                          </span>
                          <span className={n ? 'played' : ''}>
                            {n === g.missions.length ? <CircleCheck size={16} /> : <Flag size={14} />}{' '}
                            {n ? n + '/' : ''}
                            {g.missions.length} 任務
                          </span>
                        </div>
                      </div>
                    </button>
                    <button
                      className="heart"
                      aria-label={(fav ? '取消收藏' : '收藏') + g.name}
                      aria-pressed={fav}
                      onClick={() => {
                        void star(g.id).catch(() => {})
                        chime(fav ? 'tap' : 'found')
                      }}
                    >
                      <Heart fill={fav ? 'currentColor' : 'none'} size={21} strokeWidth={2.2} />
                    </button>
                  </article>
                )
              })}
            </div>
          ) : (
            <Empty
              title={term ? '沒找到這個線索' : key === 'favorites' ? '還沒有收藏的遊戲' : '還沒有下載遊戲'}
            >
              <p>
                {term
                  ? '試試其他關鍵字，或回到全部遊戲。'
                  : key === 'favorites'
                    ? '點卡片右上角的愛心，下次就能在這裡找到它。'
                    : '連線後可以下載喜歡的遊戲。'}
              </p>
              <button className="btn primary" onClick={() => chosen('all')}>
                瀏覽全部遊戲
              </button>
            </Empty>
          )}
        </section>
      </div>
      {drawer && (
        <Dialog title="選擇單元" close={() => setDrawer(false)}>
          {options}
        </Dialog>
      )}
    </div>
  )
}
