import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { brandAsset, brandOf, brands } from '../lib/editor/brands.ts'
import { nodePath } from '../lib/editor/more-icons.ts'
import { logoCount } from '../lib/editor/more-logos.ts'
import { search } from '../lib/editor/search.ts'
import { paintFor, square } from '../lib/logos/paint.ts'
import { logoFile, moreLogos } from '../lib/logos/source.ts'

test('there are as many logos as the site says, each under one name', async () => {
  const more = await moreLogos()
  const total = more.length + brands.length
  assert.ok(total >= logoCount && total < logoCount * 1.25, `${total}`)
  assert.equal(new Set(more.map(([slug]) => slug)).size, more.length)
  const ours = new Set(brands.map(({ name }) => name.toLowerCase()))
  const twice = more.filter(([, name]) => ours.has(name.toLowerCase()))
  assert.deepEqual(twice, [])
})

test('a logo is a square file with nothing in it that runs', async () => {
  const some = (await moreLogos()).filter((_, i) => i % 40 === 0)
  for (const [slug] of some)
    for (const tone of ['light', 'dark']) {
      const file = await logoFile(slug, tone)
      assert.match(file, /<svg [^>]*width="1024" height="1024" viewBox="/, slug)
      assert.doesNotMatch(file, /<script|\son\w+=/i, slug)
    }
})

test('other files, and logos without an open license, are refused', async () => {
  for (const name of ['../package', 'index', 'nope', 'A', ''])
    assert.equal(await logoFile(name, 'light'), undefined, name)
  // theSVG marks this one as a brand file that is not free to share.
  assert.equal(await logoFile('acrobat-reader', 'light'), undefined)
})

test('a logo in one color turns with the page, and colors stay', () => {
  const black =
    '<svg viewBox="0 0 9 9"><path fill-rule="evenodd" d="M0 0"/></svg>'
  assert.match(paintFor('dark', black), /^<svg fill="#ffffff"/)
  assert.equal(paintFor('light', black), black)
  const white = '<svg viewBox="0 0 9 9"><path fill="#fff" d="M0 0"/></svg>'
  assert.match(paintFor('light', white), /fill="#0b0b0d"/)
  const tile =
    '<svg viewBox="0 0 9 9"><path fill="#000"/><path fill="#f60"/></svg>'
  assert.equal(paintFor('dark', tile), tile)
  const words = tile.replace('0 0 9 9', '0 0 90 9')
  assert.match(paintFor('dark', words), /#ffffff.*#f60/)
  assert.match(square('<svg width="4" height="2"></svg>'), /viewBox="0 0 4 2"/)
})

test('a logo that is not in the list is known by its file too', () => {
  const brand = { id: 'spotify', name: 'Spotify' }
  for (const dark of [false, true])
    assert.equal(brandOf(brandAsset(brand, dark)).id, 'spotify')
})

test('every Lucide icon can be drawn as lines', () => {
  const nodes = JSON.parse(
    readFileSync('node_modules/lucide-static/icon-nodes.json', 'utf8'),
  )
  for (const [name, parts] of Object.entries(nodes))
    for (const part of parts)
      assert.doesNotMatch(nodePath(part), /NaN|undefined/, name)
})

test('search puts the best name first', () => {
  const items = [
    { name: 'Bath', also: 'water home' },
    { name: 'House', also: 'home living' },
    { name: 'Home office' },
  ]
  const names = (query) =>
    search(items, query, (item) => item).map(({ name }) => name)
  assert.deepEqual(names('home'), ['House', 'Bath', 'Home office'])
  assert.deepEqual(names('home off'), ['Home office'])
  assert.deepEqual(names(' '), [])
})
