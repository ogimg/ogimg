import type { ReactNode } from 'react'
import { Footer } from '@/components/layout/footer'
import { Rails } from '@/components/layout/hairline'
import { Navbar } from '@/components/layout/navbar'
import { InkProvider } from '@/components/theme/ink'
import { cn } from '@/lib/utils'

type SitePageProps = {
  title: string
  intro: string
  /** The one thing to do here, under the introduction. */
  action?: ReactNode
  children: ReactNode
}

/** A page beside the landing page: one heading, then sections on the rails. */
export const SitePage = ({ title, intro, action, children }: SitePageProps) => (
  <InkProvider>
    <Navbar />
    <main>
      <Rails>
        <header className="grid justify-items-center gap-5 px-6 pt-40 pb-20 text-center md:pt-48 md:pb-24">
          <h1 className="focus-in max-w-3xl font-display font-medium text-[clamp(42px,6.4vw,74px)] leading-[0.96] tracking-[-0.052em]">
            {title}
          </h1>
          <p className="focus-in max-w-[46ch] text-[17px] text-muted-foreground leading-relaxed [--i:2]">
            {intro}
          </p>
          {action && <div className="focus-in mt-2 [--i:4]">{action}</div>}
        </header>
        {children}
      </Rails>
    </main>
    <Footer />
  </InkProvider>
)

type SiteSectionProps = {
  /** For links that lead here. */
  id?: string
  title: string
  text?: string
  /** The name goes above, and the contents get the full width. */
  wide?: boolean
  children: ReactNode
}

/** A section with its name on the left and its contents on the right. */
export const SiteSection = ({
  id,
  title,
  text,
  wide,
  children,
}: SiteSectionProps) => (
  <section
    id={id}
    className={cn(
      'grid gap-8 px-5 py-14 md:px-10 md:py-20',
      !wide && 'lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-14',
    )}
  >
    <div
      className={cn(wide && 'grid gap-x-14 lg:grid-cols-[260px_minmax(0,1fr)]')}
    >
      <h2 className="font-display font-medium text-[26px] leading-tight tracking-[-0.04em]">
        {title}
      </h2>
      {text && (
        <p
          className={cn(
            'mt-2.5 text-[15px] text-muted-foreground leading-relaxed',
            wide ? 'max-w-[62ch] lg:mt-1' : 'max-w-[42ch]',
          )}
        >
          {text}
        </p>
      )}
    </div>
    <div className="min-w-0">{children}</div>
  </section>
)
