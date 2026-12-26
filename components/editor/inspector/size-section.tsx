'use client'

import { Link2, Monitor, RectangleVertical, RotateCw } from 'lucide-react'
import type { ComponentType } from 'react'
import { FaGithub, FaInstagram, FaXTwitter } from 'react-icons/fa6'
import { NumberField, Section } from '@/components/fields'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/tooltip'
import { canvasSizes, resizeDesign } from '@/lib/editor/create'
import type { Size } from '@/lib/editor/types'
import { playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'
import { useEditor } from '../context'

type SizeId = (typeof canvasSizes)[number]['id']

const icons: Record<SizeId, ComponentType<{ className?: string }>> = {
  og: Link2,
  x: FaXTwitter,
  banner: FaXTwitter,
  github: FaGithub,
  square: FaInstagram,
  portrait: FaInstagram,
  story: RectangleVertical,
  wide: Monitor,
}

const limits = { min: 200, max: 4000 }

/** Fits a canvas into the tile and keeps its real proportions. */
function shapeOf({ width, height }: Size) {
  const scale = Math.min(50 / width, 40 / height)
  return { width: width * scale, height: height * scale }
}

/** Every place a picture ends up, drawn in its own shape. */
export function SizeSection() {
  const width = useEditor((state) => state.design.width)
  const height = useEditor((state) => state.design.height)
  const update = useEditor((state) => state.update)
  const current = canvasSizes.find(
    (size) => size.width === width && size.height === height,
  )
  const resize = (size: Size) =>
    update((design) =>
      resizeDesign(design, { width: size.width, height: size.height }),
    )

  return (
    <Section
      title="Canvas"
      action={
        <span className="mr-1 font-normal text-muted-foreground text-xs">
          {current?.name ?? 'Custom'}
        </span>
      }
    >
      <div className="grid grid-cols-4 gap-1.5">
        {canvasSizes.map((size) => {
          const Icon = icons[size.id]
          const selected = size === current
          const shape = shapeOf(size)
          return (
            <button
              key={size.id}
              type="button"
              aria-pressed={selected}
              title={`${size.width} × ${size.height}`}
              onClick={() => {
                resize(size)
                playSound('select')
              }}
              className={cn(
                'pressable group grid h-[82px] grid-rows-[1fr_auto] justify-items-center rounded-[16px] px-0 pt-2 pb-2 hover:bg-tile',
                selected && 'bg-ink-soft hover:bg-ink-soft',
              )}
            >
              <span className="grid place-items-center">
                <span
                  className={cn(
                    'grid place-items-center rounded-[5px] bg-tile-strong text-muted-foreground transition-[background-color,color,scale] duration-200 ease-out group-hover:scale-105 group-hover:text-foreground',
                    selected &&
                      'bg-ink text-white group-hover:text-white dark:text-[#0a0a0b] dark:group-hover:text-[#0a0a0b]',
                  )}
                  style={shape}
                >
                  <Icon
                    className={shape.height < 20 ? 'size-2.5' : 'size-3.5'}
                  />
                </span>
              </span>
              <span
                className={cn(
                  'w-full truncate text-center text-[11px] text-muted-foreground tracking-[-0.01em]',
                  selected && 'font-medium text-ink',
                )}
              >
                {size.name}
              </span>
            </button>
          )
        })}
      </div>
      <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
        <NumberField
          label="Canvas width"
          mark="W"
          value={width}
          {...limits}
          onChange={(next) => resize({ width: next, height })}
        />
        <NumberField
          label="Canvas height"
          mark="H"
          value={height}
          {...limits}
          onChange={(next) => resize({ width, height: next })}
        />
        <Tooltip label="Turn the canvas">
          <Button
            variant="tile"
            aria-label="Swap width and height"
            onClick={() => {
              resize({ width: height, height: width })
              playSound('toggle')
            }}
            className="size-11 rounded-[14px] px-0"
          >
            <RotateCw />
          </Button>
        </Tooltip>
      </div>
    </Section>
  )
}
