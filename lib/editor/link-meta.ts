import type { LinkMeta } from './snippets'

/** Most apps cut the words off near these lengths. */
export const linkLimits = { title: 60, description: 155 }

export type LinkCheck = {
  id: 'size' | 'title' | 'description' | 'address'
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

/** What to look at before the link goes out. */
export function linkChecks(meta: LinkMeta): LinkCheck[] {
  const { title, description, url, image } = meta
  const long = title.length > linkLimits.title
  const wordy = description.length > linkLimits.description
  const reachable = isAddress(url) && isAddress(image)
  return [
    sizeCheck(meta),
    {
      id: 'title',
      ok: Boolean(title.trim()) && !long,
      text: long
        ? 'Some apps will cut the title off.'
        : title.trim()
          ? 'The title fits.'
          : 'Add a title.',
    },
    {
      id: 'description',
      ok: Boolean(description.trim()) && !wordy,
      text: wordy
        ? 'Some apps will cut the description off.'
        : description.trim()
          ? 'The description fits.'
          : 'Add a description. Slack and Discord show it.',
    },
    {
      id: 'address',
      ok: reachable,
      text: reachable
        ? 'Both addresses are complete.'
        : 'Start both addresses with https:// and a domain.',
    },
  ]
}
