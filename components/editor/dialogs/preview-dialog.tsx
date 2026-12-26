'use client'

import { Check, Moon, Sun, TriangleAlert } from 'lucide-react'
import { useTheme } from 'next-themes'
import { type ReactNode, useId, useState } from 'react'
import { CodeBlock } from '@/components/code-block'
import { CopyButton } from '@/components/copy-button'
import { Segmented } from '@/components/fields'
import { LinkCard, type LinkPlace } from '@/components/social/link-card'
import { PlaceTabs } from '@/components/social/place-tabs'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { type LinkCheck, linkChecks, linkLimits } from '@/lib/editor/link-meta'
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

function hostOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

const imageFor = (url: string) =>
  `https://${hostOf(url) || 'yoursite.com'}/og.png`

/** What the design already knows about its page. */
function detailsOf({ subject, layers, name }: Design): Details {
  const headline = layers.find((layer) => layer.type === 'text')
  const words = headline?.type === 'text' ? headline.text : name
  const url = subject?.source?.url ?? 'https://yoursite.com'
  return {
    title: subject?.title || words.replace(/\s+/g, ' ').slice(0, 80),
    description: subject?.description ?? '',
    url,
    image: imageFor(url),
  }
}

function Field({
  label,
  value,
  onChange,
  limit,
  placeholder,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  /** Apps cut the text off after about this many letters. */
  limit?: number
  placeholder?: string
}) {
  const id = useId()
  return (
    <div className="grid gap-1.5">
      <div className="flex justify-between px-1 text-muted-foreground text-xs">
        <label htmlFor={id}>{label}</label>
        {limit && (
          <span
            className={cn(
              'tabular-nums',
              value.length > limit ? 'text-danger' : 'text-faint',
            )}
          >
            {value.length} of {limit}
          </span>
        )}
      </div>
      <input
        id={id}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 rounded-[14px] bg-tile px-3.5 text-[13px] outline-offset-0 placeholder:text-faint"
      />
    </div>
  )
}

const CheckLine = ({ ok, text }: LinkCheck) => (
  <li className="flex gap-2.5 text-[13px] leading-5">
    <span
      className={cn(
        'mt-0.5 grid size-4 shrink-0 place-items-center rounded-full',
        ok ? 'bg-foreground text-background' : 'text-danger',
      )}
    >
      {ok ? (
        <Check aria-hidden className="size-2.5" strokeWidth={3.5} />
      ) : (
        <TriangleAlert aria-hidden className="size-4" />
      )}
    </span>
    <span className={ok ? 'text-muted-foreground' : undefined}>{text}</span>
  </li>
)

const schemes: { value: Scheme; title: string; label: ReactNode }[] = [
  { value: 'light', title: 'The app in light mode', label: <Sun /> },
  { value: 'dark', title: 'The app in dark mode', label: <Moon /> },
]

function PreviewBody() {
  const design = useEditor((state) => state.design)
  const { resolvedTheme } = useTheme()
  const [place, setPlace] = useState<LinkPlace>('X')
  const [scheme, setScheme] = useState<Scheme>(
    resolvedTheme === 'dark' ? 'dark' : 'light',
  )
  const [language, setLanguage] = useState<'html' | 'next'>('html')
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
  const code = language === 'html' ? htmlTags(meta) : nextMetadata(meta)

  return (
    <div className="grid max-h-[calc(100dvh-24px)] overflow-y-auto lg:h-[min(820px,calc(100dvh-24px))] lg:grid-cols-[1fr_392px] lg:overflow-hidden">
      <div className="stage-well relative flex min-w-0 flex-col gap-5 rounded-t-[28px] p-4 lg:rounded-r-none lg:rounded-l-[28px] lg:p-6">
        <div className="relative z-10 flex items-center justify-center gap-2 max-lg:pr-11">
          <PlaceTabs
            value={place}
            onChange={setPlace}
            className="w-full max-w-[540px]"
          />
          <Segmented
            raised
            label="Mode"
            value={scheme}
            options={schemes}
            onChange={setScheme}
            className="w-[92px] shrink-0"
          />
        </div>
        <div className="scroll-area -mx-4 lg:-mx-6 relative grid flex-1 px-4 lg:min-h-0 lg:px-6">
          <div
            key={place}
            className="fade-in-0 zoom-in-98 m-auto w-full max-w-[560px] animate-in py-3 duration-240 ease-out"
          >
            <LinkCard
              place={place}
              scheme={scheme}
              design={design}
              title={details.title || 'Untitled'}
              description={details.description}
              domain={hostOf(details.url) || 'yoursite.com'}
            />
          </div>
        </div>
      </div>
      <div className="flex min-h-0 flex-col lg:border-hairline lg:border-l">
        <div className="scroll-area grid flex-1 content-start gap-4 p-5">
          <div className="pr-10 pb-1">
            <DialogTitle className="font-display font-semibold text-xl tracking-[-0.035em]">
              Link preview
            </DialogTitle>
            <DialogDescription className="mt-1 text-[13px] text-muted-foreground">
              Export the image, upload it to your site, then paste these tags.
            </DialogDescription>
          </div>
          <Field
            label="Title"
            value={details.title}
            limit={linkLimits.title}
            onChange={set('title')}
          />
          <Field
            label="Description"
            value={details.description}
            limit={linkLimits.description}
            placeholder="What the page is about"
            onChange={set('description')}
          />
          <Field label="Page address" value={details.url} onChange={setUrl} />
          <Field
            label="Image address"
            value={details.image}
            onChange={set('image')}
          />
          <ul
            aria-label="Before you publish"
            aria-live="polite"
            className="grid gap-2 px-1 py-1"
          >
            {linkChecks(meta).map((check) => (
              <CheckLine key={check.id} {...check} />
            ))}
          </ul>
          <div className="overflow-hidden rounded-[18px] bg-tile/70 shadow-[inset_0_0_0_1px_var(--hairline)]">
            <div className="p-1.5">
              <Segmented
                label="Code"
                value={language}
                options={[
                  { value: 'html', label: 'HTML' },
                  { value: 'next', label: 'Next.js' },
                ]}
                onChange={setLanguage}
                className="h-9 bg-tile-strong/60 p-0.5 dark:bg-tile [&>span]:inset-y-0.5"
              />
            </div>
            <CodeBlock
              wrap
              code={code}
              className="max-h-64 px-4 pt-1.5 pb-4 text-[11.5px] leading-relaxed"
            />
          </div>
        </div>
        <div className="border-hairline border-t p-4">
          <CopyButton
            text={code}
            variant="primary"
            label="Copy tags"
            className="h-12 w-full text-[15px]"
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
      <DialogContent className="max-w-[1140px]">
        <PreviewBody />
      </DialogContent>
    </Dialog>
  )
}
