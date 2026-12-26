'use client'

import { type ReactNode, useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

/**
 * Mounts its children shortly before they scroll into view. Until then it
 * holds their place, so their code and pictures cost the first screen nothing.
 * Give it a `min-h` close to the real height.
 */
export function WhenNear({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  const place = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    if (!place.current) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setNear(true)
        observer.disconnect()
      },
      { rootMargin: '700px 0px' },
    )
    observer.observe(place.current)
    return () => observer.disconnect()
  }, [])
  return (
    <div ref={place} className={cn('flex flex-1 flex-col', className)}>
      {near && (
        <div className="flex min-w-0 flex-1 flex-col *:w-full">{children}</div>
      )}
    </div>
  )
}
