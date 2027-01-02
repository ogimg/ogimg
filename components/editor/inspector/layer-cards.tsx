'use client'

import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Blend,
  CaseSensitive,
  EyeOff,
  FlipHorizontal2,
  Frame,
  Hash,
  ImagePlus,
  Italic,
  Palette,
  Pencil,
  Printer,
  Rotate3d,
  RotateCw,
  Shapes,
  Signature,
  SlidersHorizontal,
  Smile,
  SquareRoundCorner,
  Type,
  UnfoldHorizontal,
} from 'lucide-react'
import {
  Card,
  ColorField,
  PadField,
  Row,
  Segmented,
  SliderField,
  SwitchField,
  Tile,
  TileGrid,
} from '@/components/fields'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { fontList, nearestWeight, weightNames } from '@/lib/editor/fonts'
import { frameKinds, frameNames, hasEdge, withFrame } from '@/lib/editor/frames'
import { effectNames } from '@/lib/editor/presets'
import { scribbles } from '@/lib/editor/scribbles'
import type {
  DrawLayer,
  FrameKind,
  ImageLayer,
  LayerPatch,
  MarkLayer,
  RedactLayer,
  ScribbleLayer,
  ShapeLayer,
  StepLayer,
  TextLayer,
} from '@/lib/editor/types'
import { markIds, marks } from '@/lib/render/marks'
import { cn } from '@/lib/utils'
import { useEditor } from '../context'
import { MarkPicture } from '../dock/sticker-menu'
import { pickFile } from '../pick-file'
import { ScribbleGrid } from '../scribble-grid'
import { useCommands } from '../use-commands'
import { EffectFields } from './effect-fields'
import { FontPairsCard } from './font-pairs-card'
import { FontPicker } from './font-picker'

/** Patches one layer. The key groups a drag into a single undo step. */
function usePatch(id: string) {
  const { patch } = useCommands()
  return (change: LayerPatch, key?: string) =>
    patch([id], change, key && `${key}-${id}`)
}

export function TextCards({ layer }: { layer: TextLayer }) {
  const patch = usePatch(layer.id)
  const commands = useCommands()
  return (
    <>
      <Card id="text" title="Text" icon={Type}>
        <textarea
          aria-label="Text"
          value={layer.text}
          rows={Math.min(5, layer.text.split('\n').length + 1)}
          onChange={(event) => patch({ text: event.target.value }, 'type')}
          onKeyDown={(event) => event.stopPropagation()}
          className="w-full resize-none rounded-[14px] bg-tile px-3.5 py-2.5 text-[13px] leading-relaxed outline-offset-0"
        />
        <FontPicker
          value={layer.font}
          sample={layer.text}
          onChange={(font) =>
            commands.setFont(layer.id, {
              font,
              weight: nearestWeight(font, layer.weight),
              tracking: fontList[font].tracking,
            })
          }
        />
        <Row className="grid-cols-[1fr_auto]">
          <Select
            value={String(layer.weight)}
            onValueChange={(weight) =>
              commands.setFont(layer.id, { weight: Number(weight) })
            }
          >
            <SelectTrigger aria-label="Weight">
              <SelectValue>
                {weightNames[layer.weight] ?? layer.weight}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {fontList[layer.font].weights.map((weight) => (
                <SelectItem key={weight} value={String(weight)}>
                  {weightNames[weight]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="tile"
            aria-label="Italic"
            title="Italic"
            aria-pressed={layer.italic}
            className="size-11 rounded-[14px] px-0 aria-pressed:bg-ink aria-pressed:text-white dark:aria-pressed:text-[#0a0a0b]"
            onClick={() =>
              commands.setFont(layer.id, { italic: !layer.italic })
            }
          >
            <Italic />
          </Button>
        </Row>
        <Segmented
          label="Alignment"
          value={layer.align}
          options={[
            { value: 'left', label: <AlignLeft />, title: 'Left' },
            { value: 'center', label: <AlignCenter />, title: 'Center' },
            { value: 'right', label: <AlignRight />, title: 'Right' },
          ]}
          onChange={(align) => patch({ align })}
        />
        <SliderField
          label="Size"
          icon={<CaseSensitive />}
          value={layer.size}
          min={10}
          max={320}
          unit=" px"
          onChange={(size) => patch({ size }, 'size')}
        />
      </Card>
      <FontPairsCard />
      <Card id="text-color" title="Color" icon={Palette}>
        <Row>
          <ColorField
            label="Text"
            value={layer.color}
            onChange={(color) => patch({ color }, 'color')}
          />
          <ColorField
            label="Highlight"
            value={layer.fill}
            clearable
            onChange={(fill) => patch({ fill }, 'fill')}
          />
        </Row>
      </Card>
      <Card
        folded
        id="text-spacing"
        title="Spacing"
        icon={UnfoldHorizontal}
        summary={`${layer.lineHeight.toFixed(2)}, ${Math.round(layer.tracking * 1000) / 10}%`}
      >
        <SliderField
          label="Line height"
          value={layer.lineHeight}
          min={0.7}
          max={2}
          step={0.01}
          reset={1.05}
          onChange={(lineHeight) => patch({ lineHeight }, 'leading')}
        />
        <SliderField
          label="Letter spacing"
          value={layer.tracking * 100}
          min={-12}
          max={40}
          step={0.5}
          reset={fontList[layer.font].tracking * 100}
          unit="%"
          onChange={(value) => patch({ tracking: value / 100 }, 'tracking')}
        />
      </Card>
    </>
  )
}

/** A small drawing of each border, over a color so the glass shows. */
function FramePicture({ kind }: { kind: FrameKind }) {
  const sheet = 'absolute rounded-[5px] bg-white'
  return (
    <span className="relative grid size-full place-items-center bg-linear-135 from-[#c9d2ff] to-[#5b6cff] dark:from-[#3a4478] dark:to-[#7d8cff]">
      <span
        className={cn(
          'relative h-7 w-10',
          kind === 'glass' && 'rounded-[8px] bg-white/45 p-1',
          kind === 'card' && 'rounded-[8px] bg-white p-1',
        )}
      >
        {kind === 'stack' && (
          <>
            <span className={cn(sheet, '-top-1.5 inset-x-2 h-4 opacity-40')} />
            <span className={cn(sheet, '-top-0.5 inset-x-1 h-4 opacity-70')} />
          </>
        )}
        {kind === 'fan' && (
          <>
            <span className={cn(sheet, '-rotate-12 inset-0 opacity-40')} />
            <span className={cn(sheet, '-rotate-6 inset-0 opacity-70')} />
          </>
        )}
        <span
          className={cn(
            'relative block size-full rounded-[5px] bg-white',
            kind === 'card' && 'rounded-[4px] bg-[#dfe3f5]',
            kind === 'stack' && 'mt-1',
          )}
        />
      </span>
    </span>
  )
}

export function ImageCards({ layer }: { layer: ImageLayer }) {
  const patch = usePatch(layer.id)
  const commands = useCommands()
  const updateLayers = useEditor((state) => state.updateLayers)
  const setFrame = (
    change: Parameters<typeof withFrame>[1],
    mergeKey?: string,
  ) =>
    updateLayers(
      [layer.id],
      (item) => (item.type === 'image' ? withFrame(item, change) : item),
      mergeKey,
    )
  const adjusted =
    layer.brightness !== 100 ||
    layer.contrast !== 100 ||
    layer.saturation !== 100 ||
    layer.blur !== 0
  return (
    <>
      <Card
        id="border"
        title="Border"
        icon={Frame}
        summary={frameNames[layer.frame]}
      >
        <TileGrid columns={5}>
          {frameKinds.map((kind) => (
            <Tile
              key={kind}
              label={frameNames[kind]}
              selected={layer.frame === kind}
              onSelect={() => setFrame({ frame: kind })}
            >
              <FramePicture kind={kind} />
            </Tile>
          ))}
        </TileGrid>
        {hasEdge(layer.frame) && (
          <SliderField
            label="Width"
            value={layer.edge}
            min={2}
            max={60}
            reset={14}
            unit=" px"
            onChange={(edge) => setFrame({ edge }, `edge-${layer.id}`)}
          />
        )}
        {layer.frame === 'glass' && (
          <SliderField
            label="Strength"
            value={layer.edgeOpacity}
            min={5}
            reset={34}
            unit="%"
            onChange={(edgeOpacity) => patch({ edgeOpacity }, 'edge-opacity')}
          />
        )}
        {layer.frame !== 'none' && (
          <Segmented
            label="Border tone"
            value={layer.frameTheme}
            options={[
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
            ]}
            onChange={(frameTheme) => patch({ frameTheme })}
          />
        )}
      </Card>
      <Card
        id="corners"
        title="Corners and shadow"
        icon={SquareRoundCorner}
        summary={`${Math.round(layer.radius)} px, ${layer.shadow}%`}
      >
        <SliderField
          label="Corners"
          value={layer.radius}
          max={120}
          reset={16}
          unit=" px"
          onChange={(radius) => patch({ radius }, 'radius')}
        />
        <SliderField
          label="Shadow"
          value={layer.shadow}
          reset={40}
          unit="%"
          onChange={(shadow) => patch({ shadow }, 'shadow')}
        />
        <Row className="grid-cols-[1fr_auto]">
          <SliderField
            label="Outline"
            value={layer.border}
            max={24}
            reset={0}
            unit=" px"
            onChange={(border) => patch({ border }, 'border')}
          />
          <ColorField
            label=""
            value={layer.borderColor}
            onChange={(borderColor) => patch({ borderColor }, 'border-color')}
            className="w-12 justify-center px-0"
          />
        </Row>
      </Card>
      <Card
        folded
        id="tilt"
        title="Tilt"
        icon={Rotate3d}
        summary={
          layer.tiltX || layer.tiltY
            ? `${layer.tiltY}°, ${layer.tiltX}°`
            : 'Flat'
        }
      >
        <PadField
          label="3D tilt"
          x={layer.tiltY}
          y={layer.tiltX}
          range={45}
          onChange={(tiltY, tiltX) => patch({ tiltX, tiltY }, 'tilt')}
        />
      </Card>
      <Card
        folded
        id="effect"
        title="Print effect"
        icon={Printer}
        summary={
          layer.effect.kind === 'none' ? 'Off' : effectNames[layer.effect.kind]
        }
      >
        <EffectFields
          effect={layer.effect}
          onChange={(effect, key) => patch({ effect }, key)}
        />
      </Card>
      <Card
        folded
        id="adjust"
        title="Adjust"
        icon={SlidersHorizontal}
        summary={adjusted ? 'Edited' : 'Original'}
      >
        <SliderField
          label="Brightness"
          value={layer.brightness}
          max={200}
          reset={100}
          unit="%"
          onChange={(brightness) => patch({ brightness }, 'brightness')}
        />
        <SliderField
          label="Contrast"
          value={layer.contrast}
          max={200}
          reset={100}
          unit="%"
          onChange={(contrast) => patch({ contrast }, 'contrast')}
        />
        <SliderField
          label="Saturation"
          value={layer.saturation}
          max={200}
          reset={100}
          unit="%"
          onChange={(saturation) => patch({ saturation }, 'saturation')}
        />
        <SliderField
          label="Blur"
          value={layer.blur}
          max={40}
          reset={0}
          unit=" px"
          onChange={(blur) => patch({ blur }, 'blur')}
        />
        <Row>
          <Button
            variant="tile"
            className="h-11 rounded-[14px] text-[13px]"
            onClick={() => patch({ flip: !layer.flip })}
          >
            <FlipHorizontal2 /> Flip
          </Button>
          <Button
            variant="tile"
            className="h-11 rounded-[14px] text-[13px]"
            onClick={() =>
              pickFile((file) => commands.replaceImage(layer.id, file))
            }
          >
            <ImagePlus /> Replace
          </Button>
        </Row>
      </Card>
    </>
  )
}

export function ShapeCards({ layer }: { layer: ShapeLayer }) {
  const patch = usePatch(layer.id)
  const open = layer.shape === 'line' || layer.shape === 'arrow'
  return (
    <Card
      id="shape"
      title={layer.shape === 'arrow' ? 'Arrow' : open ? 'Line' : 'Shape'}
      icon={Shapes}
    >
      <Row>
        {!open && (
          <ColorField
            label="Fill"
            value={layer.fill}
            clearable
            onChange={(fill) => patch({ fill }, 'fill')}
          />
        )}
        <ColorField
          label={open ? 'Color' : 'Outline'}
          value={layer.stroke}
          clearable={!open}
          onChange={(stroke) =>
            patch(
              { stroke, strokeWidth: layer.strokeWidth || (stroke ? 4 : 0) },
              'stroke',
            )
          }
        />
      </Row>
      {(open || layer.stroke) && (
        <SliderField
          label="Thickness"
          value={layer.strokeWidth}
          min={1}
          max={60}
          unit=" px"
          onChange={(strokeWidth) =>
            patch(
              open ? { strokeWidth, height: strokeWidth } : { strokeWidth },
              'stroke-width',
            )
          }
        />
      )}
      {layer.shape === 'rect' && (
        <SliderField
          label="Corners"
          value={layer.radius}
          max={320}
          unit=" px"
          onChange={(radius) => patch({ radius }, 'radius')}
        />
      )}
      {!open && layer.fill && (
        <SliderField
          label="Shadow"
          value={layer.shadow ?? 0}
          reset={0}
          unit="%"
          onChange={(shadow) => patch({ shadow }, 'shadow')}
        />
      )}
      {(open || layer.stroke) && (
        <SwitchField
          label="Dotted"
          checked={layer.dashed}
          onChange={(dashed) => patch({ dashed })}
        />
      )}
    </Card>
  )
}

export function MarkCards({ layer }: { layer: MarkLayer }) {
  const patch = usePatch(layer.id)
  return (
    <Card id="mark" title="Icon" icon={Smile}>
      <div className="grid grid-cols-6 gap-1">
        {markIds.map((id) => (
          <button
            key={id}
            type="button"
            title={marks[id].label}
            aria-label={marks[id].label}
            aria-pressed={layer.mark === id}
            onClick={() => patch({ mark: id, name: marks[id].label })}
            className="pressable grid aspect-square place-items-center rounded-xl hover:bg-tile aria-pressed:bg-tile-strong"
          >
            <MarkPicture id={id} className="size-5" />
          </button>
        ))}
      </div>
      <ColorField
        label="Color"
        value={layer.color}
        onChange={(color) => patch({ color }, 'color')}
      />
    </Card>
  )
}

export function ScribbleCards({ layer }: { layer: ScribbleLayer }) {
  const patch = usePatch(layer.id)
  const { kind } = scribbles[layer.scribble]
  return (
    <Card
      id="scribble"
      title={kind === 'arrow' ? 'Arrow' : 'Mark'}
      icon={Signature}
    >
      <ScribbleGrid
        kind={kind}
        value={layer.scribble}
        onPick={(scribble) => {
          const { box, label } = scribbles[scribble]
          patch({
            scribble,
            name: label,
            height: (layer.width * box[3]) / box[2],
          })
        }}
      />
      <ColorField
        label="Color"
        value={layer.color}
        onChange={(color) => patch({ color }, 'color')}
      />
      <SliderField
        label="Pen"
        value={layer.strokeWidth}
        min={1}
        max={30}
        unit=" px"
        onChange={(strokeWidth) => patch({ strokeWidth }, 'pen')}
      />
      <SwitchField
        label="Mirror"
        checked={layer.flip}
        onChange={(flip) => patch({ flip })}
      />
    </Card>
  )
}

export function StepCards({ layer }: { layer: StepLayer }) {
  const patch = usePatch(layer.id)
  return (
    <Card id="step" title="Step" icon={Hash}>
      <SliderField
        label="Number"
        value={layer.value}
        min={1}
        max={30}
        onChange={(value) => patch({ value, name: `Step ${value}` }, 'value')}
      />
      <ColorField
        label="Color"
        value={layer.color}
        onChange={(color) => patch({ color }, 'color')}
      />
    </Card>
  )
}

export function DrawCards({ layer }: { layer: DrawLayer }) {
  const patch = usePatch(layer.id)
  return (
    <Card
      id="draw"
      title={layer.highlighter ? 'Highlighter' : 'Pen'}
      icon={Pencil}
    >
      <Row className={layer.highlighter ? 'grid-cols-1' : undefined}>
        <ColorField
          label="Color"
          value={layer.color}
          onChange={(color) => patch({ color }, 'color')}
        />
        {!layer.highlighter && (
          <ColorField
            label="Below"
            value={layer.area ?? ''}
            clearable
            onChange={(area) => patch({ area }, 'area')}
          />
        )}
      </Row>
      <SliderField
        label="Width"
        value={layer.strokeWidth}
        min={1}
        max={120}
        unit=" px"
        onChange={(strokeWidth) => patch({ strokeWidth }, 'width')}
      />
    </Card>
  )
}

export function RedactCards({ layer }: { layer: RedactLayer }) {
  const patch = usePatch(layer.id)
  return (
    <Card id="redact" title="Redact" icon={EyeOff}>
      <Segmented
        label="Style"
        value={layer.mode}
        options={[
          { value: 'pixelate', label: 'Pixelate' },
          { value: 'blur', label: 'Blur' },
        ]}
        onChange={(mode) => patch({ mode })}
      />
      <SliderField
        label="Strength"
        value={layer.amount}
        min={4}
        max={60}
        reset={14}
        unit=" px"
        onChange={(amount) => patch({ amount }, 'amount')}
      />
      <SliderField
        label="Corners"
        value={layer.radius}
        max={120}
        reset={8}
        unit=" px"
        onChange={(radius) => patch({ radius }, 'radius')}
      />
    </Card>
  )
}

export function PlacementCard({
  layer,
}: {
  layer: { id: string; rotation: number; opacity: number }
}) {
  const patch = usePatch(layer.id)
  return (
    <Card
      folded
      id="placement"
      title="Opacity and angle"
      icon={Blend}
      summary={`${layer.opacity}%, ${Math.round(layer.rotation)}°`}
    >
      <SliderField
        label="Opacity"
        value={layer.opacity}
        reset={100}
        unit="%"
        onChange={(opacity) => patch({ opacity }, 'opacity')}
      />
      <SliderField
        label="Rotation"
        icon={<RotateCw />}
        value={layer.rotation}
        min={-180}
        max={180}
        reset={0}
        unit="°"
        onChange={(rotation) => patch({ rotation }, 'rotation')}
      />
    </Card>
  )
}
