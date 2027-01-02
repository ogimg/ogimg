/**
 * The ogimg mark, pixel by pixel: an O with light on one side, printed the way
 * the clouds on the homepage are. `#` is a printed pixel. `o` is one that the
 * light leaves out, and that fills in under the pointer.
 */
const pixels = [
  '...#o#o##...',
  '..#o#o####..',
  '.#o#o######.',
  '#o#o#..#####',
  'o#o#....####',
  '#o#......###',
  'o##......###',
  '####....####',
  '#####..#####',
  '.##########.',
  '..########..',
  '...######...',
]

/**
 * One outline for all pixels of a kind. Rows and columns are both drawn, so
 * they cover each other's joints and no hairlines show between pixels.
 */
function trace(kind: string) {
  const at = (x: number, y: number) => pixels[y]?.[x] === kind
  let path = ''
  for (let a = 0; a < pixels.length; a++) {
    for (let b = 0; b < pixels.length; b++) {
      if (at(b, a) && !at(b - 1, a)) {
        let end = b
        while (at(end, a)) end++
        path += `M${b} ${a}H${end}V${a + 1}H${b}Z`
      }
      if (at(a, b) && !at(a, b - 1)) {
        let end = b
        while (at(a, end)) end++
        if (end - b > 1) path += `M${a} ${b}H${a + 1}V${end}H${a}Z`
      }
    }
  }
  return path
}

/** Sharpest at 12, 24, 36 and so on, where every pixel is a whole one. */
export const mark = {
  grid: pixels.length,
  pixels,
  shape: trace('#'),
  light: trace('o'),
}
