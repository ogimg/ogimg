import { ArrowRight } from 'lucide-react'
import type { CSSProperties } from 'react'
import { LogoMark } from '@/components/brand/logo'
import { Button } from '@/components/ui/button'
import RootLayout from './layout'

export const metadata = { title: 'Page not found – ogimg' }

const order = (index: number) => ({ '--i': index }) as CSSProperties

export default function NotFound() {
  return (
    <RootLayout>
      <main className="flex min-h-dvh flex-col items-center justify-center gap-7 px-6 text-center">
        <LogoMark className="focus-in size-16" />
        <div className="focus-in grid gap-3" style={order(1)}>
          <h1 className="font-display font-medium text-[clamp(36px,6vw,56px)] leading-none tracking-[-0.05em]">
            Nothing at this address
          </h1>
          <p className="text-[17px] text-muted-foreground">
            The page may have moved, or the link has a typo.
          </p>
        </div>
        {/* This standalone document needs a full navigation into the app. */}
        <div
          className="focus-in flex flex-wrap justify-center gap-2.5"
          style={order(2)}
        >
          <Button variant="primary" size="lg" asChild>
            <a href="/">
              Go home <ArrowRight />
            </a>
          </Button>
          <Button variant="secondary" size="lg" asChild>
            <a href="/editor">Open the editor</a>
          </Button>
        </div>
      </main>
    </RootLayout>
  )
}
