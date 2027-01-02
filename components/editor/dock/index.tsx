'use client'

import { ImagePlus, MousePointer2, Pencil, Shapes, Type } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { Tooltip } from '@/components/ui/tooltip'
import type { Tool } from '@/lib/editor/types'
import { useEditor } from '../context'
import { BrushMenu } from './brush-menu'
import { DockButton } from './button'
import { LogoMenu } from './logo-menu'
import { ScribbleMenu } from './scribble-menu'
import { StickerMenu } from './sticker-menu'
import { noteTools, shapeTools, ToolButton, ToolMenu } from './tool-menu'
import { WebsiteMenu } from './website-menu'
import { ZoomMenu } from './zoom-menu'

const usesBrush: Tool[] = [
  'rect',
  'ellipse',
  'line',
  'arrow',
  'pen',
  'highlighter',
]

const Divider = () => (
  <span className="mx-1 h-5 w-px shrink-0 bg-hairline @max-[550px]/stage:mx-0.5" />
)

/** Fades whichever end of a row still has something to scroll to. */
function useEdgeFade() {
  const row = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const element = row.current
    if (!element) return
    function update() {
      if (!element) return
      const { scrollLeft, scrollWidth, clientWidth } = element
      const more = scrollWidth - clientWidth - scrollLeft
      const start = scrollLeft > 4 ? 'transparent, #000 36px' : '#000'
      const end = more > 4 ? '#000 calc(100% - 36px), transparent' : '#000'
      element.style.maskImage = `linear-gradient(to right, ${start}, ${end})`
    }
    update()
    const observer = new ResizeObserver(update)
    observer.observe(element)
    element.addEventListener('scroll', update, { passive: true })
    return () => {
      observer.disconnect()
      element.removeEventListener('scroll', update)
    }
  }, [])
  return row
}

/** What can be added to the canvas, in the order people reach for it. */
export function Dock({
  onPickImage,
  branding,
  onBrandingChange,
  linking,
  onLinkingChange,
}: {
  onPickImage: () => void
  branding: boolean
  onBrandingChange: (branding: boolean) => void
  linking: boolean
  onLinkingChange: (linking: boolean) => void
}) {
  const showBrush = useEditor((state) => usesBrush.includes(state.tool))
  const row = useEdgeFade()
  return (
    <div
      role="toolbar"
      aria-label="Tools"
      data-stage-ui
      className="max-w-full cursor-default overflow-hidden rounded-[22px] bg-panel shadow-float"
    >
      <div
        ref={row}
        className="flex items-center gap-0.5 overflow-x-auto p-1.5 [scrollbar-width:none]"
      >
        <ToolButton
          tool="select"
          label="Select"
          keys="V"
          icon={MousePointer2}
        />
        <Divider />
        <ToolButton named tool="text" label="Text" keys="T" icon={Type} />
        <Tooltip label="Image" keys="I">
          <DockButton
            named
            label="Image"
            aria-label="Add image"
            icon={ImagePlus}
            onClick={onPickImage}
          />
        </Tooltip>
        <LogoMenu open={branding} onOpenChange={onBrandingChange} />
        <WebsiteMenu open={linking} onOpenChange={onLinkingChange} />
        <Divider />
        <ToolMenu label="Shapes" icon={Shapes} tools={shapeTools} />
        <ToolMenu label="Annotate" icon={Pencil} tools={noteTools} />
        <ScribbleMenu />
        <StickerMenu />
        {showBrush && <BrushMenu />}
        <Divider />
        <ZoomMenu />
      </div>
    </div>
  )
}
