'use client'

import { useEffect, useRef, useState } from 'react'
import { playSound } from '@/lib/sound'

const keys: { key: string; label: string; match: string }[] = [
  { key: 'V', label: 'Select', match: 'v' },
  { key: 'T', label: 'Text', match: 't' },
  { key: 'I', label: 'Image', match: 'i' },
  { key: 'W', label: 'Website', match: 'w' },
  { key: 'R', label: 'Shape', match: 'r' },
  { key: 'A', label: 'Arrow', match: 'a' },
  { key: 'P', label: 'Pen', match: 'p' },
  { key: 'N', label: 'Steps', match: 'n' },
  { key: 'B', label: 'Redact', match: 'b' },
  { key: '⇧', label: 'Constrain', match: 'Shift' },
  { key: '⌥', label: 'Copy drag', match: 'Alt' },
  { key: '⌘', label: 'No snapping', match: 'Meta' },
]

/** The keycaps answer to the real keyboard. */
export function KeyDemo() {
  const [down, setDown] = useState<string | null>(null)
  const board = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let visible = false
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
    })
    if (board.current) observer.observe(board.current)
    function press(event: KeyboardEvent) {
      if (!visible || event.repeat) return
      if ((event.target as HTMLElement).matches?.('input, textarea')) return
      const name = event.key.length === 1 ? event.key.toLowerCase() : event.key
      if (!keys.some((item) => item.match === name)) return
      setDown(name)
      playSound('tick')
    }
    const release = () => setDown(null)
    window.addEventListener('keydown', press)
    window.addEventListener('keyup', release)
    window.addEventListener('blur', release)
    return () => {
      observer.disconnect()
      window.removeEventListener('keydown', press)
      window.removeEventListener('keyup', release)
      window.removeEventListener('blur', release)
    }
  }, [])
  return (
    <div ref={board} className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
      {keys.map(({ key, label, match }) => (
        <div
          key={key}
          data-down={down === match || undefined}
          className="grid h-[96px] content-between rounded-[18px] bg-panel p-3.5 shadow-[0_0_0_1px_var(--hairline),0_4px_0_0_var(--hairline)] transition-[transform,box-shadow,background-color,color] duration-100 ease-out data-down:translate-y-[3px] data-down:bg-ink data-down:text-white data-down:shadow-[0_0_0_1px_var(--ink),0_1px_0_0_var(--ink)] dark:data-down:text-[#0a0a0b]"
        >
          <kbd className="font-display font-medium text-xl leading-none">
            {key}
          </kbd>
          <span className="text-xs opacity-65">{label}</span>
        </div>
      ))}
    </div>
  )
}
