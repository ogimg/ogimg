'use client'

import { Moon, Sun, Volume2, VolumeX } from 'lucide-react'
import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'
import { playSound, setSound, soundEnabled } from '@/lib/sound'

export function Preferences() {
  const { resolvedTheme, setTheme } = useTheme()
  const [enabled, setEnabled] = useState(true)
  useEffect(() => setEnabled(soundEnabled()), [])
  const soundLabel = enabled ? 'Mute sounds' : 'Enable sounds'

  return (
    <div className="preferences">
      <button
        type="button"
        className="icon-btn"
        title={soundLabel}
        aria-label={soundLabel}
        onClick={() => {
          setSound(!enabled)
          setEnabled(!enabled)
          playSound('select')
        }}
      >
        {enabled ? <Volume2 /> : <VolumeX />}
      </button>
      <button
        type="button"
        className="icon-btn"
        title="Toggle theme"
        aria-label="Toggle theme"
        onClick={() => {
          playSound('theme')
          setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')
        }}
      >
        <Sun className="dark:hidden" />
        <Moon className="hidden dark:block" />
      </button>
    </div>
  )
}
