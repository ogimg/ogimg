'use client'

import { Scissors, Shuffle } from 'lucide-react'
import { useMemo, useState } from 'react'
import { DesignPreview } from '@/components/design-preview'
import {
  Card,
  SliderField,
  SwitchField,
  Tile,
  TileGrid,
} from '@/components/fields'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/tooltip'
import { craftIds, crafts } from '@/lib/editor/crafts'
import type { Backdrop } from '@/lib/editor/types'
import { playSound } from '@/lib/sound'
import { useEditor } from '../../context'
import { thumb } from './thumb'

/** Every craft as it comes, or in the colors that are already in use. */
export function CraftPicker({ backdrop }: { backdrop: Backdrop }) {
  const update = useEditor((state) => state.updateBackdrop)
  const [mine, setMine] = useState(false)
  const { craft, gradient } = backdrop
  const own = mine ? gradient.stops.join() : ''
  const options = useMemo(
    () =>
      craftIds.map((id) => {
        const { name, colors, seed } = crafts[id]
        const stops = own ? own.split(',') : colors
        const patch: Partial<Backdrop> = { kind: 'craft', craft: id, seed }
        return {
          id,
          name,
          patch,
          stops,
          design: thumb({
            ...patch,
            gradient: { type: 'mesh', angle: 135, stops },
          }),
        }
      }),
    [own],
  )
  return (
    <>
      <TileGrid columns={3}>
        {options.map(({ id, name, patch, stops, design }) => (
          <Tile
            key={id}
            label={name}
            selected={craft === id}
            onSelect={() =>
              update({
                ...patch,
                gradient: {
                  ...gradient,
                  stops,
                  points: undefined,
                  locks: undefined,
                },
              })
            }
          >
            <DesignPreview design={design} width={200} label="" />
          </Tile>
        ))}
      </TileGrid>
      <SwitchField label="Use my colors" checked={mine} onChange={setMine} />
    </>
  )
}

export function CraftCard({ backdrop }: { backdrop: Backdrop }) {
  const update = useEditor((state) => state.updateBackdrop)
  const { craft, craftDepth, seed, zoom } = backdrop
  return (
    <Card
      id="craft"
      title="Craft"
      icon={Scissors}
      summary={crafts[craft].name}
      action={
        <Tooltip label="New arrangement">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="New arrangement"
            onClick={() => {
              update({ seed: Math.round(Math.random() * 200) / 10 })
              playSound('toggle')
            }}
          >
            <Shuffle />
          </Button>
        </Tooltip>
      }
    >
      <SliderField
        label="Depth"
        value={craftDepth}
        reset={60}
        unit="%"
        onChange={(next) => update({ craftDepth: next }, 'craft-depth')}
      />
      <SliderField
        label="Scale"
        value={Math.max(100, zoom)}
        min={100}
        max={300}
        reset={100}
        unit="%"
        onChange={(next) => update({ zoom: next }, 'zoom')}
      />
      <SliderField
        label="Variation"
        value={seed}
        min={0}
        max={20}
        step={0.1}
        onChange={(next) => update({ seed: next }, 'seed')}
      />
    </Card>
  )
}
