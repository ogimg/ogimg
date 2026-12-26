'use client'

import { Moon, Sun, Volume2, VolumeX } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/tooltip'
import { isMuted, playSound, setMuted, subscribeMuted } from '@/lib/sound'

export function SoundToggle() {
  const muted = useSyncExternalStore(subscribeMuted, isMuted, () => false)
  const label = muted ? 'Turn sounds on' : 'Turn sounds off'
  return (
    <Tooltip label={label} side="bottom">
      <Button
        variant="ghost"
        size="icon"
        aria-label={label}
        onClick={() => {
          setMuted(!muted)
          playSound('toggle')
        }}
      >
        {muted ? <VolumeX /> : <Volume2 />}
      </Button>
    </Tooltip>
  )
}

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme()

  /** The new theme rises from the bottom and pushes the old one up. */
  function toggle() {
    const next = resolvedTheme === 'dark' ? 'light' : 'dark'
    playSound('theme')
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
    const move = (layer: 'old' | 'new', keyframes: Keyframe[]) =>
      document.documentElement.animate(keyframes, {
        duration: 780,
        easing: 'cubic-bezier(0.76, 0, 0.2, 1)',
        fill: 'both',
        pseudoElement: `::view-transition-${layer}(root)`,
      })
    transition.ready
      .then(() => {
        move('new', [
          { clipPath: 'inset(100% 0 0 0)', transform: 'translateY(12vh)' },
          { clipPath: 'inset(0 0 0 0)', transform: 'none' },
        ])
        move('old', [
          { transform: 'none', filter: 'brightness(1)' },
          { transform: 'translateY(-12vh)', filter: 'brightness(0.72)' },
        ])
      })
      .catch(() => {})
  }

  return (
    <Tooltip label="Switch theme" side="bottom">
      <Button
        variant="ghost"
        size="icon"
        aria-label="Switch theme"
        onClick={toggle}
      >
        <Sun className="dark:hidden" />
        <Moon className="hidden dark:block" />
      </Button>
    </Tooltip>
  )
}
