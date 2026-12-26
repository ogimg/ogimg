import type { Design } from './types'

const designs = 'designs'
const assets = 'assets'

export type SavedDesign = { id: string; updatedAt: number; design: Design }

let connection: Promise<IDBDatabase> | null = null

function open(): Promise<IDBDatabase> {
  connection ??= new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('ogimg-studio', 1)
    request.onupgradeneeded = () => {
      request.result.createObjectStore(designs, { keyPath: 'id' })
      request.result.createObjectStore(assets)
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  }).catch((error) => {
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

export const saveDesign = (design: Design) =>
  run(designs, 'readwrite', (store) =>
    store.put({ id: design.id, updatedAt: Date.now(), design }),
  )

export const deleteDesign = (id: string) =>
  run(designs, 'readwrite', (store) => store.delete(id))

/** Saved designs, most recently edited first. */
export async function listDesigns(): Promise<SavedDesign[]> {
  const saved = await run<SavedDesign[]>(designs, 'readonly', (store) =>
    store.getAll(),
  )
  return saved.sort((a, b) => b.updatedAt - a.updatedAt)
}

export const saveAsset = (id: string, blob: Blob) =>
  run(assets, 'readwrite', (store) => store.put(blob, id))

export const readAsset = (id: string) =>
  run<Blob | undefined>(assets, 'readonly', (store) => store.get(id))
