export type Scheme = 'light' | 'dark'

/** What the server reads from a page. Pictures travel as data URLs. */
export type Capture = {
  url: string
  image: string
  icon: string
  /** Its own Open Graph image, untouched when it can be. Empty without one. */
  card: string
  /** The largest heading on screen, which usually sells the page best. */
  headline: string
  title: string
  description: string
  /** Font family of the headline, as the page declares it. */
  font: string
  /** Page background, text and button colors. Empty when unclear. */
  paper: string
  ink: string
  accent: string
}

/** A part of a page, in CSS pixels from its top left corner. */
export type Area = { x: number; y: number; width: number; height: number }

export type PageSection = { name: string; y: number; height: number }

/** The whole page in one tall picture, one pixel for each CSS pixel. */
export type PagePicture = Capture & {
  width: number
  height: number
  sections: PageSection[]
}

/** One part of a page, at twice its size. */
export type AreaPicture = { image: string }

/** The tallest page and the tallest part that are photographed. */
export const pageLimits = { width: 1440, height: 14_000, area: 3000 }

/** Reads "x,y,width,height" and refuses anything outside a page. */
export function parseArea(text: string): Area | null {
  const [x, y, width, height, ...rest] = text.split(',').map(Number)
  const all = [x, y, width, height]
  if (rest.length || !all.every((n) => Number.isInteger(n) && n >= 0))
    return null
  if (width < 80 || x + width > pageLimits.width) return null
  if (height < 40 || height > pageLimits.area) return null
  return y + height > pageLimits.height ? null : { x, y, width, height }
}

export const captureErrors = {
  address:
    'That doesn’t look like a web address. Try something like stripe.com.',
  private: 'That address is on a private network, so it can’t be opened here.',
  missing: 'That page doesn’t exist. Check the address and try again.',
  blocked:
    'That site turns away automated visits. Upload a screenshot of it instead.',
  unreachable: 'That site didn’t answer. Check the address and try again.',
  slow: 'That site took too long to load. Try again, or upload a screenshot.',
  busy: 'A lot of sites are being opened right now. Try again in a minute.',
  unavailable:
    'Website capture isn’t set up on this server. Upload a screenshot instead.',
} as const

export type CaptureErrorCode = keyof typeof captureErrors

export class CaptureError extends Error {
  code: CaptureErrorCode
  constructor(code: CaptureErrorCode, cause?: unknown) {
    super(captureErrors[code], { cause })
    this.name = 'CaptureError'
    this.code = code
  }
}
