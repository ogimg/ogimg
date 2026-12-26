'use client'

import {
  type PointerEvent,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'
import { CodeBlock } from '@/components/code-block'
import { CopyButton } from '@/components/copy-button'
import { DesignPreview } from '@/components/design-preview'
import { Segmented, SliderField, Tile, TileGrid } from '@/components/fields'
import { subscribeAssets } from '@/lib/editor/assets'
import {
  createDesign,
  createImage,
  defaultBackdrop,
  noEffect,
} from '@/lib/editor/create'
import { frameKinds, frameNames, withFrame } from '@/lib/editor/frames'
import { effectNames } from '@/lib/editor/presets'
import { samples } from '@/lib/editor/samples'
import { htmlTags, nextMetadata } from '@/lib/editor/snippets'
import type { EffectKind } from '@/lib/editor/types'
import { backdropsFrom, imagePalette } from '@/lib/render/palette'
import { playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'
import { useInk } from './ink'

function Feature({
  title,
  text,
  className,
  children,
}: {
  title: string
  text: string
  className?: string
  children: ReactNode
}) {
  return (
    <article
      className={cn(
        'flex min-w-0 flex-col gap-7 bg-background p-6 md:p-10',
        className,
      )}
    >
      <div className="flex-1">{children}</div>
      <div>
        <h3 className="font-display font-medium text-[22px] tracking-[-0.035em]">
          {title}
        </h3>
        <p className="mt-1.5 max-w-[42ch] text-[15px] text-muted-foreground leading-relaxed">
          {text}
        </p>
      </div>
    </article>
  )
}

const effects: EffectKind[] = ['dither', 'diffuse', 'halftone', 'ascii']

function PrintLab() {
  const { ink } = useInk()
  const [kind, setKind] = useState<EffectKind>('dither')
  const [cell, setCell] = useState(4)
  const design = useMemo(
    () =>
      createDesign({
        name: 'Printed ring',
        width: 1000,
        height: 560,
        backdrop: {
          ...defaultBackdrop,
          kind: 'image',
          asset: samples.ring.asset,
          effect: { ...noEffect, kind, cell, ink: ink.light, paper: '#f8f9fb' },
        },
      }),
    [kind, cell, ink],
  )
  return (
    <div className="grid gap-2.5">
      <div className="overflow-hidden rounded-[20px] shadow-panel">
        <DesignPreview
          design={design}
          width={1000}
          label={`A ring printed with the ${effectNames[kind]} effect`}
        />
      </div>
      <div className="grid gap-2.5 sm:grid-cols-[1.4fr_1fr]">
        <Segmented
          label="Effect"
          value={kind}
          options={effects.map((value) => ({
            value,
            label: effectNames[value],
          }))}
          onChange={setKind}
        />
        <SliderField
          label="Dot size"
          value={cell}
          min={2}
          max={14}
          reset={4}
          unit=" px"
          onChange={setCell}
        />
      </div>
    </div>
  )
}

const framed = frameKinds.filter((kind) => kind !== 'none' && kind !== 'phone')

function FrameDemo() {
  const [frame, setFrame] = useState(0)
  const [tilt, setTilt] = useState({ x: 8, y: -14 })
  const pending = useRef(0)
  const kind = framed[frame % framed.length]
  const design = useMemo(() => {
    const look = { shadow: 50, radius: 16, tiltX: tilt.x, tiltY: tilt.y }
    const back = createImage({
      ...samples.code,
      ...look,
      id: 'back',
      x: 250,
      y: 250,
      width: 470,
      frameTheme: 'dark',
    })
    const front = createImage({
      ...samples.dashboard,
      ...look,
      id: 'front',
      x: 372,
      y: 560,
      width: 560,
    })
    return createDesign({
      name: 'Framed screenshots',
      width: 620,
      height: 880,
      backdrop: {
        ...defaultBackdrop,
        kind: 'gradient',
        gradient: {
          type: 'mesh',
          angle: 160,
          stops: ['#ffd9c7', '#ff9ab8', '#b9a4ff', '#ffe9d6'],
        },
        grain: 10,
      },
      layers: [withFrame(back, kind), withFrame(front, kind)],
    })
  }, [kind, tilt])

  function move(event: PointerEvent<HTMLButtonElement>) {
    if (event.pointerType !== 'mouse' || pending.current) return
    const box = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - box.left) / box.width - 0.5
    const y = (event.clientY - box.top) / box.height - 0.5
    // One update per frame is all the canvas can show.
    pending.current = requestAnimationFrame(() => {
      pending.current = 0
      setTilt({ x: Math.round(-y * 34), y: Math.round(x * 44) })
    })
  }

  return (
    <button
      type="button"
      onPointerMove={move}
      onClick={() => {
        setFrame(frame + 1)
        playSound('select')
      }}
      aria-label={`Framed in ${frameNames[kind]}. Show the next frame.`}
      className="group relative block w-full overflow-hidden rounded-[20px] shadow-panel"
    >
      <DesignPreview design={design} width={680} label="" />
      <span className="absolute bottom-3 left-3 rounded-full bg-black/70 px-3 py-1.5 font-medium text-white text-xs">
        {frameNames[kind]}
      </span>
    </button>
  )
}

function PaletteDemo() {
  const [picked, setPicked] = useState(1)
  const [loaded, setLoaded] = useState(0)
  useEffect(() => subscribeAssets(() => setLoaded((count) => count + 1)), [])
  // biome-ignore lint/correctness/useExhaustiveDependencies: `loaded` reruns this once the picture has decoded.
  const palette = useMemo(() => {
    if (typeof window === 'undefined') return []
    return imagePalette(samples.phone.asset)
  }, [loaded])
  const options = useMemo(() => backdropsFrom(palette, 0), [palette])
  const thumbs = useMemo(
    () =>
      options.map((backdrop, index) =>
        createDesign({
          id: `backdrop-${index}`,
          width: 480,
          height: 360,
          backdrop: { ...defaultBackdrop, ...backdrop },
        }),
      ),
    [options],
  )
  const design = useMemo(() => {
    const image = createImage({
      ...samples.phone,
      id: 'demo',
      x: 400,
      y: 440,
      width: 300,
      shadow: 50,
    })
    return createDesign({
      name: 'Phone screen',
      width: 800,
      height: 600,
      backdrop: { ...defaultBackdrop, ...options[picked] },
      layers: [withFrame(image, 'phone')],
    })
  }, [options, picked])
  return (
    <div className="grid gap-2.5">
      <div className="overflow-hidden rounded-[20px] shadow-panel">
        <DesignPreview
          design={design}
          width={800}
          label="A phone screen on a matching backdrop"
        />
      </div>
      <TileGrid columns={5}>
        {thumbs.map((thumb, index) => (
          <Tile
            key={thumb.id}
            bare
            label={`Matched backdrop ${index + 1}`}
            selected={picked === index}
            onSelect={() => setPicked(index)}
          >
            <DesignPreview design={thumb} width={140} label="" />
          </Tile>
        ))}
      </TileGrid>
    </div>
  )
}

const meta = {
  title: 'Drafts now sync while you type',
  description: 'Offline edits merge by themselves.',
  url: 'https://tidewater.app/changelog',
  image: 'https://tidewater.app/og.png',
  width: 1200,
  height: 630,
}

function CodeDemo() {
  const [language, setLanguage] = useState<'html' | 'next'>('next')
  const code = language === 'html' ? htmlTags(meta) : nextMetadata(meta)
  return (
    <div className="overflow-hidden rounded-[20px] bg-panel shadow-panel">
      <div className="flex items-center justify-between p-2">
        <Segmented
          label="Code"
          value={language}
          options={[
            { value: 'next', label: 'Next.js' },
            { value: 'html', label: 'HTML' },
          ]}
          onChange={setLanguage}
          className="w-44"
        />
        <CopyButton text={code} variant="ghost" />
      </div>
      <CodeBlock
        code={code}
        className="h-[312px] pt-1 text-[12.5px] leading-[1.7]"
      />
    </div>
  )
}

const keys: { key: string; label: string; match: string }[] = [
  { key: 'V', label: 'Select', match: 'v' },
  { key: 'T', label: 'Text', match: 't' },
  { key: 'I', label: 'Image', match: 'i' },
  { key: 'R', label: 'Shape', match: 'r' },
  { key: 'A', label: 'Arrow', match: 'a' },
  { key: 'P', label: 'Pen', match: 'p' },
  { key: 'N', label: 'Steps', match: 'n' },
  { key: 'B', label: 'Redact', match: 'b' },
  { key: '⇧', label: 'Constrain', match: 'Shift' },
  { key: '⌥', label: 'Copy drag', match: 'Alt' },
  { key: '⌘', label: 'No snapping', match: 'Meta' },
  { key: '←', label: 'Nudge', match: 'ArrowLeft' },
]

/** The keycaps answer to the real keyboard. */
function KeyDemo() {
  const [down, setDown] = useState<string | null>(null)
  const board = useRef<HTMLDivElement>(null)
  useEffect(() => {
    let visible = false
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
    })
    if (board.current) observer.observe(board.current)
    function press(event: KeyboardEvent) {
      if (!visible || event.repeat) return
      if ((event.target as HTMLElement).matches?.('input, textarea')) return
      const name = event.key.length === 1 ? event.key.toLowerCase() : event.key
      if (!keys.some((item) => item.match === name)) return
      setDown(name)
      playSound('tick')
    }
    const release = () => setDown(null)
    window.addEventListener('keydown', press)
    window.addEventListener('keyup', release)
    window.addEventListener('blur', release)
    return () => {
      observer.disconnect()
      window.removeEventListener('keydown', press)
      window.removeEventListener('keyup', release)
      window.removeEventListener('blur', release)
    }
  }, [])
  return (
    <div ref={board} className="grid grid-cols-3 gap-2.5 sm:grid-cols-4">
      {keys.map(({ key, label, match }) => (
        <div
          key={key}
          data-down={down === match || undefined}
          className="grid h-[96px] content-between rounded-[18px] bg-panel p-3.5 shadow-[0_0_0_1px_var(--hairline),0_4px_0_0_var(--hairline)] transition-[transform,box-shadow,background-color,color] duration-100 ease-out data-down:translate-y-[3px] data-down:bg-ink data-down:text-white data-down:shadow-[0_0_0_1px_var(--ink),0_1px_0_0_var(--ink)] dark:data-down:text-[#0a0a0b]"
        >
          <kbd className="font-display font-medium text-xl leading-none">
            {key}
          </kbd>
          <span className="text-xs opacity-65">{label}</span>
        </div>
      ))}
    </div>
  )
}

/** A hairline grid. The one pixel gaps show the line color underneath. */
export function Features() {
  return (
    <div className="grid gap-px border-hairline border-t bg-hairline lg:grid-cols-6">
      <Feature
        className="lg:col-span-4"
        title="Print any picture in dots"
        text="Dither, scan, halftone or ASCII, on photos and on eight generated scenes. Pick the ink, the paper and the dot size."
      >
        <PrintLab />
      </Feature>
      <Feature
        className="lg:col-span-2"
        title="Frames that hold up"
        text="Nine frames and a real 3D tilt. Move your pointer over the card, or click it for the next frame."
      >
        <FrameDemo />
      </Feature>
      <Feature
        className="lg:col-span-2"
        title="Backdrops that match"
        text="Drop in a screenshot and get backdrops built from its own colors."
      >
        <PaletteDemo />
      </Feature>
      <Feature
        className="max-md:hidden lg:col-span-4"
        title="Quick from the keyboard"
        text="Every tool has a key. Press a few now and see."
      >
        <KeyDemo />
      </Feature>
      <Feature
        className="lg:col-span-6 lg:flex-row-reverse lg:items-center lg:gap-16"
        title="Tags, ready to paste"
        text="Preview the link, fill in your address and copy finished tags for plain HTML or a Next.js metadata export."
      >
        <CodeDemo />
      </Feature>
    </div>
  )
}
