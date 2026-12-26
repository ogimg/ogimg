import { useMemo } from 'react'
import { toast } from 'sonner'
import { isLink, parseSite, siteName } from '@/lib/capture/address'
import { captureErrors, type Scheme } from '@/lib/capture/types'
import {
  backdropInk,
  createDesign,
  createId,
  createImage,
  createMark,
  createText,
  isBlank,
  resizeDesign,
} from '@/lib/editor/create'
import { framedHeight } from '@/lib/editor/frames'
import { type Alignment, alignBoxes } from '@/lib/editor/geometry'
import { buildLooks } from '@/lib/editor/looks'
import { samples } from '@/lib/editor/samples'
import { type EditorStore, fromTemplate } from '@/lib/editor/store'
import { fromPicture, readSite, readWords } from '@/lib/editor/subject'
import type {
  ImageLayer,
  Layer,
  LayerPatch,
  MarkId,
  Point,
  Subject,
} from '@/lib/editor/types'
import { importImage } from '@/lib/editor/upload'
import { prepareDesign } from '@/lib/render'
import { loadFont, refitText } from '@/lib/render/text'
import { playSound } from '@/lib/sound'
import { useEditorStore } from './context'
import { pickFile } from './pick-file'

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

  /** Lays the subject out in one of its looks. Undo brings the old one back. */
  async function applyLook(subject: Subject, id = '', name = subject.site) {
    const looks = await buildLooks(subject)
    const look = looks.find((item) => item.id === id) ?? looks[0]
    const next = await prepareDesign(fromTemplate(look.design))
    const { select, update } = get()
    select([])
    update((current) => ({
      ...resizeDesign(next, { width: current.width, height: current.height }),
      id: current.id,
      name: current.name === 'Untitled' ? name || 'Untitled' : current.name,
      subject: { ...subject, look: look.id },
    }))
  }

  /** On a blank canvas a picture arrives already designed. */
  async function placeImage(
    asset: string,
    ratio: number,
    name: string,
    at?: Point,
    look: Partial<ImageLayer> = {},
  ) {
    const { design, addLayers } = get()
    if (isBlank(design)) {
      await applyLook(fromPicture(asset, ratio), '', name)
      playSound('success')
      return
    }
    // Fill a good part of the canvas without running past its edges.
    const width = Math.min(design.width * 0.62, design.height * 0.76 * ratio)
    const layer = createImage({
      asset,
      ratio,
      name,
      width,
      ...(at ?? center()),
      radius: Math.round(width * 0.022),
      ...look,
    })
    addLayers([{ ...layer, height: framedHeight(layer) }])
    playSound('add')
  }

  async function importFiles(files: Iterable<File>, at?: Point) {
    for (const file of files) {
      try {
        const { id, ratio } = await importImage(file)
        const name = file.name.replace(/\.[^.]+$/, '') || 'Image'
        await placeImage(id, ratio, name, at)
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Upload failed.')
      }
    }
  }

  let request: AbortController | undefined

  /** Opens a site, then hands over what it found. Only one runs at a time. */
  async function capture(
    address: string,
    scheme: Scheme,
    use: (subject: Subject) => Promise<void> | void,
    fresh = false,
  ) {
    const url = parseSite(address)
    if (!url) {
      toast.error(captureErrors.address)
      return
    }
    request?.abort()
    const own = new AbortController()
    request = own
    get().setCapturing(siteName(url))
    try {
      const subject = await readSite(address, scheme, own.signal, fresh)
      if (own.signal.aborted) return
      await use(subject)
      playSound('success')
    } catch (error) {
      if (own.signal.aborted) return
      toast.error(error instanceof Error ? error.message : captureErrors.slow, {
        action: {
          label: 'Upload',
          onClick: () => pickFile((file) => importFiles([file])),
        },
      })
    } finally {
      if (request === own) {
        request = undefined
        get().setCapturing(null)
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

    /**
     * On an empty canvas a link becomes a finished preview. On a design that
     * is under way it only adds the picture, and offers looks on the side.
     */
    addWebsite: (address: string, scheme: Scheme = 'light') =>
      capture(address, scheme, async (subject) => {
        if (get().design.layers.length === 0) return applyLook(subject)
        // Both changes belong to one undo step.
        get().beginGesture()
        await placeImage(
          subject.asset,
          subject.ratio,
          subject.site,
          undefined,
          { frame: 'glass' },
        )
        get().update((design) => ({ ...design, subject }))
        get().endGesture()
      }),

    /** Takes the picture again and swaps it in everywhere it is used. */
    async retakeWebsite(scheme?: Scheme) {
      const before = get().design.subject
      if (!before?.source) return
      await capture(
        before.source.url,
        scheme ?? before.source.scheme,
        async (fresh) => {
          const { design, update } = get()
          const usesCard = before.card?.asset === before.asset
          const subject = {
            ...fresh,
            ...(usesCard && fresh.card),
            ...readWords(design),
            look: design.subject?.look ?? '',
          }
          // Another theme needs a new layout, not just a new file.
          if (subject.look && scheme) return applyLook(subject, subject.look)
          const swaps = new Map([
            [before.page?.asset, fresh.page],
            [before.card?.asset, fresh.card],
          ])
          update((current) => ({
            ...current,
            subject,
            backdrop: {
              ...current.backdrop,
              asset:
                swaps.get(current.backdrop.asset)?.asset ??
                current.backdrop.asset,
            },
            layers: current.layers.map((layer) => {
              const next =
                layer.type === 'image' ? swaps.get(layer.asset) : undefined
              if (layer.type !== 'image' || !next) return layer
              const image = { ...layer, ...next }
              return next.ratio === layer.ratio
                ? image
                : { ...image, height: framedHeight(image) }
            }),
          }))
        },
        true,
      )
    },

    /** Builds the looks from the site itself or from what it shares today. */
    async choosePicture(source: 'page' | 'card') {
      const { design } = get()
      const picture = design.subject?.[source]
      if (!design.subject || !picture) return
      await applyLook(
        { ...design.subject, ...picture, ...readWords(design) },
        design.subject.look,
      )
      playSound('add')
    },

    /** Empties the canvas. Undo brings everything back. */
    clear() {
      const { design, select, update } = get()
      if (isBlank(design)) return
      select([])
      update((current) =>
        createDesign({
          id: current.id,
          width: current.width,
          height: current.height,
        }),
      )
      playSound('remove')
      toast('Canvas cleared', {
        action: { label: 'Undo', onClick: () => get().undo() },
      })
    },

    cancelCapture() {
      request?.abort()
      request = undefined
      get().setCapturing(null)
    },

    async chooseLook(id: string) {
      const { design } = get()
      if (!design.subject) return
      await applyLook({ ...design.subject, ...readWords(design) }, id)
      playSound('add')
    },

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
      const { asset, ratio } = samples.board
      void placeImage(asset, ratio, 'Demo')
    },

    copy() {
      const layers = selected()
      if (!layers.length) return false
      clipboard = layers
      navigator.clipboard?.writeText(marker).catch(() => {})
      return true
    },

    /** Accepts pictures, and links dragged from an address bar. */
    drop(data: DataTransfer) {
      if (data.files.length) {
        void importFiles([...data.files])
        return
      }
      const link = data.getData('text/uri-list').split('\n')[0]
      if (link) void this.addWebsite(link)
    },

    /** Handles a paste of layers, pictures, links or plain text. */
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
      if (isLink(text)) {
        void this.addWebsite(text)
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
