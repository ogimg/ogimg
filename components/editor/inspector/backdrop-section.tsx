'use client'

import { AppWindow, ImagePlus, Shuffle, Sparkles } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { DesignPreview } from '@/components/design-preview'
import {
  ColorField,
  Row,
  Section,
  Segmented,
  SliderField,
  Swatch,
  Tile,
  TileGrid,
} from '@/components/fields'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/tooltip'
import { subscribeAssets } from '@/lib/editor/assets'
import { createDesign, defaultBackdrop, noEffect } from '@/lib/editor/create'
import {
  effectNames,
  gradientPresets,
  inkPairs,
  randomGradient,
  randomScene,
  solidPresets,
} from '@/lib/editor/presets'
import type { Backdrop, Effect, EffectKind, SceneId } from '@/lib/editor/types'
import { artworkVaries, isArtwork } from '@/lib/render/artwork'
import { backdropsFrom, imagePalette } from '@/lib/render/palette'
import { sceneIds, sceneNames } from '@/lib/render/scenes'
import { playSound } from '@/lib/sound'
import { useEditor } from '../context'
import { pickFile } from '../pick-file'
import { useCommands } from '../use-commands'
import { EffectFields } from './effect-fields'

const kinds: { value: Backdrop['kind']; label: string }[] = [
  { value: 'scene', label: 'Print' },
  { value: 'gradient', label: 'Gradient' },
  { value: 'solid', label: 'Solid' },
  { value: 'image', label: 'Photo' },
  { value: 'none', label: 'None' },
]

const printKinds: EffectKind[] = [
  'none',
  'dither',
  'diffuse',
  'halftone',
  'ascii',
]

const thumb = (backdrop: Partial<Backdrop>) =>
  createDesign({
    id: 'thumb',
    name: 'Backdrop',
    width: 480,
    height: 360,
    backdrop: { ...defaultBackdrop, ...backdrop },
  })

function KindPicture({ kind }: { kind: Backdrop['kind'] }) {
  const looks: Record<Backdrop['kind'], string> = {
    scene:
      'bg-[radial-gradient(var(--foreground)_1.4px,transparent_1.5px)] bg-[length:5px_5px]',
    gradient: 'bg-linear-135 from-[#8ea2ff] to-[#ffb199]',
    solid: 'bg-foreground',
    image: 'bg-linear-to-b from-[#a9c8ff] from-50% to-[#5f7f5a] to-50%',
    none: 'bg-[conic-gradient(var(--tile-strong)_25%,var(--panel)_0_50%,var(--tile-strong)_0_75%,var(--panel)_0)] bg-[length:10px_10px]',
  }
  return <span className={`size-7 rounded-full shadow-panel ${looks[kind]}`} />
}

/** Backdrops made from the colors of the first picture on the canvas. */
function AutoBackdrops() {
  const update = useEditor((state) => state.updateBackdrop)
  const asset = useEditor((state) => {
    const image = state.design.layers.find((layer) => layer.type === 'image')
    return image?.type === 'image' ? image.asset : ''
  })
  const [seed, setSeed] = useState(0)
  const [loaded, setLoaded] = useState(0)
  useEffect(() => subscribeAssets(() => setLoaded((count) => count + 1)), [])
  // biome-ignore lint/correctness/useExhaustiveDependencies: `loaded` reruns this once the picture has decoded.
  const options = useMemo(() => {
    const palette = asset ? imagePalette(asset) : []
    return backdropsFrom(palette, seed).map((patch) => ({
      patch,
      design: thumb(patch),
    }))
  }, [asset, seed, loaded])

  if (!options.length) return null
  return (
    <div className="grid gap-2 rounded-[18px] bg-tile/60 p-2">
      <div className="flex items-center justify-between pl-1.5 text-[13px]">
        <span className="flex items-center gap-1.5">
          <Sparkles className="size-3.5 text-ink" /> From your image
        </span>
        <Tooltip label="Try other mixes">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Try other mixes"
            onClick={() => {
              setSeed(seed + 1)
              playSound('toggle')
            }}
          >
            <Shuffle />
          </Button>
        </Tooltip>
      </div>
      <TileGrid columns={5}>
        {options.map(({ patch, design }, index) => (
          <Tile
            // biome-ignore lint/suspicious/noArrayIndexKey: the five slots never reorder.
            key={index}
            bare
            label={`Matched backdrop ${index + 1}`}
            onSelect={() => update(patch)}
          >
            <DesignPreview design={design} width={120} label="" />
          </Tile>
        ))}
      </TileGrid>
    </div>
  )
}

function SceneFields({ backdrop }: { backdrop: Backdrop }) {
  const update = useEditor((state) => state.updateBackdrop)
  const { effect } = backdrop
  const setEffect = (patch: Partial<Effect>, key?: string) =>
    update({ effect: { ...effect, ...patch } }, key)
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
            ink: effect.ink,
            paper: effect.paper,
          },
        }),
      })),
    [effect.ink, effect.paper],
  )

  /** Artworks open as painted. Everything else opens as a print. */
  function setScene(scene: SceneId) {
    const crossed = isArtwork(scene) !== isArtwork(backdrop.scene)
    const kind = isArtwork(scene) ? 'none' : 'dither'
    update({ scene, effect: crossed ? { ...effect, kind } : effect })
  }

  const varies = !isArtwork(backdrop.scene) || artworkVaries(backdrop.scene)
  return (
    <>
      <TileGrid columns={4}>
        {scenes.map(({ id, design }) => (
          <Tile
            key={id}
            label={sceneNames[id]}
            selected={backdrop.scene === id}
            onSelect={() => setScene(id)}
          >
            <DesignPreview design={design} width={160} label="" />
          </Tile>
        ))}
      </TileGrid>
      <Segmented
        label="Print style"
        value={effect.kind}
        options={printKinds.map((kind) => ({
          value: kind,
          label: kind === 'none' ? 'Smooth' : effectNames[kind],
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
    </>
  )
}

function ClearSide({ backdrop }: { backdrop: Backdrop }) {
  const update = useEditor((state) => state.updateBackdrop)
  return (
    <div className="grid gap-1.5">
      <span className="px-1 text-muted-foreground text-xs">
        Keep clear for text
      </span>
      <Segmented
        label="Keep clear for text"
        value={backdrop.clear}
        options={[
          { value: 'none', label: 'Off' },
          { value: 'left', label: 'Left' },
          { value: 'right', label: 'Right' },
          { value: 'top', label: 'Top' },
          { value: 'bottom', label: 'Base', title: 'Bottom' },
        ]}
        onChange={(clear) => update({ clear })}
      />
    </div>
  )
}

function GradientFields({ backdrop }: { backdrop: Backdrop }) {
  const update = useEditor((state) => state.updateBackdrop)
  const { gradient } = backdrop
  const presets = useMemo(
    () =>
      gradientPresets.map((preset) => ({
        preset,
        design: thumb({ kind: 'gradient', gradient: preset }),
      })),
    [],
  )
  const setStop = (index: number, color: string) =>
    update(
      {
        gradient: {
          ...gradient,
          stops: gradient.stops.map((stop, i) => (i === index ? color : stop)),
        },
      },
      `stop-${index}`,
    )
  return (
    <>
      <TileGrid columns={4}>
        {presets.map(({ preset, design }, index) => (
          <Tile
            // biome-ignore lint/suspicious/noArrayIndexKey: presets are a fixed list.
            key={index}
            bare
            label={`Gradient ${index + 1}`}
            selected={gradient.stops.join() === preset.stops.join()}
            onSelect={() => update({ gradient: preset })}
          >
            <DesignPreview design={design} width={160} label="" />
          </Tile>
        ))}
      </TileGrid>
      <Segmented
        label="Gradient type"
        value={gradient.type}
        options={[
          { value: 'mesh', label: 'Mesh' },
          { value: 'linear', label: 'Linear' },
          { value: 'radial', label: 'Radial' },
        ]}
        onChange={(type) => update({ gradient: { ...gradient, type } })}
      />
      <Row>
        {gradient.stops.map((stop, index) => (
          <ColorField
            // biome-ignore lint/suspicious/noArrayIndexKey: a stop is its position.
            key={index}
            label={`Color ${index + 1}`}
            value={stop}
            onChange={(color) => setStop(index, color)}
          />
        ))}
      </Row>
      <SliderField
        label="Angle"
        value={gradient.angle}
        max={360}
        reset={135}
        unit="°"
        onChange={(angle) =>
          update({ gradient: { ...gradient, angle } }, 'angle')
        }
      />
    </>
  )
}

export function BackdropSection() {
  const backdrop = useEditor((state) => state.design.backdrop)
  const update = useEditor((state) => state.updateBackdrop)
  const subject = useEditor((state) => state.design.subject)
  const commands = useCommands()

  function shuffle() {
    playSound('toggle')
    if (backdrop.kind === 'gradient') {
      update({ gradient: randomGradient() })
      return
    }
    const { scene, seed, ink, paper } = randomScene()
    update({
      kind: 'scene',
      scene,
      seed,
      effect: {
        ...backdrop.effect,
        kind: backdrop.effect.kind === 'none' ? 'dither' : backdrop.effect.kind,
        ink,
        paper,
      },
    })
  }

  function setKind(kind: Backdrop['kind']) {
    if (kind === 'image' && !backdrop.asset && subject) {
      // The picture the design is about makes the best first backdrop.
      update({ kind, asset: subject.asset, effect: noEffect, blur: 40 })
      return
    }
    if (kind === 'image' && !backdrop.asset) {
      pickFile((file) => commands.setBackdropImage(file))
      return
    }
    // Scenes start as a print, unless they were painted. Photos start plain.
    const fresh: Effect = {
      ...defaultBackdrop.effect,
      kind: isArtwork(backdrop.scene) ? 'none' : 'dither',
    }
    const effect =
      kind === 'scene' && backdrop.effect.kind === 'none'
        ? fresh
        : kind === 'image' && backdrop.kind === 'scene'
          ? noEffect
          : backdrop.effect
    update({ kind, effect })
  }

  return (
    <>
      <Section
        title="Backdrop"
        action={
          <Tooltip label="Shuffle">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Shuffle backdrop"
              onClick={shuffle}
            >
              <Shuffle />
            </Button>
          </Tooltip>
        }
      >
        <TileGrid columns={5}>
          {kinds.map(({ value, label }) => (
            <Tile
              key={value}
              label={label}
              selected={backdrop.kind === value}
              onSelect={() => setKind(value)}
              className="[&>span:first-child]:aspect-square"
            >
              <KindPicture kind={value} />
            </Tile>
          ))}
        </TileGrid>
        <AutoBackdrops />
        {backdrop.kind === 'scene' && <SceneFields backdrop={backdrop} />}
        {backdrop.kind === 'gradient' && <GradientFields backdrop={backdrop} />}
        {backdrop.kind === 'solid' && (
          <>
            <div className="grid grid-cols-6 gap-2">
              {solidPresets.map((color) => (
                <button
                  key={color}
                  type="button"
                  aria-label={color}
                  aria-pressed={backdrop.color === color}
                  onClick={() => {
                    update({ color })
                    playSound('select')
                  }}
                  className="pressable rounded-[13px] outline-offset-2 aria-pressed:outline-2 aria-pressed:outline-ink"
                >
                  <Swatch
                    color={color}
                    className="aspect-square size-auto rounded-[13px]"
                  />
                </button>
              ))}
            </div>
            <ColorField
              label="Color"
              value={backdrop.color}
              onChange={(color) => update({ color }, 'color')}
            />
          </>
        )}
        {backdrop.kind === 'image' && (
          <>
            <Row className={subject ? undefined : 'grid-cols-1'}>
              <Button
                variant="tile"
                className="h-11 rounded-[14px] text-[13px]"
                onClick={() =>
                  pickFile((file) => commands.setBackdropImage(file))
                }
              >
                <ImagePlus /> Upload
              </Button>
              {subject && (
                <Button
                  variant="tile"
                  className="h-11 rounded-[14px] text-[13px]"
                  disabled={backdrop.asset === subject.asset}
                  onClick={() => update({ asset: subject.asset })}
                >
                  <AppWindow /> {subject.site ? 'Use website' : 'Use picture'}
                </Button>
              )}
            </Row>
            <SliderField
              label="Blur"
              value={backdrop.blur}
              max={60}
              reset={0}
              unit=" px"
              onChange={(blur) => update({ blur }, 'blur')}
            />
            <EffectFields
              effect={backdrop.effect}
              onChange={(effect, key) => update({ effect }, key)}
            />
            <ClearSide backdrop={backdrop} />
            {backdrop.clear !== 'none' && (
              <ColorField
                label="Fade color"
                value={backdrop.color}
                onChange={(color) => update({ color }, 'color')}
              />
            )}
          </>
        )}
      </Section>

      <Section title="Pattern" folded={backdrop.pattern === 'none'}>
        <Segmented
          label="Pattern"
          value={backdrop.pattern}
          options={[
            { value: 'none', label: 'Off' },
            { value: 'dots', label: 'Dots' },
            { value: 'grid', label: 'Grid' },
            { value: 'lines', label: 'Lines' },
            { value: 'cross', label: 'Plus' },
            { value: 'rails', label: 'Rails' },
          ]}
          onChange={(pattern) => update({ pattern })}
        />
        {backdrop.pattern !== 'none' && (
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
            {backdrop.pattern !== 'rails' && (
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
      </Section>

      <Section
        title="Light and texture"
        folded={
          backdrop.light === 'none' && !backdrop.grain && !backdrop.vignette
        }
      >
        <Segmented
          label="Light"
          value={backdrop.light}
          options={[
            { value: 'none', label: 'Off' },
            { value: 'window', label: 'Window' },
            { value: 'blinds', label: 'Blinds' },
            { value: 'leaves', label: 'Leaves' },
            { value: 'glow', label: 'Glow' },
          ]}
          onChange={(light) => update({ light })}
        />
        {backdrop.light !== 'none' && (
          <SliderField
            label="Light"
            value={backdrop.lightOpacity}
            reset={40}
            unit="%"
            onChange={(lightOpacity) => update({ lightOpacity }, 'light')}
          />
        )}
        <SliderField
          label="Grain"
          value={backdrop.grain}
          reset={0}
          unit="%"
          onChange={(grain) => update({ grain }, 'grain')}
        />
        <SliderField
          label="Vignette"
          value={backdrop.vignette}
          reset={0}
          unit="%"
          onChange={(vignette) => update({ vignette }, 'vignette')}
        />
      </Section>
    </>
  )
}
