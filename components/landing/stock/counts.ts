import { fontIds } from '@/lib/editor/fonts'
import { galleryIds } from '@/lib/editor/gallery'
import { logoCount } from '@/lib/editor/more-logos'
import { parts } from '@/lib/editor/parts'
import { templates } from '@/lib/editor/templates'
import { wallpaperIds } from '@/lib/editor/wallpapers'
import type { StripId } from './strips'

/** Counted from the lists the editor uses, so they are always true. */
const shelves: { id: StripId; count: number; more?: true; name: string }[] = [
  { id: 'templates', count: templates.length, name: 'Templates' },
  { id: 'components', count: parts.length, name: 'Components' },
  {
    id: 'wallpapers',
    count: wallpaperIds.length + galleryIds.length,
    name: 'Wallpapers',
  },
  { id: 'logos', count: logoCount, more: true, name: 'Logos' },
  { id: 'fonts', count: fontIds.length, name: 'Fonts' },
]

/** How many of everything there is, as a figure and in words. */
export const inStock = shelves.map(({ id, count, more, name }) => {
  const number = count.toLocaleString('en')
  return {
    id,
    name,
    figure: more ? `${number}+` : number,
    label: `${more ? 'More than ' : ''}${number} ${name.toLowerCase()}`,
  }
})
