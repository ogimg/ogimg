import { useMemo } from 'react'
import { toast } from 'sonner'
import { isLink, parseSite, siteName } from '@/lib/capture/address'
import {
  type Area,
  captureErrors,
  type PagePicture,
  type Scheme,
} from '@/lib/capture/types'
import { getAsset, loadAssets } from '@/lib/editor/assets'
import { type Brand, brandAsset } from '@/lib/editor/brands'
import {
  createDesign,
  createId,
  createImage,
  createMark,
  createScribble,
  createText,
  isBlank,
  resizeDesign,
} from '@/lib/editor/create'
import { type FontPair, fontList, nearestWeight } from '@/lib/editor/fonts'
import { framedHeight } from '@/lib/editor/frames'
import { isGallery } from '@/lib/editor/gallery'
import {
  type Alignment,
  boundsToBox,
  scaleLayer,
  unionBounds,
} from '@/lib/editor/geometry'
import { shuffleColors, shuffleLayout, surprise } from '@/lib/editor/gradient'
import {
  alignLayers,
  groupLayers,
  renameGroups,
  ungroupLayers,
} from '@/lib/editor/groups'
import { type Logo, withBrand, withLogo } from '@/lib/editor/logo'
import { buildLooks, cardLook, cardLookId } from '@/lib/editor/looks'
import { type Finish, type Part, placePart } from '@/lib/editor/parts'
import { type Spot, spotCenter, spotOf } from '@/lib/editor/placement'
import { randomScene } from '@/lib/editor/presets'
import { isLayout, randomLayout } from '@/lib/editor/print-layouts'
import { samples } from '@/lib/editor/samples'
import { penOn, scribbles } from '@/lib/editor/scribbles'
import { readAsset, saveSite } from '@/lib/editor/storage'
import { type EditorStore, fromTemplate } from '@/lib/editor/store'
import { isStudio, shuffleStudio } from '@/lib/editor/studio'
import {
  cutPart,
  fromPicture,
  readSite,
  readWords,
  sharpenPart,
} from '@/lib/editor/subject'
import type {
  Design,
  ImageLayer,
  Layer,
  LayerPatch,
  Point,
  ScribbleId,
  Size,
  Subject,
  TextLayer,
} from '@/lib/editor/types'
import { importImage, keepImage, toPng } from '@/lib/editor/upload'
import { randomWallpaper } from '@/lib/editor/wallpapers'
import { prepareDesign } from '@/lib/render'
import { downloadBlob, fileName } from '@/lib/render/export'
import { logoInk, matchBrands } from '@/lib/render/logo'
import type { MarkLook } from '@/lib/render/marks'
import { centerInk, keepReadable } from '@/lib/render/readable'
import { loadFont, refitText } from '@/lib/render/text'
import { playSound } from '@/lib/sound'
import { useEditorStore } from './context'
import { useCutting } from './cutting'
import { useLogos } from './logos'
import { pickFile } from './pick-file'
import { useTaste } from './taste'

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

  /** Puts a finished design of a subject on the canvas, in the size asked. */
  async function lay(source: Design, subject: Subject, size?: Size, name = '') {
    const next = await prepareDesign(fromTemplate(source))
    const { select, update } = get()
    select([])
    update((current) => ({
      ...resizeDesign(next, size ?? current),
      id: current.id,
      name:
        current.name === 'Untitled'
          ? name || subject.site || 'Untitled'
          : current.name,
      subject,
    }))
  }

  /** Lays the subject out in one of its looks. Undo brings the old one back. */
  async function applyLook(
    subject: Subject,
    id = '',
    options: { name?: string; size?: Size } = {},
  ) {
    const looks = await buildLooks(subject)
    const look = looks.find((item) => item.id === id) ?? looks[0]
    await lay(
      look.design,
      { ...subject, look: look.id },
      options.size,
      options.name,
    )
  }

  const shapeOf = ({ width, height }: Size) => width / height
  const sameShape = (a: number, b: number) => Math.abs(a / b - 1) < 0.01

  /** Shows the Open Graph image a site has now, whole, on its own canvas. */
  async function applyCard(subject: Subject) {
    const look = cardLook(subject)
    if (!look) return
    const { width, height } = look.design
    const kept = sameShape(shapeOf(get().design), shapeOf(look.design))
    await lay(
      look.design,
      { ...subject, ...subject.card, look: look.id },
      kept ? undefined : { width, height },
    )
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
      await applyLook(fromPicture(asset, ratio), '', { name })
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

  async function addLogo(logo: Logo) {
    await loadAssets([logo.asset])
    const { design, selection, update, select } = get()
    const placed = withLogo(design, logo, selection)
    const ink = logoInk(placed.design, placed.layer)
    update(() => ({
      ...placed.design,
      layers: placed.design.layers.map((layer) =>
        layer.id === placed.layer.id ? { ...placed.layer, ink } : layer,
      ),
    }))
    select([placed.layer.id])
    useLogos.getState().keep(logo)
    playSound('add')
  }

  /** Adds the logo of a language or a tool, or swaps one layer for it. */
  async function addBrand(brand: Brand, swap?: string) {
    const files = [brandAsset(brand), brandAsset(brand, true)]
    await loadAssets(files)
    const { design, selection, update, select } = get()
    const [beside] = selection
    const placed = withBrand(design, brand, { swap, beside })
    update(() => matchBrands(placed.design))
    select([placed.layer.id])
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

  function moveTo(spot: Spot, runsOff: boolean) {
    const { design, updateLayers, update } = get()
    const layers = selected().filter((layer) => !layer.locked)
    if (!layers.length) return
    const box = boundsToBox(unionBounds(layers))
    const to = spotCenter(spot, box, design, runsOff)
    updateLayers(
      layers.map((layer) => layer.id),
      (layer) => ({
        ...layer,
        x: layer.x + to.x - box.x,
        y: layer.y + to.y - box.y,
      }),
    )
    update(keepReadable)
  }

  let request: AbortController | undefined

  /** Opens a site, then hands over what it found. Only one runs at a time. */
  async function capture(
    { address, ...site }: Omit<Parameters<typeof readSite>[0], 'signal'>,
    use: (subject: Subject) => Promise<void> | void,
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
      const subject = await readSite({ ...site, address, signal: own.signal })
      if (own.signal.aborted) return
      // Its templates stay in the panel, for this design and the next ones.
      await saveSite(subject).catch(() => {})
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

  /**
   * On an empty canvas a site becomes a finished preview. On a design that is
   * under way it only adds the picture, and offers looks on the side.
   */
  async function arrive(subject: Subject) {
    if (get().design.layers.length === 0) return applyLook(subject)
    // Both changes belong to one undo step.
    get().beginGesture()
    await placeImage(subject.asset, subject.ratio, subject.site, undefined, {
      frame: 'glass',
    })
    get().update((design) => ({ ...design, subject }))
    get().endGesture()
  }

  /** Brings the site's own image, or its page when it has none. */
  async function arriveWithCard(subject: Subject) {
    if (!subject.card) {
      await arrive(subject)
      toast(`${subject.site} has no OG image yet`, {
        description: 'Here is its page instead, ready to become one.',
      })
    } else if (get().design.layers.length === 0) await applyCard(subject)
    else await arrive({ ...subject, ...subject.card })
  }

  /** Swaps new pictures of the same site in wherever the old ones are used. */
  async function exchange(fresh: Subject, relayout: boolean) {
    const { design, update } = get()
    const before = design.subject
    const usesCard = Boolean(before) && before?.card?.asset === before?.asset
    const subject = {
      ...fresh,
      ...(usesCard && !fresh.source?.area && fresh.card),
      ...readWords(design),
      look: before?.look ?? '',
    }
    if (subject.look === cardLookId && subject.card) return applyCard(subject)
    if (subject.look && relayout) return applyLook(subject, subject.look)
    const swaps = new Map([
      [before?.page?.asset, fresh.page],
      [before?.card?.asset, fresh.card],
    ])
    const used = [
      design.backdrop.asset,
      ...design.layers.map((layer) => layer.type === 'image' && layer.asset),
    ].some((asset) => asset && swaps.get(asset))
    if (!used) return arrive(subject)
    update((current) => ({
      ...current,
      subject,
      backdrop: {
        ...current.backdrop,
        asset:
          swaps.get(current.backdrop.asset)?.asset ?? current.backdrop.asset,
      },
      layers: current.layers.map((layer) => {
        const next = layer.type === 'image' ? swaps.get(layer.asset) : undefined
        if (layer.type !== 'image' || !next) return layer
        const image = { ...layer, ...next }
        return next.ratio === layer.ratio
          ? image
          : { ...image, height: framedHeight(image) }
      }),
    }))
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

    /** Opens a site for its page, or for the Open Graph image it has now. */
    addWebsite: (
      address: string,
      scheme: Scheme = 'light',
      picture: 'page' | 'card' = 'page',
    ) =>
      capture(
        { address, scheme },
        picture === 'card' ? arriveWithCard : arrive,
      ),

    /** Opens a site for its templates. A design under way is left alone. */
    collectWebsite: (address: string) =>
      capture({ address, scheme: 'light' }, (subject) =>
        isBlank(get().design) ? arrive(subject) : undefined,
      ),

    /** Uses one of the templates that a site brought. */
    async applySite(subject: Subject, id: string) {
      await (id === cardLookId ? applyCard(subject) : applyLook(subject, id))
    },

    /** Saves the site's Open Graph image, as the file the site serves. */
    async downloadCard({ card, site }: Subject) {
      const file = card && (await readAsset(card.asset).catch(() => undefined))
      if (!file) {
        toast.error('That image is no longer here. Open the site again.')
        return
      }
      const format = file.type.replace('image/', '')
      const known = format === 'jpeg' || format === 'webp' ? format : 'png'
      const name = fileName({ name: `${site} og` }, known)
      downloadBlob(file, name)
      toast.success(`Saved ${name}`)
      playSound('success')
    },

    /** Copies the site's Open Graph image, to paste in another app. */
    async copyCard({ card }: Subject) {
      if (!card || !('ClipboardItem' in window)) {
        toast.error('This browser cannot copy images. Download it instead.')
        return
      }
      try {
        // Safari needs the promise itself, created inside the click.
        await navigator.clipboard.write([
          new ClipboardItem({ 'image/png': toPng(card.asset) }),
        ])
        toast.success('OG image copied')
        playSound('success')
      } catch {
        toast.error('The image could not be copied. Download it instead.')
      }
    },

    /** Takes the picture again and swaps it in everywhere it is used. */
    async retakeWebsite(scheme?: Scheme) {
      const source = get().design.subject?.source
      if (!source) return
      const { url: address, area } = source
      await capture(
        { address, area, scheme: scheme ?? source.scheme, fresh: true },
        // Another theme needs a new layout, not just a new file.
        (subject) => exchange(subject, Boolean(scheme)),
      )
    },

    /** Opens the whole page, so the person can point at the part they want. */
    openPage(address: string, scheme: Scheme) {
      if (parseSite(address)) get().setPicking({ address, scheme })
      else toast.error(captureErrors.address)
    },

    /**
     * Uses one part of an open page. The cut from the page goes in first, and
     * a photo at twice the size takes its place when it arrives.
     */
    async takePart(picture: PagePicture, area: Area) {
      const site = get().picking
      if (!site) return
      get().setPicking(null)
      const subject = await cutPart(picture, site, area)
      await saveSite(subject).catch(() => {})
      const same = get().design.subject?.source?.url === subject.source?.url
      await (same ? exchange(subject, true) : arrive(subject))
      playSound('success')
      const id = toast.loading('Getting a sharper picture')
      await sharpenPart(subject.asset, site, area)
        .then(() => toast.dismiss(id))
        .catch(() =>
          toast('The sharper picture did not arrive', {
            id,
            description: 'Yours still works. Retake it any time.',
          }),
        )
    },

    /** Switches between the page and the Open Graph image the site has now. */
    async choosePicture(source: 'page' | 'card') {
      const { design } = get()
      const { subject } = design
      const picture = subject?.[source]
      if (!subject || !picture || picture.asset === subject.asset) return
      const next = { ...subject, ...picture, ...readWords(design) }
      if (source === 'card') await applyCard(next)
      else {
        // A canvas that took the shape of the image goes back to the usual one.
        const shaped =
          subject.card && sameShape(shapeOf(design), subject.card.ratio)
        await applyLook(next, '', {
          size: shaped ? { width: 1200, height: 630 } : undefined,
        })
      }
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
    },

    /** Uploads a logo, remembers it and puts it where the brand goes. */
    async importLogo(file: File) {
      try {
        const { id, ratio } = await importImage(file, { trimmed: true })
        const name = file.name.replace(/\.[^.]+$/, '') || 'Logo'
        await addLogo({ asset: id, ratio, name })
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Upload failed.')
      }
    },
    addLogo,
    addBrand,

    /** Takes the background out of a picture, or puts it back. */
    async cutOut(id: string) {
      const layer = get().design.layers.find((item) => item.id === id)
      if (layer?.type !== 'image' || useCutting.getState().has(id)) return
      const { asset, frame, radius, cutFrom } = layer
      const swap = (change: Partial<ImageLayer>) =>
        get().updateLayers([id], (item) => {
          if (item.type !== 'image') return item
          const next = { ...item, ...change }
          return { ...next, height: framedHeight(next) }
        })
      if (cutFrom) {
        swap({ ...cutFrom, cutFrom: undefined })
        return
      }
      const mark = (busy: boolean) =>
        useCutting.setState((current) => {
          const next = new Set(current)
          if (busy) next.add(id)
          else next.delete(id)
          return next
        }, true)
      mark(true)
      try {
        await loadAssets([asset])
        const image = getAsset(asset)
        if (!image) throw new Error('This picture is missing. Add it again.')
        const { removeBackground } = await import('@/lib/cutout')
        const { id: cut } = await keepImage(await removeBackground(image))
        const now = get().design.layers.find((item) => item.id === id)
        // The picture may be gone by now, or be another one.
        if (now?.type !== 'image' || now.asset !== asset) return
        // A frame would draw the box that was just taken away.
        swap({
          asset: cut,
          frame: 'none',
          radius: 0,
          cutFrom: { asset, frame, radius },
        })
        playSound('success')
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : 'The background could not be removed.',
        )
      } finally {
        mark(false)
      }
    },

    async replaceImage(id: string, file: File) {
      try {
        const next = await importImage(file)
        get().updateLayers([id], (layer) => {
          if (layer.type !== 'image') return layer
          const image = {
            ...layer,
            asset: next.id,
            ratio: next.ratio,
            cutFrom: undefined,
          }
          return { ...image, height: framedHeight(image) }
        })
      } catch (error) {
        toast.error(error instanceof Error ? error.message : 'Upload failed.')
      }
    },

    /**
     * New colors, a new layout, or everything at once, in whatever the
     * backdrop is made of. Plain ones turn into a gradient.
     */
    mixBackdrop(what: 'colors' | 'layout' | 'all') {
      const { design, updateBackdrop } = get()
      const { kind, gradient, effect } = design.backdrop
      const { harmony, mood } = useTaste.getState()
      const seed = Math.round(Math.random() * 200) / 10
      const recolored = () => shuffleColors(gradient, harmony, mood)
      if (kind === 'wallpaper') {
        if (isGallery(design.backdrop.wallpaper)) return
        if (what === 'all' && isStudio(design.backdrop.wallpaper)) {
          const { keepColors, keepSurface } = useTaste.getState()
          updateBackdrop(
            shuffleStudio(
              gradient,
              keepColors,
              keepSurface ? design.backdrop.studio : undefined,
            ),
          )
          return
        }
        updateBackdrop({
          ...(what !== 'colors' && { seed }),
          ...(what === 'colors' && { gradient: recolored() }),
          ...(what === 'all' && randomWallpaper(gradient)),
        })
      } else if (kind === 'scene') {
        const next = randomScene()
        const { ink, paper } = next
        const { scene } = design.backdrop
        if (isLayout(scene)) {
          updateBackdrop({
            ...(what !== 'colors' && { scene: randomLayout(scene) }),
            ...(what !== 'layout' && { effect: { ...effect, ink, paper } }),
          })
          return
        }
        updateBackdrop({
          ...(what !== 'colors' && { seed }),
          ...(what !== 'layout' && { effect: { ...effect, ink, paper } }),
          ...(what === 'all' && { scene: next.scene }),
        })
      } else if (kind === 'gradient' && what !== 'all') {
        updateBackdrop({
          gradient: what === 'colors' ? recolored() : shuffleLayout(gradient),
        })
      } else {
        updateBackdrop({
          kind: 'gradient',
          gradient: surprise(gradient, harmony, mood),
        })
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

    /** Sets the whole design in two faces: one for the largest words. */
    async setPair({ title, body, weight }: FontPair) {
      const texts = get().design.layers.filter((l) => l.type === 'text')
      if (!texts.length) return
      const largest = Math.max(...texts.map((layer) => layer.size))
      const changes = new Map(
        texts.map((layer) => {
          const leads = layer.size > largest * 0.6
          const font = leads ? title : body
          const change: Pick<TextLayer, 'font' | 'weight' | 'tracking'> = {
            font,
            weight: nearestWeight(font, leads ? weight : layer.weight),
            tracking: leads ? fontList[font].tracking : -0.015,
          }
          return [layer.id, change]
        }),
      )
      await Promise.all(
        texts.map((layer) => loadFont({ ...layer, ...changes.get(layer.id) })),
      )
      get().updateLayers([...changes.keys()], (layer) =>
        layer.type === 'text' ? refitText(layer, changes.get(layer.id)) : layer,
      )
    },

    addText(text = 'Add a headline') {
      const { design, addLayers, edit } = get()
      const layer = refitText(
        createText({
          text,
          size: Math.round(design.width * 0.06),
          color: centerInk(design),
        }),
      )
      addLayers([{ ...layer, ...center() }])
      playSound('add')
      if (text === 'Add a headline') edit(layer.id)
    },

    /** Moves the selection, as one piece, to a spot. */
    place(spot: Spot, runsOff: boolean) {
      const { beginGesture, endGesture } = get()
      // Words may leave a white picture for a dark backdrop on the way.
      beginGesture()
      moveTo(spot, runsOff)
      endGesture()
    },

    /** The same while the pointer is down. The gesture is the pad's own. */
    slide: moveTo,

    /** Scales the selection to a width. It stays at the spot it was put on. */
    resize(width: number) {
      const { design } = get()
      const layers = selected().filter((layer) => !layer.locked)
      if (!layers.length) return
      const bounds = unionBounds(layers)
      const box = boundsToBox(bounds)
      const scale = width / box.width
      const at = spotOf(bounds, design)
      const size = { width, height: box.height * scale }
      const to = at ? spotCenter(at.spot, size, design, at.runsOff) : box
      const next = new Map(
        layers.map((layer) => {
          const scaled = scaleLayer(layer, box, scale)
          const moved = {
            ...scaled,
            x: scaled.x + to.x - box.x,
            y: scaled.y + to.y - box.y,
          }
          return [layer.id, moved]
        }),
      )
      get().updateLayers(
        [...next.keys()],
        (layer) => next.get(layer.id) ?? layer,
        'resize',
      )
    },

    /** Puts changed copies of layers back in their places. */
    recolor(layers: Layer[], mergeKey: string) {
      const next = new Map(layers.map((layer) => [layer.id, layer]))
      get().updateLayers(
        [...next.keys()],
        (layer) => next.get(layer.id) ?? layer,
        mergeKey,
      )
    },

    /** Adds a ready-made component in the design's own colors. */
    async addPart(part: Part, finish?: Finish) {
      const { design, addLayers } = get()
      addLayers(await placePart(part, design, finish))
    },

    /** Ties the selection together, so it moves and scales as one piece. */
    group() {
      const { design, selection, update } = get()
      if (selection.length < 2) return
      const group = { id: createId('group'), name: 'Group' }
      update((current) => ({
        ...current,
        layers: groupLayers(design.layers, selection, group),
      }))
      playSound('snap')
    },

    ungroup() {
      const { selection, update } = get()
      if (!selected().some((layer) => layer.group)) return
      update((current) => ({
        ...current,
        layers: ungroupLayers(current.layers, selection),
      }))
      playSound('toggle')
    },

    addMark(look: MarkLook, name: string) {
      const { design, addLayers } = get()
      const size = design.width * 0.09
      addLayers([
        createMark({
          ...look,
          name,
          width: size,
          height: size,
          color: centerInk(design),
          ...center(),
        }),
      ])
      playSound('add')
    },

    addScribble(scribble: ScribbleId) {
      const { design, addLayers } = get()
      const [, , across, down] = scribbles[scribble].box
      // Long and tall drawings take up about the same room.
      const width = design.width * 0.13 * Math.sqrt(across / down)
      addLayers([
        createScribble({
          scribble,
          width,
          strokeWidth: design.width * 0.0046,
          color: penOn(centerInk(design)),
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
        clipboard = renameGroups(clipboard, createId).map((layer) => ({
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
      const moved = alignLayers(layers, alignment, get().design)
      const next = new Map(moved.map((layer) => [layer.id, layer]))
      get().updateLayers(
        [...next.keys()],
        (layer) => next.get(layer.id) ?? layer,
      )
    },
  }
}

export type Commands = ReturnType<typeof createCommands>

export function useCommands() {
  const store = useEditorStore()
  return useMemo(() => createCommands(store), [store])
}
