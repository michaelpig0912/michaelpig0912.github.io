import assert from 'node:assert/strict'
import { test } from 'node:test'
import { orbitPreview, liftState, parkPath } from '../src/lib/motion'
test('預覽在首次逃逸或撞擊時停止，圓軌道繞完一週', () => {
  for (const [r, v] of [
    [4, 6],
    [9, 4],
    [16, 3],
    [25, 2],
  ]) {
    const mu = r * v * v
    const p = orbitPreview(mu, r, v, r)
    assert.equal(p.points.length, 73)
    assert.equal(p.result, '一周完成')
    for (const [x, y] of p.points) assert.ok(Math.abs(Math.hypot(x - 330, y - 175) - 114) < 1e-5)
    assert.equal(orbitPreview(mu, r, 1, r).result, '碰到行星')
  }
  const escaped = orbitPreview(144, 9, 6, 9)
  assert.equal(escaped.result, '已逃逸')
  assert.ok(escaped.points.length < 36)
})
test('馬達超時則提升不足，行程和速率相符', () => {
  assert.equal(liftState(12, 3, 1, 4, 16).height, 4 / 3)
  assert.equal(liftState(12, 3, 3, 4, 16).height, 4)
  assert.equal(liftState(12, 3, 3, 4, 8).height, 2)
})
test('煞車位置及各幀能量守恆，不讓靜止的車子滑過平台', () => {
  for (const [height, rise] of [
    [6, 3],
    [9, 4],
    [8, 4],
    [10, 5],
  ]) {
    for (let i = 0; i <= 14; i++) {
      const track = parkPath(height, rise, i, true).track,
        end = track.at(-1)!
      assert.equal(Math.sign(end.p - 1), Math.sign(2 * (height - rise) - i))
      assert.equal(end.k === 0, i >= 2 * (height - rise))
      for (const p of track) assert.ok(Math.abs(p.h * 100 + p.k + p.l - height * 100) < 1e-7)
    }
  }
  for (let h = 1; h < 13; h++) {
    const a = parkPath(h, 12, 0, false).track.at(-1)!
    assert.ok(a.p <= 0.77 && a.k === 0)
  }
})
