import type { Design, Subject } from './types'
import { upgradeDesign, upgradeSubject } from './upgrade'

const designs = 'designs'
const assets = 'assets'
const sites = 'sites'
const stores = [designs, assets, sites]

export type SavedDesign = {
  id: string
  createdAt: number
  updatedAt: number
  design: Design
}

/** A website that was opened once, with all that its templates need. */
export type SavedSite = { id: string; savedAt: number; subject: Subject }

/** Pages are kept by their address. Uploads have none. */
const toSite = (subject: Subject, savedAt: number): SavedSite | null =>
  subject.source
    ? {
        id: subject.source.url,
        savedAt,
        // Templates start from the page, whichever picture was in use.
        subject: { ...subject, ...subject.page, look: '' },
      }
    : null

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
      if (!result.objectStoreNames.contains(sites)) {
        const list = result.createObjectStore(sites, { keyPath: 'id' })
        // Sites that were opened before there was a list are in the designs.
        const made = request.transaction?.objectStore(designs).getAll()
        made?.addEventListener('success', () => {
          const old = (made.result as SavedDesign[]).sort(
            (a, b) => a.updatedAt - b.updatedAt,
          )
          for (const { design, updatedAt } of old) {
            const subject = design.subject && upgradeSubject(design.subject)
            const site = subject && toSite(subject, updatedAt)
            if (site) list.put(site)
          }
        })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

function open(): Promise<IDBDatabase> {
  connection ??= connect()
    .then((database) => {
      const { objectStoreNames: found, version } = database
      if (stores.every((name) => found.contains(name))) return database
      // An older version of the app made it, or something else opened it first
      // and left it empty. Tables only come with a new version.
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

const siteListeners = new Set<() => void>()

/** Hears about every site that is added, removed or put back. */
export function subscribeSites(listener: () => void) {
  siteListeners.add(listener)
  return () => {
    siteListeners.delete(listener)
  }
}

async function changeSites(action: (store: IDBObjectStore) => IDBRequest) {
  await run(sites, 'readwrite', action)
  for (const listener of siteListeners) listener()
}

/** Remembers a site, or brings the one with the same address up to date. */
export async function saveSite(subject: Subject, at = Date.now()) {
  const site = toSite(subject, at)
  if (site) await changeSites((store) => store.put(site))
}

export const restoreSite = (site: SavedSite) =>
  changeSites((store) => store.put(site))

export const deleteSite = (id: string) =>
  changeSites((store) => store.delete(id))

/** Every site that was opened, most recent first. */
export async function listSites(): Promise<SavedSite[]> {
  const saved = await run<SavedSite[]>(sites, 'readonly', (store) =>
    store.getAll(),
  )
  return saved.sort((a, b) => b.savedAt - a.savedAt)
}
