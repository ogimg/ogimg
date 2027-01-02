import { SITE_URL } from './site'

/** Every brand file and the link card, made with the site. */
export const BRAND_KIT = '/brand/kit.zip'

/** What the interface is made of. The values are the ones in globals.css. */
export const neutrals = [
  { name: 'White', value: '#ffffff', use: 'Cards' },
  { name: 'Paper', value: '#fbfbfc', use: 'Pages' },
  { name: 'Tile', value: '#f3f3f6', use: 'Fields' },
  { name: 'Grey', value: '#62626c', use: 'Second words' },
  { name: 'Night', value: '#151517', use: 'Cards in the dark' },
  { name: 'Black', value: '#0b0b0d', use: 'Words and logo' },
]

/** For posts, lists and articles. Nobody has to write these themselves. */
export const words = [
  { name: 'The name', text: 'ogimg', note: 'One word, always lowercase.' },
  {
    name: 'In one line',
    text: 'ogimg is a free, open source tool for making Open Graph images in your browser.',
  },
  {
    name: 'In a few lines',
    text: 'ogimg is a free, open source tool for designing Open Graph images, the pictures people see when a link is shared. Start from a website, a picture or a template, edit it on a real canvas, and export it without an account or a watermark. The pictures you add stay in your browser.',
  },
  { name: 'The address', text: SITE_URL },
]

export const badgeTones = ['light', 'dark'] as const

export type BadgeTone = (typeof badgeTones)[number]

const alt = 'Made with ogimg'
const badge = (tone: BadgeTone) => `${SITE_URL}/brand/badge-${tone}.svg`

/** The badge as code, for a README and for a page. */
export const badgeCode = (tone: BadgeTone) => ({
  Markdown: `[![${alt}](${badge(tone)})](${SITE_URL})`,
  HTML: `<a href="${SITE_URL}"><img src="${badge(tone)}" alt="${alt}" height="36"></a>`,
})
