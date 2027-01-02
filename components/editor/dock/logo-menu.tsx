'use client'

import { Hexagon, Upload, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Tooltip } from '@/components/ui/tooltip'
import { isLogo } from '@/lib/editor/logo'
import { AssetImage } from '../asset-image'
import { BrandPicker } from '../brand-picker'
import { useEditorStore } from '../context'
import { useLogos } from '../logos'
import { pickFile } from '../pick-file'
import { useCommands } from '../use-commands'
import { DockButton } from './button'

/** Your own logos, and those of the languages and tools you work with. */
export function LogoMenu({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const commands = useCommands()
  const { logos, load, forget } = useLogos()
  useEffect(load, [load])
  const store = useEditorStore()
  /**
   * An icon or a logo that was selected before the menu opened is swapped by
   * the first press. The ones after that land next to it.
   */
  const swap = useRef<string>(undefined)
  useEffect(() => {
    if (!open) return
    const { design, selection } = store.getState()
    const only = selection.length === 1 && selection[0]
    const layer = design.layers.find(({ id }) => id === only)
    swap.current =
      layer && (layer.type === 'mark' || isLogo(layer)) ? layer.id : undefined
  }, [open, store])
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <Tooltip label="Logo" keys="G">
        <PopoverTrigger asChild>
          <DockButton named label="Logo" aria-label="Add logo" icon={Hexagon} />
        </PopoverTrigger>
      </Tooltip>
      <PopoverContent
        side="top"
        sideOffset={14}
        className="w-[316px]"
        // Focus stays on the canvas, so its shortcuts keep working.
        onCloseAutoFocus={(event) => event.preventDefault()}
      >
        {logos.length > 0 && (
          <ul className="mb-2 grid grid-cols-4 gap-2">
            {logos.map((logo) => (
              <li key={logo.asset} className="group relative">
                <PopoverClose
                  aria-label={`Use ${logo.name}`}
                  title={logo.name}
                  onClick={() => commands.addLogo(logo)}
                  // A middle grey, so a white logo shows as well as a black one.
                  className="pressable grid aspect-[4/3] w-full place-items-center rounded-[14px] bg-[#b9bcc6] p-3"
                >
                  <AssetImage
                    asset={logo.asset}
                    className="max-h-full max-w-full object-contain"
                  />
                </PopoverClose>
                <button
                  type="button"
                  aria-label={`Forget ${logo.name}`}
                  onClick={() => forget(logo.asset)}
                  className="absolute top-1 right-1 grid size-5 place-items-center rounded-full bg-panel text-muted-foreground opacity-0 hover:text-foreground focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100"
                >
                  <X className="size-3" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <Button
          variant="tile"
          className="h-11 w-full rounded-[14px] text-[13px]"
          onClick={() => {
            onOpenChange(false)
            pickFile((file) => commands.importLogo(file))
          }}
        >
          <Upload /> Upload a logo
        </Button>
        <div className="mt-2 border-hairline border-t pt-2">
          <BrandPicker
            onPick={(brand) => {
              commands.addBrand(brand, swap.current)
              swap.current = undefined
            }}
          />
        </div>
      </PopoverContent>
    </Popover>
  )
}
