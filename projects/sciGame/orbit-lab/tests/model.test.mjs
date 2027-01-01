// Run with node --test orbit-lab/tests/model.test.mjs. No camera or DOM required.
import assert from 'node:assert/strict'
import test from 'node:test'
import {calculate, cameraBodies, cover, layout, phaseIndex, solarSlope, videoRect} from '../web/model.js'

const pi = Math.PI
const rad = degrees => degrees * pi / 180
const close = (actual, expected, eps = 1e-8) =>
  assert.ok(Math.abs(actual - expected) <= eps, `expected ${expected}, got ${actual}`)

// In this fixture sunlight travels to the right. Turn the entire table,
// including the observer, clockwise to check that no result relies on x alone.
function table(mx, my, observer = 180, rotation = 0) {
  const c = Math.cos(rad(rotation)), s = Math.sin(rad(rotation))
  const body = (x, y, r) => ({x: 500 + x*c - y*s, y: 360 + y*c + x*s, r})
  return {
    sun: body(-420, 0, 50), earth: body(0, 0, 36), moon: body(mx, my, 12),
    angle: rad(observer + rotation)
  }
}

test('eight phases follow the Moon counterclockwise, even after turning the table', () => {
  const crescent = (2 - Math.SQRT2) / 4
  const samples = [
    [-1, 0, '新月', 0], [-1, 1, '眉月', crescent], [0, 1, '上弦月', .5],
    [1, 1, '盈凸月', 1 - crescent], [1, 0, '滿月', 1],
    [1, -1, '虧凸月', 1 - crescent], [0, -1, '下弦月', .5], [-1, -1, '殘月', crescent]
  ]
  for (const [x, y, name, lit] of samples) {
    for (const turn of [-83, 0, 135, 270]) {
      const sky = calculate(table(x*150, y*150, 0, turn), 'phase')
      assert.equal(sky.phaseName, name)
      close(sky.fraction, lit)
      assert.equal(sky.event, '')
    }
  }
})

test('phase labels tolerate small alignment jitter on both sides of 0° and each quarter', () => {
  for (let i = 0; i < 8; i += 2) {
    const angle = 45 * i
    assert.equal(phaseIndex(rad(angle - 4)), i)
    assert.equal(phaseIndex(rad(angle + 4)), i)
    assert.equal(phaseIndex(rad(angle - 7)), (i + 7) % 8)
    assert.equal(phaseIndex(rad(angle + 7)), i + 1)
  }
})

test('turning Earth rotates the surface observer and swaps day/night without changing full phase', () => {
  // [angle, observer x, observer y, altitude of Sun, altitude of Moon]
  for (const [angle, x, y, sun, moon] of [
    [0, 536, 360, -90, 90], [90, 500, 396, 0, 0],
    [180, 464, 360, 90, -90], [-90, 500, 324, 0, 0], [360, 536, 360, -90, 90]
  ]) {
    const sky = calculate(table(150, 0, angle), 'phase')
    close(sky.observer.x, x)
    close(sky.observer.y, y)
    close(sky.sunAlt, rad(sun))
    close(sky.moonAlt, rad(moon))
    close(sky.fraction, 1)
    assert.equal(sky.phaseName, '滿月')
  }
})

test('source coverage includes total, annular, tangent and partial disc intersections', () => {
  close(cover(0, 0), 0)
  close(cover(0, .5), .25)
  close(cover(.5, .5), .25)
  close(cover(0, 1), 1)
  close(cover(1, 2), 1)
  close(cover(1.5, .5), 0)
  // Two equal circles separated by one radius enclose two circular segments.
  close(cover(1, 1), 2/3 - Math.sqrt(3)/(2*pi))
  for (const radius of [.2, .85, 1, 1.5, 4]) {
    let previous = 1
    for (let i = 0; i <= 100; i++) {
      const d = i*(1 + radius)/100
      const area = cover(d, radius)
      assert.ok(area >= 0 && area <= 1 && area <= previous + 1e-10)
      close(cover(-d, radius), area)
      previous = area
    }
  }
})

test('mode switches preserve card positions and phase, only enabling shadows in eclipse mode', () => {
  for (const x of [-150, 150]) {
    const bodies = table(x, 0, x < 0 ? 180 : 0)
    const original = structuredClone(bodies)
    const before = calculate(bodies, 'phase')
    const during = calculate(bodies, 'eclipse')
    assert.equal(before.caster, null)
    assert.equal(before.target, null)
    assert.equal(before.solar, null)
    assert.equal(before.lunar, null)
    assert.equal(during.event, x < 0 ? '日食' : '月食')
    assert.equal(during.phaseName, before.phaseName)
    assert.equal(during.fraction, before.fraction)
    assert.deepEqual(during.observer, before.observer)
    assert.deepEqual(calculate(bodies, 'phase'), before)
    assert.deepEqual(bodies, original)
  }
})

test('solar and lunar shadow casters, targets and axes follow any table rotation', () => {
  for (let turn = 0; turn < 360; turn += 5) {
    const solar = table(-150, 0, 180, turn)
    const day = calculate(solar, 'eclipse')
    assert.equal(day.event, '日食')
    assert.equal(day.caster, solar.moon)
    assert.equal(day.target, solar.earth)
    assert.equal(day.lunar, null)
    close(day.axis.x, Math.cos(rad(turn)))
    close(day.axis.y, Math.sin(rad(turn)))
    close(day.solar.x, 0)
    close(day.solar.r, 12 / ((150 - 36) * solarSlope))
    close(day.solarCover, 1)

    const lunar = table(150, 0, 0, turn)
    const night = calculate(lunar, 'eclipse')
    assert.equal(night.event, '月食')
    assert.equal(night.caster, lunar.earth)
    assert.equal(night.target, lunar.moon)
    assert.equal(night.solar, null)
    close(night.lunar.x, 0)
    close(night.lunar.r, 3)
    close(night.lunar.soft, 150 * solarSlope / 12)
  }
})

test('moving the observer through a fixed solar shadow changes only local coverage', () => {
  for (const turn of [0, 38, 90, 181, 273]) {
    const local = angle => calculate(table(-150, 0, angle, turn), 'eclipse')
    const centre = local(180), edge = local(160), outside = local(135), night = local(0)
    for (const state of [centre, edge, outside, night]) {
      assert.equal(state.event, '日食')
      assert.deepEqual(state.axis, centre.axis)
      assert.equal(state.phaseName, '新月')
    }
    close(centre.solarCover, 1)
    assert.ok(edge.solarCover > 0 && edge.solarCover < 1)
    close(edge.solarCover, cover(edge.solar.x, edge.solar.r))
    close(edge.solarCover, local(200).solarCover)
    assert.ok(outside.sunAlt > 0 && night.sunAlt < 0)
    for (const state of [outside, night]) {
      assert.equal(state.solar, null)
      close(state.solarCover, 0)
    }
  }
})

test('shadow-cone boundaries distinguish grazing eclipses, misses and a Moon beyond the Sun', () => {
  const reach = 36 + 12 + 150 * solarSlope
  for (const turn of [0, 22, 97, 180, 310]) {
    for (const sign of [-1, 1]) {
      const read = (x,y) => calculate(table(x, sign*y, 0, turn), 'eclipse')
      assert.equal(read(-150, reach-.1).event, '日食')
      assert.equal(read(-150, reach+.1).event, '')
      const grazing = read(150, reach-.1)
      assert.equal(grazing.event, '月食')
      close(grazing.lunar.x, -sign*(reach-.1)/12)
      assert.equal(read(150, reach+.1).event, '')
      assert.equal(read(-600, 0).event, '')
    }
  }
})

test('video fit and raw QR coordinates agree for letterboxing and pillarboxing', () => {
  const vertical = videoRect(720, 960, 1920, 1080)
  assert.deepEqual(vertical, {x:0, y:277.5, w:720, h:405})
  const horizontal = videoRect(1000, 600, 480, 640)
  assert.deepEqual(horizontal, {x:275, y:0, w:450, h:600})
  const marks = {
    earth: {x:.5, y:.5, size:.1, angle:-pi/2}, sun: {x:0, y:.1, size:.12},
    moon: {x:1, y:.9, size:.08}
  }
  const a = cameraBodies(marks, vertical)
  close(a.sun.x, 0)
  close(a.sun.y, 318)
  close(a.sun.r, .83 * 86.4)
  close(a.moon.x, 720)
  close(a.moon.y, 642)
  close(a.moon.r, .36 * 57.6)
  const b = cameraBodies(marks, horizontal)
  close(b.earth.x, 500)
  close(b.earth.y, 300)
  close(b.earth.r, .66 * 45)
  close(b.angle, -pi/2)
  close(b.sun.x, 275)
  close(b.moon.x, 725)
  const partial = cameraBodies({earth:null, sun:marks.sun, moon:null}, horizontal)
  assert.deepEqual(partial, {angle:0, sun:b.sun})
})

test('default tabletop keeps all bodies inside the stage on mobile and desktop', () => {
  for (const [w,h] of [[320,540],[640,320],[768,1024],[1366,768]]) {
    const {sun,earth,moon} = layout(w,h)
    for (const {x,y,r} of [sun,earth,moon]) {
      assert.ok(r>0 && x>=r && y>=r && x+r<=w && y+r<=h)
    }
  }
})
