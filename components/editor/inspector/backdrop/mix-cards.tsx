'use client'

import { Dices, type LucideIcon, Shuffle, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { DesignPreview } from '@/components/design-preview'
import { Segmented, Tile, TileGrid } from '@/components/fields'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/tooltip'
import { surprise } from '@/lib/editor/gradient'
import { gradientPresets } from '@/lib/editor/presets'
import type { Gradient } from '@/lib/editor/types'
import { playSound } from '@/lib/sound'
import { useEditor } from '../../context'
import { useTaste } from '../../taste'
import { useCommands } from '../../use-commands'
import { thumb } from './thumb'

/** A roll of the dice. The icon turns once with every press. */
function MixButton({
  icon: Icon,
  label,
  keys,
  onPress,
}: {
  icon: LucideIcon
  label: string
  keys: string
  onPress: () => void
}) {
  const [turns, setTurns] = useState(0)
  return (
    <Tooltip label={label} keys={keys}>
      <button
        type="button"
        onClick={() => {
          setTurns(turns + 1)
          onPress()
        }}
        className="pressable flex h-[68px] flex-col items-center justify-center gap-2 rounded-[16px] bg-tile font-medium text-xs hover:bg-tile-strong"
      >
        <Icon
          className="size-[18px] transition-transform duration-420 ease-spring motion-reduce:transition-none"
          style={{ transform: `rotate(${turns * 180}deg)` }}
        />
        {label}
      </button>
    </Tooltip>
  )
}

/** New colors, a new arrangement, or both at once. */
export function MixButtons() {
  const commands = useCommands()
  return (
    <div className="grid grid-cols-3 gap-2">
      <MixButton
        icon={Dices}
        label="New colors"
        keys="⇧ C"
        onPress={() => commands.mixBackdrop('colors')}
      />
      <MixButton
        icon={Shuffle}
        label="New layout"
        keys="⇧ L"
        onPress={() => commands.mixBackdrop('layout')}
      />
      <MixButton
        icon={Sparkles}
        label="Surprise me"
        keys="⇧ R"
        onPress={() => commands.mixBackdrop('all')}
      />
    </div>
  )
}

const tileOf = (gradient: Gradient, name: string) => ({
  name,
  gradient,
  design: thumb({ kind: 'gradient', gradient }),
})

const collection = gradientPresets.map(({ name, ...gradient }) =>
  tileOf(gradient, name),
)

const batchSize = 8

/** Never drawn before: each batch is mixed when it is asked for. */
function mixBatch() {
  const { harmony, mood } = useTaste.getState()
  const start = gradientPresets[0]
  return Array.from({ length: batchSize }, (_, i) =>
    tileOf(surprise({ ...start, locks: [] }, harmony, mood), `Mix ${i + 1}`),
  )
}

/** Fresh mixes on one side, and the ones worth keeping on the other. */
export function GradientPicker() {
  const gradient = useEditor((state) => state.design.backdrop.gradient)
  const update = useEditor((state) => state.updateBackdrop)
  const [shelf, setShelf] = useState<'collection' | 'fresh'>('collection')
  const [batch, setBatch] = useState(mixBatch)
  const tiles = shelf === 'fresh' ? batch : collection
  return (
    <>
      <div className="flex gap-2">
        <Segmented
          label="Gradients"
          value={shelf}
          options={[
            { value: 'collection', label: 'Collection' },
            { value: 'fresh', label: 'Fresh mixes' },
          ]}
          onChange={setShelf}
          className="flex-1"
        />
        {shelf === 'fresh' && (
          <Tooltip label="Mix eight more">
            <Button
              variant="tile"
              aria-label="Mix eight more"
              onClick={() => {
                setBatch(mixBatch())
                playSound('toggle')
              }}
              className="size-11 rounded-[14px] px-0"
            >
              <Shuffle />
            </Button>
          </Tooltip>
        )}
      </div>
      <TileGrid key={shelf} columns={4} limit={batchSize}>
        {tiles.map((tile) => (
          <Tile
            key={tile.name}
            bare
            label={tile.name}
            selected={
              gradient.type === tile.gradient.type &&
              gradient.stops.join() === tile.gradient.stops.join()
            }
            onSelect={() => update({ gradient: tile.gradient })}
          >
            <DesignPreview design={tile.design} width={160} label="" />
          </Tile>
        ))}
      </TileGrid>
    </>
  )
}
