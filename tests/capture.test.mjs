import assert from 'node:assert/strict'
import { test } from 'node:test'
import { isLink, parseSite, siteName } from '../lib/capture/address.ts'
import { createHostGuard, isPrivateAddress } from '../lib/capture/network.ts'

test('addresses are read the way people type them', () => {
  assert.equal(parseSite('stripe.com')?.href, 'https://stripe.com/')
  assert.equal(parseSite(' www.a.co/b?c=1 ')?.href, 'https://www.a.co/b?c=1')
  assert.equal(parseSite('localhost:3000')?.href, 'http://localhost:3000/')
  assert.equal(parseSite('http://a.dev')?.protocol, 'http:')
  for (const bad of ['', 'hello', 'two words.com', 'javascript:alert(1)'])
    assert.equal(parseSite(bad), null, bad)
  for (const bad of ['file:///etc/passwd', 'https://me:pw@a.com', 'a.b:x'])
    assert.equal(parseSite(bad), null, bad)
  assert.equal(siteName('https://www.example.com/pricing'), 'example.com')
})

test('pasted words are not mistaken for links', () => {
  for (const link of ['https://x.yz/z', 'tal.club', 'localhost:5173/demo'])
    assert.equal(isLink(link), true, link)
  for (const words of ['Notes v2.0', 'v2.0', 'index.ts', 'README.md', 'Hi.'])
    assert.equal(isLink(words), false, words)
})

test('private networks are refused', async () => {
  for (const address of [
    '127.0.0.1',
    '10.1.2.3',
    '169.254.169.254',
    '172.20.0.1',
    '192.168.1.1',
    '100.64.0.1',
    '0.0.0.0',
    '::1',
    '[::1]',
    'fd00::1',
    'fe80::1',
    '::ffff:127.0.0.1',
    'not an address',
  ])
    assert.equal(isPrivateAddress(address), true, address)
  for (const address of ['1.1.1.1', '8.8.8.8', '2606:4700::1111'])
    assert.equal(isPrivateAddress(address), false, address)

  const allowed = createHostGuard()
  for (const url of [
    'http://127.0.0.1/',
    'http://2130706433/',
    'http://0x7f.1/',
    'http://localhost/',
    'http://[::1]/',
    'https://1.1.1.1:8443/',
  ])
    assert.equal(await allowed(new URL(url)), false, url)
  assert.equal(await allowed(new URL('https://1.1.1.1/')), true)
})
