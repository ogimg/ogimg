'use client'

import { useTheme } from 'next-themes'
import {
  type CSSProperties,
  createContext,
  type ReactNode,
  use,
  useEffect,
  useMemo,
  useState,
} from 'react'

export type Ink = {
  name: string
  /** For light paper, and for dark paper. */
  light: string
  dark: string
}

export const pageInks: Ink[] = [
  { name: 'Ultramarine', light: '#2440ff', dark: '#8b9cff' },
  { name: 'Vermilion', light: '#f5411c', dark: '#ff7d5c' },
  { name: 'Leaf', light: '#0b8a4b', dark: '#5fd39a' },
  { name: 'Violet', light: '#7a3cf0', dark: '#b394ff' },
  { name: 'Rose', light: '#e8347e', dark: '#ff86b4' },
  { name: 'Graphite', light: '#17171a', dark: '#f1f1f4' },
]

const InkContext = createContext<{
  ink: Ink
  /** The ink that suits the current theme. */
  tone: string
  setInk: (ink: Ink) => void
}>({ ink: pageInks[0], tone: pageInks[0].light, setInk: () => {} })

export const useInk = () => use(InkContext)

/** One accent for the whole page. Picking a swatch reprints everything. */
export function InkProvider({ children }: { children: ReactNode }) {
  const { resolvedTheme } = useTheme()
  const [ink, setInk] = useState(pageInks[0])
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const tone = mounted && resolvedTheme === 'dark' ? ink.dark : ink.light
  const value = useMemo(() => ({ ink, tone, setInk }), [ink, tone])
  const style = mounted ? ({ '--ink': tone } as CSSProperties) : undefined
  return (
    <InkContext value={value}>
      <div style={style}>{children}</div>
    </InkContext>
  )
}
