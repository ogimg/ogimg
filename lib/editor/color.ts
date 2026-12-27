export function hexToRgb(hex: string): [number, number, number] {
  const value = hex.replace('#', '')
  const full =
    value.length === 3
      ? value
          .split('')
          .map((c) => c + c)
          .join('')
      : value.padEnd(6, '0')
  return [0, 2, 4].map((i) => Number.parseInt(full.slice(i, i + 2), 16)) as [
    number,
    number,
    number,
  ]
}

export const rgbToHex = (rgb: number[]) =>
  `#${rgb
    .map((channel) =>
      Math.round(Math.min(255, Math.max(0, channel)))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`

/** Relative luminance, 0 for black and 1 for white. */
export function luminance(hex: string) {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const c = channel / 255
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG contrast between two colors, from 1 to 21. */
export function contrast(a: string, b: string) {
  const [dark, light] = [luminance(a), luminance(b)].sort((x, y) => x - y)
  return (light + 0.05) / (dark + 0.05)
}

export const readableInk = (background: string) =>
  luminance(background) > 0.36 ? '#0b0b0d' : '#ffffff'

export const isHex = (value: string) =>
  /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)

export function mix(a: string, b: string, amount: number) {
  const from = hexToRgb(a)
  const to = hexToRgb(b)
  return rgbToHex(from.map((c, i) => c + (to[i] - c) * amount))
}

export const inks = [
  { name: 'Ultramarine', value: '#2440ff' },
  { name: 'Vermilion', value: '#f5411c' },
  { name: 'Leaf', value: '#0b8a4b' },
  { name: 'Violet', value: '#7a3cf0' },
  { name: 'Rose', value: '#e8347e' },
  { name: 'Graphite', value: '#17171a' },
] as const

export const swatches = [
  '#ffffff',
  '#e9e9ec',
  '#9a9aa3',
  '#17171a',
  '#2440ff',
  '#7a3cf0',
  '#e8347e',
  '#f5411c',
  '#ffb020',
  '#b6f34a',
  '#0b8a4b',
  '#19b5c9',
]
