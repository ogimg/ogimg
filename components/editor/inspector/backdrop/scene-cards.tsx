'use client'

import { Printer } from 'lucide-react'
import { useMemo } from 'react'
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
import type { Backdrop, Effect, EffectKind, SceneId } from '@/lib/editor/types'
import { artworkVaries, isArtwork } from '@/lib/render/artwork'
import { sceneIds, sceneNames } from '@/lib/render/scenes'
import { playSound } from '@/lib/sound'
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

  /** Artworks open as painted. Everything else opens as a print. */
  function setScene(next: SceneId) {
    const crossed = isArtwork(next) !== isArtwork(scene)
    const kind = isArtwork(next) ? 'none' : 'dither'
    update({ scene: next, effect: crossed ? { ...effect, kind } : effect })
  }

  return (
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
      summary={printName(effect.kind)}
    >
      <Segmented
        label="Print style"
        value={effect.kind}
        options={printKinds.map((kind) => ({
          value: kind,
          label: printName(kind),
        }))}
        onChange={(kind) => setEffect({ kind })}
      />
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
            onClick={() => {
              setEffect({ ink: pair.ink, paper: pair.paper })
              playSound('select')
            }}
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
      <ClearSide backdrop={backdrop} />
    </Card>
  )
}
