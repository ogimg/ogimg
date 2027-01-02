import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createMark, createShape } from '../lib/editor/create.ts'
import {
  canBeGlass,
  clearGlass,
  glassFor,
  plates,
  toGlass,
} from '../lib/editor/glass.ts'

const shape = (id, x, y, width, height, patch = {}) =>
  createShape({ id, x, y, width, height, fill: '#ffffff', ...patch })

test('only the surface a component stands on turns to glass', () => {
  const card = shape('card', 0, 0, 400, 300)
  const button = shape('button', 0, 90, 300, 60, { fill: '#2440ff' })
  const beside = shape('beside', 500, 0, 200, 300)
  const layers = [card, button, beside]
  assert.deepEqual(
    plates(layers).map(({ id }) => id),
    ['card', 'beside'],
  )
  const glass = toGlass(layers, (plate) => glassFor(plate, '#0b0b0d'))
  assert.ok(glass[0].glass)
  assert.equal(glass[1], button)
  assert.ok(glass[2].glass)
})

test('of two equal shapes the one below is the surface', () => {
  const same = [shape('a', 0, 0, 100, 100), shape('b', 0, 0, 100, 100)]
  assert.deepEqual(
    plates(same).map(({ id }) => id),
    ['a'],
  )
})

test('glass that is already set stays as it is', () => {
  const tile = shape('tile', 0, 0, 220, 220, { glass: clearGlass })
  const [next] = toGlass([tile], () => ({
    edge: 1,
    bend: 1,
    frost: 1,
    tint: 1,
  }))
  assert.deepEqual(next.glass, clearGlass)
})

test('a colored button keeps its color, and lines cannot be glass', () => {
  const button = shape('b', 0, 0, 300, 90, { fill: '#2440ff' })
  const white = shape('w', 0, 0, 300, 90)
  assert.ok(glassFor(button, '#0b0b0d').tint > glassFor(white, '#0b0b0d').tint)
  assert.equal(canBeGlass(createShape({ shape: 'line' })), false)
  assert.equal(canBeGlass(createMark({ mark: 'ogimg' })), true)
})
