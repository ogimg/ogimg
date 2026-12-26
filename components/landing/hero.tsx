'use client'

import { ArrowRight, Github } from 'lucide-react'
import Link from 'next/link'
import type { CSSProperties } from 'react'
import { DitherClouds } from '@/components/dither/dither-clouds'
import { Button } from '@/components/ui/button'
import { SOCIAL_LINKS } from '@/constants/site'
import { useInk } from './ink'

const order = (index: number) => ({ '--i': index }) as CSSProperties

/** A clear sky for the headline, over clouds that drift behind the canvas. */
export function Hero() {
  const { tone } = useInk()
  return (
    <section className="relative flex h-[min(860px,calc(100svh-56px))] min-h-[600px] items-center justify-center">
      <DitherClouds
        ink={tone}
        className="absolute inset-x-0 top-0 h-[calc(100%+min(340px,36vw))] w-full pointer-events-none"
      />
      <div className="relative grid max-w-[840px] justify-items-center px-6 pb-20 text-center">
        <h1
          className="focus-in font-display font-medium text-[clamp(46px,7.2vw,84px)] leading-[0.94] tracking-[-0.055em] text-balance"
          style={order(3)}
        >
          Open Graph images worth clicking
        </h1>
        <p
          className="focus-in mt-6 max-w-[380px] text-[17px] text-muted-foreground leading-relaxed"
          style={order(5)}
        >
          Design link previews on a real canvas, right in your browser. Free,
          open source, no account.
        </p>
        <div
          className="focus-in mt-8 flex flex-wrap justify-center gap-2.5"
          style={order(7)}
        >
          <Button variant="primary" size="lg" asChild className="group">
            <Link href="/editor">
              Start designing
              <ArrowRight className="transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
            </Link>
          </Button>
          <Button variant="secondary" size="lg" asChild>
            <a href={SOCIAL_LINKS.github} target="_blank" rel="noreferrer">
              <Github /> Star on GitHub
            </a>
          </Button>
        </div>
      </div>
    </section>
  )
}
