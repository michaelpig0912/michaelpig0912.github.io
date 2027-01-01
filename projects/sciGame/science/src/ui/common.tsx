import { asset, portable } from '../lib/paths'
import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { ArrowRight, LoaderCircle, Search, X } from 'lucide-react'
import { art, fromCode } from '../lib/catalog'
import { go } from '../lib/nav'
export type Popup = '' | 'account' | 'code' | 'info'
export function Dialog({
  children,
  title,
  close,
  wide = false,
}: {
  children: ReactNode
  title: string
  close: () => void
  wide?: boolean
}) {
  const d = useRef<HTMLDialogElement>(null),
    id = useId()
  useEffect(() => {
    const dlg = d.current!
    dlg.showModal()
    const old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      dlg.close()
      document.body.style.overflow = old
    }
  }, [])
  return (
    <dialog
      ref={d}
      className={'dialog' + (wide ? ' large' : '')}
      aria-labelledby={id}
      onCancel={(e) => {
        e.preventDefault()
        close()
      }}
      onClick={(e) => {
        if (e.target === d.current) close()
      }}
    >
      <div className="modal-content">
        <div className="dialog-heading">
          <h2 id={id}>{title}</h2>
          <button type="button" aria-label="關閉" className="icon-btn" onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
const reducedData =
  typeof navigator !== 'undefined' &&
  (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData
export function ImageArt({
  id,
  mini = false,
  alt = '',
  fallback = false,
  responsive = false,
  eager = false,
}: {
  id: string
  responsive?: boolean
  mini?: boolean
  alt?: string
  fallback?: boolean
  eager?: boolean
}) {
  const [miss, set] = useState(false)
  const [show, reveal] = useState(() => eager || !('IntersectionObserver' in window))
  const ref = useRef<HTMLImageElement>(null)
  useEffect(() => {
    if (show || !ref.current) return
    const observer = new IntersectionObserver(
      (rows) => {
        if (rows.some((row) => row.isIntersecting)) {
          reveal(true)
          observer.disconnect()
        }
      },
      { rootMargin: '130px' },
    )
    observer.observe(ref.current)
    return () => observer.disconnect()
  }, [show, id])
  useEffect(() => set(false), [id, fallback])
  return (
    <img
      ref={ref}
      key={id}
      className={miss || fallback ? 'fallback-art' : ''}
      src={!show ? undefined : miss || fallback ? asset('/icons/frog.svg') : art(id, mini)}
      srcSet={
        responsive && show && mini && !miss && !fallback && !portable && !reducedData
          ? art(id, true) + ' 320w, ' + art(id) + ' 545w'
          : undefined
      }
      sizes={
        responsive
          ? '(max-width:800px) 44vw, (max-width:1010px) 30vw, (max-width:1250px) 25vw, 306px'
          : undefined
      }
      alt={alt}
      decoding="async"
      onError={() => set(true)}
    />
  )
}
export function CodeBox({ close }: { close: () => void }) {
  const [v, set] = useState(''),
    [error, fail] = useState(false)
  return (
    <Dialog title="輸入任務碼" close={close}>
      <form
        className="flex-list"
        onSubmit={(e) => {
          e.preventDefault()
          const path = fromCode(v)
          if (!path) {
            fail(true)
            return
          }
          close()
          go(path)
        }}
      >
        <p>輸入老師畫面上的代碼，就能從一樣的情境開始。每個人可以自己玩。</p>
        <input
          aria-label="任務碼"
          className="code-input"
          autoComplete="off"
          autoCapitalize="off"
          spellCheck="false"
          autoFocus
          placeholder="例如 A02b-01"
          maxLength={18}
          value={v}
          onChange={(e) => {
            set(e.target.value)
            fail(false)
          }}
        />
        {error && (
          <p role="alert" className="warn">
            找不到這個任務，請再確認一下代碼。
          </p>
        )}
        <button type="submit" className="btn primary" disabled={!v.trim()}>
          出發 <ArrowRight size={19} />
        </button>
        <small>離線時請先確認這款遊戲已下載到同一個瀏覽器。</small>
        <button
          className="text-link"
          type="button"
          onClick={() => {
            close()
            go('/missions')
          }}
        >
          查看全站任務與課綱
        </button>
      </form>
    </Dialog>
  )
}
export function PageHeading({
  icon,
  name,
  desc,
  children,
}: {
  icon: ReactNode
  name: string
  desc: string
  children?: ReactNode
}) {
  return (
    <header className="page-heading">
      <span>{icon}</span>
      <div>
        <h1>{name}</h1>
        <p>{desc}</p>
      </div>
      {children && <div>{children}</div>}
    </header>
  )
}
export function Empty({ children, title }: { children: ReactNode; title: string }) {
  return (
    <div className="empty">
      <img src={asset('/icons/frog.svg')} width="65" height="65" alt="" />
      <h2>{title}</h2>
      {children}
    </div>
  )
}
export function Finder({
  value,
  onChange,
  hint = '搜尋遊戲或知識點',
}: {
  value: string
  onChange: (v: string) => void
  hint?: string
}) {
  return (
    <label className="finder">
      <Search aria-hidden size={20} />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={hint}
        aria-label={hint}
      />
      {value && (
        <button className="icon-btn" aria-label="清除搜尋" onClick={() => onChange('')}>
          <X size={17} />
        </button>
      )}
    </label>
  )
}
export function Loading() {
  return (
    <div className="loading">
      <LoaderCircle className="spin" />
      準備探險中…
    </div>
  )
}
export function About({ close }: { close: () => void }) {
  return (
    <Dialog title="關於自然探險島" close={close}>
      <div className="flex-list">
        <p>
          臺灣七至九年級自然科遊戲。所有單元都能直接開玩，也可以投影示範。展開遊戲下方的觀察筆記，就能找到課綱線索。
        </p>
        <h3>你可以不登入</h3>
        <p>
          訪客進度保存在這個瀏覽器。使用共用裝置請在離開前按「換下一位」。啟用 Google
          登入後，選擇登入的玩家會將圖鑑與成就存到個人雲端。本站不接收你的 Google 密碼，也不提供公開排行榜。
        </p>
        <h3>離線也能玩</h3>
        <p>
          先連上
          Wi-Fi，在「離線遊戲」下載。安裝、更新、初次開啟、登入和同步都需要連線，使用行動網路可能產生電信費用。相機與快拍操作都在模擬畫面裡完成。
        </p>
        <h3>觀察與安全</h3>
        <p>
          遊戲使用示意圖、簡化情境和模擬值，不宜當作實測資料或實驗操作指引。在自然環境中觀察時請尊重生命和在地社群。
        </p>
        <a
          className="text-link"
          href={asset('/credits.txt')}
          download="自然探險島-授權.txt"
          target="_blank"
          rel="noreferrer"
        >
          標本來源與開源授權
        </a>
        <small>封面為原創生成插畫，遊戲圖形採用 SVG。標題字型為粉圓體 Huninn，介面圖示來自 Lucide。</small>
      </div>
    </Dialog>
  )
}
