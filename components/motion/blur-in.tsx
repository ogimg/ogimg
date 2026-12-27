'use client'

import { type ComponentProps, useLayoutEffect, useRef } from 'react'
import { cn } from '@/lib/utils'

/**
 * Brings a block into focus the first time it scrolls into view. The server
 * sends it visible, so it still reads without JavaScript, and anything already
 * on screen is left alone.
 */
export function BlurIn({ className, ...props }: ComponentProps<'div'>) {
  const block = useRef<HTMLDivElement>(null)

  useLayoutEffect(() => {
    const element = block.current
    if (!element) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (element.getBoundingClientRect().top < window.innerHeight * 0.92) return
    element.dataset.waiting = ''
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        delete element.dataset.waiting
        observer.disconnect()
      },
      { rootMargin: '0px 0px -12% 0px' },
    )
    observer.observe(element)
    return () => {
      observer.disconnect()
      delete element.dataset.waiting
    }
  }, [])

  return (
    <div
      ref={block}
      className={cn(
        'transition-[opacity,filter,transform] duration-700 ease-out data-waiting:translate-y-5 data-waiting:opacity-0 data-waiting:blur-[10px]',
        className,
      )}
      {...props}
    />
  )
}
