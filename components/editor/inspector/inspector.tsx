'use client'

import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignStartHorizontal,
  AlignStartVertical,
  Copy,
  type LucideIcon,
  Trash2,
  X,
} from 'lucide-react'
import { Section, Tile, TileGrid } from '@/components/fields'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/tooltip'
import { canvasSizes, resizeDesign } from '@/lib/editor/create'
import type { Alignment } from '@/lib/editor/geometry'
import type { Layer } from '@/lib/editor/types'
import { useEditor, useSelectedLayer } from '../context'
import { layerIcon, layerTitle } from '../panels/layers-panel'
import { useCommands } from '../use-commands'
import { BackdropSection } from './backdrop-section'
import {
  DrawSections,
  ImageSections,
  MarkSections,
  PlacementSection,
  RedactSections,
  ShapeSections,
  StepSections,
  TextSections,
} from './layer-sections'

const alignments: { value: Alignment; label: string; icon: LucideIcon }[] = [
  { value: 'left', label: 'Align left', icon: AlignStartVertical },
  { value: 'center', label: 'Center across', icon: AlignCenterVertical },
  { value: 'right', label: 'Align right', icon: AlignEndVertical },
  { value: 'top', label: 'Align top', icon: AlignStartHorizontal },
  { value: 'middle', label: 'Center down', icon: AlignCenterHorizontal },
  { value: 'bottom', label: 'Align bottom', icon: AlignEndHorizontal },
]

function AlignRow() {
  const commands = useCommands()
  return (
    <div className="mb-1 flex rounded-[14px] bg-tile p-1">
      {alignments.map(({ value, label, icon: Icon }) => (
        <Tooltip key={value} label={label}>
          <button
            type="button"
            aria-label={label}
            onClick={() => commands.align(value)}
            className="pressable grid h-9 flex-1 place-items-center rounded-[11px] text-muted-foreground hover:bg-tile-strong hover:text-foreground"
          >
            <Icon className="size-4" />
          </button>
        </Tooltip>
      ))}
    </div>
  )
}

function SelectionHeader({
  title,
  icon: Icon,
}: {
  title: string
  icon?: LucideIcon
}) {
  const commands = useCommands()
  const select = useEditor((state) => state.select)
  return (
    <div className="flex h-14 items-center gap-2.5">
      {Icon && (
        <span className="grid size-8 shrink-0 place-items-center rounded-[10px] bg-ink-soft text-ink">
          <Icon className="size-4" />
        </span>
      )}
      <h2 className="min-w-0 flex-1 truncate font-medium text-sm">{title}</h2>
      <div className="flex">
        <Tooltip label="Duplicate" keys="⌘ D">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Duplicate"
            onClick={commands.duplicate}
          >
            <Copy />
          </Button>
        </Tooltip>
        <Tooltip label="Delete" keys="⌫">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Delete"
            onClick={commands.remove}
          >
            <Trash2 />
          </Button>
        </Tooltip>
        <Tooltip label="Back to canvas" keys="Esc">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Back to canvas settings"
            onClick={() => select([])}
          >
            <X />
          </Button>
        </Tooltip>
      </div>
    </div>
  )
}

function LayerSections({ layer }: { layer: Layer }) {
  switch (layer.type) {
    case 'text':
      return <TextSections layer={layer} />
    case 'image':
      return <ImageSections layer={layer} />
    case 'shape':
      return <ShapeSections layer={layer} />
    case 'mark':
      return <MarkSections layer={layer} />
    case 'step':
      return <StepSections layer={layer} />
    case 'draw':
      return <DrawSections layer={layer} />
    case 'redact':
      return <RedactSections layer={layer} />
  }
}

function SizeSection() {
  const width = useEditor((state) => state.design.width)
  const height = useEditor((state) => state.design.height)
  const update = useEditor((state) => state.update)
  return (
    <Section
      title="Canvas size"
      action={
        <span className="mr-1 font-normal text-muted-foreground text-xs tabular-nums">
          {width} × {height}
        </span>
      }
    >
      <TileGrid columns={4}>
        {canvasSizes.map((size) => (
          <Tile
            key={size.id}
            label={size.name}
            selected={size.width === width && size.height === height}
            onSelect={() =>
              update((design) =>
                resizeDesign(design, {
                  width: size.width,
                  height: size.height,
                }),
              )
            }
          >
            <span
              className="rounded-[4px] border-[1.5px] border-foreground/45 bg-panel dark:bg-foreground/10"
              style={{
                aspectRatio: `${size.width} / ${size.height}`,
                ...(size.width >= size.height
                  ? { width: '62%' }
                  : { height: '74%' }),
              }}
            />
          </Tile>
        ))}
      </TileGrid>
    </Section>
  )
}

export function Inspector() {
  const layer = useSelectedLayer()
  const count = useEditor((state) => state.selection.length)

  if (layer)
    return (
      <div key={layer.id} className="px-3 pb-3">
        <SelectionHeader title={layerTitle(layer)} icon={layerIcon(layer)} />
        <AlignRow />
        <LayerSections layer={layer} />
        <PlacementSection layer={layer} />
      </div>
    )

  if (count > 1)
    return (
      <div className="px-3 pb-3">
        <SelectionHeader title={`${count} layers`} />
        <AlignRow />
        <p className="px-1 py-3 text-[13px] text-muted-foreground">
          Drag to move them together, or pull a corner to scale the group.
        </p>
      </div>
    )

  return (
    <div className="px-3 pb-3">
      <SizeSection />
      <BackdropSection />
    </div>
  )
}
