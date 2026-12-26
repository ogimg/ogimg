import { parseSite, siteName } from '../capture/address'
import {
  type Area,
  type AreaPicture,
  type Capture,
  type CaptureErrorCode,
  captureErrors,
  type PagePicture,
  type Scheme,
} from '../capture/types'
import { createId } from './create'
import type { Design, FontId, Picture, Subject, TextLayer } from './types'
import { importImage, keepImage, refreshImage, toWebp } from './upload'

/** Stands in for a headline until the person writes one. */
export const placeholderTitle = 'Say it in one line'

/** Families ogimg ships, matched against the page's own font name. */
const families: [RegExp, FontId][] = [
  [/jetbrains/i, 'jetbrains'],
  [/space.?mono/i, 'space-mono'],
  [/plex.?mono/i, 'plex-mono'],
  [/mono|courier|menlo|consolas/i, 'mono'],
  [/space.?grotesk/i, 'grotesk'],
  [/manrope/i, 'manrope'],
  [/figtree/i, 'figtree'],
  [/dm.?sans/i, 'dm-sans'],
  [/\bsora\b/i, 'sora'],
  [/jakarta/i, 'jakarta'],
  [/instrument.?sans/i, 'instrument-sans'],
  [/schibsted/i, 'schibsted'],
  [/\bsyne\b/i, 'syne'],
  [/fraunces/i, 'fraunces'],
  [/\blora\b/i, 'lora'],
  [/eb.?garamond/i, 'garamond'],
  [/gloock/i, 'gloock'],
  [/\banton\b/i, 'anton'],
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

const toBlob = async (dataUrl: string) => (await fetch(dataUrl)).blob()

async function store(dataUrl: string, add = importImage): Promise<Picture> {
  const { id, ratio } = await add(await toBlob(dataUrl))
  return { asset: id, ratio }
}

type Site = { address: string; scheme: Scheme; signal?: AbortSignal }

/** Asks the server to open a site. `extra` says how much of it is wanted. */
async function ask<T>(
  { address, scheme, signal }: Site,
  extra: Record<string, string> = {},
): Promise<T> {
  const url = parseSite(address)
  if (!url) throw new Error(captureErrors.address)
  const query = new URLSearchParams({ url: url.href, scheme, ...extra })
  const response = await fetch(`/api/capture?${query}`, { signal }).catch(
    (error: Error) => {
      if (error.name === 'AbortError') throw error
      throw new Error('You seem to be offline. Reconnect and try again.')
    },
  )
  if (response.ok) return response.json()
  const { code } = await response
    .json()
    .catch((): { code?: CaptureErrorCode } => ({}))
  throw new Error(captureErrors[code as CaptureErrorCode] ?? captureErrors.slow)
}

/** Photographs the whole page, so a person can point at any part of it. */
export const readPage = (site: Site) => ask<PagePicture>(site, { view: 'page' })

const askArea = (site: Site, { x, y, width, height }: Area) =>
  ask<AreaPicture>(site, { area: [x, y, width, height].join() })

/** Everything a look needs, from what the server read and one picture. */
async function describe(
  capture: Capture,
  page: Picture,
  source: NonNullable<Subject['source']>,
): Promise<Subject> {
  const optional = (dataUrl: string, add = importImage) =>
    dataUrl ? store(dataUrl, add).catch(() => null) : null
  const [icon, card] = await Promise.all([
    optional(capture.icon),
    optional(capture.card, keepImage),
  ])
  const dark = source.scheme === 'dark'
  return {
    ...page,
    page,
    card,
    title: pickTitle(capture),
    description: shorten(capture.description),
    site: siteName(capture.url),
    icon: icon?.asset ?? '',
    font: matchFont(capture.font),
    paper: capture.paper || (dark ? '#0b0b0d' : '#ffffff'),
    ink: capture.ink || (dark ? '#ffffff' : '#0b0b0d'),
    accent: capture.accent,
    look: '',
    source,
  }
}

/** Opens a site and brings back everything a look needs. */
export async function readSite(
  site: Site & {
    /** The part to photograph. Without it, the top of the page. */
    area?: Area
    /** Skips the copy a cache may still hold. */
    fresh?: boolean
  },
): Promise<Subject> {
  const { scheme, area, signal, fresh } = site
  const [capture, part] = await Promise.all([
    ask<Capture>(site, fresh ? { at: createId('at') } : {}),
    area && askArea(site, area),
  ])
  const page = await store((part ?? capture).image)
  signal?.throwIfAborted()
  return describe(capture, page, { url: addressOf(site), scheme, area })
}

const addressOf = ({ address }: Site) => parseSite(address)?.href ?? address

/** Cuts a part out of the page picture, so it can be used at once. */
export async function cutPart(
  picture: PagePicture,
  site: Site,
  area: Area,
): Promise<Subject> {
  const image = new Image()
  await new Promise((resolve, reject) => {
    image.onload = resolve
    image.onerror = reject
    image.src = picture.image
  })
  const { x, y, width, height } = area
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  canvas
    .getContext('2d')
    ?.drawImage(image, x, y, width, height, 0, 0, width, height)
  const { id, ratio } = await importImage(await toWebp(canvas))
  const { scheme } = site
  return describe(
    picture,
    { asset: id, ratio },
    { url: addressOf(site), scheme, area },
  )
}

/** Swaps the first cut for a photo of the same part at twice the size. */
export async function sharpenPart(asset: string, site: Site, area: Area) {
  const { image } = await askArea(site, area)
  await refreshImage(asset, await toBlob(image))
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
