import { create } from 'zustand'

/** The pictures whose background is being removed right now, by layer. */
export const useCutting = create<ReadonlySet<string>>(() => new Set())
