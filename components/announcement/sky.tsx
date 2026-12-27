'use client'

import { useTheme } from 'next-themes'
import { DitherClouds } from '@/components/dither/dither-clouds'

/** The printed clouds. Press anywhere on them, or on the bar, for a ripple. */
export function Sky() {
  const { resolvedTheme } = useTheme()
  return (
    <DitherClouds
      ink={resolvedTheme === 'dark' ? '#8b9cff' : '#2440ff'}
      className="pointer-events-none absolute inset-x-0 top-0 h-[calc(100%+min(420px,42vw))] w-full"
    />
  )
}
