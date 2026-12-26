'use client'

import { Globe } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { DesignPreview } from '@/components/design-preview'
import { buildLooks, type Look } from '@/lib/editor/looks'
import { samples } from '@/lib/editor/samples'
import type { Subject } from '@/lib/editor/types'
import { playSound } from '@/lib/sound'
import { cn } from '@/lib/utils'
import { own } from './own'

/** ogimg, as ogimg sees it. The layouts below are the real ones. */
const subject: Subject = {
  ...samples.editor,
  page: samples.editor,
  card: null,
  title: own.title,
  description: own.description,
  site: own.domain,
  icon: '/favicon.png',
  font: 'host',
  paper: '#fbfbfc',
  ink: '#0b0b0d',
  accent: '#2440ff',
  look: '',
}

const stay = 2800

/** Hold the row open while the ten looks are being laid out. */
const places = Array.from({ length: 10 }, (_, index) => index)

/** One link, laid out by the editor's own looks, one after another. */
export function LinkLooks() {
  const [looks, setLooks] = useState<Look[]>([])
  const [active, setActive] = useState(0)
  const [playing, setPlaying] = useState(false)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!root.current) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let started = false
    const observer = new IntersectionObserver(
      ([entry]) => {
        setPlaying(entry.isIntersecting && !still)
        if (!entry.isIntersecting || started) return
        started = true
        void buildLooks(subject).then(setLooks)
      },
      { rootMargin: '-15% 0px' },
    )
    observer.observe(root.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!playing || !looks.length) return
    const timer = setInterval(
      () => setActive((index) => (index + 1) % looks.length),
      stay,
    )
    return () => clearInterval(timer)
  }, [playing, looks.length])

  return (
    <div
      ref={root}
      onPointerEnter={() => setPlaying(false)}
      className="mx-auto grid max-w-[980px] gap-6 px-4 md:px-8"
    >
      <div className="relative pt-6">
        <span className="-translate-x-1/2 absolute top-0 left-1/2 z-10 flex h-12 items-center gap-2.5 rounded-full bg-panel pr-5 pl-4 text-[15px] shadow-float">
          <Globe aria-hidden className="size-[18px] text-ink" />
          {subject.site}
        </span>
        <div className="relative aspect-[1200/630] overflow-hidden rounded-[clamp(18px,2.6vw,30px)] bg-tile shadow-float">
          {looks.map(({ id, name, design }, index) => (
            <DesignPreview
              key={id}
              design={design}
              width={1400}
              label={index === active ? `${name} look` : ''}
              className={cn(
                'absolute inset-0 size-full transition-[opacity,scale,filter] duration-700 ease-out',
                index !== active && 'scale-[1.025] opacity-0 blur-[6px]',
              )}
            />
          ))}
        </div>
      </div>
      <div className="grid grid-cols-5 gap-2.5 md:grid-cols-10">
        {!looks.length &&
          places.map((place) => (
            <span
              key={place}
              className="aspect-[1200/630] rounded-[11px] bg-tile"
            />
          ))}
        {looks.map(({ id, name, design }, index) => (
          <button
            key={id}
            type="button"
            aria-label={`Show the ${name} look`}
            aria-pressed={index === active}
            onClick={() => {
              setActive(index)
              setPlaying(false)
              playSound('select')
            }}
            className="pressable overflow-hidden rounded-[11px] shadow-panel outline-2 outline-transparent outline-offset-2 transition-[outline-color] duration-200 hover:outline-ink/40 aria-pressed:outline-ink"
          >
            <DesignPreview design={design} width={200} label="" />
          </button>
        ))}
      </div>
    </div>
  )
}
