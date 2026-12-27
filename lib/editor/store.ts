import { createStore } from 'zustand/vanilla'
import type { Scheme } from '../capture/types'
import { cloneDesign, createId } from './create'
import { renameGroups } from './groups'
import {
  createHistory,
  type History,
  record,
  redo as redoHistory,
  undo as undoHistory,
} from './history'
import type { Backdrop, Design, Layer, LayerPatch, Tool } from './types'

type Site = { address: string; scheme: Scheme }

export type LayerChange = LayerPatch | ((layer: Layer) => Layer)

export type EditorState = {
  history: History<Design>
  design: Design
  selection: string[]
  /** The text layer being edited in place. */
  editing: string | null
  tool: Tool
  /** Set while a pointer gesture runs, so it lands as a single undo step. */
  gesture: Design | null
  /** The site being opened right now, such as "stripe.com". */
  capturing: string | null
  /** The site whose whole page is open to choose a part from. */
  picking: Site | null

  select: (ids: string[]) => void
  setTool: (tool: Tool) => void
  setCapturing: (site: string | null) => void
  setPicking: (site: Site | null) => void
  edit: (id: string | null) => void
  update: (change: (design: Design) => Design, mergeKey?: string) => void
  updateBackdrop: (patch: Partial<Backdrop>, mergeKey?: string) => void
  updateLayers: (ids: string[], change: LayerChange, mergeKey?: string) => void
  addLayers: (layers: Layer[]) => void
  removeLayers: (ids: string[]) => void
  duplicateLayers: (ids: string[], offset?: number) => string[]
  reorder: (
    ids: string[],
    to: 'front' | 'forward' | 'backward' | 'back',
  ) => void
  setOrder: (ids: string[]) => void
  beginGesture: () => void
  endGesture: () => void
  undo: () => void
  redo: () => void
  /** Opens another design with a clean history. */
  open: (design: Design) => void
}

const applyChange = (layer: Layer, change: LayerChange): Layer =>
  typeof change === 'function'
    ? change(layer)
    : ({ ...layer, ...change } as Layer)

function moveIn(layers: Layer[], ids: Set<string>, direction: 1 | -1) {
  const next = [...layers]
  const order = direction === 1 ? [...next.keys()].reverse() : [...next.keys()]
  for (const index of order) {
    const target = index + direction
    if (!ids.has(next[index].id)) continue
    if (target < 0 || target >= next.length || ids.has(next[target].id))
      continue
    ;[next[index], next[target]] = [next[target], next[index]]
  }
  return next
}

type Options = {
  /** Runs on the design after a new backdrop is chosen. */
  onBackdrop?: (design: Design) => Design
}

export function createEditorStore(
  initial: Design,
  { onBackdrop = (design) => design }: Options = {},
) {
  return createStore<EditorState>((set, get) => {
    function commit(design: Design, mergeKey?: string) {
      set((state) => {
        if (Object.is(design, state.design)) return state
        if (state.gesture) return { design }
        const history = record(state.history, design, mergeKey ?? null)
        return { history, design }
      })
    }

    function restore(history: History<Design>) {
      const ids = new Set(history.present.layers.map((layer) => layer.id))
      set((state) => ({
        history,
        design: history.present,
        selection: state.selection.filter((id) => ids.has(id)),
        editing: null,
        gesture: null,
      }))
    }

    const setLayers = (layers: Layer[]) => commit({ ...get().design, layers })

    return {
      history: createHistory(initial),
      design: initial,
      selection: [],
      editing: null,
      tool: 'select',
      gesture: null,
      capturing: null,
      picking: null,

      setCapturing: (capturing) => set({ capturing }),
      setPicking: (picking) => set({ picking }),
      select: (selection) => set({ selection, editing: null }),
      setTool: (tool) =>
        set((state) => ({
          tool,
          editing: null,
          selection: tool === 'select' ? state.selection : [],
        })),
      edit: (editing) =>
        set(editing ? { editing, selection: [editing] } : { editing: null }),

      update: (change, mergeKey) => commit(change(get().design), mergeKey),
      updateBackdrop: (patch, mergeKey) => {
        const { design } = get()
        const next = { ...design, backdrop: { ...design.backdrop, ...patch } }
        // A merged change is a slider on the move. Those leave the rest alone.
        commit(mergeKey ? next : onBackdrop(next), mergeKey)
      },
      updateLayers: (ids, change, mergeKey) => {
        const { design } = get()
        const targets = new Set(ids)
        commit(
          {
            ...design,
            layers: design.layers.map((layer) =>
              targets.has(layer.id) ? applyChange(layer, change) : layer,
            ),
          },
          mergeKey,
        )
      },

      addLayers: (layers) => {
        setLayers([...get().design.layers, ...layers])
        set({
          selection: layers.map((layer) => layer.id),
          editing: null,
          tool: 'select',
        })
      },
      removeLayers: (ids) => {
        const targets = new Set(ids)
        setLayers(get().design.layers.filter((layer) => !targets.has(layer.id)))
        set({ selection: [], editing: null })
      },
      duplicateLayers: (ids, offset = 24) => {
        const targets = new Set(ids)
        const originals = get().design.layers.filter((l) => targets.has(l.id))
        const copies = renameGroups(originals, createId).map((layer) => ({
          ...layer,
          id: createId(),
          x: layer.x + offset,
          y: layer.y + offset,
        }))
        setLayers([...get().design.layers, ...copies])
        const selection = copies.map((layer) => layer.id)
        set({ selection, editing: null })
        return selection
      },
      reorder: (ids, to) => {
        const targets = new Set(ids)
        const { layers } = get().design
        const picked = layers.filter((layer) => targets.has(layer.id))
        const rest = layers.filter((layer) => !targets.has(layer.id))
        if (to === 'front') setLayers([...rest, ...picked])
        else if (to === 'back') setLayers([...picked, ...rest])
        else setLayers(moveIn(layers, targets, to === 'forward' ? 1 : -1))
      },
      setOrder: (ids) => {
        const layers = new Map(
          get().design.layers.map((layer) => [layer.id, layer]),
        )
        setLayers(
          ids.flatMap((id) => {
            const layer = layers.get(id)
            return layer ? [layer] : []
          }),
        )
      },

      beginGesture: () =>
        set((state) => (state.gesture ? state : { gesture: state.design })),
      endGesture: () =>
        set((state) => {
          if (!state.gesture) return state
          if (Object.is(state.gesture, state.design)) return { gesture: null }
          return {
            gesture: null,
            history: record(
              { ...state.history, present: state.gesture },
              state.design,
            ),
          }
        }),

      undo: () => restore(undoHistory(get().history)),
      redo: () => restore(redoHistory(get().history)),
      open: (design) =>
        set({
          history: createHistory(design),
          design,
          selection: [],
          editing: null,
          gesture: null,
          tool: 'select',
        }),
    }
  })
}

export type EditorStore = ReturnType<typeof createEditorStore>

/** Starts a design from a template without touching the template itself. */
export const fromTemplate = (design: Design) => cloneDesign(design)
