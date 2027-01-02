import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { brandOf } from '../lib/editor/brands.ts'
import {
  createDesign,
  createImage,
  createShape,
  defaultBackdrop,
  resizeDesign,
} from '../lib/editor/create.ts'
import { framedHeight, frameKinds, withFrame } from '../lib/editor/frames.ts'
import { createHistory, record, redo, undo } from '../lib/editor/history.ts'
import { canvasSizes, ratioName, sizeName } from '../lib/editor/sizes.ts'
import { htmlTags, nextMetadata } from '../lib/editor/snippets.ts'
import { createEditorStore } from '../lib/editor/store.ts'
import { templates } from '../lib/editor/templates/index.ts'
import { backdropAsset } from '../lib/render/backdrop.ts'

test('edits with the same key merge, and later ones do not', () => {
  let history = createHistory('a')
  history = record(history, 'b', 'size', 1000)
  history = record(history, 'c', 'size', 1200)
  assert.deepEqual(history.past, ['a'])
  history = record(history, 'd', 'size', 5000)
  assert.deepEqual(history.past, ['a', 'c'])
  history = undo(history)
  assert.equal(history.present, 'c')
  assert.equal(redo(history).present, 'd')
})

test('a pointer gesture is one undo step', () => {
  const layer = createShape({ x: 0, y: 0 })
  const store = createEditorStore(createDesign({ layers: [layer] }))
  store.getState().beginGesture()
  for (let x = 1; x <= 20; x++) store.getState().updateLayers([layer.id], { x })
  store.getState().endGesture()
  assert.equal(store.getState().history.past.length, 1)
  store.getState().undo()
  assert.equal(store.getState().design.layers[0].x, 0)
})

test('an idle gesture leaves no history', () => {
  const store = createEditorStore(createDesign())
  store.getState().beginGesture()
  store.getState().endGesture()
  assert.equal(store.getState().history.past.length, 0)
})

test('layers reorder as a block', () => {
  const [a, b, c, d] = ['a', 'b', 'c', 'd'].map((id) => createShape({ id }))
  const store = createEditorStore(createDesign({ layers: [a, b, c, d] }))
  const order = () =>
    store
      .getState()
      .design.layers.map((l) => l.id)
      .join('')
  store.getState().reorder(['a', 'b'], 'forward')
  assert.equal(order(), 'cabd')
  store.getState().reorder(['a', 'b'], 'front')
  assert.equal(order(), 'cdab')
  store.getState().reorder(['a', 'b'], 'forward')
  assert.equal(order(), 'cdab')
  store.getState().reorder(['b'], 'back')
  assert.equal(order(), 'bcda')
})

test('undo drops layers that no longer exist from the selection', () => {
  const store = createEditorStore(createDesign())
  store.getState().addLayers([createShape()])
  assert.equal(store.getState().selection.length, 1)
  store.getState().undo()
  assert.equal(store.getState().selection.length, 0)
})

test('changing the canvas size and back returns every layer', () => {
  const start = createDesign({ layers: [createShape({ x: 210, y: 90 })] })
  let design = start
  for (const size of canvasSizes) design = resizeDesign(design, size)
  design = resizeDesign(design, start)
  for (const key of ['x', 'y', 'width', 'height', 'radius'])
    assert.ok(
      Math.abs(design.layers[0][key] - start.layers[0][key]) < 1e-6,
      key,
    )
})

test('every frame keeps the picture uncropped', () => {
  const image = createImage({ asset: 'a', ratio: 1.6, width: 800 })
  for (const frame of frameKinds) {
    const framed = withFrame(image, frame)
    assert.equal(framed.height, framedHeight(framed))
    assert.ok(framed.height > 0)
  }
})

test('templates have unique ids and only use files that ship', () => {
  const ids = templates.map((template) => template.id)
  assert.equal(new Set(ids).size, ids.length)
  for (const { design } of templates) {
    const files = design.layers.flatMap((l) =>
      l.type === 'image' ? [l.asset] : [],
    )
    const asset = backdropAsset(design.backdrop)
    if (asset) files.push(asset)
    // Logos are made from theSVG, and tests/library.test.mjs checks those.
    for (const file of files)
      assert.ok(brandOf(file) || existsSync(`public${file}`), file)
  }
})

test('generated tags escape what people type', () => {
  const meta = {
    title: `"Fast" & <easy> it's`,
    description: 'x',
    url: 'https://example.com',
    image: 'https://example.com/og.png',
    width: 1200,
    height: 630,
  }
  const html = htmlTags(meta)
  assert.ok(html.includes('&quot;Fast&quot; &amp; &lt;easy&gt; it'))
  assert.ok(!html.includes('<easy>'))
  assert.ok(nextMetadata(meta).includes(`it\\'s`))
})

test('canvas sizes are unique and have readable names', () => {
  const ids = canvasSizes.map((size) => size.id)
  assert.equal(new Set(ids).size, ids.length)
  assert.equal(sizeName({ width: 1200, height: 630 }), 'Open Graph')
  assert.equal(sizeName({ width: 1201, height: 630 }), 'Custom')
  assert.equal(ratioName({ width: 1920, height: 1080 }), '16:9')
  assert.equal(ratioName({ width: 1200, height: 630 }), '1.90:1')
})

test('resizing takes only the size, whatever else comes along', () => {
  const look = createDesign({ backdrop: { ...defaultBackdrop, grain: 9 } })
  const other = createDesign({ width: 1600, height: 900 })
  const next = resizeDesign(look, other)
  assert.equal(next.width, 1600)
  assert.equal(next.backdrop.grain, 9)
  assert.equal(next.id, look.id)
})
