import { lookup } from 'node:dns/promises'
import { BlockList, isIP } from 'node:net'
import { CaptureError } from './types'

/**
 * The capture route opens addresses that strangers type, so it must never
 * reach the server's own network. Development allows it, because a site on
 * localhost is exactly what you want a preview of while you build it.
 */
const allowPrivate = process.env.NODE_ENV === 'development'

const reserved = new BlockList()
for (const [address, prefix] of [
  ['0.0.0.0', 8],
  ['10.0.0.0', 8],
  ['100.64.0.0', 10],
  ['127.0.0.0', 8],
  ['169.254.0.0', 16],
  ['172.16.0.0', 12],
  ['192.0.0.0', 24],
  ['192.0.2.0', 24],
  ['192.168.0.0', 16],
  ['198.18.0.0', 15],
  ['198.51.100.0', 24],
  ['203.0.113.0', 24],
  ['224.0.0.0', 3],
] as const)
  reserved.addSubnet(address, prefix, 'ipv4')
for (const [address, prefix] of [
  ['::', 127],
  ['64:ff9b::', 96],
  ['100::', 64],
  ['2001:db8::', 32],
  ['fc00::', 7],
  ['fe80::', 10],
  ['ff00::', 8],
] as const)
  reserved.addSubnet(address, prefix, 'ipv6')

export function isPrivateAddress(address: string) {
  const bare = address.replace(/^\[|\]$/g, '')
  const version = isIP(bare)
  // An IPv4 address dressed as IPv6 has no business in a public record.
  if (version === 0 || /^::ffff:/i.test(bare)) return true
  return reserved.check(bare, version === 6 ? 'ipv6' : 'ipv4')
}

/** Resolves a host once per capture and answers whether it may be opened. */
export function createHostGuard() {
  const known = new Map<string, Promise<boolean>>()
  async function check(host: string) {
    const bare = host.replace(/^\[|\]$/g, '')
    if (isIP(bare)) return !isPrivateAddress(bare)
    const found = await lookup(bare, { all: true }).catch(() => [])
    return (
      found.length > 0 &&
      !found.some(({ address }) => isPrivateAddress(address))
    )
  }
  return (url: URL): Promise<boolean> => {
    if (allowPrivate) return Promise.resolve(true)
    if (url.port && url.port !== '80' && url.port !== '443')
      return Promise.resolve(false)
    const { hostname } = url
    let answer = known.get(hostname)
    if (!answer) {
      answer = check(hostname)
      known.set(hostname, answer)
    }
    return answer
  }
}

export type HostGuard = ReturnType<typeof createHostGuard>

/** Refuses an address the browser really connected to, whatever DNS claimed. */
export function assertPublic(address: string | undefined) {
  if (allowPrivate || !address) return
  if (isPrivateAddress(address)) throw new CaptureError('private')
}

const maxIconBytes = 400_000

/** Downloads a small picture and checks every redirect on the way. */
export async function fetchIcon(address: string, allowed: HostGuard) {
  let url = new URL(address)
  if (url.protocol === 'data:')
    return address.startsWith('data:image/') && address.length < maxIconBytes
      ? address
      : ''
  for (let hop = 0; hop < 4; hop++) {
    if (!/^https?:$/.test(url.protocol) || !(await allowed(url))) return ''
    const response = await fetch(url, {
      redirect: 'manual',
      signal: AbortSignal.timeout(4000),
    })
    const next = response.headers.get('location')
    if (response.status >= 300 && response.status < 400 && next) {
      url = new URL(next, url)
      continue
    }
    const type = response.headers.get('content-type')?.split(';')[0] ?? ''
    const size = Number(response.headers.get('content-length') ?? 0)
    if (!response.ok || !type.startsWith('image/') || size > maxIconBytes)
      return ''
    const bytes = Buffer.from(await response.arrayBuffer())
    if (bytes.length > maxIconBytes) return ''
    return `data:${type};base64,${bytes.toString('base64')}`
  }
  return ''
}
