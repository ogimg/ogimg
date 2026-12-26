import { ArrowRight } from 'lucide-react'
import type { CSSProperties } from 'react'
import { Logo, LogoMark } from '@/components/brand/logo'
import { Horizon } from '@/components/dither/horizon'
import { InkProvider } from '@/components/theme/ink'
import { ThemeToggle } from '@/components/theme/theme-toggle'
import { Button } from '@/components/ui/button'
import RootLayout from './layout'

export const metadata = { title: 'Page not found – ogimg' }

const order = (index: number) => ({ '--i': index }) as CSSProperties

/** The logo stands in for the zero. */
const FourZeroFour = () => (
  <p
    aria-hidden
    className="focus-in flex items-center font-display font-medium text-[clamp(130px,min(27vw,32svh),340px)] leading-[0.78] tracking-[-0.06em]"
  >
    4
    <LogoMark className="mx-[0.03em] size-[0.7em]" />4
  </p>
)

/**
 * A page of its own: it replaces the whole document, so its links load the
 * app again instead of moving inside it.
 */
export default function NotFound() {
  return (
    <RootLayout>
      <InkProvider>
        <div className="relative flex min-h-dvh flex-col overflow-hidden">
          <header className="flex items-center justify-between px-6 py-5 md:px-8">
            <a
              href="/"
              aria-label="ogimg home"
              className="pressable rounded-xl"
            >
              <Logo />
            </a>
            <ThemeToggle />
          </header>
          <main className="relative z-10 flex flex-1 flex-col items-center justify-center gap-8 px-6 pt-2 pb-[clamp(220px,min(32vw,42svh),420px)] text-center">
            <FourZeroFour />
            <div className="focus-in grid gap-3" style={order(2)}>
              <h1 className="font-display font-medium text-[clamp(28px,4vw,42px)] leading-none tracking-[-0.045em]">
                Nothing at this address
              </h1>
              <p className="text-[17px] text-muted-foreground">
                The page may have moved, or the link has a typo.
              </p>
            </div>
            <div
              className="focus-in flex flex-wrap justify-center gap-2.5"
              style={order(4)}
            >
              <Button variant="primary" size="lg" asChild className="group">
                <a href="/">
                  Go home
                  <ArrowRight className="transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
                </a>
              </Button>
              <Button variant="secondary" size="lg" asChild>
                <a href="/editor">Open the editor</a>
              </Button>
            </div>
          </main>
          <Horizon />
        </div>
      </InkProvider>
    </RootLayout>
  )
}
