'use client'

import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  CaseSensitive,
  FlipHorizontal2,
  ImagePlus,
  Italic,
  Move3d,
  RotateCw,
} from 'lucide-react'
import {
  ColorField,
  PadField,
  Row,
  Section,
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
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  fontGroups,
  fontList,
  nearestWeight,
  weightNames,
} from '@/lib/editor/fonts'
import { frameKinds, frameNames, withFrame } from '@/lib/editor/frames'
import type {
  DrawLayer,
  FontId,
  FrameKind,
  ImageLayer,
  LayerPatch,
  MarkLayer,
  RedactLayer,
  ShapeLayer,
  StepLayer,
  TextLayer,
} from '@/lib/editor/types'
import { fontFamily } from '@/lib/fonts'
import { markIds, marks } from '@/lib/render/marks'
import { cn } from '@/lib/utils'
import { useEditor } from '../context'
import { MarkPicture } from '../dock'
import { pickFile } from '../pick-file'
import { useCommands } from '../use-commands'
import { EffectFields } from './effect-fields'

const fontIds = Object.keys(fontList) as FontId[]

/** Patches one layer. The key groups a drag into a single undo step. */
function usePatch(id: string) {
  const { patch } = useCommands()
  return (change: LayerPatch, key?: string) =>
    patch([id], change, key && `${key}-${id}`)
}

export function TextSections({ layer }: { layer: TextLayer }) {
  const patch = usePatch(layer.id)
  const commands = useCommands()
  return (
    <>
      <Section title="Text">
        <textarea
          aria-label="Text"
          value={layer.text}
          rows={Math.min(5, layer.text.split('\n').length + 1)}
          onChange={(event) => patch({ text: event.target.value }, 'type')}
          onKeyDown={(event) => event.stopPropagation()}
          className="w-full resize-none rounded-[14px] bg-tile px-3.5 py-2.5 text-[13px] leading-relaxed outline-offset-0"
        />
        <Select
          value={layer.font}
          onValueChange={(font: FontId) =>
            commands.setFont(layer.id, {
              font,
              weight: nearestWeight(font, layer.weight),
              tracking: fontList[font].tracking,
            })
          }
        >
          <SelectTrigger
            aria-label="Font"
            style={{ fontFamily: fontFamily(layer.font) }}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {fontGroups.map((group) => (
              <SelectGroup key={group}>
                <SelectLabel>{group}</SelectLabel>
                {fontIds
                  .filter((id) => fontList[id].group === group)
                  .map((id) => (
                    <SelectItem
                      key={id}
                      value={id}
                      style={{ fontFamily: fontFamily(id) }}
                    >
                      {fontList[id].label}
                    </SelectItem>
                  ))}
              </SelectGroup>
            ))}
          </SelectContent>
        </Select>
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
      </Section>
      <Section title="Color">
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
      </Section>
    </>
  )
}

/** A small drawing of each frame, in the interface's own colors. */
function FramePicture({ kind }: { kind: FrameKind }) {
  const screen = 'rounded-[4px] bg-panel shadow-panel dark:bg-foreground/20'
  if (kind === 'phone')
    return (
      <span className="h-10 w-5 rounded-[6px] border-[2.5px] border-foreground/70 bg-panel dark:bg-foreground/10" />
    )
  if (kind === 'stack')
    return (
      <span className="relative h-7 w-11">
        <span
          className={cn(screen, '-top-1.5 absolute inset-x-2 h-4 opacity-50')}
        />
        <span
          className={cn(screen, '-top-0.5 absolute inset-x-1 h-4 opacity-75')}
        />
        <span className={cn(screen, 'absolute inset-0 top-1')} />
      </span>
    )
  if (kind === 'fan')
    return (
      <span className="relative h-7 w-10">
        <span
          className={cn(screen, '-rotate-12 absolute inset-0 opacity-50')}
        />
        <span className={cn(screen, '-rotate-6 absolute inset-0 opacity-75')} />
        <span className={cn(screen, 'absolute inset-0')} />
      </span>
    )
  if (kind === 'card' || kind === 'glass')
    return (
      <span
        className={cn(
          'rounded-[7px] p-[3px]',
          kind === 'card'
            ? 'bg-panel shadow-panel dark:bg-foreground/35'
            : 'bg-foreground/12',
        )}
      >
        <span className="block h-6 w-9 rounded-[4px] bg-foreground/25" />
      </span>
    )
  const bar = kind !== 'none'
  return (
    <span className={cn(screen, 'flex h-7.5 w-11 flex-col overflow-hidden')}>
      {bar && (
        <span
          className={cn(
            'flex h-2 items-center gap-[2px] bg-foreground/12 px-1',
            kind === 'windows' && 'justify-end',
          )}
        >
          {[0, 1, 2].map((dot) => (
            <span
              key={dot}
              className="size-[3px] rounded-full bg-foreground/45"
            />
          ))}
          {kind === 'safari' && (
            <span className="mx-auto h-[3px] w-4 rounded-full bg-foreground/25" />
          )}
        </span>
      )}
    </span>
  )
}

export function ImageSections({ layer }: { layer: ImageLayer }) {
  const patch = usePatch(layer.id)
  const commands = useCommands()
  const updateLayers = useEditor((state) => state.updateLayers)
  const themed = !['none', 'phone'].includes(layer.frame)
  const adjusted =
    layer.brightness !== 100 ||
    layer.contrast !== 100 ||
    layer.saturation !== 100 ||
    layer.blur !== 0
  return (
    <>
      <Section title="Frame">
        <TileGrid columns={3}>
          {frameKinds.map((kind) => (
            <Tile
              key={kind}
              label={frameNames[kind]}
              selected={layer.frame === kind}
              onSelect={() =>
                updateLayers([layer.id], (item) =>
                  item.type === 'image' ? withFrame(item, kind) : item,
                )
              }
            >
              <FramePicture kind={kind} />
            </Tile>
          ))}
        </TileGrid>
        {themed && (
          <Segmented
            label="Frame color"
            value={layer.frameTheme}
            options={[
              { value: 'light', label: 'Light' },
              { value: 'dark', label: 'Dark' },
            ]}
            onChange={(frameTheme) => patch({ frameTheme })}
          />
        )}
        {layer.frame !== 'phone' && (
          <SliderField
            label="Corners"
            value={layer.radius}
            max={120}
            reset={16}
            unit=" px"
            onChange={(radius) => patch({ radius }, 'radius')}
          />
        )}
        <SliderField
          label="Shadow"
          value={layer.shadow}
          reset={40}
          unit="%"
          onChange={(shadow) => patch({ shadow }, 'shadow')}
        />
        <Row className="grid-cols-[1fr_auto]">
          <SliderField
            label="Border"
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
      </Section>
      <Section
        title="Tilt"
        action={<Move3d className="mr-2 size-4 text-faint" />}
      >
        <PadField
          label="3D tilt"
          x={layer.tiltY}
          y={layer.tiltX}
          range={45}
          onChange={(tiltY, tiltX) => patch({ tiltX, tiltY }, 'tilt')}
        />
      </Section>
      <Section title="Print effect">
        <EffectFields
          effect={layer.effect}
          onChange={(effect, key) => patch({ effect }, key)}
        />
      </Section>
      <Section title="Adjust" folded={!adjusted}>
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
      </Section>
    </>
  )
}

export function ShapeSections({ layer }: { layer: ShapeLayer }) {
  const patch = usePatch(layer.id)
  const open = layer.shape === 'line' || layer.shape === 'arrow'
  return (
    <Section
      title={layer.shape === 'arrow' ? 'Arrow' : open ? 'Line' : 'Shape'}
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
      {(open || layer.stroke) && (
        <SwitchField
          label="Dotted"
          checked={layer.dashed}
          onChange={(dashed) => patch({ dashed })}
        />
      )}
    </Section>
  )
}

export function MarkSections({ layer }: { layer: MarkLayer }) {
  const patch = usePatch(layer.id)
  return (
    <Section title="Icon">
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
    </Section>
  )
}

export function StepSections({ layer }: { layer: StepLayer }) {
  const patch = usePatch(layer.id)
  return (
    <Section title="Step">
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
    </Section>
  )
}

export function DrawSections({ layer }: { layer: DrawLayer }) {
  const patch = usePatch(layer.id)
  return (
    <Section title={layer.highlighter ? 'Highlighter' : 'Pen'}>
      <ColorField
        label="Color"
        value={layer.color}
        onChange={(color) => patch({ color }, 'color')}
      />
      <SliderField
        label="Width"
        value={layer.strokeWidth}
        min={1}
        max={120}
        unit=" px"
        onChange={(strokeWidth) => patch({ strokeWidth }, 'width')}
      />
    </Section>
  )
}

export function RedactSections({ layer }: { layer: RedactLayer }) {
  const patch = usePatch(layer.id)
  return (
    <Section title="Redact">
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
    </Section>
  )
}

export function PlacementSection({
  layer,
}: {
  layer: { id: string; rotation: number; opacity: number }
}) {
  const patch = usePatch(layer.id)
  return (
    <Section title="Layer">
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
    </Section>
  )
}
