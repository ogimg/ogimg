import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  alignBoxes,
  boxBounds,
  hitTest,
  resizeBox,
  rotate,
  scaleLayer,
  settleAngle,
  snapBounds,
} from '../lib/editor/geometry.ts'

const near = (actual, expected, message) =>
  assert.ok(
    Math.abs(actual - expected) < 1e-6,
    `${message}: ${actual} ≠ ${expected}`,
  )

const corner = (box, x, y) => {
  const offset = rotate(
    { x: (x * box.width) / 2, y: (y * box.height) / 2 },
    box.rotation,
  )
  return { x: box.x + offset.x, y: box.y + offset.y }
}

test('resizing keeps the opposite handle in place at any rotation', () => {
  for (const rotation of [0, 30, 90, -135]) {
    const box = { x: 300, y: 200, width: 200, height: 100, rotation }
    for (const handle of [
      { x: 1, y: 1 },
      { x: -1, y: 1 },
      { x: 1, y: 0 },
      { x: 0, y: -1 },
    ]) {
      const before = corner(box, -handle.x, -handle.y)
      const next = resizeBox(box, handle, { x: 420, y: 330 })
      const after = corner(next, -handle.x, -handle.y)
      near(after.x, before.x, `x at ${rotation}°`)
      near(after.y, before.y, `y at ${rotation}°`)
    }
  }
})

test('a corner can keep the ratio, and a box never collapses', () => {
  const box = { x: 100, y: 100, width: 160, height: 90, rotation: 20 }
  const bigger = resizeBox(
    box,
    { x: 1, y: 1 },
    { x: 400, y: 260 },
    { keepRatio: true },
  )
  near(bigger.width / bigger.height, 160 / 90, 'ratio')
  const crushed = resizeBox(
    box,
    { x: 1, y: 1 },
    { x: -900, y: -900 },
    { min: 12 },
  )
  assert.ok(crushed.width >= 12 && crushed.height >= 12)
})

test('hit testing follows rotation', () => {
  const box = { x: 0, y: 0, width: 200, height: 20, rotation: 90 }
  assert.ok(hitTest(box, { x: 0, y: 80 }))
  assert.ok(!hitTest(box, { x: 80, y: 0 }))
})

test('snapping picks the nearest line and reports a guide', () => {
  const canvas = { width: 1200, height: 630 }
  const moving = { left: 497, right: 697, top: 100, bottom: 200 }
  const { dx, dy, guides } = snapBounds(moving, [], canvas, 6)
  near(dx, 3, 'centers on the canvas')
  near(dy, 0, 'nothing close on the other axis')
  assert.deepEqual(
    guides.map((guide) => [guide.axis, guide.at]),
    [['x', 600]],
  )
})

test('angles settle on quarters, and on 15° steps when asked', () => {
  assert.equal(settleAngle(91.4), 90)
  assert.equal(settleAngle(47.2), 47)
  assert.equal(settleAngle(47.2, true), 45)
  assert.equal(settleAngle(361), 0)
})

test('aligning one box uses the canvas, and several use each other', () => {
  const canvas = { width: 1200, height: 630 }
  const box = { x: 500, y: 300, width: 100, height: 40, rotation: 90 }
  const [alone] = alignBoxes([box], 'left', canvas)
  near(boxBounds({ ...box, ...alone }).left, 0, 'touches the canvas edge')
  const other = { x: 800, y: 100, width: 50, height: 50, rotation: 0 }
  const pair = alignBoxes([box, other], 'right', canvas)
  near(pair[0].x + 20, 825, 'shares the right edge')
})

test('scaling a layer scales the sizes inside it', () => {
  const layer = { type: 'text', x: 100, y: 0, width: 50, height: 20, size: 16 }
  const next = scaleLayer(layer, { x: 0, y: 0 }, 2)
  assert.deepEqual([next.x, next.width, next.size], [200, 100, 32])
})
