import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  addScreenshot,
  arrangeImage,
  frameBounds,
} from '../lib/editor/layout.ts'
import { sizes, templates, tintDesign } from '../lib/editor/templates.ts'

const initial = templates[0].design

test('each gallery link identifies exactly one template, even after tinting', () => {
  const ids = new Set()
  for (const { id, design } of templates) {
    assert.ok(id && !ids.has(id))
    ids.add(id)
    const tinted = tintDesign(design, '#000000')
    assert.equal(tinted.templateId, id)
    assert.equal(tinted.title, design.title)
    if (design.background === 'solid') {
      assert.equal(tinted.paper, '#000000')
      assert.equal(tinted.color, '#ffffff')
    } else {
      assert.equal(tinted.accent, '#000000')
      assert.equal(tinted.paper, design.paper)
    }
  }
})

test('both layouts keep desktop and phone screenshots inside every canvas size', () => {
  for (const { width, height } of sizes) {
    for (const image of [
      { width: 1920, height: 1080 },
      { width: 390, height: 844 },
      { width: 800, height: 800 },
    ]) {
      const design = {
        ...initial,
        width,
        height,
        screenshotRatio: image.width / image.height,
      }
      for (const layout of ['split', 'stack']) {
        const arranged = { ...design, ...arrangeImage(design, layout) }
        const box = frameBounds(arranged, image)
        assert.ok(box.x - box.width / 2 >= 0 && box.x + box.width / 2 <= width)
        assert.ok(
          box.y - box.height / 2 >= 0 && box.y + box.height / 2 <= height,
        )
        if (layout === 'split') {
          assert.ok(
            box.x - box.width / 2 >
              (width * (arranged.x + arranged.textWidth)) / 100,
          )
        } else {
          assert.ok(box.y - box.height / 2 > height / 3)
        }
      }
    }
  }
})

test('replacing the screenshot keeps manual placement and the original text settings', () => {
  const added = { ...initial, ...addScreenshot(initial, 'first', 1.5) }
  const moved = {
    ...added,
    ...arrangeImage(added, 'stack'),
    imageX: 55,
    tilt: 12,
  }
  const replaced = { ...moved, ...addScreenshot(moved, 'second', 1) }
  assert.equal(replaced.screenshot, 'second')
  assert.equal(replaced.imageX, 55)
  assert.equal(replaced.tilt, 12)
  for (const [key, value] of Object.entries(replaced.beforeScreenshot)) {
    assert.equal(value, initial[key])
  }
})
