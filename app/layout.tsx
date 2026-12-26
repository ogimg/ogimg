import { baseMetaData } from '@/app/metadata'
import { AppProvider } from '@/components/provider/app-provider'
import { fontVariables } from '@/lib/font-config'

import './globals.css'

export const metadata = baseMetaData

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <meta
          name="google-site-verification"
          content="w5pqIYKefSkNkCrhe5WoKX1BPM25ULWZ7l-te8OCrTo"
        />
      </head>
      <body className={`${fontVariables} font-sans antialiased`}>
        <AppProvider>{children}</AppProvider>
      </body>
    </html>
  )
}
