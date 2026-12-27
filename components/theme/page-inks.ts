export type Ink = {
  name: string
  /** For light paper, and for dark paper. */
  light: string
  dark: string
  /** For buttons, deep enough for white words on any paper. */
  button: string
}

export const pageInks: Ink[] = [
  { name: 'Ultramarine', light: '#2440ff', dark: '#8b9cff', button: '#3361f5' },
  { name: 'Vermilion', light: '#f5411c', dark: '#ff7d5c', button: '#e23d18' },
  { name: 'Leaf', light: '#0b8a4b', dark: '#5fd39a', button: '#0b8449' },
  { name: 'Violet', light: '#7a3cf0', dark: '#b394ff', button: '#7440ee' },
  { name: 'Rose', light: '#e8347e', dark: '#ff86b4', button: '#dc2c73' },
  { name: 'Graphite', light: '#17171a', dark: '#f1f1f4', button: '#34343b' },
]
