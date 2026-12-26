export type Ink = {
  name: string
  /** For light paper, and for dark paper. */
  light: string
  dark: string
}

export const pageInks: Ink[] = [
  { name: 'Ultramarine', light: '#2440ff', dark: '#8b9cff' },
  { name: 'Vermilion', light: '#f5411c', dark: '#ff7d5c' },
  { name: 'Leaf', light: '#0b8a4b', dark: '#5fd39a' },
  { name: 'Violet', light: '#7a3cf0', dark: '#b394ff' },
  { name: 'Rose', light: '#e8347e', dark: '#ff86b4' },
  { name: 'Graphite', light: '#17171a', dark: '#f1f1f4' },
]
