/**
 * Original pictures that ship with ogimg, for templates and the demo button.
 * All but `board` have a clear background, so they sit on any backdrop.
 *
 * Designs saved before these were drawn still use `dashboard`, `code` and
 * `phone`, which is why those files stay in `public/samples`.
 */
export const samples = {
  board: { asset: '/samples/board.webp', ratio: 2400 / 1500 },
  chart: { asset: '/samples/chart.webp', ratio: 1600 / 859 },
  goal: { asset: '/samples/goal.webp', ratio: 1100 / 1097 },
  keys: { asset: '/samples/keys.webp', ratio: 1600 / 1067 },
  toggle: { asset: '/samples/toggle.webp', ratio: 1600 / 796 },
  player: { asset: '/samples/player.webp', ratio: 1600 / 1035 },
  swatches: { asset: '/samples/swatches.webp', ratio: 1200 / 1015 },
  summit: { asset: '/samples/summit.webp', ratio: 1500 / 860 },
  ring: { asset: '/samples/ring.webp', ratio: 1500 / 1000 },
} as const
