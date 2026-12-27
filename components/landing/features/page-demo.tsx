'use client'

import { Check } from 'lucide-react'
import { useMemo, useState } from 'react'
import { DesignPreview } from '@/components/design-preview'
import { createDesign, createImage, defaultBackdrop } from '@/lib/editor/create'
import { withFrame } from '@/lib/editor/frames'
import { type PagePart, pageParts } from '@/lib/editor/samples'
import { dressed } from '@/lib/editor/wallpapers'
import { playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'
import { own } from '../own'

/** A backdrop for each part, so the change is easy to see. */
const backdrops = {
  hero: dressed('bloom', ['#1b2a8c', '#4c6bff', '#a8bcff', '#eef1ff']),
  links: dressed('dunes'),
  features: dressed('haze'),
  templates: dressed('drape'),
}

function coverOf({ id, asset, ratio }: PagePart) {
  const picture = createImage({
    id: 'part',
    asset,
    ratio,
    x: 600,
    y: 0,
    width: 940,
    radius: 20,
    shadow: 60,
    edgeOpacity: 40,
  })
  const framed = withFrame(picture, { frame: 'glass', edge: 14 })
  return createDesign({
    id: `page-${id}`,
    width: 1200,
    height: 700,
    backdrop: { ...defaultBackdrop, kind: 'wallpaper', ...backdrops[id] },
    layers: [{ ...framed, y: 84 + framed.height / 2 }],
  })
}

/** The sections of ogimg's own page, and a cover made from the one you press. */
export function PageDemo() {
  const [id, setId] = useState<PagePart['id']>('hero')
  const part = pageParts.find((item) => item.id === id) ?? pageParts[0]
  const design = useMemo(() => coverOf(part), [part])
  return (
    <div className="grid gap-2.5">
      <div className="overflow-hidden rounded-[20px] shadow-panel">
        <DesignPreview
          design={design}
          width={1200}
          label={`A cover made from the ${part.name} section`}
        />
      </div>
      <div className="rounded-[20px] bg-tile p-1.5">
        <p className="px-2.5 pt-1 pb-2 text-[13px] text-muted-foreground">
          {own.domain}
        </p>
        <ul className="grid grid-cols-4 gap-1.5">
          {pageParts.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                aria-label={`Use the ${item.name} section`}
                aria-pressed={item.id === id}
                onClick={() => {
                  setId(item.id)
                  playSound('select')
                }}
                className="group relative block w-full overflow-hidden rounded-[14px] bg-panel outline-2 outline-transparent -outline-offset-2 transition-[outline-color] duration-150 hover:outline-ink/50 aria-pressed:outline-ink"
              >
                {/* biome-ignore lint/performance/noImgElement: a small static file, already the right size. */}
                <img
                  src={item.asset}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="aspect-[16/10] w-full object-cover object-top"
                />
                <span
                  className={cn(
                    'absolute right-2 bottom-2 grid size-5 place-items-center rounded-full bg-ink text-white transition-[scale,opacity] duration-200 ease-out dark:text-[#0a0a0b]',
                    item.id !== id && 'scale-50 opacity-0',
                  )}
                >
                  <Check aria-hidden className="size-3" strokeWidth={3} />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
