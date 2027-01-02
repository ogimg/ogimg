'use client'

import { Analytics, type BeforeSendEvent } from '@vercel/analytics/next'
import { ThemeProvider } from 'next-themes'
import type { ReactNode } from 'react'
import { Toaster } from 'sonner'
import { Confirmer } from '@/components/ui/confirm'
import { TooltipProvider } from '@/components/ui/tooltip'

/** Visits are counted without the link someone pasted or the design they opened. */
function withoutWork(event: BeforeSendEvent) {
  const url = new URL(event.url)
  url.searchParams.delete('url')
  url.searchParams.delete('design')
  return { ...event, url: url.href }
}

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
        <Confirmer />
      </TooltipProvider>
      <Toaster
        position="top-center"
        closeButton
        toastOptions={{
          classNames: {
            toast:
              '!rounded-[18px] !border-0 !bg-panel !text-foreground !shadow-float !font-sans',
            content: '!flex-1',
            actionButton: '!rounded-[10px] !bg-tile !text-foreground',
            // In the row, after the action, not on the corner of the toast.
            closeButton:
              '!static !order-last !size-7 !shrink-0 !transform-none !rounded-[10px] !border-0 !bg-transparent !text-muted-foreground hover:!bg-tile hover:!text-foreground [&_svg]:!size-4',
          },
        }}
      />
      <Analytics beforeSend={withoutWork} />
    </ThemeProvider>
  )
}
