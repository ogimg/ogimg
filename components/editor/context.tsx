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
import { matchBrands } from '@/lib/render/logo'
import { keepReadable } from '@/lib/render/readable'

/** The free space on the stage and the artboard that has to fit in it. */
type Room = {
  width: number
  height: number
  /** How far the middle of the free space is from the middle of the stage. */
  offset: number
  board: { width: number; height: number }
}

/** Where the artboard sits in its viewport. Offsets are from the center. */
export type ViewState = {
  zoom: number
  x: number
  y: number
  /** While true, the artboard keeps fitting the space it has. */
  fit: boolean
  /** While true, nothing but the fit decides how large the artboard is. */
  locked: boolean
  room: Room
  setRoom: (room: Room) => void
  zoomTo: (zoom: number, around?: { x: number; y: number }) => void
  pan: (dx: number, dy: number) => void
  setFit: () => void
  lock: (locked: boolean) => void
}

export const zoomRange = { min: 0.1, max: 8 }

/** How far the artboard may move each way: only as far as it sticks out. */
const slack = ({ width, height, board }: Room, zoom: number) => ({
  x: Math.max(0, (board.width * zoom - width) / 2),
  y: Math.max(0, (board.height * zoom - height) / 2),
})

/** Whether part of the artboard is out of sight, so moving it helps. */
export function canMove({ room, zoom }: ViewState) {
  const { x, y } = slack(room, zoom)
  return x > 0.5 || y > 0.5
}

/** The artboard stays centered until it is larger than its space. */
function settle(room: Room, zoom: number, x: number, y: number) {
  const reach = slack(room, zoom)
  return {
    zoom,
    x: clamp(x, -reach.x, reach.x),
    y: room.offset + clamp(y - room.offset, -reach.y, reach.y),
  }
}

const fitted = (room: Room) => {
  const { width, height, board } = room
  const zoom = Math.min(width / board.width, height / board.height)
  return settle(room, Math.max(0.05, zoom), 0, room.offset)
}

const createViewStore = () =>
  createStore<ViewState>((set) => ({
    zoom: 0,
    x: 0,
    y: 0,
    fit: true,
    locked: false,
    room: { width: 0, height: 0, offset: 0, board: { width: 1, height: 1 } },
    setRoom: (room) =>
      set((state) => ({
        room,
        ...(state.fit
          ? fitted(room)
          : settle(room, state.zoom, state.x, state.y)),
      })),
    // `around` stays under the pointer, measured from the viewport center.
    zoomTo: (next, around) =>
      set((state) => {
        if (state.locked) return state
        const zoom = clamp(next, zoomRange.min, zoomRange.max)
        const ratio = zoom / state.zoom
        const at = around ?? { x: 0, y: state.room.offset }
        return {
          fit: false,
          ...settle(
            state.room,
            zoom,
            at.x - (at.x - state.x) * ratio,
            at.y - (at.y - state.y) * ratio,
          ),
        }
      }),
    pan: (dx, dy) =>
      set((state) =>
        settle(state.room, state.zoom, state.x + dx, state.y + dy),
      ),
    setFit: () => set((state) => ({ fit: true, ...fitted(state.room) })),
    lock: (locked) =>
      set((state) =>
        locked ? { locked, fit: true, ...fitted(state.room) } : { locked },
      ),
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
    store: createEditorStore(design, {
      onBackdrop: (next) => matchBrands(keepReadable(next)),
    }),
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
