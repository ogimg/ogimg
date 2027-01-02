import { ArrowRight } from 'lucide-react'
import type { CSSProperties } from 'react'
import { Logo } from '@/components/brand/logo'
import { LogoMenu } from '@/components/brand/logo-menu'
import { SimmeringMark } from '@/components/brand/simmering-mark'
import { Horizon } from '@/components/dither/horizon'
import { InkProvider } from '@/components/theme/ink'
import { ThemeToggle } from '@/components/theme/theme-toggle'
import { Button } from '@/components/ui/button'
import RootLayout from './layout'

export const metadata = { title: 'Page not found – ogimg' }

const order = (index: number) => ({ '--i': index }) as CSSProperties

/** The logo stands in for the zero, and something is cooking in it. */
const FourZeroFour = () => (
  <p
    aria-hidden
    className="focus-in flex items-center font-display font-medium text-[clamp(120px,min(27vw,28svh),320px)] leading-[0.78] tracking-[-0.06em]"
  >
    4
    <SimmeringMark className="mx-[0.07em] size-[0.7em]" />4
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
            <LogoMenu>
              <a
                href="/"
                aria-label="ogimg home"
                className="pressable rounded-xl"
              >
                <Logo />
              </a>
            </LogoMenu>
            <ThemeToggle />
          </header>
          <main className="grid shrink-0 justify-items-center gap-[clamp(20px,4svh,36px)] px-6 pt-[max(44px,9svh)] text-center">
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
          {/* The print starts just under the buttons and runs off the window.
              Its picture is 5 by 2, and the top of it is empty. */}
          <div className="relative mt-6 min-h-[220px] flex-1 overflow-hidden [--print:max(100vw,760px)]">
            <Horizon className="top-[max(calc(var(--print)*-0.11),calc(100%-var(--print)*0.4))] bottom-auto" />
          </div>
        </div>
      </InkProvider>
    </RootLayout>
  )
}
