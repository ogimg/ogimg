'use client'

import { ArrowUpRight, ChevronDown } from 'lucide-react'
import { AnimatePresence, LazyMotion, MotionConfig } from 'motion/react'
import * as m from 'motion/react-m'
import Link from 'next/link'
import { type ReactNode, type Ref, useEffect, useRef, useState } from 'react'
import { DesignPreview } from '@/components/design-preview'
import { Segmented } from '@/components/fields'
import { Button } from '@/components/ui/button'
import { useQueryTab } from '@/hooks/use-query-tab'
import {
  type Template,
  type TemplateGroup,
  templateGroups,
  templates,
} from '@/lib/editor/templates'
import { playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'

const filters: ('All' | TemplateGroup)[] = ['All', ...templateGroups]

const features = () =>
  import('@/lib/motion-features').then((module) => module.default)

/** Two rows on a wide screen. The rest arrives when it is asked for. */
const few = 6

/** Only cards near the top move. The rest of a long list is simply there. */
const lively = few * 2

/** Quick to leave, slow to settle, and it never bounces. */
const glide = {
  type: 'spring',
  stiffness: 260,
  damping: 32,
  mass: 0.9,
} as const

/**
 * One card. When the filter changes, a card that stays glides to its new
 * place, one that leaves sinks back, and a new one rises into the gap.
 */
function TemplateCard({
  template,
  index,
  ref,
}: {
  template: Template
  index: number
  /** AnimatePresence lifts a leaving card out of the grid through this. */
  ref?: Ref<HTMLLIElement>
}) {
  const delay = Math.min(index, few) * 0.035
  const moves = index < lively
  return (
    <m.li
      ref={ref}
      layout={moves && 'position'}
      initial={moves && { opacity: 0, scale: 0.94, y: 18, filter: 'blur(6px)' }}
      animate={{
        opacity: 1,
        scale: 1,
        y: 0,
        filter: 'blur(0px)',
        transition: { ...glide, delay },
      }}
      exit={{
        opacity: 0,
        scale: 0.94,
        filter: 'blur(4px)',
        transition: { duration: moves ? 0.18 : 0, ease: 'easeOut' },
      }}
      transition={{ layout: { ...glide, delay } }}
    >
      <Link href={`/editor?template=${template.id}`} className="group block">
        <span className="pressable block overflow-hidden rounded-[18px] shadow-panel outline-2 outline-transparent outline-offset-[3px] transition-[outline-color] duration-150 group-hover:outline-ink">
          <DesignPreview design={template.design} width={720} />
        </span>
        <span className="mt-3 flex items-center justify-between px-1 text-sm">
          <span className="font-medium">{template.name}</span>
          <span className="flex items-center gap-1 text-muted-foreground transition-colors duration-150 group-hover:text-foreground">
            Edit
            <ArrowUpRight className="size-3.5 transition-transform duration-200 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </span>
      </Link>
    </m.li>
  )
}

/**
 * Follows the height of its content, so the page below moves with the cards.
 * A change taller than the window is made at once, since nobody can see it move.
 */
function Room({ children }: { children: ReactNode }) {
  const content = useRef<HTMLDivElement>(null)
  const [{ height, far }, setSize] = useState<{
    height?: number
    far?: boolean
  }>({})
  useEffect(() => {
    const element = content.current
    if (!element) return
    const observer = new ResizeObserver(() => {
      const next = element.offsetHeight
      setSize(({ height: last = next }) => ({
        height: next,
        far: Math.abs(next - last) > window.innerHeight,
      }))
    })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return (
    <div
      className={cn(
        'transition-[height] duration-420 ease-spring motion-reduce:transition-none',
        far && 'transition-none',
      )}
      style={{ height }}
    >
      <div ref={content}>{children}</div>
    </div>
  )
}

export function TemplateGallery() {
  const [filter, setFilter] = useQueryTab('templates', filters)
  const [all, setAll] = useState(false)
  const matching = templates.filter(
    (template) => filter === 'All' || template.group === filter,
  )
  const shown = all ? matching : matching.slice(0, few)
  const folds = matching.length > few
  const toggle = useRef<HTMLButtonElement>(null)
  const bar = useRef<HTMLDivElement>(null)

  // On a phone the bar is wider than the screen. The chosen tab stays in view.
  // biome-ignore lint/correctness/useExhaustiveDependencies: the tab is read from the page once `filter` has changed it.
  useEffect(() => {
    const row = bar.current
    const tab = row?.querySelector('[aria-checked="true"]')
    if (!row || !tab) return
    const [room, place] = [row, tab].map((one) => one.getBoundingClientRect())
    row.scrollBy({
      left: place.left + place.width / 2 - (room.left + room.width / 2),
      behavior: 'smooth',
    })
  }, [filter])

  function fold() {
    playSound('toggle')
    setAll(!all)
    if (!all) return
    // The list above is now much shorter, so the button is brought back.
    setTimeout(
      () =>
        toggle.current?.scrollIntoView({
          block: 'center',
          behavior: 'instant',
        }),
      60,
    )
  }

  return (
    <LazyMotion features={features}>
      <MotionConfig reducedMotion="user">
        <div className="px-4 md:px-10">
          <div ref={bar} className="scroll-row -mx-4 mb-10 px-4">
            <Segmented
              label="Template type"
              value={filter}
              options={filters.map((value) => ({ value, label: value }))}
              onChange={setFilter}
              className="mx-auto w-full min-w-[560px] max-w-[680px]"
            />
          </div>
          <Room>
            <ul className="relative grid gap-x-5 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout" initial={false}>
                {shown.map((template, index) => (
                  <TemplateCard
                    key={template.id}
                    template={template}
                    index={index}
                  />
                ))}
              </AnimatePresence>
            </ul>
          </Room>
          {folds && (
            <div className="mt-10 flex justify-center">
              <Button
                variant="secondary"
                size="lg"
                aria-expanded={all}
                ref={toggle}
                onClick={fold}
                className="rounded-full"
              >
                {all ? 'Show fewer' : `View all ${matching.length} templates`}
                <ChevronDown
                  className={cn(
                    'transition-transform duration-240 ease-out',
                    all && 'rotate-180',
                  )}
                />
              </Button>
            </div>
          )}
        </div>
      </MotionConfig>
    </LazyMotion>
  )
}
