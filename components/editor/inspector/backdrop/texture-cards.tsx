'use client'

import { Ban, Grid3x3, SunDim } from 'lucide-react'
import { DesignPreview } from '@/components/design-preview'
import {
  Card,
  ColorField,
  Segmented,
  SliderField,
  SwitchField,
  Tile,
  TileGrid,
} from '@/components/fields'
import type {
  Backdrop,
  LightId,
  PatternFade,
  PatternId,
} from '@/lib/editor/types'
import { useEditor } from '../../context'
import { thumb } from './thumb'

const patterns: Record<PatternId, string> = {
  none: 'Off',
  dots: 'Dots',
  grid: 'Grid',
  drafting: 'Drafting',
  lines: 'Lines',
  cross: 'Plus',
  rings: 'Rings',
  waves: 'Waves',
  rays: 'Rays',
  checks: 'Checks',
  bricks: 'Bricks',
  hex: 'Hexagons',
  rails: 'Rails',
  dashed: 'Dashed',
  diamonds: 'Diamonds',
  nodes: 'Nodes',
  squares: 'Squares',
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
      // Its crosses are four lines apart, so the lines are closer together.
      patternSize: pattern === 'drafting' ? 11 : 24,
    },
    { width: 132, height: 99 },
  ),
}))

const defaultFade: PatternFade = {
  enabled: true,
  x: 0.5,
  y: 0,
  spread: 70,
  invert: false,
}

const fadeTiles = [
  'Top left',
  'Top',
  'Top right',
  'Left',
  'Center',
  'Right',
  'Bottom left',
  'Bottom',
  'Bottom right',
].map((label, index) => {
  const x = (index % 3) / 2
  const y = Math.floor(index / 3) / 2
  const preview = (invert: boolean) =>
    thumb(
      {
        kind: 'none',
        pattern: 'grid',
        patternColor: '#707080',
        patternOpacity: 100,
        patternSize: 10,
        patternFade: { ...defaultFade, x, y, invert },
      },
      { width: 100, height: 75 },
    )
  return { label, x, y, normal: preview(false), inverted: preview(true) }
})

function FadeFields({ fade }: { fade: PatternFade }) {
  const update = useEditor((state) => state.updateBackdrop)
  return (
    <div className="flex items-center gap-3">
      <section aria-label="Fade position" className="w-[48%] shrink-0">
        <TileGrid columns={3}>
          {fadeTiles.map(({ x, y, label, normal, inverted }) => (
            <Tile
              key={label}
              bare
              label={label}
              selected={fade.x === x && fade.y === y}
              onSelect={() => update({ patternFade: { ...fade, x, y } })}
            >
              <DesignPreview
                design={fade.invert ? inverted : normal}
                width={160}
                detail={2}
                label=""
                className="bg-transparent"
              />
            </Tile>
          ))}
        </TileGrid>
      </section>
      <div className="grid min-w-0 flex-1 gap-2">
        <SliderField
          label="Spread"
          value={fade.spread}
          reset={defaultFade.spread}
          min={25}
          max={150}
          unit="%"
          onChange={(spread) =>
            update({ patternFade: { ...fade, spread } }, 'pattern-spread')
          }
        />
        <SwitchField
          label="Invert"
          checked={fade.invert}
          onChange={(invert) => update({ patternFade: { ...fade, invert } })}
        />
      </div>
    </div>
  )
}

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
  const { pattern, patternFade } = backdrop
  return (
    <Card
      folded
      id="pattern"
      title="Pattern"
      icon={Grid3x3}
      summary={
        pattern !== 'none' && patternFade?.enabled
          ? `${patterns[pattern]} · Faded`
          : patterns[pattern]
      }
    >
      <Segmented
        label="Pattern coverage"
        value={patternFade?.enabled ? 'faded' : 'full'}
        options={[
          { value: 'full', label: 'Full' },
          { value: 'faded', label: 'Faded' },
        ]}
        onChange={(coverage) =>
          update({
            patternFade: {
              ...(patternFade ?? defaultFade),
              enabled: coverage === 'faded',
            },
            ...(coverage === 'faded' &&
              pattern === 'none' && { pattern: 'grid' }),
          })
        }
      />
      {patternFade?.enabled && pattern !== 'none' && (
        <FadeFields fade={patternFade} />
      )}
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
