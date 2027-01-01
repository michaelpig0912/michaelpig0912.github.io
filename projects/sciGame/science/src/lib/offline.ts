import { portable, asset } from './paths'
import { useSyncExternalStore } from 'react'
import { games } from './catalog'
import { classroom } from './environment'
type Report = {
  base: number
  repair: number
  missing: Record<string, Record<string, number>>
  have: string[]
  bytes: Record<string, number>
  used: number
  root: boolean
  version: string
}
type State = Report & {
  sequence: string
  online: boolean
  ready: boolean
  busy: string
  progress: number
  error: string
  upgrade: boolean
}
let state: State = {
  base: 0,
  repair: 0,
  missing: {},
  sequence: '',
  have: [],
  bytes: {},
  root: false,
  used: 0,
  version: '',
  online: classroom || navigator.onLine,
  ready: false,
  busy: '',
  progress: 0,
  error: '',
  upgrade: false,
}
if (portable) state = { ...state, have: games.map((g) => g.id), online: false, root: true, ready: true }
const listeners = new Set<() => void>()
const subscribe = (cb: () => void) => {
  listeners.add(cb)
  return () => {
    listeners.delete(cb)
  }
}
const get = () => state
const emit = (p: Partial<State>) => {
  state = { ...state, ...p }
  listeners.forEach((l) => l())
}
export const useOffline = () => useSyncExternalStore(subscribe, get)
export const bytesText = (n: number) =>
  n >= 1000000 ? (n / 1000000).toFixed(1) + ' MB' : Math.ceil(n / 1000) + ' KB'
export function downloadSize(net: Report, ids: string[]) {
  const files = Object.assign(
    {} as Record<string, number>,
    ...ids.map((id) => net.missing[id] || {}),
  ) as Record<string, number>
  return net.repair + Object.values(files).reduce((sum, n) => sum + n, 0)
}
const errorText: Record<string, string> = {
  storage: '瀏覽器無法保留離線遊戲，請確認允許使用網站儲存空間。',
  quota: '空間不足。請先移除不用的教材，保留現有進度。',
  version: '教材正在更新，請連線後再試。',
  reload: '有新版本。請關掉其他分頁後再開啟。',
  timeout: '沒有收到下載回應，請重新檢查。',
}
export const clearError = () => emit({ error: '' })
async function send(type: 'status' | 'save' | 'remove', id = '') {
  let timer: number | undefined
  const current = navigator.serviceWorker
  const own = (s: ServiceWorker | null) =>
    s?.scriptURL === new URL(asset('/sw.js'), location.href).href ? s : null
  const sw =
    own(current.controller) ||
    (await Promise.race([
      current.ready.then((reg) => own(reg.active)),
      new Promise<never>((_, reject) => {
        timer = window.setTimeout(
          () => reject(Error('離線安裝還沒完成。請確認網路和儲存空間，再按「檢查」。')),
          30000,
        )
      }),
    ]).finally(() => clearTimeout(timer)))
  if (!sw) throw Error('尚未準備好離線服務。')
  return new Promise<Report>((resolve, reject) => {
    const ch = new MessageChannel(),
      timer = window.setTimeout(() => {
        ch.port1.close()
        reject(Error(errorText.timeout))
      }, 90000)
    ch.port1.onmessage = ({ data: r }) => {
      if (r.progress) {
        emit({ progress: Math.floor((r.progress / r.total) * 100) })
        return
      }
      clearTimeout(timer)
      ch.port1.close()
      if (r.ok) resolve(r.data)
      else reject(Error(errorText[r.error] || '下載未完成。請確認網路後再試，已完成的教材會保留。'))
    }
    sw.postMessage(
      { type, id, version: document.querySelector<HTMLMetaElement>('meta[name="island-release"]')?.content },
      [ch.port2],
    )
  })
}
export async function updateStatus(preserveError = false) {
  if (portable || !('serviceWorker' in navigator) || !import.meta.env.PROD) return
  try {
    const r = await send('status')
    emit({ ...r, ready: true, ...(!preserveError ? { error: '' } : {}) })
  } catch (e) {
    emit({ error: (e as Error).message })
  }
}
export async function setupOffline() {
  if (classroom || portable) return
  window.addEventListener('online', () => {
    emit({ online: true })
    void updateStatus()
  })
  window.addEventListener('offline', () => emit({ online: false }))
  if (!import.meta.env.PROD) {
    emit({ error: '開發預覽使用即時檔案。正式建置支援離線下載。' })
    return
  }
  if (!('serviceWorker' in navigator) || !window.isSecureContext) {
    emit({ error: '請使用 HTTPS 或本機網址下載離線教材。' })
    return
  }
  navigator.serviceWorker.addEventListener('controllerchange', () => void updateStatus())
  if (navigator.serviceWorker.controller?.scriptURL === new URL(asset('/sw.js'), location.href).href)
    void updateStatus()
  try {
    const reg = await navigator.serviceWorker.register(asset('/sw.js'), { updateViaCache: 'none' })
    if (reg.waiting) emit({ upgrade: true })
    const watch = () => {
      const sw = reg.installing
      sw?.addEventListener('statechange', () => {
        if (sw.state === 'installed' && navigator.serviceWorker.controller) emit({ upgrade: true })
        if (sw.state === 'redundant' && !reg.active)
          emit({ error: '離線目錄安裝中斷，請重新連線並重新整理。' })
      })
    }
    watch()
    reg.addEventListener('updatefound', watch)
    await updateStatus()
  } catch {
    if (navigator.serviceWorker.controller) await updateStatus()
    else emit({ error: '這個瀏覽器無法使用離線服務。請確認儲存權限和網路。' })
  }
}
export async function pack(ids: string[], action: 'save' | 'remove') {
  if (portable || state.busy || !state.ready) return
  emit({ error: '' })
  try {
    for (const [index, id] of ids.entries()) {
      if (!games.some((g) => g.id === id)) throw Error('找不到這份教材。')
      if (action === 'save' && state.have.includes(id)) continue
      emit({ busy: id, progress: 0, sequence: ids.length > 1 ? index + 1 + ' / ' + ids.length + ' · ' : '' })
      const data = await send(action, id)
      emit(data)
    }
  } catch (e) {
    emit({ error: (e as Error).message })
    await updateStatus(true)
  } finally {
    emit({ busy: '', progress: 0, sequence: '' })
  }
}
