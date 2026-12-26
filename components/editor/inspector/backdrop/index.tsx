'use client'

import { Shuffle, Sparkles, Wallpaper } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { DesignPreview } from '@/components/design-preview'
import { Card, ColorField, Swatch, Tile, TileGrid } from '@/components/fields'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/tooltip'
import { subscribeAssets } from '@/lib/editor/assets'
import { defaultBackdrop, noEffect } from '@/lib/editor/create'
import { solidPresets } from '@/lib/editor/presets'
import type { Backdrop, Effect } from '@/lib/editor/types'
import { dressed } from '@/lib/editor/wallpapers'
import { isArtwork } from '@/lib/render/artwork'
import { backdropsFrom, imagePalette } from '@/lib/render/palette'
import { playSound } from '@/lib/sound'
import { useEditor } from '../../context'
import { pickFile } from '../../pick-file'
import { useCommands } from '../../use-commands'
import { FontPairsCard } from '../font-pairs-card'
import { ColorsCard, FinishCard, ShapeCard } from './gradient-cards'
import { GradientPicker, MixButtons } from './mix-cards'
import { PhotoPicker, PhotoPrintCard } from './photo-cards'
import { PrintCard, ScenePicker } from './scene-cards'
import { LightCard, PatternCard } from './texture-cards'
import { thumb } from './thumb'
import { WallpaperCard, WallpaperPicker } from './wallpaper-cards'

const kinds: { value: Backdrop['kind']; label: string }[] = [
  { value: 'gradient', label: 'Gradient' },
  { value: 'wallpaper', label: 'Wallpaper' },
  { value: 'scene', label: 'Print' },
  { value: 'image', label: 'Photo' },
  { value: 'solid', label: 'Solid' },
  { value: 'none', label: 'None' },
]

function KindPicture({ kind }: { kind: Backdrop['kind'] }) {
  const looks: Record<Backdrop['kind'], string> = {
    scene:
      'bg-panel bg-[radial-gradient(var(--foreground)_1.3px,transparent_1.4px)] bg-[length:5px_5px]',
    gradient: 'bg-linear-135 from-[#8ea2ff] to-[#ffb199]',
    wallpaper:
      'bg-[radial-gradient(circle_at_50%_84px,#05060f_62px,#fff1d6_63px,#ff9d6b_66px,#4b5bff_72px,#141b52_82px,#05060f_98px)]',
    solid: 'bg-foreground',
    image: 'bg-linear-to-b from-[#a9c8ff] from-50% to-[#5f7f5a] to-50%',
    none: 'bg-[conic-gradient(var(--tile-strong)_25%,var(--panel)_0_50%,var(--tile-strong)_0_75%,var(--panel)_0)] bg-[length:10px_10px]',
  }
  return (
    <span
      className={`h-8 w-full rounded-[10px] shadow-[inset_0_0_0_1px_var(--hairline)] ${looks[kind]}`}
    />
  )
}

/** What the backdrop is made of. The first decision, so it gets the most room. */
function KindPicker({
  value,
  onChange,
}: {
  value: Backdrop['kind']
  onChange: (kind: Backdrop['kind']) => void
}) {
  return (
    <div className="grid grid-cols-3 gap-2">
      {kinds.map((kind) => (
        <button
          key={kind.value}
          type="button"
          aria-pressed={value === kind.value}
          onClick={() => {
            onChange(kind.value)
            playSound('select')
          }}
          className="pressable grid justify-items-center gap-1 rounded-[14px] bg-tile p-1 pb-1.5 text-muted-foreground text-xs outline-2 outline-transparent outline-offset-2 transition-[outline-color,color,background-color] duration-150 hover:bg-tile-strong hover:text-foreground aria-pressed:text-foreground aria-pressed:outline-ink"
        >
          <KindPicture kind={kind.value} />
          {kind.label}
        </button>
      ))}
    </div>
  )
}

/** Backdrops made from the colors of the first picture on the canvas. */
function AutoBackdrops() {
  const update = useEditor((state) => state.updateBackdrop)
  const asset = useEditor((state) => {
    const image = state.design.layers.find((layer) => layer.type === 'image')
    return image?.type === 'image' ? image.asset : ''
  })
  const [seed, setSeed] = useState(0)
  const [loaded, setLoaded] = useState(0)
  useEffect(() => subscribeAssets(() => setLoaded((count) => count + 1)), [])
  // biome-ignore lint/correctness/useExhaustiveDependencies: `loaded` reruns this once the picture has decoded.
  const options = useMemo(() => {
    const palette = asset ? imagePalette(asset) : []
    return backdropsFrom(palette, seed).map((patch) => ({
      patch,
      design: thumb(patch),
    }))
  }, [asset, seed, loaded])

  if (!options.length) return null
  return (
    <div className="grid gap-2 rounded-[16px] bg-tile/60 p-2">
      <div className="flex items-center justify-between pl-1.5 text-[13px]">
        <span className="flex items-center gap-1.5">
          <Sparkles className="size-3.5 text-ink" /> From your image
        </span>
        <Tooltip label="Try other mixes">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Try other mixes"
            onClick={() => {
              setSeed(seed + 1)
              playSound('toggle')
            }}
          >
            <Shuffle />
          </Button>
        </Tooltip>
      </div>
      <TileGrid columns={5}>
        {options.map(({ patch, design }, index) => (
          <Tile
            // biome-ignore lint/suspicious/noArrayIndexKey: the slots never reorder.
            key={index}
            bare
            label={`Matched backdrop ${index + 1}`}
            onSelect={() => update(patch)}
          >
            <DesignPreview design={design} width={120} label="" />
          </Tile>
        ))}
      </TileGrid>
    </div>
  )
}

function SolidPicker({ color: active }: { color: string }) {
  const update = useEditor((state) => state.updateBackdrop)
  return (
    <>
      <div className="grid grid-cols-6 gap-2">
        {solidPresets.map((color) => (
          <button
            key={color}
            type="button"
            aria-label={color}
            aria-pressed={active === color}
            onClick={() => {
              update({ color })
              playSound('select')
            }}
            className="pressable rounded-[13px] outline-offset-2 aria-pressed:outline-2 aria-pressed:outline-ink"
          >
            <Swatch
              color={color}
              className="aspect-square size-auto rounded-[13px]"
            />
          </button>
        ))}
      </div>
      <ColorField
        label="Color"
        value={active}
        onChange={(color) => update({ color }, 'color')}
      />
    </>
  )
}

/** The kinds that can be remixed with one press. */
const mixes: Backdrop['kind'][] = ['gradient', 'wallpaper', 'scene']

/** Everything behind the layers, one card for each kind of decision. */
export function BackdropCards() {
  const backdrop = useEditor((state) => state.design.backdrop)
  const update = useEditor((state) => state.updateBackdrop)
  const subject = useEditor((state) => state.design.subject)
  const commands = useCommands()

  function setKind(kind: Backdrop['kind']) {
    if (kind === 'wallpaper') {
      // The first visit shows one as it comes, not in leftover colors.
      update({ kind, zoom: 100, ...dressed(backdrop.wallpaper) })
      return
    }
    if (kind === 'image' && !backdrop.asset && subject) {
      // The picture the design is about makes the best first backdrop.
      update({ kind, asset: subject.asset, effect: noEffect, blur: 40 })
      return
    }
    if (kind === 'image' && !backdrop.asset) {
      pickFile((file) => commands.setBackdropImage(file))
      return
    }
    // Scenes start as a print, unless they were painted. Photos start plain.
    const fresh: Effect = {
      ...defaultBackdrop.effect,
      kind: isArtwork(backdrop.scene) ? 'none' : 'dither',
    }
    const effect =
      kind === 'scene' && backdrop.effect.kind === 'none'
        ? fresh
        : kind === 'image' && backdrop.kind === 'scene'
          ? noEffect
          : backdrop.effect
    update({ kind, effect })
  }

  const { kind } = backdrop
  return (
    <>
      <Card
        id="backdrop"
        title="Backdrop"
        icon={Wallpaper}
        summary={kinds.find(({ value }) => value === kind)?.label}
      >
        <KindPicker value={kind} onChange={setKind} />
        {mixes.includes(kind) && <MixButtons />}
        <AutoBackdrops />
        {kind === 'gradient' && <GradientPicker />}
        {kind === 'wallpaper' && <WallpaperPicker backdrop={backdrop} />}
        {kind === 'scene' && <ScenePicker backdrop={backdrop} />}
        {kind === 'solid' && <SolidPicker color={backdrop.color} />}
        {kind === 'image' && <PhotoPicker backdrop={backdrop} />}
      </Card>
      {kind === 'gradient' && (
        <>
          <ColorsCard />
          <ShapeCard />
          <FinishCard />
        </>
      )}
      {kind === 'wallpaper' && (
        <>
          <WallpaperCard backdrop={backdrop} />
          <ColorsCard />
          <FinishCard />
        </>
      )}
      {kind === 'scene' && <PrintCard backdrop={backdrop} />}
      {kind === 'image' && <PhotoPrintCard backdrop={backdrop} />}
      <PatternCard backdrop={backdrop} />
      <LightCard backdrop={backdrop} />
      <FontPairsCard />
    </>
  )
}
