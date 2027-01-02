import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { test } from 'node:test'
import {
  brandAsset,
  brandOf,
  brands,
  searchBrands,
} from '../lib/editor/brands.ts'
import { contrast, isHex } from '../lib/editor/color.ts'
import { createDesign, defaultBackdrop } from '../lib/editor/create.ts'
import {
  fontGroups,
  fontIds,
  fontList,
  fontPairs,
} from '../lib/editor/fonts.ts'
import { actionParts } from '../lib/editor/parts/actions.ts'
import { cardParts } from '../lib/editor/parts/cards.ts'
import { codeParts } from '../lib/editor/parts/code.ts'
import { designParts } from '../lib/editor/parts/design.ts'
import { githubParts } from '../lib/editor/parts/github.ts'
import { graphParts } from '../lib/editor/parts/graphs.ts'
import { themeOf } from '../lib/editor/parts/kit.ts'
import { launchParts } from '../lib/editor/parts/launch.ts'
import { noteParts } from '../lib/editor/parts/notes.ts'
import { proofParts } from '../lib/editor/parts/proof.ts'
import { wordParts } from '../lib/editor/parts/words.ts'
import { penOn, scribbleIds, scribbles } from '../lib/editor/scribbles.ts'
import {
  craftIds,
  litIds,
  wallpaperIds,
  wallpapers,
} from '../lib/editor/wallpapers.ts'
import { logoFile } from '../lib/logos/source.ts'
import { wallpaperShaders } from '../lib/render/wallpaper-shader.ts'
import { parseChoice, silent } from '../lib/sound/index.ts'
import { soundPackIds, soundPacks } from '../lib/sound/packs.ts'
import { strike } from '../lib/sound/switches.ts'

const parts = [
  ...wordParts,
  ...proofParts,
  ...actionParts,
  ...cardParts,
  ...noteParts,
  ...githubParts,
  ...graphParts,
  ...codeParts,
  ...designParts,
  ...launchParts,
]

const designs = {
  light: createDesign(),
  dark: createDesign({
    backdrop: {
      ...defaultBackdrop,
      kind: 'gradient',
      gradient: { type: 'mesh', angle: 0, stops: ['#101018', '#1b1464'] },
    },
  }),
}

test('every component has a name of its own and real layers', () => {
  assert.equal(new Set(parts.map(({ id }) => id)).size, parts.length)
  assert.equal(new Set(parts.map(({ name }) => name)).size, parts.length)
  for (const part of parts) {
    const layers = part.build(themeOf(designs.light, '#0b0b0d'))
    assert.ok(layers.length, part.id)
    for (const layer of layers) {
      assert.ok(Number.isFinite(layer.x + layer.y), part.id)
      for (const color of [layer.color, layer.fill, layer.stroke])
        if (color) assert.ok(isHex(color), `${part.id} ${color}`)
    }
  }
})

test('components can be read on light and on dark', () => {
  for (const [name, ink] of [
    ['light', '#0b0b0d'],
    ['dark', '#ffffff'],
  ]) {
    const theme = themeOf(designs[name], ink)
    assert.ok(contrast(theme.card, theme.cardInk) > 12, name)
    assert.ok(contrast(theme.card, theme.cardQuiet) > 3, name)
    assert.ok(contrast(theme.accent, theme.onAccent) > 3, name)
    assert.ok(contrast(theme.accent, theme.card) > 2.5, name)
  }
})

test('every scribble is a pen drawing that fits its box', () => {
  const names = scribbleIds.map((id) => scribbles[id].label)
  assert.equal(new Set(names).size, scribbleIds.length)
  for (const id of scribbleIds) {
    const { box, strokes } = scribbles[id]
    assert.ok(box[2] > 0 && box[3] > 0, id)
    for (const stroke of strokes) assert.match(stroke, /^M[\d.]/, id)
  }
})

test('notes are blue on paper and light in the dark', () => {
  assert.ok(contrast(penOn('#0b0b0d'), '#ffffff') > 7)
  assert.equal(penOn('#ffffff'), '#ffffff')
})

test('every wallpaper has a painter and colors that exist', () => {
  for (const id of litIds)
    assert.match(wallpaperShaders[id], /vec3 paint\(vec2 uv\)/, id)
  assert.equal(litIds.length, 12)
  assert.equal(craftIds.length, 10)
  for (const id of ['contours', 'dunes', 'stage', 'mosaic']) {
    assert.ok(!wallpaperIds.includes(id), id)
    assert.ok(wallpapers[id], `Older designs can still use ${id}`)
  }
  for (const id of wallpaperIds) {
    for (const colors of wallpapers[id].colorways) {
      assert.ok(colors.length >= 3 && colors.length <= 8, id)
      assert.ok(colors.every(isHex), id)
    }
  }
})

test('every font is shipped, licensed and used by its id', () => {
  const source = readFileSync('lib/fonts.ts', 'utf8')
  const licenses = readFileSync('assets/fonts/LICENSE.md', 'utf8')
  const files = [...source.matchAll(/assets\/fonts\/([\w-]+)\.woff2/g)]
  assert.ok(files.length >= fontIds.length)
  for (const [, file] of files) {
    assert.ok(existsSync(`assets/fonts/${file}.woff2`), file)
    const family = file.replace(/-(italic|bold|\d+)$/, '')
    assert.ok(licenses.includes(`\`${family}\``), `${family} has no license`)
  }
  for (const id of fontIds) {
    assert.ok(fontGroups.includes(fontList[id].group), id)
    assert.ok(source.includes(`${id}:`) || source.includes(`'${id}':`), id)
  }
  for (const { title, body, weight } of fontPairs) {
    assert.ok(fontList[title] && fontList[body])
    assert.ok(fontList[title].weights.includes(weight), title)
  }
})

test('sound stays off until someone chooses it', () => {
  assert.deepEqual(parseChoice(null, null), silent)
  assert.equal(silent.pack, 'off')
  assert.equal(parseChoice(null, 'yes').pack, 'off')
  // Whoever had turned the old sounds on keeps them.
  assert.equal(parseChoice(null, 'no').pack, 'soft')
  assert.deepEqual(parseChoice('{"pack":"wood","volume":30}', null), {
    pack: 'wood',
    volume: 30,
  })
  assert.equal(parseChoice('{"pack":"horn","volume":900}', null).pack, 'off')
  assert.deepEqual(parseChoice('not json', null), silent)
})

test('every sound pack answers every action, quietly', () => {
  const [first] = soundPackIds
  const sounds = Object.keys(soundPacks[first].recipe)
  for (const id of soundPackIds) {
    const { recipe } = soundPacks[id]
    assert.deepEqual(Object.keys(recipe).sort(), [...sounds].sort(), id)
    for (const voices of Object.values(recipe))
      for (const { from, to, time, volume, delay = 0 } of voices) {
        assert.ok(from > 0 && to > 0, id)
        assert.ok(volume > 0 && volume < 0.4, id)
        assert.ok(delay + time < 1, id)
      }
  }
})

test('a key lands hard, comes back lightly and never clips', () => {
  const rate = 48_000
  const peak = (samples) => Math.max(...samples.map(Math.abs))
  const key = { size: 1, seed: 7, rate }
  const down = strike({ ...key, way: 'down' })
  const up = strike({ ...key, way: 'up' })
  assert.ok(peak(down) < 0.91 && peak(down) > 0.6)
  assert.ok(peak(up) < peak(down) / 2)
  assert.ok(up.length < down.length)
  assert.ok(Math.abs(down.at(-1)) < 1e-6)
  // The same key always sounds the same, and its neighbor does not.
  assert.deepEqual(down, strike({ ...key, way: 'down' }))
  assert.notDeepEqual(down, strike({ ...key, seed: 8, way: 'down' }))
})

test('every logo to browse is there, known by its file and easy to find', async () => {
  assert.equal(new Set(brands.map(({ id }) => id)).size, brands.length)
  for (const brand of brands)
    for (const dark of [false, true]) {
      assert.equal(brandOf(brandAsset(brand, dark)), brand)
      const file = await logoFile(brand.id, dark ? 'dark' : 'light')
      // A picture on a canvas needs a size, and nothing in it may run.
      assert.match(file ?? '', /<svg[^>]*width="1024" height="1024"/, brand.id)
      assert.doesNotMatch(file, /<script|\son\w+=/i, brand.id)
    }
  assert.equal(brandOf('/samples/board.webp'), undefined)
  assert.equal(searchBrands('k8s')[0].name, 'Kubernetes')
  assert.equal(searchBrands('ts')[0].name, 'TypeScript')
})
