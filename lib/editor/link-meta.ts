import type { LinkMeta } from './snippets'

/** Stands in for a domain until the person puts in their own. */
export const sampleHost = 'yoursite.com'

/** Most apps cut the words off near these lengths. */
export const linkLimits = { title: 60, description: 155 }

export type LinkCheck = {
  /** The tag it is about. The size belongs to the image. */
  id: 'title' | 'description' | 'image' | 'size' | 'url'
  ok: boolean
  text: string
}

/** A full web address, with a domain that has a dot in it. */
function isAddress(value: string) {
  try {
    const { protocol, hostname } = new URL(value)
    return protocol === 'https:' && hostname.includes('.')
  } catch {
    return false
  }
}

/** Large link cards are 1.91 to 1. A little more or less loses nothing. */
function sizeCheck({ width, height }: LinkMeta): LinkCheck {
  const size = `${width} × ${height}`
  const ratio = width / height
  if (Math.abs(ratio - 1.91) > 0.12)
    return {
      id: 'size',
      ok: false,
      text: `${size} will be cropped. Link cards are 1200 × 630.`,
    }
  if (width < 1200)
    return {
      id: 'size',
      ok: false,
      text: `${size} may look soft. Use at least 1200 × 630.`,
    }
  return { id: 'size', ok: true, text: `${size} fits a large link card.` }
}

/** Whether an app shows all of a text, and what to do when it does not. */
function textCheck(
  id: 'title' | 'description',
  value: string,
  missing: string,
): LinkCheck {
  const { length } = value
  const limit = linkLimits[id]
  if (!value.trim()) return { id, ok: false, text: missing }
  if (length > limit)
    return {
      id,
      ok: false,
      text: `The ${id} has ${length} letters. Some apps stop at ${limit}.`,
    }
  return { id, ok: true, text: `The ${id} fits.` }
}

function addressCheck(
  id: 'url' | 'image',
  value: string,
  what: string,
): LinkCheck {
  if (!isAddress(value))
    return {
      id,
      ok: false,
      text: `Start the ${what} address with https:// and a domain.`,
    }
  if (new URL(value).hostname === sampleHost)
    return { id, ok: false, text: `Put in your own ${what} address.` }
  return { id, ok: true, text: `The ${what} address is complete.` }
}

/** What to look at before the link goes out. */
export const linkChecks = (meta: LinkMeta): LinkCheck[] => [
  textCheck('title', meta.title, 'Add a title.'),
  textCheck(
    'description',
    meta.description,
    'Add a description. Most apps show it.',
  ),
  addressCheck('image', meta.image, 'image'),
  sizeCheck(meta),
  addressCheck('url', meta.url, 'page'),
]
