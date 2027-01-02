import { readdir } from 'node:fs/promises'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { brands } from '../editor/brands'
import type { LogoEntry } from '../editor/more-logos'
import { isVisible, paintFor, square, type Tone } from './paint'

/** One logo, the way theSVG writes it down. */
type Source = {
  slug: string
  title: string
  aliases?: string[]
  license: string
  variants: Record<string, string>
}

// next.config.ts ships the files. Left to follow this, the build takes too many.
const folder = join(
  /* turbopackIgnore: true */ process.cwd(),
  'node_modules/@thesvg/icons/dist',
)

/**
 * Only logos that come under an open license. The collection also has files
 * marked as fair use, noncommercial or proprietary, which are not ours to ship.
 */
const open =
  /^(MIT|ISC|0BSD|BSD-[23]-Clause|Apache-2\.0|MPL-2\.0|PostgreSQL|Unlicense|CC0-1\.0|CC-BY-[34]\.0)$/
/** Adult sites, and three files that are empty. */
const unwanted = /^(chaturbate|onlyfans|logitech-g$|musescore-studio$|zenmux$)/

/** The ones to browse, picked by hand. */
const picked = new Set(brands.map(({ id }) => id))

const read = async (slug: string): Promise<Source | undefined> => {
  const file = pathToFileURL(
    join(/* turbopackIgnore: true */ folder, `${slug}.js`),
  ).href
  const { default: source } = await import(/* turbopackIgnore: true */ file)
  if (!source?.slug || unwanted.test(slug)) return undefined
  return picked.has(slug) || open.test(source.license) ? source : undefined
}

const plain = (name: string) => name.toLowerCase().replace(/[^\p{L}\d]/gu, '')
/** The best file of a name that has several: not on a disc, most versions. */
const rank = ({ slug, variants }: Source) =>
  (slug.endsWith('-badge') ? 0 : 100) + Object.keys(variants).length

async function collect(): Promise<LogoEntry[]> {
  // An install from before this package was added still has to run.
  const files = await readdir(/* turbopackIgnore: true */ folder).catch(
    () => [],
  )
  const slugs = files
    .filter((file) => file.endsWith('.js') && file !== 'index.js')
    .map((file) => file.slice(0, -'.js'.length))
  const sources = await Promise.all(slugs.map(read))
  const known = new Set(
    brands.flatMap(({ id, name }) => [plain(id), plain(name)]),
  )
  const best = new Map<string, Source>()
  for (const source of sources) {
    if (!source) continue
    const name = plain(source.title)
    if (known.has(name) || known.has(plain(source.slug))) continue
    const other = best.get(name)
    if (!other || rank(source) > rank(other)) best.set(name, source)
  }
  return [...best.values()]
    .sort((one, other) => one.title.localeCompare(other.title, 'en'))
    .map(({ slug, title, aliases }) => [slug, title, aliases?.join(' ') ?? ''])
}

let collected: Promise<LogoEntry[]> | undefined

/** Every other logo of theSVG that may be shipped, for the search. */
export const moreLogos = () => {
  collected ??= collect()
  return collected
}

/** The file of one logo, made for a light or a dark page. */
export async function logoFile(slug: string, tone: Tone) {
  if (!/^[a-z\d][a-z\d-]*$/.test(slug)) return undefined
  const source = await read(slug).catch(() => undefined)
  if (!source) return undefined
  const { default: own, [tone]: made = own } = source.variants
  return square(paintFor(tone, isVisible(own, tone) ? own : made))
}
