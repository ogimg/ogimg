import type { FontId } from '@/lib/editor/types'

/** What stands for a credit: a logo of theSVG, or a picture. */
export type CreditPicture =
  | { logo: string }
  | { picture: 'arrow' | 'cutout' }
  | { picture: 'state' | 'toast' | 'theme' | 'color' }

export type Credit = {
  name: string
  by: string
  /** What ogimg uses it for, in one sentence. */
  use: string
  license: string
  url: string
  show: CreditPicture
}

export const artCredits: Credit[] = [
  {
    name: 'theSVG',
    by: 'theSVG contributors',
    use: 'Every logo in the logo menu, more than 5,800 of them.',
    license: 'MIT',
    url: 'https://github.com/glincker/thesvg',
    show: { logo: 'thesvg' },
  },
  {
    name: 'Lucide',
    by: 'Lucide contributors',
    use: 'The icons of the site and the editor, and the 1,700 you can put on a cover.',
    license: 'ISC',
    url: 'https://lucide.dev',
    show: { logo: 'lucide' },
  },
  {
    name: 'React Icons',
    by: 'Goran Gajic and contributors',
    use: 'The logos of X and the other networks around the site.',
    license: 'MIT',
    url: 'https://github.com/react-icons/react-icons',
    show: { logo: 'react' },
  },
]

export const canvasCredits: Credit[] = [
  {
    name: 'chanhdai.com',
    by: 'Nguyen Chanh Dai',
    use: 'The idea of handwritten notes, the first arrow, and the Dai Viet font.',
    license: 'MIT',
    url: 'https://github.com/ncdai/chanhdai.com',
    show: { picture: 'arrow' },
  },
  {
    name: 'U²-Net',
    by: 'Xuebin Qin and co-authors',
    use: 'The model that finds the subject when you remove a background.',
    license: 'Apache 2.0',
    url: 'https://github.com/xuebinqin/U-2-Net',
    show: { picture: 'cutout' },
  },
  {
    name: 'ONNX Runtime',
    by: 'Microsoft',
    use: 'Runs that model in your browser, so your picture stays with you.',
    license: 'MIT',
    url: 'https://github.com/microsoft/onnxruntime',
    show: { logo: 'onnx' },
  },
]

export const codeCredits: Credit[] = [
  {
    name: 'Next.js',
    by: 'Vercel',
    use: 'The framework of the whole site.',
    license: 'MIT',
    url: 'https://github.com/vercel/next.js',
    show: { logo: 'nextdotjs' },
  },
  {
    name: 'React',
    by: 'Meta and contributors',
    use: 'Every button, panel and page.',
    license: 'MIT',
    url: 'https://github.com/facebook/react',
    show: { logo: 'react' },
  },
  {
    name: 'Tailwind CSS',
    by: 'Tailwind Labs',
    use: 'The styles.',
    license: 'MIT',
    url: 'https://github.com/tailwindlabs/tailwindcss',
    show: { logo: 'tailwindcss' },
  },
  {
    name: 'Radix UI',
    by: 'WorkOS',
    use: 'Menus, dialogs and switches that also work from the keyboard.',
    license: 'MIT',
    url: 'https://github.com/radix-ui/primitives',
    show: { logo: 'radix-ui' },
  },
  {
    name: 'Motion',
    by: 'Matt Perry',
    use: 'Most things that move.',
    license: 'MIT',
    url: 'https://github.com/motiondivision/motion',
    show: { logo: 'motion' },
  },
  {
    name: 'Zustand',
    by: 'Poimandres',
    use: 'Remembers your design while you work, and what you undo.',
    license: 'MIT',
    url: 'https://github.com/pmndrs/zustand',
    show: { picture: 'state' },
  },
  {
    name: 'Sonner',
    by: 'Emil Kowalski',
    use: 'The small messages at the edge of the screen.',
    license: 'MIT',
    url: 'https://github.com/emilkowalski/sonner',
    show: { picture: 'toast' },
  },
  {
    name: 'next-themes',
    by: 'Paco Coursey',
    use: 'Light, dark, and the one your computer uses.',
    license: 'MIT',
    url: 'https://github.com/pacocoursey/next-themes',
    show: { picture: 'theme' },
  },
  {
    name: 'react-colorful',
    by: 'Vlad Shilov',
    use: 'The color picker.',
    license: 'MIT',
    url: 'https://github.com/omgovich/react-colorful',
    show: { picture: 'color' },
  },
  {
    name: 'Puppeteer',
    by: 'The Chromium authors',
    use: 'Photographs a website when you start from a link.',
    license: 'Apache 2.0',
    url: 'https://github.com/puppeteer/puppeteer',
    show: { logo: 'puppeteer' },
  },
  {
    name: 'Biome',
    by: 'Biome contributors',
    use: 'Keeps the code tidy.',
    license: 'MIT or Apache 2.0',
    url: 'https://github.com/biomejs/biome',
    show: { logo: 'biome' },
  },
]

const geist = {
  by: 'Vercel, basement.studio',
  url: 'https://github.com/vercel/geist-font',
}
const pasture = {
  by: 'ogimg, after the X Window System',
  url: 'https://github.com/ogimg/ogimg/blob/HEAD/assets/fonts/LICENSE.md',
}
const google = (name: string) =>
  `https://fonts.google.com/specimen/${name.replaceAll(' ', '+')}`

/** Who drew each typeface. A new one does not compile until it is here. */
export const fontCredits: Record<FontId, { by: string; url: string }> = {
  geist,
  mono: geist,
  'geist-pixel': geist,
  'geist-dots': geist,
  host: { by: 'Element Type', url: google('Host Grotesk') },
  inter: { by: 'Rasmus Andersson', url: 'https://rsms.me/inter' },
  grotesk: { by: 'Florian Karsten', url: google('Space Grotesk') },
  bricolage: { by: 'Mathieu Triay', url: google('Bricolage Grotesque') },
  outfit: { by: 'Rodrigo Fuenzalida', url: google('Outfit') },
  unbounded: { by: 'NaN', url: google('Unbounded') },
  archivo: { by: 'Omnibus-Type', url: google('Archivo Black') },
  bebas: { by: 'Ryoichi Tsunekawa', url: google('Bebas Neue') },
  instrument: {
    by: 'Rodrigo Fuenzalida, Jordan Egstad',
    url: google('Instrument Serif'),
  },
  'instrument-sans': {
    by: 'Rodrigo Fuenzalida, Jordan Egstad',
    url: google('Instrument Sans'),
  },
  newsreader: { by: 'Production Type', url: google('Newsreader') },
  playfair: { by: 'Claus Eggers Sørensen', url: google('Playfair Display') },
  'dm-serif': { by: 'Colophon Foundry', url: google('DM Serif Display') },
  'dm-sans': { by: 'Colophon Foundry', url: google('DM Sans') },
  'space-mono': { by: 'Colophon Foundry', url: google('Space Mono') },
  jetbrains: { by: 'JetBrains', url: google('JetBrains Mono') },
  departure: { by: 'Helena Zhang', url: 'https://departuremono.com' },
  doto: { by: 'Óliver Lalan', url: google('Doto') },
  caveat: { by: 'Impallari Type', url: google('Caveat') },
  'dai-viet': { by: 'Nguyen Chanh Dai', url: 'https://chanhdai.com' },
  manrope: { by: 'Mikhail Sharanda', url: google('Manrope') },
  figtree: { by: 'Erik Kennedy', url: google('Figtree') },
  sora: { by: 'Jonathan Barnbrook, Julián Moncada', url: google('Sora') },
  jakarta: { by: 'Tokotype', url: google('Plus Jakarta Sans') },
  schibsted: { by: 'Bakken & Bæck', url: google('Schibsted Grotesk') },
  fraunces: { by: 'Undercase Type', url: google('Fraunces') },
  lora: { by: 'Cyreal', url: google('Lora') },
  garamond: { by: 'Georg Duffner, Octavio Pardo', url: google('EB Garamond') },
  'young-serif': { by: 'Bastien Sozeau', url: google('Young Serif') },
  gloock: { by: 'Duarte Pinto', url: google('Gloock') },
  'plex-mono': {
    by: 'Mike Abbink, Bold Monday',
    url: google('IBM Plex Mono'),
  },
  syne: { by: 'Bonjour Monde, Lucas Descroix', url: google('Syne') },
  anton: { by: 'Vernon Adams', url: google('Anton') },
  bagel: { by: 'Kyungwon Kim, JAMO', url: google('Bagel Fat One') },
  silkscreen: { by: 'Jason Kottke', url: google('Silkscreen') },
  shantell: {
    by: 'Shantell Martin, Arrow Type',
    url: google('Shantell Sans'),
  },
  gochi: { by: 'Huerta Tipográfica', url: google('Gochi Hand') },
  mynerve: { by: 'Carolina Short', url: google('Mynerve') },
  pasture,
  'pasture-stitch': pasture,
}
