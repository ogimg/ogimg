import type { ReactNode } from 'react'
import { baseMetaData } from '@/app/metadata'
import { AppProvider } from '@/components/provider/app-provider'
import { interfaceFonts } from '@/lib/fonts'

import './globals.css'

export const metadata = baseMetaData

export const viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#fbfbfc' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0b' },
  ],
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={interfaceFonts}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <meta
          name="google-site-verification"
          content="w5pqIYKefSkNkCrhe5WoKX1BPM25ULWZ7l-te8OCrTo"
        />
      </head>
      <body>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  )
}
