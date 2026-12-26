'use client'

import {
  ArrowLeftRight,
  Blend,
  Dices,
  Lock,
  Palette,
  Plus,
  RotateCcw,
  Shuffle,
  WandSparkles,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { DesignPreview } from '@/components/design-preview'
import {
  Card,
  ColorField,
  ColorPicker,
  Row,
  SliderField,
  Tile,
  TileGrid,
} from '@/components/fields'
import { Button } from '@/components/ui/button'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tooltip } from '@/components/ui/tooltip'
import { readableInk } from '@/lib/editor/color'
import {
  addColor,
  finishSettings,
  gradientSettings,
  gradientStyles,
  gradientTypes,
  groundOf,
  type Harmony,
  harmonies,
  isFinished,
  type Mood,
  maxColors,
  moods,
  reverseColors,
  setColor,
  settingOf,
  shuffleColors,
  shuffleLayout,
  tuned,
  turnTo,
} from '@/lib/editor/gradient'
import { gradientPresets } from '@/lib/editor/presets'
import type { Gradient, GradientSetting } from '@/lib/editor/types'
import { playSound } from '@/lib/sound'
import { useEditor } from '../../context'
import { ColorActions } from '../../stage/gradient-points'
import { thumb } from './thumb'

function useGradient() {
  const gradient = useEditor((state) => state.design.backdrop.gradient)
  const update = useEditor((state) => state.updateBackdrop)
  return [
    gradient,
    (next: Gradient, mergeKey?: string) => update({ gradient: next }, mergeKey),
  ] as const
}

const presetDesigns = gradientPresets.map(({ name, ...gradient }) => ({
  name,
  gradient,
  design: thumb({ kind: 'gradient', gradient }),
}))

export function GradientPresets() {
  const [gradient, change] = useGradient()
  return (
    <TileGrid columns={4} limit={8}>
      {presetDesigns.map((preset) => (
        <Tile
          key={preset.name}
          bare
          label={preset.name}
          selected={
            gradient.type === preset.gradient.type &&
            gradient.stops.join() === preset.gradient.stops.join()
          }
          onSelect={() => change(preset.gradient)}
        >
          <DesignPreview design={preset.design} width={160} label="" />
        </Tile>
      ))}
    </TileGrid>
  )
}

const capital = (word: string) => word[0].toUpperCase() + word.slice(1)

/** How the next shuffle picks its colors. */
function PaletteSelect({
  label,
  any,
  value,
  options,
  onChange,
}: {
  label: string
  any: string
  value: string
  options: string[]
  onChange: (value: string) => void
}) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger aria-label={label}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="any">{any}</SelectItem>
        {options.map((option) => (
          <SelectItem key={option} value={option}>
            {capital(option)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

function Stop({ index }: { index: number }) {
  const [gradient, change] = useGradient()
  const [open, setOpen] = useState(false)
  const color = gradient.stops[index]
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        aria-label={`Color ${index + 1}, ${color}`}
        className="pressable grid aspect-square place-items-center rounded-[10px] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.1)] outline-2 outline-transparent outline-offset-2 transition-[outline-color] duration-150 data-[state=open]:outline-ink dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.16)]"
        style={{ backgroundColor: color, color: readableInk(color) }}
      >
        {gradient.locks?.[index] && <Lock className="size-3.5" />}
      </PopoverTrigger>
      <PopoverContent side="left" align="start">
        <ColorPicker
          value={color}
          onChange={(next) =>
            change(setColor(gradient, index, next), `stop-${index}`)
          }
        />
        <ColorActions
          gradient={gradient}
          index={index}
          onChange={change}
          onRemoved={() => setOpen(false)}
        />
      </PopoverContent>
    </Popover>
  )
}

export function ColorsCard() {
  const [gradient, change] = useGradient()
  const [harmony, setHarmony] = useState('any')
  const [mood, setMood] = useState('any')
  const { stops, type } = gradient
  return (
    <Card
      id="gradient-colors"
      title="Colors"
      icon={Palette}
      summary={
        <span className="flex">
          {stops.map((stop, index) => (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: a color is its position in the list.
              key={index}
              className="-ml-1.5 size-4.5 rounded-full border-2 border-panel"
              style={{ backgroundColor: stop }}
            />
          ))}
        </span>
      }
      action={
        <>
          <Tooltip label="Reverse the order">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Reverse the colors"
              onClick={() => {
                change(reverseColors(gradient))
                playSound('toggle')
              }}
            >
              <ArrowLeftRight />
            </Button>
          </Tooltip>
          <Tooltip label="New colors">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="New colors"
              onClick={() => {
                change(
                  shuffleColors(
                    gradient,
                    harmony === 'any' ? undefined : (harmony as Harmony),
                    mood === 'any' ? undefined : (mood as Mood),
                  ),
                )
                playSound('toggle')
              }}
            >
              <Dices />
            </Button>
          </Tooltip>
        </>
      }
    >
      <div className="grid grid-cols-8 gap-1.5">
        {stops.map((_, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a color is its position in the list.
          <Stop key={index} index={index} />
        ))}
        {stops.length < maxColors && (
          <Tooltip label="Add a color">
            <button
              type="button"
              aria-label="Add a color"
              onClick={() => {
                change(addColor(gradient))
                playSound('add')
              }}
              className="pressable grid aspect-square place-items-center rounded-[10px] bg-tile text-muted-foreground hover:bg-tile-strong hover:text-foreground"
            >
              <Plus className="size-4" />
            </button>
          </Tooltip>
        )}
      </div>
      {type === 'orbs' && (
        <ColorField
          label="Behind the orbs"
          value={groundOf(gradient)}
          onChange={(ground) => change({ ...gradient, ground }, 'ground')}
        />
      )}
      <Row>
        <PaletteSelect
          label="Harmony of new colors"
          any="Any harmony"
          value={harmony}
          options={Object.keys(harmonies)}
          onChange={setHarmony}
        />
        <PaletteSelect
          label="Mood of new colors"
          any="Any mood"
          value={mood}
          options={Object.keys(moods)}
          onChange={setMood}
        />
      </Row>
    </Card>
  )
}

function Settings({ keys }: { keys: GradientSetting[] }) {
  const [gradient, change] = useGradient()
  return keys.map((key) => {
    const { label, min, max, reset, unit } = gradientSettings[key]
    return (
      <SliderField
        key={key}
        label={label}
        value={settingOf(gradient, key)}
        min={min}
        max={max}
        reset={reset}
        unit={unit}
        onChange={(value) => change(tuned(gradient, key, value), key)}
      />
    )
  })
}

const hints = {
  colors:
    'Drag the dots on the canvas to move the colors. Double-click the canvas to add one.',
  center: 'Drag the dot on the canvas to move the center.',
  nothing: '',
}

export function ShapeCard() {
  const [gradient, change] = useGradient()
  const { type, stops, ground, angle } = gradient
  const style = gradientStyles[type]
  // Each style is drawn in the person's own colors.
  const key = JSON.stringify([stops, ground])
  const options = useMemo(() => {
    const [colors, behind] = JSON.parse(key)
    return gradientTypes.map((id) => ({
      id,
      design: thumb({
        kind: 'gradient',
        gradient: { type: id, stops: colors, ground: behind, angle: 135 },
      }),
    }))
  }, [key])
  return (
    <Card
      id="gradient-shape"
      title="Shape"
      icon={Blend}
      summary={style.name}
      action={
        <Tooltip label="New arrangement">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="New arrangement"
            onClick={() => {
              change(shuffleLayout(gradient))
              playSound('toggle')
            }}
          >
            <Shuffle />
          </Button>
        </Tooltip>
      }
    >
      <TileGrid columns={4}>
        {options.map(({ id, design }) => (
          <Tile
            key={id}
            label={gradientStyles[id].name}
            selected={type === id}
            onSelect={() => change({ ...gradient, type: id })}
          >
            <DesignPreview design={design} width={160} label="" />
          </Tile>
        ))}
      </TileGrid>
      {style.turns && (
        <SliderField
          label="Angle"
          value={angle}
          max={360}
          reset={135}
          unit="°"
          onChange={(next) => change(turnTo(gradient, next), 'angle')}
        />
      )}
      <Settings keys={style.settings} />
      {hints[style.moves] && (
        <p className="px-1 pt-1 text-muted-foreground text-xs leading-relaxed">
          {hints[style.moves]}
        </p>
      )}
    </Card>
  )
}

export function FinishCard() {
  const [gradient, change] = useGradient()
  const finished = isFinished(gradient)
  const glass = settingOf(gradient, 'glass') > 0
  return (
    <Card
      folded
      id="gradient-finish"
      title="Finish"
      icon={WandSparkles}
      summary={finished ? 'On' : 'Off'}
      action={
        finished && (
          <Tooltip label="Reset">
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Reset the finish"
              onClick={() => {
                const kept = Object.entries(gradient.tune ?? {}).filter(
                  ([key]) => !finishSettings.includes(key as GradientSetting),
                )
                change({ ...gradient, tune: Object.fromEntries(kept) })
                playSound('toggle')
              }}
            >
              <RotateCcw />
            </Button>
          </Tooltip>
        )
      }
    >
      <Settings
        keys={finishSettings.filter(
          (key) => glass || (key !== 'ribs' && key !== 'glassAngle'),
        )}
      />
    </Card>
  )
}
