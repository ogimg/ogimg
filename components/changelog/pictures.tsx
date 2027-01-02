import { ArrowRight, Globe } from 'lucide-react'
import Image from 'next/image'
import type { ReactNode } from 'react'
import { BrandLogo } from '@/components/brand/brand-logo'
import { PrintedMark } from '@/components/brand-guide/printed-mark'
import { DesignPreview } from '@/components/design-preview'
import type { StoryPicture } from '@/constants/changelog'
import { getBrand } from '@/lib/editor/brands'
import { createDesign, createImage, defaultBackdrop } from '@/lib/editor/create'
import { samples } from '@/lib/editor/samples'
import { findTemplate } from '@/lib/editor/templates'
import type { EffectKind } from '@/lib/editor/types'
import { cn } from '@/lib/utils'

const covers = (ids: string[]) =>
  ids.flatMap((id) => findTemplate(id)?.design ?? [])

const Showcase = () => (
  <>
    {/* biome-ignore lint/performance/noImgElement: the card lights the wall behind it. */}
    <img
      src="/og-image.png"
      alt=""
      className="absolute inset-0 size-full scale-150 object-cover opacity-60 blur-[64px] saturate-150 dark:opacity-35"
    />
    {/* biome-ignore lint/performance/noImgElement: a link card is small already. */}
    <img
      src="/og-image.png"
      alt=""
      width={1200}
      height={630}
      loading="lazy"
      className="relative w-[62%] rounded-[14px] shadow-float"
    />
  </>
)

const logos = [
  'react',
  'figma',
  'github',
  'typescript',
  'openai',
  'python',
  'tailwindcss',
  'notion',
  'rust',
  'svelte',
  'claude',
  'supabase',
  'discord',
  'vercel',
  'linear',
].map(getBrand)

const Logos = () => (
  <span className="grid w-[82%] max-w-[280px] grid-cols-5 gap-2.5">
    {logos.map((brand) => (
      <span
        key={brand.id}
        className="grid aspect-square place-items-center rounded-[30%] bg-panel shadow-panel"
      >
        <BrandLogo brand={brand} className="size-1/2" />
      </span>
    ))}
  </span>
)

/** Before on the left; after on the right, on squares that mean nothing. */
const Cutout = () => (
  <>
    <span className="absolute inset-0 bg-[repeating-conic-gradient(var(--tile-strong)_0_25%,var(--panel)_0_50%)] bg-size-[24px_24px]" />
    <span className="absolute inset-y-0 left-0 w-1/2 overflow-hidden border-white border-r-2">
      <Image
        src="/wallpapers/apricot-surf.webp"
        alt=""
        fill
        sizes="400px"
        className="object-cover object-left"
      />
    </span>
    {/* biome-ignore lint/performance/noImgElement: a small picture, shown as it is. */}
    <img
      src={samples.keys.asset}
      alt=""
      loading="lazy"
      className="relative w-[78%] max-w-[340px]"
    />
  </>
)

const kinds: [EffectKind, string, number][] = [
  ['dither', '#2440ff', 6],
  ['diffuse', '#f5411c', 5],
  ['halftone', '#0b8a4b', 8],
  ['ascii', '#7a3cf0', 8],
]

const prints = kinds.map(([kind, ink, cell]) =>
  createDesign({
    id: `print-${kind}`,
    name: kind,
    width: 480,
    height: 640,
    backdrop: { ...defaultBackdrop, color: '#ffffff' },
    layers: [
      createImage({
        ...samples.ball,
        id: 'ball',
        x: 240,
        y: 320,
        width: 560,
        height: 560,
        radius: 0,
        shadow: 0,
        effect: { kind, ink, cell, paper: '', color: false },
      }),
    ],
  }),
)

const Prints = () => (
  <span className="flex w-full justify-center gap-2.5 px-6 sm:gap-4">
    {prints.map((design) => (
      <span
        key={design.id}
        className="block w-full max-w-36 overflow-hidden rounded-[14px] shadow-panel"
      >
        <DesignPreview design={design} width={288} label="" />
      </span>
    ))}
  </span>
)

const fan = covers(['solar', 'quiet', 'pearl'])

const Link = () => (
  <span className="grid w-full justify-items-center gap-7 px-6">
    <span className="flex h-12 w-full max-w-80 items-center gap-2.5 rounded-full bg-panel pr-1.5 pl-4.5 text-[15px] shadow-float">
      <Globe aria-hidden className="size-4 text-muted-foreground" />
      <span className="flex-1">yoursite.com</span>
      <span className="lit grid size-9 place-items-center rounded-full text-white">
        <ArrowRight aria-hidden className="size-4" />
      </span>
    </span>
    <span className="flex w-full max-w-[560px] justify-center gap-3 sm:gap-4">
      {fan.map((design) => (
        <span
          key={design.id}
          className="block w-1/3 overflow-hidden rounded-[12px] shadow-panel"
        >
          <DesignPreview design={design} width={360} label="" />
        </span>
      ))}
    </span>
  </span>
)

const corners = [
  '-top-1.5 -left-1.5',
  '-top-1.5 -right-1.5',
  '-bottom-1.5 -left-1.5',
  '-right-1.5 -bottom-1.5',
]
const held = covers(['shelf'])

const Canvas = () => (
  <>
    <span className="sheet absolute inset-0" />
    {held.map((design) => (
      <span
        key={design.id}
        className="-rotate-3 relative w-[72%] outline outline-2 outline-ink"
      >
        <DesignPreview design={design} width={480} label="" />
        {corners.map((corner) => (
          <span
            key={corner}
            className={cn(
              'absolute size-3 rounded-full border-[1.5px] border-ink bg-white',
              corner,
            )}
          />
        ))}
      </span>
    ))}
  </>
)

const Mark = () => <PrintedMark className="size-48" />

export const pictures: Record<StoryPicture, () => ReactNode> = {
  showcase: Showcase,
  logos: Logos,
  cutout: Cutout,
  prints: Prints,
  link: Link,
  canvas: Canvas,
  mark: Mark,
}
