import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  blurred,
  cutGround,
  isCutOut,
  plainGround,
  subjectBox,
} from '../lib/cutout/matte.ts'

const picture = (width, height, paint) => {
  const data = new Uint8ClampedArray(width * height * 4)
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) data.set(paint(x, y), (y * width + x) * 4)
  return { data, width, height }
}
const alpha = ({ data, width }, x, y) => data[(y * width + x) * 4 + 3]
const white = [255, 255, 255, 255]
const red = [200, 20, 20, 255]
const inside = (x, y, from, to) => x >= from && x < to && y >= from && y < to

// A red ring on white, with one pixel column that is half red, half white.
const ring = picture(40, 40, (x, y) => {
  if (inside(x, y, 16, 24)) return white
  if (inside(x, y, 10, 30)) return red
  if (x === 9 && y >= 10 && y < 30) return [228, 138, 138, 255]
  return white
})

test('a plain color around a picture is found, and a photo has none', () => {
  assert.deepEqual(plainGround(ring), [255, 255, 255])
  const photo = picture(40, 40, (x, y) => [x * 6, y * 6, 90, 255])
  assert.equal(plainGround(photo), null)
})

test('the ground goes, and the same color inside the subject stays', () => {
  const cut = cutGround(ring, [255, 255, 255])
  assert.equal(alpha(cut, 0, 0), 0)
  assert.equal(alpha(cut, 12, 12), 255)
  assert.equal(alpha(cut, 20, 20), 255)
})

test('a soft edge stays soft and loses the color of the ground', () => {
  const cut = cutGround(ring, [255, 255, 255])
  const edge = alpha(cut, 9, 20)
  assert.ok(edge > 100 && edge < 155, `${edge}`)
  const at = (20 * 40 + 9) * 4
  assert.deepEqual([...cut.data.slice(at, at + 3)], red.slice(0, 3))
})

test('a picture that is cut out already is left alone', () => {
  assert.equal(isCutOut(ring), false)
  assert.equal(isCutOut(cutGround(ring, [255, 255, 255])), true)
})

test('the subject box has room around it and stays in the picture', () => {
  const matte = new Float32Array(100 * 100)
  for (let y = 40; y < 60; y++)
    for (let x = 0; x < 20; x++) matte[y * 100 + x] = 1
  const box = subjectBox(matte, 100, 100)
  assert.equal(box.x, 0)
  assert.ok(box.y < 40 && box.y + box.height > 60)
  assert.equal(subjectBox(new Float32Array(100), 10, 10), null)
})

test('a blur keeps an even field even, right up to the edge', () => {
  const even = blurred(new Float32Array(60).fill(0.5), 10, 6, 3)
  for (const value of even) assert.ok(Math.abs(value - 0.5) < 1e-5)
})
