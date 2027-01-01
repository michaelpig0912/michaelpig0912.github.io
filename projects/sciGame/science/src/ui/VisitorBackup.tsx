import { useState, useRef, useEffect } from 'react'
import { Download, Upload } from 'lucide-react'
import { restoreGuestFile, usePlayer } from '../lib/storage'
import {
  guestFile,
  previewGuestFile,
  readGuestFile,
  MAX_GUEST_BYTES,
  type GuestBackup,
} from '../lib/visitorBackup'

export default function VisitorBackup({ busy }: { busy: boolean }) {
  const s = usePlayer()
  const pick = useRef<HTMLInputElement>(null)
  const [pending, wait] = useState(false)
  const [file, change] = useState<{ data: GuestBackup; epoch: string }>()
  const [message, tell] = useState('')
  const [warning, warn] = useState('')
  const [mode, setMode] = useState<'copy' | 'paste' | ''>('')
  const [input, setInput] = useState('')
  const field = useRef<HTMLTextAreaElement>(null)
  const block = useRef<HTMLDetailsElement>(null)
  const reveal = () => block.current?.scrollIntoView({ block: 'nearest' })
  useEffect(() => {
    if (!mode) return
    field.current?.focus()
    if (mode === 'copy') field.current?.select()
  }, [mode])
  useEffect(() => {
    if (block.current?.open) reveal()
  }, [file, warning, message, mode])
  const has = s.v.guest.length + s.v.favorites.length > 0
  const can = !busy && !pending && s.loaded && !s.locked
  const preview = file && previewGuestFile(s.v, file.data)
  const cancel = () => {
    change(undefined)
    setMode('')
    setInput('')
    tell('')
    warn('')
  }
  const showText = (view: 'copy' | 'paste') => {
    cancel()
    if (view === 'copy') setInput(guestFile(s.v))
    setMode(view)
  }
  const copy = async () => {
    field.current?.select()
    try {
      await navigator.clipboard.writeText(input)
      tell('已複製。在另一台裝置選「貼上文字」即可預覽。')
    } catch {
      tell('請長按反白文字選擇複製，或使用鍵盤快捷鍵。')
    }
  }
  const previewText = () => {
    try {
      const data = readGuestFile(input.trim())
      cancel()
      change({ data, epoch: s.v.epoch })
    } catch (err) {
      warn((err as Error).message)
    }
  }
  const download = () => {
    cancel()
    try {
      const url = URL.createObjectURL(new Blob([guestFile(s.v)], { type: 'application/json' }))
      const link = document.createElement('a')
      link.href = url
      const date = new Date()
      link.download =
        '自然探險島-訪客進度-' +
        date.getFullYear() +
        '-' +
        String(date.getMonth() + 1).padStart(2, '0') +
        '-' +
        String(date.getDate()).padStart(2, '0') +
        '.json'
      document.body.append(link)
      try {
        link.click()
      } finally {
        link.remove()
        window.setTimeout(() => URL.revokeObjectURL(url), 30000)
      }
      tell('請保留下載的 JSON 檔。在另一台裝置選「讀取備份」即可帶回進度。')
    } catch {
      warn('這個瀏覽器無法下載檔案，請用一般瀏覽器開啟遊戲。')
    }
  }
  const load = async (f: File) => {
    cancel()
    wait(true)
    try {
      if (f.size > MAX_GUEST_BYTES) throw Error('檔案太大，請選擇小於 16 KB 的遊戲備份。')
      const data = readGuestFile(await f.text())
      change({ data, epoch: s.v.epoch })
    } catch (err) {
      warn(
        err instanceof Error && !(err instanceof DOMException)
          ? err.message
          : '無法讀取這份檔案。你也可以用文字編輯器打開備份，複製全文，再選「貼上文字」。',
      )
    } finally {
      wait(false)
    }
  }
  const confirm = async () => {
    if (!file || !can) return
    wait(true)
    warn('')
    try {
      const saved = await restoreGuestFile(file.data, file.epoch)
      change(undefined)
      tell(
        saved
          ? '已合併到這台裝置。你可以在自然圖鑑和成就頁查看。'
          : '已合併到目前分頁。瀏覽器無法保留進度，離開前請再次備份。',
      )
    } catch (err) {
      warn(
        err instanceof Error && !(err instanceof DOMException)
          ? err.message
          : '這台裝置無法寫入，請先保留備份。',
      )
    } finally {
      wait(false)
    }
  }
  return (
    <details
      ref={block}
      className="backup-block"
      onToggle={(e) => {
        if (!e.currentTarget.open) cancel()
        else reveal()
      }}
    >
      <summary>備份與帶回進度</summary>
      <div className="flex-list">
        <p>備份訪客發現與愛心收藏。圖鑑和成就會依發現重新計算。檔案與文字都留在裝置上。</p>
        <input
          ref={pick}
          aria-label="選擇訪客進度檔"
          hidden
          type="file"
          accept=".json,application/json"
          onChange={(e) => {
            const input = e.currentTarget
            const f = input.files?.[0]
            input.value = ''
            if (f) void load(f)
          }}
        />
        {file && preview ? (
          <div className="inset flex-list" role="group" aria-label="確認備份內容">
            {preview.more + preview.favorites > 0 ? (
              <div role="status">
                <strong>
                  可新增 {preview.more} 項發現、{preview.favorites} 個收藏
                </strong>
                <p>
                  多 {preview.cards} 張圖鑑和 {preview.badges} 項成就。會保留原有進度，重複的只計一次。
                </p>
              </div>
            ) : (
              <p role="status">這份備份的發現和收藏都已經有了。</p>
            )}
            <div className="line">
              <button className="btn outline slim" disabled={pending} onClick={cancel}>
                {preview.more + preview.favorites ? '取消' : '完成'}
              </button>
              {preview.more + preview.favorites > 0 && (
                <button className="btn primary slim" disabled={!can} onClick={confirm}>
                  確認合併
                </button>
              )}
            </div>
          </div>
        ) : mode ? (
          <div className="flex-list">
            <label htmlFor="guest-transfer">
              {mode === 'copy' ? '保留整段文字，再到另一台裝置貼上。' : '貼上另一台裝置的完整備份文字。'}
            </label>
            <textarea
              rows={4}
              id="guest-transfer"
              ref={field}
              value={input}
              maxLength={MAX_GUEST_BYTES}
              autoCorrect="off"
              spellCheck={false}
              autoCapitalize="none"
              autoComplete="off"
              aria-label="備份文字"
              readOnly={mode === 'copy'}
              onFocus={(e) => {
                if (mode === 'copy') e.target.select()
              }}
              onChange={(e) => {
                setInput(e.target.value)
                warn('')
              }}
            />
            <div className="line">
              <button className="btn outline slim" onClick={cancel}>
                返回
              </button>
              {mode === 'copy' ? (
                <button className="btn primary slim" onClick={() => void copy()}>
                  複製全文
                </button>
              ) : (
                <button className="btn primary slim" disabled={!can || !input.trim()} onClick={previewText}>
                  預覽合併
                </button>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="backup-buttons">
              <button className="btn outline slim" disabled={!has || !can} onClick={download}>
                <Download size={16} />
                下載備份
              </button>
              <button className="btn outline slim" disabled={!can} onClick={() => pick.current?.click()}>
                <Upload size={16} />
                讀取備份
              </button>
            </div>
            <div className="backup-buttons">
              <button className="text-link" disabled={!has || !can} onClick={() => showText('copy')}>
                顯示備份文字
              </button>
              <button className="text-link" disabled={!can} onClick={() => showText('paste')}>
                貼上文字
              </button>
            </div>
            {!has && !pending && <small>有發現或收藏後，就能下載第一份備份。</small>}
          </>
        )}
        {message && (
          <p className="notice" role="status">
            {message}
          </p>
        )}
        {warning && (
          <p className="warn" role="alert">
            {warning}
          </p>
        )}
      </div>
    </details>
  )
}
