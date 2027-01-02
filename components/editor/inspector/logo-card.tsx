'use client'

import { Hexagon, Replace, Upload } from 'lucide-react'
import { Card, ColorField, Segmented } from '@/components/fields'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { brandOf } from '@/lib/editor/brands'
import type { ImageLayer } from '@/lib/editor/types'
import { BrandPicker } from '../brand-picker'
import { pickFile } from '../pick-file'
import { useCommands } from '../use-commands'

const inks = { light: '#ffffff', dark: '#0b0b0d' }

/** A logo keeps its own colors, or is painted in one. */
export function LogoCard({ layer }: { layer: ImageLayer }) {
  const commands = useCommands()
  const { ink } = layer
  const paint = (next: string | undefined, key?: string) =>
    commands.patch([layer.id], { ink: next }, key)
  const mode = !ink
    ? 'original'
    : ink === inks.light
      ? 'light'
      : ink === inks.dark
        ? 'dark'
        : 'color'
  return (
    <Card id="logo" title="Logo" icon={Hexagon}>
      <Segmented
        label="Logo color"
        value={mode}
        options={[
          { value: 'original', label: 'Original' },
          { value: 'light', label: 'White' },
          { value: 'dark', label: 'Black' },
          ...(mode === 'color'
            ? [{ value: 'color' as const, label: 'Color' }]
            : []),
        ]}
        onChange={(next) => {
          if (next === 'original') paint(undefined)
          else if (next !== 'color') paint(inks[next])
        }}
      />
      <ColorField
        label="One color"
        value={ink ?? ''}
        clearable
        onChange={(next) => paint(next || undefined, `ink-${layer.id}`)}
      />
      {brandOf(layer.asset) ? (
        <Popover>
          <PopoverTrigger asChild>
            <Button variant="tile" className="h-11 rounded-[14px] text-[13px]">
              <Replace /> Swap logo
            </Button>
          </PopoverTrigger>
          <PopoverContent side="left" align="end" className="w-[316px]">
            <BrandPicker
              onPick={(brand) => commands.addBrand(brand, layer.id)}
            />
          </PopoverContent>
        </Popover>
      ) : (
        <Button
          variant="tile"
          className="h-11 rounded-[14px] text-[13px]"
          onClick={() => pickFile((file) => commands.importLogo(file))}
        >
          <Upload /> Replace
        </Button>
      )}
    </Card>
  )
}
