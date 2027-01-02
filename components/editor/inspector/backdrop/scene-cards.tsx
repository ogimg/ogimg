'use client'

import { Printer } from 'lucide-react'
import { useMemo, useState } from 'react'
import { DesignPreview } from '@/components/design-preview'
import {
  Card,
  ColorField,
  Row,
  Segmented,
  SliderField,
  Tile,
  TileGrid,
} from '@/components/fields'
import { defaultBackdrop } from '@/lib/editor/create'
import { effectNames, inkPairs } from '@/lib/editor/presets'
import {
  isLayout,
  type LayoutId,
  type LayoutSettings,
  layoutDefaults,
  layoutIds,
  layoutNames,
} from '@/lib/editor/print-layouts'
import type { Backdrop, Effect, EffectKind, SceneId } from '@/lib/editor/types'
import { artworkVaries, isArtwork } from '@/lib/render/artwork'
import { sceneIds, sceneNames } from '@/lib/render/scenes'
import { useEditor } from '../../context'
import { ClearSide } from './clear-side'
import { thumb } from './thumb'

const printKinds: EffectKind[] = [
  'none',
  'dither',
  'diffuse',
  'halftone',
  'ascii',
]

const printName = (kind: EffectKind) =>
  kind === 'none' ? 'Smooth' : effectNames[kind]

export function ScenePicker({ backdrop }: { backdrop: Backdrop }) {
  const update = useEditor((state) => state.updateBackdrop)
  const { effect, scene } = backdrop
  const [collection, setCollection] = useState<'scenes' | 'layouts'>(
    isLayout(scene) ? 'layouts' : 'scenes',
  )
  const { ink, paper } = effect
  const scenes = useMemo(
    () =>
      sceneIds.map((id) => ({
        id,
        design: thumb({
          kind: 'scene',
          scene: id,
          density: 50,
          effect: {
            ...defaultBackdrop.effect,
            kind: isArtwork(id) ? 'none' : 'dither',
            ink,
            paper,
          },
        }),
      })),
    [ink, paper],
  )

  // Slightly heavier ink keeps fine rules legible on the small tiles.
  const layouts = useMemo(
    () =>
      layoutIds.map((id) => ({
        id,
        design: thumb(
          {
            kind: 'scene',
            scene: id,
            layout: {
              weight: 1.8,
              spacing: id === 'drafting' ? 18 : 10,
              opacity: 80,
            },
            effect: { ...defaultBackdrop.effect, kind: 'none', ink, paper },
          },
          { width: 400, height: 210 },
        ),
      })),
    [ink, paper],
  )

  function setScene(next: SceneId) {
    if (isLayout(next)) {
      update({ scene: next, effect: { ...effect, kind: 'none' } })
      return
    }
    const crossed = isLayout(scene) || isArtwork(next) !== isArtwork(scene)
    const kind = isArtwork(next) ? 'none' : 'dither'
    update({ scene: next, effect: crossed ? { ...effect, kind } : effect })
  }

  return (
    <>
      <Segmented
        label="Print collection"
        value={collection}
        options={[
          { value: 'scenes', label: 'Scenes' },
          { value: 'layouts', label: 'Layouts' },
        ]}
        onChange={setCollection}
      />
      {collection === 'layouts' ? (
        <section aria-label="Print layouts">
          <TileGrid columns={2}>
            {layouts.map(({ id, design }) => (
              <Tile
                wide
                key={id}
                label={layoutNames[id]}
                selected={scene === id}
                onSelect={() => setScene(id)}
              >
                <DesignPreview
                  design={design}
                  width={400}
                  detail={2}
                  label=""
                />
              </Tile>
            ))}
          </TileGrid>
        </section>
      ) : (
        <TileGrid columns={4} limit={8}>
          {scenes.map(({ id, design }) => (
            <Tile
              key={id}
              label={sceneNames[id]}
              selected={scene === id}
              onSelect={() => setScene(id)}
            >
              <DesignPreview design={design} width={160} label="" />
            </Tile>
          ))}
        </TileGrid>
      )}
    </>
  )
}

function LayoutFields({
  id,
  layout,
}: {
  id: LayoutId
  layout?: Partial<LayoutSettings>
}) {
  const update = useEditor((state) => state.updateBackdrop)
  const defaults = layoutDefaults(id)
  const settings = { ...defaults, ...layout }
  const fields = [
    {
      key: 'weight',
      label: 'Line weight',
      min: 0.5,
      max: 4,
      step: 0.1,
      unit: ' px',
    },
    { key: 'opacity', label: 'Ink opacity', min: 5, max: 100, unit: '%' },
    { key: 'margin', label: 'Margin', min: 4, max: 20, unit: '%' },
    { key: 'spacing', label: 'Spacing', min: 6, max: 36, unit: ' px' },
  ] as const
  // Drafting paper runs to the edge, so it has no margin to set.
  const shown = fields.filter(
    ({ key }) => key !== 'margin' || id !== 'drafting',
  )
  return (
    <>
      <Segmented
        label="Line style"
        value={settings.style}
        options={[
          { value: 'solid', label: 'Solid' },
          { value: 'dashed', label: 'Dashed' },
          { value: 'dotted', label: 'Dotted' },
        ]}
        onChange={(style) => update({ layout: { ...layout, style } })}
      />
      {shown.map(({ key, ...props }) => (
        <SliderField
          key={key}
          {...props}
          value={settings[key]}
          reset={defaults[key]}
          onChange={(value) =>
            update({ layout: { ...layout, [key]: value } }, `layout-${key}`)
          }
        />
      ))}
    </>
  )
}

export function PrintCard({ backdrop }: { backdrop: Backdrop }) {
  const update = useEditor((state) => state.updateBackdrop)
  const { effect, scene } = backdrop
  const setEffect = (patch: Partial<Effect>, key?: string) =>
    update({ effect: { ...effect, ...patch } }, key)
  const varies = !isArtwork(scene) || artworkVaries(scene)
  return (
    <Card
      id="print"
      title="Print"
      icon={Printer}
      summary={isLayout(scene) ? layoutNames[scene] : printName(effect.kind)}
    >
      {isLayout(scene) ? (
        <LayoutFields id={scene} layout={backdrop.layout} />
      ) : (
        <Segmented
          label="Print style"
          value={effect.kind}
          options={printKinds.map((kind) => ({
            value: kind,
            label: printName(kind),
          }))}
          onChange={(kind) => setEffect({ kind })}
        />
      )}
      <div className="grid grid-cols-8 gap-1.5">
        {inkPairs.map((pair) => (
          <button
            key={pair.name}
            type="button"
            title={pair.name}
            aria-label={`${pair.name} ink`}
            aria-pressed={
              effect.ink === pair.ink && effect.paper === pair.paper
            }
            onClick={() => setEffect({ ink: pair.ink, paper: pair.paper })}
            className="pressable aspect-square overflow-hidden rounded-full shadow-panel outline-offset-2 aria-pressed:outline-2 aria-pressed:outline-ink"
            style={{
              background: `linear-gradient(135deg, ${pair.ink} 50%, ${pair.paper} 50%)`,
            }}
          />
        ))}
      </div>
      <Row>
        <ColorField
          label="Ink"
          value={effect.ink}
          onChange={(ink) => setEffect({ ink }, 'ink')}
        />
        <ColorField
          label="Paper"
          value={effect.paper}
          clearable
          onChange={(paper) => setEffect({ paper }, 'paper')}
        />
      </Row>
      {!isLayout(scene) && (
        <>
          <SliderField
            label="Density"
            value={backdrop.density}
            reset={50}
            unit="%"
            onChange={(density) => update({ density }, 'density')}
          />
          {effect.kind !== 'none' && (
            <SliderField
              label="Dot size"
              value={effect.cell}
              min={2}
              max={16}
              reset={4}
              unit=" px"
              onChange={(cell) => setEffect({ cell }, 'cell')}
            />
          )}
          <SliderField
            label="Scale"
            value={backdrop.zoom}
            min={40}
            max={300}
            reset={100}
            unit="%"
            onChange={(zoom) => update({ zoom }, 'zoom')}
          />
          {varies && (
            <SliderField
              label="Variation"
              value={backdrop.seed}
              min={0}
              max={20}
              step={0.1}
              onChange={(seed) => update({ seed }, 'seed')}
            />
          )}
        </>
      )}
      <ClearSide backdrop={backdrop} />
    </Card>
  )
}
