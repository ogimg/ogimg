'use client'

import type { CSSProperties, ReactNode } from 'react'
import { DitherClouds } from '@/components/dither/dither-clouds'
import { useInk } from '@/components/theme/ink'
import { LinkStart } from './link-start'

const order = (index: number) => ({ '--i': index }) as CSSProperties

/**
 * A clear sky for the headline, over clouds that lie along the bottom of the
 * window. It leaves room there for the top of the canvas on any screen.
 */
export function Hero({ star }: { star: ReactNode }) {
  const { tone } = useInk()
  return (
    <section className="relative flex h-[calc(100svh-clamp(88px,19svh,260px))] max-h-[1180px] min-h-[600px] items-center justify-center">
      <DitherClouds
        ink={tone}
        className="pointer-events-none absolute inset-x-0 top-0 h-[calc(100%+min(560px,52vw))] w-full"
      />
      <div className="relative grid w-full grid-cols-[minmax(0,1fr)] justify-items-center px-5 pt-16 pb-[7svh] text-center">
        <h1
          className="focus-in max-w-[9.6em] text-balance font-display font-medium text-[clamp(34px,min(10.6vw,11.4svh),132px)] leading-[0.92] tracking-[-0.058em]"
          style={order(3)}
        >
          Open Graph images worth clicking
        </h1>
        <p
          className="focus-in mt-[clamp(18px,2.6svh,30px)] max-w-[27em] text-pretty text-[clamp(16px,1.9svh,20px)] text-muted-foreground leading-normal"
          style={order(5)}
        >
          Paste a link and get a preview made from your own site. Free, open
          source, no account.
        </p>
        <div
          className="focus-in mt-[clamp(26px,4svh,46px)] grid w-full max-w-[480px] justify-items-center gap-[clamp(12px,1.8svh,20px)]"
          style={order(7)}
        >
          <LinkStart />
          {star}
        </div>
      </div>
    </section>
  )
}
