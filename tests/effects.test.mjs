import assert from 'node:assert/strict'
import { test } from 'node:test'
import { bayer8, imageField, quantize } from '../lib/render/effects.ts'
import { sampleScene, sceneIds } from '../lib/render/scenes.ts'

const flat = (value) => ({
  cols: 64,
  rows: 64,
  density: new Float32Array(64 * 64).fill(value),
})
const coverage = (cells) =>
  cells.reduce((sum, on) => sum + on, 0) / cells.length

test('the Bayer matrix holds 64 distinct thresholds', () => {
  assert.equal(new Set(bayer8).size, 64)
})

test('printed coverage matches the density of the picture', () => {
  for (const value of [0, 0.25, 0.5, 0.8, 1]) {
    assert.ok(
      Math.abs(coverage(quantize(flat(value), 'dither')) - value) < 0.02,
    )
  }
  // Atkinson drops some error on purpose, so only the order is fixed.
  const [low, high] = [0.3, 0.7].map((v) =>
    coverage(quantize(flat(v), 'diffuse')),
  )
  assert.ok(low < high)
})

test('scenes stay in range and repeat for the same seed', () => {
  const options = { seed: 3.3, zoom: 100, density: 50, clear: 'none' }
  for (const id of sceneIds) {
    const once = sampleScene(id, 60, 32, 1.9, options)
    assert.ok(
      once.every((value) => value >= 0 && value <= 1),
      id,
    )
    assert.deepEqual(once, sampleScene(id, 60, 32, 1.9, options), id)
  }
})

test('a cleared side has no ink at its edge', () => {
  const options = { seed: 1, zoom: 100, density: 80, clear: 'left' }
  const values = sampleScene('clouds', 60, 32, 1.9, options)
  for (let row = 0; row < 32; row++) assert.equal(values[row * 60], 0)
})

test('light ink prints highlights, and dark ink prints shadows', () => {
  const pixels = Uint8ClampedArray.from([0, 0, 0, 255, 255, 255, 255, 255])
  const effect = { kind: 'dither', cell: 1, color: false }
  const dark = imageField(pixels, 2, 1, {
    ...effect,
    ink: '#000000',
    paper: '#ffffff',
  })
  const light = imageField(pixels, 2, 1, {
    ...effect,
    ink: '#ffffff',
    paper: '#000000',
  })
  assert.ok(dark.density[0] > dark.density[1])
  assert.ok(light.density[0] < light.density[1])
})
