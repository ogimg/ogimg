import assert from 'node:assert/strict'
import { test } from 'node:test'
import { DotField, gap } from '../components/dither/dot-field.ts'

const frame = 1 / 120
const at = (field, x, y) => {
  const i = (Math.round(y / gap) * field.columns + Math.round(x / gap)) * 2
  return [field.offsets[i], field.offsets[i + 1]]
}

test('dots move away from the pointer, and not in a jump', () => {
  const field = new DotField()
  field.resize(800, 480)
  field.point(400, 240)
  field.step(frame)
  assert.ok(Math.abs(at(field, 448, 240)[0]) < 1)
  for (let i = 0; i < 240; i++) field.step(frame)
  assert.ok(at(field, 448, 240)[0] > 5)
  assert.ok(at(field, 352, 240)[0] < -5)
  assert.ok(at(field, 400, 288)[1] > 5)
  assert.ok(Math.abs(at(field, 720, 240)[0]) < 0.5)
})

test('neighbors never pass each other, so the print does not tear', () => {
  const field = new DotField()
  field.resize(800, 480)
  for (let i = 0; i < 120; i++) {
    field.point(200 + (i % 60) * 8, 240)
    field.step(frame)
    for (let x = gap; x < 768; x += gap)
      assert.ok(at(field, x + gap, 240)[0] - at(field, x, 240)[0] > -gap)
  }
})

test('the dots come home, and then it rests', () => {
  const field = new DotField()
  field.resize(800, 480)
  for (let i = 0; i < 60; i++) {
    field.point(200 + i * 6, 240)
    field.step(frame)
  }
  field.leave()
  let steps = 0
  while (field.moving && steps < 1200) {
    field.step(frame)
    steps++
  }
  assert.equal(field.moving, false)
  assert.ok(field.offsets.every((offset) => offset === 0))
})

test('they glide home without swinging past it, so no rings run out', () => {
  const field = new DotField()
  field.resize(800, 480)
  field.point(400, 240)
  for (let i = 0; i < 240; i++) field.step(frame)
  const pushed = at(field, 448, 240)[0]
  field.leave()
  let past = 0
  while (field.moving) {
    field.step(frame)
    past = Math.min(past, at(field, 448, 240)[0])
  }
  assert.ok(pushed > 5)
  assert.ok(past > -0.05 * pushed)
})
