'use client'

import { createContext, type ReactNode, use, useState } from 'react'
import { useStore } from 'zustand'
import { createStore } from 'zustand/vanilla'
import { clamp } from '@/lib/editor/geometry'
import {
  createEditorStore,
  type EditorState,
  type EditorStore,
} from '@/lib/editor/store'
import type { Design, Layer } from '@/lib/editor/types'

/** Where the artboard sits in its viewport. Offsets are from the center. */
export type ViewState = {
  zoom: number
  x: number
  y: number
  /** While true, the artboard keeps fitting the space it has. */
  fit: boolean
  zoomTo: (zoom: number, around?: { x: number; y: number }) => void
  pan: (dx: number, dy: number) => void
  setFit: () => void
}

export const zoomRange = { min: 0.1, max: 8 }

const createViewStore = () =>
  createStore<ViewState>((set) => ({
    zoom: 0,
    x: 0,
    y: 0,
    fit: true,
    // `around` stays under the pointer, measured from the viewport center.
    zoomTo: (next, around = { x: 0, y: 0 }) =>
      set((state) => {
        const zoom = clamp(next, zoomRange.min, zoomRange.max)
        const ratio = zoom / state.zoom
        return {
          zoom,
          fit: false,
          x: around.x - (around.x - state.x) * ratio,
          y: around.y - (around.y - state.y) * ratio,
        }
      }),
    pan: (dx, dy) =>
      set((state) => ({ x: state.x + dx, y: state.y + dy, fit: false })),
    setFit: () => set({ fit: true, x: 0, y: 0 }),
  }))

type ViewStore = ReturnType<typeof createViewStore>

const EditorContext = createContext<{
  store: EditorStore
  view: ViewStore
} | null>(null)

export function EditorProvider({
  design,
  children,
}: {
  design: Design
  children: ReactNode
}) {
  const [value] = useState(() => ({
    store: createEditorStore(design),
    view: createViewStore(),
  }))
  return <EditorContext value={value}>{children}</EditorContext>
}

function useEditorContext() {
  const context = use(EditorContext)
  if (!context) throw new Error('This component needs an EditorProvider.')
  return context
}

export const useEditorStore = () => useEditorContext().store
export const useViewStore = () => useEditorContext().view

export const useEditor = <T,>(selector: (state: EditorState) => T) =>
  useStore(useEditorContext().store, selector)

export const useView = <T,>(selector: (state: ViewState) => T) =>
  useStore(useEditorContext().view, selector)

/** The one selected layer, or null when none or several are selected. */
export const useSelectedLayer = (): Layer | null =>
  useEditor((state) =>
    state.selection.length === 1
      ? (state.design.layers.find((l) => l.id === state.selection[0]) ?? null)
      : null,
  )
