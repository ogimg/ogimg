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
const daiViet = localFont({
  src: '../assets/fonts/dai-viet.woff2',
  weight: '400',
  variable: '--font-dai-viet',
  preload: false,
  adjustFontFallback: false,
})
const caveat = localFont({
  src: '../assets/fonts/caveat.woff2',
  weight: '400 700',
  preload: false,
  adjustFontFallback: false,
})
const manrope = localFont({
  src: '../assets/fonts/manrope.woff2',
  weight: '200 800',
  preload: false,
  adjustFontFallback: false,
})
const figtree = localFont({
  src: '../assets/fonts/figtree.woff2',
  weight: '300 900',
  preload: false,
  adjustFontFallback: false,
})
const dmSans = localFont({
  src: '../assets/fonts/dm-sans.woff2',
  weight: '100 900',
  preload: false,
  adjustFontFallback: false,
})
const sora = localFont({
  src: '../assets/fonts/sora.woff2',
  weight: '100 800',
  preload: false,
  adjustFontFallback: false,
})
const jakarta = localFont({
  src: '../assets/fonts/plus-jakarta-sans.woff2',
  weight: '200 800',
  preload: false,
  adjustFontFallback: false,
})
const instrumentSans = localFont({
  src: '../assets/fonts/instrument-sans.woff2',
  weight: '400 700',
  preload: false,
  adjustFontFallback: false,
})
const schibsted = localFont({
  src: '../assets/fonts/schibsted-grotesk.woff2',
  weight: '400 900',
  preload: false,
  adjustFontFallback: false,
})
const fraunces = localFont({
  src: [
    { path: '../assets/fonts/fraunces.woff2', style: 'normal' },
    { path: '../assets/fonts/fraunces-italic.woff2', style: 'italic' },
  ],
  weight: '100 900',
  preload: false,
  adjustFontFallback: false,
})
const lora = localFont({
  src: [
    { path: '../assets/fonts/lora.woff2', style: 'normal' },
    { path: '../assets/fonts/lora-italic.woff2', style: 'italic' },
  ],
  weight: '400 700',
  preload: false,
  adjustFontFallback: false,
})
const garamond = localFont({
  src: [
    { path: '../assets/fonts/eb-garamond.woff2', style: 'normal' },
    { path: '../assets/fonts/eb-garamond-italic.woff2', style: 'italic' },
  ],
  weight: '400 800',
  preload: false,
  adjustFontFallback: false,
})
const youngSerif = localFont({
  src: '../assets/fonts/young-serif.woff2',
  weight: '400',
  preload: false,
  adjustFontFallback: false,
})
const gloock = localFont({
  src: '../assets/fonts/gloock.woff2',
  weight: '400',
  preload: false,
  adjustFontFallback: false,
})
const spaceMono = localFont({
  src: [
    { path: '../assets/fonts/space-mono.woff2', weight: '400' },
    { path: '../assets/fonts/space-mono-bold.woff2', weight: '700' },
  ],
  preload: false,
  adjustFontFallback: false,
})
const plexMono = localFont({
  src: [
    { path: '../assets/fonts/ibm-plex-mono-400.woff2', weight: '400' },
    { path: '../assets/fonts/ibm-plex-mono-600.woff2', weight: '600' },
  ],
  preload: false,
  adjustFontFallback: false,
})
const syne = localFont({
  src: '../assets/fonts/syne.woff2',
  weight: '400 800',
  preload: false,
  adjustFontFallback: false,
})
const anton = localFont({
  src: '../assets/fonts/anton.woff2',
  weight: '400',
  preload: false,
  adjustFontFallback: false,
})
const bagel = localFont({
  src: '../assets/fonts/bagel-fat-one.woff2',
  weight: '400',
  preload: false,
  adjustFontFallback: false,
})
const silkscreen = localFont({
  src: [
    { path: '../assets/fonts/silkscreen.woff2', weight: '400' },
    { path: '../assets/fonts/silkscreen-bold.woff2', weight: '700' },
  ],
  preload: false,
  adjustFontFallback: false,
})
const shantell = localFont({
  src: '../assets/fonts/shantell-sans.woff2',
  weight: '300 800',
  preload: false,
  adjustFontFallback: false,
})
const gochi = localFont({
  src: '../assets/fonts/gochi-hand.woff2',
  weight: '400',
  preload: false,
  adjustFontFallback: false,
})

const pasture = localFont({
  src: '../assets/fonts/pasture.woff2',
  weight: '400',
  preload: false,
  adjustFontFallback: false,
})
const pastureStitch = localFont({
  src: '../assets/fonts/pasture-stitch.woff2',
  weight: '400',
  preload: false,
  adjustFontFallback: false,
})
const geistPixel = localFont({
  src: '../assets/fonts/geist-pixel.woff2',
  weight: '400',
  preload: false,
  adjustFontFallback: false,
})
const geistDots = localFont({
  src: '../assets/fonts/geist-pixel-dots.woff2',
  weight: '400',
  preload: false,
  adjustFontFallback: false,
})
const mynerve = localFont({
  src: '../assets/fonts/mynerve.woff2',
  weight: '400',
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
  'dai-viet': daiViet.style.fontFamily,
  manrope: manrope.style.fontFamily,
  figtree: figtree.style.fontFamily,
  'dm-sans': dmSans.style.fontFamily,
  sora: sora.style.fontFamily,
  jakarta: jakarta.style.fontFamily,
  'instrument-sans': instrumentSans.style.fontFamily,
  schibsted: schibsted.style.fontFamily,
  fraunces: fraunces.style.fontFamily,
  lora: lora.style.fontFamily,
  garamond: garamond.style.fontFamily,
  'young-serif': youngSerif.style.fontFamily,
  gloock: gloock.style.fontFamily,
  'space-mono': spaceMono.style.fontFamily,
  'plex-mono': plexMono.style.fontFamily,
  syne: syne.style.fontFamily,
  anton: anton.style.fontFamily,
  bagel: bagel.style.fontFamily,
  silkscreen: silkscreen.style.fontFamily,
  shantell: shantell.style.fontFamily,
  gochi: gochi.style.fontFamily,
  pasture: pasture.style.fontFamily,
  'pasture-stitch': pastureStitch.style.fontFamily,
  'geist-pixel': geistPixel.style.fontFamily,
  'geist-dots': geistDots.style.fontFamily,
  mynerve: mynerve.style.fontFamily,
}

export const interfaceFonts = [
  geist.variable,
  host.variable,
  mono.variable,
  daiViet.variable,
].join(' ')

export const fontFamily = (id: FontId) => `${families[id]}, sans-serif`

/** The loaded face alone. Waiting on a fallback would end the wait early. */
export const primaryFamily = (id: FontId) => families[id].split(',')[0]
