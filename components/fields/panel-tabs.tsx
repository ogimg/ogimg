'use client'

import type { LucideIcon } from 'lucide-react'
import type { KeyboardEvent } from 'react'
import { Tooltip } from '@/components/ui/tooltip'
import { playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'

export type PanelTab<T extends string> = {
  value: T
  label: string
  icon: LucideIcon
}

type PanelTabsProps<T extends string> = {
  label: string
  value: T
  tabs: PanelTab<T>[]
  onChange: (value: T) => void
  className?: string
}

/** How much wider the open tab is than the others, which only show an icon. */
const grown = 2.9

/** Tabs for a narrow panel. The open one makes room for its name. */
export function PanelTabs<T extends string>({
  label,
  value,
  tabs,
  onChange,
  className,
}: PanelTabsProps<T>) {
  const index = Math.max(
    0,
    tabs.findIndex((tab) => tab.value === value),
  )
  const total = tabs.length - 1 + grown

  function choose(next: T) {
    if (next === value) return
    onChange(next)
    playSound('select')
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const step = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[
      event.key
    ]
    if (!step) return
    event.preventDefault()
    const next = (index + step + tabs.length) % tabs.length
    choose(tabs[next].value)
    event.currentTarget
      .querySelectorAll<HTMLButtonElement>('[role="radio"]')
      [next]?.focus()
  }

  return (
    <div
      role="radiogroup"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={cn(
        'relative flex h-11 shrink-0 rounded-[14px] bg-tile-strong/70 p-1 dark:bg-tile',
        className,
      )}
    >
      <span
        aria-hidden
        className="absolute inset-y-1 rounded-[11px] bg-panel shadow-panel transition-[left] duration-320 ease-spring motion-reduce:transition-none dark:bg-tile-strong"
        style={{
          width: `calc((100% - 8px) * ${grown / total})`,
          left: `calc(4px + (100% - 8px) * ${index / total})`,
        }}
      />
      {tabs.map((tab, i) => {
        const open = i === index
        return (
          <Tooltip
            key={tab.value}
            label={tab.label}
            side="bottom"
            hidden={open}
          >
            {/* biome-ignore lint/a11y/useSemanticElements: the thumb needs a button-shaped radio. */}
            <button
              type="button"
              role="radio"
              aria-checked={open}
              aria-label={tab.label}
              tabIndex={open ? 0 : -1}
              onClick={() => choose(tab.value)}
              className="relative flex min-w-0 basis-0 items-center justify-center overflow-hidden rounded-[11px] font-medium text-[13px] text-muted-foreground tracking-[-0.02em] transition-[flex-grow,color] duration-320 ease-spring hover:text-foreground aria-checked:text-foreground motion-reduce:transition-none"
              style={{ flexGrow: open ? grown : 1 }}
            >
              <tab.icon className="size-4 shrink-0" />
              <span
                aria-hidden
                className={cn(
                  'overflow-hidden whitespace-nowrap transition-[max-width,opacity,margin] duration-320 ease-spring motion-reduce:transition-none',
                  open ? 'ml-1.5 max-w-28 opacity-100' : 'max-w-0 opacity-0',
                )}
              >
                {tab.label}
              </span>
            </button>
          </Tooltip>
        )
      })}
    </div>
  )
}
