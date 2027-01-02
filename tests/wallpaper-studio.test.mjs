import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { test } from 'node:test'
import { isHex } from '../lib/editor/color.ts'
import {
  backdropPaper,
  defaultBackdrop,
  noEffect,
} from '../lib/editor/create.ts'
import {
  galleryGroups,
  galleryIds,
  galleryPath,
} from '../lib/editor/gallery.ts'
import {
  shapes,
  shuffleStudio,
  studio,
  studioIds,
  surfaces,
} from '../lib/editor/studio.ts'
import { dressed } from '../lib/editor/wallpapers.ts'
import { backdropAsset } from '../lib/render/backdrop.ts'

test('each gallery tile has a thumbnail and its own export asset, separate from uploads', () => {
  const ids = galleryGroups.flatMap((group) => group.ids)
  assert.deepEqual(ids.sort(), [...galleryIds].sort())
  for (const wallpaper of ids) {
    const backdrop = {
      ...defaultBackdrop,
      kind: 'wallpaper',
      wallpaper,
      asset: 'uploaded',
    }
    for (const thumbnail of [true, false]) {
      const path = galleryPath(wallpaper, thumbnail)
      assert.ok(existsSync(`public${path}`), path)
    }
    assert.equal(backdropAsset(backdrop), galleryPath(wallpaper))
    assert.equal(backdropAsset({ ...backdrop, kind: 'image' }), 'uploaded')
  }
})

test('studio presets restore their settings and stay independent of classic wallpapers', () => {
  for (const id of studioIds) {
    const design = { ...defaultBackdrop, kind: 'wallpaper', ...dressed(id) }
    assert.deepEqual(
      JSON.parse(JSON.stringify(design)).studio,
      studio[id].settings,
    )
    assert.equal(backdropAsset(design), '')
    assert.equal({ ...design, ...dressed('drape') }.studio, undefined)
  }
})

test('shuffle respects color locks and always produces editable shape and surface values', () => {
  const original = dressed('first-light').gradient
  const gradient = {
    ...original,
    stops: [...original.stops, '#abc123'],
    locks: [true, false, false, false, false, true],
  }
  for (let i = 0; i < 50; i++) {
    const next = shuffleStudio(gradient)
    assert.equal(next.gradient.stops[0], gradient.stops[0])
    assert.equal(next.gradient.stops[5], '#abc123')
    assert.ok(next.gradient.stops.every(isHex))
    assert.ok(shapes.includes(next.studio.shape))
    assert.ok(surfaces.includes(next.studio.surface))
    assert.ok(next.seed >= 0 && next.seed <= 20)
  }
  assert.deepEqual(shuffleStudio(gradient, true).gradient, gradient)
  const pixel = { ...studio.signal.settings, surface: 'Pixel', size: 54 }
  const next = shuffleStudio(gradient, false, pixel)
  assert.equal(next.studio.surface, 'Pixel')
  assert.equal(next.studio.size, 54)
})

test('a wallpaper is only printed when it is asked for', () => {
  // Designs saved before this carry an effect that wallpapers never used.
  assert.equal(defaultBackdrop.print, undefined)
  const wallpaper = { ...defaultBackdrop, kind: 'wallpaper' }
  const plain = backdropPaper(wallpaper)
  const print = { ...noEffect, paper: '#123456' }
  assert.equal(backdropPaper({ ...wallpaper, print }), plain)
  assert.equal(
    backdropPaper({ ...wallpaper, print: { ...print, kind: 'dither' } }),
    '#123456',
  )
})
