'use client'

import { useEffect, useRef, useState } from 'react'
import { Keyboard, type KeyboardHandle } from '@/components/keyboard/keyboard'
import { legendOf } from '@/components/keyboard/layout'
import {
  findShortcut,
  type Shortcut,
  shortcutGroups,
  shortcuts,
} from '@/lib/editor/shortcuts'
import { playSound } from '@/lib/sound'

const legendsOf = ({ keys }: Shortcut) => keys.map(legendOf)

/** Typed by itself until someone joins in: text, new colors, copy, export. */
const tour = ['Text', 'Surprise me', 'Arrow', 'Duplicate', 'Export']
  .map((label) => shortcuts.find((item) => item.label === label))
  .filter((item) => item !== undefined)

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement && target.matches('input, textarea, select')

/**
 * A keyboard that follows the real one. It only listens while it is on screen
 * and never takes a key away from the page.
 */
export function KeyDemo() {
  const [active, setActive] = useState<Shortcut>()
  const board = useRef<HTMLDivElement>(null)
  const keys = useRef<KeyboardHandle>(null)
  const held = useRef(new Set<string>())
  /** Set once a person has pressed something. */
  const joined = useRef(false)

  function press(code: string) {
    if (!joined.current) {
      joined.current = true
      keys.current?.release()
    }
    held.current.add(code)
    keys.current?.press(code)
    setActive(findShortcut(held.current))
    playSound('tick')
  }

  function release(code?: string) {
    if (code) held.current.delete(code)
    else held.current.clear()
    keys.current?.release(code)
  }

  function show(shortcut: Shortcut) {
    joined.current = true
    release()
    for (const code of shortcut.keys) keys.current?.press(code)
    setActive(shortcut)
    playSound('tick')
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: the handlers only touch refs and a setter.
  useEffect(() => {
    let visible = false
    let turn = 0
    let lift = 0
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (!visible) release()
      },
      { threshold: 0.35 },
    )
    if (board.current) observer.observe(board.current)

    const timer = setInterval(() => {
      if (!visible || joined.current || still || document.hidden) return
      const next = tour[turn++ % tour.length]
      for (const code of next.keys) keys.current?.press(code)
      setActive(next)
      lift = window.setTimeout(() => {
        if (!joined.current) keys.current?.release()
      }, 520)
    }, 1500)

    function onDown(event: KeyboardEvent) {
      if (!visible || event.repeat || isTyping(event.target)) return
      press(event.code)
    }
    function onUp({ code }: KeyboardEvent) {
      // macOS sends no key-up for letters that were held with Command.
      release(code.startsWith('Meta') ? undefined : code)
    }
    const letGo = () => release()
    window.addEventListener('keydown', onDown)
    window.addEventListener('keyup', onUp)
    window.addEventListener('blur', letGo)
    return () => {
      observer.disconnect()
      clearInterval(timer)
      clearTimeout(lift)
      window.removeEventListener('keydown', onDown)
      window.removeEventListener('keyup', onUp)
      window.removeEventListener('blur', letGo)
    }
  }, [])

  return (
    <div className="mx-auto grid w-full max-w-[980px] gap-8">
      <Keyboard
        board={board}
        handle={keys}
        screen={
          active
            ? { label: active.label, keys: legendsOf(active).join(' ') }
            : { label: 'Press any key', keys: '' }
        }
        onPress={press}
        onRelease={() => release()}
      />
      <div className="grid gap-x-10 gap-y-6 md:grid-cols-3">
        {shortcutGroups.map(({ title, shortcuts: items }) => (
          <div key={title}>
            <h4 className="px-3 pb-2 font-medium text-sm">{title}</h4>
            <ul>
              {items.map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    data-on={active === item || undefined}
                    onPointerDown={() => show(item)}
                    onPointerUp={() => release()}
                    onPointerLeave={() => release()}
                    onClick={({ detail }) => {
                      // A click without a pointer came from the keyboard.
                      if (detail) return
                      show(item)
                      setTimeout(release, 260)
                    }}
                    className="group flex h-9 w-full items-center justify-between rounded-[11px] px-3 text-[14px] text-muted-foreground transition-colors duration-150 hover:bg-tile hover:text-foreground data-on:bg-tile data-on:text-foreground"
                  >
                    {item.label}
                    <span className="flex gap-1">
                      {legendsOf(item).map((legend) => (
                        <kbd
                          key={legend}
                          className="grid h-6 min-w-6 place-items-center rounded-[7px] bg-panel px-1.5 font-medium font-sans text-[12px] text-foreground shadow-[0_0_0_1px_var(--hairline),0_1.5px_0_0_var(--hairline)] transition-[background-color,color] duration-150 group-data-on:bg-ink group-data-on:text-white dark:group-data-on:text-[#0a0a0b]"
                        >
                          {legend}
                        </kbd>
                      ))}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}
