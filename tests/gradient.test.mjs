import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isHex } from '../lib/editor/color.ts'
import {
  addColor,
  centerOf,
  gradientSettings,
  gradientTypes,
  isFinished,
  maxColors,
  movePoint,
  pointsOf,
  removeColor,
  reverseColors,
  shuffleColors,
  shuffleLayout,
  surprise,
  toggleLock,
  tuned,
  turnTo,
} from '../lib/editor/gradient.ts'
import {
  hexToOklab,
  hexToOklch,
  oklchToHex,
  strongest,
} from '../lib/editor/oklab.ts'
import { gradientPresets } from '../lib/editor/presets.ts'
import { colorStrip, stripLength } from '../lib/render/strip.ts'

const mesh = {
  type: 'mesh',
  angle: 135,
  stops: ['#112233', '#8844cc', '#ffcc88', '#ffffff'],
}

test('OKLCH survives a round trip', () => {
  for (const hex of ['#2440ff', '#f5411c', '#0b8a4b', '#ffffff', '#17171a'])
    assert.equal(oklchToHex(...hexToOklch(hex)), hex)
})

test('a gradient from an older design still knows where its colors sit', () => {
  const points = pointsOf(mesh)
  assert.equal(points.length, 4)
  assert.ok(points[0].x < 0.1 && points[0].y < 0.1)
})

test('colors, points and locks stay in step', () => {
  let gradient = toggleLock(movePoint(mesh, 1, { x: 0.3, y: 2 }), 1)
  assert.deepEqual(gradient.points[1], { x: 0.3, y: 1 })
  gradient = removeColor(gradient, 0)
  assert.equal(gradient.stops[0], '#8844cc')
  assert.deepEqual(gradient.points[0], { x: 0.3, y: 1 })
  assert.equal(gradient.locks[0], true)
  gradient = addColor(gradient, { x: 0.9, y: 0.9 })
  assert.equal(gradient.stops.length, gradient.points.length)
  assert.equal(gradient.stops.length, gradient.locks.length)
  gradient = reverseColors(gradient)
  assert.equal(gradient.locks.at(-1), true)
})

test('a gradient keeps between two and eight colors', () => {
  let gradient = mesh
  for (let i = 0; i < 12; i++) gradient = addColor(gradient)
  assert.equal(gradient.stops.length, maxColors)
  for (let i = 0; i < 12; i++) gradient = removeColor(gradient, 0)
  assert.equal(gradient.stops.length, 2)
})

test('shuffling keeps locked colors and only makes real ones', () => {
  const locked = toggleLock(mesh, 2)
  for (let i = 0; i < 40; i++) {
    const next = shuffleLayout(shuffleColors(locked))
    assert.equal(next.stops[2], '#ffcc88')
    assert.ok(next.stops.every(isHex))
    for (const { x, y } of next.points)
      assert.ok(x >= 0 && x <= 1 && y >= 0 && y <= 1)
  }
})

test('turning all the way round changes nothing', () => {
  const placed = movePoint(mesh, 0, { x: 0.4, y: 0.6 })
  const [point] = turnTo(placed, 495).points
  assert.ok(Math.abs(point.x - 0.4) < 1e-9 && Math.abs(point.y - 0.6) < 1e-9)
})

test('presets only use settings and types that exist', () => {
  const names = gradientPresets.map((preset) => preset.name)
  assert.equal(new Set(names).size, names.length)
  for (const { type, stops, points, tune = {} } of gradientPresets) {
    assert.ok(gradientTypes.includes(type))
    assert.ok(stops.every(isHex))
    if (points) assert.equal(points.length, stops.length)
    for (const [key, value] of Object.entries(tune)) {
      const { min, max } = gradientSettings[key]
      assert.ok(value >= min && value <= max, `${key} is out of range`)
    }
  }
})

test('Cloud Wash starts centered and keeps its colors when rearranged', () => {
  const wash = gradientPresets.find(({ name }) => name === 'Cloud Wash')
  assert.equal(wash.type, 'cloud')
  assert.deepEqual(centerOf(wash), { x: 0.5, y: 0.5 })
  assert.deepEqual(shuffleLayout(wash).stops, wash.stops)
})

test('a finish is only on once something moved', () => {
  assert.equal(isFinished(mesh), false)
  assert.equal(isFinished(tuned(mesh, 'ribs', 30)), false)
  assert.equal(isFinished(tuned(mesh, 'glass', 30)), true)
})

test('a surprise keeps locked colors and stays near the defaults', () => {
  const start = {
    ...mesh,
    stops: ['#ff0000', '#00ff00', '#0000ff', '#ffffff'],
    locks: [false, false, true, false],
  }
  for (let i = 0; i < 60; i++) {
    const next = surprise(start)
    assert.ok(gradientTypes.includes(next.type))
    assert.ok(next.stops.length >= 3 && next.stops.length <= 5)
    assert.equal(next.stops[2], '#0000ff')
    assert.ok(next.stops.every(isHex))
    assert.equal(next.points.length, next.stops.length)
    for (const [key, value] of Object.entries(next.tune)) {
      const { min, max } = gradientSettings[key]
      assert.ok(value >= min && value <= max, key)
    }
  }
})

test('the color strip goes through every color and never past one', () => {
  const stops = ['#101020', '#ff5a36', '#ffe9c9', '#2440ff']
  const strip = colorStrip(stops)
  const labs = stops.map(hexToOklab)
  const at = (row, i) => strip.slice((row * stripLength + i) * 4).slice(0, 3)
  labs.forEach((lab, i) => {
    const open = at(0, Math.round((i / (labs.length - 1)) * (stripLength - 1)))
    const closed = at(1, Math.round((i / labs.length) * stripLength))
    for (const c of [0, 1, 2]) {
      assert.ok(Math.abs(open[c] - lab[c]) < 0.01)
      assert.ok(Math.abs(closed[c] - lab[c]) < 0.01)
    }
  })
  for (const c of [0, 1, 2]) {
    const values = labs.map((lab) => lab[c])
    for (let i = 0; i < stripLength * 2; i++) {
      const value = strip[i * 4 + c]
      assert.ok(value > Math.min(...values) - 0.001)
      assert.ok(value < Math.max(...values) + 0.001)
    }
  }
})

test('the strongest color is one a screen can show, and no stronger is', () => {
  for (const light of [0.3, 0.6, 0.85])
    for (let hue = 0; hue < 360; hue += 30) {
      const limit = strongest(light, hue)
      const [, shown] = hexToOklch(oklchToHex(light, limit + 0.1, hue))
      assert.ok(limit > 0.03 && Math.abs(shown - limit) < 0.01, `${hue}`)
    }
})

test('colors that are scattered never land on each other', () => {
  for (let i = 0; i < 40; i++) {
    const { points } = shuffleLayout(mesh)
    points.forEach((one, a) => {
      points.slice(a + 1).forEach((two) => {
        assert.ok(Math.hypot(one.x - two.x, one.y - two.y) > 0.12)
      })
    })
  }
})
