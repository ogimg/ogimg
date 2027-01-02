import assert from 'node:assert/strict'
import { test } from 'node:test'
import { gap, Wind } from '../components/dither/wind.ts'

const frame = 1 / 120
const at = (wind, x, y) => {
  const i = (Math.round(y / gap) * wind.columns + Math.round(x / gap)) * 2
  return [wind.offsets[i], wind.offsets[i + 1]]
}
const rested = () => {
  const wind = new Wind()
  wind.resize(960, 640)
  wind.point(480, 320)
  for (let i = 0; i < 360; i++) wind.step(frame)
  return wind
}

test('the mist parts around the pointer, and not in a jump', () => {
  const wind = new Wind()
  wind.resize(960, 640)
  wind.point(480, 320)
  wind.step(frame)
  assert.ok(Math.abs(at(wind, 560, 320)[0]) < 1)
  const open = rested()
  assert.ok(at(open, 560, 320)[0] > 12)
  assert.ok(at(open, 400, 320)[0] < -12)
  assert.ok(at(open, 480, 400)[1] > 12)
  assert.ok(Math.abs(at(open, 800, 320)[0]) < 0.5)
})

test('it never folds over itself', () => {
  const wind = rested()
  for (let x = gap; x < 928; x += gap)
    assert.ok(at(wind, x + gap, 320)[0] - at(wind, x, 320)[0] < gap)
})

test('it closes slowly, without swinging past, and then it rests', () => {
  const wind = rested()
  const open = at(wind, 560, 320)[0]
  wind.leave()
  let steps = 0
  let past = 0
  while (wind.moving && steps < 2400) {
    wind.step(frame)
    past = Math.min(past, at(wind, 560, 320)[0])
    steps++
  }
  assert.ok(steps * frame > 1 && steps * frame < 5)
  assert.ok(past > -0.05 * open)
  assert.ok(wind.offsets.every((offset) => offset === 0))
})
