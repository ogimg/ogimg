'use client'

import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  LayoutGrid,
  Shuffle,
} from 'lucide-react'
import Link from 'next/link'
import { useMemo, useRef, useState } from 'react'
import styles from '@/app/home.module.css'
import { DesignCanvas } from '@/components/editor/design-canvas'
import { palettes, templates, tintDesign } from '@/lib/editor/templates'
import { playSound } from '@/lib/sound'

export function Showcase() {
  const [index, setIndex] = useState(0)
  const [tint, setTint] = useState('')
  const start = useRef<number | null>(null)
  const active = templates[index]
  const design = useMemo(
    () => (tint ? tintDesign(active.design, tint) : active.design),
    [active, tint],
  )
  const url = `/editor?template=${active.id}${tint ? `&accent=${tint.slice(1)}` : ''}`

  function move(direction: number) {
    playSound('select')
    setIndex((index + direction + templates.length) % templates.length)
    setTint('')
  }

  return (
    <section className={styles.hero} aria-label="Open Graph image generator">
      <div className={styles.intro}>
        <h1>
          Open Graph images,
          <br />
          <em>made simple.</em>
        </h1>
        <p>
          Design and export beautiful link previews in seconds. <br />
          Free, open source, and right in your browser.
        </p>
        <div className={styles.actions}>
          <Link className="action primary" href={url}>
            Start designing <ArrowRight size={18} />
          </Link>
          <a className="action" href="#templates">
            <LayoutGrid size={17} /> Browse templates
          </a>
        </div>
      </div>
      <section
        className={styles.showcase}
        aria-label="Template carousel"
        onTouchStart={(e) => {
          start.current = e.touches[0].clientX
        }}
        onTouchEnd={(e) => {
          if (start.current === null) return
          const delta = start.current - e.changedTouches[0].clientX
          if (Math.abs(delta) > 45) move(Math.sign(delta))
          start.current = null
        }}
      >
        {[-1, 0, 1].map((offset) => {
          const item =
            templates[(index + offset + templates.length) % templates.length]
          return (
            <Link
              key={item.id}
              href={offset ? `/editor?template=${item.id}` : url}
              className={offset ? styles.sideCard : styles.centerCard}
              data-side={offset}
              aria-label={`${offset ? 'Show' : 'Edit'} ${item.name} template`}
              onClick={(event) => {
                if (offset && !event.metaKey && !event.ctrlKey) {
                  event.preventDefault()
                  move(offset)
                }
              }}
            >
              <DesignCanvas design={offset ? item.design : design} />
              {!offset && (
                <span>
                  Edit template <ArrowUpRight size={16} />
                </span>
              )}
            </Link>
          )
        })}
      </section>
      <div className={styles.controls}>
        <button
          className="icon-btn"
          type="button"
          aria-label="Previous template"
          onClick={() => move(-1)}
        >
          <ArrowLeft />
        </button>
        <div className={styles.palette}>
          {palettes.map((color) => (
            <button
              key={color}
              type="button"
              aria-label={`Use color ${color}`}
              aria-pressed={(tint || design.accent) === color}
              style={{ backgroundColor: color }}
              onClick={() => {
                setTint(color)
                playSound('select')
              }}
            />
          ))}
          <div className={styles.divider} />
          <button
            type="button"
            className="icon-btn"
            title="Shuffle templates"
            aria-label="Shuffle templates"
            onClick={() =>
              move(1 + Math.floor(Math.random() * (templates.length - 1)))
            }
          >
            <Shuffle />
          </button>
        </div>
        <button
          className="icon-btn"
          type="button"
          aria-label="Next template"
          onClick={() => move(1)}
        >
          <ArrowRight />
        </button>
        <span className="sr-only" aria-live="polite">
          {active.name}
        </span>
      </div>
    </section>
  )
}
