'use client'

import { Hand, Maximize, Scan, ZoomIn, ZoomOut } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/menu'
import { canMove, useEditor, useView } from '../context'
import { DockButton } from './button'
import { ToolButton } from './tool-menu'

/** How close the canvas is. Moving it only matters once it is too large. */
export function ZoomMenu() {
  const zoom = useView((state) => state.zoom)
  const zoomTo = useView((state) => state.zoomTo)
  const setFit = useView((state) => state.setFit)
  const locked = useView((state) => state.locked)
  const movable = useView(canMove)
  const setTool = useEditor((state) => state.setTool)
  const stay = (event: Event) => event.preventDefault()
  return (
    <>
      {movable && (
        <ToolButton tool="hand" label="Move canvas" keys="H" icon={Hand} />
      )}
      <DropdownMenu>
        <DropdownMenuTrigger asChild disabled={locked}>
          <DockButton
            menu
            label="Zoom"
            className="w-[72px] @max-[550px]/stage:w-12 tabular-nums disabled:pointer-events-none disabled:opacity-50"
          >
            {Math.round(zoom * 100)}%
          </DockButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          side="top"
          align="end"
          sideOffset={14}
          onCloseAutoFocus={stay}
        >
          <DropdownMenuItem
            keys="⌘ +"
            onSelect={(event) => {
              stay(event)
              zoomTo(zoom * 1.25)
            }}
          >
            <ZoomIn /> Zoom in
          </DropdownMenuItem>
          <DropdownMenuItem
            keys="⌘ −"
            onSelect={(event) => {
              stay(event)
              zoomTo(zoom / 1.25)
            }}
          >
            <ZoomOut /> Zoom out
          </DropdownMenuItem>
          <DropdownMenuItem keys="⌘ 1" onSelect={() => zoomTo(1)}>
            <Scan /> Actual size
          </DropdownMenuItem>
          <DropdownMenuItem keys="⌘ 0" onSelect={setFit}>
            <Maximize /> Fit canvas
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem
            keys="H"
            disabled={!movable}
            onSelect={() => setTool('hand')}
          >
            <Hand /> Move canvas
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}
