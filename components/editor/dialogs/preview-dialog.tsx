'use client'

import { type ReactNode, useId, useState } from 'react'
import { CodeBlock } from '@/components/code-block'
import { CopyButton } from '@/components/copy-button'
import { Segmented } from '@/components/fields'
import {
  LinkCard,
  type LinkPlace,
  linkPlaces,
} from '@/components/social/link-card'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog'
import { htmlTags, nextMetadata } from '@/lib/editor/snippets'
import { useEditor } from '../context'

type Details = {
  title: string
  description: string
  url: string
  image: string
}

function Field({
  label,
  value,
  onChange,
  hint,
}: {
  label: string
  value: string
  onChange: (value: string) => void
  hint?: ReactNode
}) {
  const id = useId()
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="px-1 text-muted-foreground text-xs">
        {label}
      </label>
      <input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-11 rounded-[14px] bg-tile px-3.5 text-[13px] outline-offset-0"
      />
      {hint && <span className="px-1 text-danger text-xs">{hint}</span>}
    </div>
  )
}

function domainOf(url: string) {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return ''
  }
}

function PreviewBody() {
  const design = useEditor((state) => state.design)
  const headline = design.layers.find((layer) => layer.type === 'text')
  const [place, setPlace] = useState<LinkPlace>('X')
  const [language, setLanguage] = useState<'html' | 'next'>('html')
  const [details, setDetails] = useState<Details>({
    title:
      headline?.type === 'text'
        ? headline.text.replace(/\s+/g, ' ').slice(0, 80)
        : design.name,
    description: 'A short summary of the page.',
    url: 'https://example.com/post',
    image: 'https://example.com/og-image.png',
  })
  const set = (key: keyof Details) => (value: string) =>
    setDetails((current) => ({ ...current, [key]: value }))
  const badUrl = 'Start with https:// and include a domain.'
  const meta = { ...details, width: design.width, height: design.height }
  const code = language === 'html' ? htmlTags(meta) : nextMetadata(meta)

  return (
    <div className="grid max-h-[calc(100dvh-24px)] overflow-y-auto lg:grid-cols-[1fr_380px] lg:overflow-hidden">
      <div className="flex min-w-0 flex-col gap-6 rounded-l-[28px] bg-workbench p-5 max-lg:rounded-t-[28px] lg:p-7">
        <Segmented
          label="App"
          value={place}
          options={linkPlaces.map((value) => ({ value, label: value }))}
          onChange={setPlace}
          className="mr-10 lg:mr-0"
        />
        <div className="grid flex-1 place-items-center lg:min-h-[480px]">
          <div className="w-full max-w-[520px]">
            <LinkCard
              place={place}
              design={design}
              title={details.title || 'Untitled'}
              description={details.description}
              domain={domainOf(details.url) || 'example.com'}
            />
          </div>
        </div>
      </div>
      <div className="grid content-start gap-3.5 p-5 lg:overflow-y-auto">
        <div className="pr-10 pb-1">
          <DialogTitle className="font-display font-semibold text-lg tracking-[-0.03em]">
            Link preview
          </DialogTitle>
          <DialogDescription className="text-[13px] text-muted-foreground">
            Export the image, upload it to your site, then paste these tags.
          </DialogDescription>
        </div>
        <Field label="Title" value={details.title} onChange={set('title')} />
        <Field
          label="Description"
          value={details.description}
          onChange={set('description')}
        />
        <Field
          label="Page address"
          value={details.url}
          onChange={set('url')}
          hint={domainOf(details.url) ? undefined : badUrl}
        />
        <Field
          label="Image address"
          value={details.image}
          onChange={set('image')}
          hint={domainOf(details.image) ? undefined : badUrl}
        />
        <div className="overflow-hidden rounded-[18px] bg-tile">
          <div className="flex items-center justify-between p-1.5">
            <Segmented
              label="Code"
              value={language}
              options={[
                { value: 'html', label: 'HTML' },
                { value: 'next', label: 'Next.js' },
              ]}
              onChange={setLanguage}
              className="h-9 w-40 p-0.5 [&>span]:inset-y-0.5"
            />
            <CopyButton text={code} variant="ghost" />
          </div>
          <CodeBlock
            code={code}
            className="max-h-52 px-4 pb-4 text-[11.5px] leading-relaxed"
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
      <DialogContent className="max-w-[1080px]">
        <PreviewBody />
      </DialogContent>
    </Dialog>
  )
}
