import { games } from './catalog'
import { allFinds, discovered, earned } from '../content/field'
import { findItems, normalize, type Vault } from './progress'
import { unique } from './math'

export const MAX_GUEST_BYTES = 16384
const kind = 'tw.science-island.guest'
const ids = games.map((g) => g.id)
export type GuestBackup = { found: string[]; favorites: string[] }

// The whole profile and its account identifiers must never leave the device.
export function guestFile(v: Vault) {
  if (v.shared || v.lastUser) throw Error('請在個人裝置的訪客模式備份。')
  return JSON.stringify({
    kind,
    version: 1,
    found: normalize(v.guest),
    favorites: unique(v.favorites).filter((id) => ids.includes(id)),
  })
}

export function readGuestFile(text: string): GuestBackup {
  const error = () => Error('這份檔案不是可用的自然探險島備份。請選擇之前下載的 JSON 檔。')
  if (text.length > MAX_GUEST_BYTES) throw error()
  let data: unknown
  try {
    data = JSON.parse(text)
  } catch {
    throw error()
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) throw error()
  const d = data as Record<string, unknown>
  if (d.kind !== kind) throw error()
  if (d.version !== 1) throw Error('備份格式不同，請確認兩台裝置使用相同版本。')
  if (Object.keys(d).length !== 4) throw error()
  function check(list: unknown, valid: string[]) {
    if (
      !Array.isArray(list) ||
      list.length > valid.length ||
      !list.every((x) => typeof x === 'string' && valid.includes(x))
    )
      throw error()
    return unique<string>(list)
  }
  const found = check(d.found, allFinds),
    favorites = check(d.favorites, ids)
  if (!found.length && !favorites.length) throw Error('這份備份沒有發現或收藏。')
  return { found, favorites }
}
export function previewGuestFile(v: Vault, backup: GuestBackup) {
  const more = backup.found.filter((x) => !v.guest.includes(x))
  const favorites = backup.favorites.filter((x) => !v.favorites.includes(x))
  const after = unique([...v.guest, ...more])
  return {
    more: more.length,
    favorites: favorites.length,
    cards: discovered(after).length - discovered(v.guest).length,
    badges: earned(after).length - earned(v.guest).length,
  }
}
export function mergeGuestFile(v: Vault, data: GuestBackup) {
  if (v.shared || v.lastUser) throw Error('只能把備份合併到目前的個人訪客紀錄。')
  findItems(v, data.found)
  v.favorites = unique([...v.favorites, ...data.favorites.filter((id) => ids.includes(id))])
}
