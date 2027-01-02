'use client'

import { type ReactNode, useDeferredValue, useMemo, useState } from 'react'
import { type IconEntry, iconLabel } from '@/lib/editor/more-icons'
import { search } from '@/lib/editor/search'
import type { MarkId } from '@/lib/editor/types'
import {
  drawMark,
  type MarkLook,
  markIds,
  marks,
  plainMark,
} from '@/lib/render/marks'
import { cn } from '@/lib/utils'
import { SearchField } from './search-field'
import { useCollection } from './use-collection'

const shown = 90

/** Draws an icon with the canvas code, so the menu matches the result. */
function MarkPicture({ id, className }: { id: MarkId; className?: string }) {
  return (
    <canvas
      aria-hidden
      width={48}
      height={48}
      className={cn('size-6 dark:invert', className)}
      ref={(canvas) => {
        const ctx = canvas?.getContext('2d')
        if (!ctx) return
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.clearRect(0, 0, 48, 48)
        ctx.translate(24, 24)
        drawMark(ctx, { mark: id }, 42, 42, '#0b0b0d')
      }}
    />
  )
}

const LinePicture = ({ paths }: { paths: string[] }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className="size-[21px]"
  >
    <path d={paths.join('')} />
  </svg>
)

const moreText = ([name, , also]: IconEntry) => ({
  name: name.replaceAll('-', ' '),
  also,
})

/** Our own icons to browse, and every Lucide icon to search. */
export function IconPicker({
  value,
  onPick,
  className,
  children,
}: {
  /** The icon that is used now. */
  value?: MarkLook
  onPick: (look: MarkLook, name: string) => void
  className?: string
  /** Shown under the icons until someone searches. */
  children?: ReactNode
}) {
  const [query, setQuery] = useState('')
  const typed = useDeferredValue(query.trim())
  const more = useCollection<IconEntry>('/lucide')
  const own = useMemo(
    () =>
      typed
        ? search(markIds, typed, (id) => ({ name: marks[id].label, also: id }))
        : markIds,
    [typed],
  )
  const found = useMemo(() => search(more, typed, moreText), [more, typed])
  const pickOwn = (id: MarkId) =>
    onPick({ mark: id, paths: undefined }, marks[id].label)
  const pickMore = ([name, paths]: IconEntry) =>
    onPick({ mark: plainMark, paths }, iconLabel(name))
  const button =
    'pressable grid aspect-square place-items-center rounded-xl hover:bg-tile aria-pressed:bg-tile-strong'
  const used = value?.paths?.join()
  return (
    <div className="grid gap-2">
      <SearchField
        label="Search icons"
        placeholder={`Search ${(markIds.length + more.length).toLocaleString('en')} icons`}
        value={query}
        onChange={setQuery}
        onEnter={() => {
          if (own[0]) pickOwn(own[0])
          else if (found[0]) pickMore(found[0])
        }}
      />
      <div className={cn('scroll-area -mr-1 pr-1', className)}>
        <div className="grid grid-cols-6 gap-1">
          {own.map((id) => (
            <button
              key={id}
              type="button"
              title={marks[id].label}
              aria-label={`${marks[id].label} icon`}
              aria-pressed={!used && value?.mark === id}
              onClick={() => pickOwn(id)}
              className={button}
            >
              <MarkPicture id={id} />
            </button>
          ))}
          {found.slice(0, shown).map((icon) => (
            <button
              key={icon[0]}
              type="button"
              title={iconLabel(icon[0])}
              aria-label={`${iconLabel(icon[0])} icon`}
              aria-pressed={used === icon[1].join()}
              onClick={() => pickMore(icon)}
              className={button}
            >
              <LinePicture paths={icon[1]} />
            </button>
          ))}
        </div>
        {typed && !own.length && !found.length && (
          <p className="px-1 py-6 text-center text-[13px] text-muted-foreground">
            No icon like that. Try another word.
          </p>
        )}
        {!typed && children}
      </div>
    </div>
  )
}
