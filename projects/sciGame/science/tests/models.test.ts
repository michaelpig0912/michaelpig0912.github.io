import { test } from 'node:test'
import assert from 'node:assert/strict'
import { dayAfter, lost, runDays, compare, used, stop } from '../src/model/pond'
import { grow, root, status, Way } from '../src/model/sprout'
import { swarm, disperse, left, volume } from '../src/model/diffusion'
import { canSurvive } from '../src/model/leaf'
import { runTrack } from '../src/model/relay'
import { cross, peaBatch, possibleTypes } from '../src/model/genes'
test('水蚤警報及早移魚有效，錯過時機則水蚤先掉出存續區間', () => {
  assert.equal(lost(runDays(0)), 1)
  assert.equal(lost(runDays(0, { 0: -1 })), -1)
  assert.equal(lost(runDays(0, { 3: -1 })), 1)
  assert.equal(lost(runDays(1)), -1)
  assert.throws(() => runDays(1, { 1: -1, 2: -1 }))
  assert.equal(compare(runDays(0, { 2: -1 }), runDays(0)).valid, true)
})
test('陰雨局要保留第二次調整。改掉一個決定時其他天的天氣一致', () => {
  const base = runDays(2),
    early = runDays(2, { 0: 1 }),
    good = runDays(2, { 0: 1, 7: -1 })
  assert.equal(lost(base), 0)
  assert.equal(lost(early), 1)
  assert.equal(lost(good), -1)
  assert.equal(compare(good, early).valid, true)
  assert.equal(compare(good, base).valid, false)
  assert.equal(used(good.slice(0, 8)), 1)
  let replay = good.slice(0, 8)
  while (!stop(replay)) replay = dayAfter(replay, 2)
  assert.deepEqual(replay, early)
  assert.throws(() => runDays(2, { 0: -1 }))
})
test('幼苗先受光再轉彎，舊莖不動，兩座關卡都能在四次換燈內走完', () => {
  const routes: Way[][] = [
    [-1, -1, 1, 1, 1, 1, -1, -1, 0, 0],
    [0, 1, 1, -1, -1, -1, -1, 1, 1, 0, 0],
  ]
  assert.equal(grow(root, 1).x, 0)
  assert.equal(status(0, 3, 0), 'gate')
  routes.forEach((r, m) => {
    let current = root
    r.forEach((l, i) => {
      current = grow(current, l)
      assert.equal(status(current.x, i + 1, m), i === r.length - 1 ? 'win' : 'growing')
    })
    assert.equal(current.changes, 4)
    assert.equal(root.lag, 0)
  })
})
test('擴散在隔板關起時不穿越，打開後混合，分子總數維持不變', () => {
  for (const seed of [1, 2, 3, 4, 7, 27, 100, 2089, 69738]) {
    let dots = swarm(seed),
      initial = left(dots)
    for (let t = 0; t < 15; t++) dots = disperse(dots, seed, t, false)
    assert.equal(left(dots), initial)
    let closest = 20,
      cross = 0
    for (let t = 15; t < 220; t++) {
      const next = disperse(dots, seed, t, true)
      assert.equal(next.length, 40)
      closest = Math.min(closest, Math.abs(left(next) - 20))
      if (t >= 135) cross += Number(left(dots) !== left(next))
      dots = next
    }
    assert.ok(closest <= 3)
    assert.ok(cross > 2)
  }
  assert.ok(volume(20, false) > volume(20, true))
  assert.ok(volume(80, true) < 1)
})
test('氣孔不同天氣可用不同排程，持續全開或全關都無法撐到明早', () => {
  const winning = [0, 1, 2].map((id) => {
    const good = []
    for (let i = 0; i < 729; i++) {
      const xs = Array.from({ length: 6 }, (_, n) => Math.floor(i / 3 ** n) % 3)
      if (canSurvive(id, xs)) good.push(i)
    }
    assert.ok(good.length > 1)
    assert.ok(!good.includes(0) && !good.includes(728))
    return good
  })
  assert.equal(winning[0].filter((k) => winning[1].includes(k) && winning[2].includes(k)).length, 0)
  assert.notDeepEqual(winning[0], winning[1])
  assert.notDeepEqual(winning[1], winning[2])
})
test('賽道需按天氣調整，風道在潮濕環境的效果有限', () => {
  const breeze = [3, 3, 3, 0, 0, 0],
    blocks = [0, 4, 4, 0, 0, 0]
  assert.ok(runTrack(0, [3, 1, 1, 0, 0, 0]).ok)
  assert.ok(runTrack(1, [2, 1, 1, 0, 0, 0]).ok)
  assert.ok(runTrack(2, blocks).ok)
  assert.equal(runTrack(1, breeze).ok, false)
  for (const i of [0, 1, 2]) assert.equal(runTrack(i, [0, 0, 0, 0, 0, 0]).ok, false)
})
test('豌豆四格機率、小袋波動、血型組合不遺漏', () => {
  assert.deepEqual(cross('Yy', 'Yy'), ['YY', 'Yy', 'Yy', 'yy'])
  const batch = peaBatch(1, 0, 20000)
  assert.ok(Math.abs(batch.filter(Boolean).length / 20000 - 0.25) < 0.02)
  assert.notDeepEqual(peaBatch(14, 0), peaBatch(14, 1))
  assert.deepEqual(peaBatch(14, 1), peaBatch(14, 1))
  assert.deepEqual(possibleTypes('AO', 'BO').sort(), ['A', 'AB', 'B', 'O'])
  assert.deepEqual(possibleTypes('AA', 'OO'), ['A'])
  assert.deepEqual(possibleTypes('AO', 'OO'), ['A', 'O'])
})

import { fishery } from '../src/model/fishery'
import { feedstock, energyMix } from '../src/model/power'
import { rain, street, filterWater } from '../src/model/campus'
import { stopover } from '../src/model/seasons'
test('漁場的三項門檻都影響過關，每年顯示漁獲加總與曲線一致', () => {
  for (const scarce of [true, false]) {
    const failedAlone = new Set<number>()
    let ok = 0
    for (let quota = 5; quota <= 35; quota += 5)
      for (const rest of [true, false])
        for (let cover = 0; cover <= 4; cover++) {
          const r = fishery(scarce, quota, rest, cover)
          const failures = r.target.map((v, i) => (r.series[i][5] < v ? i : -1)).filter((i) => i >= 0)
          if (failures.length === 1) failedAlone.add(failures[0])
          if (r.feasible) ok++
          assert.equal(r.feasible, failures.length === 0)
          r.series[1].forEach((v, i) =>
            assert.equal(
              v,
              r.take.slice(0, i + 1).reduce((a, b) => a + b, 0),
            ),
          )
          assert.ok(r.series[0].every((n) => n >= 0 && n <= 100))
        }
    assert.ok(ok >= 2)
    assert.deepEqual([...failedAlone].sort(), [0, 1, 2])
  }
})
test('坡地水量守恆，兩道門檻都有效，三棵樹有多種解但不能照搬', () => {
  const sets = [0, 1].map((slope) => {
    const wins = []
    let onlyRunoff = false,
      onlySoil = false
    for (let a = 0; a < 4; a++)
      for (let b = a + 1; b < 5; b++)
        for (let c = b + 1; c < 6; c++) {
          const trees = [a, b, c],
            r = rain(slope, trees),
            storm = rain(slope, trees, true)
          if (r.ok) wins.push(trees.join(''))
          if (r.runoff <= r.limit && r.soil > r.soilLimit) onlyRunoff = true
          if (r.runoff > r.limit && r.soil <= r.soilLimit) onlySoil = true
          for (const s of [r, storm]) assert.equal(s.runoff + s.infiltration, s.total)
          assert.equal(storm.ok, false)
        }
    assert.ok(wins.length > 1 && onlyRunoff && onlySoil)
    return wins
  })
  assert.ok(sets[0].every((v) => !sets[1].includes(v)))
})
test('太陽西移時換位置，換來水時要換設施，超載時需要源頭減量', () => {
  for (const i of [0, 1]) {
    const j = i ? 3 : 0
    assert.equal(street(!!i, j, j).ok, true)
    assert.equal(street(!i, j, j).ok, false)
    assert.equal(filterWater(false, [i], i).ok, true)
    assert.equal(filterWater(false, [1 - i], i).ok, false)
  }
  for (const a of [[], [0], [1], [0, 1]]) {
    assert.equal(filterWater(false, a).ok, a.length === 2)
    const w = filterWater(true, a)
    assert.equal(w.ok, false)
    assert.equal(w.out[2], w.raw[2])
    assert.equal(filterWater(true, [...a, 2]).ok, a.length === 2)
  }
})
test('候鳥八種局面都能通關，調整日期無法彌補食物和停棲日錯開', () => {
  for (let seed = 1; seed <= 8; seed++) {
    const first = new Set<number>(),
      all = new Set<number>()
    for (let site = 0; site < 2; site++)
      for (let start = 1; start <= 19; start++) {
        const r = stopover(seed, site, start)
        if (r.first) first.add(site)
        if (r.ok) all.add(site)
        for (const year of r.records)
          assert.ok(year.meals.every((d) => year.available.includes(d) && d >= start && d < start + 6))
      }
    assert.equal(first.size, 1)
    assert.equal(all.size, 1)
    assert.notDeepEqual(first, all)
  }
})
test('原料運距確實會超標，供電的兩種情境各有多解且需要換方案', () => {
  const sets = [0, 1].map((year) => {
    let ok = 0,
      transport = 0
    const wins = []
    for (let a = 0; a <= 4; a++)
      for (let b = 0; b <= 4; b++)
        for (let c = 0; c <= 4; c++) {
          const r = feedstock(year, [a, b, c])
          if (r.ok) ok++
          else if (r.over < 0 && r.tons === 18 && r.transport > 150) transport++
          for (let d = 0; d <= 4; d++) {
            const p = [a, b, c, d]
            if (a <= 3 && energyMix(year, p).feasible) wins.push(p.join(''))
          }
        }
    assert.ok(ok > 1 && transport > 0)
    assert.ok(wins.length > 1)
    return wins
  })
  assert.ok(sets[0].every((v) => !sets[1].includes(v)))
})
