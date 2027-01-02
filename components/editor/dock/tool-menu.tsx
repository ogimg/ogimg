'use client'

import {
  ArrowUpRight,
  Circle,
  Grid3x3,
  Hash,
  Highlighter,
  type LucideIcon,
  Pencil,
  Slash,
  Square,
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/menu'
import { Tooltip } from '@/components/ui/tooltip'
import type { Tool } from '@/lib/editor/types'
import { playSound } from '@/lib/sound'
import { useEditor } from '../context'
import { DockButton } from './button'

export type ToolInfo = {
  tool: Tool
  label: string
  keys: string
  icon: LucideIcon
}

export const shapeTools: ToolInfo[] = [
  { tool: 'rect', label: 'Rectangle', keys: 'R', icon: Square },
  { tool: 'ellipse', label: 'Ellipse', keys: 'O', icon: Circle },
  { tool: 'line', label: 'Line', keys: 'L', icon: Slash },
  { tool: 'arrow', label: 'Arrow', keys: 'A', icon: ArrowUpRight },
]

export const noteTools: ToolInfo[] = [
  { tool: 'pen', label: 'Pen', keys: 'P', icon: Pencil },
  { tool: 'highlighter', label: 'Highlighter', keys: 'M', icon: Highlighter },
  { tool: 'step', label: 'Numbered step', keys: 'N', icon: Hash },
  { tool: 'redact', label: 'Blur or pixelate', keys: 'B', icon: Grid3x3 },
]

export function ToolButton({
  tool,
  label,
  keys,
  icon,
  named,
}: ToolInfo & { named?: boolean }) {
  const active = useEditor((state) => state.tool === tool)
  const setTool = useEditor((state) => state.setTool)
  return (
    <Tooltip label={label} keys={keys}>
      <DockButton
        label={label}
        icon={icon}
        named={named}
        active={active}
        onClick={() => {
          setTool(active ? 'select' : tool)
          playSound('select')
        }}
      />
    </Tooltip>
  )
}

/** Tools of one family behind one button, which shows the one in use. */
export function ToolMenu({
  label,
  icon,
  tools,
}: {
  label: string
  icon: LucideIcon
  tools: ToolInfo[]
}) {
  const tool = useEditor((state) => state.tool)
  const setTool = useEditor((state) => state.setTool)
  const active = tools.find((info) => info.tool === tool)
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <DockButton
          named
          menu
          label={label}
          icon={active?.icon ?? icon}
          active={Boolean(active)}
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        side="top"
        align="center"
        sideOffset={14}
        // Focus stays on the canvas, so the tool can be used right away.
        onCloseAutoFocus={(event) => event.preventDefault()}
      >
        {tools.map(({ icon: Icon, ...info }) => (
          <DropdownMenuItem
            key={info.tool}
            keys={info.keys}
            onSelect={() => {
              setTool(info.tool)
              playSound('select')
            }}
          >
            <Icon /> {info.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
