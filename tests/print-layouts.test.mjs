import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createDesign, sceneBackdrop } from '../lib/editor/create.ts'
import {
  isLayout,
  layoutIds,
  randomLayout,
} from '../lib/editor/print-layouts.ts'
import { upgradeDesign } from '../lib/editor/upgrade.ts'
import { drawPrintLayout } from '../lib/render/print-layouts.ts'
import { sceneIds } from '../lib/render/scenes.ts'

test('print shuffles change layout and stay separate from the original scenes', () => {
  assert.equal(sceneIds.some(isLayout), false)
  assert.ok(sceneIds.includes('blueprint'))
  for (const id of layoutIds) {
    const next = randomLayout(id)
    assert.ok(isLayout(next))
    assert.notEqual(id, next)
  }
})

test('saved print settings survive reopening a design', () => {
  const backdrop = sceneBackdrop('rails', '#2440ff', '#f8f9fb', {
    effect: { kind: 'none' },
    layout: {
      weight: 1.5,
      style: 'dotted',
      opacity: 60,
      spacing: 18,
      margin: 14,
    },
  })
  const saved = JSON.stringify(createDesign({ backdrop }))
  assert.deepEqual(upgradeDesign(JSON.parse(saved)).backdrop, backdrop)
})

test('Hairline keeps its dot fields outside the text area at different aspect ratios', () => {
  for (const [w, h] of [
    [1200, 630],
    [1080, 1080],
    [630, 1200],
  ]) {
    const dots = []
    const ctx = {
      globalAlpha: 1,
      save() {},
      restore() {},
      setLineDash() {},
      beginPath() {},
      moveTo() {},
      lineTo() {},
      stroke() {},
      fillRect: (x, y, width, height) => dots.push({ x, y, width, height }),
    }
    drawPrintLayout(ctx, 'hairline', w, h, '#2440ff')
    assert.ok(dots.length > 0)
    for (const { x, y, width, height } of dots) {
      assert.equal(width, height)
      assert.ok(x + width <= 0.2 * w || x >= 0.8 * w)
      assert.ok(y >= 0.24 * h && y + height <= 0.76 * h)
    }
  }
})
