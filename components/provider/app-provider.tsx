'use client'

import { Analytics } from '@vercel/analytics/next'
import { ThemeProvider } from 'next-themes'
import type { ReactNode } from 'react'

export function AppProvider({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      {children}
      <Analytics />
    </ThemeProvider>
  )
}
