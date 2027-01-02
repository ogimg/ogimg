'use client'

import { Moon, Sun } from 'lucide-react'
import { useTheme } from 'next-themes'
import { type ReactNode, useRef, useState } from 'react'
import { CodeBlock } from '@/components/code-block'
import { CopyButton } from '@/components/copy-button'
import { DesignPreview } from '@/components/design-preview'
import { Segmented } from '@/components/fields'
import { LinkCard, type LinkPlace } from '@/components/social/link-card'
import { PlaceTabs } from '@/components/social/place-tabs'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { type LinkCheck, linkChecks, sampleHost } from '@/lib/editor/link-meta'
import { htmlTags, nextMetadata } from '@/lib/editor/snippets'
import type { Design } from '@/lib/editor/types'
import { cn } from '@/lib/utils'
import { useEditor } from '../context'

type Details = {
  title: string
  description: string
  url: string
  image: string
}

type Scheme = 'light' | 'dark'
/** The tags as a table, or as the code to paste. */
type View = 'tags' | 'html' | 'next'

/** The domain of an address, also while its `https://` is still missing. */
function hostOf(url: string) {
  try {
    const full = /^https?:\/\//.test(url) ? url : `https://${url}`
    return new URL(full).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

const imageFor = (url: string) => `https://${hostOf(url) || sampleHost}/og.png`

/** What the design already knows about its page. */
function detailsOf({ subject, layers, name }: Design): Details {
  const headline = layers.find((layer) => layer.type === 'text')
  const words = headline?.type === 'text' ? headline.text : name
  const url = subject?.source?.url ?? `https://${sampleHost}`
  return {
    title: subject?.title || words.replace(/\s+/g, ' ').slice(0, 80),
    description: subject?.description ?? '',
    url,
    image: imageFor(url),
  }
}

const rowStyle =
  'grid grid-cols-[104px_minmax(0,1fr)] gap-x-4 px-4 py-3 text-[13px] leading-5 not-first:border-t not-first:border-hairline'

type TagProps = {
  name: string
  value: string
  onChange?: (value: string) => void
  placeholder?: string
  /** An address, in the color of a link. */
  address?: boolean
}

/** One tag of the page. Its value is edited right where it is shown. */
function Tag({ name, value, onChange, placeholder, address }: TagProps) {
  const text = cn('[overflow-wrap:anywhere]', address && 'text-ink')
  if (!onChange)
    return (
      <div className={rowStyle}>
        <span className="font-medium">{name}</span>
        <span className="text-muted-foreground">{value}</span>
      </div>
    )
  return (
    <label
      className={cn(
        rowStyle,
        'cursor-text transition-colors duration-150 focus-within:bg-tile hover:bg-tile/70 focus-within:hover:bg-tile',
      )}
    >
      <span className="font-medium">{name}</span>
      <span className={cn('grid', text)}>
        {/* A copy of the words below the field makes it as tall as they are. */}
        <span
          aria-hidden
          className="invisible col-start-1 row-start-1 whitespace-pre-wrap"
        >
          {value || placeholder}{' '}
        </span>
        <textarea
          name={name}
          rows={1}
          value={value}
          placeholder={placeholder}
          spellCheck={!address}
          onChange={(event) =>
            onChange(event.target.value.replace(/\s*\n\s*/g, ' '))
          }
          onKeyDown={(event) => {
            if (event.key === 'Enter') event.preventDefault()
          }}
          className={cn(
            'col-start-1 row-start-1 h-full resize-none overflow-hidden bg-transparent outline-none placeholder:text-faint',
            text,
            !address && 'text-muted-foreground focus:text-foreground',
          )}
        />
      </span>
    </label>
  )
}

/**
 * A ring that waits, then fills and draws its check. `starting` makes the
 * checks that are right from the beginning draw themselves as well.
 */
const Mark = ({ ok, delay = 0 }: { ok: boolean; delay?: number }) => (
  // biome-ignore lint/a11y/noSvgWithoutTitle: it is hidden, and the words beside it say the same.
  <svg
    aria-hidden
    viewBox="0 0 18 18"
    fill="none"
    className="size-[18px] shrink-0 [&_*]:motion-reduce:transition-none"
  >
    <circle
      cx="9"
      cy="9"
      r="7.75"
      strokeWidth="1.5"
      strokeDasharray="2.6 2.27"
      className={cn(
        'stroke-danger transition-opacity duration-200',
        ok && 'opacity-0',
      )}
    />
    <circle
      cx="9"
      cy="9"
      r="8.5"
      style={{ transitionDelay: `${delay}ms` }}
      className={cn(
        'origin-center fill-ink transition-[scale,opacity] duration-420 ease-spring',
        ok ? 'starting:scale-0 starting:opacity-0' : 'scale-0 opacity-0',
      )}
    />
    <path
      d="m5.6 9.3 2.3 2.3 4.6-5"
      pathLength={1}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeDasharray="1 1"
      style={{ transitionDelay: `${ok ? delay + 140 : 0}ms` }}
      className={cn(
        'stroke-white transition-[stroke-dashoffset,opacity] duration-280 ease-out dark:stroke-[#0a0a0b]',
        ok
          ? '[stroke-dashoffset:0] starting:opacity-0 starting:[stroke-dashoffset:1]'
          : 'opacity-0 [stroke-dashoffset:1]',
      )}
    />
  </svg>
)

/** The tag each check is about. The size comes from the canvas, not a tag. */
const tagOf: Partial<Record<LinkCheck['id'], string>> = {
  title: 'og:title',
  description: 'og:description',
  image: 'og:image',
  url: 'og:url',
}

/** What is done and what is left. Pressing a line goes to its tag. */
const Checklist = ({
  checks,
  onPick,
}: {
  checks: LinkCheck[]
  onPick: (tag: string) => void
}) => (
  <ul aria-label="Before you share" className="grid px-1.5 pt-3.5">
    {checks.map(({ id, ok, text }, index) => {
      const tag = tagOf[id]
      const Line = tag ? 'button' : 'div'
      return (
        <li key={id}>
          <Line
            {...(tag && { type: 'button', onClick: () => onPick(tag) })}
            className={cn(
              'flex w-full items-center gap-2.5 rounded-[10px] py-1.5 text-left text-[13px] leading-5 transition-colors duration-200',
              ok ? 'text-muted-foreground' : 'text-foreground',
              tag && 'hover:text-foreground',
            )}
          >
            <Mark ok={ok} delay={index * 50} />
            <span className="sr-only">{ok ? 'Done:' : 'To fix:'}</span>
            <span
              key={text}
              className="fade-in-0 min-w-0 animate-in duration-240"
            >
              {text}
            </span>
          </Line>
        </li>
      )
    })}
  </ul>
)

/** How far along it is, as a ring that closes and turns into a check. */
function Verdict({ checks }: { checks: LinkCheck[] }) {
  const done = checks.filter(({ ok }) => ok).length
  const ready = done === checks.length
  return (
    <output className="flex min-w-0 items-center gap-2.5 text-[13px] text-muted-foreground">
      {ready ? (
        <Mark ok />
      ) : (
        // biome-ignore lint/a11y/noSvgWithoutTitle: it is hidden, and the words beside it say the same.
        <svg
          aria-hidden
          viewBox="0 0 18 18"
          fill="none"
          strokeWidth="2.5"
          className="-rotate-90 size-[18px] shrink-0"
        >
          <circle cx="9" cy="9" r="7.5" className="stroke-tile-strong" />
          <circle
            cx="9"
            cy="9"
            r="7.5"
            pathLength={1}
            strokeLinecap="round"
            strokeDasharray="1 1"
            strokeDashoffset={1 - done / checks.length}
            className="stroke-ink transition-[stroke-dashoffset] duration-420 ease-out motion-reduce:transition-none"
          />
        </svg>
      )}
      {ready ? 'Ready to share' : `${done} of ${checks.length} done`}
    </output>
  )
}

const schemes: { value: Scheme; title: string; label: ReactNode }[] = [
  { value: 'light', title: 'The app in light mode', label: <Sun /> },
  { value: 'dark', title: 'The app in dark mode', label: <Moon /> },
]

/**
 * The light a cover throws on the table it lies on: the cover itself, large,
 * soft and pale. So whatever is made, what is behind it suits it.
 */
const Glow = ({ design }: { design: Design }) => (
  <span
    aria-hidden
    className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]"
  >
    <span className="absolute -inset-[22%] opacity-45 blur-[88px] saturate-150 dark:opacity-40">
      {/* A few pixels are enough for something this soft. */}
      <DesignPreview
        fixed
        design={design}
        width={120}
        className="h-full bg-transparent object-cover"
      />
    </span>
  </span>
)

function PreviewBody() {
  const design = useEditor((state) => state.design)
  const { resolvedTheme } = useTheme()
  const [place, setPlace] = useState<LinkPlace>('X')
  const [scheme, setScheme] = useState<Scheme>(
    resolvedTheme === 'dark' ? 'dark' : 'light',
  )
  const [view, setView] = useState<View>('tags')
  const [details, setDetails] = useState(() => detailsOf(design))
  const set = (key: keyof Details) => (value: string) =>
    setDetails((current) => ({ ...current, [key]: value }))
  /** The image follows the page to its site, until it has its own address. */
  const setUrl = (url: string) =>
    setDetails((current) => ({
      ...current,
      url,
      image:
        current.image === imageFor(current.url) ? imageFor(url) : current.image,
    }))
  const { width, height } = design
  const meta = { ...details, width, height }
  const code = view === 'next' ? nextMetadata(meta) : htmlTags(meta)
  const checks = linkChecks(meta)
  const tags = useRef<HTMLDivElement>(null)
  const goTo = (tag: string) =>
    tags.current?.querySelector<HTMLTextAreaElement>(`[name="${tag}"]`)?.focus()

  return (
    <div className="grid max-h-[calc(100dvh-24px)] overflow-y-auto lg:h-[min(720px,calc(100dvh-24px))] lg:grid-cols-[1fr_440px] lg:overflow-hidden">
      <div className="stage-well relative flex min-w-0 flex-col gap-4 rounded-t-[28px] p-4 lg:rounded-r-none lg:rounded-l-[28px] lg:p-5">
        <Glow design={design} />
        <div className="relative z-10 flex items-center justify-center gap-2 max-lg:pr-11">
          <PlaceTabs value={place} onChange={setPlace} />
          <Segmented
            raised
            label="Mode"
            value={scheme}
            options={schemes}
            onChange={setScheme}
            className="w-[92px] shrink-0"
          />
        </div>
        <div className="scroll-area -mx-4 lg:-mx-5 relative grid flex-1 px-4 lg:min-h-0 lg:px-5">
          <div
            key={place}
            className="fade-in-0 zoom-in-98 m-auto w-full max-w-[540px] animate-in py-3 duration-240 ease-out"
          >
            <LinkCard
              place={place}
              scheme={scheme}
              design={design}
              title={details.title || 'Untitled'}
              description={details.description}
              domain={hostOf(details.url) || sampleHost}
            />
          </div>
        </div>
      </div>
      <div className="flex min-h-0 flex-col lg:border-hairline lg:border-l">
        <div className="p-5 pr-14 pb-4">
          <DialogTitle className="font-display font-semibold text-xl tracking-[-0.035em]">
            Link preview
          </DialogTitle>
          <DialogDescription className="mt-1 text-[13px] text-muted-foreground">
            Press a value to change it. The preview follows.
          </DialogDescription>
        </div>
        <Segmented<View>
          label="Show as"
          value={view}
          options={[
            { value: 'tags', label: 'Tags' },
            { value: 'html', label: 'HTML' },
            { value: 'next', label: 'Next.js' },
          ]}
          onChange={setView}
          className="mx-5 h-10 shrink-0"
        />
        <div className="scroll-area min-h-0 flex-1 px-5 py-3">
          <div
            ref={tags}
            className="overflow-hidden rounded-[18px] shadow-[inset_0_0_0_1px_var(--hairline)]"
          >
            {view === 'tags' ? (
              <>
                <Tag
                  name="og:title"
                  value={details.title}
                  placeholder="The name of the page"
                  onChange={set('title')}
                />
                <Tag
                  name="og:description"
                  value={details.description}
                  placeholder="What the page is about"
                  onChange={set('description')}
                />
                <Tag
                  address
                  name="og:image"
                  value={details.image}
                  placeholder={`https://${sampleHost}/og.png`}
                  onChange={set('image')}
                />
                <Tag
                  address
                  name="og:url"
                  value={details.url}
                  placeholder={`https://${sampleHost}`}
                  onChange={setUrl}
                />
                <Tag name="og:type" value="website" />
                <Tag name="twitter:card" value="summary_large_image" />
              </>
            ) : (
              <CodeBlock
                wrap
                code={code}
                className="p-4 text-[12px] leading-relaxed"
              />
            )}
          </div>
          {view === 'tags' && <Checklist checks={checks} onPick={goTo} />}
        </div>
        <div className="flex items-center justify-between gap-3 border-hairline border-t p-4 pl-5">
          <Verdict checks={checks} />
          <CopyButton
            text={code}
            variant="primary"
            size="lg"
            label={view === 'next' ? 'Copy metadata' : 'Copy tags'}
            className="min-w-[152px]"
          />
        </div>
      </div>
    </div>
  )
}

export function PreviewDialog({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[1180px]">
        <PreviewBody />
      </DialogContent>
    </Dialog>
  )
}
