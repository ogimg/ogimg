import localFont from 'next/font/local'
import type { FontId } from './editor/types'

/*
 * Fonts are self-hosted, so the page never waits on another server and exports
 * look the same offline. Only the two interface fonts are preloaded. The rest
 * download the first time a design uses them.
 */
const geist = localFont({
  src: '../assets/fonts/geist.woff2',
  weight: '100 900',
  variable: '--font-geist',
})
const host = localFont({
  src: '../assets/fonts/host-grotesk.woff2',
  weight: '300 800',
  variable: '--font-host',
})
const mono = localFont({
  src: '../assets/fonts/geist-mono.woff2',
  weight: '100 900',
  variable: '--font-mono-geist',
  preload: false,
  adjustFontFallback: false,
})
const inter = localFont({
  src: '../assets/fonts/inter.woff2',
  weight: '100 900',
  preload: false,
  adjustFontFallback: false,
})
const grotesk = localFont({
  src: '../assets/fonts/space-grotesk.woff2',
  weight: '300 700',
  preload: false,
  adjustFontFallback: false,
})
const bricolage = localFont({
  src: '../assets/fonts/bricolage-grotesque.woff2',
  weight: '200 800',
  preload: false,
  adjustFontFallback: false,
})
const outfit = localFont({
  src: '../assets/fonts/outfit.woff2',
  weight: '100 900',
  preload: false,
  adjustFontFallback: false,
})
const unbounded = localFont({
  src: '../assets/fonts/unbounded.woff2',
  weight: '200 900',
  preload: false,
  adjustFontFallback: false,
})
const archivo = localFont({
  src: '../assets/fonts/archivo-black.woff2',
  weight: '400',
  preload: false,
  adjustFontFallback: false,
})
const bebas = localFont({
  src: '../assets/fonts/bebas-neue.woff2',
  weight: '400',
  preload: false,
  adjustFontFallback: false,
})
const instrument = localFont({
  src: [
    { path: '../assets/fonts/instrument-serif.woff2', style: 'normal' },
    { path: '../assets/fonts/instrument-serif-italic.woff2', style: 'italic' },
  ],
  weight: '400',
  preload: false,
  adjustFontFallback: false,
})
const newsreader = localFont({
  src: '../assets/fonts/newsreader.woff2',
  weight: '200 800',
  preload: false,
  adjustFontFallback: false,
})
const playfair = localFont({
  src: '../assets/fonts/playfair-display.woff2',
  weight: '400 900',
  preload: false,
  adjustFontFallback: false,
})
const dmSerif = localFont({
  src: '../assets/fonts/dm-serif-display.woff2',
  weight: '400',
  preload: false,
  adjustFontFallback: false,
})
const jetbrains = localFont({
  src: '../assets/fonts/jetbrains-mono.woff2',
  weight: '100 800',
  preload: false,
  adjustFontFallback: false,
})
const departure = localFont({
  src: '../assets/fonts/departure-mono.woff2',
  weight: '400',
  preload: false,
  adjustFontFallback: false,
})
const doto = localFont({
  src: '../assets/fonts/doto.woff2',
  weight: '100 900',
  preload: false,
  adjustFontFallback: false,
})
const caveat = localFont({
  src: '../assets/fonts/caveat.woff2',
  weight: '400 700',
  preload: false,
  adjustFontFallback: false,
})

const families: Record<FontId, string> = {
  geist: geist.style.fontFamily,
  host: host.style.fontFamily,
  inter: inter.style.fontFamily,
  grotesk: grotesk.style.fontFamily,
  bricolage: bricolage.style.fontFamily,
  outfit: outfit.style.fontFamily,
  unbounded: unbounded.style.fontFamily,
  archivo: archivo.style.fontFamily,
  bebas: bebas.style.fontFamily,
  instrument: instrument.style.fontFamily,
  newsreader: newsreader.style.fontFamily,
  playfair: playfair.style.fontFamily,
  'dm-serif': dmSerif.style.fontFamily,
  mono: mono.style.fontFamily,
  jetbrains: jetbrains.style.fontFamily,
  departure: departure.style.fontFamily,
  doto: doto.style.fontFamily,
  caveat: caveat.style.fontFamily,
}

export const interfaceFonts = [
  geist.variable,
  host.variable,
  mono.variable,
].join(' ')

export const fontFamily = (id: FontId) => `${families[id]}, sans-serif`

/** The loaded face alone. Waiting on a fallback would end the wait early. */
export const primaryFamily = (id: FontId) => families[id].split(',')[0]
