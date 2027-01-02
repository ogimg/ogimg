'use client'

import dynamic from 'next/dynamic'
import { useEffect, useState } from 'react'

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

/**
 * The real editor canvas, set into the page: one white sheet with the picture
 * on it and its tools along the bottom. It is as wide as the rails, unless the
 * window is too low to show all of it.
 */
export function Playground() {
  const idle = useIdle()
  return (
    <div className="focus-in relative z-10 mx-auto w-full max-w-[max(720px,min(1160px,138svh))] px-3 pb-14 [--i:9] md:px-6 md:pb-20">
      <div className="rounded-[clamp(20px,2.6vw,32px)] bg-panel p-2 shadow-float md:p-3">
        <div className="relative aspect-[1200/630] w-full rounded-[clamp(12px,1.8vw,20px)] bg-tile">
          {idle && <LiveCanvas />}
        </div>
        {/* The tools hang below the canvas, and this is their room. */}
        <div className="h-[94px] sm:h-13 md:h-14" />
      </div>
    </div>
  )
}
