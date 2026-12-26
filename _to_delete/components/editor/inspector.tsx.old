import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Ban,
  Blend,
  ChevronDown,
  Columns2,
  Image as ImageIcon,
  Layers,
  Mountain,
  Orbit,
  Rows2,
  Sparkle,
  Trash2,
  Type,
  Upload,
} from 'lucide-react'
import { type ReactNode, useRef } from 'react'
import { arrangeImage } from '@/lib/editor/layout'
import {
  backgroundPreset,
  backgrounds,
  readableInk,
  templates,
} from '@/lib/editor/templates'
import type { Background, Design, Mark } from '@/lib/editor/types'
import { fonts } from '@/lib/editor/typography'
import { playSound } from '@/lib/sound'
import {
  type Asset,
  Choices,
  ColorField,
  Select,
  Slider,
  UploadField,
} from './controls'
import { DesignCanvas } from './design-canvas'
import styles from './editor.module.css'

export type Section = 'Text' | 'Backdrop' | 'Image'

type Props = {
  design: Design
  update: (patch: Partial<Design>, mergeKey?: string) => void
  upload: (file: File, asset: Asset) => void
}

function Group({
  children,
  title,
  expanded = true,
}: {
  children: ReactNode
  title: string
  expanded?: boolean
}) {
  return (
    <details open={expanded} className={styles.group}>
      <summary>
        {title}
        <ChevronDown size={15} />
      </summary>
      <div>{children}</div>
    </details>
  )
}

const alignments = [
  { value: 'left', label: 'Align left', icon: <AlignLeft /> },
  { value: 'center', label: 'Align center', icon: <AlignCenter /> },
  { value: 'right', label: 'Align right', icon: <AlignRight /> },
] as const

const marks = [
  { value: 'none', label: 'No logo', icon: <Ban /> },
  { value: 'peak', label: 'Peak', icon: <Mountain /> },
  { value: 'bloom', label: 'Bloom', icon: <Sparkle /> },
  { value: 'rings', label: 'Rings', icon: <Orbit /> },
  { value: 'stack', label: 'Layers', icon: <Layers /> },
] as const

const families = Object.entries(fonts).map(([key, font]) => ({
  value: key as Design['font'],
  label: font.label,
}))
const weights = [
  { value: '400', label: 'Regular' },
  { value: '500', label: 'Medium' },
  { value: '600', label: 'Semibold' },
  { value: '700', label: 'Bold' },
]

function Typography({ design, update, upload }: Props) {
  const file = useRef<HTMLInputElement>(null)
  return (
    <>
      <Group title="Content">
        <label className={styles.field}>
          Title
          <textarea
            rows={2}
            maxLength={200}
            placeholder="Add a title"
            value={design.title}
            onChange={(e) => update({ title: e.target.value }, 'title')}
          />
        </label>
        <label className={styles.field}>
          Subtitle
          <input
            type="text"
            placeholder="Add a subtitle"
            value={design.subtitle}
            maxLength={250}
            onChange={(e) => update({ subtitle: e.target.value }, 'subtitle')}
          />
        </label>
        <label className={styles.field}>
          Footer
          <input
            type="text"
            placeholder="yourwebsite.com"
            value={design.footer}
            maxLength={100}
            onChange={(e) => update({ footer: e.target.value }, 'footer')}
          />
        </label>
      </Group>
      <Group title="Typography">
        <div className={styles.pair}>
          <Select
            label="Font family"
            value={design.font}
            options={families}
            onChange={(font) =>
              update({ font, weight: font === 'serif' ? 400 : 600 })
            }
          />
          {design.font !== 'serif' && (
            <Select
              label="Font weight"
              value={String(design.weight)}
              options={weights}
              onChange={(weight) => update({ weight: Number(weight) })}
            />
          )}
        </div>
        <Choices
          label="Alignment"
          value={design.align}
          options={alignments}
          onChange={(align) =>
            update({ align, x: { left: 7, center: 50, right: 93 }[align] })
          }
        />
        <Slider
          label="Title size"
          min={24}
          max={180}
          value={design.size}
          unit="px"
          onChange={(size) => update({ size }, 'size')}
        />
        <Slider
          label="Subtitle"
          min={16}
          max={72}
          value={design.subtitleSize}
          unit="px"
          onChange={(subtitleSize) => update({ subtitleSize }, 'subtitleSize')}
        />
        <Slider
          label="Width"
          min={25}
          value={design.textWidth}
          unit="%"
          onChange={(textWidth) => update({ textWidth }, 'textWidth')}
        />
        <ColorField
          label="Text color"
          value={design.color}
          onChange={(color) => update({ color }, 'color')}
        />
      </Group>
      <Group title="Logo">
        <Choices<Mark>
          label="Logo style"
          value={design.mark}
          options={[
            ...marks,
            { value: 'custom', label: 'Custom logo', icon: <Upload /> },
          ]}
          onChange={(mark) => {
            if (mark === 'custom' && !design.logo) file.current?.click()
            else update({ mark })
          }}
        />
        <input
          hidden
          type="file"
          accept="image/*"
          ref={file}
          onChange={(event) => {
            const image = event.target.files?.[0]
            event.target.value = ''
            if (image) upload(image, 'logo')
          }}
        />
        {design.mark !== 'none' && (
          <Slider
            label="Logo size"
            min={24}
            max={200}
            unit="px"
            value={design.markSize}
            onChange={(markSize) => update({ markSize }, 'markSize')}
          />
        )}
        <UploadField
          label={design.logo ? 'Replace logo' : 'Upload logo'}
          onFile={(file) => upload(file, 'logo')}
        />
      </Group>
      <Group title="Position" expanded={false}>
        <Slider
          label="Horizontal"
          value={design.x}
          unit="%"
          onChange={(x) => update({ x }, 'x')}
        />
        <Slider
          label="Vertical"
          value={design.y}
          unit="%"
          onChange={(y) => update({ y }, 'y')}
        />
      </Group>
    </>
  )
}

const presets = (Object.keys(backgrounds) as Background[])
  .filter((name) => name !== 'image')
  .map((background) => ({
    ...templates[0].design,
    ...backgroundPreset(background),
    title: '',
    subtitle: '',
    mark: 'none' as const,
  }))

function Backdrop({ design, update, upload }: Props) {
  return (
    <>
      <Group title="Background">
        <div className={styles.presets}>
          {presets.map((preset) => (
            <button
              type="button"
              key={preset.background}
              aria-label={backgrounds[preset.background][0]}
              aria-pressed={design.background === preset.background}
              onClick={() => {
                playSound('select')
                update({
                  ...backgroundPreset(preset.background),
                  color: readableInk(preset.paper),
                })
              }}
            >
              <DesignCanvas design={preset} scale={0.25} />
              {backgrounds[preset.background][0]}
            </button>
          ))}
        </div>
        <UploadField
          label="Upload background"
          onFile={(file) => upload(file, 'wallpaper')}
        />
        {design.wallpaper && design.background !== 'image' && (
          <button
            type="button"
            className="action"
            onClick={() => update({ background: 'image' })}
          >
            Use uploaded image
          </button>
        )}
      </Group>
      <Group title="Appearance">
        {design.background !== 'solid' && design.background !== 'image' && (
          <ColorField
            label="Accent"
            value={design.accent}
            onChange={(accent) => update({ accent }, 'accent')}
          />
        )}
        <ColorField
          label="Base color"
          value={design.paper}
          onChange={(paper) => update({ paper }, 'paper')}
        />
        {design.background !== 'solid' && (
          <Slider
            label="Intensity"
            value={design.texture}
            unit="%"
            onChange={(texture) => update({ texture }, 'texture')}
          />
        )}
      </Group>
    </>
  )
}

function Screenshot({ design, update, upload }: Props) {
  return (
    <>
      <Group title="Screenshot">
        <UploadField
          label={design.screenshot ? 'Replace image' : 'Upload image'}
          onFile={(file) => upload(file, 'screenshot')}
        />
        {design.screenshot ? (
          <button
            type="button"
            className={styles.remove}
            onClick={() =>
              update({
                ...design.beforeScreenshot,
                beforeScreenshot: null,
                screenshot: '',
              })
            }
          >
            <Trash2 size={14} /> Remove image
          </button>
        ) : (
          <p>
            Drop an image on the canvas or paste a screenshot from your
            clipboard.
          </p>
        )}
      </Group>
      {design.screenshot && (
        <>
          <Group title="Arrange">
            <div className={styles.arrange}>
              <button
                type="button"
                className="action"
                onClick={() => update(arrangeImage(design, 'split'))}
              >
                <Columns2 size={15} /> Side by side
              </button>
              <button
                type="button"
                className="action"
                onClick={() => update(arrangeImage(design, 'stack'))}
              >
                <Rows2 size={15} /> Stacked
              </button>
            </div>
          </Group>
          <Group title="Frame">
            <Choices
              label="Window frame"
              value={design.frame}
              options={[
                { value: 'plain', label: 'None' },
                { value: 'browser', label: 'Light' },
                { value: 'dark', label: 'Dark' },
              ]}
              onChange={(frame) => update({ frame })}
            />
            <Slider
              label="Radius"
              value={design.radius}
              unit="px"
              onChange={(radius) => update({ radius }, 'radius')}
            />
            <Slider
              label="Shadow"
              value={design.shadow}
              unit="px"
              onChange={(shadow) => update({ shadow }, 'shadow')}
            />
          </Group>
          <Group title="Transform">
            <Slider
              label="Scale"
              value={design.imageSize}
              min={10}
              max={180}
              unit="%"
              onChange={(imageSize) => update({ imageSize }, 'imageSize')}
            />
            <Slider
              label="Tilt"
              value={design.tilt}
              min={-45}
              max={45}
              unit="°"
              onChange={(tilt) => update({ tilt }, 'tilt')}
            />
            <Slider
              label="Horizontal"
              value={design.imageX}
              unit="%"
              onChange={(imageX) => update({ imageX }, 'imageX')}
            />
            <Slider
              label="Vertical"
              value={design.imageY}
              unit="%"
              onChange={(imageY) => update({ imageY }, 'imageY')}
            />
          </Group>
        </>
      )}
    </>
  )
}

const sections = {
  Text: { icon: Type, panel: Typography },
  Backdrop: { icon: Blend, panel: Backdrop },
  Image: { icon: ImageIcon, panel: Screenshot },
}

export function Inspector({
  section,
  select,
  ...props
}: Props & { section: Section; select: (section: Section) => void }) {
  const Panel = sections[section].panel
  return (
    <>
      <div className={styles.tabs}>
        {(Object.keys(sections) as Section[]).map((name) => {
          const Icon = sections[name].icon
          return (
            <button
              type="button"
              key={name}
              aria-pressed={section === name}
              onClick={() => select(name)}
            >
              <Icon size={16} /> {name}
            </button>
          )
        })}
      </div>
      <div key={section} className={styles.panel}>
        <Panel {...props} />
      </div>
    </>
  )
}
