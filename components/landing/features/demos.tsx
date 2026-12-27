'use client'

import dynamic from 'next/dynamic'
import { WhenNear } from '@/components/motion/when-near'

/** Each demo is its own file to download, asked for when it comes near. */
const demos = {
  page: dynamic(() => import('./page-demo').then((m) => m.PageDemo)),
  border: dynamic(() => import('./border-demo').then((m) => m.BorderDemo)),
  wallpaper: dynamic(() =>
    import('./wallpaper-demo').then((m) => m.WallpaperDemo),
  ),
  parts: dynamic(() => import('./parts-demo').then((m) => m.PartsDemo)),
  print: dynamic(() => import('./print-lab').then((m) => m.PrintLab)),
  fonts: dynamic(() => import('./fonts-demo').then((m) => m.FontsDemo)),
  annotate: dynamic(() =>
    import('./annotate-demo').then((m) => m.AnnotateDemo),
  ),
  palette: dynamic(() => import('./palette-demo').then((m) => m.PaletteDemo)),
  sizes: dynamic(() => import('./sizes-demo').then((m) => m.SizesDemo)),
  keys: dynamic(() => import('./key-demo').then((m) => m.KeyDemo)),
  projects: dynamic(() =>
    import('./projects-demo').then((m) => m.ProjectsDemo),
  ),
  tags: dynamic(() => import('./tags-demo').then((m) => m.TagsDemo)),
}

export type DemoId = keyof typeof demos

/** How tall each one is, so the page keeps its length while they load. */
const heights: Record<DemoId, string> = {
  page: 'min-h-[283px] md:min-h-[543px] lg:min-h-[447px] xl:min-h-[500px]',
  border: 'min-h-[316px] md:min-h-[612px] lg:min-h-[358px] xl:min-h-[402px]',
  wallpaper: 'min-h-[298px] md:min-h-[562px] lg:min-h-[464px] xl:min-h-[518px]',
  parts: 'min-h-[373px] md:min-h-[785px] lg:min-h-[348px] xl:min-h-[396px]',
  fonts: 'min-h-[327px] md:min-h-[631px] lg:min-h-[347px] xl:min-h-[388px]',
  print: 'min-h-[285px] md:min-h-[429px] lg:min-h-[356px] xl:min-h-[396px]',
  annotate: 'min-h-[350px] md:min-h-[681px] lg:min-h-[299px] xl:min-h-[335px]',
  palette: 'min-h-[380px] md:min-h-[796px] lg:min-h-[337px] xl:min-h-[386px]',
  sizes: 'min-h-[330px] md:min-h-[640px] lg:min-h-[299px] xl:min-h-[335px]',
  keys: 'min-h-[640px] lg:min-h-[748px] xl:min-h-[762px]',
  projects: 'min-h-[328px]',
  tags: 'min-h-[417px]',
}

export function Demo({ id }: { id: DemoId }) {
  const Live = demos[id]
  return (
    <WhenNear className={heights[id]}>
      <Live />
    </WhenNear>
  )
}
