import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  acceptCloud,
  claimGuest,
  findItems,
  initialVault,
  mergeSave,
  resetVisitor,
} from '../src/lib/progress'
import { allFinds, discovered, earned, entries, medals } from '../src/content/field'
const a = 'teacher-free',
  b = 'visitor-two'
test('同帳號多裝置以發現代碼聯集，順序無關且重試不會重領', () => {
  const one = mergeSave(a, { found: ['A02d', 'A02d', 'A02a'] }),
    two = mergeSave(a, { found: ['B14a', 'A02a'] })
  const first = mergeSave(a, one, two),
    second = mergeSave(a, two, one, one)
  assert.deepEqual([...first.found].sort(), [...second.found].sort())
  assert.deepEqual(first.badges.sort(), second.badges.sort())
  assert.deepEqual(first.found, ['A02d', 'A02a', 'B14a'])
  assert.equal(first.badges.filter((v) => v === 'again').length, 1)
  assert.equal(discovered(first.found).filter((v) => v.id === 'daphnia').length, 1)
  assert.throws(() => mergeSave(a, one, mergeSave(b)))
})
test('同意合併後斷線，訪客紀錄只屬於已確認的帳號，雲端確認前保留待傳狀態', () => {
  const v = initialVault('first')
  findItems(v, ['A02d', 'A01a', 'unexpected', 'A02d'])
  acceptCloud(v, 'anne', mergeSave(a, { found: ['B14a', 'A01a'] }))
  acceptCloud(v, 'beth', mergeSave(b))
  claimGuest(v, 'anne')
  assert.deepEqual(v.guest, [])
  assert.deepEqual(v.accounts.anne.pending, ['A02d'])
  assert.ok(v.accounts.anne.save.badges.includes('again'))
  assert.deepEqual(v.claim?.items, ['A02d', 'A01a'])
  // A new guest entry and a new offline discovery must both survive an older read.
  findItems(v, ['B17b'])
  findItems(v, ['A08b'], 'anne')
  assert.throws(() => claimGuest(v, 'beth'))
  acceptCloud(v, 'beth', mergeSave(b, { found: ['A02d'] }))
  assert.equal(v.claim?.uid, 'anne')
  const snapshot = mergeSave(a, { found: ['B14a', 'A01a', 'A02d', 'B12a'] })
  acceptCloud(v, 'anne', snapshot)
  assert.equal(v.claim, undefined)
  assert.deepEqual(v.accounts.anne.pending, ['A08b'])
  assert.deepEqual(v.guest, ['B17b'])
  assert.ok(v.accounts.anne.save.found.includes('B12a'))
  assert.deepEqual(v.accounts.beth.save.found, ['A02d'])
})
test('清空共用平板要保留版本排序，清掉訪客、個人副本、收藏和待傳紀錄', () => {
  const v = initialVault('before')
  acceptCloud(v, 'anne', mergeSave(a))
  v.lastUser = 'anne'
  v.favorites = ['A02']
  v.revision = 90
  v.seen = ['x']
  v.guest = ['A01a']
  claimGuest(v, 'anne')
  const after = resetVisitor(v, 'after', true)
  assert.deepEqual(after, { ...initialVault('after'), shared: true, revision: 90 })
  assert.throws(() => claimGuest(after, 'anne'))
  assert.notEqual(after.epoch, v.epoch)
})
test('伺服器世代變更或帳號刪除後不再接收舊存檔。未知代碼不覆寫', () => {
  const v = initialVault('first')
  const future = mergeSave(a, { found: ['B20a', 'C01x'], badges: ['later'] })
  acceptCloud(v, 'anne', future)
  findItems(v, ['A02a'], 'anne')
  assert.ok(v.accounts.anne.save.found.includes('C01x'))
  assert.ok(v.accounts.anne.save.badges.includes('later'))
  const original = structuredClone(v)
  assert.throws(() => acceptCloud(v, 'anne', mergeSave(b)))
  assert.throws(() => acceptCloud(v, 'anne', { ...future, schema: 2 as 1 }))
  assert.deepEqual(v, original)
  v.accounts.anne.lost = true
  assert.throws(() => acceptCloud(v, 'anne', future))
  assert.throws(() => findItems(v, ['A02b'], 'anne'))
})
test('全年圖鑑與所有成就可解鎖。第一次觀察和跨遊戲隱藏成就分開', () => {
  assert.deepEqual(earned([]), [])
  assert.ok(!earned(['A02d']).includes('again'))
  assert.ok(earned(['A02d', 'feeding']).includes('again'))
  assert.equal(discovered(allFinds).length, entries.length)
  assert.deepEqual(earned(allFinds).sort(), medals.map((m) => m.id).sort())
})
