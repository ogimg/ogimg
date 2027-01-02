'use client'

import { ArrowRight, RotateCw } from 'lucide-react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { parseSite, siteName } from '@/lib/capture/address'
import type { Area, PagePicture, PageSection } from '@/lib/capture/types'
import { areaOf, sameArea } from '@/lib/editor/area'
import { readPage } from '@/lib/editor/subject'
import { playSound } from '@/lib/sound'
import { useEditor } from '../context'
import { SchemeField } from '../start/website-form'
import { useCommands } from '../use-commands'
import { PageLoading } from './page-loading'
import { PageSheet } from './page-sheet'

type Site = { address: string; scheme: 'light' | 'dark' }
type OpenPage = { key: string; picture: PagePicture; source: string }

/** The last page stays in memory, so another part of it opens at once. */
let recent: OpenPage | undefined

const keyOf = ({ address, scheme }: Site) =>
  `${scheme} ${parseSite(address)?.href}`

/** Photographs the page once for each address and theme. */
function usePage(site: Site) {
  const key = keyOf(site)
  const [attempt, setAttempt] = useState(0)
  const [page, setPage] = useState(recent?.key === key ? recent : undefined)
  const [error, setError] = useState('')
  const { address, scheme } = site

  // biome-ignore lint/correctness/useExhaustiveDependencies: another attempt asks again.
  useEffect(() => {
    setError('')
    if (recent?.key === key) {
      setPage(recent)
      return
    }
    setPage(undefined)
    const request = new AbortController()
    readPage({ address, scheme, signal: request.signal })
      .then(async (picture) => {
        const blob = await (await fetch(picture.image)).blob()
        if (request.signal.aborted) return
        if (recent) URL.revokeObjectURL(recent.source)
        recent = { key, picture, source: URL.createObjectURL(blob) }
        setPage(recent)
        playSound('success')
      })
      .catch((reason: Error) => {
        if (!request.signal.aborted) setError(reason.message)
      })
    return () => request.abort()
  }, [key, address, scheme, attempt])

  const again = useCallback(() => {
    recent = undefined
    setAttempt((count) => count + 1)
  }, [])
  return { page, error, again }
}

/** A part by name, with the look of it. */
function PartButton({
  section,
  page,
  selected,
  onSelect,
}: {
  section: PageSection
  page: OpenPage
  selected: boolean
  onSelect: () => void
}) {
  const offset = section.y / page.picture.width
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className="pressable group flex items-center gap-3 rounded-[16px] p-1.5 text-left hover:bg-tile aria-pressed:bg-tile [--w:84px] max-md:w-[132px] max-md:shrink-0 max-md:flex-col max-md:items-stretch max-md:gap-1.5 max-md:[--w:120px]"
    >
      <span
        aria-hidden
        className="aspect-[1200/760] w-(--w) shrink-0 rounded-[10px] bg-no-repeat shadow-panel outline-2 outline-transparent transition-[outline-color] duration-150 group-aria-pressed:outline-ink max-md:aspect-[2/1]"
        style={{
          backgroundImage: `url(${page.source})`,
          backgroundSize: 'var(--w) auto',
          backgroundPosition: `0 calc(var(--w) * ${-offset})`,
        }}
      />
      <span className="min-w-0 flex-1 max-md:px-1">
        <span className="line-clamp-2 text-[13px] leading-[1.3] max-md:line-clamp-1">
          {section.name}
        </span>
        <span className="text-muted-foreground text-xs tabular-nums max-md:hidden">
          {section.height} px tall
        </span>
      </span>
    </button>
  )
}

function Picker({ site }: { site: Site }) {
  const commands = useCommands()
  const setPicking = useEditor((state) => state.setPicking)
  const chosen = useEditor((state) => state.design.subject?.source)
  const { page, error, again } = usePage(site)
  const [area, setArea] = useState<Area | null>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const picture = page?.picture
  const name = siteName(parseSite(site.address)?.href ?? '')

  const show = useCallback(
    (next: Area, behavior: ScrollBehavior) => {
      const element = scroller.current
      if (!element || !picture) return
      const sheet = element.firstElementChild as HTMLElement
      const scale = sheet.offsetWidth / picture.width
      // In the middle when it fits, with a little of what is around it.
      const spare = (element.clientHeight - next.height * scale) / 2
      const top = sheet.offsetTop + next.y * scale - Math.max(28, spare)
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches
      element.scrollTo({ top, behavior: still ? 'instant' : behavior })
    },
    [picture],
  )

  // Opens on the part in use, or on the top of the page.
  // biome-ignore lint/correctness/useExhaustiveDependencies: only a new page moves the frame.
  useEffect(() => {
    if (!picture) return setArea(null)
    const same = chosen?.url === parseSite(site.address)?.href
    const start = (same && chosen?.area) || areaOf(picture.sections[0], picture)
    setArea(start)
    show(start, 'instant')
  }, [picture])

  return (
    <>
      <div className="sheet stage-well relative min-h-0 min-w-0 flex-1 overflow-hidden rounded-[20px]">
        {page && area ? (
          <div
            ref={scroller}
            className="scroll-area h-full px-4 py-7 md:px-9 [&>*]:mx-auto [&>*]:max-w-[860px]"
          >
            <PageSheet
              picture={page.picture}
              source={page.source}
              area={area}
              onChange={setArea}
              scroller={scroller}
            />
          </div>
        ) : (
          <PageLoading site={name} error={error} onRetry={again} />
        )}
      </div>

      <div className="flex min-h-0 flex-col gap-3 max-md:contents md:w-[288px]">
        <div className="grid gap-1 px-2 pt-2 pr-12 max-md:order-first max-md:pt-1 max-md:pb-1">
          <DialogTitle className="font-medium text-lg tracking-[-0.025em]">
            Choose a part
          </DialogTitle>
          <DialogDescription className="text-[13px] text-muted-foreground leading-[1.45] max-md:hidden">
            Scroll the page and press the part you want, or drag to frame your
            own.
          </DialogDescription>
        </div>
        <SchemeField
          value={site.scheme}
          onChange={(scheme) => setPicking({ ...site, scheme })}
        />
        <div className="scroll-area -mx-1 flex min-h-0 gap-0.5 px-1 max-md:h-[104px] max-md:shrink-0 max-md:overflow-x-auto max-md:overflow-y-hidden md:flex-1 md:flex-col">
          {page &&
            area &&
            page.picture.sections.map((section) => (
              <PartButton
                key={section.y}
                section={section}
                page={page}
                selected={sameArea(areaOf(section, page.picture), area)}
                onSelect={() => {
                  const next = areaOf(section, page.picture)
                  setArea(next)
                  show(next, 'smooth')
                  playSound('select')
                }}
              />
            ))}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="primary"
            size="lg"
            disabled={!page || !area}
            onClick={() =>
              page && area && commands.takePart(page.picture, area)
            }
            className="group flex-1"
          >
            Use this part
            {area && (
              <span className="font-normal text-[13px] tabular-nums opacity-60">
                {area.width} × {area.height}
              </span>
            )}
            <ArrowRight className="transition-transform duration-200 ease-out group-hover:translate-x-0.5" />
          </Button>
          <Button
            variant="tile"
            size="lg"
            aria-label="Open the page again"
            disabled={!page}
            onClick={again}
            className="w-12 px-0"
          >
            <RotateCw />
          </Button>
        </div>
      </div>
    </>
  )
}

/** The whole page of a site, to scroll through and take one part from. */
export function PagePicker() {
  const picking = useEditor((state) => state.picking)
  const setPicking = useEditor((state) => state.setPicking)
  // Keeps the last site while the dialog fades out.
  const last = useRef(picking)
  if (picking) last.current = picking
  return (
    <Dialog
      open={picking !== null}
      onOpenChange={(open) => !open && setPicking(null)}
    >
      <DialogContent
        // Focus rests on the dialog, so no control looks chosen already.
        onOpenAutoFocus={(event) => {
          event.preventDefault()
          ;(event.currentTarget as HTMLElement).focus()
        }}
        className="flex h-[min(860px,calc(100dvh-24px))] w-[min(1160px,calc(100vw-24px))] gap-3 p-3 max-md:flex-col"
      >
        {last.current && <Picker site={last.current} />}
      </DialogContent>
    </Dialog>
  )
}
