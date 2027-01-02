import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createDesign, createShape } from '../lib/editor/create.ts'
import {
  alignLayers,
  groupLayers,
  pickedBy,
  renameGroups,
  ungroupLayers,
  unitsOf,
  wholeGroup,
  withGroups,
} from '../lib/editor/groups.ts'
import { sideOf, spotCenter, spotOf, spots } from '../lib/editor/placement.ts'
import { createEditorStore } from '../lib/editor/store.ts'

const layer = (id, patch = {}) =>
  createShape({
    id,
    name: id,
    x: 100,
    y: 100,
    width: 100,
    height: 40,
    ...patch,
  })
const names = (layers) => layers.map(({ id }) => id).join('')
const card = { id: 'g', name: 'Card' }
const stack = ['a', 'b', 'c', 'd', 'e'].map((id) => layer(id))

test('grouping brings layers together at the top one', () => {
  const grouped = groupLayers(stack, ['a', 'd'], card)
  assert.equal(names(grouped), 'bcade')
  assert.equal(names(unitsOf(grouped)).length > 0, true)
  assert.deepEqual(
    unitsOf(grouped).map((unit) => names(unit.layers)),
    ['b', 'c', 'ad', 'e'],
  )
  assert.equal(wholeGroup(grouped, ['a', 'd']).name, 'Card')
  assert.equal(wholeGroup(grouped, ['a']), null)
  assert.equal(wholeGroup(grouped, ['a', 'd', 'e']), null)
  assert.ok(ungroupLayers(grouped, ['a']).every(({ group }) => !group))
})

test('a press picks the group, and then a layer inside it', () => {
  const grouped = groupLayers(stack, ['a', 'd'], card)
  const [a, d, e] = ['a', 'd', 'e'].map((id) =>
    grouped.find((item) => item.id === id),
  )
  assert.deepEqual(withGroups(grouped, ['a']), ['a', 'd'])
  assert.deepEqual(pickedBy(d, grouped, []), ['a', 'd'])
  assert.deepEqual(pickedBy(d, grouped, ['a']), ['d'])
  assert.deepEqual(pickedBy(a, grouped, ['e']), ['a', 'd'])
  assert.deepEqual(pickedBy(e, grouped, ['a']), ['e'])
})

test('a copy of a group is a group of its own', () => {
  const store = createEditorStore(
    createDesign({ layers: groupLayers(stack, ['a', 'b'], card) }),
  )
  store.getState().duplicateLayers(['a', 'b'])
  const groups = new Set(
    store.getState().design.layers.map(({ group }) => group?.id),
  )
  assert.equal(groups.size, 3)
  let count = 0
  const renamed = renameGroups(groupLayers(stack, ['a', 'b'], card), () =>
    String(count++),
  )
  assert.equal(count, 1)
  assert.equal(renamed.filter(({ group }) => group?.id === '0').length, 2)
})

test('a group is aligned as one piece', () => {
  const pair = [
    layer('a', { x: 300, group: card }),
    layer('b', { x: 500, group: card }),
  ]
  const canvas = { width: 1200, height: 630 }
  const [a, b] = alignLayers(pair, 'left', canvas)
  assert.equal(a.x, 50)
  assert.equal(b.x - a.x, 200)
})

test('the spots are read back from where a box is', () => {
  const canvas = { width: 1200, height: 630 }
  const box = { width: 500, height: 300 }
  for (const runsOff of [false, true])
    for (const spot of spots) {
      const { x, y } = spotCenter(spot, box, canvas, runsOff)
      const bounds = {
        left: x - 250,
        right: x + 250,
        top: y - 150,
        bottom: y + 150,
      }
      const found = spotOf(bounds, canvas)
      assert.deepEqual(found.spot, spot)
    }
  const loose = { left: 10, right: 210, top: 33, bottom: 90 }
  assert.equal(spotOf(loose, canvas), null)
})

test('the middle is one of many spots, and keeps the edge that was asked for', () => {
  const canvas = { width: 1200, height: 630 }
  const middle = { left: 350, right: 850, top: 165, bottom: 465 }
  assert.equal(spots.length, 35)
  assert.equal(spotOf(middle, canvas).runsOff, false)
  assert.deepEqual(spotOf(middle, canvas, true), {
    spot: { x: 0, y: 0 },
    runsOff: true,
  })
  // With no room to move, every spot is the middle.
  const wide = { left: 72, right: 1128, top: 72, bottom: 558 }
  assert.deepEqual(spotOf(wide, canvas).spot, { x: 0, y: 0 })
})

test('a place between two spots is read back as it was set', () => {
  const canvas = { width: 1200, height: 630 }
  const box = { width: 300, height: 120 }
  const at = spotCenter({ x: 0.2, y: -0.7 }, box, canvas, false)
  const side = sideOf({ ...box, ...at }, canvas, false)
  assert.ok(Math.abs(side.x - 0.2) < 1e-9 && Math.abs(side.y + 0.7) < 1e-9)
  const far = sideOf({ ...box, x: 5000, y: -5000 }, canvas, false)
  assert.deepEqual(far, { x: 1, y: -1 })
})

test('only a chosen backdrop repaints words, not a slider on the move', () => {
  let calls = 0
  const store = createEditorStore(createDesign(), {
    onBackdrop: (design) => {
      calls++
      return design
    },
  })
  store.getState().updateBackdrop({ grain: 4 }, 'grain')
  assert.equal(calls, 0)
  store.getState().updateBackdrop({ kind: 'gradient' })
  assert.equal(calls, 1)
})
