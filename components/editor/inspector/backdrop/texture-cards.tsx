'use client'

import { Ban, Grid3x3, SunDim } from 'lucide-react'
import { DesignPreview } from '@/components/design-preview'
import {
  Card,
  ColorField,
  SliderField,
  Tile,
  TileGrid,
} from '@/components/fields'
import type { Backdrop, LightId, PatternId } from '@/lib/editor/types'
import { useEditor } from '../../context'
import { thumb } from './thumb'

const patterns: Record<PatternId, string> = {
  none: 'Off',
  dots: 'Dots',
  grid: 'Grid',
  lines: 'Lines',
  cross: 'Plus',
  rings: 'Rings',
  waves: 'Waves',
  rays: 'Rays',
  checks: 'Checks',
  bricks: 'Bricks',
  hex: 'Hexagons',
  rails: 'Rails',
}

const lights: Record<LightId, string> = {
  none: 'Off',
  window: 'Window',
  arch: 'Arches',
  blinds: 'Blinds',
  leaves: 'Leaves',
  glow: 'Glow',
  beam: 'Beams',
  water: 'Water',
}

/** Patterns are shown larger than life, so a small tile can tell them apart. */
const patternTiles = (Object.keys(patterns) as PatternId[]).map((pattern) => ({
  id: pattern,
  design: thumb(
    {
      kind: 'none',
      pattern,
      patternColor: '#80808e',
      patternOpacity: pattern === 'rays' || pattern === 'checks' ? 40 : 100,
      patternSize: 24,
    },
    { width: 132, height: 99 },
  ),
}))

const lightTiles = (Object.keys(lights) as LightId[]).map((light) => ({
  id: light,
  design: thumb({
    kind: 'gradient',
    gradient: { type: 'linear', angle: 150, stops: ['#ffb38a', '#6f63d9'] },
    light,
    lightOpacity: 85,
  }),
}))

export function PatternCard({ backdrop }: { backdrop: Backdrop }) {
  const update = useEditor((state) => state.updateBackdrop)
  const { pattern } = backdrop
  return (
    <Card
      folded
      id="pattern"
      title="Pattern"
      icon={Grid3x3}
      summary={patterns[pattern]}
    >
      <TileGrid columns={4}>
        {patternTiles.map(({ id, design }) => (
          <Tile
            key={id}
            label={patterns[id]}
            selected={pattern === id}
            onSelect={() => update({ pattern: id })}
          >
            {id === 'none' ? (
              <Ban className="size-4 text-faint" />
            ) : (
              <DesignPreview
                design={design}
                width={264}
                label=""
                className="bg-transparent"
              />
            )}
          </Tile>
        ))}
      </TileGrid>
      {pattern !== 'none' && (
        <>
          <SliderField
            label="Strength"
            value={backdrop.patternOpacity}
            reset={16}
            unit="%"
            onChange={(patternOpacity) =>
              update({ patternOpacity }, 'pattern-opacity')
            }
          />
          {pattern !== 'rails' && (
            <SliderField
              label="Spacing"
              value={backdrop.patternSize}
              min={12}
              max={120}
              reset={28}
              unit=" px"
              onChange={(patternSize) =>
                update({ patternSize }, 'pattern-size')
              }
            />
          )}
          <ColorField
            label="Color"
            value={backdrop.patternColor}
            onChange={(patternColor) =>
              update({ patternColor }, 'pattern-color')
            }
          />
        </>
      )}
    </Card>
  )
}

export function LightCard({ backdrop }: { backdrop: Backdrop }) {
  const update = useEditor((state) => state.updateBackdrop)
  const { light, grain, vignette } = backdrop
  const active = [
    light !== 'none' && lights[light],
    grain > 0 && 'Grain',
    vignette > 0 && 'Vignette',
  ].filter(Boolean)
  return (
    <Card
      folded
      id="light"
      title="Light and grain"
      icon={SunDim}
      summary={active.join(', ') || 'Off'}
    >
      <TileGrid columns={4}>
        {lightTiles.map(({ id, design }) => (
          <Tile
            key={id}
            label={lights[id]}
            selected={light === id}
            onSelect={() => update({ light: id })}
          >
            {id === 'none' ? (
              <Ban className="size-4 text-faint" />
            ) : (
              <DesignPreview design={design} width={160} label="" />
            )}
          </Tile>
        ))}
      </TileGrid>
      {light !== 'none' && (
        <SliderField
          label="Strength"
          value={backdrop.lightOpacity}
          reset={40}
          unit="%"
          onChange={(lightOpacity) => update({ lightOpacity }, 'light')}
        />
      )}
      <SliderField
        label="Grain"
        value={grain}
        reset={0}
        unit="%"
        onChange={(next) => update({ grain: next }, 'grain')}
      />
      <SliderField
        label="Vignette"
        value={vignette}
        reset={0}
        unit="%"
        onChange={(next) => update({ vignette: next }, 'vignette')}
      />
    </Card>
  )
}
