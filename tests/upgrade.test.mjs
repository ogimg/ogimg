import assert from 'node:assert/strict'
import test from 'node:test'
import {
  createDesign,
  createImage,
  defaultBackdrop,
} from '../lib/editor/create.ts'
import { upgradeDesign } from '../lib/editor/upgrade.ts'
import { highlight } from '../lib/highlight.ts'

const old = (frame) => {
  const { edge, edgeOpacity, ...layer } = createImage({ asset: 'a', ratio: 2 })
  return createDesign({ layers: [{ ...layer, frame }] })
}

test('window and phone frames open as a glass border', () => {
  for (const frame of ['macos', 'safari', 'windows', 'phone']) {
    const [layer] = upgradeDesign(old(frame)).layers
    assert.equal(layer.frame, 'glass')
    assert.ok(layer.edge > 0)
    assert.ok(layer.edgeOpacity > 0)
  }
})

test('frames that still exist are kept', () => {
  for (const frame of ['none', 'glass', 'card', 'stack', 'fan'])
    assert.equal(upgradeDesign(old(frame)).layers[0].frame, frame)
})

test('an older captured site gets its page picture', () => {
  const subject = { asset: 'shot', ratio: 1.9, title: 'Hi', site: 'x.com' }
  const next = upgradeDesign({ ...createDesign({}), subject }).subject
  assert.equal(next.page.asset, 'shot')
  assert.equal(next.card, null)
})

test('a current design passes through unchanged', () => {
  const design = createDesign({ layers: [createImage({ asset: 'a' })] })
  assert.deepEqual(upgradeDesign(design), design)
})

test('highlighting loses no text', () => {
  const code = `import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'It\\'s "typed"',
  images: [{ url: 'https://a.co/og.png', width: 1200 }],
}
<meta property="og:title" content="A &amp; B" />`
  const text = highlight(code)
    .map((line) => line.map((token) => token.text).join(''))
    .join('\n')
  assert.equal(text, code)
  const [first] = highlight(code)
  assert.equal(first[0].kind, 'keyword')
  assert.equal(first.at(-1).kind, 'string')
})

test('a craft from an earlier version is still the same craft', () => {
  const { wallpaper, depth, ...older } = defaultBackdrop
  const stops = ['#111111', '#eeeeee']
  const gradient = { ...older.gradient, stops }
  const design = createDesign({
    backdrop: {
      ...older,
      kind: 'craft',
      craft: 'organ',
      craftDepth: 80,
      gradient,
    },
  })
  const { backdrop } = upgradeDesign(design)
  assert.equal(backdrop.kind, 'wallpaper')
  assert.equal(backdrop.wallpaper, 'organ')
  assert.equal(backdrop.depth, 80)
  assert.deepEqual(backdrop.gradient.stops, stops)
  assert.equal('craft' in backdrop, false)
})

test('retired crafts survive migration even though the picker omits them', () => {
  for (const craft of ['stage', 'mosaic']) {
    const design = createDesign({
      backdrop: { ...defaultBackdrop, kind: 'craft', craft },
    })
    const { backdrop } = upgradeDesign(design)
    assert.equal(backdrop.kind, 'wallpaper')
    assert.equal(backdrop.wallpaper, craft)
  }
})

test('a backdrop saved before wallpapers gets their settings', () => {
  const { wallpaper, depth, ...older } = defaultBackdrop
  const design = createDesign({ backdrop: { ...older, kind: 'solid' } })
  const { backdrop } = upgradeDesign(design)
  assert.equal(backdrop.wallpaper, wallpaper)
  assert.equal(backdrop.depth, depth)
  assert.equal(backdrop.kind, 'solid')
})
