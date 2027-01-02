import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  exportDefaults,
  exportSizes,
  scaleOf,
} from '../lib/editor/export-options.ts'

const canvases = [
  { width: 1200, height: 630 },
  { width: 1080, height: 1920 },
  { width: 1500, height: 500 },
  { width: 4000, height: 4000 },
]

test('a size reaches its name, in whole steps, and never shrinks', () => {
  for (const canvas of canvases) {
    let last = 0
    for (const size of Object.keys(exportSizes)) {
      const scale = scaleOf(canvas, size)
      const long = Math.max(canvas.width, canvas.height) * scale
      assert.equal(scale, Math.round(scale))
      assert.ok(scale >= 1 && scale >= last)
      assert.ok(long >= exportSizes[size].side)
      last = scale
    }
  }
})

test('files are HD at full quality unless someone asks for less', () => {
  assert.equal(scaleOf(canvases[0], exportDefaults.size), 2)
  assert.equal(exportDefaults.quality, 100)
})
