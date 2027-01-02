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

/** A round number below the real one, so it stays true as more are added. */
export const wallpaperCount = `${Math.floor((wallpaperIds.length + galleryIds.length) / 10) * 10}+`
export const newsTitle = `${wallpaperCount} wallpapers for your next link`

const line = {
  weight: 600,
  lineHeight: 1,
  color: '#ffffff',
} as const

/** One of those wallpapers. Both lines are as wide, and stay in the open sky. */
export const newsCover = createDesign({
  id: 'news-cover',
  name: 'Wallpapers',
  backdrop: {
    ...defaultBackdrop,
    kind: 'wallpaper',
    wallpaper: 'reeded-poppies',
  },
  layers: [
    createText({
      ...line,
      id: 'count',
      text: wallpaperCount,
      x: 58,
      y: 28,
      size: 240,
      font: 'host',
      tracking: -0.06,
    }),
    createText({
      ...line,
      id: 'headline',
      text: 'wallpapers',
      x: 64,
      y: 243,
      size: 93,
      weight: 560,
      tracking: -0.055,
    }),
  ],
})
