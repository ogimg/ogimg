import { type PointerEvent, type RefObject, useRef, useState } from 'react'
import {
  backdropInk,
  createId,
  createRedact,
  createShape,
  createStep,
  createText,
} from '@/lib/editor/create'
import {
  type Bounds,
  boundsToBox,
  boxBounds,
  type Guide,
  type Handle,
  hitTest,
  intersects,
  snapBounds,
  unionBounds,
} from '@/lib/editor/geometry'
import { addColor, gradientStyles } from '@/lib/editor/gradient'
import { pickedBy, withGroups } from '@/lib/editor/groups'
import type { Design, DrawLayer, Layer, Point, Tool } from '@/lib/editor/types'
import { refitText } from '@/lib/render/text'
import { playSound } from '@/lib/sound'
import { useEditorStore, useViewStore } from '../context'
import { isSegment, resizeGroup, resizeLayer, rotateLayers } from './transform'

type Gesture = { start: Point; client: Point } & (
  | { kind: 'pan' }
  | { kind: 'marquee'; keep: string[] }
  | {
      kind: 'move'
      layers: Layer[]
      bounds: Bounds
      others: Bounds[]
      copy: boolean
      moved: boolean
      /** Layers a shift-press takes back out of the selection. */
      toggle: string[] | null
    }
  | { kind: 'resize'; layers: Layer[]; handle: Handle }
  | { kind: 'rotate'; layers: Layer[]; center: Point }
  | {
      kind: 'create'
      tool: 'rect' | 'ellipse' | 'redact' | 'line' | 'arrow'
      id: string
    }
  | { kind: 'draw'; id: string; points: Point[]; highlighter: boolean }
)

export type Feedback = {
  guides: Guide[]
  marquee: Bounds | null
  /** A short readout, such as a size or an angle, beside the pointer. */
  note: { text: string; x: number; y: number } | null
}

const quiet: Feedback = { guides: [], marquee: null, note: null }

/** The brush remembers its color between strokes. */
export const brush = { color: '#f5411c', width: 8 }

function layerAt(design: Design, point: Point, zoom: number) {
  for (let i = design.layers.length - 1; i >= 0; i--) {
    const layer = design.layers[i]
    if (layer.hidden || layer.locked) continue
    if (hitTest(layer, point, isSegment(layer) ? 10 / zoom : 2 / zoom))
      return layer
  }
  return null
}

function strokeLayer(
  id: string,
  points: Point[],
  highlighter: boolean,
): DrawLayer {
  const width = highlighter ? brush.width * 4 : brush.width
  const xs = points.map((point) => point.x)
  const ys = points.map((point) => point.y)
  const box = boundsToBox({
    left: Math.min(...xs) - 0.5,
    right: Math.max(...xs) + 0.5,
    top: Math.min(...ys) - 0.5,
    bottom: Math.max(...ys) + 0.5,
  })
  return {
    ...box,
    id,
    type: 'draw',
    name: highlighter ? 'Highlight' : 'Drawing',
    opacity: 100,
    hidden: false,
    locked: false,
    color: brush.color,
    strokeWidth: width,
    highlighter,
    points: points.map((point) => ({
      x: (point.x - box.x) / box.width + 0.5,
      y: (point.y - box.y) / box.height + 0.5,
    })),
  }
}

export function useStageGestures(
  viewport: RefObject<HTMLDivElement | null>,
  spaceHeld: RefObject<boolean>,
) {
  const store = useEditorStore()
  const view = useViewStore()
  const gesture = useRef<Gesture | null>(null)
  const pointer = useRef<number | null>(null)
  const [feedback, setFeedback] = useState<Feedback>(quiet)
  const [hovered, setHovered] = useState<string | null>(null)

  function toCanvas(client: Point): Point {
    const rect = viewport.current?.getBoundingClientRect()
    if (!rect) return { x: 0, y: 0 }
    const { zoom, x, y } = view.getState()
    const { design } = store.getState()
    return {
      x: (client.x - rect.left - rect.width / 2 - x) / zoom + design.width / 2,
      y: (client.y - rect.top - rect.height / 2 - y) / zoom + design.height / 2,
    }
  }

  const selectedLayers = () => {
    const { design, selection } = store.getState()
    const ids = new Set(selection)
    return design.layers.filter((layer) => ids.has(layer.id) && !layer.locked)
  }

  function note(text: string, client: Point) {
    const rect = viewport.current?.getBoundingClientRect()
    if (!rect) return null
    return { text, x: client.x - rect.left, y: client.y - rect.top }
  }

  function replaceLayers(layers: Layer[]) {
    const next = new Map(layers.map((layer) => [layer.id, layer]))
    store
      .getState()
      .updateLayers([...next.keys()], (layer) => next.get(layer.id) ?? layer)
  }

  function place(tool: Tool, at: Point) {
    const { design, addLayers, edit, setTool } = store.getState()
    if (tool === 'text') {
      const layer = refitText(
        createText({
          text: 'Text',
          size: Math.round(design.width * 0.06),
          color: backdropInk(design.backdrop),
          x: at.x,
          y: at.y,
        }),
      )
      const centered = { ...layer, y: at.y }
      addLayers([centered])
      edit(centered.id)
    }
    if (tool === 'step') {
      const steps = design.layers.flatMap((layer) =>
        layer.type === 'step' ? [layer] : [],
      )
      const last = steps.at(-1)
      addLayers([
        createStep({
          x: at.x,
          y: at.y,
          value: Math.max(0, ...steps.map((step) => step.value)) + 1,
          ...(last && {
            color: last.color,
            width: last.width,
            height: last.height,
          }),
        }),
      ])
      // Steps usually come in a run, so the tool stays active.
      setTool('step')
    }
    playSound('add')
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (pointer.current !== null) return
    const target = event.target as HTMLElement
    if (target.closest('[data-stage-ui]')) return
    const state = store.getState()
    const client = { x: event.clientX, y: event.clientY }
    const start = toCanvas(client)
    if (event.button === 2) {
      // The context menu acts on whatever is under the pointer.
      const hit = layerAt(state.design, start, view.getState().zoom)
      if (hit && !state.selection.includes(hit.id))
        state.select(withGroups(state.design.layers, [hit.id]))
      return
    }
    if (event.button > 1) return
    const at = { start, client }
    const begin = (next: Gesture) => {
      gesture.current = next
      pointer.current = event.pointerId
      viewport.current?.setPointerCapture(event.pointerId)
    }
    if (state.editing) {
      state.edit(null)
      ;(document.activeElement as HTMLElement | null)?.blur()
    }

    if (event.button === 1 || spaceHeld.current || state.tool === 'hand') {
      event.preventDefault()
      begin({ ...at, kind: 'pan' })
      return
    }

    const handle = target.closest<HTMLElement>('[data-handle]')?.dataset.handle
    if (handle) {
      const layers = selectedLayers()
      if (!layers.length) return
      state.beginGesture()
      if (handle === 'rotate') {
        const box = boundsToBox(unionBounds(layers))
        const center = layers.length === 1 ? layers[0] : box
        begin({
          ...at,
          kind: 'rotate',
          layers,
          center: { x: center.x, y: center.y },
        })
      } else {
        const [x, y] = handle.split(',').map(Number)
        begin({ ...at, kind: 'resize', layers, handle: { x, y } as Handle })
      }
      return
    }

    switch (state.tool) {
      case 'text':
      case 'step':
        event.preventDefault()
        place(state.tool, start)
        return
      case 'rect':
      case 'ellipse':
      case 'redact':
      case 'line':
      case 'arrow':
        state.beginGesture()
        begin({ ...at, kind: 'create', tool: state.tool, id: createId() })
        return
      case 'pen':
      case 'highlighter':
        state.beginGesture()
        begin({
          ...at,
          kind: 'draw',
          id: createId(),
          points: [start],
          highlighter: state.tool === 'highlighter',
        })
        return
    }

    const hit = layerAt(state.design, start, view.getState().zoom)
    if (!hit) {
      const keep = event.shiftKey ? state.selection : []
      state.select(keep)
      begin({ ...at, kind: 'marquee', keep })
      return
    }
    const wasSelected = state.selection.includes(hit.id)
    const picked =
      event.metaKey || event.ctrlKey
        ? [hit.id]
        : pickedBy(hit, state.design.layers, state.selection)
    if (!wasSelected) {
      state.select(event.shiftKey ? [...state.selection, ...picked] : picked)
      playSound('tick')
    }
    const layers = selectedLayers()
    const ids = new Set(layers.map((layer) => layer.id))
    begin({
      ...at,
      kind: 'move',
      layers,
      bounds: unionBounds(layers),
      others: state.design.layers
        .filter((layer) => !ids.has(layer.id) && !layer.hidden)
        .map(boxBounds),
      copy: event.altKey,
      moved: false,
      toggle: wasSelected && event.shiftKey ? picked : null,
    })
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const active = gesture.current
    const state = store.getState()
    const { zoom } = view.getState()
    if (!active) {
      if (event.pointerType === 'mouse' && state.tool === 'select') {
        const hit = layerAt(
          state.design,
          toCanvas({ x: event.clientX, y: event.clientY }),
          zoom,
        )
        setHovered(hit?.id ?? null)
      }
      return
    }
    if (event.pointerId !== pointer.current) return
    const client = { x: event.clientX, y: event.clientY }
    const now = toCanvas(client)
    const free = event.metaKey || event.ctrlKey
    const threshold = 6 / zoom

    switch (active.kind) {
      case 'pan':
        view
          .getState()
          .pan(client.x - active.client.x, client.y - active.client.y)
        active.client = client
        return

      case 'marquee': {
        const area = {
          left: Math.min(active.start.x, now.x),
          right: Math.max(active.start.x, now.x),
          top: Math.min(active.start.y, now.y),
          bottom: Math.max(active.start.y, now.y),
        }
        const inside = state.design.layers
          .filter(
            (l) => !l.hidden && !l.locked && intersects(boxBounds(l), area),
          )
          .map((layer) => layer.id)
        const caught = withGroups(state.design.layers, inside)
        state.select([...new Set([...active.keep, ...caught])])
        setFeedback({ ...quiet, marquee: area })
        return
      }

      case 'move': {
        let dx = now.x - active.start.x
        let dy = now.y - active.start.y
        if (!active.moved) {
          if (Math.hypot(dx, dy) * zoom < 3) return
          active.moved = true
          state.beginGesture()
          if (active.copy) {
            // The original stays put and the copy follows the pointer.
            state.duplicateLayers(
              active.layers.map((l) => l.id),
              0,
            )
            active.layers = selectedLayers()
          }
        }
        if (event.shiftKey) {
          if (Math.abs(dx) > Math.abs(dy)) dy = 0
          else dx = 0
        }
        const moving = {
          left: active.bounds.left + dx,
          right: active.bounds.right + dx,
          top: active.bounds.top + dy,
          bottom: active.bounds.bottom + dy,
        }
        const snap = free
          ? { dx: 0, dy: 0, guides: [] }
          : snapBounds(moving, active.others, state.design, threshold)
        const snapped = snap.guides.length > feedback.guides.length
        if (snapped) playSound('snap')
        replaceLayers(
          active.layers.map((layer) => ({
            ...layer,
            x: layer.x + dx + snap.dx,
            y: layer.y + dy + snap.dy,
          })),
        )
        setFeedback({ ...quiet, guides: snap.guides })
        return
      }

      case 'resize': {
        const { layers, handle } = active
        const keys = { shift: event.shiftKey, alt: event.altKey }
        if (layers.length > 1) {
          replaceLayers(resizeGroup(layers, handle, now))
          return
        }
        const [layer] = layers
        let guides: Guide[] = []
        const target = { ...now }
        if (!free && layer.rotation === 0 && !isSegment(layer)) {
          const others = state.design.layers
            .filter((l) => l.id !== layer.id && !l.hidden)
            .map(boxBounds)
          const spot = { left: now.x, right: now.x, top: now.y, bottom: now.y }
          const snap = snapBounds(spot, others, state.design, threshold)
          const corner = handle.x !== 0 && handle.y !== 0
          if (handle.x) target.x += snap.dx
          if (handle.y) target.y += snap.dy
          guides = corner
            ? []
            : snap.guides.filter((g) => (g.axis === 'x' ? handle.x : handle.y))
        }
        const next = resizeLayer(layer, handle, target, keys)
        replaceLayers([next])
        const text = isSegment(next)
          ? `${Math.round(next.width)} at ${Math.round(next.rotation)}°`
          : next.type === 'text' && handle.y
            ? `${Math.round(next.size)} px`
            : `${Math.round(next.width)} × ${Math.round(next.height)}`
        setFeedback({ guides, marquee: null, note: note(text, client) })
        return
      }

      case 'rotate': {
        const next = rotateLayers(
          active.layers,
          active.center,
          active.start,
          now,
          event.shiftKey,
        )
        replaceLayers(next)
        setFeedback({
          ...quiet,
          note: note(`${Math.round(next[0].rotation)}°`, client),
        })
        return
      }

      case 'create': {
        const { tool, id, start } = active
        const dx = now.x - start.x
        const dy = now.y - start.y
        if (Math.hypot(dx, dy) * zoom < 4) return
        let layer: Layer
        if (tool === 'line' || tool === 'arrow') {
          const base = createShape({
            shape: tool,
            id,
            stroke: brush.color,
            x: start.x,
            y: start.y,
            width: 1,
          })
          layer = resizeLayer(
            { ...base, x: start.x + 0.5 },
            { x: 1, y: 0 },
            now,
            {
              shift: event.shiftKey,
              alt: false,
            },
          )
        } else {
          const side = Math.max(Math.abs(dx), Math.abs(dy))
          const width = event.shiftKey ? side * Math.sign(dx || 1) : dx
          const height = event.shiftKey ? side * Math.sign(dy || 1) : dy
          const box = {
            id,
            x: start.x + width / 2,
            y: start.y + height / 2,
            width: Math.max(4, Math.abs(width)),
            height: Math.max(4, Math.abs(height)),
          }
          layer =
            tool === 'redact'
              ? createRedact(box)
              : createShape({ ...box, shape: tool, fill: brush.color })
        }
        const exists = state.design.layers.some((l) => l.id === id)
        if (exists) replaceLayers([layer])
        else state.addLayers([layer])
        const text = isSegment(layer)
          ? `${Math.round(layer.width)} at ${Math.round(layer.rotation)}°`
          : `${Math.round(layer.width)} × ${Math.round(layer.height)}`
        setFeedback({ ...quiet, note: note(text, client) })
        return
      }

      case 'draw': {
        const last = active.points[active.points.length - 1]
        if (Math.hypot(now.x - last.x, now.y - last.y) * zoom < 2) return
        active.points.push(
          active.highlighter && event.shiftKey
            ? { x: now.x, y: active.start.y }
            : now,
        )
        const layer = strokeLayer(active.id, active.points, active.highlighter)
        const exists = state.design.layers.some((l) => l.id === active.id)
        state.update((design) => ({
          ...design,
          layers: exists
            ? design.layers.map((l) => (l.id === active.id ? layer : l))
            : [...design.layers, layer],
        }))
      }
    }
  }

  function onPointerUp(event: PointerEvent<HTMLDivElement>) {
    const active = gesture.current
    if (!active || event.pointerId !== pointer.current) return
    gesture.current = null
    pointer.current = null
    const state = store.getState()
    if (active.kind === 'move' && !active.moved && active.toggle) {
      const { toggle } = active
      state.select(state.selection.filter((id) => !toggle.includes(id)))
    }
    if (active.kind === 'create') {
      const drawn = state.design.layers.some((layer) => layer.id === active.id)
      if (!drawn) {
        // A plain click drops a default size, centered on the pointer.
        const { tool, id, start } = active
        const box = { id, x: start.x, y: start.y }
        state.addLayers([
          tool === 'redact'
            ? createRedact(box)
            : createShape({
                ...box,
                shape: tool,
                ...(tool === 'line' || tool === 'arrow'
                  ? { stroke: brush.color }
                  : { fill: brush.color }),
              }),
        ])
      }
      playSound('add')
    }
    state.endGesture()
    setFeedback(quiet)
  }

  function onDoubleClick(event: { clientX: number; clientY: number }) {
    const { design, tool, edit, select, updateBackdrop } = store.getState()
    if (tool !== 'select') return
    const at = toCanvas({ x: event.clientX, y: event.clientY })
    const hit = layerAt(design, at, view.getState().zoom)
    // The first double-click steps into a group, right onto the layer.
    if (hit?.group) select([hit.id])
    if (hit?.type === 'text') edit(hit.id)
    if (hit || !design.layers.length) return
    // On an open stretch of a gradient, a double-click drops a new color.
    const { kind, gradient } = design.backdrop
    const x = at.x / design.width
    const y = at.y / design.height
    if (kind !== 'gradient' || x < 0 || x > 1 || y < 0 || y > 1) return
    if (gradientStyles[gradient.type].moves !== 'colors') return
    updateBackdrop({ gradient: addColor(gradient, { x, y }) })
    playSound('add')
  }

  return {
    feedback,
    hovered,
    toCanvas,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: onPointerUp,
      onPointerLeave: () => setHovered(null),
      onDoubleClick,
    },
  }
}
