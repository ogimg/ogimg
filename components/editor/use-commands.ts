import { useMemo } from 'react'
import { toast } from 'sonner'
import {
  backdropInk,
  createId,
  createImage,
  createMark,
  createText,
} from '@/lib/editor/create'
import { framedHeight } from '@/lib/editor/frames'
import { type Alignment, alignBoxes } from '@/lib/editor/geometry'
import { samples } from '@/lib/editor/samples'
import type { EditorStore } from '@/lib/editor/store'
import type { Layer, LayerPatch, MarkId, Point } from '@/lib/editor/types'
import { importImage } from '@/lib/editor/upload'
import { loadFont, refitText } from '@/lib/render/text'
import { playSound } from '@/lib/sound'
import { useEditorStore } from './context'

/** Copied layers stay in this tab. The system clipboard only gets a marker. */
let clipboard: Layer[] = []
const marker = 'ogimg layers'

function createCommands(store: EditorStore) {
  const get = store.getState
  const selected = () => {
    const ids = new Set(get().selection)
    return get().design.layers.filter((layer) => ids.has(layer.id))
  }
  const center = () => ({
    x: get().design.width / 2,
    y: get().design.height / 2,
  })

  function placeImage(asset: string, ratio: number, name: string, at?: Point) {
    const { design, addLayers } = get()
    // Fill a good part of the canvas without running past its edges.
    const width = Math.min(design.width * 0.62, design.height * 0.76 * ratio)
    const layer = createImage({
      asset,
      ratio,
      name,
      width,
      ...(at ?? center()),
      radius: Math.round(width * 0.022),
    })
    addLayers([{ ...layer, height: framedHeight(layer) }])
    playSound('add')
  }

  async function importFiles(files: Iterable<File>, at?: Point) {
    for (const file of files) {
      try {
        const { id, ratio } = await importImage(file)
        const name = file.name.replace(/\.[^.]+$/, '') || 'Image'
        placeImage(id, ratio, name, at)
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Upload failed.')
      }
    }
  }

  /** Changes a layer. Text is remeasured, so its box always fits. */
  function patch(ids: string[], change: LayerPatch, mergeKey?: string) {
    get().updateLayers(
      ids,
      (layer) =>
        layer.type === 'text'
          ? refitText(layer, change)
          : ({ ...layer, ...change } as Layer),
      mergeKey,
    )
  }

  return {
    placeImage,
    importFiles,
    patch,

    async replaceImage(id: string, file: File) {
      try {
        const next = await importImage(file)
        get().updateLayers([id], (layer) => {
          if (layer.type !== 'image') return layer
          const image = { ...layer, asset: next.id, ratio: next.ratio }
          return { ...image, height: framedHeight(image) }
        })
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Upload failed.')
      }
    },

    async setBackdropImage(file: File) {
      try {
        const { id } = await importImage(file)
        get().updateBackdrop({ kind: 'image', asset: id })
        playSound('add')
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Upload failed.')
      }
    },

    /** Font files load on demand, so measure only once the face is ready. */
    async setFont(id: string, change: LayerPatch) {
      const layer = get().design.layers.find((item) => item.id === id)
      if (layer?.type !== 'text') return
      await loadFont({ ...layer, ...change })
      patch([id], change)
    },

    addText(text = 'Add a headline') {
      const { design, addLayers, edit } = get()
      const layer = refitText(
        createText({
          text,
          size: Math.round(design.width * 0.06),
          color: backdropInk(design.backdrop),
        }),
      )
      addLayers([{ ...layer, ...center() }])
      playSound('add')
      if (text === 'Add a headline') edit(layer.id)
    },

    addMark(mark: MarkId, name: string) {
      const { design, addLayers } = get()
      const size = design.width * 0.09
      addLayers([
        createMark({
          mark,
          name,
          width: size,
          height: size,
          color: backdropInk(design.backdrop),
          ...center(),
        }),
      ])
      playSound('add')
    },

    addEmoji(text: string) {
      const { design, addLayers } = get()
      const layer = refitText(
        createText({
          text,
          name: text,
          size: design.width * 0.09,
          tracking: 0,
        }),
      )
      addLayers([{ ...layer, ...center() }])
      playSound('add')
    },

    addSample() {
      const { asset, ratio } = samples.dashboard
      placeImage(asset, ratio, 'Demo screenshot')
    },

    copy() {
      const layers = selected()
      if (!layers.length) return false
      clipboard = layers
      navigator.clipboard?.writeText(marker).catch(() => {})
      return true
    },

    /** Handles a paste of layers, pictures or plain text. */
    paste(data: DataTransfer | null) {
      const files = [...(data?.files ?? [])]
      if (files.length) {
        void importFiles(files)
        return
      }
      const text = data?.getData('text/plain').trim() ?? ''
      if (clipboard.length && (text === marker || !text)) {
        clipboard = clipboard.map((layer) => ({
          ...layer,
          id: createId(),
          x: layer.x + 24,
          y: layer.y + 24,
        }))
        get().addLayers(clipboard)
        playSound('add')
        return
      }
      if (text) this.addText(text.slice(0, 400))
    },

    duplicate() {
      const { selection, duplicateLayers } = get()
      if (!selection.length) return
      duplicateLayers(selection)
      playSound('add')
    },

    remove() {
      const ids = selected()
        .filter((layer) => !layer.locked)
        .map((layer) => layer.id)
      if (!ids.length) return
      get().removeLayers(ids)
      playSound('remove')
    },

    nudge(dx: number, dy: number) {
      const ids = selected()
        .filter((layer) => !layer.locked)
        .map((layer) => layer.id)
      get().updateLayers(
        ids,
        (layer) => ({ ...layer, x: layer.x + dx, y: layer.y + dy }),
        'nudge',
      )
    },

    align(alignment: Alignment) {
      const layers = selected().filter((layer) => !layer.locked)
      const moves = alignBoxes(layers, alignment, get().design)
      const next = new Map(layers.map((layer, i) => [layer.id, moves[i]]))
      get().updateLayers([...next.keys()], (layer) => ({
        ...layer,
        ...next.get(layer.id),
      }))
      playSound('snap')
    },
  }
}

export type Commands = ReturnType<typeof createCommands>

export function useCommands() {
  const store = useEditorStore()
  return useMemo(() => createCommands(store), [store])
}
