import type { Design } from './types'

const store = 'drafts'
const key = 'current'

export function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('ogimg', 1)
    request.onupgradeneeded = () => request.result.createObjectStore(store)
    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result)
  })
}

export function readDraft(database: IDBDatabase): Promise<Design | undefined> {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(store)
    const request = transaction.objectStore(store).get(key)
    transaction.oncomplete = () => resolve(request.result)
    transaction.onabort = () => reject(transaction.error)
  })
}

export function writeDraft(
  database: IDBDatabase,
  design: Design,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(store, 'readwrite')
    transaction.objectStore(store).put(design, key)
    transaction.oncomplete = () => resolve()
    transaction.onabort = () => reject(transaction.error)
  })
}
