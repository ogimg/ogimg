import assert from 'node:assert/strict'
import { test } from 'node:test'
import { brandAsset, getBrand } from '../lib/editor/brands.ts'
import {
  createDesign,
  createImage,
  createMark,
  createShape,
} from '../lib/editor/create.ts'
import { isLogo, logoSpot, withBrand, withLogo } from '../lib/editor/logo.ts'
import { findTemplate } from '../lib/editor/templates/index.ts'

const logo = { asset: 'asset-1', ratio: 2, name: 'Brand' }

test('a logo takes the place of the icon in a template, glass included', () => {
  const { design } = findTemplate('glasswork')
  const old = design.layers.find(({ type }) => type === 'mark')
  const { design: next, layer } = withLogo(design, logo)
  assert.equal(next.layers.length, design.layers.length)
  assert.equal(layer.id, old.id)
  assert.deepEqual(layer.glass, old.glass)
  assert.deepEqual([layer.x, layer.y], [old.x, old.y])
  assert.ok(layer.width <= old.width && layer.height <= old.height)
})

test('a second logo replaces the first', () => {
  const first = withLogo(createDesign(), logo).design
  const { design } = withLogo(first, { ...logo, asset: 'asset-2' })
  assert.deepEqual(
    design.layers.filter(isLogo).map(({ asset }) => asset),
    ['asset-2'],
  )
})

test('a logo goes to a corner with nothing in it', () => {
  const words = createShape({ x: 250, y: 120, width: 400, height: 160 })
  const { layer } = withLogo(createDesign({ layers: [words] }), logo)
  assert.ok(layer.x > 600 && layer.y < 315)
})

test('icons that are not a brand stay, unless they were picked', () => {
  const search = createMark({ id: 's', mark: 'search', width: 90, height: 90 })
  const photo = createImage({ id: 'p', asset: 'a', ratio: 1 })
  const design = createDesign({ layers: [search, photo] })
  assert.equal(logoSpot(design), undefined)
  assert.equal(logoSpot(design, ['p']), undefined)
  assert.equal(logoSpot(design, ['s']), search)
})

test('logos of brands line up around the middle, and can be swapped', () => {
  let design = createDesign()
  let beside
  for (const id of ['react', 'nextdotjs', 'github']) {
    const placed = withBrand(design, getBrand(id), { beside })
    design = placed.design
    beside = placed.layer.id
  }
  const [first, second, third] = design.layers
  assert.equal(second.x, design.width / 2)
  assert.equal(second.x - first.x, third.x - second.x)
  assert.ok(design.layers.every(({ y }) => y === design.height / 2))

  const swapped = withBrand(design, getBrand('vuedotjs'), { swap: second.id })
  assert.equal(swapped.design.layers.length, 3)
  assert.equal(swapped.layer.id, second.id)
  assert.equal(swapped.layer.x, second.x)
  assert.equal(swapped.layer.asset, brandAsset(getBrand('vuedotjs')))
})
