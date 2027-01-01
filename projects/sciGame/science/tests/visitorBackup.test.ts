import { test } from 'node:test'
import assert from 'node:assert/strict'
import { allFinds, earned, discovered } from '../src/content/field'
import { games } from '../src/lib/catalog'
import { initialVault, mergeSave } from '../src/lib/progress'
import {
  guestFile,
  readGuestFile,
  mergeGuestFile,
  previewGuestFile,
  MAX_GUEST_BYTES,
} from '../src/lib/visitorBackup'

test('備份只包含訪客發現和收藏，全部收集完仍能帶走', () => {
  const v = initialVault('private-local-state')
  v.accounts['a-user'] = { save: mergeSave('account-generation', { found: ['A01a'] }), pending: ['A01a'] }
  v.guest = ['A02d', 'calm', 'calm', 'unknown-code']
  v.favorites = ['A02', 'A02', 'bad-id']
  const raw = guestFile(v)
  assert.deepEqual(JSON.parse(raw), {
    kind: 'tw.science-island.guest',
    version: 1,
    found: ['A02d', 'calm'],
    favorites: ['A02'],
  })
  v.guest = allFinds
  v.favorites = games.map((g) => g.id)
  const full = guestFile(v)
  assert.ok(Buffer.byteLength(full) < MAX_GUEST_BYTES)
  const restored = initialVault('new')
  const data = readGuestFile(full)
  mergeGuestFile(restored, data)
  assert.deepEqual(restored.guest, allFinds)
  assert.deepEqual(restored.favorites, v.favorites)
  assert.equal(discovered(restored.guest).length, 93)
  assert.equal(earned(restored.guest).length, 27)
})
test('預覽和取消均無寫入，合併保留原有發現且重複匯入安全', () => {
  const v = initialVault('keep')
  v.guest = ['A02d']
  v.favorites = ['B01']
  const original = structuredClone(v)
  const proposal = { found: ['A01a', 'A02d'], favorites: ['A01', 'B01'] }
  const delta = previewGuestFile(v, proposal)
  assert.deepEqual(v, original)
  assert.equal(delta.more, 1)
  assert.equal(delta.favorites, 1)
  mergeGuestFile(v, proposal)
  assert.equal(discovered(v.guest).length - discovered(original.guest).length, delta.cards)
  assert.equal(earned(v.guest).length - earned(original.guest).length, delta.badges)
  assert.deepEqual(v.guest, ['A02d', 'A01a'])
  assert.deepEqual(v.favorites, ['B01', 'A01'])
  const snapshot = structuredClone(v)
  mergeGuestFile(v, proposal)
  assert.deepEqual(v, snapshot)
  assert.deepEqual(previewGuestFile(v, proposal), { more: 0, favorites: 0, cards: 0, badges: 0 })
})
test('備份格式、版本、大小、欄位與有效代碼均有檢查', () => {
  const v = initialVault('source')
  v.guest = ['A02a']
  const raw = guestFile(v)
  const capture = JSON.parse(raw)
  for (const body of [
    '',
    '[]',
    'null',
    '{}',
    raw + ' '.repeat(MAX_GUEST_BYTES),
    ...[
      { version: 2 },
      { kind: 'student' },
      { found: [] },
      { found: [null] },
      { found: ['A02e'] },
      { badges: ['hello'] },
      { favorites: [{}] },
      { uid: 'nobody' },
      { favorites: ['A02a'] },
      { found: Array(700).fill('A02a') },
    ].map((x) => JSON.stringify({ ...capture, ...x })),
  ]) {
    assert.throws(() => readGuestFile(body))
  }
})
test('共用或登入狀態拒絕備份和匯入', () => {
  for (const mode of [{ lastUser: 'other' }, { shared: true }]) {
    const v = { ...initialVault('private'), ...mode }
    assert.throws(() => guestFile(v))
    assert.throws(() => mergeGuestFile(v, { found: ['A02d'], favorites: ['A01'] }))
    assert.equal(v.guest.length, 0)
    assert.equal(v.favorites.length, 0)
  }
})
