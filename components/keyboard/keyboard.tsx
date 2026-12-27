'use client'

import { type PointerEvent, type RefObject, useImperativeHandle } from 'react'
import { LogoMark } from '@/components/brand/logo'
import { cn } from '@/lib/utils'
import { keyboardRows } from './layout'

export type KeyboardHandle = {
  press: (code: string) => void
  release: (code?: string) => void
}

type KeyboardProps = {
  board: RefObject<HTMLDivElement | null>
  handle: RefObject<KeyboardHandle | null>
  /** What the little screen says. */
  screen: { keys: string; label: string }
  onPress: (code: string) => void
  onRelease: () => void
}

const tones = {
  plain: '',
  quiet: '[--cap:var(--cap-quiet)] [--skirt:var(--skirt-quiet)]',
  ink: '[--cap:var(--ink)] [--skirt:color-mix(in_oklab,var(--ink),#000_26%)] text-white dark:text-[#0a0a0b]',
}

/**
 * A mechanical keyboard. Keys move by an attribute on their element, not
 * through React, so sixty of them can answer a press within one frame.
 */
export function Keyboard({
  board,
  handle,
  screen,
  onPress,
  onRelease,
}: KeyboardProps) {
  useImperativeHandle(handle, () => ({
    press(code) {
      const key = board.current?.querySelector(`[data-code="${code}"]`)
      key?.setAttribute('data-down', '')
    },
    release(code) {
      const which = code ? `[data-code="${code}"]` : '[data-down]'
      for (const key of board.current?.querySelectorAll(which) ?? [])
        key.removeAttribute('data-down')
    },
  }))

  function down(event: PointerEvent<HTMLDivElement>) {
    const key = (event.target as HTMLElement).closest<HTMLElement>(
      '[data-code]',
    )
    if (key?.dataset.code) onPress(key.dataset.code)
  }

  return (
    <div
      ref={board}
      role="img"
      aria-label="A keyboard that shows ogimg’s shortcuts"
      className="keyboard-case @container select-none rounded-[clamp(20px,2.6vw,34px)] p-[clamp(10px,1.4vw,18px)]"
    >
      <div className="flex items-center justify-between px-1.5 pb-[clamp(10px,1.4vw,18px)]">
        <LogoMark className="size-6 text-foreground/25" />
        <div className="keyboard-screen flex h-11 w-[clamp(220px,34%,320px)] items-center justify-between gap-4 rounded-[12px] px-4 font-mono text-[13px]">
          <span className="truncate">{screen.label}</span>
          <span className="shrink-0 opacity-60">{screen.keys}</span>
        </div>
      </div>
      <div
        className="keyboard-plate grid gap-0 rounded-[clamp(12px,1.6vw,20px)] p-[clamp(4px,0.6vw,8px)]"
        onPointerDown={down}
        onPointerUp={onRelease}
        onPointerLeave={onRelease}
        onPointerCancel={onRelease}
      >
        {keyboardRows.map((row) => (
          <div
            key={row[0].code}
            className="grid h-[6.35cqi] grid-cols-[repeat(60,minmax(0,1fr))]"
          >
            {row.map(({ code, legend, span, tone }) => (
              <span
                key={code}
                data-code={code}
                className={cn('keycap', tones[tone])}
                style={{ gridColumn: `span ${span}` }}
              >
                <span
                  className={cn(
                    'relative font-medium leading-none',
                    legend.length > 1 ? 'text-[1.15cqi]' : 'text-[1.6cqi]',
                  )}
                >
                  {legend}
                </span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
