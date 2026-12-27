'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'
import { Hairline } from '@/components/layout/hairline'

const LiveCanvas = dynamic(
  () => import('./live-canvas').then((module) => module.LiveCanvas),
  { ssr: false },
)

/**
 * True once the page has loaded and the browser has nothing else to do. The
 * editor engine is the heaviest thing here, so the headline goes first.
 */
function useIdle() {
  const [idle, setIdle] = useState(false)
  useEffect(() => {
    // Safari has no idle callback.
    const soon = window.requestIdleCallback ?? ((run) => setTimeout(run, 200))
    let current = true
    const start = () => soon(() => current && setIdle(true), { timeout: 1500 })
    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })
    return () => {
      current = false
      window.removeEventListener('load', start)
    }
  }, [])
  return idle
}

/** The real editor canvas, set into the page. */
export function Playground() {
  const idle = useIdle()
  return (
    <div className="focus-in relative z-10 mx-auto grid w-full max-w-[1000px] justify-items-center gap-5 px-3 pb-8 [--i:9] md:px-6 md:pb-10">
      <div className="relative w-full rounded-[clamp(18px,2.6vw,30px)] bg-panel p-2 shadow-float md:p-2.5">
        <div className="aspect-[1200/630] w-full rounded-[clamp(12px,1.9vw,21px)] bg-tile">
          {idle && <LiveCanvas />}
        </div>
      </div>
      <div className="h-[54px] max-sm:h-[104px]" />
    </div>
  )
}

/** Closes the hero: the first row between the rails. */
export const PlaygroundNote = () => (
  <>
    <Hairline />
    <p className="px-6 py-5 text-center text-muted-foreground text-sm">
      This is the real canvas. Drag a layer, pull a corner, or double-click the
      headline.
    </p>
  </>
)
