import { create } from 'zustand'
import type { Logo } from '@/lib/editor/logo'

const storageKey = 'ogimg-logos'
const most = 6

function read(): Logo[] {
  try {
    return JSON.parse(localStorage.getItem(storageKey) ?? '[]')
  } catch {
    return []
  }
}

function write(logos: Logo[]) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(logos))
  } catch {
    // Without storage the list lasts as long as the page.
  }
}

type Logos = {
  logos: Logo[]
  load: () => void
  /** Puts a logo first, whether it is new or was used before. */
  keep: (logo: Logo) => void
  forget: (asset: string) => void
}

/** The logos someone uploaded, so the next design starts with them. */
export const useLogos = create<Logos>((set, get) => {
  function save(logos: Logo[]) {
    set({ logos })
    write(logos)
  }
  const without = (asset: string) =>
    get().logos.filter((logo) => logo.asset !== asset)
  return {
    logos: [],
    load: () => set({ logos: read() }),
    keep: (logo) => save([logo, ...without(logo.asset)].slice(0, most)),
    forget: (asset) => save(without(asset)),
  }
})
