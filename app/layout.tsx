import { Analytics } from '@vercel/analytics/next'
import { baseMetaData } from '@/app/metadata'
import { ThemeProvider } from '@/components/provider/theme-provider'
import { interfaceFonts } from '@/lib/interface-fonts'

import './globals.css'

export const metadata = baseMetaData

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={interfaceFonts} suppressHydrationWarning>
      <head>
        <meta
          name="google-site-verification"
          content="w5pqIYKefSkNkCrhe5WoKX1BPM25ULWZ7l-te8OCrTo"
        />
      </head>
      <body>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Analytics />
        </ThemeProvider>
      </body>
    </html>
  )
}
