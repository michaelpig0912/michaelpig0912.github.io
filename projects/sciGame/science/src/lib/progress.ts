import { allFinds, earned } from '../content/field'
import { unique } from './math'
export interface Save {
  schema: 1
  generation: string
  found: string[]
  badges: string[]
}
export type Claim = { uid: string; generation: string; items: string[] }
export interface LocalAccount {
  save: Save
  pending: string[]
  lost?: boolean
  favorites?: string[]
}
export interface Vault {
  revision: number
  epoch: string
  shared: boolean
  guest: string[]
  claim?: Claim
  accounts: Record<string, LocalAccount>
  favorites: string[]
  seen: string[]
  lastUser?: string
}
export const initialVault = (epoch: string): Vault => ({
  revision: 0,
  epoch,
  shared: false,
  guest: [],
  accounts: {},
  favorites: [],
  seen: [],
})
export const normalize = (f: string[]) => unique(f).filter((k) => allFinds.includes(k))
export function mergeSave(generation: string, ...sources: Array<Partial<Save> | undefined>): Save {
  for (const s of sources)
    if (s?.generation && s.generation !== generation) throw Error('這份存檔已在其他裝置重設。')
  const found = unique(sources.flatMap((s) => s?.found || []))
  const badges = unique([...sources.flatMap((s) => s?.badges || []), ...earned(found)])
  return { schema: 1, generation, found, badges }
}
export function findItems(v: Vault, items: string[], uid?: string) {
  const add = normalize(items)
  if (!uid) {
    v.guest = unique([...v.guest, ...add])
    return
  }
  const a = v.accounts[uid]
  if (!a || a.lost) throw Error('請先確認帳號狀態。')
  const delta = add.filter((id) => !a.save.found.includes(id))
  a.pending = unique([...a.pending, ...delta])
  a.save = mergeSave(a.save.generation, a.save, { found: delta })
}
export function claimGuest(v: Vault, uid: string) {
  const a = v.accounts[uid]
  if (!a || a.lost || v.shared || v.claim) throw Error('另一筆合併還沒確認。')
  v.claim = { uid, generation: a.save.generation, items: [...v.guest] }
  v.guest = []
  findItems(v, v.claim.items, uid)
}
export function acceptCloud(v: Vault, uid: string, remote: Save) {
  if (
    remote.schema !== 1 ||
    !Array.isArray(remote.found) ||
    !Array.isArray(remote.badges) ||
    !remote.generation ||
    !remote.found.every((x) => typeof x === 'string') ||
    !remote.badges.every((x) => typeof x === 'string')
  )
    throw Error('存檔需要新版遊戲。')
  const here = v.accounts[uid]
  if (here?.lost) throw Error('刪除程序尚未完成。請回到帳號頁完成刪除。')
  const save = mergeSave(remote.generation, remote, here?.save)
  const pending = save.found.filter((id) => !remote.found.includes(id))
  v.accounts[uid] = { save, pending, favorites: here?.favorites || [] }
  if (
    v.claim?.uid === uid &&
    v.claim.generation === save.generation &&
    v.claim.items.every((id) => remote.found.includes(id))
  )
    delete v.claim
  return save.badges.some((m) => !remote.badges.includes(m))
}
export function resetVisitor(v: Vault, epoch: string, shared: boolean) {
  const next = initialVault(epoch)
  next.shared = shared
  next.revision = v.revision
  return next
}
