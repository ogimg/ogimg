'use client'

import { Hexagon, Upload, X } from 'lucide-react'
import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Tooltip } from '@/components/ui/tooltip'
import { AssetImage } from '../asset-image'
import { useLogos } from '../logos'
import { pickFile } from '../pick-file'
import { useCommands } from '../use-commands'
import { DockButton } from './button'

/** Upload a logo once, then it is one press away in every design. */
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
        className="w-[284px]"
        // Focus stays on the canvas, so its shortcuts keep working.
        onCloseAutoFocus={(event) => event.preventDefault()}
      >
        {logos.length > 0 && (
          <ul className="mb-2 grid grid-cols-3 gap-2">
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
        <p className="px-1 pt-2.5 pb-1 text-[12px] text-muted-foreground leading-snug">
          SVG or a see-through PNG works best. It takes the place of the icon in
          a template.
        </p>
      </PopoverContent>
    </Popover>
  )
}
