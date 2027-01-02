/**
 * Image data lives outside the design document. Layers refer to an asset by
 * id, which keeps undo history light and lets several designs share a file.
 *
 * An id that starts with "/" is a file shipped with the app.
 */
type Asset = {
  image: HTMLImageElement
  status: 'loading' | 'ready' | 'error'
  promise: Promise<void>
}

const assets = new Map<string, Asset>()
type Listener = (id: string) => void
const listeners = new Set<Listener>()
let resolveBlob: (id: string) => Promise<Blob | undefined> = async () =>
  undefined

const notify = (id: string) => {
  for (const listener of listeners) listener(id)
}

/** Lets storage supply uploads that are not in memory yet. */
export function setAssetResolver(resolver: typeof resolveBlob) {
  resolveBlob = resolver
}

/** Calls back with the id of every picture that arrives or is replaced. */
export function subscribeAssets(listener: Listener) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

// `decode()` stalls in background tabs, so the load event decides.
const opened = (image: HTMLImageElement, source: string) =>
  new Promise((resolve, reject) => {
    image.onload = resolve
    image.onerror = reject
    image.src = source
  })

/**
 * Unpacks a picture away from the page. Left until it is first drawn, a large
 * photo holds up scrolling. It never waits long, because of background tabs.
 */
const unpacked = (image: HTMLImageElement) =>
  Promise.race([
    image.decode().catch(() => {}),
    new Promise((resolve) => setTimeout(resolve, 250)),
  ])

function load(id: string, blob?: Blob): Asset {
  const image = new Image()
  const asset: Asset = {
    image,
    status: 'loading',
    promise: Promise.resolve(),
  }
  asset.promise = (async () => {
    try {
      const file = id.startsWith('/')
        ? undefined
        : (blob ?? (await resolveBlob(id)))
      if (!file && !id.startsWith('/')) throw new Error('Missing image data.')
      await opened(image, file ? URL.createObjectURL(file) : id)
      await unpacked(image)
      asset.status = 'ready'
    } catch {
      asset.status = 'error'
    }
    notify(id)
  })()
  assets.set(id, asset)
  return asset
}

/** Returns a decoded image, or starts loading it and returns undefined. */
export function getAsset(id: string): HTMLImageElement | undefined {
  if (!id) return undefined
  const asset = assets.get(id) ?? load(id)
  return asset.status === 'ready' ? asset.image : undefined
}

export const assetFailed = (id: string) => assets.get(id)?.status === 'error'

export async function loadAssets(ids: string[]) {
  await Promise.all(
    ids.filter(Boolean).map((id) => (assets.get(id) ?? load(id)).promise),
  )
}

export async function registerAsset(id: string, blob: Blob) {
  await load(id, blob).promise
  const image = getAsset(id)
  if (!image) throw new Error('This image could not be opened.')
  return image.naturalWidth / image.naturalHeight
}

/**
 * Puts a better file behind an id that is already in use. Every design and
 * every undo step that points at it improves with it.
 */
export async function replaceAsset(id: string, blob: Blob) {
  const image = new Image()
  await opened(image, URL.createObjectURL(blob))
  assets.set(id, { image, status: 'ready', promise: Promise.resolve() })
  notify(id)
}
