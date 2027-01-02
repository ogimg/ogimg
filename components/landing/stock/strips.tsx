'use client'

import { type CSSProperties, type ReactNode, useEffect, useState } from 'react'
import { DesignPreview } from '@/components/design-preview'
import { brandAsset, getBrand } from '@/lib/editor/brands'
import { createDesign, defaultBackdrop } from '@/lib/editor/create'
import { fontList } from '@/lib/editor/fonts'
import { type GalleryId, galleryPath } from '@/lib/editor/gallery'
import { parts, previewPart } from '@/lib/editor/parts'
import { findTemplate } from '@/lib/editor/templates'
import type { Design, FontId } from '@/lib/editor/types'
import { fontFamily } from '@/lib/fonts'
import { cn } from '@/lib/utils'

const covers = [
  'goodfield',
  'readership',
  'pull-request',
  'sway',
  'small-wins',
  'our-stack',
  'letter',
  'eighty-two',
  'together',
  'juno-hale',
].flatMap((id) => findTemplate(id) ?? [])

/** Each on a color of its own, which it is then built in. */
const pieces = [
  ['donut', '#f1f2f5'],
  ['terminal', '#ffd9c4'],
  ['waitlist', '#2440ff'],
  ['logo-row', '#e9ecff'],
  ['ring', '#101116'],
  ['event', '#dff3e4'],
  ['branches', '#0d1117'],
  ['pointers', '#fff4d6'],
  ['bars', '#f4e9ff'],
  ['review', '#1d4d3a'],
] as const

const photos: GalleryId[] = [
  'sea-glass',
  'reeded-dawn',
  'hillside',
  'citron-orbit',
  'afterglow',
  'velvet-stage',
  'buttercup-air',
  'quicksilver',
  'sunset',
  'lavender',
  'plum-haze',
]

const marks = [
  'react',
  'typescript',
  'figma',
  'python',
  'nextjs',
  'docker',
  'github',
  'tailwind-css',
  'rust',
  'supabase',
  'slack',
  'vscode',
  'openai',
  'svelte',
  'postgresql',
  'vercel',
].map(getBrand)

const faces: FontId[] = [
  'instrument',
  'pasture',
  'host',
  'mynerve',
  'anton',
  'newsreader',
  'geist-dots',
  'unbounded',
  'gloock',
  'mono',
]

/** The components arrive once their text has been measured. */
function Components() {
  const [designs, setDesigns] = useState<Design[]>([])
  useEffect(() => {
    let current = true
    const built = pieces.flatMap(([id, color]) => {
      const part = parts.find((item) => item.id === id)
      const home = createDesign({ backdrop: { ...defaultBackdrop, color } })
      return part ? previewPart(part, home, { height: 300 }) : []
    })
    Promise.all(built).then((next) => current && setDesigns(next))
    return () => {
      current = false
    }
  }, [])
  return pieces.map(([id, color], i) => (
    <span
      key={id}
      className="h-[104px] w-[166px] overflow-hidden rounded-[16px] shadow-panel"
      style={{ backgroundColor: color }}
    >
      {designs[i] && <DesignPreview design={designs[i]} width={332} label="" />}
    </span>
  ))
}

const strips = {
  templates: {
    gap: 'gap-3',
    items: () =>
      covers.map(({ id, design }) => (
        <span
          key={id}
          className="h-[104px] w-[198px] overflow-hidden rounded-[16px] shadow-panel"
        >
          <DesignPreview design={design} width={396} label="" />
        </span>
      )),
  },
  components: { gap: 'gap-3', items: () => <Components /> },
  wallpapers: {
    gap: 'gap-3',
    items: () =>
      photos.map((id) => (
        <span
          key={id}
          className="size-[104px] rounded-[26px] bg-center bg-cover shadow-panel"
          style={{ backgroundImage: `url(${galleryPath(id, true)})` }}
        />
      )),
  },
  logos: {
    gap: 'gap-10',
    items: () =>
      marks.map((brand) => (
        <span key={brand.id} className="size-12">
          {/* biome-ignore lint/performance/noImgElement: a small drawing that needs no other sizes. */}
          <img
            src={brandAsset(brand)}
            alt=""
            className={cn('size-full', brand.dark && 'dark:hidden')}
          />
          {brand.dark && (
            // biome-ignore lint/performance/noImgElement: the same logo, made for dark.
            <img
              src={brandAsset(brand, true)}
              alt=""
              className="hidden size-full dark:block"
            />
          )}
        </span>
      )),
  },
  fonts: {
    gap: 'gap-11',
    items: () =>
      faces.map((id) => (
        <span
          key={id}
          className="whitespace-nowrap text-[44px] leading-none"
          style={{
            fontFamily: fontFamily(id),
            letterSpacing: `${fontList[id].tracking}em`,
          }}
        >
          {fontList[id].label}
        </span>
      )),
  },
} satisfies Record<string, { gap: string; items: () => ReactNode }>

export type StripId = keyof typeof strips

/** A row that runs off both sides. It slides with the page, never by itself. */
export function Strip({ id, back }: { id: StripId; back?: boolean }) {
  const { gap, items } = strips[id]
  return (
    <div
      aria-hidden
      className="mask-x-from-88% flex h-[104px] justify-center overflow-x-clip"
    >
      <div
        className={cn('drift flex w-max shrink-0 items-center *:shrink-0', gap)}
        style={{ '--drift': back ? '-110px' : '110px' } as CSSProperties}
      >
        {items()}
      </div>
    </div>
  )
}
