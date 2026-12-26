'use client'

import {
  ArrowUpRight,
  Circle,
  Globe,
  Grid3x3,
  Hand,
  Hash,
  Highlighter,
  ImagePlus,
  type LucideIcon,
  Maximize,
  Minus,
  MousePointer2,
  Pencil,
  Plus,
  Slash,
  Smile,
  Square,
  Type,
} from 'lucide-react'
import {
  type ComponentProps,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from 'react'
import { ColorPicker, SliderField, Swatch } from '@/components/fields'
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Tooltip } from '@/components/ui/tooltip'
import type { Tool } from '@/lib/editor/types'
import { drawMark, markIds, marks } from '@/lib/render/marks'
import { playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'
import { useEditor, useView } from './context'
import { brush } from './stage/use-stage-gestures'
import { WebsiteForm } from './start/website-form'
import { useCommands } from './use-commands'

type ToolInfo = { tool: Tool; label: string; keys: string; icon: LucideIcon }

const shapes: ToolInfo[] = [
  { tool: 'rect', label: 'Rectangle', keys: 'R', icon: Square },
  { tool: 'ellipse', label: 'Ellipse', keys: 'O', icon: Circle },
  { tool: 'line', label: 'Line', keys: 'L', icon: Slash },
]

const notes: ToolInfo[] = [
  { tool: 'arrow', label: 'Arrow', keys: 'A', icon: ArrowUpRight },
  { tool: 'pen', label: 'Pen', keys: 'P', icon: Pencil },
  { tool: 'highlighter', label: 'Highlighter', keys: 'M', icon: Highlighter },
  { tool: 'step', label: 'Numbered step', keys: 'N', icon: Hash },
  { tool: 'redact', label: 'Blur or pixelate', keys: 'B', icon: Grid3x3 },
]

const usesBrush: Tool[] = [
  'rect',
  'ellipse',
  'line',
  'arrow',
  'pen',
  'highlighter',
]

const emoji = [
  '🚀',
  '✨',
  '🔥',
  '🎉',
  '👋',
  '👀',
  '💡',
  '⚡️',
  '❤️',
  '✅',
  '🧵',
  '🛠️',
  '📦',
  '🐛',
  '🌊',
  '🏔️',
  '🌱',
  '☕️',
]

const Divider = () => <span className="mx-0.5 h-6 w-px shrink-0 bg-hairline" />

function DockButton({
  active,
  className,
  ...props
}: ComponentProps<'button'> & { active?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cn(
        'pressable grid size-10 shrink-0 place-items-center rounded-[14px] text-muted-foreground hover:bg-tile hover:text-foreground data-[state=open]:bg-tile data-[state=open]:text-foreground [&_svg]:size-[18px]',
        active &&
          'bg-ink text-white hover:bg-ink hover:text-white dark:text-[#0a0a0b] dark:hover:text-[#0a0a0b]',
        className,
      )}
      {...props}
    />
  )
}

function ToolButton({ tool, label, keys, icon: Icon }: ToolInfo) {
  const active = useEditor((state) => state.tool === tool)
  const setTool = useEditor((state) => state.setTool)
  return (
    <Tooltip label={label} keys={keys}>
      <DockButton
        active={active}
        aria-label={label}
        onClick={() => {
          setTool(active ? 'select' : tool)
          playSound('select')
        }}
      >
        <Icon />
      </DockButton>
    </Tooltip>
  )
}

function StickerMenu() {
  const commands = useCommands()
  return (
    <Popover>
      <Tooltip label="Icons and emoji">
        <PopoverTrigger asChild>
          <DockButton aria-label="Icons and emoji">
            <Smile />
          </DockButton>
        </PopoverTrigger>
      </Tooltip>
      <PopoverContent side="top" className="w-[284px]">
        <div className="grid grid-cols-6 gap-1">
          {markIds.map((id) => (
            <PopoverClose
              key={id}
              title={marks[id].label}
              aria-label={`Add ${marks[id].label} icon`}
              onClick={() => commands.addMark(id, marks[id].label)}
              className="pressable grid aspect-square place-items-center rounded-xl hover:bg-tile"
            >
              <MarkPicture id={id} />
            </PopoverClose>
          ))}
        </div>
        <div className="mt-2 grid grid-cols-6 gap-1 border-hairline border-t pt-2">
          {emoji.map((symbol) => (
            <PopoverClose
              key={symbol}
              aria-label={`Add ${symbol}`}
              onClick={() => commands.addEmoji(symbol)}
              className="pressable grid aspect-square place-items-center rounded-xl text-xl hover:bg-tile"
            >
              {symbol}
            </PopoverClose>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  )
}

/** Draws an icon with the canvas code, so the menu matches the result. */
export function MarkPicture({
  id,
  className,
}: {
  id: (typeof markIds)[number]
  className?: string
}) {
  return (
    <canvas
      aria-hidden
      width={48}
      height={48}
      className={cn('size-6 dark:invert', className)}
      ref={(canvas) => {
        const ctx = canvas?.getContext('2d')
        if (!ctx) return
        ctx.setTransform(1, 0, 0, 1, 0, 0)
        ctx.clearRect(0, 0, 48, 48)
        ctx.translate(24, 24)
        drawMark(ctx, id, 42, 42, '#0b0b0d')
      }}
    />
  )
}

function BrushMenu() {
  const [settings, setSettings] = useState({ ...brush })
  const change = (next: Partial<typeof brush>) => {
    Object.assign(brush, next)
    setSettings({ ...brush })
  }
  return (
    <Popover>
      <Tooltip label="Color and width">
        <PopoverTrigger asChild>
          <DockButton aria-label="Color and width">
            <Swatch color={settings.color} className="rounded-full" />
          </DockButton>
        </PopoverTrigger>
      </Tooltip>
      <PopoverContent side="top" className="grid gap-2.5">
        <ColorPicker
          value={settings.color}
          onChange={(color) => change({ color })}
        />
        <SliderField
          label="Pen width"
          value={settings.width}
          min={2}
          max={40}
          unit=" px"
          onChange={(width) => change({ width })}
        />
      </PopoverContent>
    </Popover>
  )
}

function ZoomControls() {
  const zoom = useView((state) => state.zoom)
  const zoomTo = useView((state) => state.zoomTo)
  const setFit = useView((state) => state.setFit)
  return (
    <div className="flex items-center max-md:hidden">
      <Tooltip label="Zoom out" keys="⌘ −">
        <DockButton aria-label="Zoom out" onClick={() => zoomTo(zoom / 1.25)}>
          <Minus />
        </DockButton>
      </Tooltip>
      <Tooltip label="Actual size" keys="⌘ 1">
        <button
          type="button"
          onClick={() => zoomTo(1)}
          className="pressable h-10 w-12 rounded-xl text-center text-[13px] text-muted-foreground tabular-nums hover:text-foreground"
        >
          {Math.round(zoom * 100)}%
        </button>
      </Tooltip>
      <Tooltip label="Zoom in" keys="⌘ +">
        <DockButton aria-label="Zoom in" onClick={() => zoomTo(zoom * 1.25)}>
          <Plus />
        </DockButton>
      </Tooltip>
      <Tooltip label="Fit canvas" keys="⌘ 0">
        <DockButton aria-label="Fit canvas" onClick={setFit}>
          <Maximize />
        </DockButton>
      </Tooltip>
    </div>
  )
}

function WebsiteMenu({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  return (
    <Popover open={open} onOpenChange={onOpenChange}>
      <Tooltip label="Website" keys="W">
        <PopoverTrigger asChild>
          <DockButton aria-label="Add website">
            <Globe />
          </DockButton>
        </PopoverTrigger>
      </Tooltip>
      <PopoverContent
        side="top"
        className="w-[280px] rounded-[32px]"
        // Focus stays on the canvas, so its shortcuts keep working.
        onCloseAutoFocus={(event) => event.preventDefault()}
      >
        <WebsiteForm onDone={() => onOpenChange(false)} />
      </PopoverContent>
    </Popover>
  )
}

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

export function Dock({
  onPickImage,
  linking,
  onLinkingChange,
  children,
}: {
  onPickImage: () => void
  linking: boolean
  onLinkingChange: (linking: boolean) => void
  children?: ReactNode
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
        <span className="contents max-lg:hidden">
          <ToolButton tool="hand" label="Pan" keys="H" icon={Hand} />
        </span>
        <Divider />
        <ToolButton tool="text" label="Text" keys="T" icon={Type} />
        <Tooltip label="Image" keys="I">
          <DockButton aria-label="Add image" onClick={onPickImage}>
            <ImagePlus />
          </DockButton>
        </Tooltip>
        <WebsiteMenu open={linking} onOpenChange={onLinkingChange} />
        <StickerMenu />
        <Divider />
        {shapes.map((info) => (
          <ToolButton key={info.tool} {...info} />
        ))}
        <Divider />
        {notes.map((info) => (
          <ToolButton key={info.tool} {...info} />
        ))}
        {showBrush && <BrushMenu />}
        <span className="contents max-md:hidden">
          <Divider />
        </span>
        <ZoomControls />
        {children}
      </div>
    </div>
  )
}
