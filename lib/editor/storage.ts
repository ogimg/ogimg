import type { Design } from './types'
import { upgradeDesign } from './upgrade'

const designs = 'designs'
const assets = 'assets'

export type SavedDesign = {
  id: string
  createdAt: number
  updatedAt: number
  design: Design
}

let connection: Promise<IDBDatabase> | null = null

function connect(version?: number) {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('ogimg-studio', version)
    request.onupgradeneeded = () => {
      const { result } = request
      if (!result.objectStoreNames.contains(designs))
        result.createObjectStore(designs, { keyPath: 'id' })
      if (!result.objectStoreNames.contains(assets))
        result.createObjectStore(assets)
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

function open(): Promise<IDBDatabase> {
  connection ??= connect()
    .then((database) => {
      const { objectStoreNames: stores, version } = database
      if (stores.contains(designs) && stores.contains(assets)) return database
      // Something else opened the database first and left it without tables.
      // Tables can only be added by moving to a new version.
      database.close()
      return connect(version + 1)
    })
    .then((database) => {
      // Lets another tab make that move instead of waiting for this one.
      database.onversionchange = () => {
        database.close()
        connection = null
      }
      return database
    })
    .catch((error) => {
      connection = null
      throw error
    })
  return connection
}

async function run<T>(
  store: string,
  mode: IDBTransactionMode,
  action: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  const database = await open()
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(store, mode)
    const request = action(transaction.objectStore(store))
    transaction.oncomplete = () => resolve(request.result)
    transaction.onabort = () => reject(transaction.error)
  })
}

/** Saves a design and remembers when it was first made. */
export async function saveDesign(design: Design, at = Date.now()) {
  const old = await run<SavedDesign | undefined>(designs, 'readonly', (store) =>
    store.get(design.id),
  )
  await run(designs, 'readwrite', (store) =>
    store.put({
      id: design.id,
      createdAt: old?.createdAt ?? old?.updatedAt ?? at,
      updatedAt: at,
      design,
    }),
  )
}

/** Puts back a design exactly as it was, dates included. */
export const restoreDesign = (saved: SavedDesign) =>
  run(designs, 'readwrite', (store) => store.put(saved))

export const deleteDesign = (id: string) =>
  run(designs, 'readwrite', (store) => store.delete(id))

/** Saved designs, most recently edited first. */
export async function listDesigns(): Promise<SavedDesign[]> {
  const saved = await run<SavedDesign[]>(designs, 'readonly', (store) =>
    store.getAll(),
  )
  return saved
    .map((item) => ({
      ...item,
      createdAt: item.createdAt ?? item.updatedAt,
      design: upgradeDesign(item.design),
    }))
    .sort((a, b) => b.updatedAt - a.updatedAt)
}

export const saveAsset = (id: string, blob: Blob) =>
  run(assets, 'readwrite', (store) => store.put(blob, id))

export const readAsset = (id: string) =>
  run<Blob | undefined>(assets, 'readonly', (store) => store.get(id))
