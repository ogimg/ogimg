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
import { type Ink, pageInks } from './page-inks'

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
  const style = mounted
    ? ({ '--ink': tone, '--primary': ink.button } as CSSProperties)
    : undefined
  return (
    <InkContext value={value}>
      <div style={style}>{children}</div>
    </InkContext>
  )
}
