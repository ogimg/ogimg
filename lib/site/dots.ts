import { pixelPath } from './pixels'

/** The order in which the dots of a small square are printed. */
const order = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
]

/** How many shades there are, from almost paper to solid ink. */
export const shades = 16

/** One square of print, four dots wide. More shade, more of it is printed. */
export const dots = (shade: number) =>
  pixelPath(
    order.map((row) => row.map((at) => (at < shade ? '#' : '.')).join('')),
  )
