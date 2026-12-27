import localFont from 'next/font/local'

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

export const interfaceFonts = `${geist.variable} ${host.variable}`
