'use client'

import { Check, ChevronsUpDown, Search } from 'lucide-react'
import {
  type KeyboardEvent,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { fontGroups, fontIds, fontList } from '@/lib/editor/fonts'
import type { FontId } from '@/lib/editor/types'
import { fontFamily } from '@/lib/fonts'
import { playSound } from '@/lib/sound'
import { useEditor } from '../context'

type Shelf = 'All' | (typeof fontGroups)[number]

const shelves: Shelf[] = ['All', ...fontGroups]

/** The first few words of the layer, so a face is judged on the real thing. */
const sampleOf = (text: string) =>
  text.replace(/\s+/g, ' ').trim().slice(0, 28) || 'The quick brown fox'

/** One face. Its file loads when the row first comes near the list's view. */
function FontRow({
  font,
  words,
  selected,
  onChoose,
}: {
  font: FontId
  words: string
  selected: boolean
  onChoose: () => void
}) {
  const row = useRef<HTMLButtonElement>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    if (!row.current) return
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setSeen(true),
      { rootMargin: '60px' },
    )
    observer.observe(row.current)
    return () => observer.disconnect()
  }, [])
  return (
    <button
      ref={row}
      type="button"
      role="option"
      aria-selected={selected}
      data-font={font}
      onClick={onChoose}
      className="flex h-[62px] items-center gap-2 rounded-[13px] px-3 text-left hover:bg-tile aria-selected:bg-ink-soft"
    >
      <span className="min-w-0 flex-1">
        <span
          className="block truncate pb-px text-[21px] leading-[1.25]"
          style={{
            fontFamily: seen ? fontFamily(font) : undefined,
            letterSpacing: `${fontList[font].tracking * 0.7}em`,
          }}
        >
          {words}
        </span>
        <span className="block truncate text-muted-foreground text-xs">
          {fontList[font].label}
        </span>
      </span>
      {selected && <Check className="size-4 shrink-0 text-ink" />}
    </button>
  )
}

/**
 * Every face, set in itself. It stays open after a choice, so one can be
 * compared with the next on the canvas.
 */
export function FontPicker({
  value,
  sample,
  onChange,
}: {
  value: FontId
  sample: string
  onChange: (font: FontId) => void
}) {
  const [open, setOpen] = useState(false)
  const [shelf, setShelf] = useState<Shelf>('All')
  const [query, setQuery] = useState('')
  const list = useRef<HTMLDivElement>(null)
  const id = useId()
  const layers = useEditor((state) => state.design.layers)
  const words = sampleOf(sample)

  const found = useMemo(() => {
    const wanted = query.trim().toLowerCase()
    const used = new Set(
      layers.flatMap((layer) => (layer.type === 'text' ? [layer.font] : [])),
    )
    return fontIds
      .filter((font) => {
        const { label, group } = fontList[font]
        if (wanted) return `${label} ${group}`.toLowerCase().includes(wanted)
        return shelf === 'All' || group === shelf
      })
      .toSorted((a, b) =>
        // Faces the design already uses are the likeliest next choice.
        shelf === 'All' && !wanted
          ? Number(used.has(b)) - Number(used.has(a))
          : 0,
      )
  }, [query, shelf, layers])

  function choose(font: FontId) {
    onChange(font)
    playSound('select')
  }

  /** Up and down try faces on, right from the search field. */
  function onKeyDown(event: KeyboardEvent) {
    const step = { ArrowUp: -1, ArrowDown: 1 }[event.key]
    if (event.key === 'Enter') setOpen(false)
    if (!step || !found.length) return
    event.preventDefault()
    const at = found.indexOf(value)
    const next = found[(at + step + found.length) % found.length]
    choose(next)
    list.current
      ?.querySelector(`[data-font="${next}"]`)
      ?.scrollIntoView({ block: 'nearest' })
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (next) setQuery('')
      }}
    >
      <PopoverTrigger
        aria-label="Font"
        className="pressable flex h-11 w-full min-w-0 items-center justify-between gap-2 rounded-[14px] bg-tile px-3.5 text-[15px] hover:bg-tile-strong"
      >
        <span className="truncate" style={{ fontFamily: fontFamily(value) }}>
          {fontList[value].label}
        </span>
        <ChevronsUpDown className="size-3.5 shrink-0 text-faint" />
      </PopoverTrigger>
      <PopoverContent
        side="left"
        align="start"
        className="flex max-h-[min(560px,var(--radix-popover-content-available-height))] w-[300px] flex-col gap-2 p-2"
      >
        <div className="flex h-11 shrink-0 items-center gap-2.5 rounded-[14px] bg-tile px-3.5 outline-2 outline-transparent focus-within:outline-ink">
          <Search aria-hidden className="size-4 shrink-0 text-faint" />
          <input
            role="combobox"
            aria-expanded
            aria-controls={id}
            aria-label="Search fonts"
            placeholder={`Search ${fontIds.length} fonts`}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={onKeyDown}
            className="h-full min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-faint max-md:text-base"
          />
        </div>
        {!query && (
          <div className="flex shrink-0 justify-between px-0.5">
            {shelves.map((name) => (
              <button
                key={name}
                type="button"
                aria-pressed={shelf === name}
                onClick={() => {
                  setShelf(name)
                  list.current?.scrollTo({ top: 0 })
                  playSound('tick')
                }}
                className="pressable h-7 rounded-full px-2.5 font-medium text-muted-foreground text-xs hover:text-foreground aria-pressed:bg-foreground aria-pressed:text-background"
              >
                {name}
              </button>
            ))}
          </div>
        )}
        <div
          ref={list}
          id={id}
          role="listbox"
          aria-label="Fonts"
          className="scroll-area -mr-1 grid min-h-0 flex-1 content-start gap-0.5 pr-1"
        >
          {found.map((font) => (
            <FontRow
              key={font}
              font={font}
              words={words}
              selected={font === value}
              onChoose={() => choose(font)}
            />
          ))}
          {!found.length && (
            <p className="px-3 py-8 text-center text-[13px] text-muted-foreground">
              No font by that name. Try serif, mono or hand.
            </p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  )
}
