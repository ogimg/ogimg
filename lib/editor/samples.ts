/**
 * Original pictures that ship with ogimg, for templates and the demo button.
 * All but `board` and `editor` have a clear background, so they sit on any backdrop.
 *
 * Designs saved before these were drawn still use `dashboard`, `code` and
 * `phone`, which is why those files stay in `public/samples`.
 */
export const samples = {
  /** ogimg itself, used where the landing page needs a real product. */
  editor: { asset: '/samples/editor.webp', ratio: 2240 / 1720 },
  /** Two close-ups of the editor, for notes on a screenshot. */
  uiExport: { asset: '/samples/ui-export.webp', ratio: 948 / 954 },
  uiDetails: { asset: '/samples/ui-details.webp', ratio: 1317 / 1284 },
  /** A cover made and exported with ogimg. */
  cover: { asset: '/samples/pixel-cover.webp', ratio: 2400 / 1500 },
  board: { asset: '/samples/board.webp', ratio: 2400 / 1500 },
  chart: { asset: '/samples/chart.webp', ratio: 1600 / 859 },
  goal: { asset: '/samples/goal.webp', ratio: 1100 / 1097 },
  keys: { asset: '/samples/keys.webp', ratio: 1600 / 1067 },
  toggle: { asset: '/samples/toggle.webp', ratio: 1600 / 796 },
  player: { asset: '/samples/player.webp', ratio: 1600 / 1035 },
  swatches: { asset: '/samples/swatches.webp', ratio: 1200 / 1015 },
  summit: { asset: '/samples/summit.webp', ratio: 1500 / 860 },
  ring: { asset: '/samples/ring.webp', ratio: 1500 / 1000 },
  /** Modelled for ogimg: a glossy flower, and a ball in greys that is meant to
   * be printed with an effect. */
  bloom: { asset: '/samples/bloom.webp', ratio: 1 },
  ball: { asset: '/samples/ball.webp', ratio: 1 },
  /** The ogimg O in greys, also meant to be printed. */
  printedO: { asset: '/samples/printed-o.webp', ratio: 1 },
} as const

export type PagePart = {
  id: 'hero' | 'links' | 'features' | 'templates'
  name: string
  asset: string
  ratio: number
}

/** Four sections of ogimg's own page, for the landing page's picker. */
export const pageParts: PagePart[] = (
  ['hero', 'links', 'features', 'templates'] as const
).map((id) => ({
  id,
  name: id === 'links' ? 'covers' : id,
  asset: `/samples/page-${id}.webp`,
  ratio: 1440 / 860,
}))
