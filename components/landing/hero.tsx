'use client'

import { Github } from 'lucide-react'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import { DitherClouds } from '@/components/dither/dither-clouds'
import { useInk } from '@/components/theme/ink'
import { Button } from '@/components/ui/button'
import { SOCIAL_LINKS } from '@/constants/site'
import { LinkStart } from './link-start'

const order = (index: number) => ({ '--i': index }) as CSSProperties

/** A clear sky for the headline, over clouds that drift behind the canvas. */
export function Hero() {
  const { tone } = useInk()
  return (
    <section className="relative flex h-[min(860px,calc(100svh-56px))] min-h-[600px] items-center justify-center">
      <DitherClouds
        ink={tone}
        className="absolute inset-x-0 top-0 h-[calc(100%+min(420px,42vw))] w-full pointer-events-none"
      />
      <div className="relative grid w-full max-w-[840px] grid-cols-[minmax(0,1fr)] justify-items-center px-6 pb-20 text-center">
        <h1
          className="focus-in font-display font-medium text-[clamp(46px,7.2vw,84px)] leading-[0.94] tracking-[-0.055em] text-balance"
          style={order(3)}
        >
          Open Graph images worth clicking
        </h1>
        <p
          className="focus-in mt-6 max-w-[420px] text-[17px] text-muted-foreground leading-relaxed"
          style={order(5)}
        >
          Paste a link and get a preview made from your own site. Free, open
          source, no account.
        </p>
        <div
          className="focus-in mt-8 grid w-full max-w-[420px] grid-cols-[minmax(0,1fr)] justify-items-center gap-3"
          style={order(7)}
        >
          <LinkStart />
          <p className="flex items-center gap-1 text-sm">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/editor">Start from scratch</Link>
            </Button>
            <Button variant="ghost" size="sm" asChild>
              <a href={SOCIAL_LINKS.github} target="_blank" rel="noreferrer">
                <Github /> Star on GitHub
              </a>
            </Button>
          </p>
        </div>
      </div>
    </section>
  )
}
