import { create } from 'zustand'
import type { Harmony, Mood } from '@/lib/editor/gradient'

/** How new colors are picked. Every shuffle follows it, keys included. */
type Taste = {
  harmony?: Harmony
  mood?: Mood
}

export const useTaste = create<Taste>(() => ({}))
