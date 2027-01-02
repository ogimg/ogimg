import { createDesign, createText, defaultBackdrop } from '@/lib/editor/create'
import { galleryIds } from '@/lib/editor/gallery'
import { wallpaperIds } from '@/lib/editor/wallpapers'

/** The page explains ogimg with ogimg: its own link, words and pictures. */
export const own = {
  domain: 'ogimg.dev',
  title: 'Open Graph images worth clicking',
  description:
    'Paste a link and get a preview made from your own site. Free and open source.',
}

const count = wallpaperIds.length + galleryIds.length
export const newsTitle = `${count} wallpapers for your next link`

/** One of those wallpapers, with the count cut out of glass in front of it. */
export const newsCover = createDesign({
  id: 'news-cover',
  name: 'Wallpapers',
  backdrop: { ...defaultBackdrop, kind: 'wallpaper', wallpaper: 'afterglow' },
  layers: [
    createText({
      id: 'count',
      text: String(count),
      x: 600,
      y: 6,
      size: 510,
      font: 'host',
      weight: 700,
      align: 'center',
      tracking: -0.06,
      lineHeight: 1,
      color: '#ffffff',
      glass: { edge: 60, bend: 92, frost: 12, tint: 30 },
    }),
    createText({
      id: 'headline',
      text: 'wallpapers',
      x: 600,
      y: 474,
      size: 92,
      weight: 560,
      align: 'center',
      tracking: -0.055,
      lineHeight: 1,
      color: '#ffffff',
    }),
  ],
})
