import assert from 'node:assert/strict'
import { test } from 'node:test'
import { createDesign, createText, isBlank } from '../lib/editor/create.ts'
import {
  matchFont,
  pickTitle,
  readWords,
  shorten,
} from '../lib/editor/subject.ts'

test('a page title gives up its useful half', () => {
  const pick = (title, headline = '') => pickTitle({ title, headline })
  assert.equal(
    pick('Acme | Payroll for small teams'),
    'Payroll for small teams',
  )
  assert.equal(pick('Lumen: notes that think'), 'Notes that think')
  assert.equal(pick('Anything', 'Ship faster'), 'Ship faster')
  assert.equal(
    pick('Tal | Where bosses hire', 'Join 350K+ 0 1 2 3 0 1 2 K+ people'),
    'Where bosses hire',
  )
  assert.equal(
    pick(
      'Stripe',
      `Infrastructure to grow. ${'And much more besides. '.repeat(5)}`,
    ),
    'Infrastructure to grow',
  )
  assert.equal(pick('x', 'Plan A or B, 2 ways'), 'Plan A or B, 2 ways')
  assert.ok(pick('word '.repeat(60)).length <= 90)
})

test('long descriptions end at a sentence or a word', () => {
  assert.equal(shorten('Short.'), 'Short.')
  const two = `${'A plan that everyone can follow.'} ${'More words here. '.repeat(9)}`
  assert.match(shorten(two), /[.!?]$/)
  const long = shorten('steady '.repeat(40))
  assert.ok(long.length <= 111 && long.endsWith('steady…'))
})

test('fonts map to the closest one ogimg ships', () => {
  for (const [declared, id] of [
    ['Inter, sans-serif', 'inter'],
    ['__Inter_d65c78, __Inter_Fallback_d65c78', 'inter'],
    ['"Space Grotesk", serif', 'grotesk'],
    ['Georgia, serif', 'newsreader'],
    ['"Geist Mono"', 'mono'],
    ['geist, "geist Fallback"', 'geist'],
    ['"Helvetica Neue", Arial', 'host'],
    ['sans-serif', 'host'],
  ])
    assert.equal(matchFont(declared), id, declared)
})

test('edited words are read back from the canvas', () => {
  const design = createDesign({
    layers: [
      createText({ name: 'Headline', text: 'Mine now' }),
      createText({ name: 'Other', text: 'Ignored' }),
    ],
  })
  assert.deepEqual(readWords(design), { title: 'Mine now' })
  assert.equal(isBlank(design), false)
  assert.equal(isBlank(createDesign()), true)
})
