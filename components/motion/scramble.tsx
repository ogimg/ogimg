'use client'

import { useEffect, useRef } from 'react'

const glyphs = 'ABCDEFGHKMNPRSTUVWXYZabcdeghkmnopqrsuvwxyz0123456789'

/**
 * Settles into its text letter by letter, once when it appears and again on
 * hover. Screen readers only ever get the real word.
 */
export function Scramble({ children }: { children: string }) {
  const label = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const element = label.current
    const trigger = element?.closest('a') ?? element
    if (!element || !trigger) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let timer: ReturnType<typeof setInterval> | undefined

    function run() {
      clearInterval(timer)
      let step = 0
      timer = setInterval(() => {
        step += 1
        const settled = step / 5
        if (!element) return
        element.textContent = Array.from(children, (letter, i) =>
          i < settled
            ? letter
            : glyphs[Math.floor(Math.random() * glyphs.length)],
        ).join('')
        if (settled >= children.length) clearInterval(timer)
      }, 34)
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      run()
      observer.disconnect()
    })
    observer.observe(element)
    trigger.addEventListener('pointerenter', run)
    return () => {
      clearInterval(timer)
      observer.disconnect()
      trigger.removeEventListener('pointerenter', run)
      element.textContent = children
    }
  }, [children])

  return (
    <>
      <span className="sr-only">{children}</span>
      <span
        ref={label}
        aria-hidden
        className="inline-block whitespace-nowrap underline decoration-foreground/30 underline-offset-4"
        style={{ width: `${children.length * 0.62}em` }}
      >
        {children}
      </span>
    </>
  )
}
