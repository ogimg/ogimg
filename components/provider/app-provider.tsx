'use client'

import { Analytics } from '@vercel/analytics/next'
import { ThemeProvider } from 'next-themes'
import type { ReactNode } from 'react'
import { Toaster } from 'sonner'
import { TooltipProvider } from '@/components/ui/tooltip'

export function AppProvider({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <TooltipProvider delayDuration={450} skipDelayDuration={200}>
        {children}
      </TooltipProvider>
      <Toaster
        position="top-center"
        toastOptions={{
          classNames: {
            toast:
              '!rounded-[18px] !border-0 !bg-panel !text-foreground !shadow-float !font-sans',
            actionButton: '!rounded-[10px] !bg-tile !text-foreground',
          },
        }}
      />
      <Analytics />
    </ThemeProvider>
  )
}
