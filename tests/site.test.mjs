import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import { crc32 } from 'node:zlib'
import { keyboardRows, legendOf } from '../components/keyboard/layout.ts'
import { badgeTones, neutrals } from '../constants/brand.ts'
import { changelog } from '../constants/changelog.ts'
import { UPI_ID } from '../constants/constant.ts'
import { showcase } from '../constants/showcase.ts'
import { linkChecks } from '../lib/editor/link-meta.ts'
import { pageParts, samples } from '../lib/editor/samples.ts'
import { findShortcut, mixKeys, shortcuts } from '../lib/editor/shortcuts.ts'
import { htmlTags, nextMetadata } from '../lib/editor/snippets.ts'
import { findTemplate } from '../lib/editor/templates/index.ts'
import { dots, shades } from '../lib/site/dots.ts'
import { indexMarkdown, llmsText } from '../lib/site/markdown.ts'
import { pixelPath } from '../lib/site/pixels.ts'
import { signature } from '../lib/site/signature.ts'
import { upiCode } from '../lib/site/upi-code.ts'
import { zip } from '../lib/site/zip.ts'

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
  for (const tone of badgeTones)
    assert.ok(existsSync(`public/brand/badge-${tone}.svg`), tone)
})

test('the payment code belongs to the address that is shown', () => {
  assert.equal(new URL(upiCode.link).searchParams.get('pa'), UPI_ID)
  for (const row of upiCode.rows) assert.equal(row.length, upiCode.rows.length)
})

test('rows of pixels become one path', () => {
  assert.equal(pixelPath(['.##', '#..']), 'M1 0h2v1h-2zM0 1h1v1h-1z')
})

test('more shade prints more dots, up to all of them', () => {
  const printed = (shade) =>
    [...dots(shade).matchAll(/h(\d)v/g)].reduce((sum, [, n]) => sum + +n, 0)
  for (let shade = 0; shade <= shades; shade++)
    assert.equal(printed(shade), shade)
})

test('the brand page names the colors that the interface uses', () => {
  const styles = readFileSync('app/globals.css', 'utf8')
  for (const { name, value } of neutrals)
    assert.ok(styles.includes(`: ${value};`), name)
})

test('a zip holds its files as they were', () => {
  const bytes = Buffer.from('a picture, or something like it')
  const made = zip([
    { name: 'a.txt', bytes: Buffer.from('a') },
    { name: 'ogimg/b.png', bytes },
  ])
  const at = made.readUInt32LE(made.length - 6)
  const second = at + 46 + 'a.txt'.length
  assert.equal(made.readUInt16LE(made.length - 12), 2)
  assert.equal(made.readUInt32LE(second), 0x02014b50)
  assert.equal(made.readUInt32LE(second + 16), crc32(bytes))
  const start = made.readUInt32LE(second + 42)
  assert.equal(made.readUInt32LE(start), 0x04034b50)
  const from = start + 30 + 'ogimg/b.png'.length
  assert.deepEqual(made.subarray(from, from + bytes.length), bytes)
})

test('every card in the showcase has its picture, its links and its template', () => {
  assert.equal(new Set(showcase.map(({ id }) => id)).size, showcase.length)
  for (const { id, image, url, by, template } of showcase) {
    assert.ok(existsSync(`public${image}`), image)
    assert.match(id, /^[a-z\d-]+$/)
    for (const address of [url, by.url]) assert.match(address, /^https:\/\//)
    if (template) assert.ok(findTemplate(template), template)
  }
})

test('the signature stays inside its picture', () => {
  const [left, top, width, height] = signature.viewBox.split(' ').map(Number)
  for (const { path } of signature.strokes) {
    for (const [, x, y] of path.matchAll(/([-\d.]+) ([-\d.]+)/g)) {
      assert.ok(+x >= left && +x <= left + width, `x ${x}`)
      assert.ok(+y >= top && +y <= top + height, `y ${y}`)
    }
  }
})

test('every month of the changelog has its own address and ends in full rows', () => {
  assert.equal(new Set(changelog.map(({ id }) => id)).size, changelog.length)
  for (const { id, name, stories, notes } of changelog) {
    assert.equal(id, name.toLowerCase().replace(' ', '-'))
    assert.equal(stories.filter(({ wide }) => !wide).length % 2, 0, name)
    for (const group of notes) {
      const titles = group.items.map(({ title }) => title)
      assert.equal(new Set(titles).size, titles.length, group.name)
      assert.equal(titles.length % 2, 0, `${name}, ${group.name}`)
    }
  }
})
