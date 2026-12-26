import assert from 'node:assert/strict'
import { test } from 'node:test'
import { pageLimits, parseArea } from '../lib/capture/types.ts'
import {
  areaOf,
  drawArea,
  moveArea,
  resizeArea,
  sectionAt,
} from '../lib/editor/area.ts'

const page = { width: 1440, height: 5000 }
const area = { x: 200, y: 1000, width: 600, height: 400 }

test('only parts that are on a page can be asked for', () => {
  assert.deepEqual(parseArea('0,763,1440,760'), {
    x: 0,
    y: 763,
    width: 1440,
    height: 760,
  })
  for (const bad of [
    '',
    '1,2,3',
    '0,0,1440,600,9',
    '-1,0,400,400',
    '0,0,1500,600',
    '0,0,40,600',
    '0,0.5,400,400',
    `0,0,1440,${pageLimits.area + 1}`,
    `0,${pageLimits.height},1440,400`,
    'a,b,c,d',
  ])
    assert.equal(parseArea(bad), null, bad)
})

test('a part never leaves the page', () => {
  const far = { x: 9999, y: 9999 }
  assert.deepEqual(moveArea(area, far, page), { ...area, x: 840, y: 4600 })
  const back = moveArea(area, { x: -9999, y: -9999 }, page)
  assert.deepEqual([back.x, back.y], [0, 0])
})

test('a handle moves its own edge and leaves the others alone', () => {
  const taller = resizeArea(area, 's', { x: 0, y: 2000 }, page)
  assert.deepEqual(taller, { ...area, height: 1000 })
  const corner = resizeArea(area, 'nw', { x: 100, y: 900 }, page)
  assert.deepEqual(corner, { x: 100, y: 900, width: 700, height: 500 })
  // Pulling an edge past the opposite one stops at the smallest part.
  const tiny = resizeArea(area, 'e', { x: 0, y: 0 }, page)
  assert.equal(tiny.x, area.x)
  assert.ok(tiny.width >= 80)
  assert.ok(
    resizeArea(area, 's', { x: 0, y: 99_999 }, { ...page, height: 14_000 })
      .height <= pageLimits.area,
  )
})

test('a part can be drawn in any direction', () => {
  const drawn = { x: 300, y: 400, width: 500, height: 300 }
  const a = { x: 300, y: 400 }
  const b = { x: 800, y: 700 }
  assert.deepEqual(drawArea(a, b, page), drawn)
  assert.deepEqual(drawArea(b, a, page), drawn)
  const dot = drawArea({ x: 1439, y: 4999 }, { x: 1440, y: 5000 }, page)
  assert.ok(dot.x + dot.width <= page.width)
  assert.ok(dot.y + dot.height <= page.height)
})

test('a press finds the section under it', () => {
  const sections = [
    { name: 'Top', y: 0, height: 700 },
    { name: 'Middle', y: 720, height: 600 },
  ]
  assert.equal(sectionAt(sections, 10).name, 'Top')
  assert.equal(sectionAt(sections, 710).name, 'Top')
  assert.equal(sectionAt(sections, 900).name, 'Middle')
  assert.deepEqual(areaOf(sections[1], page), {
    x: 0,
    y: 720,
    width: 1440,
    height: 600,
  })
})
