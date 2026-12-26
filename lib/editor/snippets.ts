export type LinkMeta = {
  title: string
  description: string
  /** Where the page lives. */
  url: string
  /** Where the exported image will be hosted. */
  image: string
  width: number
  height: number
}

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')

export function htmlTags(meta: LinkMeta) {
  const property = (name: string, value: string | number) =>
    `<meta property="${name}" content="${escapeHtml(String(value))}" />`
  return [
    property('og:title', meta.title),
    ...(meta.description ? [property('og:description', meta.description)] : []),
    property('og:url', meta.url),
    property('og:type', 'website'),
    property('og:image', meta.image),
    property('og:image:width', meta.width),
    property('og:image:height', meta.height),
    '<meta name="twitter:card" content="summary_large_image" />',
  ].join('\n')
}

const quote = (value: string) =>
  `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, ' ')}'`

export function nextMetadata(meta: LinkMeta) {
  return `import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: ${quote(meta.title)},${
    meta.description && `\n  description: ${quote(meta.description)},`
  }
  openGraph: {
    url: ${quote(meta.url)},
    images: [
      { url: ${quote(meta.image)}, width: ${meta.width}, height: ${meta.height} },
    ],
  },
  twitter: { card: 'summary_large_image' },
}`
}
