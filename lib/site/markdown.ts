import { questions } from '@/constants/faq'
import {
  absolute,
  legalLinks,
  machineLinks,
  productLinks,
  projectLinks,
  type SiteLink,
} from '@/constants/pages'
import { SITE_INFO } from '@/constants/site'
import { fontIds, fontPairs } from '@/lib/editor/fonts'
import { galleryIds } from '@/lib/editor/gallery'
import { canvasSizes } from '@/lib/editor/sizes'
import { templates } from '@/lib/editor/templates'
import { wallpaperIds, wallpapers } from '@/lib/editor/wallpapers'

const list = (links: SiteLink[]) =>
  links
    .map(
      ({ label, href, about }) => `- [${label}](${absolute(href)}): ${about}`,
    )
    .join('\n')

/** The index that https://llmstxt.org describes. */
export const llmsText = () => `# ogimg

> ${SITE_INFO.description}

ogimg runs in the browser. There is no account, no watermark and no API key. Pictures that people add never leave their device.

## Use it

${list(productLinks)}

## Read more

${list(machineLinks.filter(({ href }) => href === '/index.md'))}
${list([...projectLinks, ...legalLinks])}
`

/** The landing page without the page. */
export const indexMarkdown = () => `# Open Graph images worth clicking

> ${SITE_INFO.description}

Open the editor: ${absolute('/editor')}

## What it does

- **Start from a link.** Paste an address and ogimg photographs the page, reads its headline and colors, and lays them out in several looks. Open the whole page to pick another part of it.
- **Take the OG image a site already has.** Its own image lands on the canvas, ready to download as the original file or copy.
- **Templates from your websites.** Every site you open keeps a set of designs made from its page.
- **Backdrops.** ${wallpaperIds.length} editable wallpapers (${wallpaperIds.map((id) => wallpapers[id].name).join(', ')}), ${galleryIds.length} gallery images, mesh and fluid gradients, printed scenes, photos and solid colors, plus backdrops mixed from your picture.
- **Print effects.** Dither, scan, halftone and ASCII, on any picture.
- **Type.** ${fontIds.length} open source typefaces and ${fontPairs.length} pairs that set a whole design at once.
- **Annotations.** Arrows, pens, handwritten notes with hand-drawn arrows and marks, numbered steps, and pixelate or blur for anything private.
- **Templates.** ${templates.length} finished designs, every layer editable.
- **Sizes.** ${canvasSizes.length} canvases, from 1200 × 630 link cards to stories. Layers move with you when you switch.
- **Export.** PNG, JPEG or WebP at up to three times the size, or straight to the clipboard, with finished tags for HTML and Next.js.

## Questions

${questions.map(({ question, answer }) => `### ${question}\n\n${answer}`).join('\n\n')}

## Links

${list([...productLinks, ...projectLinks, ...legalLinks])}
`

/** Plain text that a reader sees in the browser instead of downloading. */
export const textResponse = (body: string, type: 'plain' | 'markdown') =>
  new Response(body, {
    headers: { 'content-type': `text/${type}; charset=utf-8` },
  })
