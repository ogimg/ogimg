import { pageInks } from '@/components/theme/page-inks'
import {
  createDesign,
  createImage,
  createMark,
  createText,
  defaultBackdrop,
  sceneBackdrop,
} from '@/lib/editor/create'
import { withFrame } from '@/lib/editor/frames'
import { samples } from '@/lib/editor/samples'
import { dressed } from '@/lib/editor/wallpapers'

/** The page explains ogimg with ogimg: its own link, words and pictures. */
export const own = {
  domain: 'ogimg.art',
  title: 'Open Graph images worth clicking',
  description:
    'Paste a link and get a preview made from your own site. Free and open source.',
}

const editor = createImage({
  ...samples.editor,
  id: 'editor',
  name: 'The ogimg editor',
  x: 896,
  y: 352,
  width: 700,
  edgeOpacity: 42,
  radius: 16,
  shadow: 46,
  tiltX: 8,
  tiltY: -16,
  rotation: 2,
})

const mark = createMark({
  id: 'mark',
  mark: 'ogimg',
  name: 'Logo',
  x: 108,
  y: 108,
  width: 64,
  height: 64,
})

/** ogimg's cover, as the card in every app. */
export const ownCover = createDesign({
  id: 'own-cover',
  name: 'ogimg',
  backdrop: sceneBackdrop('clouds', pageInks[0].light, '#f8f9fb', {
    seed: 9.4,
    density: 50,
    clear: 'left',
  }),
  layers: [
    { ...mark, color: '#0b0b0d' },
    createText({
      id: 'headline',
      text: 'Your next\nlink preview',
      x: 74,
      y: 356,
      size: 82,
      weight: 580,
      lineHeight: 0.98,
    }),
    withFrame(editor, { frame: 'glass', edge: 13 }),
  ],
})

const board = createImage({
  ...samples.board,
  id: 'board',
  name: 'Picture',
  x: 858,
  y: 356,
  width: 610,
  edgeOpacity: 42,
  radius: 18,
  shadow: 46,
  tiltX: 8,
  tiltY: -16,
  rotation: 2,
})

/** What lies on the live canvas under the headline. */
export const heroDesign = createDesign({
  ...ownCover,
  id: 'hero',
  name: 'Playground',
  layers: [
    ...ownCover.layers.slice(0, 2),
    withFrame(board, { frame: 'glass', edge: 13 }),
  ],
})

/** The cover of a post about the wallpapers. */
export const newsCover = createDesign({
  id: 'news-cover',
  name: 'Wallpapers',
  backdrop: { ...defaultBackdrop, kind: 'wallpaper', ...dressed('horizon') },
  layers: [
    { ...mark, color: '#ffffff' },
    createText({
      id: 'headline',
      text: 'Twenty-six wallpapers\nfor your next link',
      x: 74,
      y: 176,
      size: 84,
      weight: 560,
      lineHeight: 0.98,
      color: '#ffffff',
    }),
  ],
})
