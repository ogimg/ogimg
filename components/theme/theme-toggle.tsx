'use client'

import { Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useRef } from 'react'
import { flushSync } from 'react-dom'
import { cn } from '@/lib/utils'

export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme()
  const sound = useRef<HTMLAudioElement>(null)

  function click() {
    sound.current ??= new Audio('/sounds/theme-toggle.mp3')
    sound.current.volume = 0.4
    sound.current.currentTime = 0
    sound.current.play().catch(() => {})
  }

  /** Dark comes down from the top. Light comes back up from the bottom. */
  function toggle() {
    const next = resolvedTheme === 'dark' ? 'light' : 'dark'
    click()
    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches
    if (!document.startViewTransition || reduced) {
      setTheme(next)
      return
    }
    const transition = document.startViewTransition(() => {
      flushSync(() => setTheme(next))
      // next-themes writes the class in an effect. Set it now for the snapshot.
      document.documentElement.classList.toggle('dark', next === 'dark')
    })
    const from = next === 'dark' ? 'inset(0 0 100% 0)' : 'inset(100% 0 0 0)'
    transition.ready
      .then(() =>
        document.documentElement.animate(
          { clipPath: [from, 'inset(0 0 0 0)'] },
          {
            duration: 700,
            easing: 'cubic-bezier(0.76, 0, 0.2, 1)',
            pseudoElement: '::view-transition-new(root)',
          },
        ),
      )
      .catch(() => {})
  }

  return (
    <button
      type="button"
      aria-label="Switch theme"
      title="Switch theme"
      onClick={toggle}
      className={cn(
        'pressable grid size-10 place-items-center rounded-[13px] text-muted-foreground hover:bg-foreground/[0.06] hover:text-foreground [&_svg]:size-[18px]',
        className,
      )}
    >
      <Sun className="dark:hidden" />
      <Moon className="hidden dark:block" />
    </button>
  )
}
