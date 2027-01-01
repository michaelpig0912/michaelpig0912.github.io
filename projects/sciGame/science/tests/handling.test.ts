import { test } from 'node:test'
import assert from 'node:assert/strict'
import { floorOrders, slideBox, hydraulic } from '../src/model/handling'
test('D12a 四種目標，用相同的 0.2 秒時格與完整控制範圍尋找可過關的停車位置', () => {
  for (const goal of floorOrders) {
    const hits = []
    for (const r of [2, 4, 6])
      for (let f = 1; f <= 12; f++) {
        const { x, speed } = slideBox(f, r, Math.ceil(slideBox(f, r, 0).end * 5) / 5)
        if (Math.abs(x - goal) <= 0.3 && speed < 0.0001) hits.push({ f, r })
      }
    assert(hits.length > 0, '沒有可行操作 ' + goal)
  }
  assert.equal(slideBox(3, 2, 1).friction, 3)
  assert.equal(slideBox(3, 2, 2).friction, 0)
})
test('D12b 推力不足不能移動，小活塞行程對應大活塞排量，所有貨物皆可到達', () => {
  for (let n = 0; n < 4; n++) {
    const weight = 200 + 40 * n
    let count = 0
    for (const r of [2, 4, 5, 8])
      for (let f = 0; f <= weight / 5; f++)
        for (let s = 0; s <= 60; s++) {
          const p = hydraulic(r, weight, f, s)
          if (p.capacity < weight) assert.equal(p.actual, 0)
          assert(Math.abs(p.actual - r * p.height) < 1e-9)
          if (p.height === 8 + n) count++
        }
    assert(count > 0)
  }
})
