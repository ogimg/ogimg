import { parseSite, siteName } from '../capture/address'
import {
  type Capture,
  type CaptureErrorCode,
  captureErrors,
  type Scheme,
} from '../capture/types'
import { createId } from './create'
import type { Design, FontId, Picture, Subject, TextLayer } from './types'
import { importImage } from './upload'

/** Stands in for a headline until the person writes one. */
export const placeholderTitle = 'Say it in one line'

/** Families ogimg ships, matched against the page's own font name. */
const families: [RegExp, FontId][] = [
  [/jetbrains/i, 'jetbrains'],
  [/mono|courier|menlo|consolas/i, 'mono'],
  [/space.?grotesk/i, 'grotesk'],
  [/bricolage/i, 'bricolage'],
  [/outfit/i, 'outfit'],
  [/unbounded/i, 'unbounded'],
  [/archivo/i, 'archivo'],
  [/bebas/i, 'bebas'],
  [/instrument.?serif/i, 'instrument'],
  [/newsreader/i, 'newsreader'],
  [/playfair/i, 'playfair'],
  [/dm.?serif/i, 'dm-serif'],
  [/\bgeist|_geist/i, 'geist'],
  [/\binter\b|_inter_|inter.?(var|tight|display)/i, 'inter'],
  [/georgia|times|garamond|tiempos|canela|(?<!sans-)serif/i, 'newsreader'],
]

export function matchFont(declared: string): FontId {
  // The first name is the one the page asked for. The rest are fallbacks.
  const [first = ''] = declared.split(',')
  const found = families.find(([name]) => name.test(first))
  return found?.[1] ?? 'host'
}

const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1)

const longest = 90

/** Rolling counters and split letters read back as a run of single marks. */
const isScrambled = (text: string) => /(?:(?:^|\s)\S(?=\s|$)){4}/.test(text)

/** Prefers the headline on the page, then the useful half of its title. */
export function pickTitle({
  headline,
  title,
}: Pick<Capture, 'headline' | 'title'>) {
  if (headline && !isScrambled(headline)) {
    if (headline.length <= longest) return headline
    // Some sites set a whole paragraph as the heading. It opens with the point.
    const [first] = headline.split(/(?<=[.!?])\s/)
    if (first.length <= longest) return first.replace(/\.$/, '')
  }
  const parts = title
    .split(/\s+[|–—·•]\s+|\s+-\s+|:\s+/)
    .filter((part) => part.length <= longest)
    .sort((x, y) => y.length - x.length)
  return capitalize(parts[0] ?? title.slice(0, longest))
}

/** Cuts at a sentence when one ends in time, and at a word otherwise. */
export function shorten(text: string, limit = 110) {
  if (text.length <= limit) return text
  const cut = text.slice(0, limit + 1)
  const sentence = cut.match(/^.{30,}[.!?](?=\s)/)?.[0]
  if (sentence) return sentence
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:–—-]$/, '')}…`
}

async function store(dataUrl: string): Promise<Picture> {
  const { id, ratio } = await importImage(await (await fetch(dataUrl)).blob())
  return { asset: id, ratio }
}

/** Opens a site on the server and brings back everything a look needs. */
export async function readSite(
  address: string,
  scheme: Scheme,
  signal: AbortSignal,
  /** Skips the copy a cache may still hold. */
  fresh = false,
): Promise<Subject> {
  const url = parseSite(address)
  if (!url) throw new Error(captureErrors.address)
  const query = new URLSearchParams({ url: url.href, scheme })
  if (fresh) query.set('at', createId('at'))
  const response = await fetch(`/api/capture?${query}`, { signal }).catch(
    (error: Error) => {
      if (error.name === 'AbortError') throw error
      throw new Error('You seem to be offline. Reconnect and try again.')
    },
  )
  if (!response.ok) {
    const { code } = await response
      .json()
      .catch((): { code?: CaptureErrorCode } => ({}))
    throw new Error(
      captureErrors[code as CaptureErrorCode] ?? captureErrors.slow,
    )
  }
  const capture: Capture = await response.json()
  const optional = (dataUrl: string) =>
    dataUrl ? store(dataUrl).catch(() => null) : null
  const [page, icon, card] = await Promise.all([
    store(capture.image),
    optional(capture.icon),
    optional(capture.card),
  ])
  signal.throwIfAborted()
  return {
    ...page,
    page,
    card,
    title: pickTitle(capture),
    description: shorten(capture.description),
    site: siteName(capture.url),
    icon: icon?.asset ?? '',
    font: matchFont(capture.font),
    paper: capture.paper || (scheme === 'dark' ? '#0b0b0d' : '#ffffff'),
    ink: capture.ink || (scheme === 'dark' ? '#ffffff' : '#0b0b0d'),
    accent: capture.accent,
    look: '',
    source: { url: url.href, scheme },
  }
}

/** An uploaded picture. Its words are left for the person to write. */
export const fromPicture = (asset: string, ratio: number): Subject => ({
  asset,
  ratio,
  page: null,
  card: null,
  title: '',
  description: '',
  site: '',
  icon: '',
  font: 'host',
  paper: '#ffffff',
  ink: '#0b0b0d',
  accent: '',
  look: '',
})

/** Words the person has already edited on the canvas, kept between looks. */
export function readWords(design: Design): Partial<Subject> {
  const find = (name: string) =>
    design.layers.find(
      (layer): layer is TextLayer =>
        layer.type === 'text' && layer.name === name,
    )?.text
  const title = find('Headline')
  const description = find('Description')
  const site = find('Site')
  return {
    ...(title && title !== placeholderTitle && { title }),
    ...(description && { description }),
    ...(site && { site }),
  }
}
