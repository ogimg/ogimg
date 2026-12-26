'use client'

import { useState } from 'react'
import { ColorPicker, SliderField, Swatch } from '@/components/fields'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { Tooltip } from '@/components/ui/tooltip'
import { brush } from '../stage/use-stage-gestures'
import { DockButton } from './button'

export function BrushMenu() {
  const [settings, setSettings] = useState({ ...brush })
  const change = (next: Partial<typeof brush>) => {
    Object.assign(brush, next)
    setSettings({ ...brush })
  }
  return (
    <Popover>
      <Tooltip label="Color and width">
        <PopoverTrigger asChild>
          <DockButton label="Color and width">
            <Swatch color={settings.color} className="size-5.5 rounded-full" />
          </DockButton>
        </PopoverTrigger>
      </Tooltip>
      <PopoverContent side="top" sideOffset={14} className="grid gap-2.5">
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
