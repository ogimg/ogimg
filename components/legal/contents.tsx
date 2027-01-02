'use client'

import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

/** The parts of a long page. The one being read is the dark one. */
export function Contents({
  parts,
}: {
  parts: { id: string; title: string }[]
}) {
  const [current, setCurrent] = useState(parts[0].id)

  useEffect(() => {
    const watcher = new IntersectionObserver(
      (entries) => {
        const seen = entries.find(({ isIntersecting }) => isIntersecting)
        if (seen) setCurrent(seen.target.id)
      },
      // A thin line, a quarter of the way down the window.
      { rootMargin: '-25% 0px -75% 0px' },
    )
    for (const { id } of parts) {
      const part = document.getElementById(id)
      if (part) watcher.observe(part)
    }
    return () => watcher.disconnect()
  }, [parts])

  return (
    <nav
      aria-label="On this page"
      className="sticky top-32 self-start max-lg:hidden"
    >
      <h2 className="mb-3.5 font-medium text-sm">On this page</h2>
      <ol className="grid gap-2.5">
        {parts.map(({ id, title }) => (
          <li key={id}>
            <a
              href={`#${id}`}
              aria-current={id === current ? 'location' : undefined}
              className={cn(
                'rounded-md text-[15px] text-muted-foreground transition-colors duration-150 hover:text-foreground',
                id === current && 'text-foreground',
              )}
            >
              {title}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}
