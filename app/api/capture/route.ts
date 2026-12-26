import type { NextRequest } from 'next/server'
import { parseSite } from '@/lib/capture/address'
import { captureArea, capturePage, captureSite } from '@/lib/capture/capture'
import {
  CaptureError,
  type CaptureErrorCode,
  parseArea,
} from '@/lib/capture/types'

export const maxDuration = 60

const statuses: Record<CaptureErrorCode, number> = {
  address: 400,
  private: 400,
  missing: 422,
  blocked: 422,
  unreachable: 422,
  slow: 504,
  busy: 429,
  unavailable: 503,
}

const live = process.env.NODE_ENV === 'production'
const window = 5 * 60_000
const allowance = 30
const visits = new Map<string, number[]>()

/** A light limit per visitor. It resets whenever the server restarts. */
function isOverLimit(visitor: string) {
  const now = Date.now()
  const recent = (visits.get(visitor) ?? []).filter((at) => now - at < window)
  recent.push(now)
  visits.set(visitor, recent)
  if (visits.size > 5000) visits.clear()
  return recent.length > allowance
}

const fail = (code: CaptureErrorCode) =>
  Response.json(
    { code, message: new CaptureError(code).message },
    { status: statuses[code], headers: { 'Cache-Control': 'no-store' } },
  )

/**
 * Opens a site and answers with its hero. With `view=page` it answers with the
 * whole page, and with `area=x,y,width,height` with one sharp part of it.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl
  const url = parseSite(searchParams.get('url') ?? '')
  if (!url) return fail('address')
  if (live) {
    // Browsers send this header themselves, so other sites cannot borrow it.
    if (request.headers.get('sec-fetch-site') !== 'same-origin')
      return new Response(null, { status: 403 })
    const visitor = request.headers.get('x-forwarded-for')?.split(',')[0]
    if (isOverLimit(visitor?.trim() || 'unknown')) return fail('busy')
  }
  try {
    const scheme = searchParams.get('scheme') === 'dark' ? 'dark' : 'light'
    const area = parseArea(searchParams.get('area') ?? '')
    const picture = area
      ? await captureArea(url, scheme, area)
      : searchParams.get('view') === 'page'
        ? await capturePage(url, scheme)
        : await captureSite(url, scheme)
    return Response.json(picture, {
      headers: {
        // The next person who asks for the same page gets this copy.
        'Cache-Control': live ? 'public, s-maxage=3600' : 'no-store',
      },
    })
  } catch (error) {
    if (error instanceof CaptureError) return fail(error.code)
    console.error('Capture failed', error)
    return fail('unreachable')
  }
}
