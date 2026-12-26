'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { openDatabase, readDraft, writeDraft } from './storage'
import { templates, tintDesign } from './templates'
import type { Design } from './types'

const defaultDesign = templates[0].design
const historyLimit = 50

type History = {
  past: Design[]
  design: Design
  future: Design[]
  mergeKey?: string
  editedAt?: number
  restored?: boolean
}

function matches(design: Design, patch: Partial<Design>) {
  const keys = Object.keys(patch) as (keyof Design)[]
  return keys.every((key) => design[key] === patch[key])
}

function initialHistory(draft?: Design): History {
  // Fill fields added since the last save, retaining uploaded images.
  const previous = draft ? { ...defaultDesign, ...draft } : defaultDesign
  const restored = { past: [], design: previous, future: [], restored: true }
  const url = new URL(window.location.href)
  const id = url.searchParams.get('template')
  const template = templates.find((item) => item.id === id)
  if (!template) return restored

  const accent = url.searchParams.get('accent')
  const design =
    accent && /^[0-9a-fA-F]{6}$/.test(accent)
      ? tintDesign(template.design, `#${accent}`)
      : template.design
  url.searchParams.delete('template')
  url.searchParams.delete('accent')
  window.history.replaceState(null, '', url)

  if (matches(previous, design)) return restored
  return {
    past: draft ? [previous] : [],
    design,
    future: [],
    // Trying a gallery link should leave the saved draft alone until an edit.
    restored: Boolean(draft),
  }
}

export function useDesign() {
  const [history, setHistory] = useState<History | null>(null)
  const [saveError, setSaveError] = useState(false)
  const pending = useRef<Design | null>(null)
  const database = useRef<IDBDatabase | null>(null)

  const flush = useCallback(() => {
    if (!database.current || !pending.current) return
    const design = pending.current
    pending.current = null
    writeDraft(database.current, design).then(
      () => setSaveError(false),
      () => setSaveError(true),
    )
  }, [])

  useEffect(() => {
    let active = true
    async function restore() {
      let draft: Design | undefined
      try {
        const db = await openDatabase()
        if (!active) {
          db.close()
          return
        }
        database.current = db
        draft = await readDraft(db)
      } catch {
        if (active) setSaveError(true)
      }
      if (active) setHistory(initialHistory(draft))
    }

    restore()
    window.addEventListener('pagehide', flush)
    return () => {
      active = false
      window.removeEventListener('pagehide', flush)
      flush()
      database.current?.close()
      database.current = null
    }
  }, [flush])

  const current = history?.design
  const restored = history?.restored
  useEffect(() => {
    if (!current || restored) return
    pending.current = current
    const timer = window.setTimeout(flush, 200)
    return () => window.clearTimeout(timer)
  }, [current, restored, flush])

  const update = useCallback(
    (
      change: Partial<Design> | ((current: Design) => Partial<Design>),
      mergeKey?: string,
    ) => {
      const editedAt = Date.now()
      setHistory((state) => {
        if (!state) return state
        const patch =
          typeof change === 'function' ? change(state.design) : change
        if (matches(state.design, patch)) return state
        const merge =
          mergeKey &&
          state.mergeKey === mergeKey &&
          editedAt - (state.editedAt ?? 0) < 600
        return {
          past: merge
            ? state.past
            : [...state.past, state.design].slice(-historyLimit),
          design: { ...state.design, ...patch },
          future: [],
          mergeKey,
          editedAt,
        }
      })
    },
    [],
  )

  const replace = useCallback((design: Design) => update(design), [update])

  const undo = useCallback(() => {
    setHistory((state) => {
      if (!state?.past.length) return state
      return {
        past: state.past.slice(0, -1),
        design: state.past[state.past.length - 1],
        future: [state.design, ...state.future],
      }
    })
  }, [])

  const redo = useCallback(() => {
    setHistory((state) => {
      if (!state?.future.length) return state
      return {
        past: [...state.past, state.design],
        design: state.future[0],
        future: state.future.slice(1),
      }
    })
  }, [])

  return {
    design: current ?? defaultDesign,
    update,
    replace,
    undo,
    redo,
    canUndo: Boolean(history?.past.length),
    canRedo: Boolean(history?.future.length),
    ready: history !== null,
    saveError,
  }
}
