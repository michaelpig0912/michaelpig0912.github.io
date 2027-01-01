import { mergeGuestFile, type GuestBackup } from './visitorBackup'
import { portable } from './paths'
import { useSyncExternalStore } from 'react'
import { classroom } from './environment'
import {
  Vault,
  initialVault,
  resetVisitor,
  findItems,
  claimGuest,
  acceptCloud,
  Save,
  normalize,
} from './progress'
import { earned } from '../content/field'
import { addOrRemove, unique } from './math'
import { missionFor } from './catalog'

export const newId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (x) => x.toString(16).padStart(2, '0')).join('')
let db: IDBDatabase | undefined,
  channel: BroadcastChannel | null = null
type Flag = 'guest' | 'local' | 'waiting' | 'cloud' | 'reauth' | 'error'
export type Snapshot = {
  v: Vault
  uid?: string
  status: Flag
  loaded: boolean
  error?: string
  syncError?: string
  busy: boolean
  locked: boolean
}
let snap: Snapshot = { v: initialVault(newId()), loaded: false, status: 'guest', busy: false, locked: false }
const subs = new Set<() => void>()
function subscribe(cb: () => void) {
  subs.add(cb)
  return () => {
    subs.delete(cb)
  }
}
export const getPlayer = () => snap
export function usePlayer() {
  return useSyncExternalStore(subscribe, getPlayer)
}
export function profile(s: Snapshot) {
  const a = s.uid ? s.v.accounts[s.uid] : undefined
  const found = normalize(a?.save.found || s.v.guest)
  return {
    found,
    favorites: s.uid ? a?.favorites || [] : s.v.favorites,
    badges: unique([...(a?.save.badges || []), ...earned(found)]),
    tasks: found.filter((id) => missionFor(id)),
  }
}
export const statusText = (s: Snapshot) =>
  s.error
    ? '尚未存檔'
    : {
        guest: '已存這台裝置',
        local: '已存這台裝置',
        waiting: '等待同步',
        cloud: '已同步',
        reauth: '需要重新登入',
        error: '同步暫停',
      }[s.status]
export function setPlayer(change: Partial<Snapshot>) {
  snap = { ...snap, ...change }
  subs.forEach((f) => f())
}
function replaceVault(v: Vault, attach = false) {
  if (snap.loaded && v.revision < snap.v.revision) return
  const uid = v.shared || !v.lastUser || !Object.hasOwn(v.accounts, v.lastUser) ? undefined : v.lastUser
  if (snap.loaded && (v.epoch !== snap.v.epoch || uid !== snap.uid)) {
    lastCheck = 0
    retries = 0
    window.clearTimeout(timer)
    try {
      sessionStorage.removeItem('bio-return')
    } catch {}
    setPlayer({ v, uid, busy: false, status: uid ? 'waiting' : 'guest', syncError: undefined })
    if (!attach) window.dispatchEvent(new Event('island-reset'))
  } else {
    const a = uid && v.accounts[uid]
    setPlayer({
      v,
      ...(a && a.pending.length && snap.status === 'cloud' ? { status: 'waiting' as const } : {}),
    })
  }
}
let serial = Promise.resolve()
export function mutate(fn: (s: Vault) => void | Vault, expected = snap.v.epoch, attach = false) {
  const owner = snap.v.lastUser
  async function run() {
    if (!db) {
      if (expected !== snap.v.epoch || snap.v.lastUser !== owner) return
      const base = structuredClone(snap.v),
        v = fn(base) || base
      v.revision++
      replaceVault(v, attach)
      return
    }
    await new Promise<void>((resolve, reject) => {
      const tx = db!.transaction('state', 'readwrite'),
        store = tx.objectStore('state')
      const read = store.get('progress')
      let v: Vault,
        err: unknown,
        updatedHere = false
      read.onsuccess = () => {
        try {
          const previous = (read.result as Vault | undefined) || snap.v
          if (previous.epoch !== expected || previous.lastUser !== owner) {
            v = previous
            return
          }
          updatedHere = true
          const updated = structuredClone(previous)
          v = fn(updated) || updated
          v.revision = previous.revision + 1
          store.put(v, 'progress')
        } catch (e) {
          err = e
          tx.abort()
        }
      }
      tx.oncomplete = () => {
        replaceVault(v, attach && updatedHere)
        if (updatedHere) {
          setPlayer({ error: undefined })
          channel?.postMessage(v.revision)
        }
        resolve()
      }
      tx.onabort = () => reject(err || tx.error || Error('資料無法寫入'))
    })
  }
  const pending = serial.then(run)
  serial = pending.catch((err) => {
    if (err?.name?.includes('Quota') || err instanceof DOMException)
      setPlayer({ error: '本機儲存空間不足，請保留畫面並釋出空間。' })
  })
  return pending
}
async function refresh() {
  await serial
  if (!db) return
  try {
    const tx = db.transaction('state'),
      read = tx.objectStore('state').get('progress')
    await new Promise<void>((resolve, reject) => {
      read.onsuccess = () => {
        if (read.result) replaceVault(read.result)
        resolve()
      }
      read.onerror = () => reject(read.error)
    })
  } catch {
    setPlayer({ error: '無法讀取本機紀錄。' })
  }
}
export async function initStorage() {
  try {
    db = await new Promise<IDBDatabase>((resolve, reject) => {
      const req = indexedDB.open('bio-arcade', 1)
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains('state')) req.result.createObjectStore('state')
      }
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
      req.onblocked = () => reject(Error('請關閉舊分頁'))
    })
    await mutate(() => {})
  } catch {
    db = undefined
    setPlayer({ error: '此瀏覽器無法保留進度，請保持頁面開啟。' })
  }
  try {
    channel = new BroadcastChannel('island-storage')
    channel.onmessage = () => void refresh()
  } catch {}
  const wake = async () => {
    if (document.visibilityState === 'hidden') {
      setPlayer({ locked: true })
      return
    }
    await refresh()
    setPlayer({ locked: false })
    if (
      snap.uid &&
      navigator.onLine &&
      (snap.v.accounts[snap.uid]?.pending.length || Date.now() - lastCheck > 60000)
    )
      void sync()
  }
  window.addEventListener('pageshow', wake)
  document.addEventListener('visibilitychange', wake)
  window.addEventListener('online', () => {
    if (snap.uid) void sync()
  })
  window.addEventListener('offline', () => {
    if (snap.uid) setPlayer({ status: 'waiting' })
  })
  const uid =
    !snap.v.shared && snap.v.lastUser && snap.v.accounts[snap.v.lastUser] ? snap.v.lastUser : undefined
  setPlayer({ loaded: true, uid, status: uid ? 'waiting' : 'guest' })
  if (uid && hasCloud && navigator.onLine) void sync()
  else if (uid && !hasCloud)
    setPlayer({ status: 'error', syncError: '目前版本沒有連線至雲端。進度會保留在這台裝置。' })
}
export async function recordTask(id: string, extra: string[] = [], epoch = snap.v.epoch) {
  if (!missionFor(id) && id !== 'feeding') return
  if (snap.locked || epoch !== snap.v.epoch) throw Error('目前玩家已切換。')
  const uid = snap.uid
  let applied = false
  await mutate((v) => {
    findItems(v, [id, ...extra], uid)
    applied = true
  }, epoch)
  if (!applied || !db) throw Error('發現尚未寫入裝置。')
  if (uid && uid === snap.uid && snap.v.accounts[uid]?.pending.length) {
    if (snap.status !== 'reauth') setPlayer({ status: 'waiting' })
    later()
  }
}
export async function restoreGuestFile(backup: GuestBackup, epoch: string) {
  if (snap.busy || !snap.loaded || snap.locked || snap.uid || snap.v.shared || snap.v.epoch !== epoch) {
    throw Error('玩家狀態已改變，請重新選擇備份檔。')
  }
  let applied = false
  await mutate((v) => {
    mergeGuestFile(v, backup)
    applied = true
  }, epoch)
  if (!applied) throw Error('已換人，請重新選擇備份檔。')
  return Boolean(db)
}

export async function markSeen() {
  const uid = snap.uid
  const prefix = (uid || 'local') + ':'
  await mutate((v) => {
    if (uid === snap.uid)
      v.seen = [
        ...v.seen.filter((key) => !key.startsWith(prefix)),
        ...profile({ ...snap, v }).badges.map((b) => prefix + b),
      ]
  })
}
export const star = (id: string) =>
  mutate((v) => {
    const shelf = v.lastUser ? v.accounts[v.lastUser] : v
    shelf.favorites = addOrRemove(shelf.favorites || [], id)
  })
export const showBadge = (s: Snapshot) =>
  profile(s).badges.some((id) => !s.v.seen.includes((s.uid || 'local') + ':' + id))
export async function switchUser(shared = true) {
  const here = snap.v.epoch
  if (snap.busy) throw Error('正在確認帳號。請稍後再試。')
  setPlayer({ busy: true })
  try {
    await updating
    if (hasCloud && (remote || snap.uid)) {
      try {
        await (await client()).logout()
      } catch {
        throw Error('登出尚未完成。請連線後再換人。')
      }
    }
    await mutate((v) => resetVisitor(v, newId(), shared), here)
  } finally {
    setPlayer({ busy: false })
  }
}
export const hasCloud =
  !portable &&
  !classroom &&
  Boolean(
    import.meta.env.VITE_FIREBASE_API_KEY &&
    import.meta.env.VITE_FIREBASE_PROJECT_ID &&
    import.meta.env.VITE_FIREBASE_APP_ID &&
    import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  )
let remote: typeof import('./cloud') | undefined
const client = async (): Promise<typeof import('./cloud')> => {
  if (!import.meta.env.VITE_FIREBASE_API_KEY || !hasCloud) throw Error('尚未設定雲端服務。')
  return remote ?? (remote = await import('./cloud'))
}
export const accountHint = (uid: string) => remote?.hint(uid) || ''
export const prepareLogin = () => {
  if (hasCloud && navigator.onLine && !snap.v.shared) void client().catch(() => {})
}
let updating: Promise<void> | undefined,
  timer = 0,
  lastCheck = 0,
  retries = 0
const retryDelay = [4500, 18000, 60000]
function later(ms = 800) {
  window.clearTimeout(timer)
  timer = window.setTimeout(() => {
    void sync()
  }, ms)
}
function reason(err: unknown) {
  const code = (err as { code?: string }).code
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request')
    return '已取消登入，這一局可以繼續。'
  if (code === 'auth/popup-blocked') return '瀏覽器擋住了 Google 視窗，請允許彈出視窗或繼續用訪客遊玩。'
  if (code === 'auth/unauthorized-domain' || code === 'auth/operation-not-allowed')
    return '此網站目前無法使用 Google 登入。可以繼續用訪客遊玩。'
  if (code === 'auth/network-request-failed' || code === 'unavailable')
    return '無法連上雲端，進度會先留在這台裝置。'
  if (code === 'permission-denied') return '同步權限未核准，本機存檔已保留。'
  if (code === 'not-found') return '這個帳號的雲端存檔已移除，舊副本不會再上傳。'
  if (code === 'resource-exhausted') return '今日雲端額度已滿，請晚點再試。'
  if (err instanceof Error && /[\u3400-\u9fff]/.test(err.message)) return err.message
  return '暫時無法連線到 Google 或存檔服務。請稍後再試。'
}
export async function signIn() {
  if (!hasCloud || snap.busy || snap.v.shared) return
  if (!db) {
    setPlayer({ syncError: '請先允許這個瀏覽器使用網站儲存空間，以免遺失待同步的發現。' })
    return
  }
  if (!navigator.onLine) {
    setPlayer({ syncError: '第一次登入需要網路，這一局可以繼續。' })
    return
  }
  const epoch = snap.v.epoch,
    prior = snap.uid
  let picked = false
  setPlayer({ busy: true, syncError: undefined })
  try {
    const api = remote || (await client()),
      uid = await api.login()
    picked = true
    if (epoch !== snap.v.epoch) {
      await api.logout()
      return
    }
    if (prior && prior !== uid) throw Error('這個 Google 帳號與原本的存檔不同。請使用原帳號重新登入。')
    if (snap.v.accounts[uid]?.lost) {
      setPlayer({ status: 'error', syncError: '請再次驗證，完成帳號刪除。' })
      return
    }
    const save = await api.start(uid, snap.v.accounts[uid]?.save.generation, newId())
    const repair = await receive(uid, save, epoch, true)
    if (snap.v.epoch !== epoch || snap.v.lastUser !== uid) return
    lastCheck = Date.now()
    picked = false
    const pending = !!snap.v.accounts[uid]?.pending.length
    setPlayer({ uid, status: repair || pending ? 'waiting' : 'cloud' })
    if (pending) later()
    else if (repair) await uploadCorrection(uid, epoch)
  } catch (e) {
    if (picked) await remote?.logout().catch(() => {})
    if (snap.v.epoch === epoch) setPlayer({ syncError: reason(e), status: snap.uid ? 'reauth' : 'guest' })
  } finally {
    setPlayer({ busy: false })
  }
}
export async function mergeVisitor() {
  const uid = snap.uid
  if (!uid || snap.busy || snap.v.shared || snap.v.claim) return
  await mutate((v) => {
    claimGuest(v, uid)
  })
  if (snap.uid !== uid) return
  setPlayer({ status: 'waiting' })
  await sync()
  if (
    snap.uid === uid &&
    getPlayer().v.claim?.uid === uid &&
    snap.status === 'waiting' &&
    !retries &&
    navigator.onLine
  )
    later()
}
async function receive(uid: string, r: Save, epoch: string, attach = false) {
  let repair = false
  await mutate(
    (v) => {
      if (!attach && v.lastUser !== uid) return
      repair = acceptCloud(v, uid, r)
      if (attach) v.lastUser = uid
    },
    epoch,
    attach,
  )
  return repair
}
async function uploadCorrection(uid: string, epoch: string) {
  if (snap.uid !== uid || snap.v.epoch !== epoch) return
  const a = snap.v.accounts[uid]
  if (!a || a.lost) return
  const r = await (await client()).syncProfile(uid, a.save, [], true)
  await receive(uid, r, epoch)
  if (snap.uid === uid && snap.v.epoch === epoch) {
    const pending = snap.v.accounts[uid].pending.length
    setPlayer({ status: pending ? 'waiting' : 'cloud' })
    if (pending) later()
  }
}
export async function sync() {
  if (updating) return updating
  if (!hasCloud || !snap.uid || snap.v.shared || snap.busy) return
  if (snap.v.accounts[snap.uid]?.lost) {
    setPlayer({ status: 'error', syncError: '雲端進度已刪除。請再次驗證，完成帳號刪除。' })
    return
  }
  window.clearTimeout(timer)
  if (!navigator.onLine) {
    setPlayer({ status: 'waiting' })
    return
  }
  const uid = snap.uid,
    epoch = snap.v.epoch
  const same = () => snap.uid === uid && snap.v.epoch === epoch
  async function go() {
    try {
      const api = await client()
      if (!(await api.isUser(uid!))) {
        if (same()) setPlayer({ status: 'reauth' })
        return
      }
      const a = snap.v.accounts[uid!]
      if (!a || a.lost || !same()) return
      const server = await api.syncProfile(uid!, a.save, a.pending)
      if (!same()) return
      const repair = await receive(uid!, server, epoch)
      if (!same()) return
      if (repair) await uploadCorrection(uid!, epoch)
      if (!same()) return
      lastCheck = Date.now()
      retries = 0
      const pending = snap.v.accounts[uid!].pending.length
      setPlayer({ status: pending ? 'waiting' : 'cloud', syncError: undefined })
      if (pending) later()
    } catch (e) {
      if (!same()) return
      const code = (e as { code?: string }).code || ''
      const retry =
        navigator.onLine &&
        snap.v.accounts[uid!]?.pending.length &&
        retries < retryDelay.length &&
        [
          'auth/network-request-failed',
          'unavailable',
          'aborted',
          'deadline-exceeded',
          'unknown',
          'internal',
        ].includes(code)
      if (retry) {
        setPlayer({ status: 'waiting', syncError: '雲端尚未確認，進度保存在本機，稍後會自動重試。' })
        later(retryDelay[retries++])
      } else
        setPlayer({
          status: (e as Error).message === '請重新登入。' || code === 'unauthenticated' ? 'reauth' : 'error',
          syncError: reason(e),
        })
    }
  }
  updating = go().finally(() => {
    updating = undefined
  })
  return updating
}
export async function signOut(drop = false) {
  const uid = snap.uid,
    epoch = snap.v.epoch
  if (!uid || snap.busy) return
  if (!drop) await sync()
  if (!drop && (snap.v.accounts[uid]?.pending.length || snap.v.claim?.uid === uid))
    throw Error('還有待同步的發現。')
  setPlayer({ busy: true })
  try {
    if (hasCloud) await (await client()).logout()
    if (snap.uid !== uid || snap.v.epoch !== epoch) return
    await mutate((v) => {
      if (!drop && (v.accounts[uid]?.pending.length || v.claim?.uid === uid))
        throw Error('另一個分頁有新的發現。請回到原帳號同步。')
      delete v.lastUser
      v.epoch = newId()
      if (drop) {
        delete v.accounts[uid]
        if (v.claim?.uid === uid) delete v.claim
        v.seen = v.seen.filter((s) => !s.startsWith(uid + ':'))
      }
    }, epoch)
  } finally {
    setPlayer({ busy: false })
  }
}
export async function eraseAccount() {
  const uid = snap.uid
  if (!uid || !hasCloud || !navigator.onLine) throw Error('請連上網路後再刪除。')
  const epoch = snap.v.epoch
  setPlayer({ busy: true })
  try {
    await updating
    const api = await client()
    if (!(await api.isUser(uid))) throw Error('請重新登入。')
    await api.erase(uid, async () => {
      await mutate((v) => {
        if (v.accounts[uid]) v.accounts[uid].lost = true
      }, epoch)
    })
    await mutate((v) => {
      delete v.accounts[uid]
      delete v.lastUser
      v.epoch = newId()
      if (v.claim?.uid === uid) delete v.claim
      v.seen = v.seen.filter((s) => !s.startsWith(uid + ':'))
    }, epoch)
  } catch (e) {
    if (snap.v.accounts[uid]?.lost) setPlayer({ status: 'error', syncError: reason(e) })
    throw Error(reason(e))
  } finally {
    setPlayer({ busy: false })
  }
}
