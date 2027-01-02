import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { keyboardRows, legendOf } from '../components/keyboard/layout.ts'
import { UPI_ID } from '../constants/constant.ts'
import { linkChecks } from '../lib/editor/link-meta.ts'
import { pageParts, samples } from '../lib/editor/samples.ts'
import { findShortcut, mixKeys, shortcuts } from '../lib/editor/shortcuts.ts'
import { htmlTags, nextMetadata } from '../lib/editor/snippets.ts'
import { indexMarkdown, llmsText } from '../lib/site/markdown.ts'
import { pixelPath } from '../lib/site/pixels.ts'
import { upiCode } from '../lib/site/upi-code.ts'

const meta = {
  title: 'A short title',
  description: 'What it is about.',
  url: 'https://site.dev/post',
  image: 'https://site.dev/og.png',
  width: 1200,
  height: 630,
}

const failing = (change) =>
  linkChecks({ ...meta, ...change })
    .filter((check) => !check.ok)
    .map((check) => check.id)

test('link checks pass a good link and name what is wrong', () => {
  assert.deepEqual(failing({}), [])
  assert.deepEqual(failing({ title: 'x'.repeat(61) }), ['title'])
  assert.deepEqual(failing({ title: ' ' }), ['title'])
  assert.deepEqual(failing({ description: '' }), ['description'])
  assert.deepEqual(failing({ url: 'site.dev' }), ['url'])
  assert.deepEqual(failing({ image: 'https://localhost/a.png' }), ['image'])
  assert.deepEqual(failing({ url: 'https://yoursite.com' }), ['url'])
  assert.deepEqual(failing({ height: 1200 }), ['size'])
  assert.deepEqual(failing({ width: 600, height: 315 }), ['size'])
})

test('tags leave out a description nobody wrote', () => {
  const bare = { ...meta, description: '' }
  assert.ok(htmlTags(meta).includes('og:description'))
  assert.ok(!htmlTags(bare).includes('og:description'))
  assert.ok(nextMetadata(meta).includes("description: 'What it is about.',"))
  assert.ok(!nextMetadata(bare).includes('description'))
})

test('every shortcut can be typed on the keyboard, and only once', () => {
  const combos = shortcuts.map(({ keys }) => [...keys].sort().join('+'))
  assert.equal(new Set(combos).size, combos.length)
  for (const { label, keys } of shortcuts)
    for (const code of keys) assert.ok(legendOf(code), `${label}: ${code}`)
  for (const row of keyboardRows)
    assert.equal(
      row.reduce((sum, key) => sum + key.span, 0),
      60,
    )
})

test('held keys find their shortcut on either side and on Windows', () => {
  assert.equal(findShortcut(['KeyT'])?.label, 'Text')
  assert.equal(findShortcut(['ShiftRight', 'KeyR'])?.label, 'Surprise me')
  assert.equal(findShortcut(['ControlLeft', 'KeyD'])?.label, 'Duplicate')
  assert.equal(findShortcut(['KeyT', 'KeyD']), undefined)
  assert.equal(findShortcut([]), undefined)
  assert.equal(Object.keys(mixKeys).length, 3)
})

test('the plain text pages have no gaps and only full addresses', () => {
  for (const text of [llmsText(), indexMarkdown()]) {
    assert.match(text, /^# .+\n\n> .+/)
    assert.ok(!/undefined|\[object|NaN/.test(text))
    for (const [, address] of text.matchAll(/\]\(([^)]+)\)/g))
      assert.match(address, /^(https:\/\/|mailto:)/)
  }
})

test('every picture the pages use is in the project', () => {
  for (const { asset } of [...Object.values(samples), ...pageParts])
    assert.ok(existsSync(`public${asset}`), asset)
  for (const file of ['symbol', 'lockup', 'wordmark'])
    for (const tone of ['black', 'white'])
      for (const type of ['svg', 'png'])
        assert.ok(existsSync(`public/brand/${file}-${tone}.${type}`), file)
})

test('the payment code belongs to the address that is shown', () => {
  assert.equal(new URL(upiCode.link).searchParams.get('pa'), UPI_ID)
  for (const row of upiCode.rows) assert.equal(row.length, upiCode.rows.length)
})

test('rows of pixels become one path', () => {
  assert.equal(pixelPath(['.##', '#..']), 'M1 0h2v1h-2zM0 1h1v1h-1z')
})
