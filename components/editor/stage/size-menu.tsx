'use client'

import { ArrowLeftRight, Check, ChevronDown } from 'lucide-react'
import { NumberField } from '@/components/fields'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { resizeDesign } from '@/lib/editor/create'
import { ratioName, sizeGroups, sizeLimits, sizeName } from '@/lib/editor/sizes'
import type { Size } from '@/lib/editor/types'
import { playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'
import { useEditor } from '../context'

/** The outline of a canvas, in its own proportions. */
function Shape({ width, height }: Size) {
  const scale = Math.min(18 / width, 17 / height)
  return (
    <span aria-hidden className="grid size-5 shrink-0 place-items-center">
      <span
        className="rounded-[3px] border-[1.5px] border-current"
        style={{
          width: Math.max(6, width * scale),
          height: Math.max(6, height * scale),
        }}
      />
    </span>
  )
}

/** The size of the canvas, in the top bar or on top of the canvas. */
export function SizeMenu({ quiet = false }: { quiet?: boolean }) {
  const width = useEditor((state) => state.design.width)
  const height = useEditor((state) => state.design.height)
  const update = useEditor((state) => state.update)
  const resize = (size: Size) =>
    update((design) =>
      resizeDesign(design, { width: size.width, height: size.height }),
    )

  return (
    <Popover>
      <PopoverTrigger
        data-stage-ui
        aria-label="Canvas size"
        className={cn(
          'pressable flex h-10 items-center gap-2.5 whitespace-nowrap rounded-[14px] pr-3 pl-4 text-[13px]',
          quiet
            ? 'bg-foreground/[0.045] hover:bg-foreground/[0.08] data-[state=open]:bg-foreground/[0.08]'
            : 'bg-panel shadow-float hover:bg-tile data-[state=open]:bg-tile',
        )}
      >
        <span className="font-medium">{sizeName({ width, height })}</span>
        <span className="font-mono text-faint text-xs tabular-nums">
          {Math.round(width)} × {Math.round(height)}
        </span>
        <ChevronDown className="size-3.5 text-faint" />
      </PopoverTrigger>
      <PopoverContent data-stage-ui className="w-[316px] p-0">
        <div className="scroll-area grid max-h-[min(54dvh,440px)] gap-3 p-2.5">
          {sizeGroups.map((group) => (
            <section key={group.name}>
              <h3 className="px-2.5 pt-1 pb-1.5 text-faint text-xs">
                {group.name}
              </h3>
              {group.sizes.map((size) => {
                const selected = size.width === width && size.height === height
                return (
                  <PopoverClose
                    key={size.id}
                    aria-pressed={selected}
                    onClick={() => {
                      resize(size)
                      playSound('select')
                    }}
                    className="flex h-9.5 w-full items-center gap-2.5 rounded-xl px-2.5 text-left text-[13px] transition-colors duration-100 hover:bg-tile aria-pressed:bg-tile"
                  >
                    <span className="text-muted-foreground">
                      <Shape {...size} />
                    </span>
                    {size.name}
                    <span className="ml-auto font-mono text-faint text-xs tabular-nums">
                      {size.width}×{size.height}
                    </span>
                    <Check
                      className={cn('size-3.5', !selected && 'invisible')}
                    />
                  </PopoverClose>
                )
              })}
            </section>
          ))}
        </div>
        <div className="grid gap-2 border-hairline border-t p-2.5">
          <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
            <NumberField
              label="Canvas width"
              mark="W"
              value={width}
              {...sizeLimits}
              onChange={(next) => resize({ width: next, height })}
            />
            <NumberField
              label="Canvas height"
              mark="H"
              value={height}
              {...sizeLimits}
              onChange={(next) => resize({ width, height: next })}
            />
            <Button
              variant="tile"
              aria-label="Swap width and height"
              title="Swap width and height"
              onClick={() => {
                resize({ width: height, height: width })
                playSound('toggle')
              }}
              className="size-11 rounded-[14px] px-0"
            >
              <ArrowLeftRight />
            </Button>
          </div>
          <p className="px-1 text-faint text-xs">
            {ratioName({ width, height })}, up to {sizeLimits.max} px a side
          </p>
        </div>
      </PopoverContent>
    </Popover>
  )
}
