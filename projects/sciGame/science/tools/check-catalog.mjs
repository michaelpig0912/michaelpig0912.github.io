import { strict as assert } from 'node:assert'
import { access, readFile, readdir, stat } from 'node:fs/promises'
import {
  games,
  units,
  allMissions,
  picks,
  fromCode,
  directCode,
  playLink,
  defaultMission,
} from '../src/lib/catalog.ts'
import { entries, allFinds, medals, earned, discovered } from '../src/content/field.ts'
const standards = JSON.parse(await readFile('src/content/standards.json', 'utf8'))
const rules = await readFile('firestore.rules', 'utf8')
const files = (await readdir('tests')).filter((n) => n.endsWith('.spec.ts'))
const checked = (await Promise.all(files.map((n) => readFile('tests/' + n, 'utf8')))).join('\n')
const ids = allMissions.map((m) => m.id)
assert.equal(units.length, 39)
assert.equal(new Set(units.map((u) => u.id)).size, 39)
assert.equal(games.length, 92)
assert.equal(allMissions.length, 269)
assert.equal(new Set(ids).size, 269)
assert.equal(Object.keys(standards).length, 226)
assert.equal(entries.length, 93)
assert.equal(medals.length, 27)
assert.deepEqual([...picks].sort(), games.map((g) => g.id).sort())
assert.deepEqual(earned([]), [])
assert.equal(discovered(ids).length, entries.length)
assert.equal(earned(allFinds).length, medals.length)
for (const [term, n, m] of [
  ['A', 18, 51],
  ['B', 20, 56],
  ['C', 12, 36],
  ['D', 12, 36],
  ['E', 12, 36],
  ['F', 12, 36],
  ['X', 6, 18],
]) {
  assert.equal(games.filter((g) => g.id.startsWith(term)).length, n)
  assert.equal(ids.filter((id) => id.startsWith(term)).length, m)
}
for (const u of units) {
  assert.ok(
    games.some((g) => g.unit === u.id),
    u.name,
  )
  assert.ok(u.teacher && u.keys && u.name && u.short, u.id)
}
const known = new Set(['探究', '課堂', '尺度', '跨科', '延伸', ...Object.keys(standards)])
for (const g of games) {
  assert.ok(
    units.some((u) => u.id === g.unit),
    g.id,
  )
  assert.equal(g.id[0], g.unit[0])
  assert.ok(g.missions.map((m) => m.id).includes(defaultMission(g)), g.name)
  assert.ok(g.name && g.tease && g.tag && g.pause && g.story && g.minutes, g.id)
  await access('src/games/' + g.id + '.tsx')
  for (const suffix of ['.webp', '-min.webp'])
    assert.ok((await stat('public/art/' + g.id + suffix)).size > 1000, g.id)
  for (const [i, m] of g.missions.entries()) {
    assert.equal(m.id, g.id + String.fromCharCode(97 + i))
    assert.ok(m.name && m.how && m.check && m.codes.length, m.id)
    assert.ok(
      m.codes.every((c) => known.has(c)),
      'unknown label on ' + m.id,
    )
    assert.ok(checked.includes(m.id), 'no playthrough for ' + m.id)
    for (const n of [1, 2, 99999]) assert.equal(fromCode(directCode(m.id, n)), playLink(m.id, n))
  }
}
for (const code of Object.keys(standards))
  assert.ok(
    allMissions.some((m) => m.codes.includes(code)),
    code,
  )
for (const [key, values] of [
  ['found', allFinds],
  ['badges', medals.map((m) => m.id)],
]) {
  const rule = rules.split('x.' + key + '.hasOnly([')[1].split('])')[0]
  const names = Array.from(rule.matchAll(/'([^']+)'/g), (m) => m[1])
  assert.deepEqual(names.sort(), [...values].sort(), 'rule list differs for ' + key)
  assert.ok(rules.includes('x.' + key + '.size() <= ' + values.length))
}
for (const e of entries) assert.ok(e.name && e.note && e.hint && e.tasks.every((id) => ids.includes(id)))
console.log(
  '39 單元，92 款，269 個任務，226 個課綱條目，93 張圖鑑，27 項成就。編號、測試清單、插圖和存檔規則一致。',
)
